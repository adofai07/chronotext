#!/usr/bin/env node
// The llama-server instances that the readers Surya 2.5 and PaddleOCR-VL 1.8 run on (README.md, "Readers").
//
// Each reader has its own server on its own port, made from the llama.cpp build and the GGUF files pinned below, all
// under .cache/ocr/s25/. Before a server starts, the build's version and every GGUF's SHA-256 are checked against
// their pins, and its port must be free; once it answers /health, its /props must name the pinned build, the reader's
// alias and the slots asked for. What it runs (address, PID, build, the GGUFs' SHA-256s, its arguments) is then
// written to .cache/ocr/s25/run/<reader>.json, the file ocr.py's --server reads and records with every page it reads.
//
//   node scripts/ocr/servers.mjs check                          the build and the GGUFs against their pins
//   node scripts/ocr/servers.mjs start surya-2.5 [--parallel=2]  start a server and leave it running
//   node scripts/ocr/servers.mjs status                         each reader's server, and the GPU's memory
//   node scripts/ocr/servers.mjs stop [surya-2.5]               stop one server, or all
//
// The GPU is shared (with LM Studio, say): no server starts while other processes hold more than GPU_OTHER_LIMIT MiB
// of its memory (nvidia-smi on Windows cannot tell which process holds how much, so the card's whole use counts,
// less what this module's own servers hold). What a server holds is the rise in the card's use while it loads, which
// must not pass HELD_SLACK times what it was measured to hold (`heldMiB`): a greater rise means another process took
// memory meanwhile, and the server is stopped and refused (an error with `gpuBusy`), so that what it holds never hides
// another's. Where nvidia-smi gives no reading, the GPU counts as taken, unless OCR_NO_NVIDIA=1 says the machine has
// no NVIDIA card. run-queue.mjs starts and stops its servers through startServer().

import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { closeSync, createReadStream, existsSync, mkdirSync, openSync, readFileSync, readdirSync, statSync, unlinkSync, writeFileSync, writeSync } from "node:fs";
import { createServer } from "node:net";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
export const S25 = resolve(ROOT, ".cache/ocr/s25");
const RUN = resolve(S25, "run");
const LOGS = resolve(S25, "logs");
const HOST = "127.0.0.1";

/** MiB of the GPU that other processes may hold for a server to start (or a queue job to go on). */
export const GPU_OTHER_LIMIT = 1024;
/** How far the card's use may rise while a server loads, as a share of what the server was measured to hold. */
export const HELD_SLACK = 1.25;

/** The llama.cpp build: the official Windows CUDA 12.4 release, unpacked; it uses the system's CUDA 12.6 runtime. */
export const LLAMA = {
  build: "b13852",
  commit: "9bee00577",
  dir: ".cache/ocr/s25/llama-b13852",
  zip: {
    url: "https://github.com/ggml-org/llama.cpp/releases/download/b13852/llama-b13852-bin-win-cuda-12.4-x64.zip",
    size: 393162362,
    sha256: "18aaf96afafe7ee07391a04960a06742634fd35abdbd1fdce3939cd8406a8a56",
  },
};

/**
 * The readers' servers. `ctxPerSlot` is the context each slot gets (llama-server divides --ctx-size among them): for
 * Surya, the largest page image (about 2,100 tokens, llama.cpp's default cap) and the prompt with the client's
 * SURYA_MAX_TOKENS_FULL_PAGE (12,288) fit with room; for Paddle, its GGUF card's 16,384. `args` are as each GGUF's
 * card says. `heldMiB` is what the server held on the RTX 3060 Laptop once loaded, by its slots: the rise in the card's
 * use as it loaded (README.md, "Readers"; Surya's with two slots was 2,301 MiB at both starts in the queue's log).
 */
export const SERVERS = {
  "surya-2.5": {
    port: 8141,
    alias: "datalab-to/surya-ocr-2.5",
    model: {
      file: ".cache/ocr/s25/models/surya-2.5.gguf",
      url: "https://huggingface.co/datalab-to/surya-ocr-2.5-gguf/resolve/main/surya-2.5.gguf",
      size: 1180178976,
      sha256: "45fa3e587cf5a475f06e949fbe40e67b759dbcee1830e7effbcb172445d4b6bf",
    },
    mmproj: {
      file: ".cache/ocr/s25/models/surya-2.5-mmproj.gguf",
      url: "https://huggingface.co/datalab-to/surya-ocr-2.5-gguf/resolve/main/surya-2.5-mmproj.gguf",
      size: 207345920,
      sha256: "f245dbf784cf73683a273a37fefae0d0d7983b083a5d2fecf9309476f861f659",
    },
    ctxPerSlot: 24576,
    heldMiB: { 1: 1993, 2: 2301 },
    args: ["--jinja", "--special"],
  },
  "paddle-1.8": {
    port: 8142,
    alias: "PaddleOCR-VL-1.8-0.9B",
    model: {
      file: ".cache/ocr/s25/models/PaddleOCR-VL-1.8-GGUF.gguf",
      url: "https://huggingface.co/PaddlePaddle/PaddleOCR-VL-1.8-GGUF/resolve/main/PaddleOCR-VL-1.8-GGUF.gguf",
      size: 935768736,
      sha256: "01583c92c074f87c87b6b79f40097848fdc79c752eb312dd77dfed4af61414ac",
    },
    mmproj: {
      file: ".cache/ocr/s25/models/PaddleOCR-VL-1.8-GGUF-mmproj.gguf",
      url: "https://huggingface.co/PaddlePaddle/PaddleOCR-VL-1.8-GGUF/resolve/main/PaddleOCR-VL-1.8-GGUF-mmproj.gguf",
      size: 881770560,
      sha256: "7562bdda11508e21e988791409a01b2e65a7e7dd97d8ecd5baec475ec76ab567",
    },
    ctxPerSlot: 16384,
    heldMiB: { 1: 2149 },
    args: ["--temp", "0"],
  },
};

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

export const serverBinary = () => resolve(ROOT, LLAMA.dir, "llama-server.exe");
export const stateFile = (name) => resolve(RUN, `${name}.json`);

function spec(name) {
  const server = SERVERS[name];
  if (!server) throw new Error(`no server for reader ${name} (${Object.keys(SERVERS).join(", ")})`);
  return server;
}

/** The arguments llama-server is started with for reader `name` with `parallel` slots on `port`. */
export function serverArgs(name, { parallel = 1, port } = {}) {
  const server = spec(name);
  if (!Number.isInteger(parallel) || parallel < 1) throw new Error(`bad slot count ${parallel}`);
  return [
    "-m", resolve(ROOT, server.model.file),
    "--mmproj", resolve(ROOT, server.mmproj.file),
    "--alias", server.alias,
    "--host", HOST,
    "--port", String(port ?? server.port),
    "--ctx-size", String(parallel * server.ctxPerSlot),
    "--parallel", String(parallel),
    "--no-webui",
    "-ngl", "99",
    // No copies of past requests kept in memory: this build keeps up to 8 GB of them by default, and no two pages
    // share a prompt, so over a long queue the cache only grew the server to 9 GB of RAM.
    "--cache-ram", "0",
    ...server.args,
  ];
}

const hashes = new Map();

/** The SHA-256 of a file, kept for the life of the process for a file of one size and time. */
async function sha256File(file) {
  const { size, mtimeMs } = statSync(file);
  const key = `${file}\n${size}\n${mtimeMs}`;
  if (!hashes.has(key)) {
    hashes.set(key, await new Promise((done, fail) => {
      const hash = createHash("sha256");
      createReadStream(file).on("data", (d) => hash.update(d)).on("end", () => done(hash.digest("hex"))).on("error", fail);
    }));
  }
  return hashes.get(key);
}

/** The build llama-server reports (--version), as "b13852-9bee00577", or null. */
export function binaryBuild(binary = serverBinary()) {
  const run = spawnSync(binary, ["--version"], { encoding: "utf8", windowsHide: true, timeout: 60000 });
  const m = `${run.stdout}\n${run.stderr}`.match(/build (\d+), commit ([0-9a-f]+)/);
  return m ? `b${m[1]}-${m[2]}` : null;
}

/** Throws unless the build and reader `name`'s GGUFs are there and match their pins; resolves to their SHA-256s. */
export async function checkFiles(name) {
  const binary = serverBinary();
  if (!existsSync(binary)) throw new Error(`no llama.cpp build at ${LLAMA.dir} (README.md, "Readers")`);
  const build = binaryBuild(binary);
  if (build !== `${LLAMA.build}-${LLAMA.commit}`) throw new Error(`${binary} is build ${build}, expected ${LLAMA.build}-${LLAMA.commit}`);
  const server = spec(name);
  const gguf = {};
  for (const pin of [server.model, server.mmproj]) {
    const file = resolve(ROOT, pin.file);
    if (!existsSync(file)) throw new Error(`missing ${pin.file} (from ${pin.url})`);
    const sha = await sha256File(file);
    if (sha !== pin.sha256) throw new Error(`${pin.file}: SHA-256 ${sha}, expected ${pin.sha256}`);
    gguf[basename(file)] = sha;
  }
  return { build, gguf };
}

/** The GPU's memory in MiB, { used, total }, from nvidia-smi; null where it gives no reading. */
export function gpuMemory() {
  const run = spawnSync("nvidia-smi", ["--query-gpu=memory.used,memory.total", "--format=csv,noheader,nounits"], { encoding: "utf8", windowsHide: true, timeout: 30000 });
  if (run.status !== 0 || !run.stdout) return null;
  const [used, total] = run.stdout.trim().split("\n")[0].split(",").map((s) => Number(s.trim()));
  return Number.isFinite(used) && Number.isFinite(total) ? { used, total } : null;
}

/**
 * MiB of the GPU held by others than this module's servers (whose own use is `own`). Where nvidia-smi gives no reading
 * (it failed, printed nothing or did not answer in 30 s), Infinity: the GPU counts as taken, so that no reading starts
 * on it unchecked; 0 only where `noNvidia` (OCR_NO_NVIDIA=1) says the machine has no NVIDIA card.
 */
export function otherGpuUse(own = 0, memory = gpuMemory(), { noNvidia = process.env.OCR_NO_NVIDIA === "1" } = {}) {
  if (memory) return Math.max(0, memory.used - own);
  return noNvidia ? 0 : Infinity;
}

/** Why other processes keep a reading off the GPU (they hold `others` MiB of it), as a sentence's end. */
export function gpuTaken(others) {
  return others === Infinity ? "nvidia-smi gives no reading of the GPU's memory" : `other processes hold ${others} MiB of the GPU (more than ${GPU_OTHER_LIMIT})`;
}

/**
 * The most the card's use may rise while reader `name`'s server loads with `parallel` slots: HELD_SLACK times what it
 * was measured to hold with those slots, or, for a number of slots never measured, the figure measured with the most
 * slots scaled to `parallel`.
 */
export function heldBound(name, parallel) {
  const held = spec(name).heldMiB;
  if (held[parallel]) return Math.round(HELD_SLACK * held[parallel]);
  const most = Math.max(...Object.keys(held).map(Number));
  return Math.round((HELD_SLACK * held[most] * parallel) / most);
}

/** An error that says the GPU is taken (run-queue.mjs waits for it rather than stopping). */
function gpuBusy(message) {
  return Object.assign(new Error(message), { gpuBusy: true });
}

/** Whether nothing listens on `port` (127.0.0.1). */
export function portFree(port) {
  return new Promise((done) => {
    const probe = createServer();
    probe.once("error", () => done(false));
    probe.listen(port, HOST, () => probe.close(() => done(true)));
  });
}

async function getJson(url, ms = 5000) {
  const response = await fetch(url, { signal: AbortSignal.timeout(ms) });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.json();
}

/** Whether the server `state` describes answers /health and serves what it says (alias, build, slots). */
export async function healthy(state) {
  try {
    const health = await fetch(`${state.url}/health`, { signal: AbortSignal.timeout(5000) });
    if (!health.ok) return false;
    const props = await getJson(`${state.url}/props`);
    return props.model_alias === state.alias && props.build_info === state.build && props.total_slots === state.parallel;
  } catch {
    return false;
  }
}

/** The path of the program running as `pid`, or null. */
function processPath(pid) {
  const run = spawnSync("powershell", ["-NoProfile", "-Command", `(Get-Process -Id ${Number(pid)} -ErrorAction SilentlyContinue).Path`], { encoding: "utf8", windowsHide: true, timeout: 30000 });
  return run.stdout?.trim() || null;
}

/**
 * Starts reader `name`'s server with `parallel` slots and resolves, once it is healthy, to a handle: { name, url,
 * port, pid, parallel, state, stateFile, stop() }. `own` is the GPU memory this module's other servers hold;
 * `detached` leaves the server running after this process ends (the command line's start). Throws if the files do
 * not match their pins, the port is taken, or the server does not come up; and, with `gpuBusy` set on the error, if
 * other processes hold more than GPU_OTHER_LIMIT MiB of the GPU (or nvidia-smi gives no reading), or the card's use
 * rose by more than heldBound() while the server loaded. A server that fails any check once started is killed.
 */
export async function startServer(name, { parallel = 1, port, own = 0, detached = false, log = () => {} } = {}) {
  const server = spec(name);
  port ??= server.port;
  const { build, gguf } = await checkFiles(name);
  if (!(await portFree(port))) {
    const held = existsSync(stateFile(name)) ? ` (${stateFile(name)} says a server of ours runs there: node scripts/ocr/servers.mjs stop ${name})` : "";
    throw new Error(`port ${port} is taken${held}`);
  }
  const before = gpuMemory();
  const others = otherGpuUse(own, before);
  if (others > GPU_OTHER_LIMIT) throw gpuBusy(gpuTaken(others));
  const args = serverArgs(name, { parallel, port });
  mkdirSync(LOGS, { recursive: true });
  mkdirSync(RUN, { recursive: true });
  const logFile = resolve(LOGS, `${name}-${port}.log`);
  const fd = openSync(logFile, "a");
  writeSync(fd, `\n=== ${new Date().toISOString()} ${serverBinary()} ${args.join(" ")}\n`);
  const child = spawn(serverBinary(), args, { cwd: ROOT, stdio: ["ignore", fd, fd], windowsHide: true, detached });
  closeSync(fd);
  let exited = null;
  child.on("exit", (code) => {
    exited = code ?? -1;
  });
  const url = `http://${HOST}:${port}`;
  const began = Date.now();
  let state;
  try {
    for (;;) {
      if (exited !== null) throw new Error(`llama-server for ${name} exited (${exited}); see ${logFile}`);
      try {
        if ((await fetch(`${url}/health`, { signal: AbortSignal.timeout(5000) })).ok) break;
      } catch {
        // not listening yet
      }
      if (Date.now() - began > 600000) throw new Error(`llama-server for ${name} not healthy after 10 min; see ${logFile}`);
      await sleep(500);
    }
    const props = await getJson(`${url}/props`);
    const problems = [];
    if (props.build_info !== build) problems.push(`build ${props.build_info}, expected ${build}`);
    if (props.model_alias !== server.alias) problems.push(`alias ${props.model_alias}, expected ${server.alias}`);
    if (props.total_slots !== parallel) problems.push(`${props.total_slots} slots, expected ${parallel}`);
    if (problems.length) throw new Error(`llama-server for ${name}: ${problems.join("; ")}`);
    const after = gpuMemory();
    if (before && !after) throw gpuBusy(`nvidia-smi gave no reading of the GPU's memory once llama-server for ${name} was up`);
    const rise = before ? Math.max(0, after.used - before.used) : null;
    const bound = heldBound(name, parallel);
    if (rise > bound) {
      throw gpuBusy(`the GPU's use rose by ${rise} MiB while llama-server for ${name} loaded, more than the ${bound} MiB it may hold with ${parallel} slot(s): another process took GPU memory meanwhile`);
    }
    state = {
      reader: name,
      alias: server.alias,
      url,
      port,
      pid: child.pid,
      parallel,
      ctx: parallel * server.ctxPerSlot,
      build,
      gguf,
      args: args.map((a) => a.replace(/\\/g, "/").replace(`${ROOT.replace(/\\/g, "/")}/`, "")),
      vramMiB: rise,
      log: logFile.replace(/\\/g, "/").replace(`${ROOT.replace(/\\/g, "/")}/`, ""),
      started: new Date().toISOString(),
    };
    writeFileSync(stateFile(name), JSON.stringify(state, null, 2) + "\n");
  } catch (error) {
    // Killed on any failure, so that no server is left holding the GPU and the port with no state file to stop it by.
    if (exited === null) {
      child.kill();
      for (let i = 0; i < 60 && exited === null; i++) await sleep(250);
    }
    throw error;
  }
  log(`server ${name}: ${url}, ${parallel} slot(s), build ${build}, up in ${((Date.now() - began) / 1000).toFixed(1)} s, ${state.vramMiB ?? "?"} MiB of the GPU`);
  if (detached) child.unref();
  const handle = {
    name,
    url,
    port,
    pid: child.pid,
    parallel,
    state,
    stateFile: stateFile(name),
    child,
    get exited() {
      return exited !== null;
    },
    async stop() {
      if (exited === null) {
        child.kill();
        for (let i = 0; i < 60 && exited === null; i++) await sleep(250);
      }
      removeState(name, child.pid);
    },
    /** Kills the server at once (for an exiting process, which cannot wait). */
    kill() {
      if (exited === null) child.kill();
      removeState(name, child.pid);
    },
  };
  return handle;
}

function removeState(name, pid) {
  try {
    if (JSON.parse(readFileSync(stateFile(name), "utf8")).pid === pid) unlinkSync(stateFile(name));
  } catch {
    // gone already
  }
}

/** The state files of the servers that should be running, each with `alive` and `healthy`. */
export async function servers() {
  if (!existsSync(RUN)) return [];
  const out = [];
  for (const file of readdirSync(RUN).filter((f) => f.endsWith(".json"))) {
    const state = JSON.parse(readFileSync(resolve(RUN, file), "utf8"));
    const path = processPath(state.pid);
    const alive = !!path && resolve(path).toLowerCase() === serverBinary().toLowerCase();
    out.push({ ...state, alive, healthy: alive && (await healthy(state)) });
  }
  return out;
}

/** Stops the server a state file names, if the PID in it is still this build's llama-server; removes the file. */
export async function stopByState(name) {
  const file = stateFile(name);
  if (!existsSync(file)) return false;
  const state = JSON.parse(readFileSync(file, "utf8"));
  const path = processPath(state.pid);
  if (path && resolve(path).toLowerCase() === serverBinary().toLowerCase()) {
    process.kill(state.pid);
    for (let i = 0; i < 60 && processPath(state.pid); i++) await sleep(250);
  }
  unlinkSync(file);
  return true;
}

async function main() {
  const [command, ...rest] = process.argv.slice(2);
  const opts = { parallel: 1, port: undefined, names: [] };
  for (const arg of rest) {
    const [key, value] = arg.replace(/^--/, "").split(/=(.*)/s);
    if (key === "parallel") opts.parallel = Number(value);
    else if (key === "port") opts.port = Number(value);
    else if (!arg.startsWith("--")) opts.names.push(arg);
    else throw new Error(`unknown option ${arg}`);
  }
  if (command === "check") {
    for (const name of opts.names.length ? opts.names : Object.keys(SERVERS)) {
      const { build, gguf } = await checkFiles(name);
      console.log(`${name}: llama.cpp ${build}; ${Object.entries(gguf).map(([f, s]) => `${f} ${s}`).join("; ")}`);
    }
  } else if (command === "start") {
    if (opts.names.length !== 1) throw new Error("start <reader>");
    const own = (await servers()).filter((s) => s.alive).reduce((n, s) => n + (s.vramMiB ?? 0), 0);
    const handle = await startServer(opts.names[0], { parallel: opts.parallel, port: opts.port, own, detached: true, log: console.log });
    console.log(`state: ${handle.stateFile}`);
  } else if (command === "status") {
    const list = await servers();
    for (const s of list) console.log(`${s.reader}: ${s.url}, pid ${s.pid}, ${s.parallel} slot(s), ${s.alive ? (s.healthy ? "healthy" : "not answering") : "not running"} (started ${s.started})`);
    if (!list.length) console.log("no server running");
    const memory = gpuMemory();
    if (memory) console.log(`GPU: ${memory.used} of ${memory.total} MiB in use`);
  } else if (command === "stop") {
    for (const name of opts.names.length ? opts.names : Object.keys(SERVERS)) if (await stopByState(name)) console.log(`stopped ${name}`);
  } else {
    throw new Error("usage: servers.mjs check | start <reader> [--parallel=N] [--port=N] | status | stop [<reader>]");
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 2;
  });
}

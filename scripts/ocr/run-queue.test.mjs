import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { CPU_FREE_MEMORY, laneIo, laneOf, loadQueue, ocrArgs, offsetRuns, pageList, parseArgs, passes, printedNumbers, progress, READERS, repeatedPages, runLane, runLanes, splitLanes, waitForMemory } from "./run-queue.mjs";
import { GPU_OTHER_LIMIT, gpuTaken, heldBound, otherGpuUse, SERVERS, serverArgs } from "./servers.mjs";

describe("pageList", () => {
  it("reads ranges and single pages, in order and without repeats", () => {
    expect(pageList("5-8,12,7")).toEqual([5, 6, 7, 8, 12]);
    expect(() => pageList("8-5")).toThrow(/bad page range/);
    expect(() => pageList("x")).toThrow(/bad page spec/);
  });
});

describe("the queue", () => {
  const queue = loadQueue();

  it("is consistent: page counts, the total, one id and one output folder a reading", () => {
    const total = queue.jobs.reduce((n, job) => n + pageList(job.pages).length, 0);
    expect(queue.pages).toBe(total);
    for (const job of queue.jobs) expect(job.pageCount, job.id).toBe(pageList(job.pages).length);
    const outs = queue.jobs.flatMap((job) => passes(job).map((pass) => pass.out));
    expect(new Set(outs).size).toBe(outs.length);
  });

  it("keeps the 8 vendored works on Surya 0.17.1's readings, reads Fraktur with Kraken and the rest with Surya 2.5, the German ones with Paddle too", () => {
    const vendored = ["le-tartuffe", "le-misanthrope", "le-bourgeois-gentilhomme", "les-fourberies-de-scapin", "les-femmes-savantes", "le-jeu-de-l-amour-et-du-hasard", "le-barbier-de-seville", "les-malheurs-de-sophie"];
    for (const job of queue.jobs) {
      const old = vendored.includes(job.id);
      expect(["roman", "fraktur"], job.id).toContain(job.type);
      expect(job.reader, job.id).toBe(old ? "surya-0.17.1" : job.type === "fraktur" ? "kraken-ppocrv6" : "surya-2.5");
      expect(job.root, job.id).toBe(READERS[job.reader].root);
      expect(job.out, job.id).toBe(`${job.root}/${job.group}/${job.id}`);
      if (job.lang === "de") expect(job.second, job.id).toEqual({ reader: "paddle-1.8", root: ".cache/ocr/out-paddle", out: `.cache/ocr/out-paddle/${job.group}/${job.id}` });
      else expect(job.second, job.id).toBeUndefined();
    }
    expect(queue.jobs.filter((job) => job.reader === "surya-0.17.1").reduce((n, job) => n + job.pageCount, 0)).toBe(899);
  });

  it("pins every source, or fetches it", () => {
    for (const job of queue.jobs) expect(job.sha256 || job.fetch, job.id).toBeTruthy();
  });

  it("keeps the jobs of one work together, in the order of its text", () => {
    const works = queue.jobs.map((job) => job.work);
    for (const work of new Set(works)) {
      const at = works.flatMap((w, i) => (w === work ? [i] : []));
      expect(at.at(-1) - at[0] + 1, work).toBe(at.length);
    }
    const liaisons = queue.jobs.filter((job) => job.id.startsWith("les-liaisons-dangereuses-2")).map((job) => job.pages);
    expect(liaisons).toEqual(["13-128", "145-152", "137-144", "129-136", "153-299"]);
  });

  it("names no witness from a source the corpus rejects, but for Jenseits' collation with Gutenberg #7204", () => {
    for (const job of queue.jobs) {
      for (const witness of job.witness ?? []) {
        expect(witness, job.id).not.toMatch(/documentArchiv|zeno\.org/i);
        if (job.id !== "jenseits-von-gut-und-boese") expect(witness, job.id).not.toMatch(/Projekt Gutenberg-DE/i);
      }
    }
  });
});

describe("loadQueue", () => {
  const dir = mkdtempSync(join(tmpdir(), "queue-"));
  const write = (queue) => {
    const file = join(dir, `${Math.random().toString(36).slice(2)}.json`);
    writeFileSync(file, JSON.stringify(queue));
    return file;
  };
  const job = { id: "a", source: "a.pdf", sha256: "0", pages: "1-3", pageCount: 3, reader: "surya-2.5", root: "out", out: "out/a" };

  it("throws for a page count its pages do not give, or a wrong total", () => {
    expect(() => loadQueue(write({ pages: 3, jobs: [{ ...job, pageCount: 4 }] }))).toThrow(/pageCount 4/);
    expect(() => loadQueue(write({ pages: 4, jobs: [job] }))).toThrow(/"pages" is 4/);
    expect(loadQueue(write({ pages: 3, jobs: [job] })).jobs).toHaveLength(1);
  });

  it("throws for a reader it does not know, or a reading outside its root or where the other goes", () => {
    expect(() => loadQueue(write({ jobs: [{ ...job, reader: "tesseract" }] }))).toThrow(/no reader tesseract/);
    expect(() => loadQueue(write({ jobs: [{ ...job, out: "elsewhere/a" }] }))).toThrow(/outside its root/);
    expect(() => loadQueue(write({ jobs: [{ ...job, second: { reader: "paddle-1.8", root: "out", out: "out/a" } }] }))).toThrow(/both readings/);
  });

  it("throws for an id used twice, or a fetch that does not cover the pages read", () => {
    expect(() => loadQueue(write({ jobs: [job, job] }))).toThrow(/id used twice/);
    expect(() => loadQueue(write({ jobs: [{ ...job, fetch: { commons: "x.djvu", pages: "1-2" } }] }))).toThrow(/cover the pages read/);
  });

  afterAll(() => rmSync(dir, { recursive: true, force: true }));
});

describe("the readings of a job", () => {
  const job = { id: "w", source: ".cache/ocr/dl/de/w.pdf", pages: "5-6", reader: "surya-2.5", root: "o", out: "o/de/w", options: ["--ppi", "400"], second: { reader: "paddle-1.8", root: "p", out: "p/de/w" } };

  it("are the job's reader's, then the second", () => {
    expect(passes(job).map((pass) => pass.reader)).toEqual(["surya-2.5", "paddle-1.8"]);
    expect(passes({ ...job, second: undefined })).toHaveLength(1);
  });

  it("run ocr.py with the reader, its server's state file, the reading's folder and the job's options", () => {
    const args = ocrArgs(job, "5-6", passes(job)[1], "run/paddle-1.8.json");
    expect(args.slice(1, 5)).toEqual(["--reader", "paddle-1.8", "--server", "run/paddle-1.8.json"]);
    expect(args[args.indexOf("--out") + 1].replace(/\\/g, "/")).toMatch(/\/p\/de\/w$/);
    expect(args.slice(-3, -1)).toEqual(["--ppi", "400"]);
    expect(ocrArgs({ ...job, reader: "surya-0.17.1" }, "5-6", { reader: "surya-0.17.1", out: "o/de/w" }, null)).not.toContain("--server");
  });

  it("run ocr_fraktur.py for Kraken, which needs no server", () => {
    const fraktur = { ...job, reader: "kraken-ppocrv6", root: READERS["kraken-ppocrv6"].root, out: ".cache/ocr/out-s25/de/w" };
    const args = ocrArgs(fraktur, "5-6", passes(fraktur)[0], null);
    expect(args[0].replace(/\\/g, "/")).toMatch(/\/scripts\/ocr\/ocr_fraktur\.py$/);
    expect(args.slice(1, 3)).toEqual(["--reader", "kraken-ppocrv6"]);
    expect(args).not.toContain("--server");
    expect(ocrArgs(fraktur, "5-6", passes(fraktur)[1], "run/paddle-1.8.json")[0].replace(/\\/g, "/")).toMatch(/\/scripts\/ocr\/ocr\.py$/);
    expect(READERS["kraken-ppocrv6"]).toMatchObject({ cpu: true, script: "ocr_fraktur.py" });
    expect(READERS["kraken-ppocrv6"].server).toBeUndefined();
  });

  it("start each server on its own port, with a context of its slots times a slot's", () => {
    const ports = Object.values(SERVERS).map((server) => server.port);
    expect(new Set(ports).size).toBe(ports.length);
    const args = serverArgs("surya-2.5", { parallel: 2 });
    expect(args[args.indexOf("--parallel") + 1]).toBe("2");
    expect(Number(args[args.indexOf("--ctx-size") + 1])).toBe(2 * SERVERS["surya-2.5"].ctxPerSlot);
    expect(args).toEqual(expect.arrayContaining(["--alias", "datalab-to/surya-ocr-2.5", "--jinja", "--special", "-ngl", "99"]));
    // No host memory spent on caching past requests.
    expect(args[args.indexOf("--cache-ram") + 1]).toBe("0");
    expect(() => serverArgs("tesseract")).toThrow(/no server/);
  });
});

describe("the GPU check", () => {
  it("counts the card's use less the queue's own server, and the GPU as taken where nvidia-smi gives no reading", () => {
    expect(otherGpuUse(2301, { used: 2900, total: 6144 })).toBe(599);
    expect(otherGpuUse(0, null, { noNvidia: false })).toBe(Infinity);
    expect(otherGpuUse(0, null, { noNvidia: true })).toBe(0);
    expect(otherGpuUse(0, null, { noNvidia: false }) > GPU_OTHER_LIMIT).toBe(true);
    expect(gpuTaken(Infinity)).toMatch(/nvidia-smi gives no reading/);
    expect(gpuTaken(3000)).toMatch(/3000 MiB/);
  });

  it("bounds the rise a server's loading may make by what it was measured to hold", () => {
    expect(heldBound("surya-2.5", 2)).toBe(Math.round(1.25 * 2301));
    expect(heldBound("surya-2.5", 1)).toBe(Math.round(1.25 * 1993));
    expect(heldBound("paddle-1.8", 1)).toBe(Math.round(1.25 * 2149));
    expect(heldBound("surya-2.5", 4)).toBe(Math.round(1.25 * 2301 * 2));
    // LM Studio loading a 3 GB model while Surya's server loads: a rise of about 5,300 MiB is refused.
    expect(2301 + 3000 > heldBound("surya-2.5", 2)).toBe(true);
  });
});

describe("the lanes", () => {
  const queue = loadQueue();
  /** A lane's share as "<job> <reader>" lines. */
  const readings = (items) => items.flatMap(({ job, passes: mine }) => mine.map((pass) => `${job.id} ${pass.reader}`));
  /** A job of two pages read by `reader`, and by `second` too if given. */
  const job = (id, reader, second) => ({ id, pages: "1-2", reader, ...(second ? { second: { reader: second } } : {}) });
  /** A promise and the function that settles it. */
  const gate = () => {
    let open;
    const promise = new Promise((done) => (open = done));
    return { promise, open };
  };
  /** A lane's io that makes each reading through `reading(lane, job, pass)` and records what the lane did in `events`. */
  const fakeIo = (events, reading) => (lane) => ({
    say: (line) => events.push(`${lane}: ${line}`),
    pages: null,
    done: () => false,
    check: async () => {},
    coming: () => undefined,
    arrived: async () => true,
    async read(j, pass) {
      events.push(`${lane}: start ${j.id} ${pass.reader}`);
      const code = await reading(lane, j, pass);
      events.push(`${lane}: end ${j.id} ${pass.reader} ${code}`);
      return code;
    },
  });

  it("send Kraken's readings to the CPU lane and every other to the GPU lane, each in the queue's order", () => {
    expect(["surya-0.17.1", "surya-2.5", "paddle-1.8", "kraken-ppocrv6"].map(laneOf)).toEqual(["gpu", "gpu", "gpu", "cpu"]);
    const work = splitLanes(queue.jobs);
    expect(Object.keys(work)).toEqual(["gpu", "cpu"]);
    const fraktur = queue.jobs.filter((j) => j.type === "fraktur");
    expect(fraktur).toHaveLength(8);
    expect(readings(work.cpu)).toEqual(fraktur.map((j) => `${j.id} kraken-ppocrv6`));
    // Every other reading is the GPU lane's, the Fraktur jobs' Paddle readings too, none of them waiting for Kraken's.
    const all = queue.jobs.flatMap((j) => passes(j).map((pass) => `${j.id} ${pass.reader}`));
    expect(readings(work.gpu)).toEqual(all.filter((r) => !r.endsWith(" kraken-ppocrv6")));
    for (const j of fraktur) expect(readings(work.gpu), j.id).toContain(`${j.id} paddle-1.8`);
    expect(readings(work.gpu).length + readings(work.cpu).length).toBe(all.length);
  });

  it("are chosen by --lanes=gpu|cpu|both, both by default", () => {
    expect(parseArgs([]).lanes).toEqual(["gpu", "cpu"]);
    expect(parseArgs(["--lanes=both"]).lanes).toEqual(["gpu", "cpu"]);
    expect(parseArgs(["--lanes=cpu", "--only=winnetou-1", "--pages=6-7"])).toMatchObject({ lanes: ["cpu"], pages: "6-7" });
    expect(parseArgs(["--lanes=gpu", "--from=winnetou-1", "--no-fetch"])).toMatchObject({ lanes: ["gpu"], from: "winnetou-1", fetch: false });
    expect(() => parseArgs(["--lanes=tpu"])).toThrow(/gpu, cpu or both/);
    expect(() => parseArgs(["--lanes"])).toThrow(/gpu, cpu or both/);
    const winnetou = queue.jobs.find((j) => j.id === "winnetou-1");
    expect(splitLanes([winnetou], ["cpu"])).toEqual({ cpu: [{ job: winnetou, passes: [passes(winnetou)[0]] }] });
    expect(splitLanes([winnetou], ["gpu"])).toEqual({ gpu: [{ job: winnetou, passes: [winnetou.second] }] });
    expect(splitLanes(queue.jobs.filter((j) => j.type !== "fraktur"), ["cpu"])).toEqual({ cpu: [] });
  });

  it("read side by side, and the runner ends once both have", async () => {
    const jobs = [job("a", "surya-2.5"), job("k", "kraken-ppocrv6", "paddle-1.8"), job("b", "surya-2.5")];
    const events = [];
    // Kraken's reading goes on until the GPU lane has started its last, and the GPU lane's first waits for Kraken's to
    // start: lanes read one after the other would never end.
    const krakenStarted = gate();
    const lastGpuStarted = gate();
    let settled = false;
    const running = runLanes(
      splitLanes(jobs),
      fakeIo(events, async (lane, j) => {
        if (lane === "cpu") {
          krakenStarted.open();
          await lastGpuStarted.promise;
        } else {
          await krakenStarted.promise;
          if (j.id === "b") lastGpuStarted.open();
        }
        return 0;
      }),
    ).then((ends) => {
      settled = true;
      return ends;
    });
    expect(await running).toEqual({ gpu: { failed: 0 }, cpu: { failed: 0 } });
    expect(settled).toBe(true);
    expect(events.filter((e) => e.startsWith("gpu: start"))).toEqual(["gpu: start a surya-2.5", "gpu: start k paddle-1.8", "gpu: start b surya-2.5"]);
    expect(events.indexOf("cpu: start k kraken-ppocrv6")).toBeLessThan(events.indexOf("gpu: end a surya-2.5 0"));
    expect(events).toEqual(expect.arrayContaining(["gpu: == lane end: 0 job(s) skipped or failed", "cpu: == lane end: 0 job(s) skipped or failed"]));

    // The GPU lane done, the runner still waits for the CPU lane.
    const slow = gate();
    settled = false;
    const waiting = runLanes(
      splitLanes(jobs),
      fakeIo(events, async (lane) => {
        if (lane === "cpu") await slow.promise;
        return 0;
      }),
    ).then((ends) => {
      settled = true;
      return ends;
    });
    await new Promise((done) => setTimeout(done, 20));
    expect(events.filter((e) => e === "gpu: == lane end: 0 job(s) skipped or failed")).toHaveLength(2);
    expect(settled).toBe(false);
    slow.open();
    expect(await waiting).toEqual({ gpu: { failed: 0 }, cpu: { failed: 0 } });
  });

  it("go on past a failed reading, and one lane goes on when the other is stopped", async () => {
    const jobs = [job("a", "surya-2.5"), job("k1", "kraken-ppocrv6", "paddle-1.8"), job("b", "surya-2.5"), job("k2", "kraken-ppocrv6")];
    const events = [];
    const gpuStopped = gate();
    const ends = await runLanes(
      splitLanes(jobs),
      fakeIo(events, async (lane, j, pass) => {
        if (lane === "cpu") {
          // Kraken fails on k1, and reads k2 only once the GPU lane has stopped.
          if (j.id === "k1") return 1;
          await gpuStopped.promise;
          return 0;
        }
        if (j.id === "a") return 2;
        if (pass.reader === "paddle-1.8") {
          gpuStopped.open();
          throw new Error("server paddle-1.8 could not start");
        }
        return 0;
      }),
    );
    expect(ends.cpu).toEqual({ failed: 1 });
    expect(events).toEqual(expect.arrayContaining(["cpu: end k1 kraken-ppocrv6 1", "cpu: end k2 kraken-ppocrv6 0", "cpu: == lane end: 1 job(s) skipped or failed"]));
    // The GPU lane went on past a's failed reading, and stopped at the server that could not start, reading no more.
    expect(ends.gpu.failed).toBe(1);
    expect(ends.gpu.error.message).toMatch(/could not start/);
    expect(events).toContain("gpu: start k1 paddle-1.8");
    expect(events).not.toContain("gpu: start b surya-2.5");
    expect(events).toContain("gpu: == lane stopped: server paddle-1.8 could not start (1 job(s) skipped or failed before)");
  });

  it("skip a job whose source does not match in its own lane only", async () => {
    const events = [];
    const io = fakeIo(events, async () => 0);
    const ends = await runLanes(splitLanes([job("k", "kraken-ppocrv6", "paddle-1.8"), job("x", "kraken-ppocrv6")]), (lane) => ({
      ...io(lane),
      check: async (j) => {
        if (lane === "cpu" && j.id === "k") throw new Error("source missing");
      },
    }));
    expect(ends).toEqual({ gpu: { failed: 0 }, cpu: { failed: 1 } });
    expect(events).toEqual(expect.arrayContaining(["cpu: skip k: source missing", "cpu: end x kraken-ppocrv6 0", "gpu: end k paddle-1.8 0"]));
  });

  it("start a CPU reading only while more than 4 GB of memory is free, looking again every minute", async () => {
    const GB = 1024 ** 3;
    expect(CPU_FREE_MEMORY).toBe(4 * GB);
    const said = [];
    const frees = [3 * GB, 4 * GB, 6 * GB];
    let waits = 0;
    const wait = async () => {
      waits++;
    };
    expect(await waitForMemory((line) => said.push(line), { free: () => frees.shift(), wait })).toBe(true);
    expect(waits).toBe(2);
    expect(said).toEqual([expect.stringMatching(/^waiting for memory: 3\.0 GB free, not more than 4\.0/), "memory free again"]);
    expect(await waitForMemory((line) => said.push(line), { free: () => 5 * GB, wait })).toBe(false);
    expect(said).toHaveLength(2);
  });

  /**
   * laneIo's stand-ins for `lane`, recording in `events` what they are asked for as "<lane>: <what>", and the lane's
   * log lines as "<lane>| <line>".
   */
  const deps = (events, lane, more = {}) => ({
    servers: {
      serverFor: async (reader) => {
        events.push(`${lane}: serverFor ${reader}`);
        return `${reader}.json`;
      },
      stopAll: async () => {
        events.push(`${lane}: stopAll`);
      },
    },
    fetches: { coming: () => undefined, missing: () => 0, arrival: async () => true },
    say: (line) => events.push(`${lane}| ${line}`),
    state: () => ({ read: 0, assembled: false }),
    check: async () => {},
    memory: async () => {
      events.push(`${lane}: memory`);
    },
    ocr: async (j, spec, pass, server) => {
      events.push(`${lane}: ocr ${j.id} ${pass.reader} ${server}`);
      return 0;
    },
    ...more,
  });
  /** Waits until `ok()` holds. */
  const until = async (ok) => {
    while (!ok()) await new Promise((done) => setTimeout(done, 1));
  };

  it("make a GPU reading once its reader's server is up, and a CPU reading once memory is free, with no server", async () => {
    const events = [];
    const memoryFree = gate();
    const running = runLanes(splitLanes([job("a", "surya-2.5"), job("k", "kraken-ppocrv6", "paddle-1.8")]), (lane) =>
      laneIo(
        lane,
        deps(events, lane, {
          memory: async () => {
            events.push(`${lane}: memory`);
            await memoryFree.promise;
          },
        }),
      ),
    );
    // While the CPU lane waits for memory, its reading not started, the GPU lane reads to its end.
    await until(() => events.includes("gpu| == lane end: 0 job(s) skipped or failed"));
    expect(events.filter((e) => e.startsWith("cpu"))).toEqual(["cpu: memory"]);
    memoryFree.open();
    expect(await running).toEqual({ gpu: { failed: 0 }, cpu: { failed: 0 } });
    expect(events.filter((e) => e.startsWith("gpu: "))).toEqual([
      "gpu: serverFor surya-2.5",
      "gpu: ocr a surya-2.5 surya-2.5.json",
      "gpu: serverFor paddle-1.8",
      "gpu: ocr k paddle-1.8 paddle-1.8.json",
      "gpu: stopAll",
    ]);
    expect(events.filter((e) => e.startsWith("cpu: "))).toEqual(["cpu: memory", "cpu: ocr k kraken-ppocrv6 null"]);
    expect(events.indexOf("cpu| == lane end: 0 job(s) skipped or failed")).toBeGreaterThan(events.indexOf("cpu: ocr k kraken-ppocrv6 null"));
  });

  it("end a lane however it ends, the GPU lane stopping its server and the CPU lane none", async () => {
    // runLane ends a lane that reads to its end and one an error stops; an end that fails is logged.
    const events = [];
    const ended = [];
    const io = fakeIo(events, async (lane, j) => {
      if (j.id === "b") throw new Error("server surya-2.5 could not start");
      return 0;
    });
    const ends = await runLanes(splitLanes([job("a", "surya-2.5"), job("b", "surya-2.5"), job("k", "kraken-ppocrv6")]), (lane) => ({
      ...io(lane),
      end: async () => {
        ended.push(lane);
        if (lane === "cpu") throw new Error("gone");
      },
    }));
    expect(ends.gpu.error.message).toBe("server surya-2.5 could not start");
    expect(ends.cpu).toEqual({ failed: 0 });
    expect(ended.sort()).toEqual(["cpu", "gpu"]);
    expect(events).toContain("cpu: could not end the lane cleanly: gone");

    // The GPU lane's end stops its server, after the lane's last reading or the error that stopped it.
    for (const stopped of [false, true]) {
      const seen = [];
      const servers = {
        serverFor: async (reader) => {
          if (stopped) throw new Error(`server ${reader} could not start`);
          return `${reader}.json`;
        },
        stopAll: async () => {
          seen.push("gpu: stopAll");
        },
      };
      const end = await runLane(splitLanes([job("a", "surya-2.5")]).gpu, laneIo("gpu", deps(seen, "gpu", { servers })));
      expect(end.error?.message).toBe(stopped ? "server surya-2.5 could not start" : undefined);
      expect(seen.filter((e) => e === "gpu: stopAll")).toHaveLength(1);
      expect(seen.at(-1)).toBe("gpu: stopAll");
    }
    expect(laneIo("cpu", deps([], "cpu")).end).toBeNull();
  });

  it("stop the GPU lane's server while it waits for page images, never from the CPU lane", async () => {
    const events = [];
    const fetches = {
      coming: () => 3,
      missing: (j) => (j.id === "f" ? 3 : 0),
      arrival: async (j) => {
        events.push(`arrival ${j.id}`);
        return true;
      },
    };
    expect(await laneIo("gpu", deps(events, "gpu", { fetches })).arrived({ id: "f" })).toBe(true);
    expect(await laneIo("gpu", deps(events, "gpu", { fetches })).arrived({ id: "g" })).toBe(true);
    expect(await laneIo("cpu", deps(events, "cpu", { fetches })).arrived({ id: "f" })).toBe(true);
    expect(events).toEqual(["gpu: stopAll", "arrival f", "arrival g", "arrival f"]);
  });
});

describe("progress", () => {
  const dir = mkdtempSync(join(tmpdir(), "progress-"));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const job = { id: "t", source: join(dir, "book.pdf"), pages: "5-7", out: dir };

  it("calls a reading put together from a trial's pages alone not assembled", () => {
    mkdirSync(join(dir, "book", "pages"), { recursive: true });
    for (const n of [5, 6]) writeFileSync(join(dir, "book", "pages", `000${n}.json`), "{}");
    writeFileSync(join(dir, "book", "text.txt"), "x\n");
    writeFileSync(join(dir, "book", "pages.json"), JSON.stringify({ pages: [{ page: 5 }, { page: 6 }] }));
    expect(progress(job, pageList(job.pages))).toEqual({ read: 2, assembled: false });
    writeFileSync(join(dir, "book", "pages", "0007.json"), "{}");
    writeFileSync(join(dir, "book", "pages.json"), JSON.stringify({ pages: [{ page: 5 }, { page: 6 }, { page: 7 }] }));
    expect(progress(job, pageList(job.pages))).toEqual({ read: 3, assembled: true });
  });
});

describe("printedNumbers", () => {
  it("finds a number at either end of a running head, and alone at the foot", () => {
    expect(printedNumbers("14 MÉMOIRES D'UN ANE\nl'homme en aidant sa femme")).toContain(14);
    expect(printedNumbers("LES BEMBEX. 293\nd'où, et s'abat sans recul")).toContain(293);
    expect(printedNumbers("Ihr Brief hat mich erst\nvor einigen Tagen erreicht.\n— 9 —")).toContain(9);
  });

  it("reads the letters OCR makes of digits", () => {
    expect(printedNumbers("i5 DISCOURS\ntexte")).toContain(15);
    expect(printedNumbers("3o4 SOUVENIRS ENTOMOLOGIQUES\ntexte")).toContain(304);
  });

  it("takes no number from inside a line", () => {
    expect(printedNumbers("Il partit le 12 mai avec 300 hommes\net revint")).toEqual([]);
  });
});

describe("offsetRuns and repeatedPages", () => {
  /** A scan of `count` pages, page p printed `number(p)` in its head, null for none. */
  const scan = (count, number) =>
    Array.from({ length: count }, (_, i) => {
      const n = number(i + 1);
      return `${n === null ? "" : `${n} LE ROMAN`}\nLigne de texte de la page ${i + 1} avec des mots qui changent ${i * 7}.`;
    });
  const all = (count) => Array.from({ length: count }, (_, i) => i + 1);

  it("gives one run for a scan whose numbers keep step", () => {
    expect(offsetRuns(scan(40, (p) => p + 4), all(40))).toEqual([{ offset: 4, from: 1, to: 40, count: 40 }]);
  });

  it("steps forward where a leaf is missing, and back past a plate", () => {
    // Printed 20–21 are not in the scan (page 20 is printed 22); page 31 is a plate, unnumbered.
    const texts = scan(50, (p) => (p < 20 ? p : p < 31 ? p + 2 : p === 31 ? null : p + 1));
    expect(offsetRuns(texts, all(50)).map(({ offset, from, to }) => [offset, from, to])).toEqual([
      [0, 1, 19],
      [2, 20, 30],
      [1, 32, 50],
    ]);
  });

  it("drops a short stretch of misread numbers between two runs of one offset", () => {
    const texts = scan(40, (p) => (p >= 18 && p <= 21 ? p + 300 : p));
    expect(offsetRuns(texts, all(40))).toEqual([{ offset: 0, from: 1, to: 40, count: 36 }]);
  });

  it("keeps gatherings bound out of order", () => {
    // Printed 9–16 come before 1–8 (pages 1–8 and 9–16 swapped).
    const texts = scan(40, (p) => (p <= 8 ? p + 8 : p <= 16 ? p - 8 : p));
    expect(offsetRuns(texts, all(40)).map((r) => r.offset)).toEqual([8, -8, 0]);
  });

  it("finds a page shot twice", () => {
    const page = "Diet, und das Schloß wird in dem Walde prangen, und es werden manche Männer kommen, die es sehen und die das Gute loben, das in dem Lande geschehen ist, und die Frauen werden es auch sehen.";
    const texts = ["Ein ganz anderer Text auf dieser Seite, der mit dem folgenden nichts gemein hat und seine eigenen Wörter trägt, viele und verschiedene, damit er lang genug ist.", page, "Noch eine Seite mit eigenen Worten, die keiner anderen gleicht und ihren Weg geht, lang genug für einen Vergleich mit allen anderen Seiten dieses Bandes.", page];
    expect(repeatedPages(texts, [1, 2, 3, 4])).toEqual([[2, 4]]);
  });
});

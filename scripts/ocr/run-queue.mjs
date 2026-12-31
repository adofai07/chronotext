#!/usr/bin/env node
// Reads the OCR queue (queue.json beside this script) with ocr.py (and ocr_fraktur.py for Fraktur), one job at a
// time, in the queue's order.
//
// A job is one source (a PDF, an image ZIP or a folder of page images under .cache/ocr/dl/), the pages of the work in
// it, the reader (`reader`), and the folder its reading goes to (`out`, under the reader's output root `root`); a
// German work's job has a second reading, Paddle's (`second`: its reader, root and folder), read after the first. Each
// job has its own output folder, so that two works read from one volume (the Molière tomes) never overwrite each
// other's text.txt. The readers keep every page they read under OUT/<source>/pages/, so a run that stops (a reboot, a
// crash, Ctrl-C) loses at most the pages being read, and the runner started again goes on where it stopped: a reading
// whose pages are all read and whose text was put together from exactly those pages is skipped without loading a
// reader, and one read in part is handed to its reader again, which reads only the pages missing.
//
// The readers (README.md, "Readers"): surya-0.17.1 runs in ocr.py's own process, on torch, with the Python of
// .cache/ocr/venv (OCR_PYTHON_017 names another); the 8 works vendored from its readings keep them. surya-2.5 and
// paddle-1.8 read from a llama-server each (servers.mjs), with the Python of .cache/ocr/s25/venv (OCR_PYTHON names
// another). A Fraktur job (README.md, "Fraktur") is read first by kraken-ppocrv6, ocr_fraktur.py on the CPU with the
// Python of .cache/ocr/fraktur/venv (OCR_PYTHON_FRAKTUR names another); it needs no server (the runner stops its own
// while Kraken reads) and does not wait for the GPU. Before each reading the runner makes sure the server it needs runs
// and answers (starting it, on the reader's own port, if not), having stopped the other reader's first, so that one
// model holds the GPU at a time; it stops its server when it ends and while it waits for page images. Surya 2.5's
// server has SURYA_SLOTS slots (--parallel=N), and ocr.py sends it as many pages at once. The GPU is shared: no reading
// on it starts while other processes hold more than GPU_OTHER_LIMIT MiB of its memory, or while nvidia-smi gives no
// reading (servers.mjs); the runner stops its server and waits, looking again every minute, and so it does when a
// server is refused for the GPU's sake as it starts. A server that cannot start for any other reason stops the queue.
//
// Before a job runs, its source must be there and match the SHA-256 the queue pins (for a folder of page images, the
// SHA-256 of its sha256.txt, which lists every image's own, and each image is checked against its line); a job whose
// source is missing or differs is skipped and logged, and the queue goes on. So does a job that fails.
//
// A scan on Wikimedia Commons (a Gallica or HathiTrust copy that exists only there, or a complete one where
// archive.org's copies lack pages) is read from Commons' own renderings of its pages, 1920 pixels wide, saved as
// <folder>/p0001.jpg… with the file's page numbers: the job's `fetch` names the file and its pages. Commons answers
// such requests slowly (HTTP 429 after a few in a row), so the runner fetches the missing ones in the background, a
// request every FETCH_GAP and as long after a 429 as it asks, while Surya reads the other jobs, and reads a job whose
// pages are still coming once the rest of the queue is done. When a folder is complete it writes its sha256.txt and
// logs that file's SHA-256; a job whose `sha256` is still null runs on that manifest (each image checked against it)
// and the log gives the value to pin in queue.json.
//
// Everything is logged to .cache/ocr/queue.log, the readers' own output included, with the time each job started and
// ended. Only one runner may run at a time (.cache/ocr/queue.lock).
//
//   node scripts/ocr/run-queue.mjs                     read the whole queue
//   node scripts/ocr/run-queue.mjs --parallel=1        Surya 2.5's server with one slot (default SURYA_SLOTS)
//   node scripts/ocr/run-queue.mjs --list              each job, its pages and how many are read; reads nothing
//   node scripts/ocr/run-queue.mjs --only=a,b          only these jobs (ids as in the queue)
//   node scripts/ocr/run-queue.mjs --from=a            from this job on
//   node scripts/ocr/run-queue.mjs --no-fetch          fetch no page images (jobs waiting for them are skipped)
//   node scripts/ocr/run-queue.mjs --only=a --pages=374-375
//                                                      a trial: read only these pages of the job (they are kept, and
//                                                      the full run later reads the rest)
//   node scripts/ocr/run-queue.mjs --check [--only=a]  the page-sequence check: reads nothing, and prints, for each
//                                                      job whose scan has a text here, where its printed page numbers
//                                                      break step with the scan's and which pages repeat (below)
//
// A scan can lack a leaf, hold one twice or have gatherings bound out of order, and a reader joins whatever pages it is
// given. So every scan is checked before its job runs: --check takes each page's text (the PDF's own text layer through
// pdftotext, else archive.org's hOCR search text or _djvu.xml beside it), finds the printed page number at the head or
// foot of each page, and groups the pages into runs whose printed number stays the same distance from the PDF's. A
// step between two runs is a place to look at: forward, pages are missing (or the printer misnumbered them); back,
// leaves were added (plates, blanks) or repeated. Each one was read at its seam and the outcome is in the job's note.
// Scans with no text here (the folders of page images, the Commons renderings) were checked on their images or
// against the Wikisource index of the same file.

import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, closeSync, createReadStream, existsSync, mkdirSync, openSync, readFileSync, readSync, readdirSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { basename, dirname, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { GPU_OTHER_LIMIT, gpuTaken, healthy, otherGpuUse, startServer } from "./servers.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const OCR_DIR = resolve(ROOT, ".cache/ocr");
const LOG = resolve(OCR_DIR, "queue.log");
const LOCK = resolve(OCR_DIR, "queue.lock");
/**
 * Slots for Surya 2.5's server: two read the 20 test pages of Dom Juan (PDF pp. 70–79, 90–97, 122, 132) in 104.8 s
 * against 152.9 s for one, with the same text (README.md, "Readers").
 */
const SURYA_SLOTS = 2;
/**
 * Each reader: the Python that runs it, the script (ocr.py unless `script` says otherwise), the server it reads from
 * (servers.mjs) and its output root. Kraken (the Fraktur jobs' main reading, ocr_fraktur.py) reads on the CPU, so it
 * neither needs a server nor waits for the GPU.
 */
export const READERS = {
  "surya-0.17.1": { python: process.env.OCR_PYTHON_017 || resolve(OCR_DIR, "venv/Scripts/python.exe"), root: ".cache/ocr/out" },
  "surya-2.5": { python: process.env.OCR_PYTHON || resolve(OCR_DIR, "s25/venv/Scripts/python.exe"), server: true, root: ".cache/ocr/out-s25" },
  "paddle-1.8": { python: process.env.OCR_PYTHON || resolve(OCR_DIR, "s25/venv/Scripts/python.exe"), server: true, root: ".cache/ocr/out-paddle" },
  "kraken-ppocrv6": { python: process.env.OCR_PYTHON_FRAKTUR || resolve(OCR_DIR, "fraktur/venv/Scripts/python.exe"), script: "ocr_fraktur.py", cpu: true, root: ".cache/ocr/out-s25" },
};
const USER_AGENT = "chrono-text-build/1.0 (scan fetch)";
/** Milliseconds between two requests for page renderings, and the most tries for one page. */
const FETCH_GAP = 10000;
const FETCH_TRIES = 6;
/** Commons renders a page of a multi-page file at a few fixed widths only; this is the largest under 2,000. */
const PAGE_WIDTH = 1920;

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

/** The 1-based pages a spec such as "5-8,12" names, in order, without repeats. */
export function pageList(spec) {
  const pages = new Set();
  for (const part of String(spec).split(",")) {
    const m = part.trim().match(/^(\d+)(?:-(\d+))?$/);
    if (!m) throw new Error(`bad page spec "${spec}"`);
    const first = Number(m[1]);
    const last = Number(m[2] ?? m[1]);
    if (first < 1 || last < first) throw new Error(`bad page range "${part}" in "${spec}"`);
    for (let n = first; n <= last; n++) pages.add(n);
  }
  return [...pages].sort((a, b) => a - b);
}

const pad = (n) => String(n).padStart(4, "0");

/** The readings of a job, in the order they are made: { reader, root, out } for its reader, then for `second`. */
export function passes(job) {
  return [{ reader: job.reader, root: job.root, out: job.out }, ...(job.second ? [job.second] : [])];
}

/** The folder ocr.py writes a source's reading to: OUT/<file name without its extension>, or OUT/<folder name>. */
export function sourceDir(job) {
  const source = resolve(ROOT, job.source);
  const isDir = job.fetch || (existsSync(source) && statSync(source).isDirectory());
  const name = isDir ? basename(source) : basename(source, extname(source));
  return resolve(ROOT, job.out, name);
}

/**
 * How many of `pages` have a saved reading, and whether the text was last put together from exactly those pages (the
 * page map ocr.py writes beside text.txt lists the pages it was made from; a trial run's covers only the trial's).
 */
export function progress(job, pages) {
  const dir = sourceDir(job);
  const read = pages.filter((n) => existsSync(resolve(dir, "pages", `${pad(n)}.json`))).length;
  let assembled = false;
  try {
    const made = JSON.parse(readFileSync(resolve(dir, "pages.json"), "utf8")).pages.map((p) => p.page);
    assembled = existsSync(resolve(dir, "text.txt")) && made.length === pages.length && made.every((n, i) => n === pages[i]);
  } catch {
    // not put together yet
  }
  return { read, assembled };
}

function sha256File(file) {
  return new Promise((done, fail) => {
    const hash = createHash("sha256");
    createReadStream(file).on("data", (d) => hash.update(d)).on("end", () => done(hash.digest("hex"))).on("error", fail);
  });
}

/** Whether `file` is there and ends as a JPEG does (a run stopped while writing one leaves it cut short). */
function wholeJpeg(file) {
  if (!existsSync(file)) return false;
  const size = statSync(file).size;
  if (size < 4) return false;
  const tail = Buffer.alloc(2);
  const fd = openSync(file, "r");
  try {
    readSync(fd, tail, 0, 2, size - 2);
  } finally {
    closeSync(fd);
  }
  return tail[0] === 0xff && tail[1] === 0xd9;
}

/** The page images a fetch job still lacks. */
export function missingPages(job) {
  const folder = resolve(ROOT, job.source);
  return pageList(job.fetch.pages).filter((n) => !wholeJpeg(resolve(folder, `p${pad(n)}.jpg`)));
}

/** The address of Commons' rendering of page `page` of `file`, PAGE_WIDTH pixels wide. */
export function pageUrl(file, page) {
  const name = file.replace(/ /g, "_");
  const md5 = createHash("md5").update(name).digest("hex");
  const encoded = encodeURIComponent(name);
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${md5[0]}/${md5.slice(0, 2)}/${encoded}/page${page}-${PAGE_WIDTH}px-${encoded}.jpg`;
}

/** Writes a folder's sha256.txt ("<sha256>  <image>" for each image, in order) and returns that file's SHA-256. */
async function writeManifest(folder) {
  const images = readdirSync(folder).filter((f) => /^p\d{4}\.jpg$/.test(f)).sort();
  const lines = [];
  for (const image of images) lines.push(`${await sha256File(resolve(folder, image))}  ${image}`);
  const text = lines.join("\n") + "\n";
  writeFileSync(resolve(folder, "sha256.txt"), text);
  return createHash("sha256").update(text).digest("hex");
}

/**
 * Fetches the page images every fetch job of `jobs` lacks, one request at a time, and settles `done[job.id]` for each
 * job as its folder is complete (true) or given up (false).
 */
async function fetchAll(jobs, done) {
  for (const job of jobs) {
    const folder = resolve(ROOT, job.source);
    mkdirSync(folder, { recursive: true });
    const missing = missingPages(job);
    if (missing.length) log(`fetch ${job.id}: ${missing.length} page images of ${job.fetch.commons}`);
    let failed = 0;
    for (const page of missing) {
      let ok = false;
      for (let attempt = 0; attempt < FETCH_TRIES && !ok; attempt++) {
        let wait = 20000 * (attempt + 1);
        try {
          const response = await fetch(pageUrl(job.fetch.commons, page), { headers: { "User-Agent": USER_AGENT } });
          const bytes = Buffer.from(await response.arrayBuffer());
          if (response.ok && bytes[0] === 0xff && bytes[1] === 0xd8) {
            writeFileSync(resolve(folder, `p${pad(page)}.jpg`), bytes);
            ok = true;
            break;
          }
          const asked = Number(response.headers.get("retry-after"));
          if (response.status === 429 && asked) wait = (asked + 1) * 1000;
        } catch {
          // a network error: wait and try again
        }
        await sleep(wait);
      }
      if (!ok) {
        failed++;
        log(`fetch ${job.id}: page ${page} failed`);
        if (failed > 5) break;
      }
      await sleep(FETCH_GAP);
    }
    if (missingPages(job).length) {
      log(`fetch ${job.id}: gave up, ${missingPages(job).length} page images missing`);
      done.get(job.id).resolve(false);
      continue;
    }
    const manifest = resolve(folder, "sha256.txt");
    const listed = existsSync(manifest) ? readFileSync(manifest, "utf8").split("\n").filter(Boolean).length : -1;
    if (missing.length || listed !== pageList(job.fetch.pages).length) {
      const sha = await writeManifest(folder);
      log(`fetch ${job.id}: complete; sha256.txt SHA-256 ${sha}${job.sha256 ? "" : " (pin it in queue.json)"}`);
    }
    done.get(job.id).resolve(true);
  }
}

/**
 * Throws unless the job's source is there and matches its pin. A folder of page images is pinned by the SHA-256 of
 * its sha256.txt ("<sha256>  <file>" lines), and each image it lists is checked against its line; a fetched folder
 * not pinned yet is checked against its own sha256.txt.
 */
export async function checkSource(job) {
  const source = resolve(ROOT, job.source);
  if (!existsSync(source)) throw new Error(`source missing: ${job.source}`);
  if (!job.sha256 && !job.fetch) throw new Error(`source not pinned: ${job.source}`);
  if (statSync(source).isDirectory()) {
    const manifest = resolve(source, "sha256.txt");
    if (!existsSync(manifest)) throw new Error(`no sha256.txt in ${job.source}`);
    const actual = await sha256File(manifest);
    if (job.sha256 && actual !== job.sha256) throw new Error(`${job.source}/sha256.txt: SHA-256 ${actual}, expected ${job.sha256}`);
    if (!job.sha256) log(`${job.id}: ${job.source} is not pinned in queue.json; its sha256.txt has SHA-256 ${actual}`);
    const lines = readFileSync(manifest, "utf8").split("\n").filter(Boolean);
    for (const line of lines) {
      const [hash, file] = line.split(/\s+/);
      const got = await sha256File(resolve(source, file));
      if (got !== hash) throw new Error(`${job.source}/${file}: SHA-256 ${got}, expected ${hash}`);
    }
    const images = readdirSync(source).filter((f) => /\.(jpe?g|png|tiff?|jp2|webp)$/i.test(f));
    if (images.length !== lines.length) throw new Error(`${job.source}: ${images.length} images, sha256.txt lists ${lines.length}`);
    return;
  }
  const actual = await sha256File(source);
  if (actual !== job.sha256) throw new Error(`${job.source}: SHA-256 ${actual}, expected ${job.sha256}`);
}

// ── The page-sequence check ──────────────────────────────────────────────────

/**
 * The text of each page of a scan (index 0 is page 1), for the check: the PDF's own text layer when pdftotext is on
 * the PATH and the layer holds text, else archive.org's hOCR search text cut by its page index, else its _djvu.xml,
 * both looked for beside the PDF; null when none is there (a folder of page images, or a scan with no text).
 */
export function scanTexts(source) {
  const file = resolve(ROOT, source);
  if (!existsSync(file) || statSync(file).isDirectory()) return null;
  const dir = dirname(file);
  const stem = basename(file, extname(file));
  const pdf = spawnSync("pdftotext", ["-enc", "UTF-8", file, "-"], { encoding: "utf8", maxBuffer: 1 << 28, windowsHide: true });
  if (pdf.status === 0) {
    const pages = pdf.stdout.split("\f");
    if (pages.at(-1).trim() === "") pages.pop();
    // A layer with almost no text (a Google scan's, say) says nothing; the OCR beside the PDF may.
    if (pages.join("").replace(/\s/g, "").length > pages.length * 50) return pages;
  }
  const index = resolve(dir, `${stem}_hocr_pageindex.json.gz`);
  const search = resolve(dir, `${stem}_hocr_searchtext.txt.gz`);
  if (existsSync(index) && existsSync(search)) {
    const text = gunzipSync(readFileSync(search)).toString("utf8");
    return JSON.parse(gunzipSync(readFileSync(index)).toString("utf8")).map(([from, to]) => text.slice(from, to));
  }
  const xml = resolve(dir, `${stem}_djvu.xml`);
  if (existsSync(xml)) {
    return [...readFileSync(xml, "utf8").matchAll(/<OBJECT[\s\S]*?<\/OBJECT>/g)].map(([object]) =>
      [...object.matchAll(/<LINE>([\s\S]*?)<\/LINE>/g)].map(([, line]) => [...line.matchAll(/<WORD[^>]*>([^<]*)<\/WORD>/g)].map(([, word]) => word).join(" ")).join("\n"),
    );
  }
  return null;
}

/** Letters OCR makes of the digits of a page number ("i5" for 15, "3o4" for 304). */
const OCR_DIGITS = { i: "1", l: "1", I: "1", "|": "1", o: "0", O: "0", S: "5", s: "5", B: "8", g: "9", Z: "2", z: "2" };

/** A token read as a page number: 1 to 4 digits, some of them perhaps letters OCR made of digits; else null. */
function pageNumber(token) {
  if (!token || token.length > 5 || !/\d/.test(token)) return null;
  const digits = [...token].map((ch) => (/\d/.test(ch) ? ch : OCR_DIGITS[ch] ?? "?")).join("");
  return /^\d{1,4}$/.test(digits) ? Number(digits) : null;
}

/**
 * The numbers a page's text may print as its page number: the first or last word of either of its first two lines
 * (a running head, "14 MÉMOIRES D'UN ÂNE" or "LES BEMBEX. 293"), and a line of its last two that is a number alone
 * (a foot, "— 9 —"). OCR's misreadings make some of them wrong; offsetRuns outvotes those.
 */
export function printedNumbers(text) {
  const lines = String(text).split("\n").map((line) => line.trim()).filter(Boolean);
  const found = new Set();
  for (const line of lines.slice(0, 2)) {
    const words = line.replace(/[—–\-.,:;()[\]'"*^~]+/g, " ").trim().split(/\s+/);
    for (const word of [words[0], words.at(-1)]) {
      const n = pageNumber(word);
      if (n !== null) found.add(n);
    }
  }
  for (const line of lines.slice(-2)) {
    const n = pageNumber(line.replace(/[—–\-.,:;()[\]'"*^~\s]+/g, ""));
    if (n !== null) found.add(n);
  }
  return [...found];
}

/**
 * The runs of `pages` (PDF page numbers, ascending) over which the printed page number keeps one distance (`offset`,
 * printed minus PDF) from the PDF's: [{ offset, from, to, count }], `count` the pages in it whose number was found.
 * A page counts for the offset most of its neighbours (six on either side) agree on, if three or more do, so a number
 * OCR misread stays alone; runs of fewer than three such pages are dropped as noise, and neighbouring runs of one
 * offset merged. `texts` holds the text of every page of the scan (index 0 is page 1).
 */
export function offsetRuns(texts, pages) {
  const offsets = new Map();
  const offsetsOf = (p) => {
    if (!offsets.has(p)) offsets.set(p, p >= 1 && p <= texts.length ? printedNumbers(texts[p - 1]).map((n) => n - p) : []);
    return offsets.get(p);
  };
  const runs = [];
  for (const p of pages) {
    const votes = new Map();
    for (let q = p - 6; q <= p + 6; q++) for (const o of new Set(offsetsOf(q))) votes.set(o, (votes.get(o) ?? 0) + 1);
    let offset = null;
    let best = 0;
    for (const o of offsetsOf(p)) {
      if ((votes.get(o) ?? 0) > best) {
        best = votes.get(o);
        offset = o;
      }
    }
    if (offset === null || best < 3) continue;
    const last = runs.at(-1);
    if (last && last.offset === offset) {
      last.to = p;
      last.count++;
    } else runs.push({ offset, from: p, to: p, count: 1 });
  }
  const merge = (list) => {
    const merged = [];
    for (const run of list) {
      const last = merged.at(-1);
      if (last && last.offset === run.offset) {
        last.to = run.to;
        last.count += run.count;
      } else merged.push({ ...run });
    }
    return merged;
  };
  let kept = merge(runs.filter((r) => r.count >= 3));
  // A short run between two of one offset, which it leaves by more than three times its length, is a stretch whose
  // numbers OCR misread alike ("566" for 366 on page after page): no leaves are missing or added so far apart. (Gatherings
  // bound out of order leave runs as long as their step or longer.)
  for (let changed = true; changed; ) {
    changed = false;
    for (let i = 1; i + 1 < kept.length; i++) {
      const [a, b, c] = kept.slice(i - 1, i + 2);
      if (a.offset === c.offset && Math.abs(b.offset - a.offset) > 3 * (b.to - b.from + 1)) {
        kept = merge([...kept.slice(0, i), ...kept.slice(i + 1)]);
        changed = true;
        break;
      }
    }
  }
  return kept;
}

/** Word triples of a text, for comparing pages. */
function triples(text) {
  const words = String(text).toLowerCase().replace(/[^\p{L}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 2);
  const set = new Set();
  for (let i = 0; i + 2 < words.length; i++) set.add(words.slice(i, i + 3).join(" "));
  return set;
}

/** Pairs [a, b] of `pages`, b at most eight after a, whose texts share most of their word triples: a page shot twice. */
export function repeatedPages(texts, pages) {
  const sets = new Map(pages.map((p) => [p, triples(texts[p - 1] ?? "")]));
  const pairs = [];
  for (const a of pages) {
    for (let b = a + 1; b <= a + 8; b++) {
      const x = sets.get(a);
      const y = sets.get(b);
      if (!y || x.size < 20 || y.size < 20) continue;
      let shared = 0;
      for (const t of x) if (y.has(t)) shared++;
      if (shared / Math.min(x.size, y.size) > 0.5) pairs.push([a, b]);
    }
  }
  return pairs;
}

/** The check of one job, as lines to print. */
export function checkJob(job) {
  const pages = pageList(job.pages);
  const texts = job.fetch ? null : scanTexts(job.source);
  if (!texts) return [`${job.id}: no text of its scan here; check its page numbers on the images`];
  const runs = offsetRuns(texts, pages);
  const clip = (text, end) => {
    const flat = String(text ?? "").replace(/\s+/g, " ").trim();
    return end ? `…${flat.slice(-60)}` : `${flat.slice(0, 60)}…`;
  };
  const lines = [`${job.id}: ${pages.length} pages, ${runs.reduce((n, r) => n + r.count, 0)} with a page number found; ` + (runs.map((r) => `${r.offset >= 0 ? "+" : ""}${r.offset} (pp. ${r.from}–${r.to})`).join(", ") || "no run")];
  for (let i = 1; i < runs.length; i++) {
    const a = runs[i - 1];
    const b = runs[i];
    const step = b.offset - a.offset;
    lines.push(`  pp. ${a.to} → ${b.from}: printed ${a.to + a.offset} → ${b.from + b.offset}, ${step > 0 ? `${step} printed pages missing or misnumbered` : `${-step} pages more than printed (plates, blanks, a leaf twice)`}`);
    lines.push(`    ${clip(texts[a.to - 1], true)} | ${clip(texts[b.from - 1], false)}`);
  }
  for (const [a, b] of repeatedPages(texts, pages)) lines.push(`  p. ${b} repeats p. ${a}`);
  return lines;
}

/** Appends a line to the log and echoes it. */
function log(line) {
  const stamped = `${new Date().toISOString().replace("T", " ").slice(0, 19)} ${line}`;
  appendFileSync(LOG, stamped + "\n");
  console.log(stamped);
}

/** The arguments the reader's script is run with for one reading (`pass`) of a job, `server` its server's state file. */
export function ocrArgs(job, spec, pass, server) {
  return [
    resolve(HERE, READERS[pass.reader].script ?? "ocr.py"),
    "--reader", pass.reader,
    ...(server ? ["--server", server] : []),
    "--out", resolve(ROOT, pass.out),
    "--pages", spec,
    ...(job.options ?? []),
    resolve(ROOT, job.source),
  ];
}

/** Runs the reader's script for one reading of a job, its output appended to the log; resolves to the exit code. */
function runOcr(job, spec, pass, server) {
  const python = READERS[pass.reader].python;
  const args = ocrArgs(job, spec, pass, server);
  appendFileSync(LOG, `$ ${python} ${args.join(" ")}\n`);
  return new Promise((done) => {
    const child = spawn(python, args, { cwd: ROOT, env: { ...process.env, PYTHONIOENCODING: "utf-8" }, windowsHide: true });
    const pipe = (data) => appendFileSync(LOG, data);
    child.stdout.on("data", pipe);
    child.stderr.on("data", pipe);
    child.on("error", (error) => {
      appendFileSync(LOG, `could not start ${python}: ${error.message}\n`);
      done(-1);
    });
    child.on("close", (code) => done(code ?? -1));
  });
}

/**
 * The servers the runner started, at most one at a time: serverFor(reader) resolves to the state file of a healthy
 * server for `reader` (none for Surya 0.17.1, which reads in ocr.py's own process), after stopping any other, and once
 * other processes hold no more than GPU_OTHER_LIMIT MiB of the GPU (its own server stopped meanwhile).
 */
function serverKeeper(slots) {
  const running = new Map();
  const stop = async (name, why) => {
    await running.get(name).stop();
    running.delete(name);
    log(`server ${name} stopped${why ? `: ${why}` : ""}`);
  };
  /** Waits until other processes hold no more than GPU_OTHER_LIMIT MiB of the GPU; resolves to whether it waited. */
  const waitForGpu = async () => {
    let said = false;
    for (let others; (others = otherGpuUse(0)) > GPU_OTHER_LIMIT; ) {
      if (!said) log(`waiting for the GPU: ${gpuTaken(others)}; looking again every minute`);
      said = true;
      await sleep(60000);
    }
    if (said) log("the GPU is free again");
    return said;
  };
  /**
   * Starts reader `name`'s server, waiting for the GPU again when it is refused for the GPU's sake (taken between the
   * wait and the start, or while the server loaded). Refused three times in a row on a GPU that was free each time,
   * it stops the queue: the rise in the card's use is then the server's own, and its measured `heldMiB` is off.
   */
  const start = async (name) => {
    for (let refused = 0; ; ) {
      try {
        return await startServer(name, { parallel: name === "surya-2.5" ? slots : 1, log });
      } catch (error) {
        if (!error.gpuBusy) throw error;
        log(`server ${name} not started: ${error.message}`);
        refused = (await waitForGpu()) ? 0 : refused + 1;
        if (refused >= 3) throw new Error(`server ${name} refused three times on a free GPU; measure what it holds again (heldMiB in servers.mjs)`);
      }
    }
  };
  process.on("exit", () => {
    for (const handle of running.values()) handle.kill();
  });
  return {
    async serverFor(reader) {
      const wanted = READERS[reader].server ? reader : null;
      for (const name of [...running.keys()]) if (name !== wanted) await stop(name, `${reader} reads next`);
      let handle = wanted && running.get(wanted);
      if (handle && (handle.exited || !(await healthy(handle.state)))) {
        await stop(wanted, "it did not answer");
        handle = null;
      }
      if (!READERS[reader].cpu && otherGpuUse(handle?.state.vramMiB ?? 0) > GPU_OTHER_LIMIT) {
        if (handle) await stop(wanted, "other processes want the GPU");
        handle = null;
        await waitForGpu();
      }
      if (wanted && !handle) {
        handle = await start(wanted);
        running.set(wanted, handle);
      }
      return handle?.stateFile ?? null;
    },
    async stopAll() {
      for (const name of [...running.keys()]) await stop(name);
    },
  };
}

function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}

let holdsLock = false;

function takeLock() {
  if (existsSync(LOCK)) {
    const pid = Number(readFileSync(LOCK, "utf8"));
    if (pid && alive(pid)) throw new Error(`another runner (pid ${pid}) holds ${LOCK}`);
  }
  writeFileSync(LOCK, String(process.pid));
  holdsLock = true;
  const release = () => {
    try {
      if (Number(readFileSync(LOCK, "utf8")) === process.pid) unlinkSync(LOCK);
    } catch {
      // already gone
    }
  };
  process.on("exit", release);
  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => {
      log(`stopped by ${signal}`);
      process.exit(130);
    });
  }
}

export function loadQueue(file = resolve(HERE, "queue.json")) {
  const queue = JSON.parse(readFileSync(file, "utf8"));
  const ids = new Set();
  let total = 0;
  for (const job of queue.jobs) {
    for (const key of ["id", "source", "pages", "reader", "root", "out"]) if (!job[key]) throw new Error(`queue job ${job.id ?? "?"}: no ${key}`);
    for (const pass of passes(job)) {
      if (!READERS[pass.reader]) throw new Error(`queue job ${job.id}: no reader ${pass.reader} (${Object.keys(READERS).join(", ")})`);
      if (!pass.root || !pass.out?.startsWith(`${pass.root}/`)) throw new Error(`queue job ${job.id}: ${pass.reader} reads to ${pass.out}, outside its root ${pass.root}`);
    }
    if (job.second && job.second.out === job.out) throw new Error(`queue job ${job.id}: both readings go to ${job.out}`);
    if (ids.has(job.id)) throw new Error(`queue job ${job.id}: id used twice`);
    ids.add(job.id);
    const pages = pageList(job.pages);
    if (job.pageCount !== undefined && job.pageCount !== pages.length) throw new Error(`queue job ${job.id}: pageCount ${job.pageCount}, but its pages name ${pages.length}`);
    total += pages.length;
    if (job.fetch) {
      const fetched = new Set(pageList(job.fetch.pages));
      if (!job.fetch.commons || pages.some((n) => !fetched.has(n))) throw new Error(`queue job ${job.id}: fetch must name a Commons file and cover the pages read`);
    }
  }
  if (queue.pages !== undefined && queue.pages !== total) throw new Error(`queue: "pages" is ${queue.pages}, but the jobs read ${total}`);
  return queue;
}

function parseArgs(argv) {
  const opts = { list: false, check: false, only: null, from: null, pages: null, queue: undefined, fetch: true, parallel: SURYA_SLOTS };
  for (const arg of argv) {
    const [key, value] = arg.replace(/^--/, "").split(/=(.*)/s);
    if (key === "list") opts.list = true;
    else if (key === "check") opts.check = true;
    else if (key === "no-fetch") opts.fetch = false;
    else if (key === "parallel") {
      opts.parallel = Number(value);
      if (!Number.isInteger(opts.parallel) || opts.parallel < 1) throw new Error(`--parallel=${value}: a whole number of slots`);
    }
    else if (key === "only") opts.only = new Set(value.split(",").map((s) => s.trim()).filter(Boolean));
    else if (key === "from") opts.from = value;
    else if (key === "pages") opts.pages = value;
    else if (key === "queue") opts.queue = resolve(value);
    else throw new Error(`unknown option ${arg}`);
  }
  if (opts.pages && opts.only?.size !== 1) throw new Error("--pages needs --only with one job");
  return opts;
}

/** A promise with its resolve function, for a fetch the OCR loop may wait on. */
function deferred() {
  let resolveIt;
  const promise = new Promise((done) => {
    resolveIt = done;
  });
  return { promise, resolve: resolveIt };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const queue = loadQueue(opts.queue);
  let jobs = queue.jobs;
  if (opts.from) {
    const start = jobs.findIndex((job) => job.id === opts.from);
    if (start < 0) throw new Error(`--from: no job ${opts.from}`);
    jobs = jobs.slice(start);
  }
  if (opts.only) {
    for (const id of opts.only) if (!jobs.some((job) => job.id === id)) throw new Error(`--only: no job ${id}`);
    jobs = jobs.filter((job) => opts.only.has(job.id));
  }

  if (opts.list) {
    const totals = new Map();
    for (const job of jobs) {
      const pages = pageList(job.pages);
      const states = passes(job).map((pass) => {
        const { read, assembled } = progress({ ...job, out: pass.out }, pages);
        const total = totals.get(pass.reader) ?? { pages: 0, read: 0 };
        totals.set(pass.reader, { pages: total.pages + pages.length, read: total.read + read });
        return `${pass.reader} ${read === pages.length && assembled ? "done" : read ? `${read}/${pages.length} read` : "to read"}`;
      });
      let state = states.join(", ");
      if (job.fetch && missingPages(job).length) state += `, ${missingPages(job).length} page images to fetch`;
      console.log(`${job.id.padEnd(44)} ${String(pages.length).padStart(5)} pages  ${state}`);
    }
    console.log(`${jobs.length} jobs; ${[...totals].map(([reader, t]) => `${reader}: ${t.pages} pages, ${t.read} read`).join("; ")}`);
    return;
  }

  if (opts.check) {
    for (const job of jobs) for (const line of checkJob(job)) console.log(line);
    return;
  }

  mkdirSync(OCR_DIR, { recursive: true });
  takeLock();
  log(`== queue: ${jobs.length} jobs${opts.pages ? `, trial pages ${opts.pages}` : ""}`);

  // Page images still to fetch are fetched alongside the reading.
  const fetching = new Map();
  const toFetch = jobs.filter((job) => job.fetch && missingPages(job).length && !progress(job, pageList(opts.pages ?? job.pages)).assembled);
  for (const job of jobs.filter((j) => j.fetch)) {
    fetching.set(job.id, deferred());
    if (toFetch.includes(job)) continue;
    const complete = !missingPages(job).length;
    const folder = resolve(ROOT, job.source);
    if (complete && !existsSync(resolve(folder, "sha256.txt"))) {
      log(`fetch ${job.id}: complete; sha256.txt SHA-256 ${await writeManifest(folder)}${job.sha256 ? "" : " (pin it in queue.json)"}`);
    }
    fetching.get(job.id).resolve(complete);
  }
  const fetcher = opts.fetch ? fetchAll(toFetch, fetching) : Promise.resolve(toFetch.forEach((job) => fetching.get(job.id).resolve(false)));

  let failed = 0;
  const later = [];
  const servers = serverKeeper(opts.parallel);
  const run = async (job) => {
    const spec = opts.pages ?? job.pages;
    const pages = pageList(spec);
    const todo = passes(job).filter((pass) => {
      const { read, assembled } = progress({ ...job, out: pass.out }, pages);
      return !(read === pages.length && assembled);
    });
    if (!todo.length) {
      log(`skip ${job.id}: all ${pages.length} pages read`);
      return;
    }
    try {
      await checkSource(job);
    } catch (error) {
      log(`skip ${job.id}: ${error.message}`);
      failed++;
      return;
    }
    for (const pass of todo) {
      // A server that cannot start stops the queue: every job after this one would need it too.
      const server = await servers.serverFor(pass.reader);
      const { read } = progress({ ...job, out: pass.out }, pages);
      log(`start ${job.id} (${pass.reader}): ${pages.length} pages (${pages.length - read} to read) of ${job.source}`);
      const began = Date.now();
      const code = await runOcr(job, spec, pass, server);
      const minutes = ((Date.now() - began) / 60000).toFixed(1);
      if (code === 0) log(`done ${job.id} (${pass.reader}) in ${minutes} min`);
      else {
        log(`FAILED ${job.id} (${pass.reader}): exit ${code} after ${minutes} min`);
        failed++;
      }
    }
  };
  try {
    for (const job of jobs) {
      if (job.fetch && toFetch.includes(job)) {
        log(`later ${job.id}: ${missingPages(job).length} of its page images are still to come`);
        later.push(job);
        continue;
      }
      await run(job);
    }
    for (const job of later) {
      // No model holds the GPU while the runner waits for page images.
      if (missingPages(job).length) await servers.stopAll();
      const complete = await fetching.get(job.id).promise;
      if (!complete) {
        log(`skip ${job.id}: page images incomplete`);
        failed++;
        continue;
      }
      await run(job);
    }
  } finally {
    await servers.stopAll();
  }
  await fetcher;
  log(`== queue end: ${failed} job(s) skipped or failed`);
  process.exitCode = failed ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    if (!holdsLock) {
      console.error(error.message);
      process.exitCode = 2;
      return;
    }
    // Page images may still be coming in the background: the exit stops them, and the lock and servers go with it.
    log(`== queue stopped: ${error.message}`);
    process.exit(2);
  });
}

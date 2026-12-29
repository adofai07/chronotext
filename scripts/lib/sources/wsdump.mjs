// German Wikisource (de.wikisource.org) read from the Wikimedia dump of 1 December 2026, for the German work modules.
//
// de.wikisource resets connections from the build machine and its API answers HTTP 429, so a text is read from the
// official dump instead: the multistream index (one line "offset:pageid:title" per page, bzip2) tells which bzip2
// stream of the 613 MB pages-articles file holds a page, and that stream alone is fetched by its byte range (about
// 100 pages, 100–300 KB), decompressed and cached. A dump never changes once published, so the cache cannot drift;
// a page is pinned by the revision id the dump holds for it, and a module asking for a later revision gets it from
// the live API if the API answers, never silently from the dump.
//
// Most texts are transcluded from the Seite: pages of a scan, each proofread on its own and marked with its quality
// (<pagequality level="4" …/>: 0 without text, 1 not proofread, 2 problematic, 3 proofread, 4 validated). A main page
// does it with <pages index="…" from=… to=…/>, with de.wikisource's {{SeitePR|n|file}} (and {{PoemPR}}, {{SeitePR Rand}},
// {{SeiteLST|n|file|section}}), or with {{:Seite:…}}; the statutes are typed straight into their page between
// {{Seite|n||file}} page marks. expandWork puts each transcluded page's body in place, joined as ProofreadPage joins
// them (on the same paragraph; nothing where a page ends in a hyphen and the next opens in lower case, the hyphen
// dropped; a new paragraph where a page ends in {{PRZU}}), and refuses a page whose quality is below the module's
// floor.
//
// Downloading:
//   DUMP                                    → the dump's URL, size and the index's SHA-256
//   loadIndex(options)                      → { lookup(title) → { offset, end, pageid } | null }, the index read once
//   dumpPages(titles, options)              → Map(title → page | null), page = { title, ns, id, revid, timestamp, model, text }
//   wsPage(title, { revid, ...options })    → the page at that revision: the dump's, else the live API's, else throws
//   apiRevision(revid, options)             → the same page from the live API (a revision the dump does not hold)
// Reading:
//   bunzip2(bytes)                          → Buffer: every bzip2 stream in `bytes`, decoded and checked by its CRCs
//   seiteParts(text)                        → { quality, user, header, body, footer }: a Seite: page split
//   transclusions(wikitext)                 → [{ start, end, kind: "pages" | "seite", … }], in order
//   indexPageTitles(indexText, indexTitle)  → the Seite: titles an Index: page lists, in order
//   sectionText(body, name)                 → a page's labelled section (<section begin=… />)
//   joinPageBodies(bodies)                  → page bodies joined as ProofreadPage joins them
//   expandWork(title, options)              → { wikitext, pages: [{ title, revid, quality }], revisions }
//   cleanDeWikitext(text, opts)             → plain text with "== … ==" headings and blank lines between paragraphs
//                                             (DE_TEMPLATES, its templates; untable, its reading of wiki tables)
//   normalizeTitle(title)                   → a title as the wiki stores it
//   splitHeadings, paragraphs, BREAK, isBreak: the Korean helpers, re-exported (nothing in them is Korean)
//
// Requests send a generic User-Agent and nothing that names the project. Every download is kept under
// .cache/wsdump/ (the index, its decompressed text, each stream by its byte range, each API revision).

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { decodeEntities } from "../html.mjs";
import { BREAK, cleanWikitext } from "../../works/ko/_wikisource.mjs";

export { BREAK, isBreak, paragraphs, splitHeadings } from "../../works/ko/_wikisource.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
export const WSDUMP_CACHE_DIR = resolve(ROOT, ".cache/wsdump");
/** Sent with every request: a generic client name, nothing that identifies the project or its maintainer. */
export const GENERIC_USER_AGENT = "Mozilla/5.0 (compatible; text-corpus-fetch/1.0)";

/** The dump of 1 December 2026: the pages-articles file read by byte range, and its index, pinned by SHA-256. */
export const DUMP = {
  wiki: "dewikisource",
  date: "20261201",
  url: "https://dumps.wikimedia.org/dewikisource/20261201/dewikisource-20261201-pages-articles-multistream.xml.bz2",
  size: 612723594,
  index: {
    url: "https://dumps.wikimedia.org/dewikisource/20261201/dewikisource-20261201-pages-articles-multistream-index.txt.bz2",
    file: "dewikisource-20261201-pages-articles-multistream-index.txt.bz2",
    bytes: 5032427,
    sha256: "094395438d76acad00efc8eddecff099e5bff01555f20c87c76ce85a76bc2ce7",
  },
};

export const WS_API = "https://de.wikisource.org/w/api.php";

/** Namespace prefixes of de.wikisource that a link to page furniture uses (files, categories), German and English. */
const FURNITURE_NS = /^(Datei|Bild|File|Image|Kategorie|Category|Media|Medium)$/i;

// ── bzip2 ────────────────────────────────────────────────────────────────────

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i << 24;
    for (let k = 0; k < 8; k++) c = c & 0x80000000 ? (c << 1) ^ 0x04c11db7 : c << 1;
    table[i] = c >>> 0;
  }
  return table;
})();

/** Reads bits most significant first, as bzip2 writes them. */
class BitReader {
  constructor(bytes) {
    this.bytes = bytes;
    this.pos = 0; // in bits
  }
  bits(n) {
    let value = 0;
    for (let i = 0; i < n; i++) {
      const byte = this.pos >>> 3;
      if (byte >= this.bytes.length) throw new Error("bunzip2: unexpected end of data");
      value = (value << 1) | ((this.bytes[byte] >>> (7 - (this.pos & 7))) & 1);
      this.pos++;
    }
    return value >>> 0;
  }
  bit() {
    const byte = this.pos >>> 3;
    if (byte >= this.bytes.length) throw new Error("bunzip2: unexpected end of data");
    const value = (this.bytes[byte] >>> (7 - (this.pos & 7))) & 1;
    this.pos++;
    return value;
  }
  alignToByte() {
    this.pos = (this.pos + 7) & ~7;
  }
  get done() {
    return this.pos >>> 3 >= this.bytes.length;
  }
}

/** Huffman decoding tables for one group's code lengths (bzip2's hbCreateDecodeTables). */
function decodeTables(lengths) {
  const minLen = Math.min(...lengths);
  const maxLen = Math.max(...lengths);
  const perm = [];
  for (let len = minLen; len <= maxLen; len++) lengths.forEach((l, symbol) => l === len && perm.push(symbol));
  const base = new Array(23).fill(0);
  for (const l of lengths) base[l + 1]++;
  for (let i = 1; i < 23; i++) base[i] += base[i - 1];
  const limit = new Array(23).fill(-1);
  let vec = 0;
  for (let len = minLen; len <= maxLen; len++) {
    vec += base[len + 1] - base[len];
    limit[len] = vec - 1;
    vec <<= 1;
  }
  for (let len = minLen + 1; len <= maxLen; len++) base[len] = ((limit[len - 1] + 1) << 1) - base[len];
  return { minLen, maxLen, perm, base, limit };
}

/** Decodes one block after its magic: returns its bytes and checks its CRC. */
function decodeBlock(reader, blockSize) {
  const blockCrc = reader.bits(32);
  if (reader.bit()) throw new Error("bunzip2: randomised blocks are not supported");
  const origPtr = reader.bits(24);
  const used = reader.bits(16);
  const seqToUnseq = [];
  for (let i = 0; i < 16; i++) {
    if (!(used & (0x8000 >>> i))) continue;
    const row = reader.bits(16);
    for (let j = 0; j < 16; j++) if (row & (0x8000 >>> j)) seqToUnseq.push(i * 16 + j);
  }
  if (!seqToUnseq.length) throw new Error("bunzip2: a block uses no symbols");
  const alphaSize = seqToUnseq.length + 2;
  const nGroups = reader.bits(3);
  if (nGroups < 2 || nGroups > 6) throw new Error("bunzip2: bad number of Huffman groups");
  const nSelectors = reader.bits(15);
  if (!nSelectors) throw new Error("bunzip2: no selectors");
  const order = Array.from({ length: nGroups }, (_, i) => i);
  const selectors = new Uint8Array(nSelectors);
  for (let i = 0; i < nSelectors; i++) {
    let j = 0;
    while (reader.bit()) if (++j >= nGroups) throw new Error("bunzip2: bad selector");
    const group = order[j];
    order.splice(j, 1);
    order.unshift(group);
    selectors[i] = group;
  }
  const tables = [];
  for (let t = 0; t < nGroups; t++) {
    const lengths = new Array(alphaSize);
    let current = reader.bits(5);
    for (let i = 0; i < alphaSize; i++) {
      for (;;) {
        if (current < 1 || current > 20) throw new Error("bunzip2: bad code length");
        if (!reader.bit()) break;
        current += reader.bit() ? -1 : 1;
      }
      lengths[i] = current;
    }
    tables.push(decodeTables(lengths));
  }

  // Huffman, then the run-length coding of zeros (RUNA, RUNB) and move-to-front.
  const endOfBlock = alphaSize - 1;
  const mtf = Array.from({ length: seqToUnseq.length }, (_, i) => i);
  const counts = new Uint32Array(256);
  const tt = new Uint32Array(blockSize);
  let nblock = 0;
  let selector = 0;
  let groupLeft = 0;
  let table = null;
  let run = 0;
  let runWeight = 1;
  for (;;) {
    if (groupLeft === 0) {
      if (selector >= nSelectors) throw new Error("bunzip2: ran out of selectors");
      table = tables[selectors[selector++]];
      groupLeft = 50;
    }
    groupLeft--;
    let len = table.minLen;
    let code = reader.bits(len);
    while (code > table.limit[len]) {
      if (++len > table.maxLen) throw new Error("bunzip2: bad Huffman code");
      code = (code << 1) | reader.bit();
    }
    const symbol = table.perm[code - table.base[len]];
    if (symbol === 0 || symbol === 1) {
      run += (symbol + 1) * runWeight;
      runWeight <<= 1;
      if (run > blockSize) throw new Error("bunzip2: run longer than the block");
      continue;
    }
    if (run) {
      const byte = seqToUnseq[mtf[0]];
      if (nblock + run > blockSize) throw new Error("bunzip2: block overflow");
      counts[byte] += run;
      tt.fill(byte, nblock, nblock + run);
      nblock += run;
      run = 0;
      runWeight = 1;
    }
    if (symbol === endOfBlock) break;
    const index = symbol - 1;
    const value = mtf[index];
    mtf.splice(index, 1);
    mtf.unshift(value);
    const byte = seqToUnseq[value];
    if (nblock >= blockSize) throw new Error("bunzip2: block overflow");
    counts[byte]++;
    tt[nblock++] = byte;
  }
  if (origPtr >= nblock) throw new Error("bunzip2: origPtr outside the block");

  // The inverse Burrows–Wheeler transform, then the first run-length coding (four equal bytes and a count).
  const start = new Uint32Array(256);
  for (let i = 0, sum = 0; i < 256; i++) {
    start[i] = sum;
    sum += counts[i];
  }
  for (let i = 0; i < nblock; i++) tt[start[tt[i] & 0xff]++] |= i << 8;
  const out = [];
  let crc = 0xffffffff;
  const emit = (byte) => {
    out.push(byte);
    crc = ((crc << 8) ^ CRC_TABLE[((crc >>> 24) ^ byte) & 0xff]) >>> 0;
  };
  let pos = tt[origPtr] >>> 8;
  let previous = -1;
  let same = 0;
  for (let k = 0; k < nblock; k++) {
    const entry = tt[pos];
    const byte = entry & 0xff;
    pos = entry >>> 8;
    if (same === 4) {
      for (let r = 0; r < byte; r++) emit(previous);
      same = 0;
      previous = -1;
      continue;
    }
    if (byte === previous) same++;
    else {
      previous = byte;
      same = 1;
    }
    emit(byte);
  }
  crc = ~crc >>> 0;
  if (crc !== blockCrc) throw new Error("bunzip2: block CRC mismatch");
  return { bytes: Buffer.from(out), crc };
}

/**
 * Every bzip2 stream in `bytes` (one, or several back to back as the multistream dump and the index are), decoded,
 * each block checked against its CRC and each stream against its combined CRC. Throws on anything malformed.
 */
export function bunzip2(bytes) {
  const reader = new BitReader(Buffer.from(bytes));
  const parts = [];
  while (!reader.done) {
    if (reader.bits(8) !== 0x42 || reader.bits(8) !== 0x5a || reader.bits(8) !== 0x68) throw new Error("bunzip2: not a bzip2 stream");
    const level = reader.bits(8) - 0x30;
    if (level < 1 || level > 9) throw new Error("bunzip2: bad block size");
    let combined = 0;
    for (;;) {
      const high = reader.bits(24);
      const low = reader.bits(24);
      if (high === 0x314159 && low === 0x265359) {
        const block = decodeBlock(reader, level * 100000);
        combined = (((combined << 1) | (combined >>> 31)) ^ block.crc) >>> 0;
        parts.push(block.bytes);
      } else if (high === 0x177245 && low === 0x385090) {
        if (reader.bits(32) !== combined) throw new Error("bunzip2: stream CRC mismatch");
        reader.alignToByte();
        break;
      } else throw new Error("bunzip2: bad block magic");
    }
  }
  return Buffer.concat(parts);
}

// ── Downloads ────────────────────────────────────────────────────────────────

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

/** Writes a file whole or not at all (a temporary file renamed into place), so an interrupted run leaves no half file. */
function writeAtomic(file, data) {
  mkdirSync(dirname(file), { recursive: true });
  const part = `${file}.part`;
  writeFileSync(part, data);
  renameSync(part, file);
}

/** GET `url` (with a Range when given) as bytes, with the generic User-Agent; throws unless the answer is 200 or 206. */
async function getBytes(url, { range, fetchImpl = fetch } = {}) {
  const headers = { "User-Agent": GENERIC_USER_AGENT, ...(range ? { Range: `bytes=${range[0]}-${range[1]}` } : {}) };
  const response = await fetchImpl(url, { headers });
  if (!(response.status === 200 || response.status === 206)) throw new Error(`${url}: HTTP ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

const loadedIndexes = new Map();

/**
 * The dump's index, downloaded once to .cache/wsdump/ (checked against its SHA-256) and decompressed once beside it,
 * read into a map from each title to its stream's byte range [offset, end) and its page id. Each stream ends where
 * the next begins; the last ends with the file. Titles are as the wiki writes them, entities decoded.
 */
export async function loadIndex({ cacheDir = WSDUMP_CACHE_DIR, fetchImpl, dump = DUMP } = {}) {
  const key = `${cacheDir}#${dump.index.sha256}`;
  if (!loadedIndexes.has(key)) {
    const bz = resolve(cacheDir, dump.index.file);
    const txt = bz.replace(/\.bz2$/, "");
    let text;
    if (existsSync(txt) && existsSync(bz)) text = readFileSync(txt, "utf8");
    else {
      const bytes = existsSync(bz) ? readFileSync(bz) : await getBytes(dump.index.url, { fetchImpl });
      if (sha256(bytes) !== dump.index.sha256) throw new Error(`wsdump: ${dump.index.file} has SHA-256 ${sha256(bytes)}, expected ${dump.index.sha256}`);
      if (!existsSync(bz)) writeAtomic(bz, bytes);
      text = bunzip2(bytes).toString("utf8");
      writeAtomic(txt, text);
    }
    const byTitle = new Map();
    const offsets = new Set();
    for (const line of text.split("\n")) {
      if (!line) continue;
      const first = line.indexOf(":");
      const second = line.indexOf(":", first + 1);
      if (first < 0 || second < 0) throw new Error(`wsdump: bad index line ${line.slice(0, 80)}`);
      const offset = Number(line.slice(0, first));
      offsets.add(offset);
      byTitle.set(decodeEntities(line.slice(second + 1)), { offset, pageid: Number(line.slice(first + 1, second)) });
    }
    const sorted = [...offsets].sort((a, b) => a - b);
    const next = new Map(sorted.map((offset, i) => [offset, sorted[i + 1] ?? dump.size]));
    loadedIndexes.set(key, {
      lookup(title) {
        const hit = byTitle.get(normalizeTitle(title));
        return hit ? { ...hit, end: next.get(hit.offset) } : null;
      },
      size: byTitle.size,
    });
  }
  return loadedIndexes.get(key);
}

/** A title as the wiki stores it: underscores as spaces, blanks collapsed, the first letter upper case, NFC. */
export function normalizeTitle(title) {
  const t = String(title).normalize("NFC").replace(/_/g, " ").replace(/\s+/g, " ").trim();
  const colon = t.indexOf(":");
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  // A namespace and its page name both start upper case ("Seite:de Kafka" is "Seite:De Kafka").
  if (colon > 0 && /^(Seite|Index|Datei|Kategorie|Vorlage|Wikisource|Hilfe|Benutzer|Page)$/i.test(t.slice(0, colon))) return `${cap(t.slice(0, colon))}:${cap(t.slice(colon + 1).trim())}`;
  return cap(t);
}

/** One <page> of a dump stream's XML → { title, ns, id, revid, parentid, timestamp, model, format, text }. */
function parsePage(xml) {
  const field = (re) => re.exec(xml)?.[1];
  const revision = /<revision>([\s\S]*?)<\/revision>/.exec(xml)?.[1] ?? "";
  const text = /<text\b[^>]*?(?:\/>|>([\s\S]*?)<\/text>)/.exec(revision);
  return {
    title: decodeEntities(field(/<title>([^<]*)<\/title>/) ?? ""),
    ns: Number(field(/<ns>(-?\d+)<\/ns>/)),
    id: Number(field(/<id>(\d+)<\/id>/)),
    revid: Number(/<id>(\d+)<\/id>/.exec(revision)?.[1]),
    parentid: Number(/<parentid>(\d+)<\/parentid>/.exec(revision)?.[1] ?? 0) || null,
    timestamp: /<timestamp>([^<]*)<\/timestamp>/.exec(revision)?.[1] ?? null,
    model: /<model>([^<]*)<\/model>/.exec(revision)?.[1] ?? null,
    format: /<format>([^<]*)<\/format>/.exec(revision)?.[1] ?? null,
    text: decodeEntities(text?.[1] ?? "").replace(/\r\n?/g, "\n"),
  };
}

/** The pages of one stream, fetched by its byte range once (cached as .cache/wsdump/streams/<offset>-<end>.bz2). */
async function streamPages(range, { cacheDir = WSDUMP_CACHE_DIR, fetchImpl, dump = DUMP } = {}) {
  const file = resolve(cacheDir, "streams", `${range.offset}-${range.end}.bz2`);
  let bytes;
  if (existsSync(file)) bytes = readFileSync(file);
  else {
    bytes = await getBytes(dump.url, { range: [range.offset, range.end - 1], fetchImpl });
    if (bytes.length !== range.end - range.offset) throw new Error(`wsdump: bytes ${range.offset}-${range.end - 1}: got ${bytes.length} bytes`);
    writeAtomic(file, bytes);
  }
  const xml = bunzip2(bytes).toString("utf8");
  return [...xml.matchAll(/<page>([\s\S]*?)<\/page>/g)].map(([, page]) => parsePage(page));
}

/**
 * The pages the dump holds for `titles`: a Map from each title as given to its page, or to null when the dump has no
 * page of that title. Pages that share a stream are read from one fetch.
 */
export async function dumpPages(titles, options = {}) {
  const index = await loadIndex(options);
  const byStream = new Map();
  const result = new Map(titles.map((title) => [title, null]));
  for (const title of titles) {
    const hit = index.lookup(title);
    if (!hit) continue;
    const key = `${hit.offset}-${hit.end}`;
    if (!byStream.has(key)) byStream.set(key, { range: hit, titles: [] });
    byStream.get(key).titles.push(title);
  }
  for (const { range, titles: wanted } of byStream.values()) {
    const pages = await streamPages(range, options);
    for (const title of wanted) result.set(title, pages.find((page) => page.title === normalizeTitle(title)) ?? null);
  }
  return result;
}

/**
 * One revision from the live API (action=query, revids), cached as .cache/wsdump/api/rev-<revid>.json, for a revision
 * the dump does not hold. With `title`, throws unless the revision is that page's. Throws when the API does not
 * answer, which a build then reports instead of reading another revision.
 */
export async function apiRevision(revid, { title, cacheDir = WSDUMP_CACHE_DIR, fetchImpl } = {}) {
  if (!Number.isInteger(Number(revid)) || Number(revid) <= 0) throw new Error(`wsdump: bad revid ${revid}`);
  const file = resolve(cacheDir, "api", `rev-${revid}.json`);
  let json;
  if (existsSync(file)) json = JSON.parse(readFileSync(file, "utf8"));
  else {
    const params = new URLSearchParams({ action: "query", prop: "revisions", revids: String(revid), rvprop: "ids|timestamp|content", rvslots: "main", format: "json", formatversion: "2" });
    const text = (await getBytes(`${WS_API}?${params}`, { fetchImpl })).toString("utf8");
    json = JSON.parse(text);
    if (json.error) throw new Error(`wsdump: API error ${json.error.code}: ${json.error.info}`);
    writeAtomic(file, text);
  }
  const page = json.query?.pages?.find((p) => p.revisions?.some((r) => r.revid === Number(revid)));
  const rev = page?.revisions.find((r) => r.revid === Number(revid));
  const content = rev?.slots?.main?.content;
  if (typeof content !== "string") throw new Error(`wsdump: the API has no text for revid ${revid}`);
  const found = { title: normalizeTitle(page.title), ns: page.ns, id: page.pageid, revid: rev.revid, timestamp: rev.timestamp, model: rev.slots.main.contentmodel ?? null, text: content };
  if (title != null && found.title !== normalizeTitle(title)) throw new Error(`wsdump: revid ${revid} is "${found.title}", not "${normalizeTitle(title)}"`);
  return found;
}

/**
 * The page `title` at revision `revid`: the dump's copy when it holds that revision, else the live API's, else throws
 * (a mistyped revid, or a later revision while the API refuses to answer). Without `revid` the dump's copy is
 * returned, which is for finding the revid to pin, never for a build.
 */
export async function wsPage(title, { revid, ...options } = {}) {
  const page = (await dumpPages([title], options)).get(title);
  if (revid == null) {
    if (!page) throw new Error(`wsdump: the dump has no page "${title}"`);
    return page;
  }
  if (page && page.revid === Number(revid)) return page;
  try {
    return await apiRevision(revid, { title, ...options });
  } catch (error) {
    throw new Error(`wsdump: "${title}" is revid ${page?.revid ?? "(none)"} in the dump, not ${revid}, and the API did not give it (${error.message})`);
  }
}

// ── Seite: pages and transclusion ────────────────────────────────────────────

/**
 * A Seite: page's text split as ProofreadPage stores it: <noinclude> HEADER </noinclude> BODY <noinclude> FOOTER
 * </noinclude>, with the quality and the proofreader from the header's <pagequality level="N" user="…"/>. A page
 * without that mark has quality null.
 */
export function seiteParts(text) {
  const t = String(text).replace(/\r\n?/g, "\n");
  const head = /^<noinclude>([\s\S]*?)<\/noinclude>/.exec(t);
  const rest = head ? t.slice(head[0].length) : t;
  const foot = /<noinclude>((?:(?!<noinclude>)[\s\S])*?)<\/noinclude>\s*$/.exec(rest);
  const header = head?.[1] ?? "";
  const quality = /<pagequality\s+level="(\d)"(?:\s+user="([^"]*)")?\s*\/?>/.exec(header);
  return {
    quality: quality ? Number(quality[1]) : null,
    user: quality?.[2] ?? null,
    header,
    body: foot ? rest.slice(0, foot.index) : rest,
    footer: foot?.[1] ?? "",
  };
}

/** Attributes of a tag such as <pages index="X" from=1 to="3" />: quoted or bare values. */
function tagAttributes(raw) {
  const attrs = {};
  for (const [, name, quoted, single, bare] of raw.matchAll(/([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'/>]+))/g)) attrs[name.toLowerCase()] = quoted ?? single ?? bare;
  return attrs;
}

/** Index just past the "}}" closing the template that opens at `start`, or -1. */
function templateEnd(text, start) {
  let depth = 0;
  for (let i = start; i < text.length; ) {
    if (text.startsWith("{{", i)) {
      depth++;
      i += 2;
    } else if (text.startsWith("}}", i)) {
      depth--;
      i += 2;
      if (depth === 0) return i;
    } else i++;
  }
  return -1;
}

/** Splits a template's inner text at its top-level '|'. */
function splitPipes(inner) {
  const parts = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < inner.length; i++) {
    const two = inner.slice(i, i + 2);
    if (two === "{{" || two === "[[") {
      depth++;
      i++;
    } else if ((two === "}}" || two === "]]") && depth > 0) {
      depth--;
      i++;
    } else if (inner[i] === "|" && depth === 0) {
      parts.push(inner.slice(from, i));
      from = i + 1;
    }
  }
  parts.push(inner.slice(from));
  return parts;
}

/** The templates that transclude one Seite: page, by name in lower case: the page number and file parameter positions. */
const PAGE_TEMPLATES = new Set(["seitepr", "seitepr rand", "seitepr1", "poempr", "seitelst"]);

/**
 * The transclusions in a page's wikitext, in order, each with its span [start, end):
 *   { kind: "pages", index, from, to, include, exclude, fromsection, tosection, onlysection } for <pages …/>;
 *   { kind: "seite", title, label, section, poem } for {{SeitePR|n|file}}, {{SeitePR Rand}}, {{SeitePR1}},
 *   {{PoemPR}} (a page set as a poem, its lines kept: `poem`), {{SeiteLST|n|file|section}}, {{:Seite:…}} and
 *   {{#lst:Seite:…|section}}.
 * Ranges in <pages> stay as written (numbers for a multi-page file, page titles for an index of images).
 */
export function transclusions(wikitext) {
  const text = String(wikitext);
  const found = [];
  for (const m of text.matchAll(/<pages\b([^>]*?)\/?>(?:\s*<\/pages>)?/gi)) {
    const a = tagAttributes(m[1]);
    found.push({ start: m.index, end: m.index + m[0].length, kind: "pages", index: a.index, from: a.from ?? null, to: a.to ?? null, include: a.include ?? null, exclude: a.exclude ?? null, fromsection: a.fromsection ?? null, tosection: a.tosection ?? null, onlysection: a.onlysection ?? null });
  }
  for (let i = text.indexOf("{{"); i >= 0; ) {
    const end = templateEnd(text, i);
    if (end < 0) break;
    const [head, ...params] = splitPipes(text.slice(i + 2, end - 2)).map((p) => p.trim());
    const name = head.replace(/_/g, " ").replace(/\s+/g, " ").toLowerCase();
    if (PAGE_TEMPLATES.has(name)) {
      const positional = params.filter((p) => !/^\w+\s*=/.test(p));
      found.push({ start: i, end, kind: "seite", title: normalizeTitle(`Seite:${positional[1]}`), label: positional[0] ?? null, section: name === "seitelst" ? positional[2] ?? null : null, poem: name === "poempr" });
      i = text.indexOf("{{", end);
    } else if (/^:\s*seite\s*:/i.test(head)) {
      found.push({ start: i, end, kind: "seite", title: normalizeTitle(head.slice(1)), label: null, section: null, poem: false });
      i = text.indexOf("{{", end);
    } else if (/^#lst\s*:\s*seite\s*:/i.test(head)) {
      found.push({ start: i, end, kind: "seite", title: normalizeTitle(head.replace(/^#lst\s*:/i, "")), label: null, section: params[0] ?? null, poem: false });
      i = text.indexOf("{{", end);
    } else i = text.indexOf("{{", i + 2);
  }
  return found.sort((x, y) => x.start - y.start);
}

/**
 * The Seite: titles an Index: page lists, in order: the [[Seite:…]] links of its SEITEN field (an index of images,
 * one file per page), or for an index of a multi-page file ("X.djvu", "X.pdf") with no such links, every page
 * "Seite:X.djvu/n" from 1 to `pages` (give the file's page count, which the dump does not hold).
 */
export function indexPageTitles(indexText, indexTitle, { pages } = {}) {
  const links = [...String(indexText).matchAll(/\[\[\s*(Seite\s*:[^|\]]+)/gi)].map(([, title]) => normalizeTitle(title));
  if (links.length) return links;
  const file = normalizeTitle(indexTitle).replace(/^Index:/, "");
  if (/\.(djvu|pdf)$/i.test(file)) {
    if (!Number.isInteger(pages) || pages <= 0) throw new Error(`wsdump: Index:${file} is a multi-page file; give its page count`);
    return Array.from({ length: pages }, (_, i) => `Seite:${file}/${i + 1}`);
  }
  throw new Error(`wsdump: Index:${file} lists no pages`);
}

/** The text between <section begin="name"/> and <section end="name"/> of a page body; throws when there is none. */
export function sectionText(body, name, what = "page") {
  const esc = String(name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`<section\\s+begin\\s*=\\s*["']?${esc}["']?\\s*\\/>([\\s\\S]*?)<section\\s+end\\s*=\\s*["']?${esc}["']?\\s*\\/>`, "i");
  const m = re.exec(body);
  if (!m) throw new Error(`wsdump: ${what} has no section "${name}"`);
  return m[1];
}

/** True for a multi-page file (DjVu, PDF), whose Seite: pages are named "<file>/<n>". */
const isMultiPage = (file) => /\.(djvu|pdf)$/i.test(file);

/** Page numbers in an include/exclude list: "3", "5-7", "3, 9". */
const pageNumbers = (list) =>
  String(list).split(/[,\s]+/).filter(Boolean).flatMap((part) => {
    const [a, b = a] = part.split("-").map(Number);
    return Array.from({ length: b - a + 1 }, (_, k) => a + k);
  });

/**
 * The page titles one <pages> transclusion covers. For a multi-page file and numeric bounds the titles are
 * "Seite:<file>/<n>" (or the zero-padded "/003" some indexes were made with, whichever the dump holds, through
 * `lookup`); otherwise they are the index's pages from `from` to `to`, a bound given as a page title or as a position.
 */
function pagesRange(directive, indexTitles, lookup) {
  const file = normalizeTitle(`Index:${directive.index}`).replace(/^Index:/, "");
  const numeric = (v) => v == null || /^\d+$/.test(v);
  if (isMultiPage(file) && numeric(directive.from) && numeric(directive.to) && !indexTitles?.length) {
    if (directive.from == null || directive.to == null) throw new Error(`wsdump: <pages index="${directive.index}"> needs from and to`);
    let numbers = [];
    for (let n = Number(directive.from); n <= Number(directive.to); n++) numbers.push(n);
    if (directive.include) numbers = [...numbers, ...pageNumbers(directive.include)];
    if (directive.exclude) {
      const drop = new Set(pageNumbers(directive.exclude));
      numbers = numbers.filter((n) => !drop.has(n));
    }
    return numbers.map((n) => {
      const names = [String(n), String(n).padStart(2, "0"), String(n).padStart(3, "0"), String(n).padStart(4, "0")].map((num) => `Seite:${file}/${num}`);
      const found = names.find((name) => lookup(name));
      if (!found) throw new Error(`wsdump: the dump has no page ${n} of ${file}`);
      return found;
    });
  }
  const position = (value) => {
    if (/^\d+$/.test(value)) return Number(value) - 1;
    const at = indexTitles.indexOf(normalizeTitle(`Seite:${value}`));
    if (at < 0) throw new Error(`wsdump: Index:${file} has no page "${value}"`);
    return at;
  };
  const from = directive.from != null ? position(directive.from) : 0;
  const to = directive.to != null ? position(directive.to) : indexTitles.length - 1;
  if (from < 0 || to >= indexTitles.length || to < from) throw new Error(`wsdump: <pages index="${directive.index}" from=${directive.from} to=${directive.to}> is outside its index`);
  let titles = indexTitles.slice(from, to + 1);
  if (directive.include) titles = [...titles, ...pageNumbers(directive.include).map((n) => indexTitles[n - 1])];
  if (directive.exclude) {
    const drop = new Set(pageNumbers(directive.exclude).map((n) => indexTitles[n - 1]));
    titles = titles.filter((t) => !drop.has(t));
  }
  return titles;
}

/** Ends a page body: a page that ends in {{PRZU}} closes its paragraph there; otherwise the next page runs on. */
const PRZU = /\{\{\s*PRZU\s*\}\}\s*$/i;

/**
 * Joins page bodies as ProofreadPage joins them: on the same paragraph (a line break, which wikitext reads as a space
 * and which keeps a heading, a table or an indented line that opens the next page at the start of its line); nothing
 * where a page ends in a letter and a hyphen and the next opens in lower case (the hyphen dropped, as its page joiner
 * does); a blank line, a new paragraph, where a page ends in {{PRZU}}.
 */
export function joinPageBodies(bodies) {
  let out = "";
  bodies.forEach((raw, i) => {
    let body = raw.replace(/^\s+|\s+$/g, "");
    const breakAfter = PRZU.test(body);
    if (breakAfter) body = body.replace(PRZU, "").replace(/\s+$/, "");
    if (i > 0) {
      if (out.endsWith("\n\n")) out += body;
      else if (/\p{L}-$/u.test(out) && /^\p{Ll}/u.test(body)) out = out.slice(0, -1) + body;
      else out += (out && body ? "\n" : "") + body;
    } else out += body;
    if (breakAfter) out += "\n\n";
  });
  return out.replace(/\n\n$/, "");
}

/**
 * A work's page with every transcluded Seite: page put in place, at pinned revisions: { wikitext, pages: [{ title,
 * revid, quality }], revisions }, `revisions` the [title, revid] pairs of the page and of each transcluded page in
 * order, for a module to pin with textSha256. Options:
 *   revid        the work page's pinned revision (required);
 *   minQuality   the lowest page quality accepted (3, proofread); a page of quality 0 ("without text") is accepted
 *                when its body is empty;
 *   accept       Seite: titles accepted whatever their quality (a page the module has read against its scan);
 *   indexPages   { "Index title": page count } for an index of a multi-page file whose pages the index does not list;
 *   and the download options (cacheDir, fetchImpl).
 * Throws on a transcluded page the dump lacks, below the floor, or holding the section asked for nowhere.
 */
export async function expandWork(title, { revid, minQuality = 3, accept = [], indexPages = {}, ...options } = {}) {
  if (revid == null) throw new Error(`wsdump: pin a revid for "${title}"`);
  const main = await wsPage(title, { revid, ...options });
  const directives = transclusions(main.text);
  const { lookup } = await loadIndex(options);
  const indexes = new Map();
  for (const d of directives) {
    if (d.kind !== "pages" || indexes.has(d.index)) continue;
    const indexTitle = normalizeTitle(`Index:${d.index}`);
    const count = indexPages[d.index] ?? indexPages[indexTitle];
    // A multi-page file's pages are named by number; its index page is needed only for bounds given as titles.
    if (isMultiPage(d.index) && count == null && [d.from, d.to].every((v) => v == null || /^\d+$/.test(v))) {
      indexes.set(d.index, []);
      continue;
    }
    const page = (await dumpPages([indexTitle], options)).get(indexTitle);
    if (!page && !isMultiPage(d.index)) throw new Error(`wsdump: the dump has no ${indexTitle}`);
    indexes.set(d.index, indexPageTitles(page?.text ?? "", indexTitle, { pages: count }));
  }
  const wanted = directives.map((d) => (d.kind === "pages" ? pagesRange(d, indexes.get(d.index), lookup) : [d.title]));
  const fetched = await dumpPages([...new Set(wanted.flat())], options);
  const accepted = new Set(accept.map(normalizeTitle));
  const used = [];
  const bodyOf = (pageTitle, section) => {
    const page = fetched.get(pageTitle);
    if (!page) throw new Error(`wsdump: the dump has no page "${pageTitle}" (transcluded by "${title}")`);
    const parts = seiteParts(page.text);
    const blank = !parts.body.replace(/\{\{\s*LeereSeite\s*\}\}/gi, "").trim();
    if (!accepted.has(pageTitle) && !(parts.quality === 0 && blank) && !(parts.quality >= minQuality)) {
      throw new Error(`wsdump: "${pageTitle}" has quality ${parts.quality}, below ${minQuality} (transcluded by "${title}")`);
    }
    used.push({ title: pageTitle, revid: page.revid, quality: parts.quality });
    const body = parts.body.replace(/<includeonly>([\s\S]*?)<\/includeonly>/gi, "$1").replace(/<noinclude>[\s\S]*?<\/noinclude>/gi, "");
    return section ? sectionText(body, section, `"${pageTitle}"`) : body;
  };
  // Consecutive page templates with only blanks between them are one run of pages, joined as one.
  let out = "";
  let from = 0;
  for (let i = 0; i < directives.length; ) {
    const d = directives[i];
    out += main.text.slice(from, d.start);
    const run = [];
    let j = i;
    for (; j < directives.length; j++) {
      const e = directives[j];
      if (j > i && (directives[j - 1].kind !== "seite" || e.kind !== "seite" || main.text.slice(directives[j - 1].end, e.start).trim())) break;
      if (e.kind === "pages") {
        const titles = wanted[j];
        titles.forEach((pageTitle, k) => {
          let body = bodyOf(pageTitle, null);
          if (k === 0 && (e.fromsection || e.onlysection)) body = sectionText(body, e.fromsection ?? e.onlysection, `"${pageTitle}"`);
          else if (k === titles.length - 1 && e.tosection) body = sectionText(body, e.tosection, `"${pageTitle}"`);
          run.push(body);
        });
        j++;
        break;
      }
      const body = bodyOf(e.title, e.section);
      run.push(e.poem && !/<poem\b/i.test(body) ? `<poem>${body.trim()}</poem>` : body);
    }
    out += joinPageBodies(run);
    from = directives[j - 1].end;
    i = j;
  }
  out += main.text.slice(from);
  return { wikitext: out, pages: used, revisions: [[main.title, main.revid], ...used.map((p) => [p.title, p.revid])] };
}

// ── Cleaning ─────────────────────────────────────────────────────────────────

const remove = () => "";
const first = (t) => t.positional[0] ?? t.named["1"] ?? "";
const third = (t) => t.positional[2] ?? t.named["3"] ?? "";

/**
 * How cleanDeWikitext renders de.wikisource's templates, by the name templateName gives (prefix gone, Latin lower
 * case). Typography keeps its words (letter-spacing, small capitals, centring, sizes, Antiqua, a decorated initial);
 * layout, page furniture and the header boxes go; a printed rule or an asterism is a scene break. {{SIC|printed|
 * corrected}} gives the correction, as the DTA's <sic>/<corr> pairs do. Anything else throws, so that a module sees
 * a template it has not decided on.
 */
export const DE_TEMPLATES = {
  // Header boxes, navigation and page furniture.
  textdaten: remove,
  gesetzestext: remove,
  entscheidungstext: remove,
  themendaten: remove,
  personendaten: remove,
  navigation: remove,
  navigation2: remove,
  blocksatzstart: remove,
  blocksatzend: remove,
  seitenstatus2: remove,
  zitierempfehlung: remove,
  seite: remove,
  anker: remove,
  zeile: remove,
  idt: remove,
  idt2: remove,
  einzug: remove,
  leereseite: remove,
  prettytable: remove,
  references: remove,
  reflist: remove,
  "gesprochener text": remove,
  spoken: remove,
  "interwiki-info": remove,
  textunterscheidung: remove,
  "Überarbeiten": remove,
  "#tag:ref": remove,
  cref: remove,
  an: remove,
  0: remove,
  "0b": remove,
  // A printed rule or an asterism parts scenes.
  linie: () => `\n\n${BREAK}\n\n`,
  line: () => `\n\n${BREAK}\n\n`,
  tristar: () => `\n\n${BREAK}\n\n`,
  // Typography: the words stay.
  sperrschrift: first,
  gesperrt: first,
  "kapitälchen": first,
  kapitaelchen: first,
  antiqua: first,
  center: first,
  c: first,
  left: first,
  right: first,
  zr: first,
  alr: first,
  nowrap: first,
  dropinitial: first,
  polytonisch: first,
  unicode: first,
  "Überschrift": first,
  linecentersize: third,
  linesize: third,
  headline: third,
  "glÜberschrift": third,
  lang: (t) => t.positional[1] ?? "",
  sic: (t) => t.positional[1] ?? t.positional[0] ?? "",
  bruch: (t) => `${t.positional[0] ?? ""}/${t.positional[1] ?? ""}`,
  em: () => " ",
  "!": () => "|",
};

/** Removes links into furniture namespaces ([[Datei:…|…[[…]]…]], [[Kategorie:…]]), nested links inside included. */
function dropFurnitureLinks(text) {
  let out = "";
  let i = 0;
  while (i < text.length) {
    const open = text.indexOf("[[", i);
    if (open < 0) break;
    const ns = /^\[\[\s*:?\s*([^:|\]]+?)\s*:/.exec(text.slice(open, open + 40));
    if (!ns || !FURNITURE_NS.test(ns[1])) {
      out += text.slice(i, open + 2);
      i = open + 2;
      continue;
    }
    let depth = 0;
    let j = open;
    for (; j < text.length - 1; j++) {
      if (text.startsWith("[[", j)) {
        depth++;
        j++;
      } else if (text.startsWith("]]", j)) {
        depth--;
        j++;
        if (depth === 0) break;
      }
    }
    out += text.slice(i, open);
    i = j + 1;
  }
  return out + text.slice(i);
}

/**
 * Wiki tables → their cells' text, a paragraph per row: the table's frame ({|, |-, |}) and each cell's attributes
 * go, and the cells of a row are joined with a space. de.wikisource sets a text in a one-cell table for its layout
 * (Das Schloß's chapters), and some statutes' schedules in rows.
 */
export function untable(text) {
  const out = [];
  let row = [];
  let depth = 0;
  const flush = () => {
    if (row.length) out.push("", row.join(" ").trim(), "");
    row = [];
  };
  for (const line of String(text).split("\n")) {
    if (/^\s*\{\|/.test(line)) {
      depth++;
      flush();
      continue;
    }
    if (depth === 0) {
      out.push(line);
      continue;
    }
    if (/^\s*\|\}/.test(line)) {
      depth--;
      flush();
      continue;
    }
    if (/^\s*\|-/.test(line) || /^\s*\|\+/.test(line)) {
      flush();
      continue;
    }
    const cell = /^\s*[|!](.*)$/.exec(line);
    if (cell) {
      for (const part of cell[1].split(/\|\||!!/)) {
        // "attrs | content": the attributes go when what precedes the bar looks like attributes.
        const bar = splitPipes(part);
        const content = bar.length > 1 && /=/.test(bar[0]) && !/\[\[|\{\{/.test(bar[0]) ? bar.slice(1).join("|") : part;
        if (content.trim()) row.push(content.trim());
      }
    } else if (row.length) row[row.length - 1] += `\n${line}`;
    else if (line.trim()) row.push(line.trim());
  }
  flush();
  return out.join("\n");
}

/** Tags de.wikisource uses that the Korean cleaner does not strip: Antiqua set as <tt>, and a few more. */
const EXTRA_TAGS = /<\/?(?:tt|cite|abbr|code|var|ins)\b[^>]*>/gi;

/**
 * Wikitext → plain text, through the Korean cleanWikitext (see there for what it removes and unwraps) with
 * de.wikisource's differences:
 *   - its templates (DE_TEMPLATES, under opts.templates, which take precedence), the Vorlage: prefix and the
 *     {{SORTIERUNG:…}} sort key;
 *   - its namespaces in links ([[Datei:…]], [[Bild:…]], [[Kategorie:…]] go, captions with them);
 *   - wiki tables give their cells' text (untable), and <tt> (Antiqua), <cite> and the like go; a rule (<hr>,
 *     "----") is a scene break;
 *   - <poem> keeps its lines (opts.poem defaults to "line"), each stanza a paragraph;
 *   - no tail headings are cut (opts.tail is false: a German work has none of the Korean ones) and ASCII <…> is
 *     left alone (opts.angle defaults to false);
 *   - the result is NFC.
 * Unknown templates throw, as there, unless opts.unknownTemplates says otherwise.
 */
export function cleanDeWikitext(text, opts = {}) {
  const { templates = {}, ...rest } = opts;
  let t = String(text)
    .replace(/\r\n?/g, "\n")
    .replace(/<!--[\s\S]*?(-->|$)/g, "")
    .replace(/\{\{\s*(?:Vorlage|Template)\s*:/gi, "{{")
    .replace(/\{\{\s*(?:SORTIERUNG|DEFAULTSORT)\s*:[^{}]*\}\}/gi, "")
    .replace(/<hr\s*\/?>/gi, `\n\n${BREAK}\n\n`)
    .replace(/^-{4,}[ \t]*$/gm, `\n\n${BREAK}\n\n`)
    .replace(EXTRA_TAGS, "");
  t = dropFurnitureLinks(t);
  t = untable(t);
  const cleaned = cleanWikitext(t, { angle: false, poem: "line", ...rest, tail: false, templates: { ...DE_TEMPLATES, ...templates } });
  return cleaned.normalize("NFC");
}

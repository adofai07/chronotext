// The Deutsches Textarchiv's TEI files, read from its bulk ZIPs, for the German work modules (a helper, not a work: the
// name starts with "_").
//
// The DTA's web pages sit behind a bot check, but its bulk downloads under /media/download/ do not, so every DTA text
// is read from one of four ZIPs of 10 February 2026, downloaded once to .cache/dta/ and pinned by SHA-256 (DTA_ZIPS):
// the core corpus's Belletristik (553 texts), the complete Belletristik (774, with the Wikisource and Novellenschatz
// imports), the core corpus's Wissenschaft (659) and the complete Gebrauchsliteratur (1,718; the Septembertestament
// alone is read from it). A ZIP is not unpacked: its central directory is read and only the file a module asks for is
// inflated.
//
// TEI to text, as the German works' spelling rule has it (as printed, typography normalised; see "German conventions"
// in scripts/works/README.md):
//   - ſ becomes s, and the combining small e the DTA writes over a, o and u (U+0364) becomes ä, ö and ü; NFC;
//   - a word broken at a line's end (the DTA's ¬, or a hyphen after a letter, before <lb/> or a page break) is joined
//     when the next line opens in lower case; before a capital the hyphen stays ("Oſt-Indien"), and before und, oder,
//     bis … it stays with its space ("Ein- und Ausgang"), but for a single word broken there ("den-" / "noch":
//     dennoch, dannoch, jedennoch, gleichwie, sowie), which is joined; with `ck: true`, for a print that spells "ck"
//     within its lines, the "k-k" German hyphenation broke it into is "ck" again ("Stük-" / "ken": "Stücken");
//   - older prints repeat a quotation's opening mark („ or ») at the start of each of its lines: one that opens the
//     second half of a broken word ("obs dei-" / "„nes Sohnes Rock") always goes, and with `lineQuotes: "drop"` so
//     does one at the start of any line inside a quotation still open (stats.lineQuotes counts them);
//   - <choice><sic>…</sic><corr>…</corr></choice> gives the correction, as errata; <orig>/<reg> and <abbr>/<expan> give
//     what the print has;
//   - running heads, signatures and catchwords (<fw>), page and column breaks, notes (footnotes, marginal and end
//     notes, the author's own among them), figures, gaps and the title page are left out;
//   - a line break (<lb/>) is a space, or with `lineBreaks: "keep"` a "\n" (verse set in <p>, as the DTA's Faust is).
// Structure: teiDocument(xml) gives the front, body and back as divisions, each { type, n, heads, items }, its items
// blocks and its subdivisions in reading order; sections(div) flattens them into runs of blocks under the headings
// above them. Blocks:
//   { kind: "p", tag, text, within }       a paragraph, or a dateline, salute, signed, byline, trailer … (`tag`)
//   { kind: "head", text, within }         a heading inside a division's text (its leading headings are `heads`)
//   { kind: "lg", lines, within }          a stanza, its <l> lines in order
//   { kind: "sp", speaker, who, parts, within } a speech: `who` the ids of its speakers (TEI's who=), parts
//                                          [{ kind: "p" | "lg" | "stage", text | lines }]
//   { kind: "stage", text, within }        a stage direction between speeches
//   { kind: "row", cells, within }         a table row
//   { kind: "cast", items, roles, within } a cast list: its items' text, and each role's id and name as printed
//   { kind: "break", within }              a printed rule (<milestone>), only with `milestones: "break"`
// `within` names the containers a block sits in (argument, epigraph, postscript, closer, floatingText …), for a
// module that leaves some out. A stage direction inside a line of speech is set in parentheses (inlineStage).
//
//   DTA_ZIPS, ensureDtaZip(key, options), dtaTei(key, dirName, options) → the TEI file as text, from a pinned ZIP
//   dtaDirNames(key, options)    → the texts a ZIP holds; zipEntry(file, name) → one entry of a ZIP on disk, inflated
//   parseXml(xml)                → the element tree: { name, attrs, children } with strings for text; find, findAll
//                                  and plain walk it (the other German helpers read their XML with these, and download
//                                  with downloadToFile and check with fileSha256)
//   teiHeaderInfo(xml | tree)    → { dirName, title, author, date, place, publisher, licence, edition, typeface }
//   teiDocument(xml, options)    → { header, front, body, back, stats: { gaps, corrections, supplied, notes, strayHyphens,
//                                  lineQuotes, joinedWords, ckBreaks } }
//   sections(div, { path })      → [{ path, type, n, blocks }], the runs of blocks in reading order
//   normalizeDta(text)           → the spelling rule above, for one string
//
// Downloads send a generic User-Agent and nothing that names the project. Licence: the DTA's XML is CC BY-SA 4.0 (or
// CC BY 4.0, or for the Septembertestament, from de.wikisource, CC BY-SA 3.0); the texts themselves are in the public
// domain. The modules credit the DTA (`credit`).

import { createHash } from "node:crypto";
import { closeSync, createWriteStream, existsSync, mkdirSync, openSync, readSync, renameSync, statSync, unlinkSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
export const DTA_CACHE_DIR = resolve(ROOT, ".cache/dta");
/** Sent with every download: a generic client name, nothing that identifies the project or its maintainer. */
export const GENERIC_USER_AGENT = "Mozilla/5.0 (compatible; text-corpus-fetch/1.0)";
const DOWNLOAD = "https://www.deutschestextarchiv.de/media/download";

/**
 * The bulk ZIPs of 10 February 2026, by key: file name, size and SHA-256 (the DTA's page gives each one's MD5, which
 * these files match: 44c56927…, 46cb0780…, 5262c8e2… and 3a75ccfc…).
 */
export const DTA_ZIPS = {
  kernBelletristik: { file: "dta_kernkorpus_belletristik_2026-02-10.zip", bytes: 95916878, sha256: "349011a42ecf89c837e0f1c1f0cc6f6052d67841623390711120e5152671907b" },
  komplettBelletristik: { file: "dta_komplett_belletristik_2026-02-10.zip", bytes: 121227453, sha256: "2cc5e49fd6fbeed16d0d8ec04f46b4a3c7cc3eacdb7c26c0c030caef238b44ff" },
  kernWissenschaft: { file: "dta_kernkorpus_wissenschaft_2026-02-10.zip", bytes: 208482194, sha256: "a4656e46c59dd744a5d5be0f449a8017ab64d8c9ead6b9e8f51792551748cff4" },
  komplettGebrauchsliteratur: { file: "dta_komplett_gebrauchsliteratur_2026-02-10.zip", bytes: 170996659, sha256: "f3126a37fb6547d4d5017d94e687ece55e46e2c5cd937581a49c363a0ac6a187" },
};

// ── The ZIPs ─────────────────────────────────────────────────────────────────

/** The SHA-256 of a file, read in chunks so that a 200 MB ZIP is never held whole. */
export function fileSha256(file) {
  const hash = createHash("sha256");
  const fd = openSync(file, "r");
  try {
    const chunk = Buffer.alloc(1 << 22);
    for (let n; (n = readSync(fd, chunk, 0, chunk.length, null)) > 0; ) hash.update(chunk.subarray(0, n));
  } finally {
    closeSync(fd);
  }
  return hash.digest("hex");
}

/**
 * Downloads `url` to `file` with the generic User-Agent, streamed to a temporary file that is renamed into place, so
 * an interrupted download leaves nothing behind. The other German helpers (_gii, _bundestag, _textgrid, _bverfg) use
 * it too. Throws unless the answer is 200.
 */
export async function downloadToFile(url, file, { fetchImpl = fetch, headers = {} } = {}) {
  mkdirSync(dirname(file), { recursive: true });
  const response = await fetchImpl(url, { headers: { "User-Agent": GENERIC_USER_AGENT, ...headers } });
  if (response.status !== 200) throw new Error(`${url}: HTTP ${response.status}`);
  const part = `${file}.part`;
  await pipeline(Readable.fromWeb(response.body), createWriteStream(part));
  renameSync(part, file);
  return file;
}

const checkedZips = new Map();

/**
 * The path of a pinned ZIP in the cache, downloading it first when it is not there (streamed to disk, then renamed
 * into place). Throws unless the file has the pinned size and SHA-256; each file is checked once per process.
 * Options: `cacheDir`, `fetchImpl` and `zips` (tests give their own).
 */
export async function ensureDtaZip(key, { cacheDir = DTA_CACHE_DIR, fetchImpl = fetch, zips = DTA_ZIPS } = {}) {
  const zip = zips[key];
  if (!zip) throw new Error(`DTA: no ZIP "${key}" (${Object.keys(zips).join(", ")})`);
  const file = resolve(cacheDir, zip.file);
  if (checkedZips.get(file) === zip.sha256) return file;
  if (!existsSync(file)) await downloadToFile(zip.url ?? `${DOWNLOAD}/${zip.file}`, file, { fetchImpl });
  const size = statSync(file).size;
  const actual = size === zip.bytes ? fileSha256(file) : null;
  if (actual !== zip.sha256) {
    unlinkSync(file);
    throw new Error(`DTA: ${zip.file} is ${size} bytes, SHA-256 ${actual ?? "(not computed)"}; expected ${zip.bytes} bytes, ${zip.sha256} (the file was removed)`);
  }
  checkedZips.set(file, zip.sha256);
  return file;
}

const directories = new Map();

/** A ZIP's central directory: Map(the last segment of each entry's name → { name, method, compressed, size, local }). */
function zipDirectory(file) {
  if (directories.has(file)) return directories.get(file);
  const fd = openSync(file, "r");
  try {
    const { size } = statSync(file);
    const tail = Buffer.alloc(Math.min(size, 22 + 0xffff));
    readSync(fd, tail, 0, tail.length, size - tail.length);
    let end = -1;
    for (let i = tail.length - 22; i >= 0; i--) {
      if (tail.readUInt32LE(i) === 0x06054b50) {
        end = i;
        break;
      }
    }
    if (end < 0) throw new Error(`${file}: not a ZIP file`);
    const count = tail.readUInt16LE(end + 10);
    const dirSize = tail.readUInt32LE(end + 12);
    const dirStart = tail.readUInt32LE(end + 16);
    if (count === 0xffff || dirSize === 0xffffffff || dirStart === 0xffffffff) throw new Error(`${file}: a ZIP64 archive, which this reader does not read`);
    const dir = Buffer.alloc(dirSize);
    readSync(fd, dir, 0, dirSize, dirStart);
    const entries = new Map();
    for (let at = 0, n = 0; n < count; n++) {
      if (dir.readUInt32LE(at) !== 0x02014b50) throw new Error(`${file}: bad central directory entry ${n}`);
      const nameLength = dir.readUInt16LE(at + 28);
      const name = dir.subarray(at + 46, at + 46 + nameLength).toString("utf8");
      const entry = { name, method: dir.readUInt16LE(at + 10), compressed: dir.readUInt32LE(at + 20), size: dir.readUInt32LE(at + 24), local: dir.readUInt32LE(at + 42) };
      at += 46 + nameLength + dir.readUInt16LE(at + 30) + dir.readUInt16LE(at + 32);
      if (!name.endsWith("/")) entries.set(name.split("/").at(-1), entry);
    }
    directories.set(file, entries);
    return entries;
  } finally {
    closeSync(fd);
  }
}

/** One entry of a ZIP on disk, inflated, by the last segment of its name; null when there is none. */
export function zipEntry(file, basename) {
  const entry = zipDirectory(file).get(basename);
  if (!entry) return null;
  const fd = openSync(file, "r");
  try {
    const header = Buffer.alloc(30);
    readSync(fd, header, 0, 30, entry.local);
    if (header.readUInt32LE(0) !== 0x04034b50) throw new Error(`${file}: bad local header for ${entry.name}`);
    const start = entry.local + 30 + header.readUInt16LE(26) + header.readUInt16LE(28);
    const raw = Buffer.alloc(entry.compressed);
    readSync(fd, raw, 0, entry.compressed, start);
    const data = entry.method === 0 ? raw : entry.method === 8 ? inflateRawSync(raw) : null;
    if (!data) throw new Error(`${file}: ${entry.name} uses compression method ${entry.method}`);
    if (data.length !== entry.size) throw new Error(`${file}: ${entry.name} inflated to ${data.length} bytes, expected ${entry.size}`);
    return data;
  } finally {
    closeSync(fd);
  }
}

/** The names of the TEI files a pinned ZIP holds (dir names such as "goethe_werther01_1774"), sorted. */
export async function dtaDirNames(key, options) {
  const file = await ensureDtaZip(key, options);
  return [...zipDirectory(file).keys()].filter((n) => n.endsWith(".TEI-P5.xml")).map((n) => n.slice(0, -".TEI-P5.xml".length)).sort();
}

/** The TEI file of one DTA text ("goethe_werther01_1774") from a pinned ZIP, as text; throws when the ZIP lacks it. */
export async function dtaTei(key, dirName, options) {
  const file = await ensureDtaZip(key, options);
  const data = zipEntry(file, `${dirName}.TEI-P5.xml`);
  if (!data) throw new Error(`DTA: ${DTA_ZIPS[key]?.file ?? key} has no ${dirName}`);
  return data.toString("utf8");
}

// ── XML ──────────────────────────────────────────────────────────────────────

const XML_ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

/** XML character references and the five predefined entities; anything else throws. */
function decodeXml(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code) => {
    if (code[0] === "#") return String.fromCodePoint(code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10));
    if (code in XML_ENTITIES) return XML_ENTITIES[code];
    throw new Error(`XML: unknown entity ${whole}`);
  });
}

/**
 * A small XML parser for well-formed files such as the DTA's TEI: the root element as { name, attrs, children }, a
 * child a string (text, entities decoded) or an element. Comments, processing instructions and the doctype go;
 * CDATA becomes text. Throws on a closing tag that closes no open element.
 */
export function parseXml(xml) {
  const root = { name: "#document", attrs: {}, children: [] };
  const stack = [root];
  const token = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE[^>[]*(?:\[[\s\S]*?\])?\s*>|<!\[CDATA\[([\s\S]*?)\]\]>|<\/([^\s>]+)\s*>|<([^\s/>!?]+)((?:\s+[^\s=/>]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g;
  for (let m; (m = token.exec(xml)); ) {
    const [, cdata, close, open, rawAttrs, selfClosing, text] = m;
    const top = stack.at(-1);
    if (text !== undefined) top.children.push(decodeXml(text));
    else if (cdata !== undefined) top.children.push(cdata);
    else if (close !== undefined) {
      if (top.name !== close) throw new Error(`XML: </${close}> closes <${top.name}>`);
      stack.pop();
    } else if (open !== undefined) {
      const attrs = {};
      for (const [, k, v1, v2] of rawAttrs.matchAll(/([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) attrs[k] = decodeXml(v1 ?? v2);
      const element = { name: open, attrs, children: [] };
      top.children.push(element);
      if (!selfClosing) stack.push(element);
    } else if (m[0].startsWith("<") && !/^<(!--|\?|!DOCTYPE)/.test(m[0])) throw new Error(`XML: cannot read ${m[0].slice(0, 40)}`);
  }
  if (stack.length !== 1) throw new Error(`XML: <${stack.at(-1).name}> is never closed`);
  const element = root.children.find((c) => typeof c !== "string");
  if (!element) throw new Error("XML: no root element");
  return element;
}

/** The first descendant element named `name` (depth first), or null. */
export function find(node, name) {
  for (const child of node.children) {
    if (typeof child === "string") continue;
    if (child.name === name) return child;
    const hit = find(child, name);
    if (hit) return hit;
  }
  return null;
}

/** Every descendant element named `name`, in document order. */
export function findAll(node, name, out = []) {
  for (const child of node.children) {
    if (typeof child === "string") continue;
    if (child.name === name) out.push(child);
    findAll(child, name, out);
  }
  return out;
}

/** All the text under a node, blanks collapsed. */
export const plain = (node) => (typeof node === "string" ? node : node.children.map(plain).join("")).replace(/\s+/g, " ").trim();

// ── The header ───────────────────────────────────────────────────────────────

/**
 * What the TEI header says of the text and its print: { dirName, title, volume, author, date, place, publisher,
 * licence (the licence's URL), edition, pages, typeface }. The print's facts come from sourceDesc's biblFull.
 */
export function teiHeaderInfo(xmlOrTree) {
  const tree = typeof xmlOrTree === "string" ? parseXml(xmlOrTree) : xmlOrTree;
  const header = find(tree, "teiHeader");
  if (!header) throw new Error("DTA: no teiHeader");
  const source = find(find(header, "sourceDesc") ?? header, "biblFull") ?? header;
  const titles = findAll(find(source, "titleStmt") ?? source, "title");
  const author = find(find(source, "titleStmt") ?? source, "author");
  const persons = author ? findAll(author, "persName").map((p) => [find(p, "forename"), find(p, "surname")].filter(Boolean).map(plain).join(" ") || plain(p)) : [];
  const idnos = findAll(header, "idno").filter((i) => i.attrs.type === "DTADirName");
  const pub = find(source, "publicationStmt");
  return {
    dirName: idnos[0] ? plain(idnos[0]) : null,
    title: plain(titles.find((t) => t.attrs.type === "main") ?? titles[0] ?? { children: [] }),
    volume: titles.find((t) => t.attrs.type === "volume") ? plain(titles.find((t) => t.attrs.type === "volume")) : null,
    author: persons.join("; ") || null,
    date: pub && find(pub, "date") ? plain(find(pub, "date")) : null,
    place: pub && find(pub, "pubPlace") ? plain(find(pub, "pubPlace")) : null,
    publisher: pub && find(pub, "publisher") ? plain(find(pub, "publisher")) : null,
    licence: find(header, "licence")?.attrs.target ?? null,
    edition: find(source, "edition")?.attrs.n ?? null,
    pages: find(source, "measure") ? plain(find(source, "measure")) : null,
    typeface: find(header, "typeDesc") ? plain(find(header, "typeDesc")) : null,
  };
}

// ── Text ─────────────────────────────────────────────────────────────────────

/** Base letters the DTA crowns with a combining small e (U+0364), and the umlaut each stands for. */
const E_ABOVE = { a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" };

/** ſ → s, a/o/u + U+0364 → ä/ö/ü, soft hyphens out, NFC. Other letters with U+0364 keep it. */
export function normalizeDta(text) {
  return String(text)
    .replace(/ſ/g, "s")
    .replace(/([aouAOU])\u0364/g, (_, base) => E_ABOVE[base])
    .replace(/\u00AD/g, "")
    .normalize("NFC");
}

/** Words that follow a hyphen that stays, with its space, after a line break: the second half of "Ein- und Ausgang". */
const SUSPENDED = /^(und|oder|bis|sowie|wie|noch|als|bzw|resp|u\.)(?![\p{L}])/u;
/**
 * The first half of a single word that a line's end breaks before "noch" or "wie" (ONE_WORD_END), which SUSPENDED
 * would read as a word left for the next to finish ("weder Ost- noch West-Indien"): "den-" / "noch" is dennoch, and
 * so are dannoch, jedennoch, gleichwie and sowie. A whole word, so that "Garten-" / "noch" keeps its hyphen.
 */
const ONE_WORD_START = /(?<![\p{L}\p{M}])(?:[Dd]an|[Dd]en|[Jj]eden|[Gg]leich|[Ssſ]o)$/u;
const ONE_WORD_END = /^(?:noch|wie)(?![\p{L}\p{M}])/u;

/**
 * The text before a line's end that breaks a word (`before`, ending on the print's ¬ or ⸗ or on a hyphen), as the line
 * after it (`after`) resolves the mark: taken out where `after` opens in lower case, the word joined; a hyphen before a
 * capital ("Ost-" / "Indien"); a hyphen and a space before a word SUSPENDED names ("Ein-" / "und Ausgang"), but for
 * the single words ONE_WORD_START names, which are joined unless `rules.joinWords` is false. With `rules.ck`, for a
 * print that spells "ck" within its lines, a k before the mark is a c where `after` opens with a k, as German
 * hyphenation broke "ck" ("Stük-" / "ken": "Stücken"), but after a c ("zurück-" / "kehren" is two words' k). Counted
 * in `stats.joinedWords` and `stats.ckBreaks`.
 */
function joinBroken(before, after, stats, rules) {
  let text = before.slice(0, -1);
  if (rules.ck && /(?<!c)k$/.test(text) && after.startsWith("k")) {
    text = `${text.slice(0, -1)}c`;
    stats.ckBreaks++;
  }
  if (SUSPENDED.test(after)) {
    if (!(rules.joinWords && ONE_WORD_START.test(text) && ONE_WORD_END.test(after))) return `${text}- `;
    stats.joinedWords++;
  }
  return /^\p{Ll}/u.test(after) ? text : `${text}-`;
}

/**
 * Quotation marks an older print sets at the start of a line before the second half of a word broken at the line before
 * ("dei-" / "„nes"): no quotation opens inside a word, so they are the marks the print repeats at the start of each
 * line of a quotation, and go. Die Räuber (1781) and Flegeljahre (1804–05) are full of them.
 */
const MARKS_IN_WORD = /^[„»«‚›“"″]+(?=\p{Ll})/u;
/** A piece of text that is quotation marks alone, as a line opens when the word after the mark is set in an element. */
const MARKS_ONLY = /^[„»«‚›“"″]+$/;
/** What closes each opening mark an older print may repeat at a line's start: „ by “ ” ‟, » by « and « by ». */
const LINE_QUOTE_CLOSERS = { "„": /[“”‟]/g, "»": /«/g, "«": /»/g };

/**
 * True when `piece`, the start of a line, opens with a quotation mark that only repeats that of a quotation open in
 * `text`, the block so far ("„Auch, unterbrach Vult, „bin mit einigen sieben Wundern der Welt verse-" / "„hen und kann
 * erstaunen lassen."): the mark before a word, and more of it in the block than of the marks that close it. A
 * quotation inside another opened at a line's start reads the same, so the marks go only with `lineQuotes: "drop"`,
 * which the module sets once it has seen its print repeat them.
 */
function repeatsOpenQuote(text, piece) {
  const mark = /^([„»«])[\p{L}\p{N}]/u.exec(piece)?.[1];
  if (!mark) return false;
  const count = (re) => (text.match(re) ?? []).length;
  return count(new RegExp(mark, "g")) > count(LINE_QUOTE_CLOSERS[mark]);
}

/**
 * Builds a block's text from its pieces: blanks collapse, and a line break (pending until the next piece with
 * words) becomes a space, a "\n", or nothing where it ends a broken word (see the header). A quotation mark the print
 * repeats at the start of the line after one goes inside a broken word, and inside an open quotation with
 * `lineQuotes` "drop"; stats.lineQuotes counts both, those left in as well. Marks that open a line alone, the word
 * after them set in an element ("recom-" / "„<hi>mandi</hi>ret"), are held back until the piece after them comes.
 * `rules` are joinBroken's.
 */
class TextBuilder {
  constructor(lineBreak, stats, lineQuotes = "keep", rules = { joinWords: true, ck: false }) {
    this.text = "";
    this.pending = false;
    this.held = "";
    this.lineBreak = lineBreak;
    this.stats = stats;
    this.lineQuotes = lineQuotes;
    this.rules = rules;
  }
  push(raw) {
    let piece = raw.replace(/\s+/g, " ");
    if (!piece) return;
    if (this.pending) {
      piece = this.held + piece;
      this.held = "";
      piece = piece.replace(/^ /, "");
      if (!piece) return;
      if (MARKS_ONLY.test(piece)) {
        this.held = piece;
        return;
      }
      this.pending = false;
      const broken = /[¬⸗]$/.test(this.text) || /[\p{L}\p{N}]-$/u.test(this.text);
      if (broken && MARKS_IN_WORD.test(piece)) {
        piece = piece.replace(MARKS_IN_WORD, "");
        this.stats.lineQuotes++;
      } else if (!broken && repeatsOpenQuote(this.text, piece)) {
        this.stats.lineQuotes++;
        if (this.lineQuotes === "drop") piece = piece.slice(1);
      }
      if (broken) this.text = joinBroken(this.text, piece, this.stats, this.rules);
      else if (this.text && !/[ \n]$/.test(this.text)) this.text += this.lineBreak;
    } else if (piece.startsWith(" ") && /[ \n]$/.test(this.text)) piece = piece.slice(1);
    if (!this.text) piece = piece.replace(/^ /, "");
    this.text += piece;
  }
  /** A line or page break. */
  lineEnd() {
    if (this.text) {
      this.text = this.text.replace(/ $/, "");
      this.pending = true;
    }
  }
  /** The text so far, trimmed, and a fresh start. */
  take() {
    // Marks held back at a line's start that nothing followed in the block stand as they are.
    if (this.held) this.text += (this.text && !/[ \n]$/.test(this.text) ? this.lineBreak : "") + this.held;
    const text = this.text.replace(/[ \n]+$/g, "").replace(/^[ \n]+/, "");
    this.text = "";
    this.held = "";
    this.pending = false;
    return text;
  }
  get empty() {
    return !this.text.trim() && !this.held;
  }
}

/** Left out wherever they stand: furniture, notes, figures, gaps and the header. */
const DROP = new Set(["teiHeader", "fw", "note", "figure", "figDesc", "gap", "titlePage", "ptr", "del", "milestone", "pb", "cb", "lb", "space", "anchor", "index", "interp", "interpGrp"]);
/** Elements that make blocks of their own; any other element is read as text inside its block. */
const BLOCK = new Set(["p", "head", "lg", "l", "sp", "list", "item", "table", "row", "castList", "dateline", "opener", "closer", "salute", "signed", "byline", "argument", "epigraph", "trailer", "postscript", "docImprint", "imprimatur", "div", "floatingText", "speaker", "docAuthor", "docDate", "docEdition"]);
/** Elements that are blocks when they hold blocks (a quotation of verse) and text otherwise (a quotation in a line). */
const AMBIGUOUS = new Set(["quote", "cit", "q", "bibl", "stage", "seg", "hi", "foreign"]);
/** Blocks whose children are blocks, given `within` so that a module can leave them out. */
const CONTAINERS = new Set(["argument", "epigraph", "postscript", "opener", "closer", "floatingText", "quote", "cit", "q", "docImprint", "imprimatur", "list", "castList", "trailer", "seg", "hi", "foreign"]);

const isElement = (node) => typeof node !== "string";
const holdsBlocks = (node) => node.children.some((c) => isElement(c) && (BLOCK.has(c.name) || (AMBIGUOUS.has(c.name) && holdsBlocks(c))));

/**
 * Adds a verse line: a line the print broke at a word ("ein Herrenamt be¬" / "zwingen?", a long line set over two,
 * which the DTA keys as two <l>) is joined to the one before, as a broken word in prose is, without a quotation mark the
 * print repeats at the start of the second (counted in `stats.lineQuotes`). `rules` are joinBroken's.
 */
function pushLine(lines, text, stats, rules) {
  const previous = lines.at(-1);
  if (previous !== undefined && /¬$/.test(previous)) {
    if (MARKS_IN_WORD.test(text)) {
      text = text.replace(MARKS_IN_WORD, "");
      stats.lineQuotes++;
    }
    lines[lines.length - 1] = joinBroken(previous, text, stats, rules) + text;
  } else lines.push(text);
}

/** Wraps an inline stage direction: in parentheses unless the print already has them. */
const defaultInlineStage = (text) => (/^\(.*\)$/s.test(text) ? text : `(${text})`);

/**
 * TEI → the document's divisions. Options:
 *   lineBreaks  "space" (default) | "keep", or a function (node, ancestors) → either, for the line breaks inside one
 *               block (verse set in <p> keeps them; <l> lines are lines whatever this says)
 *   milestones  "drop" (default) | "break": a printed rule becomes a { kind: "break" } block
 *   inlineStage (text) → string: how a stage direction inside a speech's line is set (in parentheses by default)
 *   titlePage   true to keep the title page's lines as paragraphs (tag "titlePage")
 *   normalize   false to keep ſ and U+0364 as the DTA has them
 *   lineQuotes  "keep" (default) | "drop": a quotation mark („ » «) at the start of a line inside a block, where the
 *               block has a quotation of that mark open, is the print repeating it, and goes (see the header); one
 *               inside a broken word goes whatever this says. Verse lines (<l>) are lines of their own, and keep theirs.
 *   joinWords   true (default) | false: dennoch, dannoch, jedennoch, gleichwie and sowie broken at a line's end (in a
 *               block, or across two <l>) are read as one word, not as a word the next finishes ("Ost- noch West-");
 *               `stats.joinedWords` counts them
 *   ck          true for a print that spells "ck" within its lines: a "k-k" or "k¬k" at a line's end is "ck"
 *               ("Stük-" / "ken"), but after a c ("zurück-" / "kehren"); `stats.ckBreaks` counts them. Not for a
 *               print that spells "kk" (Werther of 1774: "Augenblikke") or breaks "Rük-" / "kunft" (Bunte Steine)
 * `stats.strayHyphens` counts the lines and paragraphs that still hold a ¬: a word broken across two blocks, which the
 * module joins or reports. `stats.lineQuotes` counts the repeated marks found, taken out or (inside an open quotation,
 * with lineQuotes "keep") left in, so that a module sees whether its print repeats them.
 */
export function teiDocument(xmlOrTree, options = {}) {
  const tree = typeof xmlOrTree === "string" ? parseXml(xmlOrTree) : xmlOrTree;
  const { lineBreaks = "space", milestones = "drop", inlineStage = defaultInlineStage, titlePage = false, normalize = true, lineQuotes = "keep", joinWords = true, ck = false } = options;
  if (lineQuotes !== "keep" && lineQuotes !== "drop") throw new Error(`DTA: lineQuotes must be "keep" or "drop", not ${lineQuotes}`);
  const stats = { gaps: 0, corrections: 0, supplied: 0, notes: 0, strayHyphens: 0, lineQuotes: 0, joinedWords: 0, ckBreaks: 0 };
  const rules = { joinWords, ck };
  const norm = normalize ? normalizeDta : (t) => t;
  const breakFor = (node, ancestors) => {
    const mode = typeof lineBreaks === "function" ? lineBreaks(node, ancestors) : lineBreaks;
    if (mode !== "space" && mode !== "keep") throw new Error(`DTA: lineBreaks must be "space" or "keep", not ${mode}`);
    return mode === "keep" ? "\n" : " ";
  };

  /** Renders inline content into `builder`. */
  function inline(node, builder, ancestors) {
    for (const child of node.children) {
      if (!isElement(child)) {
        builder.push(norm(child));
        continue;
      }
      const name = child.name;
      if (name === "lb" || name === "pb" || name === "cb") builder.lineEnd();
      else if (name === "space") {
        if (child.attrs.dim !== "vertical") builder.push(" ");
      } else if (name === "gap") stats.gaps++;
      else if (name === "note") stats.notes++;
      else if (DROP.has(name)) continue;
      else if (name === "choice") {
        const pick = child.children.find((c) => isElement(c) && ["corr", "orig", "abbr"].includes(c.name)) ?? child.children.find((c) => isElement(c));
        if (pick?.name === "corr") stats.corrections++;
        if (pick) inline(pick, builder, [...ancestors, child]);
      } else if (name === "stage") {
        const sub = new TextBuilder(" ", stats, lineQuotes, rules);
        inline(child, sub, [...ancestors, child]);
        const text = sub.take();
        if (text) builder.push(` ${inlineStage(text)} `);
      } else {
        if (name === "supplied") stats.supplied++;
        inline(child, builder, [...ancestors, child]);
      }
    }
  }

  /** The text of one element read as a single block. */
  const textOf = (node, ancestors, lineBreak = breakFor(node, ancestors)) => {
    const builder = new TextBuilder(lineBreak, stats, lineQuotes, rules);
    inline(node, builder, ancestors);
    return builder.take();
  };

  /** A stanza: its lines, each <l> one line; a nested stanza is a block of its own. */
  function stanza(node, ancestors, within, out) {
    let lines = [];
    const flush = () => {
      if (lines.length) out.push({ kind: "lg", lines, within });
      lines = [];
    };
    for (const child of node.children) {
      if (!isElement(child) || DROP.has(child.name)) {
        if (isElement(child) && child.name === "milestone" && milestones === "break") {
          flush();
          out.push({ kind: "break", within });
        }
        continue;
      }
      if (child.name === "l") {
        const text = textOf(child, [...ancestors, node], " ");
        if (text) pushLine(lines, text, stats, rules);
      } else if (child.name === "lg") {
        flush();
        stanza(child, [...ancestors, node], within, out);
      } else if (child.name === "head") {
        flush();
        const text = textOf(child, [...ancestors, node], " ");
        if (text) out.push({ kind: "head", text, within });
      } else {
        flush();
        flow(child, [...ancestors, node], within, out);
      }
    }
    flush();
  }

  /**
   * A speech: its speaker as printed, the ids of its speakers (TEI's who="#MOOR", which names the role of the cast list
   * however the print shortens the name: "D. a. Moor.", "R. Moor."), and its parts (paragraphs, stanzas, lines, stage
   * directions) in order.
   */
  function speech(node, ancestors, within) {
    let speaker = null;
    const parts = [];
    let lines = [];
    const flush = () => {
      if (lines.length) parts.push({ kind: "lg", lines });
      lines = [];
    };
    for (const child of node.children) {
      if (!isElement(child) || DROP.has(child.name)) continue;
      const here = [...ancestors, node];
      if (child.name === "speaker") speaker = textOf(child, here, " ");
      else if (child.name === "l") {
        const text = textOf(child, here, " ");
        if (text) pushLine(lines, text, stats, rules);
      } else {
        flush();
        if (child.name === "stage") {
          const text = textOf(child, here, " ");
          if (text) parts.push({ kind: "stage", text });
        } else if (child.name === "lg") {
          const out = [];
          stanza(child, here, within, out);
          for (const block of out) parts.push(block.kind === "lg" ? { kind: "lg", lines: block.lines } : { kind: block.kind === "head" ? "stage" : block.kind, text: block.text });
        } else {
          const out = [];
          flow(child, here, within, out);
          for (const block of out) {
            if (block.kind === "lg") parts.push({ kind: "lg", lines: block.lines });
            else if (block.kind === "stage") parts.push({ kind: "stage", text: block.text });
            else if (block.text) parts.push({ kind: "p", text: block.text });
          }
        }
      }
    }
    flush();
    const who = (node.attrs.who ?? "").split(/\s+/).filter(Boolean).map((id) => id.replace(/^#/, ""));
    return { kind: "sp", speaker, who, parts, within };
  }

  /**
   * Renders a block element (or a run of mixed content) into `out`: text and inline elements gather into a paragraph,
   * and a block inside it (a stanza inside a paragraph) ends that paragraph and starts again after it.
   */
  function flow(node, ancestors, within, out) {
    const name = node.name;
    const here = [...ancestors, node];
    if (name === "lg") return stanza(node, ancestors, within, out);
    if (name === "l") {
      const text = textOf(node, ancestors, " ");
      if (text) out.push({ kind: "lg", lines: [text], within });
      return;
    }
    if (name === "sp") return void out.push(speech(node, ancestors, within));
    if (name === "stage") {
      const text = textOf(node, ancestors, " ");
      if (text) out.push({ kind: "stage", text, within });
      return;
    }
    if (name === "head") {
      const text = textOf(node, ancestors, " ");
      if (text) out.push({ kind: "head", text, within });
      return;
    }
    if (name === "row") {
      const cells = node.children.filter((c) => isElement(c) && c.name === "cell").map((c) => textOf(c, here, " ")).filter(Boolean);
      if (cells.length) out.push({ kind: "row", cells, within });
      return;
    }
    if (name === "castList") {
      const items = findAll(node, "castItem").map((c) => textOf(c, here, " ")).filter(Boolean);
      for (const group of findAll(node, "castGroup")) for (const desc of group.children.filter((c) => isElement(c) && c.name === "roleDesc")) items.push(textOf(desc, here, " "));
      // Each role with its id, which a speech's `who` names, and its name as the cast list prints it ("Maximilian,").
      const roles = findAll(node, "role").map((role) => ({ id: role.attrs["xml:id"] ?? null, name: textOf(role, here, " ") })).filter((role) => role.name);
      if (items.length) out.push({ kind: "cast", items, roles, within });
      return;
    }
    if (name === "titlePage") {
      if (titlePage) for (const line of plainLines(node)) out.push({ kind: "p", tag: "titlePage", text: norm(line), within });
      return;
    }
    if (name === "div") throw new Error("DTA: a division inside a block");
    const innerWithin = CONTAINERS.has(name) ? [...within, name] : within;
    const tag = CONTAINERS.has(name) || name === "table" ? "p" : name;
    const builder = new TextBuilder(breakFor(node, ancestors), stats, lineQuotes, rules);
    const flush = () => {
      const text = builder.take();
      if (text) out.push({ kind: "p", tag, text, within: innerWithin });
    };
    for (const child of node.children) {
      if (!isElement(child)) {
        builder.push(norm(child));
        continue;
      }
      if (child.name === "milestone" && milestones === "break") {
        flush();
        out.push({ kind: "break", within: innerWithin });
      } else if (child.name === "div" || child.name === "floatingText") {
        flush();
        for (const div of divisionsIn(child, here)) out.push(...flatBlocks(div, innerWithin));
      } else if (BLOCK.has(child.name) || (AMBIGUOUS.has(child.name) && holdsBlocks(child)) || (child.name === "stage" && builder.empty && name !== "p")) {
        flush();
        flow(child, here, innerWithin, out);
      } else inline({ children: [child] }, builder, here);
    }
    flush();
  }

  /** A division's blocks and subdivisions flattened, its headings as head blocks (for a division inside a block). */
  function flatBlocks(div, within) {
    const out = div.heads.map((text) => ({ kind: "head", text, within }));
    for (const item of div.items) out.push(...(item.kind === "div" ? flatBlocks(item.div, within) : [{ ...item, within: [...within, ...item.within] }]));
    return out;
  }

  /** The divisions a floatingText or div holds (a floatingText's body and its front and back). */
  function divisionsIn(node, ancestors) {
    if (node.name === "div") return [division(node, ancestors)];
    return node.children.filter((c) => isElement(c) && ["front", "body", "back"].includes(c.name)).map((part) => division(part, [...ancestors, node]));
  }

  /** One division: { type, n, heads, items }, its leading <head>s as `heads`. */
  function division(node, ancestors) {
    const heads = [];
    const items = [];
    const here = [...ancestors, node];
    let leading = true;
    for (const child of node.children) {
      if (!isElement(child)) {
        if (child.trim()) {
          leading = false;
          const out = [];
          flow({ name: "p", attrs: {}, children: [child] }, here, [], out);
          items.push(...out);
        }
        continue;
      }
      if (child.name === "milestone" && milestones === "break") {
        items.push({ kind: "break", within: [] });
        continue;
      }
      if (child.name === "titlePage") {
        if (titlePage) flow(child, here, [], items);
        continue;
      }
      if (DROP.has(child.name)) {
        if (child.name === "note") stats.notes++;
        if (child.name === "gap") stats.gaps++;
        continue;
      }
      if (child.name === "head" && leading) {
        const text = textOf(child, here, " ");
        if (text) heads.push(text);
        continue;
      }
      leading = false;
      if (child.name === "div") items.push({ kind: "div", div: division(child, here) });
      else {
        const out = [];
        flow(child, here, [], out);
        items.push(...out);
      }
    }
    return { type: node.attrs.type ?? (node.name === "div" ? null : node.name), n: node.attrs.n ?? null, heads, items };
  }

  /** Lines of a title page, broken where the print breaks them. */
  function plainLines(node) {
    const builder = new TextBuilder("\n", stats, "keep", rules);
    inline(node, builder, []);
    return builder.take().split("\n").map((l) => l.trim()).filter(Boolean);
  }

  const text = find(tree, "text");
  if (!text) throw new Error("DTA: no <text>");
  const part = (name) => {
    const node = text.children.find((c) => isElement(c) && c.name === name);
    return node ? division(node, [text]) : { type: name, n: null, heads: [], items: [] };
  };
  // A <group> of texts (a collection printed as several) is read as one body of divisions, one per text.
  const group = text.children.find((c) => isElement(c) && c.name === "group");
  const body = group
    ? { type: "body", n: null, heads: [], items: group.children.filter((c) => isElement(c) && c.name === "text").map((t) => ({ kind: "div", div: division(t.children.find((c) => isElement(c) && c.name === "body") ?? t, [text, group]) })) }
    : part("body");
  const doc = { header: teiHeaderInfo(tree), front: part("front"), body, back: part("back"), stats };
  // A ¬ left in the text is a broken word whose other half the reading could not find (it opens the next block).
  const texts = (block) => [block.text, ...(block.lines ?? []), ...(block.parts ?? []).flatMap((p) => [p.text, ...(p.lines ?? [])]), ...(block.cells ?? []), ...(block.items ?? [])];
  for (const div of [doc.front, doc.body, doc.back]) for (const section of sections(div)) for (const block of section.blocks) stats.strayHyphens += texts(block).filter((t) => t?.includes("¬")).length;
  return doc;
}

/**
 * A division's runs of blocks in reading order, each with the headings of the divisions above it and its own:
 * [{ path, type, n, blocks }]. A division's blocks after one of its subdivisions start a new run with its own path.
 */
export function sections(div, { path = [] } = {}) {
  const own = div.heads.length ? [...path, div.heads.join(" ")] : path;
  const out = [];
  let run = null;
  for (const item of div.items) {
    if (item.kind === "div") {
      run = null;
      out.push(...sections(item.div, { path: own }));
    } else {
      if (!run) out.push((run = { path: own, type: div.type, n: div.n, blocks: [] }));
      run.blocks.push(item);
    }
  }
  return out;
}

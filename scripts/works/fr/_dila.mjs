// The DILA's open-data archives (echanges.dila.gouv.fr/OPENDATA/) for the French work modules (a helper, not a
// work: the name starts with "_"), shared by the LEGI reader (_legi.mjs) and the CONSTIT and CASS reader
// (_dila-juri.mjs).
//
// The DILA publishes each base as a full stock, Freemium_<base>_global_<date>-<time>.tar.gz, and daily increments,
// <BASE>_<date>-<time>.tar.gz, each a gzipped tar of XML files, one per article, section, text or decision, in
// folders named after their ids. A stock is large (LEGI's is 1.2 GB, CASS's 251 MB) and is replaced when the DILA
// publishes a new one, so its URL does not last: a module never reads a stock. The files a work needs are taken out
// of it once, unchanged, into a small archive vendored under scripts/sources/<work id>/ with a manifest naming the
// stock and its SHA-256 (vendorArchive), and the module reads that archive, checked against the SHA-256 it pins
// (loadVendored), as the other vendored sources are read (README: "Vendored sources"). The Licence Ouverte 2.0 lets
// anyone redistribute the files, crediting the DILA with the URL, name and date of the file they come from
// (dilaCredit).
//
//   readTarGz(file, { want, onEntry, partial })  → { sha256, truncated, files }: streams a .tar.gz from disk, with no
//                                                  dependency and nothing written to disk, handing each regular file
//                                                  `want` accepts to `onEntry(name, data)`
//   tarFiles(bytes)                              → Map(name → Buffer): every regular file of a small .tar(.gz) in memory
//   tarGzBytes(files)                            → the bytes of a .tar.gz of [[name, Buffer]], in that order
//   vendorArchive(file, manifest, files)         → { sha256, bytes }: writes a vendored archive, its manifest first
//   loadVendored(file, sha256)                   → { manifest, files }: reads one back, checked against its SHA-256
//   decodeXml(text)                              → text with the XML entities and numeric references decoded
//   contentLines(html, { where, table })         → the lines of a CONTENU element's HTML (an article, a decision)
//   cleanText(text, where)                       → one line's text: whitespace collapsed, invisible marks out
//   raised(text, "sup" | "sub")                  → a <sup> or <sub>'s text as plain text shows it ("²", "er")
//   frenchDate("1975-01-15")                     → "15 janvier 1975"
//   dilaCredit(base, file)                       → { text, url }: the credit the Licence Ouverte asks for

import { createHash } from "node:crypto";
import { createReadStream, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { createGunzip, gunzipSync, gzipSync } from "node:zlib";

export const DILA_OPENDATA = "https://echanges.dila.gouv.fr/OPENDATA";

// ── Tar archives ─────────────────────────────────────────────────────────────

const BLOCK = 512;

/** A NUL-terminated string field of a tar header, as UTF-8 (the DILA's names are ASCII). */
const field = (header, start, length) => {
  const end = header.indexOf(0, start);
  return header.toString("utf8", start, end < 0 || end > start + length ? start + length : end);
};

/** A numeric field: octal ASCII, or GNU's base-256 (high bit set) for sizes past 8 GB. */
function number(header, start, length) {
  if (header[start] & 0x80) {
    let value = header[start] & 0x3f;
    for (let i = start + 1; i < start + length; i++) value = value * 256 + header[i];
    return value;
  }
  const text = header.toString("latin1", start, start + length).replace(/[\0 ]+$/, "").trim();
  if (!/^[0-7]*$/.test(text)) throw new Error(`tar: a numeric field that is not octal: ${JSON.stringify(text)}`);
  return text ? parseInt(text, 8) : 0;
}

/** Whether a header's checksum holds: the sum of its bytes, the checksum field counted as eight spaces. */
function checksumHolds(header) {
  let sum = 0;
  for (let i = 0; i < BLOCK; i++) sum += i >= 148 && i < 156 ? 0x20 : header[i];
  return sum === number(header, 148, 8);
}

/** The records of a pax extended header ("<length> <key>=<value>\n" …) as an object. */
function paxRecords(data) {
  const records = {};
  let at = 0;
  while (at < data.length) {
    const space = data.indexOf(0x20, at);
    const length = Number(data.toString("latin1", at, space));
    if (space < 0 || !Number.isInteger(length) || length <= 0) throw new Error("tar: a malformed pax record");
    const record = data.toString("utf8", space + 1, at + length - 1);
    const equals = record.indexOf("=");
    records[record.slice(0, equals)] = record.slice(equals + 1);
    at += length;
  }
  return records;
}

/**
 * A push parser of the tar format: feed it the archive's bytes in chunks of any size (`push`), then `end()`. It
 * knows the POSIX ustar layout (a name split into a prefix and a name), GNU's long names (the "././@LongLink"
 * entries the DILA's archives use for their deep paths) and pax headers, and checks each header's checksum, so
 * that a corrupt archive throws rather than yielding garbage. For each regular file it asks `want(name, size)`
 * and hands the data of those it wants to `onEntry(name, data)`; the others are skipped without being copied.
 * Folders, links and other entries are skipped.
 */
function tarParser({ want, onEntry }) {
  const header = Buffer.alloc(BLOCK);
  let filled = 0;
  let remaining = 0;
  let padding = 0;
  let entry = null;
  let longName = null;
  let paxPath = null;
  let zeroBlocks = 0;
  let ended = false;
  let files = 0;

  function finish() {
    const data = entry.parts ? Buffer.concat(entry.parts) : null;
    if (entry.kind === "longName") longName = field(data, 0, data.length);
    else if (entry.kind === "pax") paxPath = paxRecords(data).path ?? null;
    else if (entry.kind === "file") {
      files++;
      if (data) onEntry(entry.name, data);
    }
    entry = null;
  }

  function readHeader() {
    if (header.every((byte) => byte === 0)) {
      if (++zeroBlocks >= 2) ended = true;
      return;
    }
    if (zeroBlocks) throw new Error("tar: a header after the end-of-archive block");
    if (!checksumHolds(header)) throw new Error(`tar: a bad header checksum after ${files} files`);
    let name = field(header, 0, 100);
    // Only POSIX ustar ("ustar\0") has a prefix field; GNU ("ustar  \0") keeps times there.
    if (header.toString("latin1", 257, 263) === "ustar\0") {
      const prefix = field(header, 345, 155);
      if (prefix) name = `${prefix}/${name}`;
    }
    const type = String.fromCharCode(header[156] || 0x30);
    const size = number(header, 124, 12);
    // A long name (L), long link (K), pax (x) or global pax (g) header describes the entry after it, which takes
    // the name it gave.
    const meta = "LKxg".includes(type);
    if (!meta) {
      name = paxPath ?? longName ?? name;
      paxPath = null;
      longName = null;
    }
    if (type === "L" || type === "x") entry = { kind: type === "L" ? "longName" : "pax", parts: [] };
    else if (type === "0" || type === "7") entry = { kind: "file", name, parts: want(name, size) ? [] : null };
    else entry = { kind: "skip", parts: null };
    remaining = size;
    padding = (BLOCK - (size % BLOCK)) % BLOCK;
    if (remaining === 0) finish();
  }

  return {
    push(chunk) {
      let at = 0;
      while (at < chunk.length && !ended) {
        if (remaining > 0) {
          const n = Math.min(remaining, chunk.length - at);
          entry.parts?.push(chunk.subarray(at, at + n));
          at += n;
          remaining -= n;
          if (remaining === 0) finish();
        } else if (padding > 0) {
          const n = Math.min(padding, chunk.length - at);
          at += n;
          padding -= n;
        } else {
          const n = Math.min(BLOCK - filled, chunk.length - at);
          chunk.copy(header, filled, at, at + n);
          filled += n;
          at += n;
          if (filled === BLOCK) {
            filled = 0;
            readHeader();
          }
        }
      }
    },
    /** Whether the archive ended cleanly: at its end-of-archive blocks, or at least between two entries. */
    end() {
      return { complete: ended || (remaining === 0 && padding === 0 && filled === 0 && !entry), files };
    },
  };
}

/**
 * Streams a .tar.gz archive from disk: each regular file whose name `want(name, size)` accepts is handed to
 * `onEntry(name, data)`, in the archive's order, and nothing else is kept, so a stock of any size is read in one
 * pass with little memory and nothing extracted to disk. Returns `{ sha256, truncated, files }`: the SHA-256 of the
 * file as read (null if truncated), and the number of regular files seen. A truncated archive (a stock still
 * downloading) throws, unless `partial` is set, when the files read so far are kept and `truncated` is true, for
 * looking into a stock before it is complete; a module never reads one so.
 */
export async function readTarGz(file, { want = () => true, onEntry = () => {}, partial = false } = {}) {
  const hash = createHash("sha256");
  const input = createReadStream(file, { highWaterMark: 1 << 20 });
  const gunzip = createGunzip({ chunkSize: 1 << 20 });
  input.on("data", (chunk) => hash.update(chunk));
  input.on("error", (error) => gunzip.destroy(error));
  input.pipe(gunzip);
  const parser = tarParser({ want, onEntry });
  let truncated = false;
  try {
    for await (const chunk of gunzip) parser.push(chunk);
  } catch (error) {
    if (!/unexpected end of file/i.test(error.message)) throw new Error(`${file}: ${error.message}`);
    if (!partial) throw new Error(`${file}: the archive is truncated (still downloading?)`);
    truncated = true;
  } finally {
    input.destroy();
  }
  const { complete, files } = parser.end();
  if (!complete && !truncated) throw new Error(`${file}: the archive ends inside an entry`);
  return { sha256: truncated ? null : hash.digest("hex"), truncated, files };
}

/** Every regular file of a .tar or .tar.gz held in memory, by name, in the archive's order. */
export function tarFiles(bytes) {
  const buffer = bytes[0] === 0x1f && bytes[1] === 0x8b ? gunzipSync(bytes) : Buffer.from(bytes);
  const files = new Map();
  const parser = tarParser({
    want: () => true,
    onEntry: (name, data) => {
      if (files.has(name)) throw new Error(`tar: ${name} comes twice`);
      files.set(name, data);
    },
  });
  parser.push(buffer);
  if (!parser.end().complete) throw new Error("tar: the archive ends inside an entry");
  return files;
}

/** A ustar header for a regular file (mode 0644, owner 0, time 0, so that the same files give the same bytes). */
function tarHeader(name, size) {
  const nameBytes = Buffer.from(name, "utf8");
  if (!nameBytes.length || nameBytes.length > 100) throw new Error(`tar: a name of ${nameBytes.length} bytes (1 to 100 allowed): ${name}`);
  const header = Buffer.alloc(BLOCK);
  nameBytes.copy(header, 0);
  header.write("0000644\0", 100, "latin1");
  header.write("0000000\0", 108, "latin1");
  header.write("0000000\0", 116, "latin1");
  header.write(`${size.toString(8).padStart(11, "0")}\0`, 124, "latin1");
  header.write("00000000000\0", 136, "latin1");
  header.write("        ", 148, "latin1");
  header.write("0", 156, "latin1");
  header.write("ustar\0" + "00", 257, "latin1");
  let sum = 0;
  for (const byte of header) sum += byte;
  header.write(`${sum.toString(8).padStart(6, "0")}\0 `, 148, "latin1");
  return header;
}

/** The bytes of a .tar.gz holding `files` ([[name, Buffer]]) in that order, compressed at the highest level. */
export function tarGzBytes(files) {
  const seen = new Set();
  const parts = [];
  for (const [name, data] of files) {
    if (seen.has(name)) throw new Error(`tar: ${name} comes twice`);
    seen.add(name);
    parts.push(tarHeader(name, data.length), data, Buffer.alloc((BLOCK - (data.length % BLOCK)) % BLOCK));
  }
  parts.push(Buffer.alloc(2 * BLOCK));
  return gzipSync(Buffer.concat(parts), { level: 9 });
}

// ── Vendored archives ────────────────────────────────────────────────────────

const sha256Of = (bytes) => createHash("sha256").update(bytes).digest("hex");

/**
 * Writes a vendored archive: manifest.json (the manifest as JSON, with a final line break), then `files`
 * ([[name, Buffer]]), each as the stock held it. Returns its SHA-256, for the module to pin, and its bytes.
 */
export function vendorArchive(file, manifest, files) {
  const bytes = tarGzBytes([["manifest.json", Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`, "utf8")], ...files]);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, bytes);
  return { sha256: sha256Of(bytes), bytes };
}

const vendored = new Map();

/**
 * A vendored archive's manifest and files ({ manifest, files: Map(name → Buffer) }, manifest.json not among the
 * files). Throws unless the file has the SHA-256 the module pins, so that a new extraction cannot change a book
 * quietly. Each file is read once per process.
 */
export function loadVendored(file, sha256) {
  const key = `${file}#${sha256}`;
  if (!vendored.has(key)) {
    const bytes = readFileSync(file);
    const actual = sha256Of(bytes);
    if (actual !== sha256) throw new Error(`${file}: SHA-256 ${actual}, expected ${sha256}`);
    const files = tarFiles(bytes);
    const manifest = files.get("manifest.json");
    if (!manifest) throw new Error(`${file}: no manifest.json`);
    files.delete("manifest.json");
    vendored.set(key, { manifest: JSON.parse(manifest.toString("utf8")), files });
  }
  return vendored.get(key);
}

// ── Text ─────────────────────────────────────────────────────────────────────

/**
 * Windows-1252's characters for the numeric references 128–159, which the DILA's older records use for the marks
 * a Windows editor typed (&#146; for ’, &#133; for …, &#156; for œ), as browsers read them. Undefined ones throw.
 */
const CP1252 = {
  128: "\u20AC", 130: "\u201A", 131: "\u0192", 132: "\u201E", 133: "\u2026", 134: "\u2020", 135: "\u2021", 136: "\u02C6",
  137: "\u2030", 138: "\u0160", 139: "\u2039", 140: "\u0152", 142: "\u017D", 145: "\u2018", 146: "\u2019", 147: "\u201C",
  148: "\u201D", 149: "\u2022", 150: "\u2013", 151: "\u2014", 152: "\u02DC", 153: "\u2122", 154: "\u0161", 155: "\u203A",
  156: "\u0153", 158: "\u017E", 159: "\u0178",
};

const XML_ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

/**
 * Decodes the five XML entities and numeric references, the references 128–159 as Windows-1252 (CP1252). A named
 * entity XML does not define throws, as does a reference to a character XML forbids.
 */
export function decodeXml(text) {
  return String(text).replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (whole, name) => {
    if (name[0] !== "#") {
      if (!Object.hasOwn(XML_ENTITIES, name)) throw new Error(`DILA: an unknown entity ${whole}`);
      return XML_ENTITIES[name];
    }
    const code = name[1] === "x" || name[1] === "X" ? parseInt(name.slice(2), 16) : Number(name.slice(1));
    if (code >= 128 && code <= 159) {
      if (!CP1252[code]) throw new Error(`DILA: a reference to an undefined Windows-1252 character ${whole}`);
      return CP1252[code];
    }
    if (code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) throw new Error(`DILA: a reference to no character ${whole}`);
    return String.fromCodePoint(code);
  });
}

/** Marks that print nothing and carry nothing in these texts: a soft hyphen, zero-width spaces and joiners, direction marks, BOM. */
const INVISIBLE = /[\u00AD\u200B-\u200F\u2060\uFEFF]/g;
/**
 * Characters no text of the corpus may hold: control characters (C0 but tab and line breaks, C1), the replacement
 * character a broken conversion leaves, noncharacters and private-use characters. A record holding one has lost
 * a character, which the module puts back with an erratum, checked on the official text.
 */
const FORBIDDEN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\uFFFD\uFDD0-\uFDEF\uFFFE\uFFFF\uE000-\uF8FF]/u;
/** Spaces: the ordinary ones, which collapse into one, and the no-break ones French typography sets before a mark. */
const SPACE_RUN = /[\t\n\r\f\v \u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]+/g;

/**
 * One line's text: invisible marks out; each run of spaces one space, or the no-break space it holds (U+202F if
 * any, else U+00A0), since the source sets them before ; : ! ? and inside « », where French spacing reads them
 * (scripts/lib/french-spacing.mjs); no space at either end. Throws, naming `where`, on a character no text may hold (FORBIDDEN).
 */
export function cleanText(text, where = "DILA") {
  const bad = FORBIDDEN.exec(text);
  if (bad) {
    const at = bad.index;
    throw new Error(`${where}: the character U+${bad[0].codePointAt(0).toString(16).toUpperCase().padStart(4, "0")} in "${text.slice(Math.max(0, at - 30), at + 30)}"`);
  }
  return text
    .replace(INVISIBLE, "")
    .replace(SPACE_RUN, (run) => (run.includes("\u202F") ? "\u202F" : run.includes("\u00A0") ? "\u00A0" : " "))
    .replace(/^[ \u00A0\u202F]+|[ \u00A0\u202F]+$/g, "");
}

const SUPERSCRIPT = { 0: "\u2070", 1: "\u00B9", 2: "\u00B2", 3: "\u00B3", 4: "\u2074", 5: "\u2075", 6: "\u2076", 7: "\u2077", 8: "\u2078", 9: "\u2079" };
const SUBSCRIPT = { 0: "\u2080", 1: "\u2081", 2: "\u2082", 3: "\u2083", 4: "\u2084", 5: "\u2085", 6: "\u2086", 7: "\u2087", 8: "\u2088", 9: "\u2089" };

/**
 * The text a <sup> or <sub> holds, as the page shows it in plain text: figures as superscript or subscript
 * figures (m², CO₂), anything else as it is (1<sup>er</sup> is "1er", as the official texts set it in plain text).
 */
export const raised = (text, tag) => (/^\d+$/.test(text) ? [...text].map((d) => (tag === "sup" ? SUPERSCRIPT : SUBSCRIPT)[d]).join("") : text);

/** Tags that end a line: a paragraph, a line break, a block. */
const BLOCK_TAGS = new Set(["br", "p", "div", "blockquote", "center", "li", "ul", "ol", "dl", "dt", "dd", "h1", "h2", "h3", "h4", "h5", "h6", "hr"]);
/** Tags whose words run on in the line: formatting and links. */
const INLINE_TAGS = new Set(["a", "b", "strong", "i", "em", "u", "font", "span", "small", "big", "s", "strike", "tt", "abbr", "acronym", "cite", "code", "ins", "del", "nobr", "img"]);
const TABLE_TAGS = new Set(["table", "thead", "tbody", "tfoot", "tr", "td", "th", "caption", "colgroup", "col"]);

/** Tokens of the HTML a CONTENU holds: comments, tags (strictly formed) and text; a lone "<" throws. */
const TOKEN = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b((?:\s[^<>]*?)?)\s*(\/?)>|[^<]+|</g;

/**
 * The lines of a CONTENU element's HTML, as the official text sets them: each paragraph, each line a <br/> ends
 * and each block its own line (an alinéa of an article, a line of a decision), each line as cleanText leaves it,
 * empty lines left out. Formatting and links keep their words; <sup> and <sub> keep theirs (raised); <pre> keeps
 * its line breaks. A table goes to `table(rows, where)`, `rows` its rows as arrays of cell texts, which returns the
 * lines to put in its place; without one a table throws, so that a module decides how to set each one. An unknown
 * tag, a stray "<" or a forbidden character throws, naming `where`.
 */
export function contentLines(html, { where = "DILA", table } = {}) {
  const lines = [];
  let line = "";
  let pre = 0;
  const raisedStack = [];
  let rows = null;
  let row = null;
  let cell = null;
  // Old records leave </td> out (HTML allows it), so a cell also ends at the next cell, row or the table's end.
  const closeCell = () => {
    if (cell === null) return;
    if (!row) rows.push((row = []));
    row.push(cleanText(cell, where));
    cell = null;
  };
  const push = (text) => {
    if (raisedStack.length) raisedStack.at(-1).text += text;
    else if (cell !== null) cell += text;
    else if (rows) {
      if (text.trim()) throw new Error(`${where}: text in a table outside its cells: "${text.trim().slice(0, 40)}"`);
    } else line += text;
  };
  const breakLine = () => {
    if (cell !== null) cell += " ";
    else {
      const text = cleanText(line, where);
      if (text) lines.push(text);
      line = "";
    }
  };
  for (const [whole, closing, rawName, , selfClosing] of String(html).matchAll(TOKEN)) {
    if (whole.startsWith("<!--")) continue;
    if (whole === "<") throw new Error(`${where}: a stray "<" in the text`);
    if (rawName === undefined) {
      const text = decodeXml(whole);
      if (!pre) push(text);
      else {
        // Inside <pre>, each line break of the source is one of the text.
        text.split("\n").forEach((piece, k) => {
          if (k > 0) breakLine();
          push(piece);
        });
      }
      continue;
    }
    const name = rawName.toLowerCase();
    if (name === "sup" || name === "sub") {
      if (!closing && !selfClosing) raisedStack.push({ tag: name, text: "" });
      else if (closing) {
        const top = raisedStack.pop();
        if (!top || top.tag !== name) throw new Error(`${where}: a </${name}> that closes nothing`);
        push(raised(top.text.trim(), name));
      }
    } else if (name === "pre") {
      breakLine();
      pre += closing ? -1 : selfClosing ? 0 : 1;
    } else if (TABLE_TAGS.has(name)) {
      if (name === "table" && !closing) {
        if (rows) throw new Error(`${where}: a table inside a table`);
        breakLine();
        rows = [];
      } else if (name === "table" && closing) {
        if (!rows) throw new Error(`${where}: a </table> that closes nothing`);
        closeCell();
        if (!table) throw new Error(`${where}: a table of ${rows.length} rows (give the reader a table option)`);
        for (const text of table(rows, where)) {
          const clean = cleanText(text, where);
          if (clean) lines.push(clean);
        }
        rows = null;
        row = null;
      } else if (!rows) throw new Error(`${where}: <${closing}${name}> outside a table`);
      else if (name === "tr" && !closing) {
        closeCell();
        rows.push((row = []));
      } else if ((name === "td" || name === "th") && !closing) {
        closeCell();
        cell = "";
        if (selfClosing) closeCell();
      } else if ((name === "td" || name === "th") && closing) closeCell();
    } else if (BLOCK_TAGS.has(name)) breakLine();
    else if (!INLINE_TAGS.has(name)) throw new Error(`${where}: an unknown tag <${closing}${name}>`);
  }
  if (rows || raisedStack.length) throw new Error(`${where}: a table or a <sup> left open`);
  breakLine();
  return lines;
}

// ── Dates and credits ────────────────────────────────────────────────────────

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/** A date YYYY-MM-DD (or YYYYMMDD) as French writes it: "15 janvier 1975", "1er mars 2024". */
export function frenchDate(date) {
  const m = /^(\d{4})-?(\d{2})-?(\d{2})$/.exec(date);
  if (!m || Number(m[2]) < 1 || Number(m[2]) > 12) throw new Error(`frenchDate: bad date ${date}`);
  const day = Number(m[3]);
  return `${day === 1 ? "1er" : day} ${MONTHS[Number(m[2]) - 1]} ${Number(m[1])}`;
}

/**
 * The credit the Licence Ouverte 2.0 asks for, in French (the work's interface language): the producer, the base,
 * the file's name and date, and as its link the file's download URL. `base` is the folder of OPENDATA ("LEGI",
 * "CONSTIT", "CASS"), `file` the stock's name, whose date it carries. It does not open with "Source", which the
 * interface already sets before a credit (see "Credits" in the French conventions of scripts/works/README.md).
 */
export function dilaCredit(base, file) {
  const m = /_(\d{8})-\d{6}\.tar\.gz$/.exec(file);
  if (!/^[A-Z]+$/.test(base) || !m) throw new Error(`dilaCredit: bad base or file name: ${base}, ${file}`);
  return {
    text: `DILA, base ${base}, fichier ${file} du ${frenchDate(m[1])} (Licence Ouverte 2.0)`,
    url: `${DILA_OPENDATA}/${base}/${file}`,
  };
}

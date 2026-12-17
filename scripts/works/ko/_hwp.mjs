// HWP 5.0 text for the Korean work modules (a helper, not a work: the name starts with "_").
//
// - readCfb(bytes): the streams of a Compound File Binary (OLE2) container, by path ("BodyText/Section0")
// - hwpInfo(bytes): the FileHeader's version and flags
// - hwpParagraphs(bytes): every paragraph's text, in document order, with how deep it sits in controls
// - hwpBodyText(bytes): the body's own paragraphs (no table cells, headers, footers or text boxes), one per line
//
// No dependencies: the container is parsed here and node:zlib inflates the raw-deflate sections. Only
// what plain text needs is read (HWP 5.0 spec, 한글과컴퓨터 2018 rev. 1.3): no styles, shapes or
// pictures. Encrypted and distribution documents (text in ViewText, encrypted) are refused.

import { inflateRawSync } from "node:zlib";

const CFB_SIGNATURE = Buffer.from("d0cf11e0a1b11ae1", "hex");
// Sector ids at or above MAX_SECTOR end a chain or mark a FAT/DIFAT sector (FREESECT, ENDOFCHAIN …).
const MAX_SECTOR = 0xfffffffa;
const NO_STREAM = 0xffffffff;

/**
 * The streams of a CFB container (MS-CFB, versions 3 and 4), as a Map from path to bytes, e.g.
 * "FileHeader", "BodyText/Section0", "\u0005HwpSummaryInformation". Storages only contribute their
 * names to the paths. Throws on a file that is not CFB or whose chains run outside the file or loop.
 */
export function readCfb(bytes) {
  const data = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (data.length < 512 || !data.subarray(0, 8).equals(CFB_SIGNATURE)) throw new Error("not a CFB (OLE2) file");
  const sectorSize = 1 << data.readUInt16LE(0x1e);
  const miniSectorSize = 1 << data.readUInt16LE(0x20);
  const fatSectors = data.readUInt32LE(0x2c);
  const directoryStart = data.readUInt32LE(0x30);
  const miniCutoff = data.readUInt32LE(0x38);
  const miniFatStart = data.readUInt32LE(0x3c);
  const miniFatSectors = data.readUInt32LE(0x40);
  let difatSector = data.readUInt32LE(0x44);
  const difatSectors = data.readUInt32LE(0x48);
  const sectorCount = Math.floor(data.length / sectorSize) - 1;
  // Sector n starts after the header, which fills the whole first sector (512 or 4096 bytes).
  const sector = (n) => {
    if (n >= sectorCount) throw new Error(`CFB sector ${n} is outside the file`);
    return data.subarray((n + 1) * sectorSize, (n + 2) * sectorSize);
  };
  const words = (buffer) => Array.from({ length: buffer.length / 4 }, (_, i) => buffer.readUInt32LE(i * 4));

  // The FAT's sectors are listed by the DIFAT: 109 entries in the header, then a chain of DIFAT sectors.
  const difat = words(data.subarray(0x4c, 0x200));
  for (let i = 0; i < difatSectors && difatSector < MAX_SECTOR; i++) {
    const entries = words(sector(difatSector));
    difat.push(...entries.slice(0, -1));
    difatSector = entries.at(-1);
  }
  const fat = difat.slice(0, fatSectors).flatMap((n) => words(sector(n)));
  const chain = (start, table, limit) => {
    const ids = [];
    for (let n = start; n < MAX_SECTOR; n = table[n]) {
      if (n >= table.length || ids.length > limit) throw new Error("CFB chain is broken or loops");
      ids.push(n);
    }
    return ids;
  };
  const readChain = (start) => Buffer.concat(chain(start, fat, sectorCount).map(sector));

  const directory = readChain(directoryStart);
  const entries = Array.from({ length: directory.length / 128 }, (_, i) => {
    const e = directory.subarray(i * 128, (i + 1) * 128);
    const nameBytes = Math.max(0, e.readUInt16LE(64) - 2);
    return {
      name: e.subarray(0, nameBytes).toString("utf16le"),
      type: e[66], // 1 storage, 2 stream, 5 root
      left: e.readUInt32LE(68),
      right: e.readUInt32LE(72),
      child: e.readUInt32LE(76),
      start: e.readUInt32LE(116),
      // Version 3 files may leave garbage in the high half of the size.
      size: sectorSize === 512 ? e.readUInt32LE(120) : Number(e.readBigUInt64LE(120)),
    };
  });
  const root = entries[0];
  const miniStream = root.start < MAX_SECTOR ? readChain(root.start) : Buffer.alloc(0);
  const miniFat = miniFatSectors ? words(readChain(miniFatStart)) : [];
  const miniSectorCount = Math.floor(miniStream.length / miniSectorSize);
  const readStream = (entry) => {
    if (entry.size >= miniCutoff) return readChain(entry.start).subarray(0, entry.size);
    const ids = chain(entry.start, miniFat, miniSectorCount);
    return Buffer.concat(ids.map((n) => miniStream.subarray(n * miniSectorSize, (n + 1) * miniSectorSize))).subarray(0, entry.size);
  };

  // Each storage keeps its children in a red-black tree of siblings; walk it in order.
  const streams = new Map();
  const seen = new Set();
  const walk = (index, prefix) => {
    if (index === NO_STREAM) return;
    if (index >= entries.length || seen.has(index)) throw new Error("CFB directory is broken or loops");
    seen.add(index);
    const entry = entries[index];
    walk(entry.left, prefix);
    if (entry.type === 2) streams.set(prefix + entry.name, readStream(entry));
    else if (entry.type === 1) walk(entry.child, `${prefix}${entry.name}/`);
    walk(entry.right, prefix);
  };
  walk(root.child, "");
  return streams;
}

/**
 * The FileHeader of an HWP 5.0 document: `version` ("5.0.3.2"), and the property flags `compressed`
 * (sections are raw deflate), `encrypted` and `distribution` (text kept encrypted in ViewText).
 */
export const hwpInfo = (bytes) => fileHeader(readCfb(bytes));

function fileHeader(streams) {
  const header = streams.get("FileHeader");
  if (!header || header.subarray(0, 17).toString("latin1") !== "HWP Document File") throw new Error("not an HWP 5.0 document");
  const version = header.readUInt32LE(32);
  const flags = header.readUInt32LE(36);
  return {
    version: [version >>> 24, (version >>> 16) & 0xff, (version >>> 8) & 0xff, version & 0xff].join("."),
    compressed: Boolean(flags & 1),
    encrypted: Boolean(flags & 2),
    distribution: Boolean(flags & 4),
  };
}

const HWPTAG_PARA_HEADER = 0x10 + 50;
const HWPTAG_PARA_TEXT = 0x10 + 51;
// Control codes below 32 in PARA_TEXT: most fill eight code units (the code, six of parameters or a
// pointer to a control, the code again); 0, 10, 13 and 24–31 fill one.
const LONG_CONTROLS = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]);
// What the one-unit controls and the tab stand for in plain text: 10 a line break, 24 a hyphen, 30 a
// non-breaking space (묶음 빈칸), 31 a fixed-width space (고정폭 빈칸). 13 ends the paragraph.
const CONTROL_TEXT = { 9: "\t", 10: "\n", 24: "-", 30: " ", 31: " " };

/** The text of one PARA_TEXT record (UTF-16LE with inline control codes). */
export function paraText(record) {
  let text = "";
  for (let i = 0; i + 1 < record.length; ) {
    const unit = record.readUInt16LE(i);
    if (unit >= 32) {
      text += String.fromCharCode(unit);
      i += 2;
      continue;
    }
    text += CONTROL_TEXT[unit] ?? "";
    i += LONG_CONTROLS.has(unit) ? 16 : 2;
  }
  return text;
}

/**
 * The paragraphs of one BodyText section's records (inflated), as { section, depth, text }. Each
 * record is a 32-bit header (tag: 10 bits, level: 10 bits, size: 12 bits, 0xFFF meaning a 32-bit size
 * follows) and its data. A paragraph is a PARA_HEADER, its PARA_TEXT one level deeper, then any
 * controls; a control's own paragraphs sit two levels deeper than the paragraph holding it.
 */
export function sectionParagraphs(records, section = 0) {
  const paragraphs = [];
  let bodyLevel = null;
  for (let i = 0; i + 4 <= records.length; ) {
    const head = records.readUInt32LE(i);
    i += 4;
    const tag = head & 0x3ff;
    const level = (head >>> 10) & 0x3ff;
    let size = head >>> 20;
    if (size === 0xfff) {
      size = records.readUInt32LE(i);
      i += 4;
    }
    if (i + size > records.length) throw new Error(`BodyText/Section${section}: record runs past the end of the section`);
    if (tag === HWPTAG_PARA_HEADER) {
      bodyLevel ??= level;
      paragraphs.push({ section, depth: (level - bodyLevel) / 2, text: "" });
    } else if (tag === HWPTAG_PARA_TEXT && paragraphs.length) {
      paragraphs.at(-1).text = paraText(records.subarray(i, i + size));
    }
    i += size;
  }
  return paragraphs;
}

/**
 * Every paragraph of an HWP 5.0 document in order, as { section, depth, text }: `depth` is 0 for a
 * paragraph of the body and grows by one for each control it sits in (a table cell, a header or
 * footer, a text box, a footnote). A paragraph nested in a control comes right after the paragraph
 * that holds the control. Empty paragraphs are kept, with text "".
 */
export function hwpParagraphs(bytes) {
  const streams = readCfb(bytes);
  const info = fileHeader(streams);
  if (info.encrypted || info.distribution) throw new Error("HWP document is encrypted or a distribution document");
  const sections = [...streams.keys()]
    .map((path) => /^BodyText\/Section(\d+)$/.exec(path))
    .filter(Boolean)
    .sort((a, b) => Number(a[1]) - Number(b[1]));
  if (sections.length === 0) throw new Error("HWP document has no BodyText sections");
  return sections.flatMap(([path, n]) => {
    const raw = streams.get(path);
    return sectionParagraphs(info.compressed ? inflateRawSync(raw) : raw, Number(n));
  });
}

/** The body's own paragraphs (depth 0), one per line: the text a reader sees outside tables and page furniture. */
export const hwpBodyText = (bytes) =>
  hwpParagraphs(bytes)
    .filter((p) => p.depth === 0)
    .map((p) => p.text)
    .join("\n");

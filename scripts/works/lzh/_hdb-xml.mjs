// 한국사데이터베이스 원문 XML (국사편찬위원회, NIKH) for the classical-Chinese work modules (a helper, not a
// work: the name starts with "_").
//
// NIKH publishes the punctuated 원문 of its sources on data.go.kr under 공공누리 제1유형, each as a ZIP of
// XML files in its history.dtd: <item>/<level1> (a 卷) holds <level2>, <level3> … units, each with a
// <front> (its <mainTitle>, in Hanja or Korean) and a <text><content> of <paragraph>s. Inside a
// paragraph, <index> marks names, <annotation type="원주"> is the author's own interlinear note,
// <annotation type="교감주"> and type="DB주석" are NIKH's collation and editorial notes (in Korean),
// <newChar href="KC…"/> stands for a glyph Unicode lacks, and <reference> links NIKH's other databases.
//
// - loadVolumes(file, sha256) → Map(volume number → root element): a vendored ZIP, checked and parsed once
// - readZip(bytes) → Map(basename → Buffer): the stored and deflated entries of a ZIP, no dependency
// - parseXml(text) → { name, attrs, children }: elements and strings, for these well-formed files
// - childLevels / mainTitle / textParagraphs: walk a volume's levels and their paragraphs
// - paragraphText(paragraph, { newChars }) → the text: notes, links and markup out, 원주 in （…）,
//   NIKH's ASCII punctuation in its full-width forms, the pretty-printer's whitespace removed
// - levelParagraphs(level, { newChars, errata }) → [{ id, text }]: a level's paragraphs, errata applied
//   and nested “…” set as ‘…’ (nestQuotes)
// - groupWithNotes(groupProse, splitSentences, paragraphs, options) → [{ text, opens?, closes? }]:
//   groupProse that keeps each short 원주 whole and with its sentence, an introduction ("論曰。") with
//   what it introduces, and breaks a sentence too long for one passage at its clauses; a quotation or
//   long note cut by a passage boundary is closed and reopened there (the added marks in opens/closes)
// - regularVerseSpans(text): the verses in regular five- or seven-character lines, to keep whole
// - hasLongNote(text): whether a note in it is too long to stay whole
// - isClassicalChinese(text), HAN: the characters a passage may hold

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { inflateRawSync } from "node:zlib";
import { applyErrata } from "../ko/_ko-text.mjs";

const loaded = new Map();

/**
 * The XML volumes of a NIKH ZIP (e.g. scripts/sources/samguk-sagi/…zip), by the number in their file
 * name (sg_001.xml → 1), each parsed to its root element. Throws unless the file has the pinned
 * SHA-256, so a replaced download is noticed. Each file is read once per process (all the books of a
 * work share it).
 */
export function loadVolumes(file, sha256) {
  const key = `${file}#${sha256}`;
  if (!loaded.has(key)) {
    const bytes = readFileSync(file);
    const actual = createHash("sha256").update(bytes).digest("hex");
    if (actual !== sha256) throw new Error(`${file}: SHA-256 ${actual}, expected ${sha256}`);
    const volumes = new Map();
    for (const [name, data] of readZip(bytes)) {
      const m = /_(\d+)\.xml$/.exec(name);
      if (m) volumes.set(Number(m[1]), parseXml(data.toString("utf8")));
    }
    loaded.set(key, volumes);
  }
  return loaded.get(key);
}

/**
 * The entries of a ZIP file, by the last segment of their name (data.go.kr's archives name their
 * folder in CP949, which Node cannot decode; the XML file names themselves are ASCII). Reads the
 * central directory, so data descriptors and odd local headers do not matter. Throws on a method
 * other than stored (0) or deflated (8) and on a size mismatch.
 */
export function readZip(bytes) {
  const buffer = Buffer.from(bytes);
  let end = -1;
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 22 - 0xffff); i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      end = i;
      break;
    }
  }
  if (end < 0) throw new Error("readZip: no end of central directory (not a ZIP file)");
  const count = buffer.readUInt16LE(end + 10);
  let at = buffer.readUInt32LE(end + 16);
  const entries = new Map();
  for (let n = 0; n < count; n++) {
    if (buffer.readUInt32LE(at) !== 0x02014b50) throw new Error(`readZip: bad central directory entry ${n}`);
    const method = buffer.readUInt16LE(at + 10);
    const compressed = buffer.readUInt32LE(at + 20);
    const size = buffer.readUInt32LE(at + 24);
    const nameLength = buffer.readUInt16LE(at + 28);
    const extraLength = buffer.readUInt16LE(at + 30);
    const commentLength = buffer.readUInt16LE(at + 32);
    const local = buffer.readUInt32LE(at + 42);
    const name = buffer.subarray(at + 46, at + 46 + nameLength).toString("latin1");
    at += 46 + nameLength + extraLength + commentLength;
    if (name.endsWith("/")) continue;
    if (buffer.readUInt32LE(local) !== 0x04034b50) throw new Error(`readZip: bad local header for ${name}`);
    const start = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28);
    const raw = buffer.subarray(start, start + compressed);
    let data;
    if (method === 0) data = Buffer.from(raw);
    else if (method === 8) data = inflateRawSync(raw);
    else throw new Error(`readZip: ${name} uses compression method ${method}`);
    if (data.length !== size) throw new Error(`readZip: ${name} inflated to ${data.length} bytes, expected ${size}`);
    entries.set(name.split(/[\\/]/).at(-1), data);
  }
  return entries;
}

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const decodeEntities = (text) =>
  text.replace(/&(#x[0-9a-fA-F]+|#\d+|[A-Za-z]+);/g, (whole, name) => {
    if (name[0] === "#") return String.fromCodePoint(name[1] === "x" ? parseInt(name.slice(2), 16) : Number(name.slice(1)));
    if (!(name in ENTITIES)) throw new Error(`parseXml: unknown entity ${whole}`);
    return ENTITIES[name];
  });

/**
 * A small XML parser for NIKH's files: elements, attributes, text and the five predefined entities
 * (and numeric references). The declaration, DOCTYPE, comments and processing instructions are
 * skipped; CDATA is kept as text. Returns the root element as { name, attrs, children }, where
 * children are elements and strings. Throws on a mismatched or unclosed tag.
 */
export function parseXml(text) {
  const root = { name: "#document", attrs: {}, children: [] };
  const stack = [root];
  const tag = /<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|<![^>]*>|<\?[\s\S]*?\?>|<\/([^\s>]+)\s*>|<([^\s/>]+)((?:\s+[^\s=/>]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/g;
  let at = 0;
  for (let m = tag.exec(text); m; m = tag.exec(text)) {
    if (m.index > at) stack.at(-1).children.push(decodeEntities(text.slice(at, m.index)));
    at = tag.lastIndex;
    if (m[1] !== undefined) stack.at(-1).children.push(m[1]);
    else if (m[2]) {
      const open = stack.pop();
      if (open.name !== m[2]) throw new Error(`parseXml: </${m[2]}> closes <${open.name}>`);
    } else if (m[3]) {
      const attrs = {};
      for (const [, name, quoted] of (m[4] ?? "").matchAll(/([^\s=/>]+)\s*=\s*("[^"]*"|'[^']*')/g)) attrs[name] = decodeEntities(quoted.slice(1, -1));
      const element = { name: m[3], attrs, children: [] };
      stack.at(-1).children.push(element);
      if (!m[5]) stack.push(element);
    }
  }
  if (/\S/.test(text.slice(at))) stack.at(-1).children.push(decodeEntities(text.slice(at)));
  if (stack.length !== 1) throw new Error(`parseXml: <${stack.at(-1).name}> is never closed`);
  const elements = root.children.filter((c) => typeof c !== "string");
  if (elements.length !== 1) throw new Error(`parseXml: expected one root element, found ${elements.length}`);
  return elements[0];
}

/** Child elements, optionally only those named `name`. */
export const elements = (element, name) => element.children.filter((c) => typeof c !== "string" && (name === undefined || c.name === name));
/** The first descendant element named `name` (depth first), or undefined. */
export function find(element, name) {
  for (const child of elements(element)) {
    if (child.name === name) return child;
    const found = find(child, name);
    if (found) return found;
  }
  return undefined;
}
/** All the text inside an element, markup removed (no note handling: for titles). */
export const allText = (element) => element.children.map((c) => (typeof c === "string" ? c : allText(c))).join("");

/** The <levelN> children of a level (or of an <item>), in order. */
export const childLevels = (level) => elements(level).filter((c) => /^level\d$/.test(c.name));
/** A level's <front><biblioData><title><mainTitle>, whitespace collapsed ("" when it has none). */
export function mainTitle(level) {
  const front = elements(level, "front")[0];
  const title = front && find(front, "mainTitle");
  return title ? allText(title).replace(/\s+/g, " ").trim() : "";
}
/** A level's own paragraphs (<text><content><paragraph>), not those of its sub-levels. */
export const textParagraphs = (level) => elements(level, "text").flatMap((text) => elements(text, "content")).flatMap((content) => elements(content, "paragraph"));

/** Han characters (with Ext. A, compatibility ideographs and the supplementary planes), as a RegExp class body. */
export const HAN = "\\u3400-\\u4DBF\\u4E00-\\u9FFF\\uF900-\\uFAFF\\u{20000}-\\u{3134F}";
/** NIKH's ASCII punctuation → the full-width forms classical Chinese is set in (no space follows them). */
const FULL_WIDTH = { ",": "，", ".": "。", ":": "：", ";": "；", "?": "？", "!": "！" };
/** Elements whose text is the work's: names, numbers, emphasis. */
const UNWRAP = new Set(["index", "emph", "number", "sup", "sub", "noteContent"]);
/** Elements that are NIKH's, not the work's: links to its other databases, images. */
const DROP = new Set(["reference", "link", "illustration", "image"]);
/** Notes NIKH added: 교감주 (collation: which edition reads what) and DB주석 (an editor's remark). */
const EDITORIAL_NOTES = new Set(["교감주", "DB주석"]);

/** The marks a 원주 is set in, as the interlinear notes of classical Chinese editions are. */
const NOTE_OPEN = "（";
const NOTE_CLOSE = "）";

/**
 * A paragraph's text. Kept: the work's text and its 원주 (the author's interlinear notes) in （…）.
 * Left out: 교감주 and DB주석, <reference> links and images. <newChar href="KC…"/> becomes
 * `newChars[href]` (a missing entry throws, so a new glyph is never lost silently). Whitespace is
 * the pretty-printer's (XML indentation between names), so all of it goes, and NIKH's ASCII marks
 * become full-width (", " → "，", ". " → "。", ": " → "：", "; " → "；", "? " → "？", "! " → "！").
 * Anything else NIKH might add (a table, an unknown note type) throws.
 */
export function paragraphText(paragraph, { newChars = {} } = {}) {
  const walk = (element) =>
    element.children
      .map((child) => {
        if (typeof child === "string") return child;
        if (UNWRAP.has(child.name)) return walk(child);
        if (DROP.has(child.name)) return "";
        if (child.name === "br") return " ";
        if (child.name === "newChar") {
          const glyph = newChars[child.attrs.href];
          if (glyph === undefined) throw new Error(`paragraphText: no character for <newChar href="${child.attrs.href}"/> (add it to the work's NEW_CHARS)`);
          return glyph;
        }
        if (child.name === "annotation") {
          const type = child.attrs.type;
          if (EDITORIAL_NOTES.has(type)) return "";
          if (type === "원주") return `${NOTE_OPEN}${walk(child)}${NOTE_CLOSE}`;
          throw new Error(`paragraphText: unknown annotation type "${type}"`);
        }
        throw new Error(`paragraphText: unexpected <${child.name}> in a paragraph`);
      })
      .join("");
  return walk(paragraph)
    .replace(/[,.:;?!]/g, (mark) => FULL_WIDTH[mark])
    .replace(/\s+/g, "")
    .replace(/（）/g, "");
}

/**
 * NIKH quotes inside a quotation with “…” as often as with ‘…’, which leaves a passage cut inside the
 * inner one with two levels to close. In a paragraph whose “ and ” pair up, a “…” inside another
 * becomes ‘…’, NIKH's other (and usual) inner marks; any other paragraph is returned unchanged.
 */
export function nestQuotes(text) {
  let depth = 0;
  for (const ch of text) {
    depth += ch === "“" ? 1 : ch === "”" ? -1 : 0;
    if (depth < 0) return text;
  }
  if (depth !== 0) return text;
  const inner = [];
  return [...text]
    .map((ch) => {
      if (ch === "“") {
        const nested = inner.length > 0;
        inner.push(nested);
        return nested ? "‘" : "“";
      }
      if (ch === "”") return inner.pop() ? "’" : "”";
      return ch;
    })
    .join("");
}

/**
 * The texts of every paragraph in a level and its sub-levels, in order, as [{ id, text }] where `id`
 * is the level the paragraph belongs to (an article). Empty paragraphs (a <reference> link alone)
 * are left out. `errata[id]` lists exact [from, to] fixes for that article, applied with applyErrata
 * across its paragraphs (each must match once); the ids used are added to `used`. Nested “…” then
 * become ‘…’ (nestQuotes).
 */
export function levelParagraphs(level, { newChars, errata = {}, used, label = "errata" } = {}) {
  const out = [];
  const walk = (current) => {
    const id = current.attrs.id;
    let texts = textParagraphs(current).map((p) => paragraphText(p, { newChars }));
    if (errata[id]) {
      texts = applyErrata(texts.join("\n"), errata[id], `${label} ${id}`).split("\n");
      used?.add(id);
    }
    for (const text of texts) if (text) out.push({ id, text: nestQuotes(text) });
    for (const child of childLevels(current)) walk(child);
  };
  walk(level);
  return out;
}

/** True when `text` holds only classical Chinese: Han, punctuation, quotation marks, notes and lacuna marks. */
export const isClassicalChinese = (text) => new RegExp(`^[${HAN}，。：；？！·…“”‘’（）▣□■〓]+$`, "u").test(text);

// While a paragraph is grouped, a short 원주's own sentence ends are hidden behind private-use
// stand-ins, so the splitter never cuts inside it: the note stays whole, in the sentence it belongs to.
// A long note (over MOVABLE_NOTE characters, the size of a passage; a few hold whole stories, such as
// the 沸流 account of 백제's founding) keeps its sentence ends, so it is grouped like running text and
// may run over passages; only its last end is hidden, so its closing ） stays with its last sentence.
const standIn = (n) => String.fromCharCode(0xe000 + n);
const HIDDEN = { "。": standIn(0), "！": standIn(1), "？": standIn(2) };
const SHOWN = Object.fromEntries(Object.entries(HIDDEN).map(([mark, hidden]) => [hidden, mark]));
const HIDDEN_ENDS = `${standIn(0)}-${standIn(2)}`;
// A short note that follows a sentence's end (and its closing quotation marks) belongs to that
// sentence: while grouping, the end moves after the note, so "…六部。（…）" is grouped as
// "…六部<AFTER_END><hidden 。>…）。" and "…也。”（…）" as "…也<AFTER_END><hidden 。>”…）。", and both are
// put back afterwards. A long note stays where it is and opens the next sentence.
const AFTER_END = standIn(3);
const MOVABLE_NOTE = 60;
const hideEnds = (text) => text.replace(/[。！？]/g, (mark) => HIDDEN[mark]);
/** A long note's last sentence end, and the one before it when the last sentence is a few characters ("誤也。"). */
const hideLastEnds = (inner) => {
  const ends = [...inner.matchAll(/[。！？]/g)].map((m) => m.index);
  const last = ends.at(-1);
  if (last === undefined || /[^”’」』]/.test(inner.slice(last + 1))) return inner;
  const hide = [last];
  if (ends.length > 1 && last - ends.at(-2) <= 8) hide.push(ends.at(-2));
  return inner.replace(/[。！？]/g, (mark, at) => (hide.includes(at) ? HIDDEN[mark] : mark));
};
const NOTE_AFTER_END = new RegExp(`([。！？])([”’」』]*)（([^（）]{0,${MOVABLE_NOTE}})）`);
const MOVED_END = new RegExp(`${AFTER_END}([${HIDDEN_ENDS}])([”’」』]*)([^（）]*)）([。！？])`);
const ANY_STAND_IN = new RegExp(`[${HIDDEN_ENDS}${AFTER_END}]`);

/** Hides the sentence ends inside each short （…） note (a long note's last one) and moves an end that precedes a short note after it. */
export function hideNotes(text) {
  let out = text.replace(/（([^（）]*)）/g, (_, inner) => `（${inner.length <= MOVABLE_NOTE ? hideEnds(inner) : hideLastEnds(inner)}）`);
  // One note at a time, so a second note after the first ("。（…）（…）") moves the end again.
  while (NOTE_AFTER_END.test(out)) out = out.replace(NOTE_AFTER_END, (_, end, closers, inner) => `${AFTER_END}${HIDDEN[end]}${closers}${inner}）${end}`);
  return out;
}

/** Undoes hideNotes. */
export function showNotes(text) {
  let out = text;
  while (MOVED_END.test(out)) out = out.replace(MOVED_END, (_, end, closers, inner) => `${SHOWN[end]}${closers}（${inner}）`);
  return out.replace(new RegExp(`[${HIDDEN_ENDS}]`, "g"), (hidden) => SHOWN[hidden]);
}

/**
 * Where a sentence too long for one passage (hidden form, see hideNotes) may be cut: after a clause
 * mark (，；：、·), but never inside a short note, which stays whole. Returns the sentence in pieces;
 * joined, they are the sentence again.
 */
export function clausePieces(sentence) {
  const pieces = [];
  let start = 0;
  for (let i = 0; i < sentence.length; i++) {
    const ch = sentence[i];
    if (ch === "（" || ch === AFTER_END) {
      const close = sentence.indexOf("）", i);
      if (close >= 0 && close - i <= MOVABLE_NOTE + 2) {
        i = close;
        continue;
      }
    }
    if (/[，；：、·]/.test(ch)) {
      pieces.push(sentence.slice(start, i + 1));
      start = i + 1;
    }
  }
  if (start < sentence.length) pieces.push(sentence.slice(start));
  return pieces;
}

/**
 * The note a passage ends inside, if any: { quotes } counts the quotations open when the note began
 * (“…（…: they close after it and reopen before it), { depth } those open at the end. Null when every
 * note is closed.
 */
function openNote(text) {
  let note = null;
  let quotes = 0;
  for (const ch of text) {
    if (ch === "（") note = { quotes };
    else if (ch === "）") note = null;
    else if (ch === "“" || ch === "‘") quotes++;
    else if (ch === "”" || ch === "’") quotes = Math.max(0, quotes - 1);
  }
  return note && { quotes: note.quotes, depth: quotes };
}

const count = (text, mark) => text.split(mark).length - 1;

/** Hides the sentence ends inside the given [start, end) spans of `text` (string offsets), so the splitter never cuts there. */
export const hideSpans = (text, spans) =>
  text.replace(/[。！？]/g, (mark, at) => (spans.some(([start, end]) => at >= start && at < end) ? HIDDEN[mark] : mark));

/**
 * NIKH ends a sentence after the verb that introduces a speech, a quotation or a verse ("論曰。新羅…",
 * "讃曰。…", "明奏云。“臣僧…”"). That end is hidden, so the introduction stays with what it introduces:
 * after 曰 whenever the paragraph goes on, after 云, 言 or 載 when a quotation follows.
 */
export const hideIntroductions = (text) =>
  text.replace(/曰。(?=.)/g, `曰${HIDDEN["。"]}`).replace(/([云言載])。(?=“)/g, (_, verb) => `${verb}${HIDDEN["。"]}`);

/** True when `text` holds a note too long to stay whole (over MOVABLE_NOTE characters): grouping may cut it. */
export const hasLongNote = (text) => [...text.matchAll(/（([^（）]*)）/g)].some((m) => m[1].length > MOVABLE_NOTE);

// A verse in regular lines (five or seven characters, four in the oldest songs) stays whole, though NIKH
// ends some of its lines with 。. It is found as four or more lines of one length, each ended by a mark,
// right after what introduces it: a speech verb (曰, 云) or a word for a poem (詩, 詞, 歌, 頌, 偈, 謠).
// NIKH sometimes leaves two lines unpunctuated ("日暮千山路行行絶四隣。竹松隂轉邃，…"), so a verse may
// open with clauses of two lines. Four-character lines need the word for a poem, since prose runs in
// fours too (四字句); six or more seven-character lines, each punctuated, need nothing, as prose never
// has them; a verse NIKH sets as a paragraph of its own opens it with its quotation mark. A short speech
// in clauses of five or seven may be taken for a verse too, which only keeps it whole.
const VERSE_INTRO = /(?:[曰云]|[詩詞歌頌偈謠](?:一首)?)[。，：]?[“‘]?$/u;
const POEM_INTRO = /[詩詞歌頌偈謠](?:[^，。！？“”‘’（）]{0,3}[曰云])?(?:一首)?[。，：]?[“‘]?$/u;
const LINE = new RegExp(`^([“‘]*)([${HAN}〓□▣■]+)[”’]*$`, "u");

/**
 * The regular verses of a paragraph as [start, end) spans (for groupWithNotes' `keep`), from what
 * introduces each to the end of its last line (its final mark stays outside, so the verse still ends a
 * sentence). A verse longer than `longest` is left out: it could not fit in one passage anyway.
 */
export function regularVerseSpans(text, { longest = Infinity } = {}) {
  const clauses = [...text.matchAll(/[^，。！？；：]+[，。！？；：]/gu)].map((m) => {
    const line = LINE.exec(m[0].slice(0, -1));
    return { start: m.index, end: m.index + m[0].length, opening: line?.[1].length ?? 0, size: line ? [...line[2]].length : 0 };
  });
  const spans = [];
  for (let i = 0; i < clauses.length; ) {
    const first = clauses[i].size;
    const size = [4, 5, 7].includes(first) ? first : [10, 14].includes(first) ? first / 2 : 0;
    let j = i;
    let lines = 0;
    let pairs = 0;
    // Clauses of two lines only open a verse: after a line on its own, one ends it.
    const fits = (clause) => clause.size === size || (clause.size === size * 2 && pairs === lines / 2);
    while (size && j < clauses.length && fits(clauses[j]) && (j === i || clauses[j].start === clauses[j - 1].end)) {
      if (clauses[j].size === size * 2) pairs++;
      lines += clauses[j].size / size;
      j++;
    }
    if (lines < 4) {
      i = Math.max(j, i + 1);
      continue;
    }
    const before = text.slice(0, clauses[i].start + clauses[i].opening);
    const intro = (size === 4 ? POEM_INTRO : VERSE_INTRO).exec(before);
    if (!intro && !/^[“‘]+$/.test(before) && !(size === 7 && pairs === 0 && lines >= 6)) {
      i++; // the run may start one clause later, after its introduction ("時人作詞曰，“聖帝魂生子，…")
      continue;
    }
    const start = intro ? intro.index : clauses[i].start;
    const end = clauses[j - 1].end - 1;
    if (end - start <= longest) spans.push([start, end]);
    i = j;
  }
  return spans;
}

/** The marks that reopen what each added closing mark closed (a quotation, an inner one, a note). */
const REOPENS = { "”": "“", "’": "‘", "）": "（" };

/**
 * groupProse's passages against the text they were made from: [{ lead, body, tail }], where `lead`
 * and `tail` are the quotation marks groupProse added at a passage's edges (closing and reopening a
 * quotation it cut) and `body` the text between them. Marks it added inside a passage (where it joined
 * a short fragment to the one before) stay in `body`; a passage it left out (onDrop) is skipped.
 * Throws if a passage does not follow the text.
 */
function sourceEdges(source, passages) {
  let at = 0;
  return passages.map((passage) => {
    // A few characters to find the passage by, short of a mark groupProse may have added at its end.
    const find = (from) => source.indexOf(passage.slice(from, from + Math.max(1, Math.min(8, passage.length - from - 1))), at);
    const plain = find(0);
    const reopened = passage.startsWith("“") ? find(1) : -1;
    const lead = reopened === at || (reopened >= 0 && plain !== at && (plain < 0 || reopened < plain)) ? "“" : "";
    at = lead ? reopened : plain;
    if (at < 0) throw new Error(`groupWithNotes: "${passage.slice(0, 40)}" is not in the text`);
    let body = "";
    let added = "";
    for (let i = lead.length; i < passage.length; i++) {
      if (passage[i] === source[at]) {
        body += `${added}${passage[i]}`;
        added = "";
        at++;
      } else if (passage[i] === "“" || passage[i] === "”") added += passage[i];
      else throw new Error(`groupWithNotes: "${passage.slice(i, i + 40)}" does not follow the text`);
    }
    return { lead, body, tail: added };
  });
}

/**
 * groupProse over paragraphs of classical Chinese with （…） notes. Short notes stay whole and with the
 * sentence they annotate: their own sentence ends are hidden while grouping (hideNotes), then
 * restored (showNotes); a long note is grouped like running text. An introduction stays with what
 * it introduces (hideIntroductions), also where NIKH ends a paragraph with it ("其辝曰。" before a
 * verse), and `keep(paragraph)` may name more [start, end) spans to keep whole (a verse). A sentence longer than `longest` (a passage's cap, less room for the quotation
 * marks groupProse may add) would be left out whole, so it is broken into clause pieces
 * (clausePieces) that run on as paragraphs of their own: groupProse fills a passage with them up to
 * its cap and continues in the next. A paragraph's first sentence shorter than `glueBelow`
 * ("眞聖王立。") is kept with the sentence after it, since it could not stand as a passage of its
 * own.
 *
 * Where a passage is cut inside a quotation (“…”, closed and reopened by groupProse), an inner ‘…’ or
 * a long note, each is closed at the passage's end and reopened at the next one's start, innermost
 * first ("…。’”" / "“‘…", "…當矣。）" / "（而本朝…"), so every passage is balanced. A passage such a cut
 * leaves shorter than `shortBelow` (a long note's last few words) joins its neighbour across the
 * cut, without the marks, when the two fit within `longest` + 2. Returns [{ text, opens?, closes? }],
 * where `opens` and `closes` are the marks added at the start and end (absent when none), so that a
 * later join of two passages can drop them. `splitSentences` is the work's (bound to "lzh"); other
 * options go to groupProse, whose quotation marks must be curly (its default). Throws if a stand-in
 * survives or a note is unbalanced.
 */
export function groupWithNotes(groupProse, splitSentences, paragraphs, { longest = Infinity, glueBelow = 0, shortBelow = 0, keep, ...options } = {}) {
  if (options.quoteStyle && options.quoteStyle !== "curly") throw new Error(`groupWithNotes: quoteStyle "${options.quoteStyle}" (only curly quotation marks are tracked)`);
  // A paragraph that ends on 曰 introduces the next one, so the two are grouped as one.
  const joined = paragraphs.reduce((out, text) => (/曰。$/.test(out.at(-1) ?? "") ? [...out.slice(0, -1), `${out.at(-1)}${text}`] : [...out, text]), []);
  const pieces = [];
  for (const paragraph of joined.map((text) => hideNotes(hideIntroductions(keep ? hideSpans(text, keep(text)) : text)))) {
    const sentences = splitSentences(paragraph);
    if (sentences.join("") !== paragraph) throw new Error(`groupWithNotes: sentences do not rebuild "${paragraph.slice(0, 40)}"`);
    let current = "";
    for (const [i, sentence] of sentences.entries()) {
      // A short opening sentence hides its end, so it reaches the next passage boundary with its successor.
      const glued = i === 0 && sentences.length > 1 && sentence.length < glueBelow;
      const text = glued ? sentence.replace(/[。！？](?=[”’」』]*$)/, (mark) => HIDDEN[mark]) : sentence;
      if (text.length <= longest) {
        current += text;
        continue;
      }
      const parts = clausePieces(text);
      current += parts[0];
      for (const part of parts.slice(1)) {
        pieces.push(current);
        current = part;
      }
    }
    if (current) pieces.push(current);
  }
  // The marks a cut adds: groupProse's “ and ”, then an inner ‘…’ open at the cut, closed inside them,
  // then a long note, after the quotations open when it began and before those opened inside it.
  const passages = [];
  let inner = 0;
  let note = null;
  for (const { lead, body, tail } of sourceEdges(pieces.join(""), groupProse(pieces, options))) {
    let opens = `${lead}${"‘".repeat(inner)}`;
    if (note) opens = `${opens.slice(0, note.quotes)}（${opens.slice(note.quotes)}`;
    const text = `${opens}${showNotes(body)}`;
    inner = Math.max(0, count(text, "‘") - count(text, "’"));
    note = openNote(text);
    let closes = `${"’".repeat(inner)}${tail}`;
    if (note) {
      const inside = Math.min(Math.max(note.depth - note.quotes, 0), closes.length);
      closes = `${closes.slice(0, inside)}）${closes.slice(inside)}`;
    }
    passages.push({ text: `${text}${closes}`, opens, closes });
  }
  // A short fragment joins the passage across the cut that left it ("（孝明乃孝照一作昭之訛也。").
  const continues = (a, b) => a.closes !== "" && [...a.closes].reverse().map((mark) => REOPENS[mark]).join("") === b.opens;
  const join = (a, b) => ({ text: `${a.text.slice(0, a.text.length - a.closes.length)}${b.text.slice(b.opens.length)}`, opens: a.opens, closes: b.closes });
  const fits = (a, b) => a.text.length - a.closes.length + b.text.length - b.opens.length <= longest + 2;
  for (let i = 0; i < passages.length; ) {
    const [before, passage, after] = [passages[i - 1], passages[i], passages[i + 1]];
    const short = passage.text.length < shortBelow;
    if (short && before && continues(before, passage) && fits(before, passage)) passages.splice(--i, 2, join(before, passage));
    else if (short && after && continues(passage, after) && fits(passage, after)) passages.splice(i, 2, join(passage, after));
    else i++;
  }
  for (const { text } of passages) {
    if (ANY_STAND_IN.test(text)) throw new Error(`groupWithNotes: a stand-in survived in "${text.slice(0, 60)}"`);
    let depth = 0;
    for (const ch of text) {
      depth += ch === "（" ? 1 : ch === "）" ? -1 : 0;
      if (depth < 0 || depth > 1) break;
    }
    if (depth !== 0) throw new Error(`groupWithNotes: unbalanced note in "${text.slice(0, 60)}"`);
  }
  return passages.map(({ text, opens, closes }) => ({ text, ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) }));
}

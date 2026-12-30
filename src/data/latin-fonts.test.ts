import { readFileSync } from "node:fs";
import { brotliDecompressSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { CATALOG } from "./catalog";
import { LANGUAGE_LABELS, type WorkMeta } from "./types";

/*
 * A work in Latin script sets its text in Allo, then Noto Sans KR's slices, then Chrono Hanja (src/styles/theme.css).
 * Allo has every letter of the modern languages but not those of medieval and early printed texts (ȩ ꝛ ⁊ ȝ, or the small
 * letters printed over a letter), which scripts/fonts/hanja.py takes into Chrono Hanja from Noto Sans. These tests read
 * the cmaps of the font files themselves, as a browser does, so they hold whatever hanja.py wrote beside them.
 */

const ROOT = new URL("../../", import.meta.url);
const HANJA_PY = readFileSync(new URL("scripts/fonts/hanja.py", ROOT), "utf8");

type Range = [number, number];

/** A set or list literal of scripts/fonts/hanja.py, read from it so that the two cannot drift apart. */
function pyConstant(name: string): string {
  const literal = new RegExp(`^${name} = ([[{][^\\]}]*[\\]}])`, "m").exec(HANJA_PY);
  if (!literal) throw new Error(`scripts/fonts/hanja.py has no ${name}`);
  return literal[1];
}

const pyRanges = (name: string): Range[] =>
  [...pyConstant(name).matchAll(/\(0x([0-9a-f]+), 0x([0-9a-f]+)\)/gi)].map(([, lo, hi]) => [parseInt(lo, 16), parseInt(hi, 16)]);
const inRanges = (cp: number, ranges: Range[]) => ranges.some(([lo, hi]) => lo <= cp && cp <= hi);

/** The languages hanja.py takes as written in Latin script. */
const LATIN_LANGUAGES: string[] = [...pyConstant("LATIN_LANGUAGES").matchAll(/"([a-z]+)"/g)].map(([, language]) => language);
/** The catalog's languages in other scripts: Hangul, kana and Han characters. */
const OTHER_SCRIPTS = ["ko", "ja", "zh", "lzh"];
/** The Latin characters hanja.py takes from Noto Sans before its other sources, for a work in Latin script. */
const LATIN_BLOCKS = pyRanges("LATIN_BLOCKS");
/** The combining marks hanja.py takes for such a work; any other is drawn with its base letter. */
const MEDIEVAL_MARKS = pyRanges("MEDIEVAL_MARKS");

/** Format controls, which are drawn as nothing. */
const FORMAT = /\p{Cf}/u;
/**
 * Emoji, which every system draws from its colour emoji font, as no source of Chrono Hanja draws them (a PEP's 😉 and
 * 🔗). Symbols shown as text by default, such as ☞, are not among them: those need a font of the stack.
 */
const EMOJI = /\p{Emoji_Presentation}/u;
/**
 * Letters and digits of the right-to-left scripts, which hanja.py leaves to the system's fonts for them, as their
 * joining needs layout rules its subsets drop (the PEPs quote a Hebrew and an Arabic word, an Arabic-Indic and an N'Ko
 * digit).
 */
const RIGHT_TO_LEFT = /[\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Samaritan}\p{Script=Mandaic}\p{Script=Adlam}]/u;
/**
 * Characters no source of Chrono Hanja has (hanja.json's `missing`), so the system's fonts draw them, by work: the
 * Bengali four, Oriya two and Tamil five of the PEP on look-alike digits, all in its code, which is set in Fira Code.
 */
const NO_SOURCE: Record<string, string> = { "python-peps": "\u09ea\u0b68\u0beb" };

/**
 * The code points a WOFF2 font maps to a glyph: the union of its Unicode cmap subtables. The tables follow one another
 * in the font's Brotli stream in the order of its table directory, each as long as its transformed form where it has
 * one: glyf and loca are transformed unless their transform version is 3, any other table unless it is 0.
 */
function cmapOf(file: URL): Set<number> {
  const font = readFileSync(file);
  if (font.toString("latin1", 0, 4) !== "wOF2" || font.toString("latin1", 4, 8) === "ttcf") throw new Error(`${file.href}: not a WOFF2 font`);
  let at = 48;
  // UIntBase128: seven bits a byte, the high bit set on every byte but the last.
  const base128 = () => {
    let value = 0;
    for (;;) {
      const byte = font[at++];
      value = value * 128 + (byte & 0x7f);
      if (byte < 0x80) return value;
    }
  };
  // The tags the directory names by number, of those this reads (the WOFF2 specification's table of known tags).
  const KNOWN_TAGS: Record<number, string> = { 0: "cmap", 10: "glyf", 11: "loca" };
  let offset = 0;
  let cmap: Range | undefined;
  for (let table = 0; table < font.readUInt16BE(12); table++) {
    const flags = font[at++];
    let tag = KNOWN_TAGS[flags & 0x3f] ?? "";
    if ((flags & 0x3f) === 0x3f) {
      tag = font.toString("latin1", at, at + 4);
      at += 4;
    }
    const version = flags >> 6;
    const length = base128();
    const stored = (tag === "glyf" || tag === "loca" ? version !== 3 : version !== 0) ? base128() : length;
    if (tag === "cmap") cmap = [offset, offset + stored];
    offset += stored;
  }
  if (!cmap) throw new Error(`${file.href}: no cmap`);
  const data = brotliDecompressSync(font.subarray(at, at + font.readUInt32BE(20))).subarray(...cmap);
  const covered = new Set<number>();
  for (let record = 0; record < data.readUInt16BE(2); record++) {
    const platform = data.readUInt16BE(4 + 8 * record);
    const encoding = data.readUInt16BE(6 + 8 * record);
    const sub = data.readUInt32BE(8 + 8 * record);
    // Unicode's subtables: platform 0, and Windows' BMP (3, 1) and full repertoire (3, 10).
    if (!(platform === 0 || (platform === 3 && (encoding === 1 || encoding === 10)))) continue;
    const format = data.readUInt16BE(sub);
    if (format === 4) {
      const segments = data.readUInt16BE(sub + 6) / 2;
      const ends = sub + 14;
      const starts = ends + 2 * segments + 2;
      const deltas = starts + 2 * segments;
      const rangeOffsets = deltas + 2 * segments;
      for (let segment = 0; segment < segments; segment++) {
        const start = data.readUInt16BE(starts + 2 * segment);
        const end = data.readUInt16BE(ends + 2 * segment);
        const delta = data.readUInt16BE(deltas + 2 * segment);
        const rangeOffset = data.readUInt16BE(rangeOffsets + 2 * segment);
        // U+FFFF ends the last segment and maps to no glyph.
        for (let cp = start; cp <= end && cp < 0xffff; cp++) {
          const index = rangeOffset ? data.readUInt16BE(rangeOffsets + 2 * segment + rangeOffset + 2 * (cp - start)) : cp;
          const glyph = rangeOffset && !index ? 0 : (index + delta) & 0xffff;
          if (glyph) covered.add(cp);
        }
      }
    } else if (format === 12) {
      for (let group = 0; group < data.readUInt32BE(sub + 12); group++) {
        const at = sub + 16 + 12 * group;
        const start = data.readUInt32BE(at);
        const end = data.readUInt32BE(at + 4);
        const glyph = data.readUInt32BE(at + 8);
        for (let cp = start; cp <= end; cp++) if (glyph + cp - start) covered.add(cp);
      }
      // Format 14 holds variation sequences, which map no code point of their own.
    } else if (format !== 14) throw new Error(`${file.href}: a cmap subtable in format ${format}, which this test does not read`);
  }
  return covered;
}

/** An @font-face of a stylesheet: its file (beside the stylesheet) and the code points its unicode-range lists. */
interface Face {
  file: URL;
  ranges: Range[];
}

const facesOf = (css: URL): Face[] =>
  [...readFileSync(css, "utf8").matchAll(/src: url\("?([^")?]+)[^)]*\)[^;]*;\s*unicode-range: ([^;]+);/g)].map(([, file, list]) => ({
    file: new URL(file, css),
    ranges: list.split(",").map((part): Range => {
      const [lo, hi = lo] = part.trim().slice(2).split("-");
      return [parseInt(lo, 16), parseInt(hi, 16)];
    }),
  }));

/** Allo's upright face, which has no unicode-range; its obliques have the same cmap. */
const ALLO = cmapOf(new URL("node_modules/allo-font/fonts/webfonts/AlloVariable.woff2", ROOT));
const STACK = [
  { family: "Noto Sans KR", faces: facesOf(new URL("node_modules/@fontsource-variable/noto-sans-kr/index.css", ROOT)) },
  { family: "Chrono Hanja", faces: facesOf(new URL("src/assets/fonts/hanja.css", ROOT)) },
];
/** What Chrono Hanja's files cover, as hanja.py recorded it beside them. */
const HANJA = JSON.parse(readFileSync(new URL("src/assets/fonts/hanja.json", ROOT), "utf8")) as { characters: Record<string, string> };
/** Chrono Hanja's file from Noto Sans. */
const NOTO_SANS_FILE = "hanja-sans.woff2";

const cmaps = new Map<string, Set<number>>();
const cmapOfFace = (face: Face) => {
  if (!cmaps.has(face.file.href)) cmaps.set(face.file.href, cmapOf(face.file));
  return cmaps.get(face.file.href)!;
};
const fileName = (file: URL) => file.pathname.split("/").at(-1)!;

/**
 * The font that draws a code point in a Latin-script work's text: the first of the stack that has it, as a browser
 * picks it, a face of a stylesheet having it when its unicode-range lists it and its cmap maps it.
 */
function drawnBy(cp: number): { family: string; file: string } | undefined {
  if (ALLO.has(cp)) return { family: "Allo", file: "AlloVariable.woff2" };
  for (const { family, faces } of STACK) {
    const face = faces.find((candidate) => inRanges(cp, candidate.ranges) && cmapOfFace(candidate).has(cp));
    if (face) return { family, file: fileName(face.file) };
  }
  return undefined;
}

function* strings(value: unknown): Generator<string> {
  if (typeof value === "string") yield value;
  else if (Array.isArray(value)) for (const item of value) yield* strings(item);
  else if (value && typeof value === "object") for (const item of Object.values(value)) yield* strings(item);
}

const used = new Map<string, string[]>();
/** The distinct non-ASCII characters of a work: those of its book file (books, sections, passages) and catalog entry. */
function usedBy(work: WorkMeta): string[] {
  if (!used.has(work.id)) {
    const chars = new Set<string>();
    for (const value of [JSON.parse(readFileSync(new URL(`public/${work.file}`, ROOT), "utf8")), work])
      for (const text of strings(value)) for (const ch of text.replace(/[\x00-\x7f]+/g, "")) chars.add(ch);
    used.set(work.id, [...chars]);
  }
  return used.get(work.id)!;
}

const label = (ch: string) => `U+${ch.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}${/\p{M}/u.test(ch) ? "" : ` ${ch}`}`;
const LATIN_WORKS = CATALOG.filter((work) => LATIN_LANGUAGES.includes(work.language));

describe("works in Latin script", () => {
  it("are those of the languages hanja.py takes for Latin script, and every other language of the catalog is in another script", () => {
    expect([...LATIN_LANGUAGES, ...OTHER_SCRIPTS].sort()).toEqual(Object.keys(LANGUAGE_LABELS).sort());
    expect(LATIN_WORKS.length).toBeGreaterThan(0);
  });

  it("are checked against the fonts' cmaps, read as hanja.py reads them (each Chrono Hanja file draws what hanja.json says)", () => {
    expect(ALLO.has("A".codePointAt(0)!) && ALLO.has("é".codePointAt(0)!) && !ALLO.has("ꝛ".codePointAt(0)!)).toBe(true);
    const chronoHanja = STACK.find(({ family }) => family === "Chrono Hanja")!.faces;
    expect(chronoHanja.map(({ file }) => fileName(file)).sort()).toEqual(Object.keys(HANJA.characters).sort());
    for (const face of chronoHanja) {
      const drawn = [...cmapOfFace(face)].filter((cp) => inRanges(cp, face.ranges)).sort((a, b) => a - b);
      expect(String.fromCodePoint(...drawn), fileName(face.file)).toBe(HANJA.characters[fileName(face.file)]);
    }
  });

  it("have a font for every character: Allo, Noto Sans KR's slices or Chrono Hanja (else rerun scripts/fonts/hanja.py)", () => {
    for (const work of LATIN_WORKS) {
      const known = NO_SOURCE[work.id] ?? "";
      const missing = usedBy(work).filter((ch) => {
        const cp = ch.codePointAt(0)!;
        const needsNone = FORMAT.test(ch) || EMOJI.test(ch) || RIGHT_TO_LEFT.test(ch) || (/\p{M}/u.test(ch) && !inRanges(cp, MEDIEVAL_MARKS));
        return !needsNone && !known.includes(ch) && !drawnBy(cp);
      });
      expect(missing.map(label).join(", "), work.id).toBe("");
    }
    // Reading every Latin-script book takes a few seconds, more under the full suite.
  }, 60_000);

  it("take the Latin that Allo and Noto Sans KR's slices lack from Noto Sans, so a medieval word keeps one design", () => {
    // Noto Sans draws every character of these blocks as of Unicode 13; a later one it lacked would come from another
    // source, and would need an exception here.
    for (const work of LATIN_WORKS) {
      const elsewhere = usedBy(work).filter((ch) => {
        const cp = ch.codePointAt(0)!;
        const font = drawnBy(cp);
        return (inRanges(cp, LATIN_BLOCKS) || inRanges(cp, MEDIEVAL_MARKS)) && font?.family === "Chrono Hanja" && font.file !== NOTO_SANS_FILE;
      });
      expect(elsewhere.map(label).join(", "), work.id).toBe("");
    }
  }, 60_000);
});

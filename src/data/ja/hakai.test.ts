// 破戒, 島崎藤村 (scripts/works/ja/hakai.mjs): checks the built book file directly (public/books/hakai.json), so it runs
// before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=hakai --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a part, with nothing between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/hakai.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  parse: (text: string) => { label: string; paragraphs: string[] }[];
  chapterNumber: (numeral: string) => number;
};
type Aozora = { aozoraText: (bytes: Buffer, sha256: string, label?: string) => string };

/** The ZIP the module pins, as the build caches it (the coverage check is skipped without it, e.g. on a fresh clone). */
const ZIP = new URL("../../../.cache/web/aozora/1502_ruby_24534.zip", import.meta.url);
const SHA256 = "9ea1f5f5cf9189e76ae6e16724568d113723239a1737d942e01efb042a7d1a37";
/** Passages as cut, before any review. */
const AS_CUT = 1817;
/** The 23 chapters, in the print's numerals, with the number of their parts （一）, （二） …. */
const CHAPTERS: [string, number][] = [
  ["第壱章", 4], ["第弐章", 6], ["第参章", 6], ["第四章", 6], ["第五章", 4], ["第六章", 4], ["第七章", 6], ["第八章", 4],
  ["第九章", 4], ["第拾章", 4], ["第拾壱章", 4], ["第拾弐章", 5], ["第拾参章", 4], ["第拾四章", 4], ["第拾五章", 5],
  ["第拾六章", 7], ["第拾七章", 8], ["第拾八章", 5], ["第拾九章", 7], ["第弐拾章", 4], ["第弐拾壱章", 7], ["第弐拾弐章", 5],
  ["第弐拾参章", 4],
];
/** The novel's first passage and its last, as cut. */
const FIRST =
  "蓮華寺では下宿を兼ねた。瀬川丑松が急に転宿を思ひ立つて、借りることにした部屋といふのは、其蔵裏つゞきにある二階の角のところ。寺は信州下水内郡飯山町二十何ヶ寺の一つ、真宗に附属する古刹で、丁度其二階の窓に倚凭つて眺めると、銀杏の大木を経てゝ飯山の町の一部分も見える。";
const LAST = "丑松は二度も三度も振向いて見て、ホツと深い大溜息を吐いた時は、思はず熱い涙が頬を伝つて流れ落ちたのである。橇は雪の上を滑り始めた。";
/** The text with its whitespace and quotation marks gone (a cut may add marks; line marks and breaks are layout). */
const bare = (text: string) => text.replace(/[\s\u2063\u2064\uE000-\uE002「」『』]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("破戒 (hakai)", () => {
  it("is one book, 破戒", () => {
    expect(book.id).toBe("hakai");
    expect(book.books).toEqual(["破戒"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/ja/hakai.mjs")).default;
    expect(work).toMatchObject({
      id: "hakai",
      title: "破戒",
      englishTitle: "The Broken Commandment",
      language: "ja",
      author: "島崎藤村",
      category: "novels",
      yearLabel: "1906",
      description:
        "蓮華寺へ下宿を移す瀬川丑松から、父の戒めを破って生徒の前で素性を告白し、飯山を去るまで、被差別部落出身の青年教師の苦悩を描いた長編。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000158/card1502.html" },
    });
    expect(work.books.map((b) => b.title)).toEqual(["破戒"]);
    for (const field of [work.title, work.author, work.description, ...book.books, ...book.sections.map(([, label]) => label)]) {
      expect(field, String(field)).not.toMatch(/[A-Za-z]/);
    }
  });

  it("has the 117 parts of the 23 chapters in order, each cited by its chapter as printed and its number", async () => {
    const { chapterNumber } = await load<Module>("../../../scripts/works/ja/hakai.mjs");
    expect(CHAPTERS.map(([chapter]) => chapterNumber(chapter.slice(1, -1)))).toEqual(Array.from({ length: 23 }, (_, i) => i + 1));
    const labels = CHAPTERS.flatMap(([chapter, parts]) => Array.from({ length: parts }, (_, i) => `${chapter}\u3000${i + 1}`));
    expect(labels).toHaveLength(117);
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(116);
  });

  it("opens at 蓮華寺 and closes as 丑松's sledge leaves 飯山, without the dedication or the closing date", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(all).not.toContain("この書の世に出づるにいたりたるは");
    expect(all).not.toContain("明治三十九年三月");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps the pupils' song on its own lines, and the short sentence a long one follows", () => {
    expect(passageWith("『桃から生れた桃太郎、\n気はやさしくて、力もち――』\nその唱歌を聞くと同時に、思はず涙は丑松の顔を流れた。")).toMatch(/(?:^|\n)『桃から生れた/);
    // groupProse alone would leave it out, too short to stand alone and too long to join the passage before it.
    expect(passageWith("銀之助は事情を知らないのである。昨日校長が生徒一同を講堂に呼集めて、")).toMatch(/(?:^|。)銀之助は事情を知らないのである。/);
  });

  it("keeps no notation of 青空文庫 and no placeholder, in NFC, with the old kana as printed", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("ja"));
      expect(text, text).not.toMatch(/[《》｜［］※〓\uE000-\uF8FF\u2063\u2064\u0000-\u0009\u000B-\u001F]/);
      expect(text, text).not.toMatch(/^[\u3000 ]|[\u3000 ]$|[^\S\n]\n|\n[^\S\n]/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(5);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    // くの字点 as 〳〵 and 〴〵, the historical kana, and 外字 through JIS X 0213.
    for (const kept of ["〳〵", "〴〵", "思ひ立つて", "菀", "擋", "䰗"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, as Japanese ends one, with its quotation marks paired but in a few", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "ja"))).toEqual([]);
    // groupProse closes and reopens the 『』 of a speech it cuts, but not a 「」 quoted inside it: a few such
    // passages stay unpaired, within the corpus tests' 0.5%.
    const unpaired = texts.filter((text) => count(text, /「/g) !== count(text, /」/g) || count(text, /『/g) !== count(text, /』/g));
    expect(unpaired.length / AS_CUT).toBeLessThanOrEqual(0.005);
    for (const text of unpaired) expect(count(text, /『/g), text).toBe(count(text, /』/g));
  });

  it.skipIf(!existsSync(ZIP))("keeps every sentence of the novel, in order", async () => {
    const { aozoraText } = await load<Aozora>("../../../scripts/works/ja/_aozora.mjs");
    const { parse } = await load<Module>("../../../scripts/works/ja/hakai.mjs");
    const source = parse(aozoraText(readFileSync(ZIP), SHA256)).flatMap((section) => section.paragraphs.filter((p) => !p.startsWith("\u001E")));
    expect(bare(all)).toBe(bare(source.join("")));
  });
});

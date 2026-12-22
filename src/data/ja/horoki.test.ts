// 放浪記 (新版), 林芙美子 (scripts/works/ja/horoki.mjs): checks the built book file directly (public/books/horoki.json), so
// it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=horoki --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with nothing between them
// (or the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/horoki.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  parse: (text: string) => { book: string; label: string; paragraphs: string[] }[];
  PARTS: string[];
};
type Aozora = { aozoraText: (bytes: Buffer, sha256: string, label?: string) => string };

/** The ZIP the module pins, as the build caches it (the coverage check is skipped without it, e.g. on a fresh clone). */
const ZIP = new URL("../../../.cache/web/aozora/1813_ruby_28358.zip", import.meta.url);
const SHA256 = "3b9228dde9ab45e886812fea7667d05c2fda5df4acff1db2da9ad9376eca5573";
/** Passages as cut, before any review. */
const AS_CUT = 2617;
/** The chapters of each part: 第一部 opens with 放浪記以前, and the rest are numbered from 1, as the print titles none. */
const PARTS: [string, string[]][] = [
  ["第一部", ["放浪記以前", ...Array.from({ length: 14 }, (_, i) => String(i + 1))]],
  ["第二部", Array.from({ length: 14 }, (_, i) => String(i + 1))],
  ["第三部", Array.from({ length: 12 }, (_, i) => String(i + 1))],
];
/** The first passage and the last, as cut: the song she learnt at school, and the poem on the copper coin. */
const FIRST = "私は北九州の或る小学校で、こんな歌を習った事があった。\n更けゆく秋の夜\u3000旅の空の\n侘しき思いに\u3000一人なやむ\n恋いしや古里\u3000なつかし父母\n私は宿命的に放浪者である。";
const LAST = "\nまるで金貨のようだ\nぴかぴか光る二銭銅貨\n文ちんにしてみたり\n裸のへその上にのせてみたり\n仲良く遊んでくれる二銭銅貨よ。";
/** A diary entry's date, as the print heads each one. */
const DATE = /（[一二三四五六七八九十]+月×日）/g;
/** The text with its whitespace and quotation marks gone (a cut may add marks; line marks and breaks are layout). */
const bare = (text: string) => text.replace(/[\s\u2063\u2064\uE000-\uE002「」『』]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("放浪記 (horoki)", () => {
  it("is three books, the diary's three parts", () => {
    expect(book.id).toBe("horoki");
    expect(book.books).toEqual(["第一部", "第二部", "第三部"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const work = await load<Module>("../../../scripts/works/ja/horoki.mjs");
    expect(work.default).toMatchObject({
      id: "horoki",
      title: "放浪記",
      englishTitle: "Diary of a Vagabond",
      language: "ja",
      author: "林芙美子",
      category: "memoirs-letters",
      yearLabel: "1928–1949",
      description:
        "行商の親と九州の炭坑町を渡り歩いた「放浪記以前」から、女給や女工をしながら東京を転々とし、詩を書きつづけた日々まで、林芙美子が日記の形でつづった自伝的作品。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000291/card1813.html" },
    });
    expect(work.PARTS).toEqual(book.books);
    const { title, author, description } = work.default as Record<string, string>;
    for (const field of [title, author, description, ...book.books, ...book.sections.map(([, label]) => label)]) {
      expect(field, String(field)).not.toMatch(/[A-Za-z]/);
    }
  });

  it("has each part's chapters in order, numbered as the ＊ between them count them", () => {
    expect(book.sections).toEqual(PARTS.flatMap(([, chapters], part) => chapters.map((label) => [part, label])));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // The essay after the page break that closes 第二部 is its fourteenth chapter.
    const essay = book.passages.findIndex(([section]) => book.sections[section][0] === 1 && book.sections[section][1] === "14");
    expect(texts[essay].startsWith("私は生きる事が苦しくなると、故郷というものを考える。")).toBe(true);
  });

  it("opens with the song of her schooldays and closes on the poem of the copper coin", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("sets each entry's date on a line of its own, and keeps the poems' lines and stanzas", () => {
    expect(all.match(DATE)).toHaveLength(192);
    for (const text of texts) {
      for (const match of text.matchAll(DATE)) {
        const [before, after] = [text[match.index - 1], text[match.index + match[0].length]];
        expect([before, after].every((ch) => ch === undefined || ch === "\n"), text.slice(0, 60)).toBe(true);
      }
    }
    expect(passageWith("（十二月×日）\nさいはての駅に下り立ち\n雪あかり\nさびしき町にあゆみ入りにき\n雪が降っている。")).toMatch(/^（十二月×日）/);
    passageWith("私は野原へほうり出された赤いマリ\n力強い風が吹けば\n大空高く\n鷲の如く飛びあがる\n\nおお風よ叩け");
    // The 漢詩 she quotes keeps its lines, without its 返り点.
    passageWith("陽春二三月\u3000\u3000楊柳斉作花");
    for (const text of texts) expect(text, text).not.toMatch(/[^\S\n]\n|\n[^\S\n]|\n{3}/);
  });

  it("keeps no notation of 青空文庫 and no placeholder, in NFC", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("ja"));
      expect(text, text).not.toMatch(/[《》｜［］※〓\uE000-\uF8FF\u2063\u2064\u0000-\u0009\u000B-\u001F]/);
      expect(text, text).not.toMatch(/^[\u3000 ]|[\u3000 ]$/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(5);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    // The one 外字, through JIS X 0213, and no ＊ left between chapters.
    expect(all).toContain("窼");
    expect(all).not.toMatch(/(?:^|\n)＊(?:\n|$)/);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, but a few on a line of a poem longer than a card", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "ja"));
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(0.005);
    for (const text of cut) expect(text, text).toMatch(/\n[^\n]+$/);
    for (const text of texts) expect((text.match(/「/g) ?? []).length, text).toBe((text.match(/」/g) ?? []).length);
  });

  it.skipIf(!existsSync(ZIP))("keeps every sentence of the diary, in order", async () => {
    const { aozoraText } = await load<Aozora>("../../../scripts/works/ja/_aozora.mjs");
    const { parse } = await load<Module>("../../../scripts/works/ja/horoki.mjs");
    const source = parse(aozoraText(readFileSync(ZIP), SHA256)).flatMap((section) => section.paragraphs.filter((p) => !p.startsWith("\u001E")));
    expect(bare(texts.join(""))).toBe(bare(source.join("")));
  });
});

// 赤い蝋燭と人魚, 小川未明 (scripts/works/ja/akai-rosoku-to-ningyo.mjs): checks the built book file directly
// (public/books/akai-rosoku-to-ningyo.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=akai-rosoku-to-ningyo --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a part, with nothing between them; the
// checks hold before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/akai-rosoku-to-ningyo.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The work module, for the metadata the book file does not hold (a variable path: it has no type declarations). */
const MODULE = "../../../scripts/works/ja/akai-rosoku-to-ningyo.mjs";
/** Passages as cut, before any review. */
const AS_CUT = 120;
/** The first passage and the last, as cut. */
const FIRST = "人魚は、南の方の海にばかり棲んでいるのではありません。北の海にも棲んでいたのであります。";
const LAST = "幾年もたたずして、そのふもとの町はほろびて、滅くなってしまいました。";

describe("赤い蝋燭と人魚 (akai-rosoku-to-ningyo)", () => {
  it("is one book, under the title it was first published with, cut as the short tales are", () => {
    expect(book.id).toBe("akai-rosoku-to-ningyo");
    expect(book.books).toEqual(["赤い蝋燭と人魚"]);
    // The reviews may join at most 75% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const { default: work } = await import(/* @vite-ignore */ MODULE);
    expect(work).toMatchObject({
      id: "akai-rosoku-to-ningyo",
      title: "赤い蝋燭と人魚",
      englishTitle: "The Red Candles and the Mermaid",
      language: "ja",
      author: "小川未明",
      category: "fairy-tales-kids",
      yearLabel: "1921",
      description: "北の海の人魚が人間の町に子を産み落としてから、ろうそく屋の老夫婦に育てられた娘が香具師に売られ、やがて町がほろびるまで、人魚の娘と人間の欲を描いた童話。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/001475/card51005.html" },
    });
    expect(work.books.map((b: { title: string }) => b.title)).toEqual(["赤い蝋燭と人魚"]);
    for (const field of [work.title, work.author, work.yearLabel, work.description, ...book.books]) expect(field, field).not.toMatch(/[A-Za-z]/);
  });

  it("cites its passages by the five numbered parts, 一 to 五 in the print", () => {
    expect(book.sections).toEqual(["1", "2", "3", "4", "5"].map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(4);
  });

  it("opens in the northern sea and closes on the ruined town, its ruby readings gone", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(4);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(96);
    // The 底本 gives nearly every kanji a reading; the base is kept, as the print reads without them.
    expect(texts.join("")).toContain("真っ暗な、星もみえない、雨の降る晩に、波の上から、赤いろうそくの灯が、漂って、");
  });

  it("keeps no notation, notes or colophon of 青空文庫", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("ja"));
      expect(text, text).not.toMatch(/[《》｜［］※＃〓\u2060-\u2064\uFDD0-\uFDEF\u0000-\u001F]|^[\u3000 ]|[\u3000 ]$/);
      expect(text.normalize("NFC")).toBe(text);
    }
  });

  it("ends every passage on a sentence, as Japanese ends one, with its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "ja"), `…${text.slice(-20)}`).toBe(true);
      expect(count(text, /「/g), text).toBe(count(text, /」/g));
      expect(text.length).toBeGreaterThanOrEqual(10);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });
});

// ごん狐, 新美南吉 (scripts/works/ja/gongitsune.mjs): checks the built book file directly
// (public/books/gongitsune.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=gongitsune --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a part, with nothing between them; the
// checks hold before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/gongitsune.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The work module, for the metadata the book file does not hold (a variable path: it has no type declarations). */
const MODULE = "../../../scripts/works/ja/gongitsune.mjs";
/** Passages as cut, before any review. */
const AS_CUT = 98;
/** The first passage and the last, as cut. */
const FIRST = "これは、私が小さいときに、村の茂平というおじいさんからきいたお話です。";
const LAST = "青い煙が、まだ筒口から細く出ていました。";

describe("ごん狐 (gongitsune)", () => {
  it("is one book, cut as the short tales are", () => {
    expect(book.id).toBe("gongitsune");
    expect(book.books).toEqual(["ごん狐"]);
    // The reviews may join at most 75% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const { default: work } = await import(/* @vite-ignore */ MODULE);
    expect(work).toMatchObject({
      id: "gongitsune",
      title: "ごん狐",
      englishTitle: "Gon, the Little Fox",
      language: "ja",
      author: "新美南吉",
      category: "fairy-tales-kids",
      yearLabel: "1932",
      description: "兵十のびくからうなぎを盗んだいたずらから、つぐないの栗を届けに来たところを火縄銃で撃たれるまで、ひとりぼっちの子狐ごんの物語。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000121/card628.html" },
    });
    expect(work.books.map((b: { title: string }) => b.title)).toEqual(["ごん狐"]);
    for (const field of [work.title, work.author, work.yearLabel, work.description, ...book.books]) expect(field, field).not.toMatch(/[A-Za-z]/);
  });

  it("cites its passages by the six numbered parts, 一 to 六 in the print", () => {
    expect(book.sections).toEqual(["1", "2", "3", "4", "5", "6"].map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(5);
  });

  it("opens with 茂平's story and closes on the smoke from 兵十's gun", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(4);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(96);
    // The 傍点 the print sets on words of the trade (しだ, はりきり, はん) go, and the words stay.
    const all = texts.join("");
    for (const words of ["しだの一ぱいしげった森", "魚をとる、はりきりという、網", "はんの木の下"]) expect(all).toContain(words);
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

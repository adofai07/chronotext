// 三四郎 (Sanshiro), 夏目漱石: checks the built book file directly (public/books/sanshiro.json), so it runs before the
// work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=sanshiro --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/sanshiro.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/ja/sanshiro.mjs", import.meta.url), "utf8");
const meta = (key: string) => source.match(new RegExp(`^  ${key}: "([^"]*)",$`, "m"))?.[1];
const texts = book.passages.map(([, , text]) => text);
// The reviews may merge neighbouring passages of a chapter, joined with nothing (Japanese runs sentences together,
// with a space only between two pieces of Latin text), up to 325 characters; the checks hold before and after them.
const all = texts.join("");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;

/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST =
  "うとうととして目がさめると女はいつのまにか、隣のじいさんと話を始めている。このじいさんはたしかに前の前の駅から乗ったいなか者である。発車まぎわに頓狂な声を出して駆け込んで来て、いきなり肌をぬいだと思ったら背中にお灸のあとがいっぱいあったので、三四郎の記憶に残っている。";
const LAST = "「どうだ森の女は」「森の女という題が悪い」「じゃ、なんとすればよいんだ」三四郎はなんとも答えなかった。ただ口の中で迷羊、迷羊と繰り返した。";

describe("三四郎 (sanshiro)", () => {
  it("is one book, 三四郎", () => {
    expect(book.id).toBe("sanshiro");
    expect(book.books).toEqual(["三四郎"]);
    // 1,798 as cut; the reviews may join up to 60% of them.
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(1798 * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(1798);
  });

  it("has Japanese metadata, with the English title kept only for search", () => {
    expect(meta("title")).toBe("三四郎");
    expect(meta("englishTitle")).toBe("Sanshiro");
    expect(meta("author")).toBe("夏目漱石");
    expect(meta("yearLabel")).toBe("1908");
    expect(meta("category")).toBe("novels");
    expect(meta("language")).toBe("ja");
    expect(meta("description")).toBe("熊本から上京する汽車の中から、美禰子を描いた絵「森の女」の前で「迷羊」とつぶやくまで、東京の大学に入った青年三四郎の一年。");
    expect(source).toMatch(/^  credit: \{ text: "青空文庫", url: "https:\/\/www\.aozora\.gr\.jp\/cards\/000148\/card794\.html" \},$/m);
    for (const text of [meta("title"), meta("author"), meta("yearLabel"), meta("description"), ...book.books]) expect(text, text).not.toMatch(/[A-Za-z]/);
  });

  it("has the thirteen chapters in order, cited by their numbers", () => {
    expect(book.sections).toEqual(Array.from({ length: 13 }, (_, i) => [0, String(i + 1)]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(12);
  });

  it("opens on the train from 熊本 and closes before 「森の女」 with 迷羊", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("composes 青空文庫's accents and keeps the foreign words the characters use", () => {
    expect(all).toContain("Theatron, Orchêstra, Skênê, Proskênion などという字の講釈");
    expect(all).toContain("クールベエというやつがいる。vérité vraie. なんでも事実でなければ承知しない。");
    for (const word of ["stray sheep", "Pity's akin to love", "Nachbild"]) expect(all, word).toContain(word);
    // The 外字 resolved through JIS X 0213.
    for (const kept of ["魳", "彽"]) expect(all, kept).toContain(kept);
  });

  it("keeps no notation, notes or colophon of 青空文庫", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("ja"));
      expect(text, text).not.toMatch(/[《》｜［］※〓\uE000-\uF8FF\u0000-\u001F]/); // ruby, notes, 外字, placeholders, control characters
      expect(text, text).not.toMatch(/^[\u3000 ]|[\u3000 ]$/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(5);
      expect(text.length).toBeLessThanOrEqual(325);
    }
  });

  it("ends every passage on a sentence, as Japanese ends one, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "ja"))).toEqual([]);
    for (const text of texts) {
      expect(count(text, /「/g), text).toBe(count(text, /」/g));
      expect(count(text, /『/g), text).toBe(count(text, /』/g));
    }
  });
});

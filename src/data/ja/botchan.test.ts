// 坊っちゃん (Botchan), 夏目漱石: checks the built book file directly (public/books/botchan.json), so it runs before the
// work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=botchan --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/botchan.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/ja/botchan.mjs", import.meta.url), "utf8");
const meta = (key: string) => source.match(new RegExp(`^  ${key}: "([^"]*)",$`, "m"))?.[1];
const texts = book.passages.map(([, , text]) => text);
// The reviews may merge neighbouring passages of a chapter, joined with nothing (Japanese runs sentences together),
// up to 325 characters; the checks hold before and after them.
const all = texts.join("");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;

/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "親譲りの無鉄砲で小供の時から損ばかりしている。小学校に居る時分学校の二階から飛び降りて一週間ほど腰を抜かした事がある。なぜそんな無闇をしたと聞く人があるかも知れぬ。別段深い理由でもない。";
const LAST = "お墓のなかで坊っちゃんの来るのを楽しみに待っておりますと云った。だから清の墓は小日向の養源寺にある。";

describe("坊っちゃん (botchan)", () => {
  it("is one book, 坊っちゃん", () => {
    expect(book.id).toBe("botchan");
    expect(book.books).toEqual(["坊っちゃん"]);
    // 810 as cut; the reviews may join up to 60% of them.
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(810 * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(810);
  });

  it("has Japanese metadata, with the English title kept only for search", () => {
    expect(meta("title")).toBe("坊っちゃん");
    expect(meta("englishTitle")).toBe("Botchan");
    expect(meta("author")).toBe("夏目漱石");
    expect(meta("yearLabel")).toBe("1906");
    expect(meta("category")).toBe("novels");
    expect(meta("language")).toBe("ja");
    expect(meta("description")).toBe(
      "親譲りの無鉄砲で損ばかりしてきた子供の頃から、四国の中学校で赤シャツと野だいこを懲らしめて東京の清のもとへ帰るまで、江戸っ子教師の一本気な奮闘記。",
    );
    expect(source).toMatch(/^  credit: \{ text: "青空文庫", url: "https:\/\/www\.aozora\.gr\.jp\/cards\/000148\/card752\.html" \},$/m);
    for (const text of [meta("title"), meta("author"), meta("yearLabel"), meta("description"), ...book.books]) expect(text, text).not.toMatch(/[A-Za-z]/);
  });

  it("has the eleven chapters in order, cited by their numbers", () => {
    expect(book.sections).toEqual(Array.from({ length: 11 }, (_, i) => [0, String(i + 1)]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(10);
  });

  it("opens with the reckless child and closes at 清's grave, without the edition's date", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(all).not.toContain("明治三十九年四月");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps the dialect the emphasis dots marked, and the gap Sōseki marked in his manuscript", () => {
    expect(all).toContain("さんがおありなさるのは当り前ぞなもしと冒頭を置");
    expect(all).toContain("そのうち学校もいやになった。\u3000\u3000ある日の晩大町と云う所を散歩していたら");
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

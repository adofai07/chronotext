// 人間椅子, 江戸川乱歩 (scripts/works/ja/ningen-isu.mjs): checks the built book file directly
// (public/books/ningen-isu.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=ningen-isu --no-catalog
// The boundary and placement reviews may later join neighbouring passages, with nothing between them; the checks hold
// before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TALE_STAGES, endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/ningen-isu.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The work module, for the metadata the book file does not hold (a variable path: it has no type declarations). */
const MODULE = "../../../scripts/works/ja/ningen-isu.mjs";
/** Passages as cut, before any review. */
const AS_CUT = 240;
/** The first passage and the last, as cut. */
const FIRST =
  "佳子は、毎朝、夫の登庁を見送って了うと、それはいつも十時を過ぎるのだが、やっと自分のからだになって、洋館の方の、夫と共用の書斎へ、とじ籠るのが例になっていた。";
const LAST = "では、失礼を顧みず、お願いまで。匆々。";

describe("人間椅子 (ningen-isu)", () => {
  it("is one book, cut as the short tales are", () => {
    expect(book.id).toBe("ningen-isu");
    expect(book.books).toEqual(["人間椅子"]);
    // The reviews may join at most 75% of them (the corpus tests' rule for a short tale).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const { default: work } = await import(/* @vite-ignore */ MODULE);
    expect(work).toMatchObject({
      id: "ningen-isu",
      title: "人間椅子",
      englishTitle: "The Human Chair",
      language: "ja",
      author: "江戸川乱歩",
      category: "novels",
      yearLabel: "1925",
      description: "閨秀作家佳子に届いた、椅子の中にひそんで暮らした椅子職人の告白から、それは創作で表題は「人間椅子」とつけたいと告げる二通目の手紙まで、書簡体の怪奇小説。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/001779/card56648.html" },
    });
    expect(work.books.map((b: { title: string }) => b.title)).toEqual(["人間椅子"]);
    // The full-width Ｋ and Ｙ of the text are the author's initials for a magazine and a city; the metadata has none.
    for (const field of [work.title, work.author, work.yearLabel, work.description, ...book.books]) expect(field, field).not.toMatch(/[A-Za-zＡ-Ｚ]/);
  });

  it("cites its passages by the five stages of the story, as it has no parts", () => {
    expect(book.sections).toEqual(TALE_STAGES.ja.map((stage) => [0, stage]));
    // Each stage is a fifth of the passages as cut, in order; the reviews join passages only within a stage.
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(TALE_STAGES.ja.length - 1);
  });

  it("opens on 佳子's morning and closes with the second letter's request", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(2);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(98);
  });

  it("starts the manuscript on its salutation, on a line of its own, and keeps the corrected reading", () => {
    // As cut, the manuscript, the narration after it and the second letter each start a passage: the print sets
    // them apart with a blank line. (A review may join a passage to the one before.)
    for (const opening of ["奥様、\n奥様の方では、少しも御存じのない男から、", "そして、このふしぎな手紙は、ある熱烈な祈りの言葉を以て結ばれていた。", "突然御手紙を差上げます無躾を、幾重にもお許し下さいまし。"]) {
      expect(texts.filter((text) => text.includes(opening)), opening).toHaveLength(1);
    }
    // The one line break is the salutation's.
    for (const text of texts) expect(text.replace("奥様、\n", ""), text).not.toContain("\n");
    // 青空文庫 corrected 身も知らぬ to 見も知らぬ; its note goes, the corrected word stays.
    expect(all).toContain("見も知らぬ異国");
    expect(all).not.toContain("身も知らぬ");
  });

  it("keeps no notation, notes or colophon of 青空文庫", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("ja"));
      expect(text, text).not.toMatch(/[《》｜［］※＃〓\u2060-\u2064\uFDD0-\uFDEF\u0000-\u0009\u000B-\u001F]|^[\u3000 \n]|[\u3000 \n]$/);
      expect(text.normalize("NFC")).toBe(text);
    }
    // Its one 外字, 骶, resolved through JIS X 0213.
    expect(all).toContain("骶");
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

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["行くのであった。", "奥様、\n奥様の方"], // 冒頭
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});

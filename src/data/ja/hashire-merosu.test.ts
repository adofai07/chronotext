// 走れメロス, 太宰治 (scripts/works/ja/hashire-merosu.mjs): checks the built book file directly
// (public/books/hashire-merosu.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=hashire-merosu --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TALE_STAGES, endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/hashire-merosu.json", import.meta.url), "utf8")) as CompactWork;
// The boundary review may merge neighbouring passages of a stage, joined with nothing, up to 325 characters; the
// checks hold before and after it.
const texts = book.passages.map(([, , text]) => text);
/** The stages of the story that cite its passages, as for the corpus's other short tales (in Japanese). */
const STAGES = TALE_STAGES.ja;

describe("走れメロス (hashire-merosu)", () => {
  it("is one book, cut into a short tale's passages", () => {
    expect(book.id).toBe("hashire-merosu");
    expect(book.books).toEqual(["走れメロス"]);
    // 201 as cut; the reviews may join at most 75% of them (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(201 * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(201);
  });

  it("has Japanese metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/ja/hashire-merosu.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("走れメロス");
    expect(field("author")).toBe("太宰治");
    expect(field("language")).toBe("ja");
    expect(field("category")).toBe("novels");
    expect(field("yearLabel")).toBe("1940");
    expect(field("description")).toMatch(/^「メロスは激怒した。」から、[^A-Za-z]+まで、[^A-Za-z]+。$/);
    // Only the search title stays in English.
    expect(field("englishTitle")).toBe("Run, Melos!");
    expect(meta).toContain('credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000035/card1567.html" }');
  });

  it("cites its passages by the five stages of the story, each a fifth of them", () => {
    expect(book.sections).toEqual(STAGES.map((stage) => [0, stage]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(STAGES.length - 1);
  });

  it("opens on Melos's rage and closes on his blush, without the author's note on his sources", () => {
    expect(texts[0]).toMatch(/^メロスは激怒した。必ず、かの邪智暴虐の王を除かなければならぬと決意した。/);
    expect(texts.at(-1)).toMatch(/「メロス、君は、まっぱだかじゃないか。早くそのマントを着るがいい。この可愛い娘さんは、メロスの裸体を、皆に見られるのが、たまらなく口惜しいのだ。」勇者は、ひどく赤面した。$/);
    expect(texts.join("")).not.toContain("シルレル");
    expect(book.passages[0][1]).toBeLessThanOrEqual(4);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(96);
  });

  it("keeps the speeches whole and leaves out 青空文庫's notation", () => {
    const all = texts.join("");
    for (const speech of ["「市を暴君の手から救うのだ。」", "「私を殴れ。ちから一ぱいに頬を殴れ。私は、途中で一度、悪い夢を見た。", "「メロス、私を殴れ。同じくらい音高く私の頬を殴れ。"]) {
      expect(all).toContain(speech);
    }
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("ja"));
      expect(text).not.toMatch(/[※＃\uE000-\uF8FF\uFDD0-\uFDEF\u0000-\u001F]|^\u3000/);
    }
  });

  it("ends every passage on a sentence, with balanced quotation marks", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "ja"), `…${text.slice(-20)}`).toBe(true);
      expect((text.match(/「/g) ?? []).length, text).toBe((text.match(/」/g) ?? []).length);
      expect(text.length).toBeGreaterThanOrEqual(10);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });
});

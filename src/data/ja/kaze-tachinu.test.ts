// 風立ちぬ, 堀辰雄 (scripts/works/ja/kaze-tachinu.mjs): checks the built book file directly
// (public/books/kaze-tachinu.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=kaze-tachinu --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/kaze-tachinu.json", import.meta.url), "utf8")) as CompactWork;
// The boundary review may merge neighbouring passages of a chapter, joined with nothing, or with the line break a
// cut beside a set-off line took out, up to 325 characters; the checks hold before and after it.
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("");
/** Every line of every passage. */
const lines = texts.flatMap((text) => text.split("\n"));
const labelOf = (passage: CompactWork["passages"][number]) => book.sections[passage[0]][1];

/** The dates that head the entries of the diaries of 冬 and 死のかげの谷, in order. */
const DATES = [
  "一九三五年十月二十日",
  "十月二十三日",
  "十月二十七日",
  "十一月二日",
  "十一月十日",
  "十一月十七日",
  "十一月二十日",
  "十一月二十六日",
  "十一月二十八日",
  "十二月一日",
  "十二月五日",
  "一九三六年十二月一日\u3000Ｋ・・村にて",
  "十二月二日",
  "十二月五日",
  "十二月七日",
  "十二月十日",
  "十二月十二日",
  "十二月十三日、日曜日",
  "十二月十四日",
  "十二月十七日",
  "十二月十八日",
  "十二月二十四日",
  "十二月三十日",
];

describe("風立ちぬ (kaze-tachinu)", () => {
  it("is one book", () => {
    expect(book.id).toBe("kaze-tachinu");
    expect(book.books).toEqual(["風立ちぬ"]);
    // 502 as cut; merging every boundary the review may merge would leave 208.
    expect(book.passages.length).toBeGreaterThan(200);
    expect(book.passages.length).toBeLessThan(540);
  });

  it("has Japanese metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/ja/kaze-tachinu.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("風立ちぬ");
    expect(field("author")).toBe("堀辰雄");
    expect(field("language")).toBe("ja");
    expect(field("category")).toBe("novels");
    expect(field("yearLabel")).toBe("1936–1938");
    expect(field("description")).toMatch(/^[^A-Za-z]+から[^A-Za-z]+まで、[^A-Za-z]+。$/);
    // Only the search title stays in English.
    expect(field("englishTitle")).toBe("The Wind Has Risen");
    expect(meta).toContain('credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/001030/card4803.html" }');
  });

  it("cites the five chapters by their headings, in order", () => {
    expect(book.sections).toEqual(["序曲", "春", "風立ちぬ", "冬", "死のかげの谷"].map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    const firstOf = (section: number) => book.passages.find(([s]) => s === section)![2];
    expect(firstOf(1)).toMatch(/^三月になった。/);
    expect(firstOf(2)).toMatch(/^私達の乗った汽車が、/);
    expect(firstOf(3)).toMatch(/^一九三五年十月二十日\n午後、いつものように病人を残して、/);
    expect(firstOf(4)).toMatch(/^一九三六年十二月一日\u3000Ｋ・・村にて\n殆ど三年半ぶりで見るこの村は、/);
  });

  it("opens in the summer grasses without Valéry's epigraph, and closes on the fallen leaves", () => {
    expect(texts[0]).toMatch(/^それらの夏の日々、一面に薄の生い茂った草原の中で、お前が立ったまま熱心に絵を描いていると、/);
    expect(all).not.toMatch(/Valéry|VALÉRY|Le vent se lève/i);
    expect(texts.at(-1)).toMatch(/又、どうかするとそんな風の余りらしいものが、私の足もとでも二つ三つの落葉を他の落葉の上にさらさらと弱い音を立てながら移している……。$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("heads each diary entry with its date, on a line of its own at the start of a passage", () => {
    const dated = book.passages.filter(([, , text]) => DATES.some((date) => text.startsWith(`${date}\n`)));
    expect(dated.map(([, , text]) => text.split("\n")[0])).toEqual(DATES);
    expect(dated.map(labelOf)).toEqual([...Array(11).fill("冬"), ...Array(12).fill("死のかげの谷")]);
    // No date appears anywhere else.
    expect(lines.filter((line) => /^(?:一九三[56]年)?十[一二]?月[一二三]?十?[一二三四五六七八九]?日/.test(line) && !DATES.includes(line))).toEqual([]);
  });

  it("sets the quoted verse, the label 夜 and the lines of the Requiem on lines of their own", () => {
    // The verse stays with what says it.
    expect(texts.filter((text) => text.includes("\n風立ちぬ、いざ生きめやも。\n") || text.startsWith("風立ちぬ、いざ生きめやも。\n"))).toHaveLength(2);
    expect(all).toContain("口ずさむことを好んでいた、\n風立ちぬ、いざ生きめやも。\nという詩句が、それきりずっと忘れていたのに、");
    expect(all).toContain("夜\n何も知らずにいたのは私だけだったのだ。");
    for (const line of ["私は死者達を持つてゐる、そして彼等を立ち去るが儘にさせてあるが、", "その事物を我々の存在から反映させてゐるきりなのだ。", "帰つて入らつしやるな。さうしてもしお前に我慢できたら、", "屡々遠くのものが私に助力をしてくれるやうに――私の裡で。"]) {
      expect(lines, line).toContain(line);
    }
    for (const text of texts) expect(text).not.toMatch(/^\n|\n$|\n{2}/);
  });

  it("leaves out 青空文庫's notation, the ⁂ lines and the module's marks", () => {
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("ja"));
      expect(text).not.toMatch(/[⁂※＃\uE000-\uF8FF\uFDD0-\uFDEF\u0000-\u0009\u000B-\u001F]|^\u3000/);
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

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["たのお蔭で……」", "それは、私達がは"], // 春
      ["夏が衰え出した。", "九月になると、す"], // 風立ちぬ
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});

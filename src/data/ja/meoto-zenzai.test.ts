// 夫婦善哉, 織田作之助 (scripts/works/ja/meoto-zenzai.mjs): checks the built book file directly
// (public/books/meoto-zenzai.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=meoto-zenzai --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/meoto-zenzai.json", import.meta.url), "utf8")) as CompactWork;
// The boundary review may merge neighbouring passages of a part, joined with nothing, up to 325 characters; the
// checks hold before and after it.
const texts = book.passages.map(([, , text]) => text);
/** How each of the twelve parts the print sets apart with a blank line opens. */
const PART_OPENINGS = [
  "年中借金取が出はいりした。",
  "避難列車の中でろくろく物も言わなかった。",
  "二三日、狭苦しい種吉の家でごろごろしていたが、",
  "その年も暮に近づいた。",
  "あくる日、二人で改めて自由軒へ行き、",
  "二年経つと、貯金が三百円を少し超えた。",
  "三日経つと柳吉は帰って来た。",
  "「この店譲ります」と貼出ししたまま、",
  "柳吉にそろそろ元気がなくなって来たので、",
  "柳吉と一緒に大阪へ帰って、",
  "蝶子は「娘さんを引き取ろうや」とそろそろ柳吉に持ちかけた。",
  "蝶子と柳吉はやがて浄瑠璃に凝り出した。",
];

describe("夫婦善哉 (meoto-zenzai)", () => {
  it("is one book", () => {
    expect(book.id).toBe("meoto-zenzai");
    expect(book.books).toEqual(["夫婦善哉"]);
    // 265 as cut; merging every boundary the review may merge would leave 121.
    expect(book.passages.length).toBeGreaterThan(115);
    expect(book.passages.length).toBeLessThan(290);
  });

  it("has Japanese metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/ja/meoto-zenzai.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("夫婦善哉");
    expect(field("author")).toBe("織田作之助");
    expect(field("language")).toBe("ja");
    expect(field("category")).toBe("novels");
    expect(field("yearLabel")).toBe("1940");
    expect(field("description")).toMatch(/^[^A-Za-z]+から、[^A-Za-z]+まで、[^A-Za-z]+。$/);
    // Only the search title stays in English.
    expect(field("englishTitle")).toBe("Hurray for Marriage");
    expect(meta).toContain('credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000040/card545.html" }');
  });

  it("cites the twelve parts between the blank lines by number, each opening where the print starts it", () => {
    expect(book.sections).toEqual(PART_OPENINGS.map((_, i) => [0, String(i + 1)]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    PART_OPENINGS.forEach((opening, section) => expect(book.passages.find(([s]) => s === section)![2].startsWith(opening), opening).toBe(true));
  });

  it("opens on the debt collectors and closes on the cushion Chōko used every day, without the closing date", () => {
    expect(texts[0]).toMatch(/^年中借金取が出はいりした。節季はむろんまるで毎日のことで、醤油屋、油屋、八百屋、鰯屋、乾物屋、炭屋、米屋、家主その他、いずれも厳しい催促だった。/);
    expect(texts.at(-1)).toMatch(/二ツ井戸天牛書店の二階広間で開かれた素義大会で、柳吉は蝶子の三味線で「太十」を語り、二等賞を貰った。景品の大きな座蒲団は蝶子が毎日使った。$/);
    expect(texts.join("")).not.toContain("昭和十五年八月");
    expect(texts.join("")).toContain("法善寺境内の「めおとぜんざい」へ行った。");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out 青空文庫's notation and the module's blank-line marks", () => {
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

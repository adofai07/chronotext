// 陰翳礼讃, 谷崎潤一郎 (scripts/works/ja/inei-raisan.mjs): checks the built book file directly
// (public/books/inei-raisan.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=inei-raisan --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/inei-raisan.json", import.meta.url), "utf8")) as CompactWork;
// The boundary review may merge neighbouring passages of a part, joined with nothing, up to 325 characters; the
// checks hold before and after it.
const texts = book.passages.map(([, , text]) => text);
/** How each of the sixteen parts the print opens with a ○ begins. */
const PART_OPENINGS = [
  "今日、普請道楽の人が純日本風の家屋を建てて住まおうとすると、",
  "私は、京都や奈良の寺院へ行って、",
  "既に行燈式の電燈が流行り出して来たのは、",
  "そう云うことを考えるのは小説家の空想であって、",
  "紙と云うものは支那人の発明であると聞くが、",
  "京都に「わらんじや」と云う有名な料理屋があって、",
  "私は、吸い物椀を前にして、",
  "私は建築のことについては全く門外漢であるが、",
  "もし日本座敷を一つの墨絵に喩えるなら、",
  "諸君はまたそう云う大きな建物の、",
  "ところで、能に附き纏うそう云う暗さと、",
  "知っての通り文楽の芝居では、",
  "だが、いったいこう云う風に暗がりの中に美を求める傾向が、",
  "われ〳〵の先祖は、",
  "先年、武林無想庵が巴里から帰って来ての話に、",
  "この間何かの雑誌か新聞で英吉利のお婆さんたちが愚痴をこぼしている記事を読んだら、",
];

describe("陰翳礼讃 (inei-raisan)", () => {
  it("is one book", () => {
    expect(book.id).toBe("inei-raisan");
    expect(book.books).toEqual(["陰翳礼讃"]);
    // 251 as cut; merging every boundary the review may merge would leave 122.
    expect(book.passages.length).toBeGreaterThan(115);
    expect(book.passages.length).toBeLessThan(270);
  });

  it("has Japanese metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/ja/inei-raisan.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("陰翳礼讃");
    expect(field("author")).toBe("谷崎潤一郎");
    expect(field("language")).toBe("ja");
    expect(field("category")).toBe("memoirs-letters");
    expect(field("yearLabel")).toBe("1933–1934");
    expect(field("description")).toMatch(/^[^A-Za-z]+から、[^A-Za-z]+まで、[^A-Za-z]+。$/);
    // Only the search title stays in English.
    expect(field("englishTitle")).toBe("In Praise of Shadows");
    expect(meta).toContain('credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/001383/card56642.html" }');
  });

  it("cites the sixteen parts after the ○ lines by number, each opening where the print starts it", () => {
    expect(book.sections).toEqual(PART_OPENINGS.map((_, i) => [0, String(i + 1)]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    PART_OPENINGS.forEach((opening, section) => expect(book.passages.find(([s]) => s === section)![2].startsWith(opening), opening).toBe(true));
  });

  it("opens on fitting a Japanese house with electricity and closes on turning the lights off", () => {
    expect(texts[0]).toMatch(
      /^今日、普請道楽の人が純日本風の家屋を建てて住まおうとすると、電気や瓦斯や水道等の取附け方に苦心を払い、何とかしてそれらの施設が日本座敷と調和するように工夫を凝らす風があるのは、/,
    );
    expect(texts.at(-1)).toMatch(/それも軒並みとは云わない、一軒ぐらいそう云う家があってもよかろう。まあどう云う工合になるか、試しに電燈を消してみることだ。$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("writes the くの字点 as 〳〵 and leaves out 青空文庫's notation and the ○ lines", () => {
    const all = texts.join("");
    expect(all).toContain("われ〳〵");
    expect(all).not.toMatch(/[／＼]/);
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("ja"));
      expect(text).not.toMatch(/[○※＃\uE000-\uF8FF\uFDD0-\uFDEF\u0000-\u001F]|^\u3000/);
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

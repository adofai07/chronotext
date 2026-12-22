// 桜の森の満開の下, 坂口安吾 (scripts/works/ja/sakura-no-mori-no-mankai-no-shita.mjs): checks the built book file
// directly (public/books/sakura-no-mori-no-mankai-no-shita.json), so it runs before the work is in the catalog.
// Rebuild with
//   node scripts/build-books.mjs --only=sakura-no-mori-no-mankai-no-shita --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/sakura-no-mori-no-mankai-no-shita.json", import.meta.url), "utf8")) as CompactWork;
// The boundary review may merge neighbouring passages of a part, joined with nothing, up to 325 characters; the
// checks hold before and after it.
const texts = book.passages.map(([, , text]) => text);

describe("桜の森の満開の下 (sakura-no-mori-no-mankai-no-shita)", () => {
  it("is one book, cut into a short work's passages", () => {
    expect(book.id).toBe("sakura-no-mori-no-mankai-no-shita");
    expect(book.books).toEqual(["桜の森の満開の下"]);
    // 180 as cut; merging every boundary the review may merge would leave 62.
    expect(book.passages.length).toBeGreaterThan(60);
    expect(book.passages.length).toBeLessThan(200);
  });

  it("has Japanese metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/ja/sakura-no-mori-no-mankai-no-shita.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("桜の森の満開の下");
    expect(field("author")).toBe("坂口安吾");
    expect(field("language")).toBe("ja");
    expect(field("category")).toBe("novels");
    expect(field("yearLabel")).toBe("1947");
    expect(field("description")).toMatch(/^[^A-Za-z]+から、[^A-Za-z]+まで、[^A-Za-z]+。$/);
    // Only the search title stays in English.
    expect(field("englishTitle")).toBe("In the Forest, Under Cherries in Full Bloom");
    expect(meta).toContain('credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/001095/card42618.html" }');
  });

  it("cites the four parts between the ★ lines by number, in order", () => {
    expect(book.sections).toEqual(["1", "2", "3", "4"].map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // Each part opens where the print starts it after a ★.
    const firstOf = (section: number) => book.passages.find(([s]) => s === section)![2];
    expect(firstOf(1)).toMatch(/^女は大変なわがまま者でした。/);
    expect(firstOf(2)).toMatch(/^男と女とビッコの女は都に住みはじめました。/);
    expect(firstOf(3)).toMatch(/^目の前に昔の山々の姿が現れました。/);
  });

  it("opens on the blossom-viewing that is a lie and closes on the petals and the cold void", () => {
    expect(texts[0]).toMatch(
      /^桜の花が咲くと人々は酒をぶらさげたり団子をたべて花の下を歩いて絶景だの春ランマンだのと浮かれて陽気になりますが、これは嘘です。/,
    );
    expect(texts.at(-1)).toMatch(
      /すると、彼の手の下には降りつもった花びらばかりで、女の姿は掻き消えてただ幾つかの花びらになっていました。そして、その花びらを掻き分けようとした彼の手も彼の身体も延した時にはもはや消えていました。あとに花びらと、冷めたい虚空がはりつめているばかりでした。$/,
    );
    expect(book.passages[0][1]).toBeLessThanOrEqual(2);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(98);
  });

  it("leaves out 青空文庫's notation, the ★ lines and the colophon", () => {
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("ja"));
      expect(text).not.toMatch(/[★※＃\uE000-\uF8FF\uFDD0-\uFDEF\u0000-\u001F]|^\u3000/);
      expect(text).not.toMatch(/坂口安吾全集|いづこへ/);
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

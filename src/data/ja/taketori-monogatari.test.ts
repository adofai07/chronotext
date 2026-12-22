// 竹取物語 (The Tale of the Bamboo Cutter): checks the built book file directly (public/books/taketori-monogatari.json),
// so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=taketori-monogatari --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/taketori-monogatari.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");

type Module = {
  default: { id: string; title: string; englishTitle: string; language: string; author: string; category: string; yearLabel: string; description: string; credit?: unknown; books: { title: string }[] };
  REVISION: { revid: number; title: string };
  PASSAGE_END: RegExp;
};
const work = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/ja/taketori-monogatari.mjs", import.meta.url).href)) as Module;

const FIRST = "今は昔竹取の翁といふものありけり。野山にまじりて、竹をとりつゝ、萬の事につかひけり。名をば讃岐造麿となむいひける。その竹の中に、本光る竹ひとすぢありけり。";
const LAST =
  "御文・不死の藥の壺ならべて、火をつけてもやすべきよし仰せ給ふ。そのよし承りて、兵士どもあまた具して山へ登りけるよりなん、その山をふしの山とは名づけゝる。その煙いまだ雲の中へたち昇るとぞいひ傳へたる。";

describe("竹取物語 (taketori-monogatari)", () => {
  it("has Japanese metadata, with the English title kept only for search", async () => {
    const { default: meta, REVISION } = await work();
    expect(meta).toMatchObject({
      id: "taketori-monogatari",
      title: "竹取物語",
      englishTitle: "The Tale of the Bamboo Cutter",
      language: "ja",
      author: "作者不詳",
      category: "novels",
      yearLabel: "9–10世紀",
    });
    // Like the Korean works from Wikisource, it carries no credit line.
    expect(meta.credit).toBeUndefined();
    expect(meta.description).toMatch(/^竹取の翁がかぐや姫を竹の中に見つける話から、[^A-Za-z]+。$/);
    for (const field of [meta.title, meta.author, meta.yearLabel]) expect(field).not.toMatch(/[A-Za-z]/);
    expect(meta.books.map((b) => b.title)).toEqual(["竹取物語"]);
    expect(REVISION).toEqual({ revid: 247867, title: "竹取物語 (國民文庫)" });
  });

  it("is one book in nine parts, numbered as Wikisource numbers them", () => {
    expect(book.books).toEqual(["竹取物語"]);
    expect(book.sections).toEqual(Array.from({ length: 9 }, (_, i) => [0, String(i + 1)]));
    for (let i = 1; i < book.passages.length; i++) expect(book.passages[i][0]).toBeGreaterThanOrEqual(book.passages[i - 1][0]);
    // 153 passages as cut: a short work, as the corpus tests count one (SHORT_WORKS).
    expect(book.passages.length).toBeGreaterThan(61);
    expect(book.passages.length).toBeLessThanOrEqual(160);
  });

  it("opens with 今は昔竹取の翁 and closes with the smoke of 富士", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(2);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(98);
  });

  it("keeps no wiki markup, ruby readings or transcriber's notes", () => {
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("ja"));
      expect(text).not.toMatch(/[{}|<>[\]=]|''|[\u0000-\u0009\u000B-\u001F]/);
      expect(text).not.toMatch(/^\n|\n$|\n\n|^[\u3000 ]|[\u3000 ]$|\n[\u3000 ]/);
      expect(text.normalize("NFC")).toBe(text);
    }
    expect(all).not.toMatch(/＊|ママ|竹取物語\u3000了/);
    expect(all).toContain("髪上せさせ裳着す。帳の内よりも出さず");
    expect(all).toContain("かくて翁やう〳〵豐になりゆく。");
    // The quotation inside かぐや姫's speech opens with 『, as it closes.
    expect(all).toContain("いかでか中に劣勝は知らん。『五人の中にゆかしき物見せ給へらんに、「御志勝りたり。」とて仕うまつらん。』と、");
  });

  it("sets each poem on a line of its own, with the words that lead into it and the quotative after it", () => {
    expect(all).toContain("ひろげて見れば、\n海山のみちにこゝろをつくしはてみいしの鉢のなみだながれき\nかぐや姫、");
    expect(all).toContain("との給ひて、かへし、\nわが袂けふかわければわびしさのちくさのかずも忘られぬべし\nとの給ふ。");
    expect(all).toContain("是をきかせ給ひて、\nあふことも涙にうかぶわが身にはしなぬくすりも何にかはせむ\nかの奉る不死の藥の壺に、");
  });

  it("ends every passage on a sentence or on a poem (PASSAGE_END)", async () => {
    const { PASSAGE_END } = await work();
    for (const text of texts) expect(PASSAGE_END.test(text.trim()), `…${text.slice(-30)}`).toBe(true);
    for (const text of texts.filter((t) => !endsComplete(t.trim(), "ja"))) expect(text.split("\n").at(-1)).toMatch(/^[^、。「」『』！？]{20,40}$/);
    // Every quotation is closed in its passage.
    for (const text of texts) {
      expect((text.match(/「/g) ?? []).length, text).toBe((text.match(/」/g) ?? []).length);
      expect((text.match(/『/g) ?? []).length, text).toBe((text.match(/』/g) ?? []).length);
    }
    expect(texts.filter((text) => text.length > 325)).toEqual([]);
    expect(Math.min(...texts.map((text) => text.length))).toBeGreaterThanOrEqual(20);
  });
});

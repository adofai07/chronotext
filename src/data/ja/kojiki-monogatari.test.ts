// 古事記物語 (Tales from the Kojiki), 鈴木三重吉: checks the built book file directly
// (public/books/kojiki-monogatari.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=kojiki-monogatari --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/kojiki-monogatari.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");

type Module = {
  default: { id: string; title: string; englishTitle: string; language: string; author: string; category: string; yearLabel: string; description: string; credit: { text: string; url: string }; books: { title: string }[] };
  ZIP: { url: string; sha256: string };
  CHAPTERS: string[];
};
const work = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/ja/kojiki-monogatari.mjs", import.meta.url).href)) as Module;

const SECTIONS = [
  "女神の死", "天の岩屋", "八俣の大蛇", "むかでの室、へびの室", "きじのお使い", "笠沙のお宮", "満潮の玉、干潮の玉", "八咫烏", "赤い盾、黒い盾",
  "おしの皇子", "白い鳥", "朝鮮征伐", "赤い玉", "宇治の渡し", "難波のお宮", "大鈴小鈴", "しかの群、ししの群", "とんぼのお歌", "うし飼、うま飼",
];
const FIRST =
  "世界ができたそもそものはじめ。まず天と地とができあがりますと、それといっしょにわれわれ日本人のいちばんご先祖の、天御中主神とおっしゃる神さまが、天の上の高天原というところへお生まれになりました。そのつぎには高皇産霊神、神産霊神のお二方がお生まれになりました。";
const LAST =
  "天皇は大和の石上の広高宮へお移りになり、皇后には雄略天皇のお子さまの春日大郎女とおっしゃる方をお立てになりました。天皇のおつぎには、皇子小長谷若雀命が武烈天皇としてお位におつきになりました。そのおあとには、継体、安閑、宣化、欽明、敏達、用明、崇峻、推古の諸天皇がつぎつぎにお位におのぼりになりました。";

describe("古事記物語 (kojiki-monogatari)", () => {
  it("has Japanese metadata, with the English title kept only for search", async () => {
    const { default: meta, ZIP, CHAPTERS } = await work();
    expect(meta).toMatchObject({
      id: "kojiki-monogatari",
      title: "古事記物語",
      englishTitle: "Tales from the Kojiki",
      language: "ja",
      author: "鈴木三重吉",
      category: "fairy-tales-kids",
      yearLabel: "1919–1920",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000107/card1530.html" },
    });
    expect(meta.description).toMatch(/^「女神の死」から「うし飼、うま飼」まで、[^A-Za-z]+。$/);
    for (const field of [meta.title, meta.author, meta.yearLabel]) expect(field).not.toMatch(/[A-Za-z]/);
    expect(meta.books.map((b) => b.title)).toEqual(["古事記物語"]);
    expect(ZIP.url).toBe("https://www.aozora.gr.jp/cards/000107/files/1530_ruby_5501.zip");
    expect(ZIP.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(CHAPTERS).toEqual(SECTIONS);
  });

  it("is one book of nineteen chapters, in order, labelled with their titles", () => {
    expect(book.books).toEqual(["古事記物語"]);
    expect(book.sections).toEqual(SECTIONS.map((label) => [0, label]));
    for (let i = 1; i < book.passages.length; i++) expect(book.passages[i][0]).toBeGreaterThanOrEqual(book.passages[i - 1][0]);
    // 824 passages as cut; the reviews may join up to 60% of them.
    expect(book.passages.length).toBeGreaterThan(330);
    expect(book.passages.length).toBeLessThanOrEqual(830);
  });

  it("opens with the making of the world and closes with the emperors after 武烈天皇", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps no markup, and sets the songs on lines of their own", () => {
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("ja"));
      expect(text).not.toMatch(/[\u0000-\u0009\u000B-\u001F\uFDD0-\uFDEF]/);
      expect(text).not.toMatch(/^\n|\n$|\n\n|^[\u3000 ]|[\u3000 ]$|\n[\u3000 ]/);
      expect(text.normalize("NFC")).toBe(text);
    }
    expect(all).toContain("神は、川の流れをご覧になりながら、\n上の瀬は瀬が早い、\n下の瀬は瀬が弱い。\nとおっしゃって、");
    expect(all).toContain("\n赤玉は、\n緒さえ光れど、\n白玉の、\n君が装し、\n貴くありけり。");
    expect(all).toContain("\nさねさし、\nさがむの小野に、\nもゆる火の、\n火中に立ちて、\n問いしきみはも。");
  });

  it("ends every passage on a sentence, as the Japanese rule has it", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "ja"))).toEqual([]);
    expect(texts.filter((text) => text.length > 325)).toEqual([]);
    expect(Math.min(...texts.map((text) => text.length))).toBeGreaterThanOrEqual(20);
  });

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["へおかえしになりました。", "またあるとき天皇"], // とんぼのお歌
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});

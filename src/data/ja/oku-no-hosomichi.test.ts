// おくのほそ道 (The Narrow Road to the Deep North), 松尾芭蕉: checks the built book file directly
// (public/books/oku-no-hosomichi.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=oku-no-hosomichi --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/oku-no-hosomichi.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");

type Module = {
  default: { id: string; title: string; englishTitle: string; language: string; author: string; category: string; yearLabel: string; description: string; credit: { text: string; url: string }; books: { title: string }[] };
  ZIP: { url: string; sha256: string };
  GAIJI: Record<string, string>;
  PASSAGE_END: RegExp;
};
const work = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/ja/oku-no-hosomichi.mjs", import.meta.url).href)) as Module;

/** The edition's headings of 芭蕉's sections. */
const SECTIONS = [
  "冒頭", "旅立", "草加", "室の八嶋", "佛五左衞門", "日光", "那須", "黒羽", "雲岩寺", "殺生石・遊行柳", "白川の關", "須賀川", "あさか沼",
  "しのぶの里", "佐藤庄司の舊跡", "飯塚", "笠嶋", "武隈", "宮城野", "壺の碑", "末の松山", "鹽釜", "松嶋", "瑞巖寺", "平泉", "尿前の關",
  "尾花澤", "立石寺", "最上川", "羽黒", "酒田", "象㵼", "越後路", "市振", "加賀の國", "金澤", "太田神社", "那谷", "山中", "全昌寺",
  "汐越の松・天龍寺・永平寺", "福井", "敦賀", "大垣",
];
const FIRST = "月日は百代の過客にして、行かふ年も又旅人也。舟の上に生涯をうかべ馬の口とらえて老をむかふる物は、日〻旅にして旅を栖とす。古人も多く旅に死せるあり。";
const LAST = "旅の物うさもいまだやまざるに、長月六日になれば、伊勢の迁宮おがまんと、又舟にのりて、\n蛤のふたみにわかれ行秋ぞ";

describe("おくのほそ道 (oku-no-hosomichi)", () => {
  it("has Japanese metadata, with the English title kept only for search", async () => {
    const { default: meta, ZIP, GAIJI } = await work();
    expect(meta).toMatchObject({
      id: "oku-no-hosomichi",
      title: "おくのほそ道",
      englishTitle: "The Narrow Road to the Deep North",
      language: "ja",
      author: "松尾芭蕉",
      category: "memoirs-letters",
      yearLabel: "1702",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/002240/card61619.html" },
    });
    expect(meta.description).toMatch(/^「月日は百代の過客にして」から大垣での別れまで、[^A-Za-z]+。$/);
    for (const field of [meta.title, meta.author, meta.yearLabel]) expect(field).not.toMatch(/[A-Za-z]/);
    expect(meta.books.map((b) => b.title)).toEqual(["おくのほそ道"]);
    expect(ZIP.sha256).toMatch(/^[0-9a-f]{64}$/);
    // The one 外字 the ZIP gives no code for.
    expect(GAIJI).toEqual({ 垂直二等分線のある白い長方形: "◫" });
  });

  it("is one book of 芭蕉's 44 sections, from 冒頭 to 大垣, without 素龍's 跋", () => {
    expect(book.books).toEqual(["おくのほそ道"]);
    expect(book.sections).toEqual(SECTIONS.map((label) => [0, label]));
    for (let i = 1; i < book.passages.length; i++) expect(book.passages[i][0]).toBeGreaterThanOrEqual(book.passages[i - 1][0]);
    // 125 passages as cut: a short work, as the corpus tests count one (SHORT_WORKS).
    expect(book.passages.length).toBeGreaterThan(50);
    expect(book.passages.length).toBeLessThanOrEqual(130);
    expect(all).not.toContain("からびたるも、艶なるも");
  });

  it("opens with 月日は百代の過客にして and closes with the hokku of 大垣", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(2);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(98);
  });

  it("leaves out the editor's apparatus: footnote numbers, page references, footnotes", () => {
    // A footnote number beside the text would read as a stray numeral: "一月日は百代の過客にして".
    expect(texts[0].startsWith("月日は")).toBe(true);
    expect(all).toContain("同行曾良が曰、");
    expect(all).not.toMatch(/日記[一二三四五六七八九〇]+頁|備忘録|書留|陽暦|曾良本|井筒屋|素龍|李白の春夜宴/);
    expect(all).not.toMatch(/[一二三四五六七八九〇]\u3000/);
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("ja"));
      expect(text).not.toMatch(/[\u0000-\u0009\u000B-\u001F\uFDD0-\uFDEF]/);
      expect(text).not.toMatch(/^\n|\n$|\n\n|^[\u3000 ]|[\u3000 ]$|\n[\u3000 ]/);
      expect(text.normalize("NFC")).toBe(text);
    }
  });

  it("sets the hokku and waka on lines of their own, another poet's name a full-width space after his verse", () => {
    expect(all).toContain("杉風が別墅に移るに、\n草の戸も住替る代ぞひなの家\n面八句を庵の柱に懸置。");
    expect(all).toContain("\n行春や鳥啼魚の目は泪\n是を矢立の初として行道なをすゝまず。");
    expect(all).toContain("\n剃捨て黒髮山に衣更\u3000曾良\n曾良は河合氏にして、");
    expect(all).toContain("\n文月や六日も常の夜には似ず\n荒海や佐渡によこたふ天河\n");
    expect(all).toContain("\n閑さや岩にしみ入蝉の聲\n");
  });

  it("ends every passage on a sentence or on a verse (PASSAGE_END)", async () => {
    const { PASSAGE_END } = await work();
    for (const text of texts) expect(PASSAGE_END.test(text.trim()), `…${text.slice(-30)}`).toBe(true);
    // The passages that end on a verse end on a line of its own with no 、 or 。.
    for (const text of texts.filter((t) => !endsComplete(t.trim(), "ja"))) expect(text.split("\n").at(-1)).toMatch(/^[^、。「」]+$/);
    expect(texts.filter((text) => text.length > 325)).toEqual([]);
    expect(Math.min(...texts.map((text) => text.length))).toBeGreaterThanOrEqual(20);
  });
});

// 源氏物語 (The Tale of Genji), 紫式部 in 与謝野晶子's translation: checks the built book file directly
// (public/books/genji-monogatari.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=genji-monogatari --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/genji-monogatari.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");

type Module = {
  default: { id: string; title: string; englishTitle: string; language: string; author: string; category: string; yearLabel: string; description: string; credit: { text: string; url: string }; books: { title: string }[] };
  CHAPTERS: { card: number; file: string; sha256: string; title: string }[];
  CUT_LIMIT: number;
};
const work = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/ja/genji-monogatari.mjs", import.meta.url).href)) as Module;

/** The chapters as the cards title them; 雲隠れ, which has no text, has no section. */
const SECTIONS = [
  "桐壺", "帚木", "空蝉", "夕顔", "若紫", "末摘花", "紅葉賀", "花宴", "葵", "榊", "花散里", "須磨", "明石", "澪標", "蓬生", "関屋",
  "絵合", "松風", "薄雲", "朝顔", "乙女", "玉鬘", "初音", "胡蝶", "蛍", "常夏", "篝火", "野分", "行幸", "藤袴", "真木柱", "梅が枝",
  "藤のうら葉", "若菜（上）", "若菜（下）", "柏木", "横笛", "鈴虫", "夕霧一", "夕霧二", "御法", "まぼろし", "匂宮", "紅梅", "竹河",
  "橋姫", "椎が本", "総角", "早蕨", "宿り木", "東屋", "浮舟", "蜻蛉", "手習", "夢の浮橋",
];
/** The first and the last passage as cut (a review merge may join a neighbour to either). */
const FIRST =
  "どの天皇様の御代であったか、女御とか更衣とかいわれる後宮がおおぜいいた中に、最上の貴族出身ではないが深い御愛寵を得ている人があった。最初から自分こそはという自信と、親兄弟の勢力に恃む所があって宮中にはいった女御たちからは失敬な女としてねたまれた。";
const LAST = "だれかがひそかに恋人として置いてあるのではあるまいかなどと、あのころ恨めしいあまりに軽蔑してもみた人であったから、その習慣で自身でもよけいなことを思うとまで思われた。";

describe("源氏物語 (genji-monogatari)", () => {
  it("has Japanese metadata, with the English title kept only for search", async () => {
    const meta = (await work()).default;
    expect(meta).toMatchObject({
      id: "genji-monogatari",
      title: "源氏物語",
      englishTitle: "The Tale of Genji",
      language: "ja",
      author: "紫式部（与謝野晶子訳）",
      category: "novels",
      yearLabel: "1008年頃 / 1938–1939",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000052/card5016.html" },
    });
    expect(meta.description).toMatch(/^「桐壺」から「夢の浮橋」まで、[^A-Za-z]+。$/);
    for (const field of [meta.title, meta.author, meta.yearLabel]) expect(field).not.toMatch(/[A-Za-z]/);
    expect(meta.books.map((b) => b.title)).toEqual(["源氏物語"]);
  });

  it("pins the 56 chapter ZIPs of cards 5016–5071, in order", async () => {
    const { CHAPTERS } = await work();
    expect(CHAPTERS.map((c) => c.card)).toEqual(Array.from({ length: 56 }, (_, i) => 5016 + i));
    for (const c of CHAPTERS) {
      expect(c.file.startsWith(`${c.card}_`)).toBe(true);
      expect(c.sha256).toMatch(/^[0-9a-f]{64}$/);
    }
    expect(CHAPTERS.map((c) => c.title).filter((t) => t !== "雲隠れ")).toEqual(SECTIONS);
  });

  it("is one book of 55 chapters, in order, labelled with their titles", () => {
    expect(book.id).toBe("genji-monogatari");
    expect(book.books).toEqual(["源氏物語"]);
    expect(book.sections).toEqual(SECTIONS.map((label) => [0, label]));
    for (let i = 1; i < book.passages.length; i++) expect(book.passages[i][0]).toBeGreaterThanOrEqual(book.passages[i - 1][0]);
    // 8,733 passages as cut; the reviews may join up to 60% of them.
    expect(book.passages.length).toBeGreaterThan(3480);
    expect(book.passages.length).toBeLessThanOrEqual(8800);
  });

  it("opens with 桐壺 and closes with 薫's doubts in 夢の浮橋", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out 晶子's tanka at the head of each chapter and the 訳注", () => {
    expect(all).not.toContain("（晶子）");
    expect(all).not.toContain("訳注");
    // The tanka of 桐壺 and of 雲隠れ, the chapter with no text.
    expect(all).not.toContain("紫のかがやく花と日の光");
    expect(all).not.toContain("かきくらす涙か雲か");
  });

  it("keeps no markup, and sets the poems and letters on lines of their own", () => {
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("ja"));
      expect(text).not.toMatch(/[\u0000-\u0009\u000B-\u001F\uFDD0-\uFDEF]/);
      expect(text).not.toMatch(/^\n|\n$|\n\n|^[\u3000 ]|[\u3000 ]$|\n[\u3000 ]/);
      expect(text.normalize("NFC")).toBe(text);
    }
    expect(all).toContain("非常に悲しそうにお顔を見て、\n「限りとて別るる道の悲しきにいかまほしきは命なりけり\n死がそれほど私に迫って来ておりませんのでしたら」");
    expect(all).toContain("宮城野の露吹き結ぶ風の音に小萩が上を思ひこそやれ\nという御歌もあったが、");
    // The passages with a poem or a letter on lines of its own (676 after the reviews join some of them).
    expect(texts.filter((text) => text.includes("\n")).length).toBeGreaterThan(650);
  });

  it("ends passages on a sentence, as the Japanese rule has it, but for the cuts at a comma, a few poems and lead-ins", async () => {
    const { CUT_LIMIT } = await work();
    const cut = texts.filter((text) => !endsComplete(text.trim(), "ja"));
    // 56 of 8,733 as cut: 38 on the comma where a sentence longer than a card is cut, the poems a passage ends on (each followed by a reply),
    // and lead-ins whose long speech did not fit. A share of the passages as cut, as the corpus tests take it: the
    // reviews' merges make the passages fewer.
    expect(cut.length / 8733).toBeLessThanOrEqual(CUT_LIMIT);
    expect(texts.filter((text) => text.length > 325)).toEqual([]);
    expect(Math.min(...texts.map((text) => text.length))).toBeGreaterThanOrEqual(20);
  });

  it("leaves nothing out: a sentence longer than a card is cut at a comma, and a short one joins the passage before", () => {
    // 宿り木's longest sentence, 577 characters, in two passages that meet at a comma.
    expect(all).toContain("中納言もかわいそうなことであると、この問題における中の君を思っていて、");
    expect(all).toMatch(/宗教的に澄み切った心も不透明なものになり、盲目的になり、\n?あらゆる情熱を集めてあの人を思いながらも/);
    expect(all).toContain("不都合なのは自分であったと返す返す薫は悔やまれた。");
    // Cut inside a speech, which is closed at the cut and reopened after it.
    expect(all).toMatch(/かえって娘を不幸にするようなものではないだろうかとも思いながら、」\n?「私にいたしましてはただ遺言を守りたいばかりに/);
    // The lines that say who has just spoken stay with the speech.
    expect(all).toContain("やっと大臣も価値を認めてきたのだ」源氏は真実らしくこう言っていた。");
    expect(all).toContain("そのまま置こうかとも思います」と申すのであった。");
  });

  it("pairs its 『』 and （） in every passage: a long sentence is cut outside them, and a speech cut inside 『』 closes it", () => {
    const count = (text: string, mark: string) => text.split(mark).length - 1;
    expect(texts.filter((text) => count(text, "『") !== count(text, "』") || count(text, "（") !== count(text, "）"))).toEqual([]);
    // 総角: the gentlewoman's 407 characters are cut at the comma before the others' urging she quotes in 『』.
    expect(all).toMatch(/そしてまたその人たちは姫君がたに、(?:」\n「)?『宮様の御在世中はお相手によって尊貴なお家を傷つけるかと/);
    // 帚木: 左馬頭's tales, which groupProse cuts at a sentence inside the 『』 he quotes in: both marks closed and reopened.
    expect(all).toMatch(/私は別れる決心をする。(?:』」\n「『)?この関係を破壊してよいのなら/);
    expect(all).toMatch(/つれなき人を引きやとめける。(?:』」\n「『)?だめですね』/);
  });
});

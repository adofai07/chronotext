// 平家物語 (The Tale of the Heike) in 尾崎士郎's translation: checks the built book file directly
// (public/books/heike-monogatari.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=heike-monogatari --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/heike-monogatari.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const labels = book.sections.map(([, label]) => label);

type Module = {
  default: { id: string; title: string; englishTitle: string; language: string; author: string; category: string; yearLabel: string; description: string; credit: { text: string; url: string }; books: { title: string }[] };
  VOLUMES: { card: number; file: string; sha256: string; volume: string }[];
};
const work = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/ja/heike-monogatari.mjs", import.meta.url).href)) as Module;

const VOLUMES = ["第一巻", "第二巻", "第三巻", "第四巻", "第五巻", "第六巻", "第七巻", "第八巻", "第九巻", "第十巻", "第十一巻", "第十二巻", "灌頂の巻"];
/** How many episodes each volume has, in order (第一巻's own heading, over its first paragraphs, not counted). */
const EPISODES = [15, 15, 18, 17, 13, 12, 14, 11, 19, 13, 16, 7, 3];
const FIRST = "祇園精舎の鐘の声、諸行無常の響あり。娑羅双樹の花の色、盛者必衰の理をあらわす。おごれる人も久しからず、唯、春の夜の夢のごとし。猛きものもついにはほろびぬ、偏に風の前の塵に同じ。";
const LAST =
  "残された二人の女房は、后の宮の時代から女院の傍を片時も離れず奉公した者だけに、別れは一層辛かったらしい。他によるべのない身の上であったから、そのまま庵に住みついて、仏事を営みながらも、二人とも、しずかに往生を遂げたということであった。";

describe("平家物語 (heike-monogatari)", () => {
  it("has Japanese metadata, with the English title kept only for search", async () => {
    const meta = (await work()).default;
    expect(meta).toMatchObject({
      id: "heike-monogatari",
      title: "平家物語",
      englishTitle: "The Tale of the Heike",
      language: "ja",
      author: "作者不詳（尾崎士郎訳）",
      category: "plays-epics",
      yearLabel: "13世紀 / 1960",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/001529/card60756.html" },
    });
    expect(meta.description).toMatch(/^序詞「祇園精舎」から灌頂の巻「大原御幸」まで、[^A-Za-z]+。$/);
    for (const field of [meta.title, meta.author, meta.yearLabel]) expect(field).not.toMatch(/[A-Za-z]/);
    expect(meta.books.map((b) => b.title)).toEqual(["平家物語"]);
  });

  it("pins the thirteen volumes in volume order, which is not the cards' order", async () => {
    const { VOLUMES: pinned } = await work();
    expect(pinned.map((v) => v.volume)).toEqual(VOLUMES);
    expect(pinned.map((v) => v.card)).toEqual([60756, 60803, 60804, 60805, 60806, 60802, 60798, 60799, 60800, 60801, 60795, 60797, 60796]);
    for (const v of pinned) expect(v.sha256).toMatch(/^[0-9a-f]{64}$/);
  });

  it("is one book: the 序詞, then each episode labelled with its volume and heading", () => {
    expect(book.books).toEqual(["平家物語"]);
    expect(labels[0]).toBe("序詞（祇園精舎）");
    expect(labels[1]).toBe("第一巻");
    expect(labels.slice(2).map((label) => label.split("\u3000")[0])).toEqual(VOLUMES.flatMap((volume, i) => Array(EPISODES[i]).fill(volume)));
    expect(new Set(labels).size).toBe(labels.length);
    for (const label of ["第一巻　殿上の闇討", "第一巻　妓王", "第三巻　飈（つむじ風）", "第七巻　倶利迦羅落し", "第九巻　敦盛の最後", "第十一巻　那須与一", "第十一巻　先帝御入水", "灌頂の巻　大原入（女院御出家）", "灌頂の巻　大原御幸"]) {
      expect(labels).toContain(label);
    }
    for (let i = 1; i < book.passages.length; i++) expect(book.passages[i][0]).toBeGreaterThanOrEqual(book.passages[i - 1][0]);
    // 3,011 passages as cut; the reviews may join up to 60% of them.
    expect(book.passages.length).toBeGreaterThan(1200);
    expect(book.passages.length).toBeLessThanOrEqual(3050);
  });

  it("opens with 祇園精舎 and closes with the women of 大原", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    // The names beside three headings went into their labels.
    for (const name of ["（祇園精舎）", "（つむじ風）", "（女院御出家）"]) expect(texts.some((text) => text.startsWith(name))).toBe(false);
  });

  it("keeps no markup, and sets the poems and a letter's date and sender on lines of their own", () => {
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("ja"));
      expect(text).not.toMatch(/[\u0000-\u0009\u000B-\u001F\uFDD0-\uFDEF]/);
      expect(text).not.toMatch(/^\n|\n$|\n\n|^[\u3000 ]|[\u3000 ]$|\n[\u3000 ]/);
      expect(text.normalize("NFC")).toBe(text);
    }
    expect(all).toContain("もえ出るもかるるも同じ野辺の草\nいずれか秋にあわではつべき\n今は得意絶頂の仏さま、");
    expect(all).toContain("\n流転三界中\n恩愛不能断\n棄恩入無為\n真実報恩者\nと、三度唱え終ると、頭を剃った。");
    expect(all).toContain("「治承四年七月十四日\n前右兵衛督光能承って謹上\n前右兵衛佐殿へ」\n院宣を両三度読み終った頼朝は、");
    // The sender raised to the foot of the date's line keeps a full-width space from it.
    expect(all).toContain("治承四年五月十八日　大衆一同」");
    expect(all).toContain("元暦二年六月五日　源義経」");
    // The names printed small in the poems that play on them.
    expect(all).toContain("よなきすとただもり（忠盛）たてよ末の代に\nきよく（清）さか（盛）うることもこそあれ");
  });

  it("ends passages on a sentence, as the Japanese rule has it, but for a few poems and lead-ins", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "ja"));
    expect(cut.length / book.passages.length).toBeLessThanOrEqual(0.005);
    expect(texts.filter((text) => text.length > 325)).toEqual([]);
    expect(Math.min(...texts.map((text) => text.length))).toBeGreaterThanOrEqual(20);
  });

  it("leaves nothing out: the one sentence too short to stand alone opens the passage after it", () => {
    // In the letter to 比叡山, which goes on in that passage.
    const i = texts.findIndex((text) => text.includes("当寺の危急存亡の秋、破滅のときである。"));
    expect(i).toBeGreaterThan(0);
    expect(texts[i]).toMatch(/当寺の危急存亡の秋、破滅のときである。」?案ずるに、延暦、園城の両寺は/);
  });
});

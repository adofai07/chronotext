// 斜陽, 太宰治 (scripts/works/ja/shayo.mjs): checks the built book file directly (public/books/shayo.json), so it runs
// before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=shayo --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/shayo.json", import.meta.url), "utf8")) as CompactWork;
// The boundary review may merge neighbouring passages of a chapter, joined with nothing, or with the line break or
// empty line a cut beside a set-off line, a block or a jotting took out, up to 325 characters; the checks hold before
// and after it.
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("");
/** The module's cuts and its rule for where a passage ends (for the corpus tests' OWN_ENDINGS). */
const { CUTS, PASSAGE_END } = (await import(/* @vite-ignore */ new URL("../../../scripts/works/ja/shayo.mjs", import.meta.url).href)) as {
  CUTS: string[];
  PASSAGE_END: RegExp;
};
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** How each of the eight chapters opens. */
const CHAPTER_OPENINGS = [
  "朝、食堂でスウプを一さじ、すっと吸ってお母さまが、「あ」と幽かな叫び声をお挙げになった。",
  "蛇の卵の事があってから、十日ほど経ち、",
  "どうしても、もう、とても、生きておられないような心細さ。",
  "お手紙、書こうか、どうしようか、ずいぶん迷っていました。",
  "私は、ことしの夏、或る男のひとに、三つの手紙を差し上げたが、",
  "戦闘、開始。",
  "直治の遺書。\n\n姉さん。",
  "ゆめ。",
];

describe("斜陽 (shayo)", () => {
  it("is one book", () => {
    expect(book.id).toBe("shayo");
    expect(book.books).toEqual(["斜陽"]);
    // 826 as cut; merging every boundary the review may merge would leave 340.
    expect(book.passages.length).toBeGreaterThan(330);
    expect(book.passages.length).toBeLessThan(870);
  });

  it("has Japanese metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/ja/shayo.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("斜陽");
    expect(field("author")).toBe("太宰治");
    expect(field("language")).toBe("ja");
    expect(field("category")).toBe("novels");
    expect(field("yearLabel")).toBe("1947");
    expect(field("description")).toMatch(/^[^A-Za-z]+から、[^A-Za-z]+まで、[^A-Za-z]+。$/);
    // Only the search title stays in English.
    expect(field("englishTitle")).toBe("The Setting Sun");
    expect(meta).toContain('credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000035/card1565.html" }');
  });

  it("cites the eight chapters by number, each opening where the print starts it", () => {
    expect(book.sections).toEqual(CHAPTER_OPENINGS.map((_, i) => [0, String(i + 1)]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    CHAPTER_OPENINGS.forEach((opening, section) => expect(book.passages.find(([s]) => s === section)![2].startsWith(opening), opening).toBe(true));
  });

  it("opens on the mother's spoonful of soup and closes on the date of Kazuko's last letter", () => {
    expect(texts[0]).toMatch(/^朝、食堂でスウプを一さじ、すっと吸ってお母さまが、「あ」と幽かな叫び声をお挙げになった。/);
    expect(texts.at(-1)).toMatch(/これが捨てられ、忘れかけられた女の唯一の幽かないやがらせと思召し、ぜひお聞きいれのほど願います。\nＭ・Ｃ\u3000マイ、コメデアン。\n昭和二十二年二月七日。$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("sets titles, addresses and sign-offs on lines of their own, with what they belong to", () => {
    // The notebook's title, between the clause that leads into it and the one that finishes the sentence.
    passageWith("そのノートブックの表紙には、\n夕顔日誌\nと書きしるされ、その中には、次のような事が一ぱい書き散らされていたのである。");
    // The letters' addresses and sign-offs end their passages, after the letter's last sentence.
    expect(passageWith("御返事を、祈っています。\n上原二郎様（私のチェホフ。マイ、チェホフ。Ｍ・Ｃ）\n私は、このごろ、少しずつ、太って行きます。")).toMatch(/この夏は、ロレンスの小説を、一つだけ読みました。$/);
    expect(passageWith("Ｍ・Ｃ様")).toMatch(/こちらに、いらっしゃいません？\nＭ・Ｃ様$/);
    expect(passageWith("マイ、チャイルド）")).toMatch(/Ｍ・Ｃ（マイ、チェホフのイニシャルではないんです。私は、作家にこいしているのではございません。マイ、チャイルド）$/);
  });

  it("keeps the newspaper poem whole, twice, with the quotative after it the second time", () => {
    const poem = "昨年は、何も無かった。\n一昨年は、何も無かった。\nその前のとしも、何も無かった。";
    expect(texts.filter((text) => text.includes(poem))).toHaveLength(2);
    passageWith(`思えば、戦争なんて、つまらないものだった。\n${poem}`);
    passageWith(`あとはもう、いつかのあの詩のように、\n${poem}\nとでも言いたいくらいで、`);
  });

  it("parts the jottings of Naoji's notebook with an empty line, and keeps the begging letter whole", () => {
    passageWith("学問とは、虚栄の別名である。人間が人間でなくなろうとする努力である。\n\nゲエテにだって誓って言える。");
    passageWith("イマ、イチドダケ、オユルシ下サイ。\n\n年々や\nめしいのままに\n鶴のひな\n育ちゆくらし\nあわれ\u3000太るも\u3000\u3000\u3000\u3000\u3000\u3000（元旦試作）\n\nモルヒネ");
    expect(passageWith("「御返事を。御返事を下さい。")).toMatch(/「御返事を。御返事を下さい。そうして、それが必ず快報であるように。[^」]+僕を恥ずかしい目に逢わせないで。姉さん！」/);
    // The testament's title is set apart from it the same way.
    passageWith("直治の遺書。\n\n姉さん。だめだ。さきに行くよ。");
    // Empty lines are only between jottings, and around the title.
    for (const text of texts.filter((t) => t.includes("\n\n"))) {
      const section = book.sections[book.passages[texts.indexOf(text)][0]][1];
      expect(section === "3" || text.startsWith("直治の遺書。\n\n"), text.slice(0, 30)).toBe(true);
    }
  });

  it("leaves out 青空文庫's notation and the module's marks", () => {
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("ja"));
      expect(text).not.toMatch(/[※＃\uE000-\uF8FF\uFDD0-\uFDEF\u0000-\u0009\u000B-\u001F]|^\u3000/);
      expect(text).not.toMatch(/^\n|\n$|\n{3}/);
    }
    expect(all).toContain("嫜");
  });

  it("ends a passage on a sentence, on a letter's sign-off, or on a clause's comma where a sentence longer than a card is cut", () => {
    expect(CUTS).toHaveLength(6);
    /** Passages ending on the comma of a clause that leads into a line of speech, in a sentence longer than a card. */
    const beforeSpeech: string[] = [];
    book.passages.forEach(([section, , text], i) => {
      expect(PASSAGE_END.test(text.trim()), `…${text.slice(-20)}`).toBe(true);
      if (endsComplete(text.trim(), "ja") || /(?:Ｍ・Ｃ様|マイ、チャイルド）)$/.test(text)) return;
      const next = book.passages[i + 1];
      expect(next[0], `…${text.slice(-30)}`).toBe(section);
      if (next[2].startsWith("「")) beforeSpeech.push(text.slice(-12));
      else expect(CUTS.some((opening) => next[2].startsWith(opening)), `…${text.slice(-30)}`).toBe(true);
    });
    expect(beforeSpeech).toEqual(["しばらく黙って私のお食事の仕方を見ていらして、", "かに気になり、へんに白々しくなって、", "ない姿を考え、いやになり、"].map((end) => end.slice(-12)));
    for (const opening of CUTS) expect(all.split(opening)[0], opening).toMatch(/、$/);
    // A quotative never opens a passage: it stays with the speech it finishes, bracketed or not.
    expect(texts.filter((text) => /^(?:と(?!ころ|にかく|もかく|うとう|ても)|って|など|なんて)/.test(text))).toEqual([]);
    passageWith("さっさと、向うへ行ってお呉れ。と心の中で念じて、");
  });

  it("keeps passages on a card, with balanced quotation marks", () => {
    for (const text of texts) {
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
      ["記のようであった。", "焼け死ぬる思い。"], // 3
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});

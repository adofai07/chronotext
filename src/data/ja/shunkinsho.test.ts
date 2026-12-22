// 春琴抄, 谷崎潤一郎 (scripts/works/ja/shunkinsho.mjs): checks the built book file directly
// (public/books/shunkinsho.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=shunkinsho --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/shunkinsho.json", import.meta.url), "utf8")) as CompactWork;
// The boundary review may merge neighbouring passages of a part, joined with nothing, up to 325 characters; the
// checks hold before and after it.
const texts = book.passages.map(([, , text]) => text);
/** The module's cuts and its rule for where a passage ends (for the corpus tests' OWN_ENDINGS). */
const { CUTS, PASSAGE_END } = (await import(/* @vite-ignore */ new URL("../../../scripts/works/ja/shunkinsho.mjs", import.meta.url).href)) as {
  CUTS: string[];
  PASSAGE_END: RegExp;
};
/** How each of the twenty-seven parts the print opens with a ○ begins. */
const PART_OPENINGS = [
  "春琴、ほんとうの名は鵙屋琴、",
  "近頃私の手に入れたものに「鵙屋春琴伝」という小冊子があり",
  "春琴伝は続けて曰く、",
  "音曲の道に精魂を打ち込んだとはいうものの",
  "春松検校の家は靱にあって",
  "おしゃべりをしないから邪魔にならぬからというのが",
  "春松検校が弟子に稽古をつける部屋は奥の中二階にあった",
  "いずれの楽器も蘊奥を極めることのむずかしさは同一であろうが",
  "春琴伝に曰く「時に春琴は佐助が志を憐み、",
  "昔は遊芸を仕込むにも火の出るような凄じい稽古をつけ",
  "佐助は泣き虫であったものか",
  "鵙屋の夫婦は娘春琴が失明以来だんだん意地悪になるのに",
  "この時春琴が生んだ子はよそへ貰われて行ったのである",
  "伝に曰く「春琴居常潔癖にして",
  "肉体の関係ということにもいろいろある",
  "女で盲目で独身であれば贅沢と云っても限度があり",
  "鶯に次いで愛したものは雲雀であった",
  "彼女はいわゆる内面の悪い方であった",
  "鵙屋の家でも父の安左衛門が生存中は",
  "鴫沢てる女はいう、",
  "一説に春琴に危害を加えた者は",
  "前記天下茶屋の梅見の宴の後約一箇月半を経た三月晦日の",
  "佐助は春琴の死後十余年を経た後に",
  "佐助痛くはなかったかと春琴が云った",
  "禍を転じて福と化した二人のその後の生活の模様を",
  "師匠の仕事を譲り受けて痩腕ながら",
  "春琴は明治十九年六月上旬より病気になったが",
];

describe("春琴抄 (shunkinsho)", () => {
  it("is one book", () => {
    expect(book.id).toBe("shunkinsho");
    expect(book.books).toEqual(["春琴抄"]);
    // 288 as cut; merging every boundary the review may merge would leave 194.
    expect(book.passages.length).toBeGreaterThan(185);
    expect(book.passages.length).toBeLessThan(310);
  });

  it("has Japanese metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/ja/shunkinsho.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("春琴抄");
    expect(field("author")).toBe("谷崎潤一郎");
    expect(field("language")).toBe("ja");
    expect(field("category")).toBe("novels");
    expect(field("yearLabel")).toBe("1933");
    expect(field("description")).toMatch(/^[^A-Za-z]+から、[^A-Za-z]+まで、[^A-Za-z]+。$/);
    // Only the search title stays in English.
    expect(field("englishTitle")).toBe("A Portrait of Shunkin");
    expect(meta).toContain('credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/001383/card56866.html" }');
  });

  it("cites the twenty-seven parts after the ○ lines by number, each opening where the print starts it", () => {
    expect(book.sections).toEqual(PART_OPENINGS.map((_, i) => [0, String(i + 1)]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    PART_OPENINGS.forEach((opening, section) => expect(book.passages.find(([s]) => s === section)![2].startsWith(opening), opening).toBe(true));
  });

  it("opens at 春琴's grave and closes on 峩山和尚's praise, without the closing date", () => {
    expect(texts[0]).toMatch(/^春琴、ほんとうの名は鵙屋琴、大阪道修町の薬種商の生れで歿年は明治十九年十月十四日、墓は市内下寺町の浄土宗の某寺にある。/);
    expect(texts.at(-1)).toMatch(
      /佐助が自ら眼を突いた話を天竜寺の峩山和尚が聞いて、転瞬の間に内外を断じ醜を美に回した禅機を賞し達人の所為に庶幾しと云ったと云うが読者諸賢は首肯せらるるや否や$/,
    );
    expect(texts.join("")).not.toContain("昭和八年六月");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out 青空文庫's notation and the ○ lines, and keeps the 外字 as characters", () => {
    const all = texts.join("");
    for (const kanji of ["鵙屋", "叱咜", "毮"]) expect(all).toContain(kanji);
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("ja"));
      expect(text).not.toMatch(/[○※＃\uE000-\uF8FF\uFDD0-\uFDEF\u0000-\u001F]|^\u3000/);
    }
  });

  it("ends a passage on a mark, or without one only where a part ends or a run longer than a card is cut", () => {
    expect(CUTS).toHaveLength(31);
    book.passages.forEach(([section, , text], i) => {
      expect(PASSAGE_END.test(text.trim()), `…${text.slice(-20)}`).toBe(true);
      if (endsComplete(text.trim(), "ja")) return;
      const next = book.passages[i + 1];
      const partEnds = !next || next[0] !== section;
      expect(partEnds || CUTS.some((opening) => next[2].startsWith(opening)), `…${text.slice(-30)}`).toBe(true);
    });
    // Each cut sits where a sentence ends without a mark: the piece before it ends on a kana, or on the comma
    // Tanizaki puts after one or the 〕 of the note on 春琴's meals (and inside 春琴伝's quotation, the 」 and 「 that
    // close and reopen it there).
    const all = texts.join("");
    for (const opening of CUTS) expect(all.split(opening)[0], opening).toMatch(/\p{Script=Hiragana}[、〕]?(?:」「)?$/u);
  });

  it("keeps each of Tanizaki's notes in 〔…〕 whole", () => {
    const all = texts.join("");
    // The print's five notes, and no 〔 a cut added to reopen one.
    expect(all.match(/〔/g)).toHaveLength(5);
    for (const note of all.match(/〔[^〔〕]*〕/g)!) expect(texts.filter((text) => text.includes(note)), note).toHaveLength(1);
  });

  it("keeps passages on a card, with balanced quotation marks and brackets", () => {
    for (const text of texts) {
      expect((text.match(/「/g) ?? []).length, text).toBe((text.match(/」/g) ?? []).length);
      expect((text.match(/〔/g) ?? []).length, text).toBe((text.match(/〕/g) ?? []).length);
      expect(text.length).toBeGreaterThanOrEqual(10);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });
});

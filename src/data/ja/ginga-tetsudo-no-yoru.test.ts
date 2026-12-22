// 銀河鉄道の夜, 宮沢賢治 (scripts/works/ja/ginga-tetsudo-no-yoru.mjs): checks the built book file directly
// (public/books/ginga-tetsudo-no-yoru.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=ginga-tetsudo-no-yoru --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with nothing between them;
// the checks hold before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/ginga-tetsudo-no-yoru.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The work module, for the metadata the book file does not hold (a variable path: it has no type declarations). */
const MODULE = "../../../scripts/works/ja/ginga-tetsudo-no-yoru.mjs";
/** Passages as cut, before any review. */
const AS_CUT = 355;
/** The chapters, as the print heads them. */
const CHAPTERS = [
  "一、午后の授業",
  "二、活版所",
  "三、家",
  "四、ケンタウル祭の夜",
  "五、天気輪の柱",
  "六、銀河ステーション",
  "七、北十字とプリオシン海岸",
  "八、鳥を捕る人",
  "九、ジョバンニの切符",
];
/** The first passage and the last, as cut. */
const FIRST =
  "「ではみなさんは、そういうふうに川だと云われたり、乳の流れたあとだと云われたりしていたこのぼんやりと白いものがほんとうは何かご承知ですか。」先生は、黒板に吊した大きな黒い星座の図の、上から下へ白くけぶった銀河帯のようなところを指しながら、みんなに問をかけました。";
const LAST =
  "そう云いながら博士はまた川下の銀河のいっぱいにうつった方へじっと眼を送りました。ジョバンニはもういろいろなことで胸がいっぱいでなんにも云えずに博士の前をはなれて早くお母さんに牛乳を持って行ってお父さんの帰ることを知らせようと思うともう一目散に河原を街の方へ走りました。";
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("銀河鉄道の夜 (ginga-tetsudo-no-yoru)", () => {
  it("is one book of more than 250 passages", () => {
    expect(book.id).toBe("ginga-tetsudo-no-yoru");
    expect(book.books).toEqual(["銀河鉄道の夜"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const { default: work } = await import(/* @vite-ignore */ MODULE);
    expect(work).toMatchObject({
      id: "ginga-tetsudo-no-yoru",
      title: "銀河鉄道の夜",
      englishTitle: "Night on the Galactic Railroad",
      language: "ja",
      author: "宮沢賢治",
      category: "fairy-tales-kids",
      yearLabel: "1934",
      description: "午后の授業で天の川の話を聞くジョバンニから、ケンタウル祭の夜にカムパネルラと銀河鉄道で旅をして、友が川に落ちたと知るまで、星空をめぐる少年たちの童話。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000081/card456.html" },
    });
    expect(work.books.map((b: { title: string }) => b.title)).toEqual(["銀河鉄道の夜"]);
    for (const field of [work.title, work.author, work.yearLabel, work.description, ...book.books]) expect(field, field).not.toMatch(/[A-Za-z]/);
  });

  it("cites its passages by the nine chapters, headed as the print heads them", () => {
    expect(book.sections).toEqual(CHAPTERS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(CHAPTERS.length - 1);
  });

  it("opens at the afternoon lesson and closes as Giovanni runs home with the milk", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("shows the manuscript's blanks as □ without the editors' notes, and keeps the signs' own brackets", () => {
    expect(all).not.toMatch(/〔[^〕]*(?:空白|原稿)[^〕]*〕/);
    expect(count(all, /□/g)).toBe(6);
    expect(all).toContain("規則以外に間□させるかって");
    expect(count(all, /□□番/g)).toBe(2);
    // The blank that breaks off Giovanni's speech closes it, as his mother answers.
    expect(all).toContain("一昨年修学旅行で□」「お父さんはこの次はおまえにラッコの上着をもってくるといったねえ。」");
    expect(all).toContain("「ああ、ここはケンタウルの村だよ。」カムパネルラがすぐ云いました。「ボール投げなら僕決してはずさない。」");
    expect(all).toContain("〔二十分停車〕と時計の下に書いてありました。");
    expect(all).toContain("〔プリオシン海岸〕という、瀬戸物のつるつるした標札");
  });

  it("writes the small ん the print sets in 僕んとこ full size, and keeps Giovanni's short question", () => {
    expect(all).toContain("牛乳が僕んとこへ来なかったので");
    // Too short for a card between two of the professor's long speeches, it opens the passage of his answer.
    expect(passageWith("「標本にするんですか。」")).toContain("「標本にするんですか。」「いや、証明するに要るんだ。");
  });

  it("keeps each of Giovanni's thoughts in （…） whole, with what says it", () => {
    // The print's nine （…）, Giovanni's thoughts and one question, and no （ a cut added to reopen one.
    expect(count(all, /（/g)).toBe(9);
    passageWith(
      "（ぼくは立派な機関車だ。ここは勾配だから速いぞ。ぼくはいまその電燈を通り越す。そうら、こんどはぼくの影法師はコムパスだ。あんなにくるっとまわって、前の方へ来た。）とジョバンニが思いながら、",
    );
    passageWith("この人のお菓子をたべているのは、大へん気の毒だ。）とおもいながら、やっぱりぽくぽくそれをたべていました。");
  });

  it("keeps no notation, notes or colophon of 青空文庫", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("ja"));
      expect(text, text).not.toMatch(/[《》｜［］※＃〓\u2060-\u2064\uFDD0-\uFDEF\u0000-\u001F]|^[\u3000 ]|[\u3000 ]$/);
      expect(text.normalize("NFC")).toBe(text);
    }
  });

  it("ends every passage on a sentence, as Japanese ends one, with its quotation marks and brackets paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "ja"), `…${text.slice(-20)}`).toBe(true);
      expect(count(text, /「/g), text).toBe(count(text, /」/g));
      expect(count(text, /（/g), text).toBe(count(text, /）/g));
      expect(text.length).toBeGreaterThanOrEqual(10);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });
});

// 注文の多い料理店, 宮沢賢治 (scripts/works/ja/chumon-no-oi-ryoriten.mjs): checks the built book file directly
// (public/books/chumon-no-oi-ryoriten.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=chumon-no-oi-ryoriten --no-catalog
// The boundary and placement reviews may later join neighbouring passages, with nothing between them; the checks hold
// before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TALE_STAGES, endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/chumon-no-oi-ryoriten.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The work module, for the metadata the book file does not hold (a variable path: it has no type declarations). */
const MODULE = "../../../scripts/works/ja/chumon-no-oi-ryoriten.mjs";
/**
 * Passages as cut, before any review (108), and after the build joins each passage the story repeats word for word
 * (「うわあ。」がたがたがたがた。, and the wind in the grass) to a neighbour (105).
 */
const AS_CUT = 108;
const BUILT = 105;
/** The first passage and the last, as cut. */
const FIRST =
  "二人の若い紳士が、すっかりイギリスの兵隊のかたちをして、ぴかぴかする鉄砲をかついで、白熊のような犬を二疋つれて、だいぶ山奥の、木の葉のかさかさしたとこを、こんなことを云いながら、あるいておりました。";
const LAST = "しかし、さっき一ぺん紙くずのようになった二人の顔だけは、東京に帰っても、お湯にはいっても、もうもとのとおりになおりませんでした。";
/** The sentence that holds the signboard, with its four lines. */
const SIGNBOARD = "そして玄関には\nRESTAURANT\n西洋料理店\nWILDCAT HOUSE\n山猫軒\nという札がでていました。";

describe("注文の多い料理店 (chumon-no-oi-ryoriten)", () => {
  it("is one book, cut as the short tales are", () => {
    expect(book.id).toBe("chumon-no-oi-ryoriten");
    expect(book.books).toEqual(["注文の多い料理店"]);
    // The reviews may join at most 75% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(BUILT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const { default: work } = await import(/* @vite-ignore */ MODULE);
    expect(work).toMatchObject({
      id: "chumon-no-oi-ryoriten",
      title: "注文の多い料理店",
      englishTitle: "The Restaurant of Many Orders",
      language: "ja",
      author: "宮沢賢治",
      category: "fairy-tales-kids",
      yearLabel: "1924",
      description: "道に迷った二人の紳士が西洋料理店「山猫軒」に入ってから、食べられるのは自分たちだと気づき、紙くずのような顔のまま東京へ帰るまで、山猫にだまされる紳士たちの童話。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000081/card43754.html" },
    });
    expect(work.books.map((b: { title: string }) => b.title)).toEqual(["注文の多い料理店"]);
    for (const field of [work.title, work.author, work.yearLabel, work.description, ...book.books]) expect(field, field).not.toMatch(/[A-Za-z]/);
  });

  it("cites its passages by the five stages of the story, as it has no parts", () => {
    expect(book.sections).toEqual(TALE_STAGES.ja.map((stage) => [0, stage]));
    // Each stage is a fifth of the passages as cut, in order; the reviews join passages only within a stage.
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(TALE_STAGES.ja.length - 1);
  });

  it("opens with the two gentlemen in the mountains and closes on their faces", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(4);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(96);
  });

  it("reads each notice on the doors as one quotation, the print's line breaks inside it gone", () => {
    for (const notice of [
      "「お客さまがた、ここで髪をきちんとして、それからはきものの泥を落してください。」",
      "「ネクタイピン、カフスボタン、眼鏡、財布、その他金物類、ことに尖ったものは、みんなここに置いてください」",
      "「料理はもうすぐできます。十五分とお待たせはいたしません。すぐたべられます。早くあなたの頭に瓶の中の香水をよく振りかけてください。」",
      "「いろいろ注文が多くてうるさかったでしょう。お気の毒でした。もうこれだけです。どうかからだ中に、壺の中の塩をたくさんよくもみ込んでください。」",
      "「いや、わざわざご苦労です。大へん結構にできました。さあさあおなかにおはいりください。」",
    ]) {
      expect(texts.filter((text) => text.includes(notice)), notice).toHaveLength(1);
    }
  });

  it("keeps the signboard's four lines inside the sentence that shows it, and no other line break", () => {
    expect(texts.filter((text) => text.includes(SIGNBOARD))).toHaveLength(1);
    for (const text of texts) expect(text.replace(SIGNBOARD, ""), text).not.toContain("\n");
    expect(count(all, /RESTAURANT|WILDCAT/g)).toBe(2);
  });

  it("keeps no notation, notes or colophon of 青空文庫", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("ja"));
      expect(text, text).not.toMatch(/[《》｜［］※＃〓\u2060-\u2064\uFDD0-\uFDEF\u0000-\u0009\u000B-\u001F]|^[\u3000 \n]|[\u3000 \n]$/);
      expect(text.normalize("NFC")).toBe(text);
    }
  });

  it("ends every passage on a sentence, as Japanese ends one, with its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "ja"), `…${text.slice(-20)}`).toBe(true);
      expect(count(text, /「/g), text).toBe(count(text, /」/g));
      expect(text.length).toBeGreaterThanOrEqual(10);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });
});

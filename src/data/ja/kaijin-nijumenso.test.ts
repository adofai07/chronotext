// 怪人二十面相, 江戸川乱歩 (scripts/works/ja/kaijin-nijumenso.mjs): checks the built book file directly
// (public/books/kaijin-nijumenso.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=kaijin-nijumenso --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with nothing between them, or
// with the line break that sets a boxed text off from the narration; the checks hold before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/kaijin-nijumenso.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** The work module, for the metadata the book file does not hold (a variable path: it has no type declarations). */
const MODULE = "../../../scripts/works/ja/kaijin-nijumenso.mjs";
/** Passages as cut, before any review. */
const AS_CUT = 1106;
/** The chapters, as the print heads them. */
const CHAPTERS = [
  "はしがき", "鉄のわな", "人か魔か", "魔法使い", "池の中", "樹上の怪人", "壮二君のゆくえ", "少年探偵", "仏像の奇跡", "おとしあな",
  "七つ道具", "伝書バト", "奇妙な取りひき", "小林少年の勝利", "おそろしき挑戦状", "美術城", "名探偵明智小五郎", "不安の一夜", "悪魔の知恵",
  "巨人と怪人", "トランクとエレベーター", "二十面相の逮捕", "「わしがほんものじゃ」", "二十面相の新弟子", "名探偵の危急", "怪盗の巣くつ",
  "少年探偵団", "午後四時", "名探偵の狼藉", "種明し", "怪盗捕縛",
];
/** The first passage and the last, as cut. */
const FIRST =
  "そのころ、東京中の町という町、家という家では、ふたり以上の人が顔をあわせさえすれば、まるでお天気のあいさつでもするように、怪人「二十面相」のうわさをしていました。";
const LAST = "「明智先生、ばんざーい。」「小林団長、ばんざーい。」";
/** The boxed letters: the end of each letter with 二十面相's name and the addressee on lines of their own. */
const SIGNED = [
  "それを目じるしに参上することにいたします。\n二十面相より\n羽柴壮太郎殿",
  "では、そのうちまたゆっくりお目にかかろう。\n二十面相より\n中村善四郎君",
  "あらかじめご通知します。\n二十面相\n日下部左門殿",
];
/** The boxed newspaper notice, under its headline. */
const NOTICE = "明智小五郎氏来修\n民間探偵の第一人者明智小五郎氏は、ながらく、外国に出張中であったが、";

describe("怪人二十面相 (kaijin-nijumenso)", () => {
  it("is one book of more than 250 passages", () => {
    expect(book.id).toBe("kaijin-nijumenso");
    expect(book.books).toEqual(["怪人二十面相"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const { default: work } = await import(/* @vite-ignore */ MODULE);
    expect(work).toMatchObject({
      id: "kaijin-nijumenso",
      title: "怪人二十面相",
      englishTitle: "The Fiend with Twenty Faces",
      language: "ja",
      author: "江戸川乱歩",
      category: "fairy-tales-kids",
      yearLabel: "1936",
      description: "羽柴家に届いた予告状から、明智小五郎と小林少年が変装の名人と知恵くらべをくり広げ、逃げだした怪盗を少年探偵団がとりおさえるまで、少年探偵団シリーズの第一作。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/001779/card57228.html" },
    });
    expect(work.books.map((b: { title: string }) => b.title)).toEqual(["怪人二十面相"]);
    for (const field of [work.title, work.author, work.yearLabel, work.description, ...book.books, ...CHAPTERS]) expect(field, field).not.toMatch(/[A-Za-z]/);
  });

  it("cites its passages by the thirty-one chapters, headed as the print heads them", () => {
    expect(book.sections).toEqual(CHAPTERS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(CHAPTERS.length - 1);
  });

  it("opens on the rumours of 二十面相 and closes on the boys' cheers", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("sets the boxed letters and notice apart, their signatures, addressees and headline on lines of their own", () => {
    // Each letter ends its passage as cut; a review may join the narration after it, on a new line.
    for (const signed of SIGNED) expect(passageWith(signed), signed).toMatch(new RegExp(`${signed}(?:\\n|$)`));
    // A letter starts on a line of its own, after the sentence that introduces it.
    for (const [lead, opens] of [
      ["そこには左のようなおそろしいことばが書きつらねてあったのです。", "昨夜はダイヤ六個たしかにちょうだいしました。"],
      ["そこには、つぎのようなばかにしきった文言が書きつけてあったのです。", "小林君によろしく伝えてくれたまえ。"],
      ["その手紙には、じつに、つぎのようなおそろしいことばが、したためてあったのですから。", "紹介者もなく、とつぜんの申し入れをおゆるしください。"],
      ["やっぱりおとといの十三日の消息欄に、つぎのような記事が出ていました。", "明智小五郎氏来修"],
    ]) {
      expect(passageWith(opens), opens).toMatch(new RegExp(`(?:^|${lead}\\n)${opens}`));
    }
    expect(passageWith(NOTICE)).toMatch(new RegExp(`${NOTICE}.*予定である。(?:\\n|$)`));
    // The only line breaks are those: before a box, inside its signature or under its headline, and after it.
    const before = /\n(?=昨夜はダイヤ六個|小林君によろしく|紹介者もなく|明智小五郎氏来修|二十面相(?:より)?\n|羽柴壮太郎殿|中村善四郎君|日下部左門殿|民間探偵の第一人者)/g;
    const after = /(?<=羽柴壮太郎殿|中村善四郎君|日下部左門殿|四―五日滞在の予定である。)\n/g;
    for (const text of texts) expect(text.replace(before, "").replace(after, ""), text).not.toContain("\n");
    // As cut, the signatures and the headline hold them all; a review may join a box to the text before or after it.
    expect(count(all, /\n/g)).toBeGreaterThanOrEqual(3 * 2 + 1);
    expect(count(all, /\n/g)).toBeLessThanOrEqual(3 * 2 + 1 + 4 * 2);
  });

  it("runs the letters printed in quotation marks on with the narration, as quoted speech", () => {
    expect(all).toContain("予告状の文面は、「余がいかなる人物であるかは、貴下も新聞紙上にてご承知であろう。");
    expect(all).toContain("ずいぶんご用心なさるがよかろう。」というので、おわりに「二十面相」と署名してありました。");
    expect(all).toContain("それは『十二月十日午後四時』である。");
  });

  it("keeps no notation, notes or colophon of 青空文庫", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("ja"));
      expect(text, text).not.toMatch(/[《》｜［］※＃〓\u2060-\u2064\uFDD0-\uFDEF\u0000-\u0009\u000B-\u001F]|^[\u3000 \n]|[\u3000 \n]$/);
      expect(text.normalize("NFC")).toBe(text);
    }
  });

  it("ends every passage on a sentence, as Japanese ends one, or on a letter's addressee, with its quotation marks paired", () => {
    const open = texts.filter((text) => !endsComplete(text.trim(), "ja"));
    // As cut, the three letters' passages end on the addressee; a review may join the narration after one.
    expect(open.length).toBeLessThanOrEqual(3);
    for (const text of open) expect(SIGNED.some((signed) => text.endsWith(signed)), `…${text.slice(-20)}`).toBe(true);
    for (const text of texts) {
      expect(count(text, /「/g), text).toBe(count(text, /」/g));
      expect(count(text, /『/g), text).toBe(count(text, /』/g));
      expect(text.length).toBeGreaterThanOrEqual(10);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["ねてあったのです。", "昨夜はダイヤ六個"], // 壮二君のゆくえ
      ["けてあったのです。", "小林君によろしく"], // おそろしき挑戦状
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});

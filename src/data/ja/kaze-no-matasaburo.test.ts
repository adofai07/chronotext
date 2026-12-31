// 風の又三郎, 宮沢賢治 (scripts/works/ja/kaze-no-matasaburo.mjs): checks the built book file directly
// (public/books/kaze-no-matasaburo.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=kaze-no-matasaburo --no-catalog
// The boundary and placement reviews may later join neighbouring passages, with nothing between them, or with the line
// break a song keeps before it; the checks hold before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/kaze-no-matasaburo.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** The work module, for the metadata the book file does not hold (a variable path: it has no type declarations). */
const MODULE = "../../../scripts/works/ja/kaze-no-matasaburo.mjs";
/** Passages as cut, before any review. */
const AS_CUT = 310;
/** The first passage and the last, as cut. */
const WIND = "どっどど　どどうど　どどうど　どどう";
const SONG = `${WIND}\n青いくるみも吹きとばせ\nすっぱいかりんも吹きとばせ\n${WIND}`;
const FIRST = `${SONG}\n谷川の岸に小さな学校がありました。`;
const LAST = "二人はしばらくだまったまま、相手がほんとうにどう思っているか探るように顔を見合わせたまま立ちました。風はまだやまず、窓ガラスは雨つぶのために曇りながら、またがたがた鳴りました。";
/** The children's chants, line by line, as the print sets them. */
const CHANTS = [
  "「お、おれ先に叫ぶから、みんなあとから、一二三で叫ぶこだ。いいか。\nあんまり川を濁すなよ、\nいつでも先生言うでないか。一、二い、三。」",
  "「あんまり川を濁すなよ、\nいつでも先生言うでないか。」",
  "「あんまり川を濁すなよ、\nいつでも先生、言うでないか。」",
  "「あんまり川をにごすなよ、\nいつでも先生言うでないか。」",
  "「雨はざっこざっこ雨三郎、\n風はどっこどっこ又三郎。」",
];

describe("風の又三郎 (kaze-no-matasaburo)", () => {
  it("is one book of more than 250 passages", () => {
    expect(book.id).toBe("kaze-no-matasaburo");
    expect(book.books).toEqual(["風の又三郎"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const { default: work } = await import(/* @vite-ignore */ MODULE);
    expect(work).toMatchObject({
      id: "kaze-no-matasaburo",
      title: "風の又三郎",
      englishTitle: "Matasaburo the Wind Imp",
      language: "ja",
      author: "宮沢賢治",
      category: "fairy-tales-kids",
      yearLabel: "1934",
      description: "谷川の岸の小さな学校に赤い髪の転校生がやって来た九月一日から、嵐の朝にもうほかへ行ったと知らされるまで、子どもたちが風の又三郎と呼んだ高田三郎との日々。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000081/card462.html" },
    });
    expect(work.books.map((b: { title: string }) => b.title)).toEqual(["風の又三郎"]);
    for (const field of [work.title, work.author, work.yearLabel, work.description, ...book.books]) expect(field, field).not.toMatch(/[A-Za-z]/);
  });

  it("cites its passages by the seven days, which this edition sets apart with blank lines but does not head", () => {
    expect(book.sections.map(([, label]) => label)).toEqual(["1", "2", "3", "4", "5", "6", "7"]);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // Each day opens a passage, as the reviews join passages only within a day.
    const opening = (day: number) => texts[order.indexOf(day)];
    expect(opening(0).startsWith(SONG)).toBe(true);
    expect(opening(1).startsWith("次の日一郎はあのおかしな子供が、")).toBe(true);
    expect(opening(2).startsWith("次の朝、空はよく晴れて谷川はさらさら鳴りました。")).toBe(true);
    expect(opening(3).startsWith("次の日は朝のうちは雨でしたが、")).toBe(true);
    expect(opening(4).startsWith("次の朝は霧がじめじめ降って")).toBe(true);
    expect(opening(5).startsWith("次の朝、授業の前みんなが運動場で")).toBe(true);
    expect(opening(6).startsWith(`${SONG}\n${WIND}\n先ごろ、`)).toBe(true);
    // Only the first day is dated in the text, in a sentence of its narrative, which the reviews join to the song.
    expect(opening(0)).toContain(`${SONG}\n谷川の岸に小さな学校がありました。`);
    expect(opening(0)).toContain("さわやかな九月一日の朝でした。");
    expect(texts.filter((text) => text.includes("九月一日"))).toHaveLength(1);
  });

  it("opens on the wind song and the school by the stream, and closes on the wind at the window", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps the songs and the chants on their lines, with the narration they lead into", () => {
    // The song comes back in 一郎's dream with its first line once more, on a line of its own.
    const dream = `${SONG}\n${WIND}\n先ごろ、三郎から聞いたばかりのあの歌を一郎は夢の中でまたきいたのです。`;
    expect(texts.filter((text) => new RegExp(`(?:^|\\n)${escape(dream)}`).test(text))).toHaveLength(1);
    for (const chant of CHANTS) expect(all, chant).toContain(chant);
    expect(count(all, /あんまり川を(?:濁|にご)すなよ、\nいつでも先生、?言うでないか。/g)).toBe(5);
    expect(count(all, /雨はざっこざっこ雨三郎、\n風はどっこどっこ又三郎。」/g)).toBe(2);
    // Every other line of the text runs on as a paragraph does: the only line breaks are the songs' and chants'.
    const lined = [`\n?${escape(dream)}`, escape(FIRST), ...CHANTS.map(escape)];
    for (const text of texts) expect(lined.reduce((rest, re) => rest.replace(new RegExp(re, "g"), ""), text), text).not.toContain("\n");
  });

  it("keeps the sums on the blackboard, and shows the manuscript's blanks as □ without the editors' notes", () => {
    expect(all).toContain("先生は黒板に25－12＝と書きました。");
    expect(all).toContain("「四年生の人はこれを置いて。」17×4＝と書きました。");
    expect(all).toContain("読本の□□ページの□□課をひらいて");
    expect(all).toContain("読本の□□ページをしらべて");
    expect(all).toContain("馬にやる□を煮るかまどに");
    expect(all).not.toMatch(/（(?:二字空白|不詳)）|＊/);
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

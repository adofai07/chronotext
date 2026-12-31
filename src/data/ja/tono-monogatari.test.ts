// 遠野物語 (The Legends of Tono), 柳田国男: checks the built book file directly (public/books/tono-monogatari.json), so
// it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=tono-monogatari --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/tono-monogatari.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
/** The passages of one section, in order. */
const section = (label: string) => book.passages.filter(([s]) => book.sections[s][1] === label).map(([, , text]) => text);

type Module = {
  default: { id: string; title: string; englishTitle: string; language: string; author: string; category: string; yearLabel: string; description: string; credit: { text: string; url: string }; books: { title: string }[] };
  ZIP: { url: string; sha256: string };
  PASSAGE_END: RegExp;
};
const work = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/ja/tono-monogatari.mjs", import.meta.url).href)) as Module;

const FIRST =
  "この話はすべて遠野の人佐々木鏡石君より聞きたり。昨明治四十二年の二月ごろより始めて夜分おりおり訪ね来たりこの話をせられしを筆記せしなり。鏡石君は話上手にはあらざれども誠実なる人なり。自分もまた一字一句をも加減せず感じたるままを書きたり。";
const LAST = "一\u3000あふぎのお所いぢくなり、あふぎの御所三内の宮、内てすめるはかなめなり〻、おりめにそたかさなる";
/** The headings of the song's parts in tale 119, in order (橋ほめ twice, as the book has it). */
const SONG = ["橋ほめ", "門ほめ", "小島ぶし", "馬屋ほめ", "桝形ほめ", "町ほめ", "けんだんほめ", "橋ほめ", "上ほめ", "家ほめ", "浪合", "柱懸り", "めず〻ぐり", "なげくさ"];

describe("遠野物語 (tono-monogatari)", () => {
  it("has Japanese metadata, with the English title kept only for search", async () => {
    const { default: meta, ZIP } = await work();
    expect(meta).toMatchObject({
      id: "tono-monogatari",
      title: "遠野物語",
      englishTitle: "The Legends of Tono",
      language: "ja",
      author: "柳田国男",
      category: "history-documents",
      yearLabel: "1910",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/001566/card52504.html" },
    });
    expect(meta.description).toMatch(/^序から獅子踊の歌まで、[^A-Za-z]+。$/);
    for (const field of [meta.title, meta.author, meta.yearLabel]) expect(field).not.toMatch(/[A-Za-z]/);
    expect(meta.books.map((b) => b.title)).toEqual(["遠野物語"]);
    expect(ZIP.sha256).toMatch(/^[0-9a-f]{64}$/);
  });

  it("is one book: the preface, then the tales numbered 1 to 119", () => {
    expect(book.books).toEqual(["遠野物語"]);
    expect(book.sections).toEqual(["序", ...Array.from({ length: 119 }, (_, i) => String(i + 1))].map((label) => [0, label]));
    for (let i = 1; i < book.passages.length; i++) expect(book.passages[i][0]).toBeGreaterThanOrEqual(book.passages[i - 1][0]);
    // 364 passages as cut; the reviews may join up to 60% of them.
    expect(book.passages.length).toBeGreaterThan(145);
    expect(book.passages.length).toBeLessThanOrEqual(370);
  });

  it("opens with the preface and closes with the last verse of the 獅子踊's song", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(section("1")[0].startsWith("遠野郷は今の陸中上閉伊郡の西の半分、山々にて取り囲まれたる平地なり。")).toBe(true);
    // The preface closes with its tanka; the dedication, the author's name and the 題目 are left out.
    expect(section("序").join("\n").endsWith("\nおきなさび飛ばず鳴かざるをちかたの森のふくろふ笑ふらんかも")).toBe(true);
    for (const left of ["この書を外国に在る人々に呈す", "柳田国男", "題目", "下の数字は話の番号なり"]) expect(all).not.toContain(left);
  });

  it("leaves out the book's notes in small type", () => {
    expect(all).not.toContain("○");
    for (const note of ["遠野郷のトーはもとアイヌ語の湖という語より出でたるなるべし", "糠屋は物おきなり", "いぢくなりはいずこなるなり", "播磨檀紙にや"]) {
      expect(all).not.toContain(note);
    }
    // Tale 1 ends on its own text, not on its note on the name 遠野.
    expect(section("1").join("").endsWith("俗に七内八崎ありと称す。内は沢または谷のことにて、奥州の地名には多くあり。")).toBe(true);
  });

  it("sets the song of tale 119 verse by verse, under the headings of its parts", () => {
    // The prose that opens the tale, a passage as cut, which a review may join to the song's first part, the part's
    // heading on the line below it.
    const intro = "遠野郷の獅子踊に古くより用いたる歌の曲あり。村により人によりて少しずつの相異あれど、自分の聞きたるは次のごとし。百年あまり以前の筆写なり。";
    const [first, ...rest] = section("119");
    expect(first === intro || first.startsWith(`${intro}\n${SONG[0]}\n`)).toBe(true);
    const song = first === intro ? rest : [first.slice(intro.length + 1), ...rest];
    // Each part's heading on a line of its own over its verses; the reviews join some parts to the one before them.
    expect(song.flatMap((text) => text.split("\n")).filter((line) => !line.startsWith("一\u3000"))).toEqual(SONG);
    for (const text of song) for (const line of text.split("\n")) expect(SONG.includes(line) || line.startsWith("一\u3000"), line).toBe(true);
    expect(song[0].startsWith("橋ほめ\n一\u3000まゐり来て此橋を見申せや、いかなもをざは蹈みそめたやら、わだるがくかいざるもの\n一\u3000此御馬場を見申せや、杉原七里大門まで\n")).toBe(true);
  });

  it("keeps no markup", () => {
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("ja"));
      expect(text).not.toMatch(/[\u0000-\u0009\u000B-\u001F\uFDD0-\uFDEF]/);
      expect(text).not.toMatch(/^\n|\n$|\n\n|^[\u3000 ]|[\u3000 ]$|\n[\u3000 ]/);
      expect(text.normalize("NFC")).toBe(text);
    }
  });

  it("ends every passage on a sentence, or on a verse of the song or the preface's tanka (PASSAGE_END)", async () => {
    const { PASSAGE_END } = await work();
    for (const text of texts) expect(PASSAGE_END.test(text.trim()), `…${text.slice(-30)}`).toBe(true);
    // Only the song and the tanka end unpunctuated.
    const unpunctuated = texts.filter((text) => !endsComplete(text.trim(), "ja"));
    expect(unpunctuated.every((text) => /(?:^|\n)一\u3000[^\n]*$/.test(text) || text.endsWith("笑ふらんかも"))).toBe(true);
    expect(texts.filter((text) => text.length > 325)).toEqual([]);
    expect(Math.min(...texts.map((text) => text.length))).toBeGreaterThanOrEqual(20);
  });
});

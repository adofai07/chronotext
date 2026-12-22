// こころ (Kokoro), 夏目漱石: checks the built book file directly (public/books/kokoro.json), so it runs before the
// work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=kokoro --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/kokoro.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/ja/kokoro.mjs", import.meta.url), "utf8");
const meta = (key: string) => source.match(new RegExp(`^  ${key}: "([^"]*)",$`, "m"))?.[1];
const texts = book.passages.map(([, , text]) => text);
// The reviews may merge neighbouring passages of a chapter, joined with nothing (Japanese runs sentences together),
// up to 325 characters; the checks hold before and after them.
const all = texts.join("");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/** The three parts as the text heads them, with their chapter counts. */
const PARTS: [string, number][] = [
  ["上\u3000先生と私", 36],
  ["中\u3000両親と私", 18],
  ["下\u3000先生と遺書", 56],
];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST =
  "私はその人を常に先生と呼んでいた。だからここでもただ先生と書くだけで本名は打ち明けない。これは世間を憚かる遠慮というよりも、その方が私にとって自然だからである。私はその人の記憶を呼び起すごとに、すぐ「先生」といいたくなる。";
const LAST =
  "「私は私の過去を善悪ともに他の参考に供するつもりです。しかし妻だけはたった一人の例外だと承知して下さい。私は妻には何にも知らせたくないのです。妻が己れの過去に対してもつ記憶を、なるべく純白に保存しておいてやりたいのが私の唯一の希望なのですから、私が死んだ後でも、妻が生きている以上は、あなた限りに打ち明けられた私の秘密として、すべてを腹の中にしまっておいて下さい。」";

describe("こころ (kokoro)", () => {
  it("is one book, こころ", () => {
    expect(book.id).toBe("kokoro");
    expect(book.books).toEqual(["こころ"]);
    // 1,471 as cut; the reviews may join up to 60% of them.
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(1471 * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(1471);
  });

  it("has Japanese metadata, with the English title kept only for search", () => {
    expect(meta("title")).toBe("こころ");
    expect(meta("englishTitle")).toBe("Kokoro");
    expect(meta("author")).toBe("夏目漱石");
    expect(meta("yearLabel")).toBe("1914");
    expect(meta("category")).toBe("novels");
    expect(meta("language")).toBe("ja");
    expect(meta("description")).toBe("鎌倉の海で「先生」と出会う夏から、親友Ｋとの過去を明かす先生の遺書まで、上・中・下の三部からなる長編。");
    expect(source).toMatch(/^  credit: \{ text: "青空文庫", url: "https:\/\/www\.aozora\.gr\.jp\/cards\/000148\/card773\.html" \},$/m);
    for (const text of [meta("title"), meta("author"), meta("yearLabel"), meta("description"), ...book.books]) expect(text, text).not.toMatch(/[A-Za-z]/);
  });

  it("has the 110 chapters of 上, 中 and 下 in order, each cited by its part and its number", () => {
    // The two levels of a heading are joined by a full-width space, as in the other Japanese works ("第壱章　1").
    const labels = PARTS.flatMap(([part, chapters]) => Array.from({ length: chapters }, (_, i) => `${part}\u3000${i + 1}`));
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(109);
  });

  it("opens with the 私 naming his 先生 and closes on the 先生's last request", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps the 私's silence closing 上 30, which groupProse alone would leave out after the 先生's speech", () => {
    const silence = passageWith("私は慰藉の言葉さえ口へ出せなかった。");
    expect(silence).toContain("私はそれで沢山だと思う」私は慰藉の言葉さえ口へ出せなかった。");
    expect(book.sections[book.passages[texts.indexOf(silence)][0]][1]).toBe("上\u3000先生と私\u300030");
  });

  it("closes and reopens the 先生's letter where a passage of 下 cuts it", () => {
    // Each chapter of 下 opens the letter with 「, and only the novel's last paragraph closes it.
    expect(passageWith("私はこの夏あなたから二、三度手紙を受け取りました。").startsWith("「……私はこの夏")).toBe(true);
    for (const text of texts) {
      expect(count(text, /「/g), text).toBe(count(text, /」/g));
      expect(count(text, /『/g), text).toBe(count(text, /』/g));
    }
  });

  it("keeps no notation, notes or colophon of 青空文庫, and only text the novel has", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("ja"));
      expect(text, text).not.toMatch(/[《》｜［］※〓\uE000-\uF8FF\u0000-\u001F]/); // ruby, notes, 外字, placeholders, control characters
      expect(text, text).not.toMatch(/^[\u3000 ]|[\u3000 ]$/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(5);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    // The 外字 resolved through JIS X 0213, and the 底本's misprints as the volunteers corrected them.
    for (const kept of ["挘", "燄", "愷", "睜", "後始末は"]) expect(all, kept).toContain(kept);
    expect(all).not.toContain("後始未は");
  });

  it("ends every passage on a sentence, as Japanese ends one", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "ja"))).toEqual([]);
  });
});

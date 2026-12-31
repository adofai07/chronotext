// 舞姫 (The Dancing Girl), 森鷗外: checks the built book file directly (public/books/maihime.json), so it runs before the
// work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=maihime --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TALE_STAGES, endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/maihime.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/ja/maihime.mjs", import.meta.url), "utf8");
const meta = (key: string) => source.match(new RegExp(`^  ${key}: "([^"]*)",$`, "m"))?.[1];
const texts = book.passages.map(([, , text]) => text);
// The reviews may merge neighbouring passages, joined with nothing (Japanese runs sentences together), up to 325
// characters; the checks hold before and after them.
const all = texts.join("");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;

/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST =
  "石炭をばはや積み果てつ。中等室の卓のほとりはいと静かにて、熾熱燈の光の晴れがましきも徒なり。";
const LAST = "ああ、相沢謙吉がごとき良友は世にまた得がたかるべし。されどわが脳裡に一点の彼を憎むこころ今日までも残れりけり。";

describe("舞姫 (maihime)", () => {
  it("is one book, 舞姫, cut as the short tales are", () => {
    expect(book.id).toBe("maihime");
    expect(book.books).toEqual(["舞姫"]);
    // 246 as cut; the reviews may join up to 75% of them (the corpus tests' rule for a short tale).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(246 * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(246);
  });

  it("cites its passages by the five stages of the story, as it has no parts", () => {
    expect(book.sections).toEqual(TALE_STAGES.ja.map((stage) => [0, stage]));
    // Each stage is a fifth of the passages as cut, in order; the reviews join passages only within a stage.
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(TALE_STAGES.ja.length - 1);
  });

  it("has Japanese metadata, with the English title kept only for search", () => {
    expect(meta("title")).toBe("舞姫");
    expect(meta("englishTitle")).toBe("The Dancing Girl");
    expect(meta("author")).toBe("森鷗外");
    expect(meta("yearLabel")).toBe("1890");
    expect(meta("category")).toBe("novels");
    expect(meta("language")).toBe("ja");
    expect(meta("description")).toBe(
      "官命でベルリンに渡った若き日から、踊り子エリスとの恋を経て、相沢謙吉の計らいで狂った彼女を残して帰国の途につくまで、セイゴンの港で綴られた太田豊太郎の手記。",
    );
    expect(source).toMatch(/^  credit: \{ text: "青空文庫", url: "https:\/\/www\.aozora\.gr\.jp\/cards\/000129\/card58126\.html" \},$/m);
    for (const text of [meta("title"), meta("author"), meta("yearLabel"), meta("description"), ...book.books]) expect(text, text).not.toMatch(/[A-Za-z]/);
  });

  it("opens on the ship at セイゴン and closes on 相沢謙吉", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(2);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(98);
  });

  it("maps the uncoded 外字 to 鍤 and resolves the rest through JIS X 0213", () => {
    expect(all).toContain("表街の人道にてこそ沙をも蒔け、鍤をも揮え、クロステル街のあたりは凸凹坎坷のところは見ゆめれど");
    for (const kept of ["鏽", "騃", "殂", "坷", "蹰"]) expect(all, kept).toContain(kept);
  });

  it("keeps no notation, notes or colophon of 青空文庫", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("ja"));
      expect(text, text).not.toMatch(/[《》｜［］※〓\uE000-\uF8FF\u0000-\u001F]/); // ruby, notes, 外字, placeholders, control characters
      expect(text, text).not.toMatch(/^[\u3000 ]|[\u3000 ]$/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(5);
      expect(text.length).toBeLessThanOrEqual(325);
    }
  });

  it("ends every passage on a sentence, as Japanese ends one, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "ja"))).toEqual([]);
    for (const text of texts) {
      expect(count(text, /「/g), text).toBe(count(text, /」/g));
      expect(count(text, /『/g), text).toBe(count(text, /』/g));
    }
  });
});

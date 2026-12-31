// 高瀬舟 (The Boat on the River Takase), 森鷗外: checks the built book file directly (public/books/takasebune.json), so it
// runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=takasebune --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TALE_STAGES, endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/takasebune.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/ja/takasebune.mjs", import.meta.url), "utf8");
const meta = (key: string) => source.match(new RegExp(`^  ${key}: "([^"]*)",$`, "m"))?.[1];
const texts = book.passages.map(([, , text]) => text);
// The reviews may merge neighbouring passages, joined with nothing (Japanese runs sentences together), up to 325
// characters; the checks hold before and after them.
const all = texts.join("");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST =
  "高瀬舟は京都の高瀬川を上下する小舟である。";
const LAST = "次第にふけてゆくおぼろ夜に、沈黙の人二人を載せた高瀬舟は、黒い水の面をすべって行った。";

describe("高瀬舟 (takasebune)", () => {
  it("is one book, 高瀬舟, cut as the short tales are", () => {
    expect(book.id).toBe("takasebune");
    expect(book.books).toEqual(["高瀬舟"]);
    // 112 as cut; the reviews may join up to 75% of them (the corpus tests' rule for a short tale).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(112 * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(112);
  });

  it("cites its passages by the five stages of the story, as it has no parts", () => {
    expect(book.sections).toEqual(TALE_STAGES.ja.map((stage) => [0, stage]));
    // Each stage is a fifth of the passages as cut, in order; the reviews join passages only within a stage.
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(TALE_STAGES.ja.length - 1);
  });

  it("has Japanese metadata, with the English title kept only for search", () => {
    expect(meta("title")).toBe("高瀬舟");
    expect(meta("englishTitle")).toBe("The Boat on the River Takase");
    expect(meta("author")).toBe("森鷗外");
    expect(meta("yearLabel")).toBe("1916");
    expect(meta("category")).toBe("novels");
    expect(meta("language")).toBe("ja");
    expect(meta("description")).toBe("京都の罪人を大阪へ送る高瀬舟の由来から、弟殺しの喜助の身の上話に同心庄兵衛が思い迷う朧夜の舟路まで、知足と安楽死を問う短編。");
    expect(source).toMatch(/^  credit: \{ text: "青空文庫", url: "https:\/\/www\.aozora\.gr\.jp\/cards\/000129\/card45245\.html" \},$/m);
    for (const text of [meta("title"), meta("author"), meta("yearLabel"), meta("description"), ...book.books]) expect(text, text).not.toMatch(/[A-Za-z]/);
  });

  it("opens with the boat's history and closes as it glides down the dark river", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    // A short story's first and last passages sit further from 0 and 100 (each is about 1% of it).
    expect(book.passages[0][1]).toBeLessThanOrEqual(4);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(96);
    // 高瀬舟縁起, Ōgai's note on the story, is a work of its own.
    expect(all).not.toContain("縁起");
  });

  it("drops the rules between scenes, joining nothing across them", () => {
    expect(all).not.toMatch(/―{3,}/);
    expect(all).toContain("同心仲間で不快な職務としてきらわれていた。いつのころであったか。");
  });

  it("closes and reopens the brother's plea where a cut falls inside 喜助's account", () => {
    // A passage that ends inside the two closes them (』」), and the next reopens them (「『); where the reviews join
    // the two, the join drops the marks again, and the plea reads on inside the account as the print sets it.
    expect(passageWith("ようよう物が言えるようになったのでございます。")).toMatch(/ようよう物が言えるようになったのでございます。(?:」$|『すまない。)/);
    expect(passageWith("すまない。どうぞ堪忍してくれ。")).toMatch(/(?:^「『|ございます。『)すまない。どうぞ堪忍してくれ。/);
    expect(passageWith("息がそこから漏れるだけで死ねない。")).toMatch(/息がそこから漏れるだけで死ねない。(?:』」$|深く深くと思って)/);
    expect(passageWith("深く深くと思って")).toMatch(/(?:^「『|死ねない。)深く深くと思って/);
    expect(passageWith("物を言うのがせつなくっていけない。")).toMatch(/物を言うのがせつなくっていけない。(?:』」$|どうぞ手を借して)/);
    expect(passageWith("どうぞ手を借して抜いてくれ』と言うのでございます。")).toMatch(/(?:^「『|いけない。)どうぞ手を借して抜いてくれ』/);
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

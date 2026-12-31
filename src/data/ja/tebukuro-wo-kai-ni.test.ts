// 手袋を買いに, 新美南吉 (scripts/works/ja/tebukuro-wo-kai-ni.mjs): checks the built book file directly
// (public/books/tebukuro-wo-kai-ni.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=tebukuro-wo-kai-ni --no-catalog
// The boundary and placement reviews may later join neighbouring passages, with nothing between them, or with the
// line break the lullaby keeps around it; the checks hold before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TALE_STAGES, endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/tebukuro-wo-kai-ni.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The work module, for the metadata the book file does not hold (a variable path: it has no type declarations). */
const MODULE = "../../../scripts/works/ja/tebukuro-wo-kai-ni.mjs";
/** Passages as cut, before any review. */
const AS_CUT = 58;
/** The first passage and the last, as cut. */
const FIRST = "寒い冬が北方から、狐の親子の棲んでいる森へもやって来ました。";
const LAST = "お母さん狐は、「まあ！」とあきれましたが、「ほんとうに人間はいいものかしら。ほんとうに人間はいいものかしら」とつぶやきました。";
/** The lullaby, on the four lines the print sets it on. */
const LULLABY = "「ねむれ　ねむれ\n母の胸に、\nねむれ　ねむれ\n母の手に――」";

describe("手袋を買いに (tebukuro-wo-kai-ni)", () => {
  it("is one book, cut as the short tales are", () => {
    expect(book.id).toBe("tebukuro-wo-kai-ni");
    expect(book.books).toEqual(["手袋を買いに"]);
    // The reviews may join at most 75% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const { default: work } = await import(/* @vite-ignore */ MODULE);
    expect(work).toMatchObject({
      id: "tebukuro-wo-kai-ni",
      title: "手袋を買いに",
      englishTitle: "Buying Mittens",
      language: "ja",
      author: "新美南吉",
      category: "fairy-tales-kids",
      yearLabel: "1943",
      description: "雪で冷たくなった子狐のお手々から、片手を人の手に変えてもらって町で手袋を買い、母さん狐が「ほんとうに人間はいいものかしら」とつぶやくまで、狐の親子の童話。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000121/card637.html" },
    });
    expect(work.books.map((b: { title: string }) => b.title)).toEqual(["手袋を買いに"]);
    for (const field of [work.title, work.author, work.yearLabel, work.description, ...book.books]) expect(field, field).not.toMatch(/[A-Za-z]/);
  });

  it("cites its passages by the five stages of the story, as it has no parts", () => {
    expect(book.sections).toEqual(TALE_STAGES.ja.map((stage) => [0, stage]));
    // Each stage is a fifth of the passages as cut, in order; the reviews join passages only within a stage.
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(TALE_STAGES.ja.length - 1);
  });

  it("opens on the winter coming to the foxes' wood and closes on the mother fox's question", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(4);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(96);
  });

  it("keeps the lullaby's four lines, set off from the narration by line breaks", () => {
    const found = texts.filter((text) => text.includes("ねむれ"));
    expect(found).toHaveLength(1);
    expect(found[0]).toMatch(new RegExp(`(?:^|\\n)${LULLABY}(?:\\n|$)`));
    // The only line breaks are the lullaby's own and those around it.
    for (const text of texts) expect(text.replace(new RegExp(`\\n?${LULLABY}\\n?`), ""), text).not.toContain("\n");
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

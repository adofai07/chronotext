// セロ弾きのゴーシュ, 宮沢賢治 (scripts/works/ja/sero-hiki-no-goshu.mjs): checks the built book file directly
// (public/books/sero-hiki-no-goshu.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=sero-hiki-no-goshu --no-catalog
// The boundary and placement reviews may later join neighbouring passages, with nothing between them; the checks hold
// before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TALE_STAGES, endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/sero-hiki-no-goshu.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The work module, for the metadata the book file does not hold (a variable path: it has no type declarations). */
const MODULE = "../../../scripts/works/ja/sero-hiki-no-goshu.mjs";
/** Passages as cut, before any review. */
const AS_CUT = 214;
/** The first passage and the last, as cut. */
const FIRST = "ゴーシュは町の活動写真館でセロを弾く係りでした。けれどもあんまり上手でないという評判でした。";
const LAST =
  "それから窓をあけていつかかっこうの飛んで行ったと思った遠くのそらをながめながら「ああかっこう。あのときはすまなかったなあ。おれは怒ったんじゃなかったんだ。」と云いました。";

describe("セロ弾きのゴーシュ (sero-hiki-no-goshu)", () => {
  it("is one book, cut as the short tales are", () => {
    expect(book.id).toBe("sero-hiki-no-goshu");
    expect(book.books).toEqual(["セロ弾きのゴーシュ"]);
    // The reviews may join at most 75% of them (the corpus tests' rule for a short tale).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const { default: work } = await import(/* @vite-ignore */ MODULE);
    expect(work).toMatchObject({
      id: "sero-hiki-no-goshu",
      title: "セロ弾きのゴーシュ",
      englishTitle: "Gauche the Cellist",
      language: "ja",
      author: "宮沢賢治",
      category: "fairy-tales-kids",
      yearLabel: "1934",
      description: "楽長に叱られてばかりのゴーシュから、夜ごと訪ねてくる猫やかっこう、狸の子、野ねずみの親子を相手に弾きつづけ、アンコールを弾ききるまで、セロ弾きと動物たちの童話。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000081/card470.html" },
    });
    expect(work.books.map((b: { title: string }) => b.title)).toEqual(["セロ弾きのゴーシュ"]);
    for (const field of [work.title, work.author, work.yearLabel, work.description, ...book.books]) expect(field, field).not.toMatch(/[A-Za-z]/);
  });

  it("cites its passages by the five stages of the story, as it has no parts", () => {
    expect(book.sections).toEqual(TALE_STAGES.ja.map((stage) => [0, stage]));
    // Each stage is a fifth of the passages as cut, in order; the reviews join passages only within a stage.
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(TALE_STAGES.ja.length - 1);
  });

  it("opens at the rehearsal and closes with Gauche's words to the cuckoo", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(2);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(98);
    // Each night's visitor comes in turn.
    const all = texts.join("");
    const at = ["三毛猫", "かっこう", "狸の子", "野ねずみ"].map((visitor) => all.indexOf(visitor));
    expect(at.every((i, k) => i >= 0 && (k === 0 || i > at[k - 1]))).toBe(true);
  });

  it("keeps no notation, notes or colophon of 青空文庫", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("ja"));
      expect(text, text).not.toMatch(/[《》｜［］※＃〓\u2060-\u2064\uFDD0-\uFDEF\u0000-\u001F]|^[\u3000 ]|[\u3000 ]$/);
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

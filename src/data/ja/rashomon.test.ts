// 羅生門, 芥川竜之介 (scripts/works/ja/rashomon.mjs): checks the built book file directly (public/books/rashomon.json),
// so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=rashomon --no-catalog
// The boundary and placement reviews may later join neighbouring passages, with nothing between them; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TALE_STAGES, endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/rashomon.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; paragraphs: (raw: string) => string[] };
type Aozora = { aozoraText: (bytes: Buffer, sha256: string, label?: string) => string };

/** The ZIP the module pins, as the build caches it (the coverage check is skipped without it, e.g. on a fresh clone). */
const ZIP = new URL("../../../.cache/web/aozora/127_ruby_150.zip", import.meta.url);
const SHA256 = "e63d8fe54826547fe4a66a66fc39ea0d822895c015b8f300bfe285c86c637400";
/** Passages as cut, before any review. */
const AS_CUT = 99;
/** The story's first passage and its last, as cut. */
const FIRST = "ある日の暮方の事である。一人の下人が、羅生門の下で雨やみを待っていた。";
const LAST = "下人の行方は、誰も知らない。";
/** The text with its whitespace and quotation marks gone, which a cut may add or take away. */
const bare = (text: string) => text.replace(/[\s「」『』]/g, "");

describe("羅生門 (rashomon)", () => {
  it("is one book, cut as the short tales are", () => {
    expect(book.id).toBe("rashomon");
    expect(book.books).toEqual(["羅生門"]);
    // 99 as cut; the reviews may join at most 75% of them (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/ja/rashomon.mjs")).default;
    expect(work).toMatchObject({
      id: "rashomon",
      title: "羅生門",
      englishTitle: "Rashomon",
      language: "ja",
      author: "芥川竜之介",
      category: "novels",
      yearLabel: "1915",
      description: "羅生門の下で雨やみを待つ下人から、死人の髪を抜く老婆の着物を剥ぎ取って夜の底へ駆け下りるまで、荒れ果てた平安の都の一夜。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000879/card127.html" },
    });
    expect(work.books.map((b) => b.title)).toEqual(["羅生門"]);
    for (const field of [work.title, work.author, work.description, ...book.books, ...book.sections.map(([, label]) => label)]) {
      expect(field, String(field)).not.toMatch(/[A-Za-z]/);
    }
  });

  it("cites its passages by the five stages of the story, as it has no parts", () => {
    expect(book.sections).toEqual(TALE_STAGES.ja.map((stage) => [0, stage]));
    // Each stage is a fifth of the passages as cut, in order; the reviews join passages only within a stage.
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(TALE_STAGES.ja.length - 1);
  });

  it("opens with the servant waiting out the rain and closes on where he went", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    // The date of writing at the foot of the last page is not the story's text.
    expect(texts.join("")).not.toContain("大正四年");
    expect(book.passages[0][1]).toBeLessThanOrEqual(4);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(96);
  });

  it("keeps the text clean: no notation, no colophon, NFC, the 外字 resolved", () => {
    const all = texts.join("");
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("ja"));
      expect(text).not.toMatch(/[※＃〓\uFDD0-\uFDEF\u0000-\u001F]|^\u3000/);
      expect(text.normalize("NFC")).toBe(text);
    }
    expect(all).toContain("無理にそこへ扭じ倒した。");
    expect(all).toContain("眼球が眶の外へ出そうになるほど");
    // The narrator's one Latin word stays as printed.
    expect(all).toContain("この平安朝の下人の Sentimentalisme に影響した。");
  });

  it("ends every passage on a sentence, with balanced quotation marks and a card's length", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "ja"), `…${text.slice(-20)}`).toBe(true);
      expect((text.match(/「/g) ?? []).length, text).toBe((text.match(/」/g) ?? []).length);
      expect(text.length).toBeGreaterThanOrEqual(10);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(ZIP))("keeps every sentence of the story, in order", async () => {
    const { aozoraText } = await load<Aozora>("../../../scripts/works/ja/_aozora.mjs");
    const { paragraphs } = await load<Module>("../../../scripts/works/ja/rashomon.mjs");
    expect(bare(texts.join(""))).toBe(bare(paragraphs(aozoraText(readFileSync(ZIP), SHA256)).join("")));
  });
});

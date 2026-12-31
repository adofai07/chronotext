// 鼻, 芥川竜之介 (scripts/works/ja/hana.mjs): checks the built book file directly (public/books/hana.json), so it
// runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=hana --no-catalog
// The boundary and placement reviews may later join neighbouring passages, with nothing between them; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TALE_STAGES, endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/hana.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; paragraphs: (raw: string) => string[] };
type Aozora = { aozoraText: (bytes: Buffer, sha256: string, label?: string) => string };

/** The ZIP the module pins, as the build caches it (the coverage check is skipped without it, e.g. on a fresh clone). */
const ZIP = new URL("../../../.cache/web/aozora/42_ruby_154.zip", import.meta.url);
const SHA256 = "80fe438eb147091a7f3f827583f85ea63304b00a88e6de3d14f2933799036c85";
/** Passages as cut, before any review. */
const AS_CUT = 110;
/** The story's first passage and its last, as cut. */
const FIRST = "禅智内供の鼻と云えば、池の尾で知らない者はない。長さは五六寸あって上唇の上から顋の下まで下っている。";
const LAST = "長い鼻をあけ方の秋風にぶらつかせながら。";
/** The text with its whitespace and quotation marks gone, which a cut may add or take away. */
const bare = (text: string) => text.replace(/[\s「」『』]/g, "");
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("鼻 (hana)", () => {
  it("is one book, cut as the short tales are", () => {
    expect(book.id).toBe("hana");
    expect(book.books).toEqual(["鼻"]);
    // 110 as cut; the reviews may join at most 75% of them (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/ja/hana.mjs")).default;
    expect(work).toMatchObject({
      id: "hana",
      title: "鼻",
      englishTitle: "The Nose",
      language: "ja",
      author: "芥川竜之介",
      category: "novels",
      yearLabel: "1916",
      description: "顔のまん中から五六寸もぶら下がる鼻を苦に病む禅智内供から、短くした鼻をかえって哂われ、一夜で元の長い鼻に戻ってはればれするまで、池の尾の寺の話。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000879/card42.html" },
    });
    expect(work.books.map((b) => b.title)).toEqual(["鼻"]);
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

  it("opens on Zenchi Naigu's famous nose and closes with it swinging in the autumn wind", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    // The date of writing at the foot of the last page is not the story's text.
    expect(texts.join("")).not.toContain("大正五年");
    expect(book.passages[0][1]).toBeLessThanOrEqual(4);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(96);
  });

  it("keeps the text clean: no notation, no colophon, NFC", () => {
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("ja"));
      expect(text).not.toMatch(/[※＃〓\uFDD0-\uFDEF\u0000-\u001F]|^\u3000/);
      expect(text.normalize("NFC")).toBe(text);
    }
  });

  it("keeps a line spoken after a dash with the verb that says it", () => {
    // The story sets speech after ――, and the quotative on the next line: no passage opens with one.
    for (const text of texts) expect(text, text).not.toMatch(/^と(?:云|言|答|申|呟|囁)/);
    passageWith("――痛うはないて。と答えた。");
    passageWith("――もう一度、これを茹でればようござる。と云った。");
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
    const { paragraphs } = await load<Module>("../../../scripts/works/ja/hana.mjs");
    expect(bare(texts.join(""))).toBe(bare(paragraphs(aozoraText(readFileSync(ZIP), SHA256)).join("")));
  });
});

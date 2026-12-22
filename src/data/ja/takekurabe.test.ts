// たけくらべ, 樋口一葉 (scripts/works/ja/takekurabe.mjs): checks the built book file directly
// (public/books/takekurabe.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=takekurabe --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with nothing between them;
// the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/takekurabe.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  parse: (text: string) => { label: string; paragraphs: string[] }[];
  PASSAGE_END: RegExp;
  FINAL: RegExp;
};
type Aozora = { aozoraText: (bytes: Buffer, sha256: string, label?: string) => string };
const work = () => load<Module>("../../../scripts/works/ja/takekurabe.mjs");

/** The ZIP the module pins, as the build caches it (the coverage check is skipped without it, e.g. on a fresh clone). */
const ZIP = new URL("../../../.cache/web/aozora/56041_ruby_54720.zip", import.meta.url);
const SHA256 = "110072c2c31ab39aa189c696ae66f2f5c04cddce709ff82f9cb064b53dcd162c";
/** Passages as cut, before any review: a short work, under the 250 of a full text. */
const AS_CUT = 236;
/** The story's first passage and its last, as cut. */
const FIRST =
  "廻れば大門の見返り柳いと長けれど、お歯ぐろ溝に燈火うつる三階の騒ぎも手に取る如く、明けくれなしの車の行来にはかり知られぬ全盛をうらなひて、大音寺前と名は仏くさけれど、さりとは陽気の町と住みたる人の申き、";
const LAST =
  "誰れの仕業と知るよし無けれど、美登利は何ゆゑとなく懐かしき思ひにて違ひ棚の一輪ざしに入れて淋しく清き姿をめでけるが、聞くともなしに伝へ聞くその明けの日は信如が何がしの学林に袖の色かへぬべき当日なりしとぞ。";

describe("たけくらべ (takekurabe)", () => {
  it("is one book, たけくらべ, a short work", () => {
    expect(book.id).toBe("takekurabe");
    expect(book.books).toEqual(["たけくらべ"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule); a short work keeps at
    // least 100 as cut.
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    expect(AS_CUT).toBeGreaterThanOrEqual(100);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const meta = (await work()).default;
    expect(meta).toMatchObject({
      id: "takekurabe",
      title: "たけくらべ",
      englishTitle: "Child's Play",
      language: "ja",
      author: "樋口一葉",
      category: "novels",
      yearLabel: "1895–1896",
      description:
        "千束神社の祭りに横町組と表町組が張り合う大音寺前の夏から、信如が修業に旅立つ朝の水仙の作り花まで、吉原の傍らに育つ美登利と少年たちの物語。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000064/card56041.html" },
    });
    expect(meta.books.map((b) => b.title)).toEqual(["たけくらべ"]);
    for (const field of [meta.title, meta.author, meta.description, ...book.books, ...book.sections.map(([, label]) => label)]) {
      expect(field, String(field)).not.toMatch(/[A-Za-z]/);
    }
  });

  it("has the sixteen chapters, numbered in Arabic digits, in order", () => {
    expect(book.sections).toEqual(Array.from({ length: 16 }, (_, i) => [0, String(i + 1)]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens at the 大門 of 吉原 and closes on the paper narcissus, within 2% of the ends", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(2);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(98);
  });

  it("ends every passage at the end of a clause, on a 。 or a 、, as 一葉 punctuates", async () => {
    const { PASSAGE_END, FINAL } = await work();
    for (const text of texts) expect(PASSAGE_END.test(text), `…${text.slice(-20)}`).toBe(true);
    // Most end on a sentence, or on a form that closes one (…申き、 …ぞかし、 …べし、).
    const closed = texts.filter((text) => text.endsWith("。") || FINAL.test(text.slice(0, -1)));
    expect(closed.length / texts.length).toBeGreaterThan(0.75);
  });

  it("keeps no notation of 青空文庫 and no placeholder, in NFC, with the old kana as printed", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("ja"));
      expect(text, text).not.toMatch(/[《》｜［］※〓\uE000-\uF8FF\u2063\u2064\u0000-\u001F]/);
      expect(text, text).not.toMatch(/^[\u3000 ]|[\u3000 ]$/);
      expect(text.normalize("NFC")).toBe(text);
      // groupProse's lengths, which the dynamic programming keeps to.
      expect(text.length).toBeGreaterThanOrEqual(20);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    for (const kept of ["疷", "灵", "鬂", "咡", "思ひやるべし"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(ZIP))("keeps every clause of the story, in order", async () => {
    const { aozoraText } = await load<Aozora>("../../../scripts/works/ja/_aozora.mjs");
    const { parse } = await work();
    expect(all).toBe(parse(aozoraText(readFileSync(ZIP), SHA256)).flatMap((section) => section.paragraphs).join(""));
  });
});

// 藪の中, 芥川竜之介 (scripts/works/ja/yabu-no-naka.mjs): checks the built book file directly
// (public/books/yabu-no-naka.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=yabu-no-naka --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a testimony, with nothing between
// them; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/yabu-no-naka.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PASSAGE_END: RegExp;
  testimonies: (raw: string) => { label: string; paragraphs: string[] }[];
};
type Aozora = { aozoraText: (bytes: Buffer, sha256: string, label?: string) => string; isBreak: (paragraph: string) => boolean };
const work = await load<Module>("../../../scripts/works/ja/yabu-no-naka.mjs");

/** The ZIP the module pins, as the build caches it (the coverage check is skipped without it, e.g. on a fresh clone). */
const ZIP = new URL("../../../.cache/web/aozora/179_ruby_168.zip", import.meta.url);
const SHA256 = "8279eab097463fa582503f2e5af15ead91068879e3ebebddcaebed20a3181770";
/** Passages as cut, before any review. */
const AS_CUT = 161;
/** The story's first passage and its last, as cut. */
const FIRST = "さようでございます。あの死骸を見つけたのは、わたしに違いございません。";
const LAST = "おれはそれぎり永久に、中有の闇へ沈んでしまった。………";
/** The seven testimonies, under their headings as printed, and how each opens. */
const TESTIMONIES: [string, string][] = [
  ["検非違使に問われたる木樵りの物語", "さようでございます。"],
  ["検非違使に問われたる旅法師の物語", "あの死骸の男には、確かに昨日遇って居ります。"],
  ["検非違使に問われたる放免の物語", "わたしが搦め取った男でございますか？"],
  ["検非違使に問われたる媼の物語", "はい、あの死骸は手前の娘が、片附いた男でございます。"],
  ["多襄丸の白状", "あの男を殺したのはわたしです。"],
  ["清水寺に来れる女の懺悔", "――その紺の水干を着た男は、わたしを手ごめにしてしまうと、"],
  ["巫女の口を借りたる死霊の物語", "――盗人は妻を手ごめにすると、"],
];
/** The text with its whitespace and quotation marks gone, which a cut may add or take away. */
const bare = (text: string) => text.replace(/[\s「」『』]/g, "");
/** The passages of a testimony. */
const passagesIn = (label: string) => book.passages.filter(([s]) => book.sections[s][1] === label).map(([, , text]) => text);

describe("藪の中 (yabu-no-naka)", () => {
  it("is one book, cut as the short tales are", () => {
    expect(book.id).toBe("yabu-no-naka");
    expect(book.books).toEqual(["藪の中"]);
    // 161 as cut; the reviews may join at most 75% of them (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", () => {
    expect(work.default).toMatchObject({
      id: "yabu-no-naka",
      title: "藪の中",
      englishTitle: "In a Grove",
      language: "ja",
      author: "芥川竜之介",
      category: "novels",
      yearLabel: "1922",
      description: "藪の中で死骸を見つけた木樵りの物語から、巫女の口を借りた死霊の物語まで、一つの殺しをめぐって食い違う七つの証言。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000879/card179.html" },
    });
    expect(work.default.books.map((b) => b.title)).toEqual(["藪の中"]);
    for (const field of [work.default.title, work.default.author, work.default.description, ...book.books, ...book.sections.map(([, label]) => label)]) {
      expect(field, String(field)).not.toMatch(/[A-Za-z]/);
    }
  });

  it("cites each testimony by its heading, in order, and opens each where the print does", () => {
    expect(book.sections).toEqual(TESTIMONIES.map(([label]) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    for (const [label, opening] of TESTIMONIES) expect(passagesIn(label)[0].startsWith(opening), label).toBe(true);
  });

  it("opens with the woodcutter who found the body and closes with the dead man sinking into the dark", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    // The row of × after the old woman's testimony and the date of writing are not the story's text.
    expect(texts.join("")).not.toMatch(/×|大正十年/);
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

  it("keeps each direction in （…） after the words it describes, never opening a passage", () => {
    for (const text of texts) expect(text, text).not.toMatch(/^（[^（）。！？]+）/);
    // Three testimonies close on one.
    expect(passagesIn("検非違使に問われたる媼の物語").at(-1)).toMatch(/壻ばかりか、娘までも………（跡は泣き入りて言葉なし）$/);
    expect(passagesIn("多襄丸の白状").at(-1)).toMatch(/どうか極刑に遇わせて下さい。（昂然たる態度）$/);
    expect(passagesIn("清水寺に来れる女の懺悔").at(-1)).toMatch(/一体わたしは、――わたしは、――（突然烈しき歔欷）$/);
    // One set inside a paragraph goes with the sentence before it too.
    expect(texts.filter((text) => text.includes("これも自慢にはなりますまい。（寂しき微笑）"))).toHaveLength(1);
  });

  it("ends every passage on a sentence or a direction after one, with balanced quotation marks and a card's length", () => {
    for (const text of texts) {
      expect(work.PASSAGE_END.test(text.trim()), `…${text.slice(-20)}`).toBe(true);
      expect((text.match(/「/g) ?? []).length, text).toBe((text.match(/」/g) ?? []).length);
      expect(text.length).toBeGreaterThanOrEqual(10);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    expect(new Set(texts).size).toBe(texts.length);
    // The work's rule adds only the direction: without it, the passages ending on one are the only ones the
    // Japanese rule would count as cut.
    const cut = texts.filter((text) => !endsComplete(text.trim(), "ja"));
    for (const text of cut) expect(text, text).toMatch(/（[^（）。！？]+）$/);
  });

  it.skipIf(!existsSync(ZIP))("keeps every sentence of every testimony, in order", async () => {
    const { aozoraText, isBreak } = await load<Aozora>("../../../scripts/works/ja/_aozora.mjs");
    const source = work.testimonies(aozoraText(readFileSync(ZIP), SHA256));
    for (const { label, paragraphs } of source) {
      expect(bare(passagesIn(label).join("")), label).toBe(bare(paragraphs.filter((p) => !isBreak(p)).join("")));
    }
  });
});

// 蜘蛛の糸, 芥川竜之介 (scripts/works/ja/kumo-no-ito.mjs): checks the built book file directly
// (public/books/kumo-no-ito.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=kumo-no-ito --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a part, with nothing between them;
// the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/kumo-no-ito.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; parts: (raw: string) => { label: string; paragraphs: string[] }[] };
type Aozora = { aozoraText: (bytes: Buffer, sha256: string, label?: string) => string };

/** The ZIP the module pins, as the build caches it (the coverage check is skipped without it, e.g. on a fresh clone). */
const ZIP = new URL("../../../.cache/web/aozora/92_ruby_164.zip", import.meta.url);
const SHA256 = "3b9990dc830f79346242db7f37969a1c2c7dbb7fb9abe9915e8c89c83f8628c9";
/** Passages as cut, before any review. */
const AS_CUT = 46;
/** The story's first passage and its last, as cut. */
const FIRST = "ある日の事でございます。御釈迦様は極楽の蓮池のふちを、独りでぶらぶら御歩きになっていらっしゃいました。";
const LAST = "極楽ももう午に近くなったのでございましょう。";
/** The text with its whitespace and quotation marks gone, which a cut may add or take away. */
const bare = (text: string) => text.replace(/[\s「」『』]/g, "");
/** The passages of a part. */
const passagesIn = (label: string) => book.passages.filter(([s]) => book.sections[s][1] === label).map(([, , text]) => text);

describe("蜘蛛の糸 (kumo-no-ito)", () => {
  it("is one book, cut as the short tales are", () => {
    expect(book.id).toBe("kumo-no-ito");
    expect(book.books).toEqual(["蜘蛛の糸"]);
    // 46 as cut; the reviews may join at most 75% of them (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/ja/kumo-no-ito.mjs")).default;
    expect(work).toMatchObject({
      id: "kumo-no-ito",
      title: "蜘蛛の糸",
      englishTitle: "The Spider's Thread",
      language: "ja",
      author: "芥川竜之介",
      category: "fairy-tales-kids",
      yearLabel: "1918",
      description: "極楽の蓮池のふちで御釈迦様が地獄の底へ蜘蛛の糸を下ろしてから、糸が切れて元の地獄へ落ちた犍陀多を悲しそうに見届けるまで、『赤い鳥』に寄せた童話。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000879/card92.html" },
    });
    expect(work.books.map((b) => b.title)).toEqual(["蜘蛛の糸"]);
    for (const field of [work.title, work.author, work.description, ...book.books, ...book.sections.map(([, label]) => label)]) {
      expect(field, String(field)).not.toMatch(/[A-Za-z]/);
    }
  });

  it("cites the story's three parts (一, 二, 三) as 1, 2 and 3, in order", () => {
    expect(book.sections).toEqual(["1", "2", "3"].map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // Each part opens where the print starts it: in paradise, in the pool of blood, in paradise again.
    expect(passagesIn("2")[0]).toMatch(/^こちらは地獄の底の血の池で、/);
    expect(passagesIn("3")[0]).toMatch(/^御釈迦様は極楽の蓮池のふちに立って、/);
    expect(passagesIn("2").at(-1)).toMatch(/月も星もない空の中途に、短く垂れているばかりでございます。$/);
  });

  it("opens with the Buddha walking by the lotus pond and closes on noon in paradise", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    // The date of writing at the foot of the last page is not the story's text.
    expect(texts.join("")).not.toContain("大正七年");
    // The reviews join the opening paragraph whole, a tenth of the tale, so its midpoint is near 5%.
    expect(book.passages[0][1]).toBeLessThanOrEqual(5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(95);
  });

  it("keeps the text clean: no notation, no colophon, NFC, the 外字 resolved", () => {
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("ja"));
      expect(text).not.toMatch(/[※＃〓\uFDD0-\uFDEF\u0000-\u001F]|^\u3000/);
      expect(text.normalize("NFC")).toBe(text);
    }
    // 犍陀多's first character is a 外字 (第3水準1-87-71), seventeen times.
    expect((texts.join("").match(/犍陀多/g) ?? []).length).toBe(17);
  });

  it("ends every passage on a sentence, with balanced quotation marks and a card's length", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "ja"), `…${text.slice(-20)}`).toBe(true);
      expect((text.match(/「/g) ?? []).length, text).toBe((text.match(/」/g) ?? []).length);
      expect(text.length).toBeGreaterThanOrEqual(10);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    expect(new Set(texts).size).toBe(texts.length);
    // Kandata's cry stays whole with the verb that says it.
    expect(texts.filter((text) => text.includes("「こら、罪人ども。この蜘蛛の糸は己のものだぞ。お前たちは一体誰に尋いて、のぼって来た。下りろ。下りろ。」と喚きました。"))).toHaveLength(1);
  });

  it.skipIf(!existsSync(ZIP))("keeps every sentence of the story, in order", async () => {
    const { aozoraText } = await load<Aozora>("../../../scripts/works/ja/_aozora.mjs");
    const { parts } = await load<Module>("../../../scripts/works/ja/kumo-no-ito.mjs");
    const source = parts(aozoraText(readFileSync(ZIP), SHA256));
    for (const { label, paragraphs } of source) expect(bare(passagesIn(label).join("")), label).toBe(bare(paragraphs.join("")));
  });
});

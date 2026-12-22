// 地獄変, 芥川竜之介 (scripts/works/ja/jigokuhen.mjs): checks the built book file directly
// (public/books/jigokuhen.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=jigokuhen --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a part, with nothing between them;
// the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/jigokuhen.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; parts: (raw: string) => { label: string; paragraphs: string[] }[] };
type Aozora = { aozoraText: (bytes: Buffer, sha256: string, label?: string) => string };

/** The ZIP the module pins, as the build caches it (the coverage check is skipped without it, e.g. on a fresh clone). */
const ZIP = new URL("../../../.cache/web/aozora/60_ruby_821.zip", import.meta.url);
const SHA256 = "7294e1e4f3e20d3fc5eac0eeb94859fa97fd6fc13ed424b6cb56224079debefb";
/** Passages as cut, before any review. */
const AS_CUT = 227;
/** The story's first passage and its last, as cut. */
const FIRST =
  "堀川の大殿様のやうな方は、これまでは固より、後の世には恐らく二人とはいらつしやいますまい。噂に聞きますと、あの方の御誕生になる前には、大威徳明王の御姿が御母君の夢枕にお立ちになつたとか申す事でございますが、兎に角御生れつきから、並々の人間とは御違ひになつてゐたやうでございます。";
const LAST = "屍骸は今でもあの男の家の跡に埋まつて居ります。尤も小さな標の石は、その後何十年かの雨風に曝されて、とうの昔誰の墓とも知れないやうに、苔蒸してゐるにちがひございません。";
/** The text with its whitespace and quotation marks gone, which a cut may add or take away. */
const bare = (text: string) => text.replace(/[\s「」『』]/g, "");
/** The passages of a part. */
const passagesIn = (label: string) => book.passages.filter(([s]) => book.sections[s][1] === label).map(([, , text]) => text);

describe("地獄変 (jigokuhen)", () => {
  it("is one book, a short work of fewer than 250 passages", () => {
    expect(book.id).toBe("jigokuhen");
    expect(book.books).toEqual(["地獄変"]);
    // 227 as cut; the reviews may join at most 60% of them (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/ja/jigokuhen.mjs")).default;
    expect(work).toMatchObject({
      id: "jigokuhen",
      title: "地獄変",
      englishTitle: "Hell Screen",
      language: "ja",
      author: "芥川竜之介",
      category: "novels",
      yearLabel: "1918",
      description: "堀川の大殿様の噂話から、燃え上がる車の中の娘を写して地獄変の屏風を描き上げた良秀が縊れ死ぬまで、大殿様に仕えた者が語る屏風の由来。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000879/card60.html" },
    });
    expect(work.books.map((b) => b.title)).toEqual(["地獄変"]);
    for (const field of [work.title, work.author, work.description, ...book.books, ...book.sections.map(([, label]) => label)]) {
      expect(field, String(field)).not.toMatch(/[A-Za-z]/);
    }
  });

  it("cites the twenty parts (一 … 二十) as 1 to 20, in order", () => {
    expect(book.sections).toEqual(Array.from({ length: 20 }, (_, i) => [0, String(i + 1)]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // Each part opens where the print starts it.
    expect(passagesIn("2")[0]).toMatch(/^良秀と申しましたら、/);
    expect(passagesIn("20")[0]).toMatch(/^その夜雪解の御所で、/);
  });

  it("opens with the Lord of Horikawa and closes on 良秀's mossy grave", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    // The date of writing at the foot of the last page is not the story's text.
    expect(texts.join("")).not.toContain("大正七年");
    expect(book.passages[0][1]).toBeLessThanOrEqual(2);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(98);
  });

  it("keeps the 底本's historical kana and its くの字点, and resolves the 外字", () => {
    const all = texts.join("");
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("ja"));
      expect(text).not.toMatch(/[※＃〓／＼\uFDD0-\uFDEF\u0000-\u001F]|^\u3000/);
      expect(text.normalize("NFC")).toBe(text);
    }
    expect(all).toContain("夜な〳〵現はれると云ふ噂");
    expect((all.match(/〳〵/g) ?? []).length).toBeGreaterThan(20);
    // 﨟 (U+FA1F) has no decomposition, so NFC keeps it; 𨋳 is outside the BMP.
    expect(all).toMatch(/上﨟/);
    expect(all).toContain("𨋳");
    // Both spellings of 堀川 stay, as the 底本 prints them.
    expect(all).toContain("堀河");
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

  it.skipIf(!existsSync(ZIP))("keeps every sentence of every part, in order", async () => {
    const { aozoraText } = await load<Aozora>("../../../scripts/works/ja/_aozora.mjs");
    const { parts } = await load<Module>("../../../scripts/works/ja/jigokuhen.mjs");
    for (const { label, paragraphs } of parts(aozoraText(readFileSync(ZIP), SHA256))) {
      expect(bare(passagesIn(label).join("")), label).toBe(bare(paragraphs.join("")));
    }
  });
});

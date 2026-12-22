// 蟹工船, 小林多喜二 (scripts/works/ja/kanikosen.mjs): checks the built book file directly (public/books/kanikosen.json),
// so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=kanikosen --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with nothing between them
// (or the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/kanikosen.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  parse: (text: string) => { label: string; paragraphs: string[] }[];
};
type Aozora = { aozoraText: (bytes: Buffer, sha256: string, label?: string) => string };

/** The ZIP the module pins, as the build caches it (the coverage check is skipped without it, e.g. on a fresh clone). */
const ZIP = new URL("../../../.cache/web/aozora/1465_ruby_16804.zip", import.meta.url);
const SHA256 = "16eb0c4c83b3930818a70cefa78978b490d536de6cc52d19d30e2bcaf6b363a4";
/** Passages as cut, before any review. */
const AS_CUT = 625;
/** The novel's first passage and its last, as cut. */
const FIRST =
  "「おい地獄さ行ぐんだで！」二人はデッキの手すりに寄りかかって、蝸牛が背のびをしたように延びて、海を抱え込んでいる函館の街を見ていた。――漁夫は指元まで吸いつくした煙草を唾と一緒に捨てた。巻煙草はおどけたように、色々にひっくりかえって、高い船腹をすれずれに落ちて行った。";
const LAST = "――この一篇は、「殖民地に於ける資本主義侵入史」の一頁である。";
/** The text without whitespace, quotation marks or （） (a cut may add marks; line marks and breaks are layout). */
const bare = (text: string) => text.replace(/[\s\u2063\u2064\uE000-\uE002「」『』（）]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("蟹工船 (kanikosen)", () => {
  it("is one book, 蟹工船", () => {
    expect(book.id).toBe("kanikosen");
    expect(book.books).toEqual(["蟹工船"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/ja/kanikosen.mjs")).default;
    expect(work).toMatchObject({
      id: "kanikosen",
      title: "蟹工船",
      englishTitle: "The Crab Cannery Ship",
      language: "ja",
      author: "小林多喜二",
      category: "novels",
      yearLabel: "1929",
      description: "函館の港を出る博光丸から、監督に抗してストライキに立ち上がる漁夫と雑夫まで、カムサツカの海の蟹工船で酷使される労働者を描いたプロレタリア小説。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000156/card1465.html" },
    });
    expect(work.books.map((b) => b.title)).toEqual(["蟹工船"]);
    for (const field of [work.title, work.author, work.description, ...book.books, ...book.sections.map(([, label]) => label)]) {
      expect(field, String(field)).not.toMatch(/[A-Za-z]/);
    }
  });

  it("has the ten chapters, numbered in Arabic digits, and the 附記, in order", () => {
    expect(book.sections).toEqual([...Array.from({ length: 10 }, (_, i) => String(i + 1)), "附記"].map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on the deck at Hakodate and closes on the author's last sentence, without the closing date", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(all).not.toContain("一九二九・三・三〇");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the students' chart in 八, drawn with lines and arrows", () => {
    expect(all).not.toContain("発案（責任者の図）");
    expect(all).not.toMatch(/[｜│┐┌┘└→←]/);
    // The sentences on either side of it stay.
    passageWith("紙に何か書いていた。――それは学生の「発案」だった。");
    passageWith("学生はどんなもんだいと云った。");
  });

  it("keeps the songs, notices and lists on their own lines, set off from the prose", () => {
    passageWith("…………\n床とれの、\nこちら向けえの、\n口すえの、\n足をからめの、\n気をやれの、\nホンに、つとめはつらいもの。");
    passageWith("………………………………\nおそそにかつれて困っている、\n三銭切手でとどくなら、\nおそそ罐詰で送りたい――かッ！");
    // A notice stays whole, with the sentence it stands in (…誤字沢山で、［the notice］と、書いた紙が…).
    passageWith("誤字沢山で、\n雑夫、宮口を発見せるものには、バット二つ、手拭一本を、賞与としてくれるべし。\n浅川監督。\nと、書いた紙が");
    passageWith("いやしくも監督に対し、少しの反抗を示すときは銃殺されるものと思うべし。\n浅川監督\n雑夫長\nこの大きなビラが工場の降り口に貼られた。");
    passageWith("一、飯のことで文句を云うものは、偉い人間になれぬ。\n一、一粒の米を大切にせよ。血と汗の賜物なり。\n一、不自由と苦しさに耐えよ。");
    passageWith("この後のことについて、二、三附け加えて置こう。\nイ、二度目の、完全な「サボ」は、");
    // Every other line break opens a line of the print: no space or empty line around one.
    for (const text of texts) expect(text, text).not.toMatch(/[^\S\n]\n|\n[^\S\n]|\n$|^\n/);
  });

  it("keeps no notation of 青空文庫 and no placeholder, in NFC", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("ja"));
      expect(text, text).not.toMatch(/[《》｜［］※〓\uE000-\uF8FF\u2063\u2064\u0000-\u0009\u000B-\u001F]/);
      expect(text, text).not.toMatch(/^[\u3000 ]|[\u3000 ]$/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(5);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    // The 外字, through JIS X 0213: 二の字点 and the double marks of the radio messages.
    expect(all).toContain("〻");
    expect(all).toMatch(/[‼⁈⁉]/);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, as Japanese ends one, with its quotation marks and brackets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "ja"))).toEqual([]);
    const count = (text: string, mark: string) => text.split(mark).length - 1;
    expect(texts.filter((text) => count(text, "（") !== count(text, "）") || count(text, "『") !== count(text, "』"))).toEqual([]);
    // The narrator's note on the unions, two sentences in （…）, stays whole.
    passageWith("（函館の労働組合は蟹工船、カムサツカ行の漁夫のなかに組織者を入れることに死物狂いになっていた。青森、秋田の組合などとも連絡をとって。――それを何より恐れていた）");
    // But one: the fisherman's report of the officers' talk runs on into a second paragraph after an aside, and
    // the print closes only the second (…円るくしてみせた） / 「皆の話を聞いていると、…」).
    const unpaired = texts.filter((text) => (text.match(/「/g) ?? []).length !== (text.match(/」/g) ?? []).length);
    expect(unpaired).toHaveLength(1);
    expect(unpaired[0]).toContain("（拇指と人差指で円るくしてみせた）\n「皆の話を聞いていると、");
  });

  it.skipIf(!existsSync(ZIP))("keeps every sentence of the novel, in order", async () => {
    const { aozoraText } = await load<Aozora>("../../../scripts/works/ja/_aozora.mjs");
    const { parse } = await load<Module>("../../../scripts/works/ja/kanikosen.mjs");
    const source = parse(aozoraText(readFileSync(ZIP), SHA256)).flatMap((section) => section.paragraphs.filter((p) => !p.startsWith("\u001E")));
    expect(bare(all)).toBe(bare(source.join("")));
  });
});

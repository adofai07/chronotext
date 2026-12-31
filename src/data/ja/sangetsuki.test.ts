// 山月記, 中島敦 (scripts/works/ja/sangetsuki.mjs): checks the built book file directly
// (public/books/sangetsuki.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=sangetsuki --no-catalog
// The boundary and placement reviews may later join neighbouring passages, with nothing between them, or with the
// line break the cut took out (a unit's joinBefore); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TALE_STAGES, endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/sangetsuki.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; paragraphs: (raw: string) => string[] };
type Aozora = { aozoraText: (bytes: Buffer, sha256: string, label?: string) => string };

/** The ZIP the module pins, as the build caches it (the coverage check is skipped without it, e.g. on a fresh clone). */
const ZIP = new URL("../../../.cache/web/aozora/624_ruby_5668.zip", import.meta.url);
const SHA256 = "15ddcdd4e7f55c985eb4b5f4ce41f519c8b37ce4c288624f31a46f08dcbe84f9";
/** Passages as cut, before any review. */
const AS_CUT = 113;
/** The story's first passage and its last, as cut. */
const FIRST = "隴西の李徴は博学才穎、天宝の末年、若くして名を虎榜に連ね、ついで江南尉に補せられたが、性、狷介、自ら恃むところ頗る厚く、賤吏に甘んずるを潔しとしなかった。";
const LAST = "虎は、既に白く光を失った月を仰いで、二声三声咆哮したかと思うと、又、元の叢に躍り入って、再びその姿を見なかった。";
/** 李徴's poem, one line to a line. */
const POEM = "偶因狂疾成殊類　災患相仍不可逃\n今日爪牙誰敢敵　当時声跡共相高\n我為異物蓬茅下　君已乗軺気勢豪\n此夕渓山対明月　不成長嘯但成嘷";
/** The text with its whitespace, quotation marks and the module's line marks gone, which a cut may add or take away. */
const bare = (text: string) => text.replace(/[\s「」『』\u001D\u001F]/g, "");
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("山月記 (sangetsuki)", () => {
  it("is one book, cut as the short tales are", () => {
    expect(book.id).toBe("sangetsuki");
    expect(book.books).toEqual(["山月記"]);
    // 113 as cut; the reviews may join at most 75% of them (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/ja/sangetsuki.mjs")).default;
    expect(work).toMatchObject({
      id: "sangetsuki",
      title: "山月記",
      englishTitle: "The Moon over the Mountain",
      language: "ja",
      author: "中島敦",
      category: "novels",
      yearLabel: "1942",
      description: "詩名を求めて官を退き、発狂して姿を消した李徴から、虎となって旧友袁傪に己の詩と半生を語り、白く光を失った月に咆えて叢へ躍り入るまで、唐の『人虎伝』に取った物語。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000119/card624.html" },
    });
    expect(work.books.map((b) => b.title)).toEqual(["山月記"]);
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

  it("opens on 李徴 of 隴西 and closes with the tiger roaring at the fading moon", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(4);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(96);
  });

  it("keeps the text clean: no notation, no colophon, NFC, the 外字 resolved", () => {
    const all = texts.join("");
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("ja"));
      expect(text).not.toMatch(/[※＃〓\uFDD0-\uFDEF\u0000-\u0009\u000B-\u001F]|^[\u3000\n]|\n$/);
      expect(text.normalize("NFC")).toBe(text);
    }
    // 傪 (in 袁傪), 虢, 軺 and 嘷 are 外字, resolved through JIS X 0213.
    expect((all.match(/袁傪/g) ?? []).length).toBe(18);
    expect(all).toContain("故山、虢略に帰臥し");
    expect(all).toContain("彼等は未だ虢略にいる。");
  });

  it("keeps 李徴's poem whole, one line to a line, set off from the prose", () => {
    // The poem ends in no punctuation, so the sentence after it is always in its passage.
    expect(passageWith(POEM)).toContain(`その詩に言う。\n${POEM}\n時に、残月、光冷やかに、`);
    // Line breaks stand only in and around the poem.
    expect(texts.filter((text) => text.includes("\n"))).toHaveLength(1);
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
    const { paragraphs } = await load<Module>("../../../scripts/works/ja/sangetsuki.mjs");
    expect(bare(texts.join(""))).toBe(bare(paragraphs(aozoraText(readFileSync(ZIP), SHA256)).join("")));
  });
});

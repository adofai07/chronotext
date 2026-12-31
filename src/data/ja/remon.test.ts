// 檸檬, 梶井基次郎 (scripts/works/ja/remon.mjs): checks the built book file directly (public/books/remon.json), so it
// runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=remon --no-catalog
// The boundary and placement reviews may later join neighbouring passages, with nothing between them; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TALE_STAGES, endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/remon.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; paragraphs: (raw: string) => string[] };
type Aozora = { aozoraText: (bytes: Buffer, sha256: string, label?: string) => string };

/** The ZIP the module pins, as the build caches it (the coverage check is skipped without it, e.g. on a fresh clone). */
const ZIP = new URL("../../../.cache/web/aozora/424_ruby_19825.zip", import.meta.url);
const SHA256 = "c1bf570b1852ad970329c35a671cc5dfeca623ac721d81518a0bb98701fdcf1d";
/** Passages as cut, before any review. */
const AS_CUT = 91;
/** The story's first passage and its last, as cut. */
const FIRST = "えたいの知れない不吉な塊が私の心を始終圧えつけていた。";
const LAST = "そして私は活動写真の看板画が奇体な趣きで街を彩っている京極を下って行った。";
/** The text with its whitespace and quotation marks gone, which a cut may add or take away. */
const bare = (text: string) => text.replace(/[\s「」『』]/g, "");

describe("檸檬 (remon)", () => {
  it("is one book, cut as the short tales are", () => {
    expect(book.id).toBe("remon");
    expect(book.books).toEqual(["檸檬"]);
    // 91 as cut; the reviews may join at most 75% of them (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/ja/remon.mjs")).default;
    expect(work).toMatchObject({
      id: "remon",
      title: "檸檬",
      englishTitle: "Lemon",
      language: "ja",
      author: "梶井基次郎",
      category: "novels",
      yearLabel: "1925",
      description: "不吉な塊に心を圧えつけられて京都の街を浮浪する「私」から、丸善の画本を積んだ城の頂きに檸檬を据えて外へ出るまで、寺町の果物屋で買った一顆の檸檬の話。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000074/card424.html" },
    });
    expect(work.books.map((b) => b.title)).toEqual(["檸檬"]);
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

  it("opens on the ominous lump and closes walking down 京極", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(4);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(96);
  });

  it("keeps the text clean: no notation, no colophon, NFC, the 外字 resolved", () => {
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("ja"));
      expect(text).not.toMatch(/[※＃〓\uFDD0-\uFDEF\u0000-\u001F]|^\u3000/);
      expect(text.normalize("NFC")).toBe(text);
    }
    // 𤄃 (U+24103), the one 外字, from its JIS X 0213 position.
    expect(texts.join("")).toContain("美的装束をして街を𤄃歩した詩人");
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
    const { paragraphs } = await load<Module>("../../../scripts/works/ja/remon.mjs");
    expect(bare(texts.join(""))).toBe(bare(paragraphs(aozoraText(readFileSync(ZIP), SHA256)).join("")));
  });
});

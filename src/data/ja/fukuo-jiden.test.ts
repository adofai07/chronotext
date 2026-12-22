// 福翁自伝, 福沢諭吉 (scripts/works/ja/fukuo-jiden.mjs): checks the built book file directly
// (public/books/fukuo-jiden.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=fukuo-jiden --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with nothing between them
// (or the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/fukuo-jiden.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  parse: (text: string) => { label: string; paragraphs: string[] }[];
  CHAPTERS: string[];
  GAIJI: Record<string, string>;
  CUT_LIMIT: number;
};
type Aozora = { aozoraText: (bytes: Buffer, sha256: string, label?: string) => string };
const work = () => load<Module>("../../../scripts/works/ja/fukuo-jiden.mjs");

/** The ZIP the module pins, as the build caches it (the coverage check is skipped without it, e.g. on a fresh clone). */
const ZIP = new URL("../../../.cache/web/aozora/1864_ruby_61551.zip", import.meta.url);
const SHA256 = "95e83c5327f1d964ea181a0584e2829fc3662a52ddf4ec7691e81abf56f04dd7";
/** Passages as cut, before any review. */
const AS_CUT = 1630;
/** The memoir's first passage and its last, as cut. */
const FIRST =
  "福澤諭吉の父は豊前中津奥平藩の士族福澤百助、母は同藩士族、橋本浜右衛門の長女、名を於順と申し、父の身分はヤット藩主に定式の謁見が出来ると云うのですから足軽よりは数等宜しいけれども士族中の下級、今日で云えば先ず判任官の家でしょう。";
const LAST = "人は老しても無病なる限りは唯安閑としては居られず、私も今の通りに健全なる間は身に叶う丈けの力を尽す積です。";
/** The text with its whitespace gone (line marks and breaks are layout; no quotation mark is added or taken away). */
const bare = (text: string) => text.replace(/[\s\u2063\u2064\uE000-\uE002]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("福翁自伝 (fukuo-jiden)", () => {
  it("is one book, 福翁自伝", () => {
    expect(book.id).toBe("fukuo-jiden");
    expect(book.books).toEqual(["福翁自伝"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const meta = (await work()).default;
    expect(meta).toMatchObject({
      id: "fukuo-jiden",
      title: "福翁自伝",
      englishTitle: "The Autobiography of Yukichi Fukuzawa",
      language: "ja",
      author: "福沢諭吉",
      category: "memoirs-letters",
      yearLabel: "1898–1899",
      description:
        "中津の下級士族の家に育った幼少の時から、長崎と大阪での蘭学修業、幕府使節に随っての欧米行、維新と慶應義塾を経て老余の半生まで、福沢諭吉が自ら語った一代記。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000296/card1864.html" },
    });
    expect(meta.books.map((b) => b.title)).toEqual(["福翁自伝"]);
    for (const field of [meta.title, meta.author, meta.description, ...book.books, ...book.sections.map(([, label]) => label)]) {
      expect(field, String(field)).not.toMatch(/[A-Za-z]/);
    }
  });

  it("is cited by its fifteen chapters and the 窓見出し under them, in order", async () => {
    const { CHAPTERS } = await work();
    const labels = book.sections.map(([, label]) => label);
    expect(labels).toHaveLength(250);
    expect(labels.slice(0, 3)).toEqual(["幼少の時", "幼少の時\u3000兄弟五人中津の風に合わず", "幼少の時\u3000儒教主義の教育"]);
    expect(labels.at(-1)).toBe("老余の半生\u3000人間の慾に際限なし");
    expect(labels).toContain("長崎遊学\u3000長崎に居ること難し");
    // Each label is its chapter, alone or with one 窓見出し, and the chapters come in order.
    const chapters = labels.map((label) => label.split("\u3000")[0]);
    expect([...new Set(chapters)]).toEqual(CHAPTERS);
    for (const label of labels) expect(label.split("\u3000").length, label).toBeLessThanOrEqual(2);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens with his father and closes on his last wishes, without 石河幹明's preface or the closing mark", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    // (Fukuzawa names 石河幹明 himself, among the paper's writers, so only the preface's signature is looked for.)
    for (const left of ["時事新報社\u3000石河幹明\u3000記", "慶應義塾の社中にては", "福翁自伝\u3000終"]) expect(all, left).not.toContain(left);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps the words restored from the manuscript without the editor's brackets, and the 割り注 inline", () => {
    for (const restored of ["下男が一人ある。所で動もすると", "本国に来て見れば自から公明正大", "私は能く糺問所の有"]) passageWith(restored);
    expect(all).not.toMatch(/[〔〕]/);
    passageWith("竹内下野守（正使）松平石見守（副使）京極能登守（御目付）");
    // No passage cuts a 割り注 or any other （…）: a long sentence is cut at a comma outside them.
    for (const text of texts) expect(count(text, /（/g), text).toBe(count(text, /）/g));
    // The poems he wrote keep their lines.
    passageWith("誰道名優伎絶倫\n先生遊戯事尤新\n春風五十独醒客\n却作梨園一酔人\nと云う詩が出来ました。");
  });

  it("writes the small ヲ and ヰ full size, as no font of the reader has them", async () => {
    const { GAIJI } = await work();
    expect(GAIJI).toEqual({ 小書き片仮名ヲ: "ヲ", 小書き片仮名ヰ: "ヰ", "「弋＋頁」": "貳" });
    for (const word of ["ロシフヲルト", "カリフヲルニヤ", "ウヰルモット", "ウヰスキー"]) expect(all, word).toContain(word);
    expect(all).not.toMatch(/[\u{1B164}\u{1B166}]/u);
  });

  it("keeps the speech marks as the 1899 book prints them: an opening 「 that is seldom closed", () => {
    // 306 「 and 14 」, all of them the text's: none is added to close or reopen a speech across passages.
    expect(count(all, /「/g)).toBe(306);
    expect(count(all, /」/g)).toBe(14);
    expect(all).not.toContain("「「");
  });

  it("keeps no notation of 青空文庫 and no placeholder, in NFC", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("ja"));
      expect(text, text).not.toMatch(/[《》｜［］※〓\uE000-\uF8FF\u2063\u2064\u0000-\u0009\u000B-\u001F]/);
      expect(text, text).not.toMatch(/^[\u3000 ]|[\u3000 ]$|[^\S\n]\n|\n[^\S\n]/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(5);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    // 外字 through JIS X 0213 and code points (𧘕 and 𧘔 are outside the BMP).
    for (const kept of ["磠", "ㇵ", "𧘕", "𧘔", "瘃"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends a passage inside a sentence only at a comma of one longer than a card, within the work's own limit", async () => {
    const { CUT_LIMIT } = await work();
    const cut = texts.filter((text) => !endsComplete(text.trim(), "ja"));
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    for (const text of cut) expect(text.endsWith("、"), `…${text.slice(-30)}`).toBe(true);
    // The longest, the advice to the 中津 domain to sell its arms (1,037 characters), is kept in four passages.
    passageWith("今この中津藩には小銃もあれば大砲もあり、");
    passageWith("所謂一挙両全の策であるから爾う遣りなさいと云た。");
  });

  it.skipIf(!existsSync(ZIP))("keeps every sentence of the memoir, in order", async () => {
    const { aozoraText } = await load<Aozora>("../../../scripts/works/ja/_aozora.mjs");
    const { parse } = await work();
    const source = parse(aozoraText(readFileSync(ZIP), SHA256)).flatMap((section) => section.paragraphs.filter((p) => !p.startsWith("\u001E")));
    expect(bare(all)).toBe(bare(source.join("")));
  });
});

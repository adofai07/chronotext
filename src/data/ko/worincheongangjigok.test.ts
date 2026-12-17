// 월인천강지곡 상권, 세종: checks the built book file directly (public/books/worincheongangjigok.json), so it runs before
// the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=worincheongangjigok --no-catalog
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/worincheongangjigok.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const count = (text: string, needle: string) => text.split(needle).length - 1;
/** 其n: one section per song, labelled with its number, and one passage each (the boundary review joins only within a section). */
const song = (n: number) => {
  const passages = book.passages.filter(([s]) => book.sections[s][1] === String(n)).map(([, , text]) => text);
  expect(passages, `其${n}`).toHaveLength(1);
  return passages[0];
};

type Entry = [string, string, number?];
type Song = { n: number; lines: { text: string }[] };
type Module = {
  default: { id: string; title: string; englishTitle: string; language: string; author: string; category: string; yearLabel: string; description: string; oldHangul?: boolean; smallHan?: boolean; joiner?: string; books: { title: string }[] };
  PAGES: { page: number; revid: number }[];
  MAIN: { title: string; revid: number };
  LINE_FIXES: Record<number, Entry[]>;
  ERRATA: Record<number, Entry[]>;
  leafOf: (page: number) => string;
  loadPages: (helpers: object) => Promise<{ pages: { page: number; content: string }[]; main: string }>;
  sourceSongs: (source: object) => Song[];
  buildUnits: (source: object) => { section: string; text: string }[];
};
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
const work = () => load<Module>("../../../scripts/works/ko/worincheongangjigok.mjs");
const koText = () => load<{ malformedOldHangul: (text: string) => string | null }>("../../../scripts/works/ko/_ko-text.mjs");

/** The CJK Unified Ideographs, where every Hanja of the 상권 is. */
const HAN = "一-鿿";

describe("월인천강지곡 (worincheongangjigok)", () => {
  it("has Korean metadata, with the English title kept only for search, and is set in the Old Hangul font with small Hanja", async () => {
    const meta = (await work()).default;
    expect(meta).toMatchObject({
      id: "worincheongangjigok",
      title: "월인천강지곡",
      englishTitle: "Songs of the Moon's Reflection on a Thousand Rivers",
      language: "ko",
      author: "세종",
      category: "plays-epics",
      yearLabel: "1447–1449",
      oldHangul: true,
      smallHan: true,
      joiner: "\n",
    });
    expect(meta.description).toMatch(/^[^A-Za-z.]*[가-힣][^A-Za-z.]*\.$/);
    expect(meta.books.map((b) => b.title)).toEqual(["월인천강지곡 상권"]);
  });

  it("is the 상권's 194 songs in order, one section and one passage each, labelled with its number", () => {
    expect(book.books).toEqual(["월인천강지곡 상권"]);
    expect(book.sections).toEqual(Array.from({ length: 194 }, (_, i) => [0, String(i + 1)]));
    expect(texts).toHaveLength(194);
    book.passages.forEach(([s], i) => expect(s).toBe(i));
  });

  it("keeps each song's lines apart: 其1 has one line, every other song two", () => {
    expect(song(1).split("\n")).toHaveLength(1);
    for (let n = 2; n <= 194; n++) expect(song(n).split("\n"), `其${n}`).toHaveLength(2);
    expect(song(1)).toBe("ᅌᅬ巍ᅌᅬ巍셕〮釋가迦뿌ᇙ〮佛 무無랴ᇰ〮量무無변邊고ᇰ功득〮德을〮 겁〮劫겁〮劫에〮 어느〮 다〯 ᄉᆞᆯᄫᆞ〮리〮");
    expect(song(194)).toBe(
      "귁〮國ᅌᅪᇰ王이〮 변〮變화〮化 보〮ᅀᆞᄫᅡ〮 됴〯ᄒᆞᆫ ᄆᆞᅀᆞᆷ 내〯니〮 씬臣ᅘᅡ〯下도〮 ᄯᅩ〮 내〯니〮ᅌᅵ다〮\n" +
        "료ᇰ龍ᅌᅪᇰ王이〮 금金가ᇰ剛쳐〯杵 저허〮 모〯딘 ᄆᆞᅀᆞᆷ 고티〮니〮 라羅차ᇙ〮刹도〮 ᄯᅩ〮 고티〮니〮ᅌᅵ다〮",
    );
  });

  it("puts the lines the page breaks displaced where the print has them", () => {
    expect(song(14).split("\n")[0]).toBe("부ᇙ〮沸셔ᇰ星 도ᄃᆞᇙ〮 제〮 ᄈᆡᆨ〮白쌰ᇰ〯象ᄋᆞᆯ〮 ᄐᆞ〮시니〮 ᄒᆡᆺ〮 과ᇰ光며ᇰ明을〮 ᄢᅦ〯시니〮ᅌᅵ다〮");
    const opens: [number, string][] = [[51, "보ᇢ〯寶뼈ᇰ甁과〮"], [55, "보ᇢ〯寶관冠ᅙᅧᇰ瓔락〮珞ᄋᆞᆯ〮"], [84, "바ᇰ方뼌〮便으〮로〮"], [106, "혀〮는 블〮"]];
    for (const [n, words] of opens) expect(song(n).split("\n")[1].startsWith(words), `其${n}`).toBe(true);
  });

  it("applies every erratum, read against the scan", async () => {
    const { ERRATA, LINE_FIXES } = await work();
    expect(Object.keys(LINE_FIXES).map(Number)).toEqual([14, 51, 55, 84, 106]);
    expect(Object.values(ERRATA).flat()).toHaveLength(61);
    for (const [n, entries] of Object.entries(ERRATA)) {
      for (const [from, to, times = 1] of entries) {
        expect(song(Number(n)), `其${n} ${from}`).not.toContain(from);
        expect(count(song(Number(n)), to), `其${n} ${to}`).toBeGreaterThanOrEqual(times);
      }
    }
    // The 동국정운 readings and the native final ng are ㆁ: a plain ㅇ final is left only in the transcriber's {{sic}} 종宗.
    expect(all).not.toContain("ᆼ");
    expect([...all].filter((ch) => ch >= "가" && ch <= "힣" && (ch.charCodeAt(0) - 0xac00) % 28 === 21).join("")).toBe("종");
    expect(count(all, "嘍")).toBe(2);
    expect(song(136)).toContain("ᅙᅮᇢ優빠婆가迦로ᇢ〯嘍따茶ㅣ");
  });

  it("keeps the print's readings where the print has them", () => {
    expect(song(4)).toContain("남男녀〯女를〮");
    expect(song(16)).toContain("오〮시며〮");
    expect(song(112)).toContain("스스ᇱ긔〮");
    expect(song(163)).toContain("차差ᄋᆡ〮");
    // The {{sic}} spots: the print reads 宗 as 종, and swaps 讚歎.
    expect(song(23)).toContain("종宗친親");
    expect(song(180)).toContain("잔〮歎탄〮讚");
    // 其99: the print's ㅣᆫ with no initial, written with the choseong filler.
    expect(song(99)).toContain("또ᇢ〯道ᅟᅵᆫᄃᆞᆯ〮");
    // The Hanja as the print cuts them where the form has a code point of its own: 雔, and 毘 beside 其88's 毗.
    expect(song(3)).toContain("쓔ᇢ雔ㅣ");
    expect(song(17)).toContain("삐毘람藍");
    expect(song(163)).toContain("삐毘사沙");
    expect(count(song(88), "삐毗")).toBe(2);
    expect(all).not.toMatch(/[讐讎]/);
    // A reading takes its Hanja's tone: 慰勞 has a dot, the name 勞度差 none.
    expect(song(131)).toContain("로ᇢ〮勞");
    for (const n of [158, 163, 167]) expect(song(n), `其${n}`).toContain("로ᇢ勞또〮度차差");
  });

  it("leaves out the title line, the 其 headings, the transcriber's note and the markup", () => {
    // 其 is only in the headings ('끠其ᅙᅵᇙ〮一'); the text's 끠 reads 期 and 妓.
    expect(all).not.toMatch(/月印|其/);
    expect(all).not.toMatch(/[{}<>|=:*]/);
    expect(all).not.toMatch(/[A-Za-z0-9.,]/);
  });

  it("writes 주음 as the print sets it: each Hanja right after the Hangul syllable that reads it", () => {
    expect(all).not.toMatch(new RegExp(`(^|[ \\n${HAN}])[${HAN}]`, "mu"));
    // The particles and 사잇소리 ㄹ ㅅ ㅣ come only after a Hanja.
    expect(all).not.toMatch(new RegExp(`(?<![${HAN}])[ㄹㅅㅣ]`, "u"));
    expect(all.match(new RegExp(`[${HAN}]`, "gu"))).toHaveLength(2413);
    expect(count(all, "〮")).toBe(4812);
    expect(count(all, "〯")).toBe(789);
    for (const text of texts) expect(text, text.slice(0, 20)).toMatch(new RegExp(`^[가-힣ᄀ-ᇿ〮〯ㄹㅅㅣ${HAN} \\n]+$`, "u"));
  });

  it("writes every Old Hangul syllable whole, with its tone mark after it, in NFC", async () => {
    const { malformedOldHangul } = await koText();
    for (const text of texts) {
      expect(malformedOldHangul(text), text.slice(0, 40)).toBeNull();
      expect(text.normalize("NFC")).toBe(text);
    }
  });

  it("maps PDF pages to leaves, two leaves missing from the scan after page 28", async () => {
    const { leafOf, PAGES } = await work();
    expect(PAGES.map((p) => p.page)).toEqual(Array.from({ length: 140 }, (_, i) => i + 2));
    expect([2, 3, 28, 29, 30, 141].map(leafOf)).toEqual(["1a", "1b", "14a", "15b", "16a", "71b"]);
  });
});

const cachedFile = (name: string) => new URL(`../../../.cache/web/${name}`, import.meta.url);
const offline = {
  refresh: false,
  wsFetch: async (_: object, url: string, name: string) => {
    if (!existsSync(cachedFile(name))) throw new Error(`offline test: ${name} (${url}) is not cached`);
    return readFileSync(cachedFile(name), "utf8");
  },
};
const { wsBatchCacheNames } = await load<{ wsBatchCacheNames: (request: { revids: number[] }, options: { name: string }) => string[] }>("../../../scripts/works/ko/_wikisource.mjs");
const SOURCES = await work();
const cached = wsBatchCacheNames({ revids: [...SOURCES.PAGES.map((p) => p.revid), SOURCES.MAIN.revid] }, { name: "worincheongangjigok" }).every((name) => existsSync(cachedFile(name)));

describe.skipIf(!cached)("월인천강지곡 against its source (from the download cache)", () => {
  it("reads 其1–其194 from the pinned pages, five songs with their lines out of place", async () => {
    const { loadPages, sourceSongs } = await work();
    const songs = sourceSongs(await loadPages(offline));
    expect(songs.map((s) => s.n)).toEqual(Array.from({ length: 194 }, (_, i) => i + 1));
    expect(songs.filter((s) => s.lines.length !== (s.n === 1 ? 1 : 2)).map((s) => s.n)).toEqual([14, 51, 55, 84, 106]);
  });

  it("keeps every song of the source, put right, and nothing else", async () => {
    const { loadPages, buildUnits } = await work();
    const units = buildUnits(await loadPages(offline));
    expect(units.map((u) => u.section)).toEqual(book.sections.map(([, label]) => label));
    expect(units.map((u) => u.text)).toEqual(texts);
  });
});

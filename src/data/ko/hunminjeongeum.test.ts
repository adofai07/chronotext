// 훈민정음 (scripts/works/ko/hunminjeongeum.mjs): the 해례본 (漢文, a book in classical Chinese) and the 언해본
// (Middle Korean), checked in the built book file, so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=hunminjeongeum --no-catalog
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/hunminjeongeum.json", import.meta.url), "utf8")) as CompactWork;
const passages = book.passages.map(([section, , text]) => ({ book: book.books[book.sections[section][0]], section: book.sections[section][1], text }));
const haerye = passages.filter((p) => p.book === "해례본");
const eonhae = passages.filter((p) => p.book === "언해본");
const all = passages.map((p) => p.text).join("\n");
const count = (text: string, needle: string) => text.split(needle.normalize("NFC")).length - 1;
const section = (list: typeof passages, label: string) => list.filter((p) => p.section === label).map((p) => p.text);

type Book = { title: string; language?: string };
type Segment = { label: string; k: string; n?: string; e?: string };
type Section = { label: string; prose: string[]; lines?: string[]; verse?: string[] };
type Page = { n: number; revid: number; content: string };
type Module = {
  default: { id: string; title: string; englishTitle: string; language: string; author: string; category: string; yearLabel: string; description: string; oldHangul?: boolean; smallHan?: boolean; books: Book[] };
  HAERYE_INDEX: string;
  EONHAE_INDEX: string;
  HAERYE_PAGES: Record<number, number>;
  EONHAE_PAGES: Record<number, number>;
  HAERYE_ERRATA: Record<number, [string, string, number?][]>;
  EONHAE_ERRATA: Record<number, [string, string, number?][]>;
  LETTERS: string;
  SIBILANTS: { chidu: string; jeongchi: string };
  PASSAGE_END: RegExp;
  loadPages: (helpers: object, index: string, pins: Record<number, number>) => Promise<Page[]>;
  haeryeSections: (pages: Page[]) => Section[];
  eonhaeSegments: (runs: unknown) => Segment[];
  eonhaeRuns: (pages: Page[]) => unknown;
  segmentText: (segment: Segment) => string;
};
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
const work = () => load<Module>("../../../scripts/works/ko/hunminjeongeum.mjs");
const koText = () => load<{ malformedOldHangul: (text: string) => string | null }>("../../../scripts/works/ko/_ko-text.mjs");
const languages = () => load<{ readerLength: (text: string, oldHangul?: boolean) => number }>("../../../scripts/lib/languages.mjs");

describe("훈민정음 (hunminjeongeum)", () => {
  it("has Korean metadata, its 해례본 in classical Chinese, and is set in the Old Hangul font", async () => {
    const meta = (await work()).default;
    expect(meta).toMatchObject({
      id: "hunminjeongeum",
      title: "훈민정음",
      englishTitle: "Hunminjeongeum",
      language: "ko",
      author: "세종, 정인지 등",
      category: "history-documents",
      yearLabel: "1446–1459",
      oldHangul: true,
    });
    expect(meta.smallHan).toBeUndefined();
    expect(meta.description).toMatch(/^[^A-Za-z.]*[가-힣][^A-Za-z.]*\.$/);
    expect(meta.books.map((b) => [b.title, b.language])).toEqual([["해례본", "lzh"], ["언해본", undefined]]);
  });

  it("is two books in their sections, in order, labelled in modern Hangul", () => {
    expect(book.books).toEqual(["해례본", "언해본"]);
    expect(book.sections).toEqual([
      ...["어제 서문", "예의", "제자해", "초성해", "중성해", "종성해", "합자해", "용자례", "정인지 서"].map((label) => [0, label]),
      ...["어제 서문", "예의", "한음 치성"].map((label) => [1, label]),
    ]);
    for (let i = 1; i < book.passages.length; i++) expect(book.passages[i][0]).toBeGreaterThanOrEqual(book.passages[i - 1][0]);
    // 125 passages as cut, more than the 100 a short work needs (the corpus tests count them, unitCount); merging
    // every boundary the review may merge would leave 71.
    expect(book.passages.length).toBeGreaterThanOrEqual(65);
  });

  it("opens and closes each book on its own words, without the titles", () => {
    expect(haerye[0].text).toBe("國之語音。異乎中國。與文字不相流通。故愚民。有所欲言而終不得伸其情者。多矣。予。為此憫然。新制二十八字。欲使人人易習。便於日用矣");
    expect(haerye.at(-1)!.text.endsWith("資憲大夫禮曺判書集賢殿大提學知春秋館事世子右賓客臣鄭麟趾拜手稽首謹書")).toBe(true);
    expect(eonhae[0].text.startsWith("世솅〮宗조ᇰ御ᅌᅥᆼ〮製졩〮訓훈〮民민正져ᇰ〮音ᅙᅳᆷ\n製졩〮ᄂᆞᆫ〮글〮".normalize("NFC"))).toBe(true);
    expect(eonhae.at(-1)!.text.endsWith("中듀ᇰ國귁〮소리〮예〮通토ᇰ히〮ᄡᅳ〮ᄂᆞ〮니라〮".normalize("NFC"))).toBe(true);
    expect(count(all, "訓民正音解例")).toBe(0);
    expect(haerye.filter((p) => p.text.includes("訓民正音"))).toHaveLength(1); // 名曰訓民正音, in the 정인지 서
  });

  it("puts right the 해례본's slips, read on the 1946 print", () => {
    const text = haerye.map((p) => p.text).join("\n");
    for (const wrong of ["㸃", "瞥", "䨱", "雙", "旴", "𢨾", "劃", "雁", "蓋", "修撰", "兼互", "君業出則", "假中國文字", "鶴戾", "쾌〮", "終聲。", "二則、", "之右 ", "之言，", "為穀。", "채為", "彈", "𫟛", ",", " "]) expect(count(text, wrong), wrong).toBe(0);
    for (const right of ["ㄹ。半舌。音如閭字初彂聲", "則並書、終聲同", "左加一點則去聲、二則上聲", "兼乎動静者", "全清聲是君斗彆", "所以圓形如弾丸", "君業出卽亦可合", "ᄧᅡᆨ為隻", "為覆物", "或似上聲，如낟〯為穀，깁〯為繒。", "兒童之言𨘢野之語，或有之", "체〮為籭，채〮為鞭", "그력為鴈", "假中國之字以通其用", "萬一焉。癸亥冬", "風聲鶴唳", "脩撰臣成三問", "而為쾌虯字"]) {
      expect(count(text, right), right).toBe(1);
    }
    expect(count(text, "點")).toBe(9);
    // One 覃 throughout, as the print has it (the transcription writes 𫟛 after the 예의).
    expect(count(text, "覃")).toBe(10);
    // The print's own readings, kept: the 1940 restoration's 矣, with no circle after it.
    expect(count(text, "便於日用矣")).toBe(1);
    // The honorific line breaks and blank are closed up.
    for (const joined of ["是殆天啓聖心", "癸亥冬。我殿下", "恭惟我殿下", "遂命詳加解釋", "開物成務之大智", "一朝制作侔神工", "知春秋館事世子"]) expect(count(text, joined), joined).toBe(1);
  });

  it("puts right the 언해본's slips: 並 and 平 read 뼝, the 齒頭 and 正齒 letters, dropped syllables and 방점", () => {
    const text = eonhae.map((p) => p.text).join("\n");
    expect(count(text, "並뼈ᇰ〯")).toBe(8);
    expect(count(text, "平뼈ᇰ")).toBe(3);
    expect(count(text, "버ᇙ書")).toBe(0);
    expect(count(text, "平버ᇙ")).toBe(0);
    expect(count(text, "ㅈㅊㅉㅅㅆ")).toBe(0);
    expect(count(text, "ᅎᅔᅏᄼᄽ字ᄍᆞᆼ〮ᄂᆞᆫ〮")).toBe(2);
    expect(count(text, "ᅐᅕᅑᄾᄿ字ᄍᆞᆼ〮ᄂᆞᆫ〮")).toBe(2);
    for (const right of ["故공〮ᄂᆞᆫ〮젼ᄎᆡ〮라〮", "ㆍ와〮ㅡ와〮ㅗ와〮ㅜ와〮ㅛ와〮ㅠ와〮란〮", "去컹〮聲셔ᇰ은〮", "急급〮은〮", "소리〮옛〮니〮쏘리〮", "다시〮첫〮소리〮ᄅᆞᆯ〮ᄡᅳ〮ᄂᆞ〮니라〮"]) expect(count(text, right), right).toBe(1);
    // 첫소리 is 첫 every time, its final ㅅ under 처.
    expect(count(text, "처〮소리")).toBe(0);
    expect(count(text, "첫〮소리〮")).toBe(3);
    // Every 구결문 of a letter ends 聲셩ᄒᆞ니라, and ᄀᆞᆯᄫᅡ has no 방점 on ᄀᆞᆯ.
    expect(count(text, "聲셔ᇰ니〮라〮")).toBe(0);
    expect(count(text, "ᄀᆞᆯ〮ᄫᅡ〮")).toBe(0);
    expect(count(text, "ᄀᆞᆯᄫᅡ〮")).toBe(8);
    // The print's misprint, kept: 發 given the reading of the 聲 after it.
    expect(count(text, "初총發셔ᇰ聲셔ᇰᄒᆞ니〮라〮")).toBe(1);
    expect(text).not.toMatch(/[{}[\]<>|=]/);
  });

  it("keeps all three layers of each 언해본 segment on lines of their own, whole segments a passage", async () => {
    const { segmentText } = await work();
    let segments = 0;
    for (const p of eonhae) {
      // One to three segments as cut; the review may join passages, a blank line apart.
      const blocks = p.text.split("\n\n");
      expect(blocks.length, p.text.slice(0, 20)).toBeGreaterThanOrEqual(1);
      for (const block of blocks) {
        const lines = block.split("\n");
        expect(lines.length).toBeGreaterThanOrEqual(2);
        expect(lines.length).toBeLessThanOrEqual(3);
        // A 구결문 opens with a Hanja or a letter, never with the 언해문's Hangul.
        expect(lines[0]).toMatch(/^[\p{Script=Han}ㄱ-ㆎᄀ-ᇿ]/u);
      }
      segments += blocks.length;
    }
    // The title and 50 segments; the closing title is left out.
    expect(segments).toBe(51);
    expect(typeof segmentText).toBe("function");
    expect(section(eonhae, "한음 치성").join("\n\n").split("\n\n")).toHaveLength(4);
  });

  it("sets each 訣 one line to a line, its 訣曰 opening the first group", () => {
    const VERSE = /^\p{Script=Han}{7}$/u;
    const verse = (label: string) => section(haerye, label).flatMap((t) => t.split("\n")).filter((line) => VERSE.test(line));
    expect(["제자해", "초성해", "중성해", "종성해", "합자해"].map((label) => verse(label).length)).toEqual([86, 8, 8, 20, 20]);
    for (const label of ["제자해", "초성해", "중성해", "종성해", "합자해"]) {
      const groups = section(haerye, label).filter((t) => t.includes("\n"));
      // 訣曰 opens the first group, on a line of its own (after the prose, where the review joins the two).
      const lines = groups.join("\n").split("\n");
      expect(lines.indexOf("訣曰"), label).toBeGreaterThanOrEqual(0);
      expect(lines.slice(0, lines.indexOf("訣曰")).some((line) => VERSE.test(line)), label).toBe(false);
      expect(count(groups.join("\n"), "訣曰"), label).toBe(1);
      for (const group of groups) expect(group.split("\n").filter((line) => VERSE.test(line)).length % 2, label).toBe(0);
    }
    // The 예의: one entry per line, the 初聲 and 中聲 entries, then its closing rules.
    const entries = section(haerye, "예의").flatMap((t) => t.split("\n")).filter((line) => /(?:初彂聲|中聲)$/.test(line));
    expect(entries).toHaveLength(34);
  });

  it("writes Old Hangul whole, in NFC, and its letters as the books' letters", async () => {
    const { malformedOldHangul } = await koText();
    const { LETTERS, SIBILANTS } = await work();
    const lone = new RegExp(`[${SIBILANTS.chidu}${SIBILANTS.jeongchi}]`, "g");
    for (const p of passages) {
      expect(malformedOldHangul(p.text.replace(lone, "")), p.text.slice(0, 30)).toBeNull();
      expect(p.text.normalize("NFC")).toBe(p.text);
      expect(p.text).not.toMatch(/[-�]/);
    }
    const used = new Set(all.match(/[ㄱ-ㆎ]/g));
    expect([...used].filter((ch) => !LETTERS.includes(ch)).join("")).toBe("");
    expect([...LETTERS].filter((ch) => !used.has(ch)).join("")).toBe("");
    // 방점 only after a syllable: 1,600 or so in the 언해본, a few dozen in the 해례본's examples.
    expect(count(all, "〮") + count(all, "〯")).toBeGreaterThan(1500);
  });

  it("ends every passage where a sentence, entry, couplet or segment ends", async () => {
    const { PASSAGE_END } = await work();
    for (const p of passages) expect(PASSAGE_END.test(p.text.trim()), `…${p.text.slice(-20)}`).toBe(true);
  });

  it("keeps passages to a card, by each book's language", async () => {
    const { readerLength } = await languages();
    const lengths = (list: typeof passages) => list.map((p) => readerLength(p.text, true)).sort((a, b) => a - b);
    const [h, e] = [lengths(haerye), lengths(eonhae)];
    // Classical Chinese: 30–80 characters a passage (a scale of 0.25), a card at most 163 (where the review joins two).
    expect(h.at(-1)).toBeLessThanOrEqual(163);
    expect(h[0]).toBeGreaterThanOrEqual(25);
    expect(h[Math.floor(h.length / 2)]).toBeGreaterThanOrEqual(50);
    // Korean (0.75): around 165, never under 90, a card at most 488.
    expect(e.at(-1)).toBeLessThanOrEqual(488);
    expect(e[0]).toBeGreaterThanOrEqual(90);
  });

  it("lists its proofreading by scan page, pinned to the transcriptions' revisions", async () => {
    const { HAERYE_ERRATA, EONHAE_ERRATA, HAERYE_PAGES, EONHAE_PAGES } = await work();
    expect(Object.keys(HAERYE_PAGES).map(Number)).toEqual([3, 4, 5, 6, 7, 8, 9, ...Array.from({ length: 58 }, (_, i) => i + 11)]);
    expect(Object.keys(EONHAE_PAGES).map(Number)).toEqual(Array.from({ length: 30 }, (_, i) => i + 3));
    for (const n of Object.keys(HAERYE_ERRATA)) expect(HAERYE_PAGES[Number(n)], `해례본 p. ${n}`).toBeDefined();
    for (const n of Object.keys(EONHAE_ERRATA)) expect(EONHAE_PAGES[Number(n)], `언해본 p. ${n}`).toBeDefined();
    expect(Object.keys(HAERYE_ERRATA)).toHaveLength(26);
    expect(Object.values(HAERYE_ERRATA).flat()).toHaveLength(39);
    expect(Object.keys(EONHAE_ERRATA)).toHaveLength(19);
    expect(Object.values(EONHAE_ERRATA).flat()).toHaveLength(30);
  });
});

const cachedFile = (name: string) => new URL(`../../../.cache/web/${name}`, import.meta.url);
const { wsBatchCacheNames } = await load<{ wsBatchCacheNames: (request: { revids: number[] }, options: { name: string }) => string[] }>("../../../scripts/works/ko/_wikisource.mjs");
const { HAERYE_PAGES, EONHAE_PAGES } = await work();
const cached = [
  ...wsBatchCacheNames({ revids: Object.values(HAERYE_PAGES) }, { name: "hunminjeongeum-haerye" }),
  ...wsBatchCacheNames({ revids: Object.values(EONHAE_PAGES) }, { name: "hunminjeongeum-eonhae" }),
].every((name) => existsSync(cachedFile(name)));

describe.skipIf(!cached)("훈민정음 against its source (from the download cache)", () => {
  it("keeps every character of the 해례본, section by section, and nothing else", async () => {
    const { loadPages, haeryeSections, HAERYE_INDEX } = await work();
    const sections = haeryeSections(await loadPages({}, HAERYE_INDEX, HAERYE_PAGES));
    for (const s of sections) {
      const source = [...(s.lines ?? []), ...s.prose, ...(s.verse?.length ? ["訣曰", ...s.verse] : [])].join("");
      expect(section(haerye, s.label).join("").replace(/\n/g, ""), s.label).toBe(source);
    }
  });

  it("keeps every segment of the 언해본, in order, and nothing else", async () => {
    const { loadPages, eonhaeRuns, eonhaeSegments, segmentText, EONHAE_INDEX } = await work();
    const segments = eonhaeSegments(eonhaeRuns(await loadPages({}, EONHAE_INDEX, EONHAE_PAGES)));
    expect(segments).toHaveLength(51);
    for (const label of ["어제 서문", "예의", "한음 치성"]) {
      expect(section(eonhae, label).join("\n\n"), label).toBe(segments.filter((s) => s.label === label).map(segmentText).join("\n\n"));
    }
  });
});

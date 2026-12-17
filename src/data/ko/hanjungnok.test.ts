// 한중록 (The Memoirs of Lady Hyegyeong), 혜경궁 홍씨: checks the built book file directly
// (public/books/hanjungnok.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=hanjungnok --no-catalog
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/hanjungnok.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const count = (text: string, needle: string) => text.split(needle).length - 1;
const sectionOf = (i: number) => book.sections[book.passages[i][0]][1];
/** The passages of one 권, in order. */
const volume = (label: string) => book.passages.filter(([s]) => book.sections[s][1] === label).map(([, , text]) => text);

type Endings = { SENTENCE_ENDINGS: string[]; PARAGRAPH_ENDINGS: string[]; PASSAGE_END: RegExp };
type Volume = { n: number; revid: number; label: string; gongu: number; range: [number, number]; body: string };
type Module = {
  default: { id: string; title: string; englishTitle: string; language: string; author: string; category: string; yearLabel: string; description: string; oldHangul?: boolean; books: { title: string }[] };
  VOLUMES: Volume[];
  COLOPHONS: Record<number, string>;
  loadVolumes: (helpers: object) => Promise<Volume[]>;
  okhcVolumes: (helpers: object) => Promise<Volume[]>;
  volumeParagraphs: (volume: Volume) => string[];
};
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
const work = () => load<Module>("../../../scripts/works/ko/hanjungnok.mjs");
const endings = () => load<Endings>("../../../scripts/works/ko/_endings.mjs");
const koText = () => load<{ malformedOldHangul: (text: string) => string | null }>("../../../scripts/works/ko/_ko-text.mjs");

/** Each 권's first words and last words, as the source has them (권사 ends on one of its two periods). */
const VOLUMES: [string, string, string][] = [
  ["권일", "ᄂᆡ 유시의 궐ᄂᆡ의 드러와 셔찰 왕복이 됴셕의 이시니", "집안 봉셔의 ᄆᆡ양 그 당호을 ᄡᅥ ᄃᆞᆫ니게 ᄒᆞ시더니라"],
  ["권이", "임오 화변이 쳔고의 업ᄂᆞᆫ 변이라", "지극ᄒᆞ오신 셩은이야 미신 분골ᄒᆞᆫ들 어이 다 갑ᄉᆞ오리오"],
  ["권삼", "무인 셰ᄎᆞ의 상후 미령ᄒᆞ야 지ᄂᆡ오시나", "호텬통읍ᄒᆞ야 명슈ᄅᆞᆯ ᄒᆞᆫᄐᆞᆫᄒᆞᆯ ᄲᅮᆫ이로다"],
  ["권사", "갑신 이월 쳐분은 나라 긔듕ᄒᆞ오신 일이오시니", "ᄂᆡ 슈젹을 네 ᄌᆞ손의게 먼니 뎐ᄒᆞ기ᄅᆞᆯ ᄇᆞ라노라."],
  ["권오", "화평옹주는 션희궁 처음 ᄯᆞ님으로 영묘겨오셔", "동ᄉᆡᆼ의 신원ᄒᆞᄂᆞᆫ 양을 보고 죽게 ᄒᆞ실가 쥬야의 읍혈 튝슈 ᄲᅮᆫ이로다"],
  ["권륙", "ᄂᆡ 유시의 입궐ᄒᆞ야 거의 뉵십년이라 명운이 험흔ᄒᆞ고", "피를 토ᄒᆞ고 고ᄃᆡ 모라기ᄅᆞᆯ 판득디 못ᄒᆞᄂᆞᆫ 쥴만 ᄒᆞᆫ이로다"],
];

describe("한중록 (hanjungnok)", () => {
  it("has Korean metadata, with the English title kept only for search, and is set in the Old Hangul font", async () => {
    const meta = (await work()).default;
    expect(meta).toMatchObject({
      id: "hanjungnok",
      title: "한중록",
      englishTitle: "The Memoirs of Lady Hyegyeong",
      language: "ko",
      author: "혜경궁 홍씨",
      category: "memoirs-letters",
      yearLabel: "1795–1805",
      oldHangul: true,
    });
    expect(meta.description).toMatch(/^[^A-Za-z.]*[가-힣][^A-Za-z.]*\.$/);
    expect(meta.books.map((b) => b.title)).toEqual(["한중록"]);
  });

  it("is one book in six 권, in order, named as the source names them", () => {
    expect(book.books).toEqual(["한중록"]);
    expect(book.sections).toEqual(VOLUMES.map(([label]) => [0, label]));
    for (let i = 1; i < book.passages.length; i++) expect(book.passages[i][0]).toBeGreaterThanOrEqual(book.passages[i - 1][0]);
    // Over 25,000 characters each (권사 has some 26,300): more than 100 passages before the boundary
    // review, which may join neighbours of a 권 with a space up to 390 characters, and more than 90 after it.
    for (const [label] of VOLUMES) expect(volume(label).join(" ").length, label).toBeGreaterThan(25000);
  });

  it("opens and closes every 권 on its own first and last words", () => {
    expect(texts[0].startsWith(VOLUMES[0][1])).toBe(true);
    expect(texts.at(-1)!.endsWith(VOLUMES[5][2])).toBe(true);
    for (const [label, first, last] of VOLUMES) {
      expect(volume(label)[0].startsWith(first), label).toBe(true);
      expect(volume(label).at(-1)!.endsWith(last), label).toBe(true);
    }
  });

  it("leaves out the copyists' colophons but keeps the author's own date", async () => {
    const { COLOPHONS } = await work();
    expect(Object.keys(COLOPHONS)).toEqual(["2", "4", "6"]);
    for (const colophon of Object.values(COLOPHONS)) expect(all).not.toContain(colophon);
    for (const word of ["호동", "필셔", "신튝", "신츅"]) expect(all, word).not.toContain(word);
    // 권이's preface ends with the date she wrote it, 을축 (1805) 4월.
    expect(count(all, "어이 이시리오 원의원이라 을튝 ᄉᆞ월일")).toBe(1);
  });

  it("puts right the two typing slips", () => {
    expect(count(all, "죠ㅏ로")).toBe(0);
    expect(count(all, "ᄉᆞ륜톄 ᄌᆞ쳐ᄒᆞ야 좌로 ᄭᅬ오며 우로 ᄒᆡᄒᆞ는")).toBe(1);
    expect(count(all, "cursl")).toBe(0);
    expect(count(all, "무식ᄒᆞᆫ 쳑니의 ᄆᆞ음의 더 즐겨ᄒᆞ지")).toBe(1);
    expect(all).not.toMatch(/[A-Za-z0-9]/);
    expect(all).not.toMatch(/[ㄱ-ㆎ]/); // no compatibility jamo (ㆍ included)
  });

  it("keeps the transcription otherwise as it is: its one quotation, two periods and the modernised start of 권오", () => {
    const quoted = texts.filter((t) => t.includes("「"));
    expect(quoted).toHaveLength(1);
    expect(quoted[0]).toContain("「션희궁겨오셔 날ᄃᆞ려 ᄒᆞ시ᄃᆡ 졍셩왕후 아니 겨오신 후ᄂᆞᆫ");
    expect(quoted[0]).toContain("덕ᄒᆡᆼ이 거룩ᄒᆞ오신디라」가례 익일의");
    expect(count(all, ".")).toBe(2);
    expect(count(all, "원혹 지원ᄒᆞ도다.")).toBe(1);
    expect(volume("권오")[0]).toContain("스사로 불안하고 민망하야 매양 그리 마오소셔 간하옵고");
    for (const text of texts) expect(text).not.toMatch(/[^ᄀ-ᇿ가-힣 「」.]/);
  });

  it("writes every Old Hangul syllable whole, in NFC", async () => {
    const { malformedOldHangul } = await koText();
    for (const text of texts) {
      expect(malformedOldHangul(text), text.slice(0, 40)).toBeNull();
      expect(text.normalize("NFC")).toBe(text);
    }
    expect(count(all, "ᄒᆞ")).toBeGreaterThan(5000);
  });

  it("ends every passage on a sentence ending, cutting inside a sentence only one longer than a card", async () => {
    const { SENTENCE_ENDINGS, PARAGRAPH_ENDINGS, PASSAGE_END } = await endings();
    for (const text of texts) expect(PASSAGE_END.test(text.trim()), `…${text.slice(-30)}`).toBe(true);
    const ends = new RegExp(`(?:${[...SENTENCE_ENDINGS, ...PARAGRAPH_ENDINGS].join("|")})[.]?$`);
    let cuts = 0;
    texts.forEach((text, i) => {
      if (ends.test(text)) return;
      cuts++;
      // The passages from here to the sentence's end are one sentence (or more) over 390 characters.
      let j = i;
      let length = text.length;
      while (!ends.test(texts[j]) && j < texts.length - 1 && sectionOf(j + 1) === sectionOf(i)) length += 1 + texts[++j].length;
      expect(length, `…${text.slice(-30)}`).toBeGreaterThan(390);
    });
    // Under 15% of the 937 passages before the review (123); a merge never adds a cut, but lowers the passage count.
    expect(cuts).toBeLessThan(141);
  });

  it("keeps a quotation in one passage with the verb that governs it", () => {
    const seams = [
      "냥반스러운 부녀시라 칭찬ᄒᆞ시니", "위로ᄒᆞ고 놀나시리라 념녀ᄒᆞ니", "흉ᄒᆞᆫ 말노 못ᄒᆞ리라 계ᄉᆞᄒᆞ니", "지항업시 죄목이라 모화시니",
      "몸의 영화로오리라 달ᄂᆡ고", "당치 아닌 근심이라 ᄭᅮ즁ᄒᆞ시고", "셰손이 쇼년지심이라 가랍ᄒᆞ시고", "다시 아니 보랴노라 저히셔",
      "ᄌᆞ식을 알냐 물너가라 ᄒᆞ시니", "드러올가 시브냐 다 나가라 ᄒᆞ시니", "무엇ᄒᆞ리오 졀식ᄒᆞ고 죽으련노라 울며 보ᄎᆡ니",
      "ᄎᆞᆷ아 튱이라 공이라 못ᄒᆞ고",
    ];
    for (const seam of seams) expect(texts.some((text) => text.includes(seam)), seam).toBe(true);
  });

  it("keeps passages to one card", () => {
    const lengths = texts.map((t) => t.length).sort((a, b) => a - b);
    expect(lengths.at(-1)).toBeLessThanOrEqual(390);
    expect(lengths[0]).toBeGreaterThanOrEqual(20);
    expect(lengths.filter((n) => n < 60).length).toBeLessThan(15);
  });
});

const cachedFile = (name: string) => new URL(`../../../.cache/web/${name}`, import.meta.url);
const offline = {
  refresh: false,
  fetchBytes: async (_: string, name: string) => {
    if (!existsSync(cachedFile(name))) throw new Error(`offline test: ${name} is not cached`);
    return readFileSync(cachedFile(name));
  },
};
const { wsBatchCacheNames } = await load<{ wsBatchCacheNames: (request: { revids: number[] }, options: { name: string }) => string[] }>("../../../scripts/works/ko/_wikisource.mjs");
const SOURCES = (await work()).VOLUMES;
const cached = wsBatchCacheNames({ revids: SOURCES.map((v) => v.revid) }, { name: "hanjungnok" }).every((name) => existsSync(cachedFile(name)));
const okhcCached = SOURCES.every((v) => existsSync(cachedFile(`ko/okhc/${v.gongu}-${v.range[0]}-${v.range[1]}.jsonl`)));

describe.skipIf(!cached)("한중록 against its source (from the download cache)", () => {
  it("keeps every word of the six 권, in order, and nothing else", async () => {
    const { loadVolumes, volumeParagraphs } = await work();
    const volumes = await loadVolumes(offline);
    expect(volumes.map((v) => v.label)).toEqual(VOLUMES.map(([label]) => label));
    for (const v of volumes) expect(volume(v.label).join(" "), v.label).toBe(volumeParagraphs(v).join(" "));
  });

  it.skipIf(!okhcCached)("reads the same text from the OKHC fallback", async () => {
    const { loadVolumes, okhcVolumes, volumeParagraphs } = await work();
    const [wikisource, okhc] = [await loadVolumes(offline), await okhcVolumes(offline)];
    okhc.forEach((v, i) => expect(volumeParagraphs(v), v.label).toEqual(volumeParagraphs(wikisource[i])));
  });
});

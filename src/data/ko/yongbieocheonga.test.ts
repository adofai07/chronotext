// 용비어천가 (Songs of the Dragons Flying to Heaven), 권제, 정인지, 안지: checks the built book file directly
// (public/books/yongbieocheonga.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=yongbieocheonga --no-catalog
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/yongbieocheonga.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const count = (text: string, needle: string) => text.split(needle).length - 1;
/** 장 n's song lines and 漢詩 halves. */
const chapter = (n: number) => {
  const lines = texts[n - 1].split("\n");
  return { song: lines.filter((line) => /[가-힣ᄀ-ᇿ]/.test(line)), poem: lines.filter((line) => !/[가-힣ᄀ-ᇿ]/.test(line)) };
};

type Erratum = [number, string, string, string, string?];
type Module = {
  default: { id: string; title: string; englishTitle: string; language: string; author: string; category: string; yearLabel: string; description: string; oldHangul?: boolean; credit?: { text: string; url?: string }; books: { title: string }[] };
  REVID: number;
  SONG_ERRATA: Erratum[];
  HANSHI_ERRATA: Erratum[];
  UNREADABLE: [number, string, string, string][];
  fromPrint: (text: string) => string;
  linesOf: (n: number) => number;
  loadPage: (helpers: object) => Promise<string>;
  loadSillok: () => string;
  buildUnits: (wikitext: string, xml: string) => { section: string; text: string }[];
};
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
const work = () => load<Module>("../../../scripts/works/ko/yongbieocheonga.mjs");
const koText = () => load<{ malformedOldHangul: (text: string) => string | null }>("../../../scripts/works/ko/_ko-text.mjs");

describe("용비어천가 (yongbieocheonga)", () => {
  it("has Korean metadata, with the English title kept only for search, the 실록 credited, and is set in the Old Hangul font", async () => {
    const meta = (await work()).default;
    expect(meta).toMatchObject({
      id: "yongbieocheonga",
      title: "용비어천가",
      englishTitle: "Songs of the Dragons Flying to Heaven",
      language: "ko",
      author: "권제, 정인지, 안지",
      category: "plays-epics",
      yearLabel: "1445–1447",
      oldHangul: true,
    });
    expect(meta.description).toMatch(/^[^A-Za-z.]*[가-힣][^A-Za-z.]*\.$/);
    expect(meta.credit).toEqual({ text: "국사편찬위원회 조선왕조실록 원문(세종실록 악보), 공공누리 제1유형", url: "https://www.data.go.kr/data/15053647/fileData.do" });
    expect(meta.books.map((b) => b.title)).toEqual(["용비어천가"]);
  });

  it("is one book of 125 장, one passage and one section each, in order", () => {
    expect(book.books).toEqual(["용비어천가"]);
    expect(book.sections).toEqual(Array.from({ length: 125 }, (_, i) => [0, `제${i + 1}장`]));
    expect(book.passages.map(([s]) => s)).toEqual(Array.from({ length: 125 }, (_, i) => i));
  });

  it("gives each 장 its song lines and then its 漢詩, one half per song line", async () => {
    const { linesOf } = await work();
    for (let n = 1; n <= 125; n++) {
      const { song, poem } = chapter(n);
      expect(song, `제${n}장`).toHaveLength(linesOf(n));
      expect(poem, `제${n}장`).toHaveLength(linesOf(n));
      expect(texts[n - 1], `제${n}장`).toBe([...song, ...poem].join("\n"));
      for (const half of poem) expect(half, `제${n}장`).toMatch(/^[㐀-鿿\u{20000}-\u{2FFFF}，！]+。$/u);
    }
    expect(chapter(1).song).toEqual(["海東 六龍이〮 ᄂᆞᄅᆞ샤〮 일〯마〯다 天福이〮시니〮 古聖이〮 同符ᄒᆞ〮시니〮"]);
    expect(chapter(1).poem).toEqual(["海東六龍飛，莫非天所扶，古聖同符。"]);
    expect(chapter(2).song[0]).toBe("불휘〮 기픈〮 남ᄀᆞᆫ〮 ᄇᆞᄅᆞ매〮 아니〮 뮐〯ᄊᆡ〮 곶 됴〯코〮 여름〮 하〮ᄂᆞ니〮");
    expect(chapter(2).poem).toEqual(["根深之木，風亦不扤，有灼其華，有蕡其實。", "源遠之水，旱亦不竭，流斯爲川，于海必達。"]);
    expect(chapter(125).poem.at(-1)).toBe("嗚呼！嗣王監此，洛表遊畋皇祖其恃。");
  });

  it("follows the 순치본 where the transcription has another word", () => {
    for (const word of ["帝祜", "設疑", "져근〮 션", "傲色 잇더니〮", "蟒龍衣", "多助之至", "袞職", "讒口", "邪說", "ᄇᆞ〮라〮ᅀᆞᄫᆞ〮니"]) expect(count(all, word), word).toBeGreaterThan(0);
    for (const word of ["帝祐", "說疑", "혀근", "傲色 엇", "莽龍衣", "多助之室", "滾職", "讖口", "邪設", "ᄇᆞ〮ᄅᆞ〮ᅀᆞ"]) expect(all, word).not.toContain(word);
  });

  it("follows the 순치본's 방점 where the transcription has others", () => {
    for (const word of ["글〮ᄫᅡᆯ〮로〮", "드〮러오리〮", "神武ㅣ 엇더ᄒᆞ〮시니〮", "病을 ᄂᆞ리〮", "天錫勇智ᄒᆞ샤", "致治ᄅᆞᆯ〮 爲ᄒᆞ〮시니〮"]) expect(count(all, word), word).toBe(1);
    for (const word of ["글ᄫᅡᆯ〮", "드〮러〮오리〮", "神武ㅣ 엇〯", "病을〮", "天錫勇智ᄒᆞ〮"]) expect(all, word).not.toContain(word);
  });

  it("follows the printed book where the 실록's 漢詩 reads otherwise, and leaves out NIKH's artefacts", () => {
    expect(chapter(3).poem).toEqual(["昔周大王，于豳斯依，于豳斯依，肇造丕基。", "今我始祖，慶興是宅，慶興是宅，肇開鴻業。"]);
    for (const word of ["赤爵銜書", "大蛇銜鵲", "其敢留只", "欲見以竢", "匪白衲師", "赤帝將興", "見而驚\u{2263D}", "孰不懷思", "兄弟謀多", "兄弟縱相瘉"]) expect(count(all, word), word).toBe(1);
    for (const word of ["御書", "御鵲", "留之", "以俟", "百衲", "兄第", "思懷", "〉", "&", "#", "[", "]", "右第", "【"]) expect(all, word).not.toContain(word);
    expect(count(all, "此意願毋忘")).toBe(15);
  });

  it("writes every 방점 as a tone mark after its syllable, and every Old Hangul syllable whole, in NFC", async () => {
    const { malformedOldHangul } = await koText();
    for (const text of texts) {
      expect(malformedOldHangul(text), text.slice(0, 40)).toBeNull();
      expect(text.normalize("NFC")).toBe(text);
      expect(text).not.toMatch(/(^|[\s㐀-鿿，。〮〯])[〮〯]/u);
      expect(text).not.toMatch(/[·:ㆍ]/);
    }
    // The songs carry about 3,050 방점; the 漢詩 none.
    const marks = (all.match(/[〮〯]/g) ?? []).length;
    expect(marks).toBeGreaterThan(3000);
    expect(marks).toBeLessThan(3200);
  });

  it("keeps the compatibility jamo the songs write after a Hanja, and no other", () => {
    for (const word of ["四祖ㅣ", "先考ㆆ", "狄人ㅅ", "英主ㅿ", "獨夫受ㄹ", "讓兄ㄱ", "間ㄷ"]) expect(count(all, word), word).toBeGreaterThan(0);
    expect(all.replace(/(?<=[㐀-鿿])[ㄱㄷㄹㅅㅣㆆㅿ]/gu, "")).not.toMatch(/[ㄱ-ㆎ]/);
  });

  it("lists each correction once, with a scan page, and each 장 it names", async () => {
    const { SONG_ERRATA, HANSHI_ERRATA, UNREADABLE, fromPrint } = await work();
    for (const [n, from, to, page] of [...SONG_ERRATA, ...HANSHI_ERRATA]) {
      expect(n, from).toBeGreaterThanOrEqual(1);
      expect(n, from).toBeLessThanOrEqual(125);
      expect(from, String(n)).not.toBe(to);
      expect(page, `${n} ${from}`).toMatch(/^(1-2|3-4|5-6|7-8|9-10)\/\d+$/);
    }
    for (const [n, , to] of SONG_ERRATA) expect(texts[n - 1], `제${n}장 ${to}`).toContain(fromPrint(to));
    for (const [n, words, page] of UNREADABLE) {
      expect(texts[n - 1], `제${n}장 ${words}`).toContain(fromPrint(words));
      expect(page).toMatch(/^(1-2|3-4|5-6|7-8|9-10)\/\d+$/);
    }
  });

  it("keeps passages to one card", () => {
    const lengths = texts.map((t) => t.length).sort((a, b) => a - b);
    expect(lengths[0]).toBeGreaterThanOrEqual(40);
    expect(lengths.at(-1)).toBeLessThanOrEqual(488);
  });
});

const cachedFile = (name: string) => new URL(`../../../.cache/web/${name}`, import.meta.url);
const offline = {
  refresh: false,
  wsFetch: async (_helpers: object, _url: string, name: string) => {
    if (!existsSync(cachedFile(name))) throw new Error(`offline test: ${name} is not cached`);
    return readFileSync(cachedFile(name), "utf8");
  },
};
const { wsBatchCacheNames } = await load<{ wsBatchCacheNames: (request: { revids: number[] }, options: { name: string }) => string[] }>("../../../scripts/works/ko/_wikisource.mjs");
const cached = wsBatchCacheNames({ revids: [(await work()).REVID] }, { name: "yongbieocheonga" }).every((name) => existsSync(cachedFile(name)));

describe.skipIf(!cached)("용비어천가 against its sources (from the download cache and the vendored 실록 file)", () => {
  it("is exactly the songs and 漢詩 the sources give, corrected", async () => {
    const { loadPage, loadSillok, buildUnits } = await work();
    const units = buildUnits(await loadPage(offline), loadSillok());
    expect(units.map((u) => u.text)).toEqual(texts);
  });
});

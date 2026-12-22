// 대한민국 주요 법률 제정 연대기 (scripts/works/ko/landmark-laws.mjs): checks the built book file directly
// (public/books/landmark-laws.json), so it runs before the work is in the catalog, and compares it with the
// module's own reading of the law.go.kr pages in .cache/web (that suite is skipped when they are not cached).
// Rebuild with
//   node scripts/build-books.mjs --only=landmark-laws --no-catalog
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork, WorkCredit } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/landmark-laws.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
// Every cut falls where a line starts, so the boundary review, which joins merged passages with the work's
// joiner ("\n"), puts back what the cut took out: a law's passages joined with line breaks are its text,
// before and after the review.
/** The passages of section `index`, in order. */
const sectionTexts = (index: number) => book.passages.filter(([section]) => section === index).map(([, , text]) => text);
const sectionText = (index: number) => sectionTexts(index).join("\n");
/** A heading line of a law's body: '제1장 총칙', '제1편 총칙', '제2절 주소'. */
const HEADING = /^제\d+(?:편|장|절|관)(?:\s|$)/;

type Law = { name: string; no: number; promulgated: string; lsiSeq: number; efYd: string };
type Block = { headings: string[]; lines: string[] };
type Module = {
  default: {
    id: string;
    title: string;
    englishTitle: string;
    language: string;
    author: string;
    category: string;
    yearLabel: string;
    description: string;
    credit: WorkCredit;
    joiner: string;
    books: { title: string }[];
  };
  LAWS: Law[];
  KEPT: Record<number, number>;
  PASSAGE_END: RegExp;
  label: (law: Law) => string;
  readLaw: (law: Law, html: string) => unknown;
  lawBlocks: (law: Law, parsed: unknown) => { blocks: Block[]; kept: number; whole: boolean };
  fixBlocks: (law: Law, blocks: Block[]) => Block[];
};
const loadModule = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/ko/landmark-laws.mjs", import.meta.url).href)) as Module;

/** One book and one section per law, in the order of promulgation. */
const LABELS = [
  "1948. 7. 17. 정부조직법 (법률 제1호)",
  "1948. 12. 1. 국가보안법 (법률 제10호)",
  "1948. 12. 20. 국적법 (법률 제16호)",
  "1949. 6. 21. 농지개혁법 (법률 제31호)",
  "1949. 7. 4. 지방자치법 (법률 제32호)",
  "1949. 12. 31. 교육법 (법률 제86호)",
  "1953. 5. 10. 근로기준법 (법률 제286호)",
  "1953. 9. 18. 형법 (법률 제293호)",
  "1954. 9. 23. 형사소송법 (법률 제341호)",
  "1958. 2. 22. 민법 (법률 제471호)",
  "1960. 4. 4. 민사소송법 (법률 제547호)",
  "1961. 12. 31. 도로교통법 (법률 제941호)",
  "1962. 1. 20. 상법 (법률 제1000호)",
  "1963. 11. 5. 산업재해보상보험법 (법률 제1438호)",
  "1963. 12. 16. 의료보험법 (법률 제1623호)",
  "1973. 12. 24. 국민복지연금법 (법률 제2655호)",
  "1981. 3. 5. 주택임대차보호법 (법률 제3379호)",
  "1986. 12. 31. 최저임금법 (법률 제3927호)",
  "1987. 12. 4. 남녀고용평등법 (법률 제3989호)",
  "1988. 8. 5. 헌법재판소법 (법률 제4017호)",
  "1996. 12. 31. 공공기관의정보공개에관한법률 (법률 제5242호)",
  "1999. 9. 7. 국민기초생활보장법 (법률 제6024호)",
  "2007. 4. 10. 장애인차별금지 및 권리구제 등에 관한 법률 (법률 제8341호)",
  "2007. 5. 17. 가족관계의 등록 등에 관한 법률 (법률 제8435호)",
  "2011. 3. 29. 개인정보 보호법 (법률 제10465호)",
  "2015. 3. 27. 부정청탁 및 금품등 수수의 금지에 관한 법률 (법률 제13278호)",
  "2021. 1. 26. 중대재해 처벌 등에 관한 법률 (법률 제17907호)",
];
/**
 * The laws longer than 60 articles, kept from their start to a chapter boundary: their last article kept, and the
 * heading that opens the part left out.
 */
const EXCERPTS: Record<string, [number, string]> = {
  지방자치법: [51, "제3장 선거"],
  교육법: [14, "제2장 교육구와 교육위원회"],
  근로기준법: [49, "제5장 녀자와 소년"],
  형법: [40, "제3장 형"],
  형사소송법: [59, "제7장 송달"],
  민법: [30, "제3장 법인"],
  민사소송법: [46, "제2장 당사자"],
  도로교통법: [54, "제6장 운전면허"],
  상법: [45, "제2편 상행위"],
  국민복지연금법: [23, "제3장 급여"],
  헌법재판소법: [40, "제4장 특별심판절차"],
  "가족관계의 등록 등에 관한 법률": [19, "제4장 신고"],
  "개인정보 보호법": [57, "제8장 보칙"],
};
/** The first passage as cut (the first of a run the review may join) and the last. */
const FIRST =
  "제1장 총칙\n제1조 본법은 정부의 행정조직의 대강을 정하여 통일적이고 체계있는 국무수행을 기함을 목적으로 한다.\n제2조 대통령은 행정권의 수반으로서 법령에 의하여 모든 행정기관을 통할하고 국무총리ㆍ행정각부장관ㆍ지방행정의 장의 명령이나 처분이 위법 혹은 부당하다고 인정할 때에는 그것을 중지 또는 취소할 수 있다.";
const LAST =
  "제2조(다른 법률의 개정) 법원조직법 중 일부를 다음과 같이 개정한다.\n제32조제1항제3호에 아목을 다음과 같이 신설한다.\n아. 「중대재해 처벌 등에 관한 법률」 제6조제1항ㆍ제3항 및 제10조제1항에 해당하는 사건";

const nameOf = (label: string) => /^[\d. ]+\. (.+) \(법률 제\d+호\)$/.exec(label)![1];

describe("대한민국 주요 법률 제정 연대기 (landmark-laws)", () => {
  it("is one book and one section per law, in the order of promulgation", () => {
    expect(book.id).toBe("landmark-laws");
    expect(book.books).toEqual(LABELS);
    expect(book.sections).toEqual(LABELS.map((label, i) => [i, label]));
    // 879 as cut; merging every boundary the review may merge would leave 555.
    expect(book.passages.length).toBeGreaterThan(540);
    expect(book.passages.length).toBeLessThan(900);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("gives its metadata in Korean and credits the 국가법령정보센터", async () => {
    const module = await loadModule();
    const work = module.default;
    expect(work.id).toBe("landmark-laws");
    expect(work.language).toBe("ko");
    expect(work.title).toBe("대한민국 주요 법률 제정 연대기");
    expect(work.englishTitle).toBe("Landmark Laws of the Republic of Korea as Enacted, 1948–2021");
    expect(work.author).toBe("대한민국");
    expect(work.category).toBe("history-documents");
    expect(work.yearLabel).toBe("1948–2021");
    expect(work.description).toBe("1948년 정부조직법(법률 제1호)부터 2021년 중대재해 처벌 등에 관한 법률까지, 제정 당시의 조문으로 읽는 대한민국의 주요 법률 스물일곱 편.");
    expect(work.credit).toEqual({ text: "국가법령정보센터(법제처)", url: "https://www.law.go.kr" });
    // Articles and 항 stay on lines of their own when the build joins two passages.
    expect(work.joiner).toBe("\n");
    expect(work.books.map((b) => b.title)).toEqual(LABELS);
    expect(module.LAWS.map(module.label)).toEqual(LABELS);
    for (const text of [work.title, work.author, work.yearLabel, work.description, work.credit.text, ...book.books, ...book.sections.map(([, label]) => label)]) {
      expect(text).not.toMatch(/[A-Za-z]/);
    }
  });

  it("opens with the 정부조직법's first articles and closes with the 중대재해 처벌 등에 관한 법률's 부칙", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps a law of up to 60 articles whole with its 부칙, and a longer one from its start to a chapter boundary", async () => {
    const { KEPT, LAWS } = await loadModule();
    LABELS.forEach((label, i) => {
      const name = nameOf(label);
      const lines = sectionText(i).split("\n");
      expect(lines[0], name).toMatch(/^제1(?:편|장) |^제1조/);
      const supplement = lines.findIndex((line) => /^(?:제\d+장 )?부칙$/.test(line));
      const body = supplement < 0 ? lines : lines.slice(0, supplement);
      const articles = body.map((line) => /^제(\d+)조(?:의\d+)?(?=[\s(])/.exec(line)?.[1]).filter(Boolean).map(Number);
      // Articles run from 제1조, in order; the body's last is the law's KEPT count.
      expect(articles[0], name).toBe(1);
      expect(articles.every((n, k) => k === 0 || n === articles[k - 1] + 1), name).toBe(true);
      expect(articles.at(-1), name).toBe(KEPT[LAWS[i].no]);
      if (EXCERPTS[name]) {
        const [last, next] = EXCERPTS[name];
        expect(articles.at(-1), name).toBe(last);
        expect(supplement, name).toBe(-1);
        expect(lines, name).not.toContain(next);
        // From its start through its 총칙.
        expect(lines.filter((line) => HEADING.test(line)).slice(0, 2).join(" "), name).toMatch(/총칙|총강/);
      } else {
        expect(supplement, name).toBeGreaterThan(0);
        expect(articles.at(-1), name).toBeLessThanOrEqual(60);
      }
    });
    expect(Object.keys(EXCERPTS).every((name) => LABELS.some((label) => nameOf(label) === name))).toBe(true);
  });

  it("puts right the Hangul text's misreadings of the 국한문 and its lost character", () => {
    const all = texts.join("\n");
    for (const fixed of ["점수제에 의거하되", "점수제를 적용하지", "토지현상에 의한다", "소참케 하여", "산전산후의 여자가", "생년월일, 이력 기타", "작성 연월일과", "사상자수 및 부상정도", "도로를 원상으로 회복", "노상주차장", "도로에서 노점 기타", "사업이 수차의 도급에", "수등급으로", "체납처분의 예에", "때에는 유산ㆍ조산", "사물의 성상 또는 상황", "대법관의 예에 준한다", "①영유아보육법중"]) {
      expect(all, fixed).toContain(fixed);
    }
    expect(all).not.toMatch(/점삭제|토지현장|삼획|소삼케|녀자가|리력|사상자삭|원장으로 회복|로점|삭차|삭등급|의 례에|류산|성장 또는 상황|\?유아/);
  });

  it("leaves out the site's notes and tags, the 부칙 headings' act numbers, and other acts' 부칙", () => {
    for (const text of texts) {
      // Tags, 부칙 act numbers, markup (the 청탁금지법's own text brackets a clause in [ ]).
      expect(text).not.toMatch(/[<>{}]|&[a-z]+;|&#\d+;/);
      expect(text).not.toMatch(/[-□�?]/); // private-use glyphs, placeholders, U+FFFD, a lost character
      expect(text).not.toMatch(/개정 \d{4}\. |전문개정|본조신설|헌가|헌마|헌바|시행일 :/); // the site's tags and notes
      expect(text).not.toMatch(/생략|\(건축법\)|\(국민연금법\)|법률 제(?:1212|8974|8541)호/); // other acts' 부칙
      expect(text).not.toMatch(/^\s|\s$|\n\s|\s\n| {2}/);
    }
    expect(texts.filter((text) => /^부칙$/m.test(text))).toHaveLength(LABELS.length - Object.keys(EXCERPTS).length - 1);
    expect(texts.filter((text) => /^제6장 부칙$/m.test(text))).toHaveLength(1);
  });

  it("ends every passage on a sentence or on an item of a list, never on a heading or a lead-in", async () => {
    const { PASSAGE_END } = await loadModule();
    for (const text of texts) {
      expect(PASSAGE_END.test(text), text.slice(-60)).toBe(true);
      const last = text.split("\n").at(-1)!;
      expect(HEADING.test(last) || /^(?:제\d+장 )?부칙$/.test(last), last).toBe(false);
      expect(last).not.toMatch(/다음과 같(?:다|이 [^.]*)\.$|다음 각 (?:호|목)[^.]*\.$|:$/);
      expect(text).not.toMatch(/^(?:1|가)\. /);
    }
    // The passages that end on an item of a list rather than a sentence: an article whose list runs to its end.
    const items = texts.filter((text) => !endsComplete(text, "ko"));
    expect(items.length).toBeLessThan(texts.length * 0.07);
    for (const text of items) expect(text.split("\n").at(-1)).toMatch(/^(?:\d+(?:의\d+)?|[가-하])\. /);
  });

  it("keeps passages to a card's length", () => {
    for (const text of texts) {
      expect(text.length).toBeGreaterThanOrEqual(30);
      expect(text.length).toBeLessThanOrEqual(488);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });
});

const cacheFile = (law: Law) => new URL(`../../../.cache/web/ko/lawgo/${law.lsiSeq}-${law.efYd}.html`, import.meta.url);
const cached = await (async () => {
  const { LAWS } = await loadModule();
  return LAWS.every((law) => existsSync(cacheFile(law)));
})();

describe.skipIf(!cached)("landmark-laws against the cached law.go.kr pages", () => {
  it("keeps every line of each law's kept part, in order, and nothing else", async () => {
    const module = await loadModule();
    module.LAWS.forEach((law, i) => {
      const parsed = module.readLaw(law, readFileSync(cacheFile(law), "utf8"));
      const { blocks, kept } = module.lawBlocks(law, parsed);
      expect(kept, law.name).toBe(module.KEPT[law.no]);
      const lines = module.fixBlocks(law, blocks).flatMap((block) => [...block.headings, ...block.lines]);
      expect(sectionText(i), law.name).toBe(lines.join("\n"));
    });
  });
});

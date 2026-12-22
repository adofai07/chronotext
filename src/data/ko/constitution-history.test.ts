// 대한민국 헌법 변천사 (scripts/works/ko/constitution-history.mjs): checks the built book file directly
// (public/books/constitution-history.json), so it runs before the work is in the catalog, and compares it with
// the module's own reading of the pinned Wikisource revisions in .cache/web (that suite is skipped when they are
// not cached). Rebuild with
//   node scripts/build-books.mjs --only=constitution-history --no-catalog
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/constitution-history.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
// Every cut falls where a line starts, so the boundary review, which joins merged passages with the work's
// joiner ("\n"), puts back what the cut took out: a version's passages joined with line breaks are its text,
// before and after the review.
/** The text of section `index`: its passages joined with line breaks. */
const sectionText = (index: number) =>
  book.passages
    .filter(([section]) => section === index)
    .map(([, , text]) => text)
    .join("\n");
/** A heading line: '제1장 총강', '제1절 대통령', '제2관 국무회의'. */
const HEADING = /^제\d+(?:장|절|관)(?:\s|$)/;
/** An article's first line: '제1조 …', '제7조의2 …'. */
const ARTICLE = /^(제\d+조(?:의\d+)?) /;
/** The articles of a section's text, before its 부칙. */
const articlesOf = (text: string) => {
  const lines = text.split("\n");
  const supplement = lines.indexOf("부칙");
  return (supplement < 0 ? lines : lines.slice(0, supplement)).map((line) => ARTICLE.exec(line)?.[1]).filter((n): n is string => Boolean(n));
};

type Block = { headings: string[]; lines: string[] };
type Article = { number: string; key: string };
type Version = { n: number; revid: number; label: string; title: string };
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
    credit?: unknown;
    joiner: string;
    books: { title: string; load: (helpers: object) => Promise<Map<number, { title: string; content: string }>> }[];
  };
  VERSIONS: Version[];
  KEPT: Record<number, number>;
  PASSAGE_END: RegExp;
  parseVersion: (wikitext: string, version: Version) => { articles: Article[] };
  sections: (pages: Map<number, { title: string; content: string }>) => { label: string; blocks: Block[]; kept: number; preamble: boolean }[];
};
const loadModule = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/ko/constitution-history.mjs", import.meta.url).href)) as Module;

const LABELS = [
  "제헌 헌법 (1948. 7. 17.)",
  "제1차 개정 (1952. 7. 7.)",
  "제2차 개정 (1954. 11. 29.)",
  "제3차 개정 (1960. 6. 15.)",
  "제4차 개정 (1960. 11. 29.)",
  "제5차 개정 (1962. 12. 26.)",
  "제6차 개정 (1969. 10. 21.)",
  "제7차 개정 (1972. 12. 27.)",
  "제8차 개정 (1980. 10. 27.)",
  "제9차 개정 (1987. 10. 29.)",
];
/** How many articles each section holds: the 제헌 헌법's 103, then what each amendment changed or added. */
const KEPT = [103, 21, 27, 46, 0, 120, 4, 69, 87, 70];
/** How each section opens: the 전문 of 1948 and of the four whole revisions, or the first heading of what changed. */
const OPENINGS = [
  "유구한 역사와 전통에 빛나는 우리들 대한국민은 기미 삼일운동으로 대한민국을 건립하여",
  "제3장 국회\n제31조 입법권은 국회가 행한다.\n국회는 민의원과 참의원으로써 구성한다.",
  "제1장 총강\n제7조의2 대한민국의 주권의 제약 또는 영토의 변경을 가져올 국가안위에 관한 중대사항은",
  "제2장 국민의 권리의무\n제10조 모든 국민은 거주와 이전의 자유를 제한받지 아니하며",
  "부칙\n이 헌법 시행 당시의 국회는 단기 4293년 3월 15일에 실시된 대통령, 부통령선거에 관련하여",
  "유구한 역사와 전통에 빛나는 우리 대한국민은 3·1운동의 숭고한 독립정신을 계승하고 4·19의거와 5·16혁명의 이념에 입각하여",
  "제3장 통치기구\n제1절 국회\n제36조",
  "유구한 역사와 전통에 빛나는 우리 대한국민은 3·1운동의 숭고한 독립정신과 4·19의거 및 5·16혁명의 이념을 계승하고",
  "유구한 민족사, 빛나는 문화, 그리고 평화애호의 전통을 자랑하는 우리 대한국민은",
  "유구한 역사와 전통에 빛나는 우리 대한국민은 3·1운동으로 건립된 대한민국임시정부의 법통과 불의에 항거한 4·19민주이념을 계승하고,",
];
/** The articles each partial revision changed or added (each tagged with its date on the page). */
const PARTIAL: Record<number, string[]> = {
  1: ["제31조", "제32조", "제33조", "제35조", "제36조", "제37조", "제38조", "제39조", "제40조", "제45조", "제46조", "제47조", "제49조", "제53조", "제54조", "제69조", "제70조", "제70조의2", "제73조", "제81조", "제98조"],
  4: [],
  6: ["제36조", "제39조", "제61조", "제69조"],
};
const FIRST =
  "유구한 역사와 전통에 빛나는 우리들 대한국민은 기미 삼일운동으로 대한민국을 건립하여 세계에 선포한 위대한 독립정신을 계승하여 이제 민주독립국가를 재건함에 있어서 정의인도와 동포애로써 민족의 단결을 공고히 하며 모든 사회적 폐습을 타파하고 민주주의제제도를 수립하여 정치, 경제, 사회, 문화의 모든 영역에 있어서 각인의 기회를 균등히 하고 능력을 최고도로 발휘케 하며 각인의 책임과 의무를 완수케하여 안으로는 국민생활의 균등한 향상을 기하고 밖으로는 항구적인 국제평화의 유지에 노력하여 우리들과 우리들의 자손의 안전과 자유와 행복을 영원히 확보할 것을 결의하고 우리들의 정당 또 자유로히 선거된 대표로써 구성된 국회에서 단기 4281년 7월 12일 이 헌법을 제정한다.";
const LAST =
  "제5조 이 헌법시행 당시의 법령과 조약은 이 헌법에 위배되지 아니하는 한 그 효력을 지속한다.\n제6조 이 헌법시행 당시에 이 헌법에 의하여 새로 설치될 기관의 권한에 속하는 직무를 행하고 있는 기관은 이 헌법에 의하여 새로운 기관이 설치될 때까지 존속하며 그 직무를 행한다.";

describe("대한민국 헌법 변천사 (constitution-history)", () => {
  it("is one book with a section per version, 1948 to 1987", () => {
    expect(book.id).toBe("constitution-history");
    expect(book.books).toEqual(["대한민국 헌법 변천사"]);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    // 416 as cut; merging every boundary the review may merge would leave 228.
    expect(book.passages.length).toBeGreaterThan(220);
    expect(book.passages.length).toBeLessThan(430);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("gives its metadata in Korean, with no credit, as the other works from Korean Wikisource", async () => {
    const module = await loadModule();
    const work = module.default;
    expect(work.id).toBe("constitution-history");
    expect(work.language).toBe("ko");
    expect(work.title).toBe("대한민국 헌법 변천사");
    expect(work.englishTitle).toBe("The Constitution of the Republic of Korea and Its Amendments, 1948–1987");
    expect(work.author).toBe("대한민국");
    expect(work.category).toBe("history-documents");
    expect(work.yearLabel).toBe("1948–1987");
    expect(work.description).toBe("1948년 제헌 헌법의 전문부터 1987년 제9차 개정 헌법의 부칙까지, 제헌 헌법 전체와 아홉 차례의 개정이 바꾸거나 새로 넣은 조문.");
    expect(work.credit).toBeUndefined();
    expect(work.joiner).toBe("\n");
    expect(module.VERSIONS.map((version) => version.label)).toEqual(LABELS);
    expect(LABELS.map((_, i) => module.KEPT[i + 1])).toEqual(KEPT);
    for (const text of [work.title, work.author, work.yearLabel, work.description, ...book.books, ...LABELS]) expect(text).not.toMatch(/[A-Za-z]/);
  });

  it("opens with the 1948 전문 and closes with the 1987 부칙", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("gives the 제헌 헌법 whole, from its 전문 to its promulgation", () => {
    const text = sectionText(0);
    expect(text.startsWith(`${FIRST}\n제1장 총강\n제1조 대한민국은 민주공화국이다.\n`)).toBe(true);
    expect(articlesOf(text)).toEqual(Array.from({ length: 103 }, (_, i) => `제${i + 1}조`));
    expect(text.split("\n").filter((line) => HEADING.test(line))).toEqual([
      "제1장 총강",
      "제2장 국민의 권리의무",
      "제3장 국회",
      "제4장 정부",
      "제1절 대통령",
      "제2절 국무원",
      "제3절 행정각부",
      "제5장 법원",
      "제6장 경제",
      "제7장 재정",
      "제8장 지방자치",
      "제9장 헌법개정",
      "제10장 부칙",
    ]);
    expect(text.endsWith("\n대한민국국회의장은 대한민국국회에서 제정된 대한민국 헌법을 이에 공포한다.\n단기 4281년 7월 17일\n대한민국국회의장 이승만")).toBe(true);
  });

  it("gives each amendment as what it changed: its articles, a new 전문 where it gave one, and its own 부칙", () => {
    LABELS.forEach((label, i) => {
      const text = sectionText(i);
      expect(text.startsWith(OPENINGS[i]), label).toBe(true);
      expect(articlesOf(text), label).toHaveLength(KEPT[i]);
      if (PARTIAL[i]) expect(articlesOf(text), label).toEqual(PARTIAL[i]);
      if (i === 0) return;
      // Each amendment's 부칙 closes its section, once.
      const lines = text.split("\n");
      expect(lines.filter((line) => line === "부칙"), label).toHaveLength(1);
      // A 전문 only where the amendment gave a new one: 1962, 1972, 1980, 1987.
      expect(/^유구한 /.test(text), label).toBe([5, 7, 8, 9].includes(i));
      // Each article once, its headings where they change.
      const articles = articlesOf(text);
      expect(new Set(articles).size, label).toBe(articles.length);
    });
    // The 1960 amendments, the 1962 revision's preamble words, the 1972 chapter on the 통일주체국민회의.
    expect(sectionText(3)).toContain("제8장 헌법재판소\n제83조의3 ");
    expect(sectionText(7)).toContain("제3장 통일주체국민회의\n");
    expect(sectionText(9)).toContain("제70조 대통령의 임기는 5년으로 하며, 중임할 수 없다.");
  });

  it("leaves out the site's tags, deleted articles and the 부칙 headings' act numbers", () => {
    for (const text of texts) {
      expect(text).not.toMatch(/[<>[\]{}]|&[a-z]+;|''|\*|==/); // tags, wiki markup
      expect(text).not.toMatch(/삭제|전문개정|본조신설|개정 \d|헌법 제\d+호/);
      expect(text).not.toMatch(/[-□�?]/);
      expect(text).not.toMatch(/^\s|\s$|\n\s|\s\n| {2}/);
    }
  });

  it("ends every passage on a sentence or on an item of a list, but for the 1948 signature", async () => {
    const { PASSAGE_END } = await loadModule();
    const open = texts.filter((text) => !PASSAGE_END.test(text));
    expect(open).toHaveLength(1);
    expect(open[0].endsWith("단기 4281년 7월 17일\n대한민국국회의장 이승만")).toBe(true);
    for (const text of texts) {
      const last = text.split("\n").at(-1)!;
      expect(HEADING.test(last) || last === "부칙", last).toBe(false);
      expect(text).not.toMatch(/^(?:1|가)\. /);
    }
    // Lists the constitution sets without periods end a few passages: the 국무회의's matters, 1960–1987.
    const items = texts.filter((text) => !endsComplete(text, "ko") && PASSAGE_END.test(text));
    expect(items.length).toBeLessThanOrEqual(8);
  });

  it("keeps passages to a card's length", () => {
    for (const text of texts) {
      expect(text.length).toBeGreaterThanOrEqual(30);
      expect(text.length).toBeLessThanOrEqual(488);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });
});

/** The cache name of the pinned revisions' api.php batch, as wsBatch names it. */
const batchFile = async () => {
  const { wsBatchCacheNames } = (await import(/* @vite-ignore */ new URL("../../../scripts/works/ko/_wikisource.mjs", import.meta.url).href)) as {
    wsBatchCacheNames: (request: { revids: number[] }, options: { name: string }) => string[];
  };
  const { VERSIONS } = await loadModule();
  return new URL(`../../../.cache/web/${wsBatchCacheNames({ revids: VERSIONS.map((v) => v.revid) }, { name: "constitution-history" })[0]}`, import.meta.url);
};
const cached = existsSync(await batchFile());

describe.skipIf(!cached)("constitution-history against the cached Wikisource revisions", () => {
  /** The pages, read from the cache only: a fetcher that never downloads. */
  const pages = async () => {
    const module = await loadModule();
    const wsFetch = async (_helpers: object, _url: string, name: string) => readFileSync(new URL(`../../../.cache/web/${name}`, import.meta.url), "utf8");
    return { module, pages: await module.default.books[0].load({ wsFetch }) };
  };

  it("keeps every line the module reads for each version, in order", async () => {
    const { module, pages: batch } = await pages();
    module.sections(batch).forEach(({ label, blocks, kept }, i) => {
      expect(label).toBe(LABELS[i]);
      expect(kept).toBe(KEPT[i]);
      expect(sectionText(i), label).toBe(blocks.flatMap((block) => [...block.headings, ...block.lines]).join("\n"));
    });
  });

  it("never repeats an article the amendment left as it was", async () => {
    const { module, pages: batch } = await pages();
    const versions = module.VERSIONS.map((version) => module.parseVersion(batch.get(version.revid)!.content, version));
    LABELS.forEach((label, i) => {
      if (i === 0) return;
      const before = new Set(versions[i - 1].articles.map((article) => article.key));
      const shown = new Set(articlesOf(sectionText(i)));
      const repeated = versions[i].articles.filter((article) => shown.has(article.number) && before.has(article.key));
      expect(repeated.map((article) => article.number), label).toEqual([]);
    });
  });
});

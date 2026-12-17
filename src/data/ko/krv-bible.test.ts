// 성경전서 개역한글판 (scripts/works/ko/krv-bible.mjs): the built book file, read directly, so it runs
// before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=krv-bible --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const work = JSON.parse(readFileSync(new URL("../../../public/books/krv-bible.json", import.meta.url), "utf8")) as CompactWork;
const texts = work.passages.map(([, , text]) => text);
const all = texts.join("\n");
const count = (re: RegExp) => (all.match(re) ?? []).length;

type Meta = { title: string; englishTitle: string; author: string; category: string; yearLabel: string; description: string; format: string };
type Module = { default: Meta; SENTENCE_END: RegExp };
const loadModule = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/ko/krv-bible.mjs", import.meta.url).href)) as Module;

/** The 66 books as 대한성서공회 names them, with their chapter counts. */
const BOOKS: Array<[string, number]> = [
  ["창세기", 50], ["출애굽기", 40], ["레위기", 27], ["민수기", 36], ["신명기", 34], ["여호수아", 24], ["사사기", 21], ["룻기", 4],
  ["사무엘상", 31], ["사무엘하", 24], ["열왕기상", 22], ["열왕기하", 25], ["역대상", 29], ["역대하", 36], ["에스라", 10],
  ["느헤미야", 13], ["에스더", 10], ["욥기", 42], ["시편", 150], ["잠언", 31], ["전도서", 12], ["아가", 8], ["이사야", 66],
  ["예레미야", 52], ["예레미야애가", 5], ["에스겔", 48], ["다니엘", 12], ["호세아", 14], ["요엘", 3], ["아모스", 9], ["오바댜", 1],
  ["요나", 4], ["미가", 7], ["나훔", 3], ["하박국", 3], ["스바냐", 3], ["학개", 2], ["스가랴", 14], ["말라기", 4],
  ["마태복음", 28], ["마가복음", 16], ["누가복음", 24], ["요한복음", 21], ["사도행전", 28], ["로마서", 16], ["고린도전서", 16],
  ["고린도후서", 13], ["갈라디아서", 6], ["에베소서", 6], ["빌립보서", 4], ["골로새서", 4], ["데살로니가전서", 5],
  ["데살로니가후서", 3], ["디모데전서", 6], ["디모데후서", 4], ["디도서", 3], ["빌레몬서", 1], ["히브리서", 13], ["야고보서", 5],
  ["베드로전서", 5], ["베드로후서", 3], ["요한일서", 5], ["요한이서", 1], ["요한삼서", 1], ["유다서", 1], ["요한계시록", 22],
];

/** The verses this edition prints as '(없음)': their numbers are skipped. */
const OMITTED = [
  "마태복음 17:21", "마태복음 18:11", "마태복음 23:14", "마가복음 9:44", "마가복음 9:46", "마가복음 11:26", "마가복음 15:28",
  "누가복음 17:36", "누가복음 23:17", "사도행전 8:37", "사도행전 15:34", "사도행전 28:29", "로마서 16:24",
];

/** Each passage with its chapter label ("창세기 1:") and verse range. */
const passages = work.passages.map(([section, , text, suffix]) => {
  const [from, to = from] = (suffix ?? "").split("–").map(Number);
  return { chapter: work.sections[section][1], book: work.books[work.sections[section][0]], from, to, text };
});
/** The one passage holding verse `verse` of `chapter` ("요한복음 3:"). */
const verse = (chapter: string, n: number) => {
  const found = passages.filter((p) => p.chapter === chapter && p.from <= n && n <= p.to);
  expect(found, `${chapter}${n}`).toHaveLength(1);
  return found[0];
};

describe("성경전서 개역한글판", () => {
  it("has the 66 books in canonical order, each with all its chapters as sections", () => {
    expect(work.books).toEqual(BOOKS.map(([name]) => name));
    expect(work.sections).toHaveLength(1189);
    const labels = work.sections.map(([book, label]) => [book, label]);
    expect(labels).toEqual(BOOKS.flatMap(([name, chapters], b) => Array.from({ length: chapters }, (_, c) => [b, `${name} ${c + 1}:`])));
  });

  it("has Korean metadata, with only the search title in English", async () => {
    const meta = (await loadModule()).default;
    expect(meta.title).toBe("성경전서 개역한글판");
    expect(meta.englishTitle).toBe("Korean Revised Version (1961)");
    expect(meta.author).toBe("대한성서공회");
    expect(meta.category).toBe("series-canons");
    expect(meta.yearLabel).toBe("1961");
    expect(meta.format).toBe("verse");
    expect(meta.description).toMatch(/^[^A-Za-z]+\.$/);
  });

  it("cites every verse once, in order: verse ranges run on without gaps except the omitted verses", () => {
    const skipped = new Set(OMITTED);
    let previous: (typeof passages)[number] | undefined;
    for (const p of passages) {
      expect(p.to, `${p.chapter}${p.from}`).toBeGreaterThanOrEqual(p.from);
      let expected = previous?.chapter === p.chapter ? previous.to + 1 : 1;
      while (skipped.has(`${p.chapter}${expected}`)) expected++;
      expect(`${p.chapter}${p.from}`).toBe(`${p.chapter}${expected}`);
      previous = p;
    }
    // Chapters end on their last verse (1 Samuel 30 has 30 verses in this edition, Song of Songs 6 has 14).
    const last = (chapter: string) => Math.max(...passages.filter((p) => p.chapter === chapter).map((p) => p.to));
    expect([last("창세기 50:"), last("사무엘상 30:"), last("시편 119:"), last("아가 6:"), last("요한삼서 1:"), last("요한계시록 22:")]).toEqual([26, 30, 176, 14, 15, 21]);
  });

  it("opens on Genesis 1:1 and closes on Revelation 22:21", () => {
    expect(passages[0]).toMatchObject({ chapter: "창세기 1:", from: 1 });
    expect(passages[0].text.startsWith("태초에 하나님이 천지를 창조하시니라 땅이 혼돈하고 공허하며")).toBe(true);
    expect(passages.at(-1)).toMatchObject({ chapter: "요한계시록 22:", to: 21 });
    expect(passages.at(-1)!.text.endsWith("주 예수의 은혜가 모든 자들에게 있을찌어다 아멘")).toBe(true);
  });

  it("keeps famous verses word for word", () => {
    expect(verse("창세기 1:", 1).text).toContain("태초에 하나님이 천지를 창조하시니라");
    expect(verse("창세기 1:", 2).text).toContain("흑암이 깊음 위에 있고 하나님의 신은 수면에 운행하시니라");
    expect(verse("요한복음 3:", 16).text).toContain(
      "하나님이 세상을 이처럼 사랑하사 독생자를 주셨으니 이는 저를 믿는 자마다 멸망치 않고 영생을 얻게 하려 하심이니라",
    );
    expect(verse("시편 23:", 1).text).toContain("여호와는 나의 목자시니 내가 부족함이 없으리로다");
    expect(verse("출애굽기 28:", 36).text).toContain("「여호와께 성결」이라 하고");
  });

  it("keeps the 1961 spelling and wording, never the 1988 respelling or a later revision", () => {
    expect(count(/찌니라/g)).toBe(468);
    expect(count(/세째/g)).toBe(47);
    expect(count(/일찌기/g)).toBe(54);
    expect(count(/할쌔/g)).toBe(37);
    expect(count(/세례/g)).toBe(101);
    expect(count(/문둥병/g)).toBe(51);
    expect(count(/침례|나병|셋째|일찍이/g)).toBe(0);
    expect(verse("창세기 2:", 14).text).toContain("세째 강의 이름은 힛데겔이라");
    expect(verse("마태복음 3:", 11).text).toContain("물로 세례를 주거니와");
    expect(verse("레위기 13:", 2).text).toContain("그 피부에 문둥병 같이 되거든");
  });

  it("reads as the publisher prints: its corrections, dashes and ellipses, and no added punctuation", () => {
    expect(verse("로마서 11:", 30).text).toContain("이스라엘의 순종치 아니함으로");
    // Where the Wikisource copy reads as holybible, the shared reading stays, not the publisher's later one.
    expect(verse("빌립보서 2:", 7).text).toContain("오히려 자기를 비어 종의 형체를 가져");
    expect(verse("민수기 18:", 11).text).toContain("내게 돌릴 것이 이것이니");
    expect(verse("마태복음 16:", 5).text).toContain("건너편으로 갈쌔 떡 가져가기를");
    expect(verse("욥기 29:", 2).text).toContain("지내던 것 같이 되었으면―");
    expect(verse("욥기 29:", 4).text).toContain("지내었으면― 그 때는");
    expect(verse("고린도전서 9:", 15).text).toContain("내가 차라리 죽을찌언정…… 누구든지");
    expect(verse("열왕기상 18:", 27).text).toContain("깨워야 할 것인지…하매");
    // The text has no sentence periods; the source's dotted ellipses and two stray periods are gone.
    expect(texts.filter((t) => t.includes("."))).toEqual([]);
    expect(count(/[?"“”]/g)).toBe(0);
  });

  it("leaves out the placeholders, joining a verse printed with the one before it", () => {
    expect(all).not.toMatch(/없음\)|포함되어 있음/);
    for (const omitted of OMITTED) {
      const [chapter, n] = [omitted.replace(/\d+$/, ""), Number(/\d+$/.exec(omitted)![0])];
      expect(passages.some((p) => p.chapter === chapter && (p.from === n || p.to === n)), omitted).toBe(false);
    }
    // 신명기 6:19 and 시편 92:2–3 are printed in the verse before.
    expect(verse("신명기 6:", 18).to).toBeGreaterThanOrEqual(19);
    expect(passages.some((p) => p.chapter === "신명기 6:" && p.from === 19)).toBe(false);
    expect(verse("시편 92:", 1).to).toBeGreaterThanOrEqual(3);
    expect(verse("예레미야 32:", 3).to).toBeGreaterThanOrEqual(5);
  });

  it("has no psalm superscriptions or editorial headings", () => {
    expect(verse("시편 3:", 1).text.startsWith("여호와여 나의 대적이 어찌 그리 많은지요")).toBe(true);
    expect(verse("시편 23:", 1).text.startsWith("여호와는 나의 목자시니")).toBe(true);
    expect(all).not.toMatch(/다윗의 시\]|\[다윗|^\d+\)/m);
    // The bracketed passages stay as printed (마가복음 16:9–20).
    expect(verse("마가복음 16:", 9).text).toContain("[예수께서 안식후 첫날");
    expect(verse("마가복음 16:", 20).text.endsWith("말씀을 확실히 증거하시니라]")).toBe(true);
  });

  it("ends passages where a sentence ends, by the verb ending, except inside sentences longer than a card", async () => {
    const { SENTENCE_END } = await loadModule();
    const cut = texts.filter((t) => !SENTENCE_END.test(t.trim()));
    // 142 sentences (genealogies, the tabernacle's lists) run past 390 characters and need 152 cuts at
    // least (1.05%); the grouping makes 170 (1.17% of its 14,482 passages). A reviewed merge never adds a cut
    // but lowers the passage count (to 5,968 if it merged every boundary it may), so the count is checked:
    // under 1.5% of the grouping's passages.
    expect(cut.length).toBeLessThan(217);
    for (const ending of ["창조하시니라", "운행하시니라", "아멘", "하나이다(셀라)", "하시니라]", "누구인가", "어디인고", "함께 가자", "아름다운지요"]) {
      expect(SENTENCE_END.test(ending), ending).toBe(true);
    }
    for (const ending of ["가라사대", "낳고", "자녀를 낳았으며", "아론과 모세요", "일할만한 모든 자", "그들을 안고", "물가에 잠기자", "있다 하자", "생각하였으면 ―"]) {
      expect(SENTENCE_END.test(ending), ending).toBe(false);
    }
  });
});

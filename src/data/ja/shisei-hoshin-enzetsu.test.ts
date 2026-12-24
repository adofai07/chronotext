// 歴代内閣総理大臣 施政方針演説 (scripts/works/ja/shisei-hoshin-enzetsu.mjs): the built book file, read directly,
// so it runs before the work is in the catalog, and compared with the module's reading of the cached records
// (.cache/web/ja/kokkai/; that check is skipped where the cache is missing, e.g. on a fresh clone). Rebuild with
//   node scripts/build-books.mjs --only=shisei-hoshin-enzetsu --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a speech; the checks hold either way.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CautionReason, CompactWork, WorkCredit } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/shisei-hoshin-enzetsu.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("");
/** The passages of section `index`, in order. */
const sectionTexts = (index: number) => book.passages.filter(([section]) => section === index).map(([, , text]) => text);
const sectionIndex = (label: string) => book.sections.findIndex(([, l]) => l === label);

type Entry = { issueID: string; orders: number[]; pm: string; kind: string };
type Speech = { date: string; era: string; label: string; paragraphs: string[] };
type Module = {
  default: { id: string; title: string; englishTitle: string; language: string; author: string; category: string; yearLabel: string; description: string; credit: WorkCredit; caution?: CautionReason };
  SPEECHES: Entry[];
  ERAS: [string, string][];
  speechOf: (meeting: unknown, entry: Entry) => Speech;
};
const loadModule = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/ja/shisei-hoshin-enzetsu.mjs", import.meta.url).href)) as Module;
/** The cached record of a sitting, or undefined. */
const cachedMeeting = (issueID: string) => {
  const file = new URL(`../../../.cache/web/ja/kokkai/meeting-${issueID}.json`, import.meta.url);
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).meetingRecord[0] : undefined;
};
/** Where the text proper is compared: no blanks, and no 「」 (groupProse closes and reopens long quotations). */
const letters = (text: string) => text.replace(/[\s「」]/g, "");
const SENTENCE_END = /(?:[。！？…―]|[」』])[」』）〕]*$/;

describe("歴代内閣総理大臣 施政方針演説 (shisei-hoshin-enzetsu)", () => {
  it("is three books by era, one section per speech, 92 in date order", () => {
    expect(book.id).toBe("shisei-hoshin-enzetsu");
    expect(book.books).toEqual(["昭和", "平成", "令和"]);
    expect(book.sections).toHaveLength(92);
    expect(book.sections.filter(([b]) => b === 0)).toHaveLength(54);
    expect(book.sections.filter(([b]) => b === 1)).toHaveLength(31);
    expect(book.sections.filter(([b]) => b === 2)).toHaveLength(7);
    expect(book.sections[0]).toEqual([0, "1947.7.1 片山哲"]);
    expect(book.sections.at(-1)).toEqual([2, "2026.2.20 高市早苗"]);
    // The last speech of 昭和 and the first of 平成 and 令和.
    expect(book.sections[53]).toEqual([0, "1988.1.25 竹下登"]);
    expect(book.sections[54]).toEqual([1, "1989.2.10 竹下登"]);
    expect(book.sections[85]).toEqual([2, "2020.1.20 安倍晋三"]);
    for (const [, label] of book.sections) expect(label).toMatch(/^\d{4}\.[1-9]\d?\.[1-9]\d? [\p{Script=Han}\p{Script=Hiragana}]+(?:（臨時代理）)?$/u);
    const dates = book.sections.map(([, label]) => label.split(" ")[0].split(".").map((n) => n.padStart(2, "0")).join("-"));
    expect(dates.every((date, i) => i === 0 || date > dates[i - 1])).toBe(true);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // 7,247 as cut; merging every boundary a review may merge (blocks up to 325 characters) would leave about 3,000.
    expect(book.passages.length).toBeGreaterThan(2950);
    expect(book.passages.length).toBeLessThan(7500);
  });

  it("gives its metadata in Japanese, credits its source and warns that most of the records were machine-read", async () => {
    const module = await loadModule();
    const work = module.default;
    expect(work.id).toBe("shisei-hoshin-enzetsu");
    expect(work.language).toBe("ja");
    expect(work.title).toBe("歴代内閣総理大臣 施政方針演説");
    expect(work.englishTitle).toBe("General Policy Speeches of the Prime Ministers of Japan");
    expect(work.author).toBe("歴代内閣総理大臣");
    expect(work.category).toBe("history-documents");
    expect(work.yearLabel).toBe("1947–2026");
    expect(work.description).toBe("1947年の片山哲から2026年の高市早苗まで、歴代の内閣総理大臣が衆議院本会議で述べた施政方針演説92編。");
    expect(work.credit).toEqual({ text: "国会会議録検索システム（国立国会図書館）", url: "https://kokkai.ndl.go.jp/" });
    // The library made the text of the records of the 1st to the 144th session (1947–1998) by reading the page images
    // by machine: the sitting's issueID carries its session in its second to fourth digits.
    expect(work.caution).toBe("machine-read");
    expect(module.SPEECHES.filter(({ issueID }) => Number(issueID.slice(1, 4)) <= 144)).toHaveLength(64);
    for (const text of [work.title, work.author, work.description, work.credit.text, ...book.books, ...book.sections.map(([, label]) => label)]) {
      expect(text).not.toMatch(/[A-Za-z]/);
    }
  });

  it("handles the flagged speeches: the acting prime minister, the second speech of a session, the split record", () => {
    expect(sectionTexts(sectionIndex("1957.2.4 岸信介（臨時代理）"))[0].startsWith("石橋内閣総理大臣には、さきに内閣首班の重責につき")).toBe(true);
    expect(sectionIndex("1948.1.22 片山哲")).toBe(1);
    expect(sectionTexts(sectionIndex("1948.3.20 芦田均"))[0].startsWith("今回國会の指名により、不肖私が内閣を組織することになりました。")).toBe(true);
    // 2013: the 施政方針演説 of 2-28, not the 所信表明演説 of 1-28.
    expect(sectionIndex("2013.2.28 安倍晋三")).toBeGreaterThan(0);
    expect(book.sections.some(([, label]) => label.startsWith("2013.1."))).toBe(false);
    // 2019: both halves of the record split at the 議長's call to order, without the call itself.
    const abe = sectionTexts(sectionIndex("2019.1.28 安倍晋三")).join("");
    expect(abe.startsWith("平成最後の施政方針演説を、ここに申し述べます。")).toBe(true);
    expect(abe).toContain("経団連の調査では、この冬のボーナスは過去最高です。日本企業に、再び、未来へ投資する機運が生まれてきた。");
    expect(abe.endsWith("御清聴ありがとうございました。")).toBe(true);
    expect(all).not.toMatch(/御静粛に|静粛に願います/);
  });

  it("opens with 片山哲's first words and closes with 高市早苗's last", () => {
    expect(
      texts[0].startsWith(
        "新憲法実施の最初の國会におきまして、政府を代表いたしまして、施政方針の演説をいたしまする機会を得ましたることは、私の最も光栄とするところであります。殊に私は、さきに本國会におきまして、諸君の大多数によつて政府の首班に指名せられましたることは、私の生涯にとりまして、忘るることのできない感激の至りであります。",
      ),
    ).toBe(true);
    expect(texts.at(-1)!.endsWith("皆様、未来への挑戦を共に進めてまいりましょう。希望を生み出す政治を共に進めていこうではありませんか。御清聴ありがとうございました。")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps the speeches only: no headings, notes on the chamber, rules or markup", () => {
    for (const text of texts) {
      expect(text).not.toMatch(/^[○◯]|（続）|君）/); // a record's heading
      expect(text).not.toMatch(/[（〔][^（）〔〕]*(?:拍手|発言する者|發言する者|笑声|議場騒然)/); // the record's notes
      expect(text).not.toMatch(/[—―]{3,}|◇/); // rules between items of business
      expect(text).not.toMatch(/[{}<>|\u0000-\u001F]/);
      expect(text).toBe(text.normalize("NFC"));
    }
    // The 1950 speech the chamber drowned out keeps the speaker's broken-off words.
    expect(all).toContain("本日ここに提出の……所見を述ぶる機会を得ましたことを欣快と存じます。");
    // The records' spelling of their day.
    expect(all).toContain("諸君の大多数によつて政府の首班に指名せられましたることは");
  });

  it("keeps every word of each speech, in order (cached records)", async () => {
    const module = await loadModule();
    let checked = 0;
    module.SPEECHES.forEach((entry, i) => {
      const meeting = cachedMeeting(entry.issueID);
      if (!meeting) return;
      const speech = module.speechOf(meeting, entry);
      expect(book.sections[i][1]).toBe(speech.label);
      expect(letters(sectionTexts(i).join("")), speech.label).toBe(letters(speech.paragraphs.join("")));
      checked++;
    });
    expect(checked === 0 || checked === 92).toBe(true);
  });

  it("ends passages where a sentence ends", () => {
    // Two pieces of a sentence too long for a card (1951-10-12), cut at a comma.
    expect(texts.filter((text) => !SENTENCE_END.test(text)).length).toBeLessThanOrEqual(2);
    for (const text of texts) {
      expect(text.length).toBeGreaterThanOrEqual(10);
      expect(text.length).toBeLessThanOrEqual(325);
      expect((text.match(/「/g) ?? []).length).toBe((text.match(/」/g) ?? []).length);
    }
  });
});

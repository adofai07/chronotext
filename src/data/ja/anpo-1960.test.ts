// 日米安全保障条約等特別委員会 会議録 (scripts/works/ja/anpo-1960.mjs): the built book file, read directly, so it
// runs before the work is in the catalog, and compared with the module's reading of the cached records
// (.cache/web/ja/kokkai/; that check is skipped where the cache is missing, e.g. on a fresh clone). Rebuild with
//   node scripts/build-books.mjs --only=anpo-1960 --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a sitting, as the cut parted them (a
// line break where a line starts, nothing inside a line); `all` joins passages with a line break, so a check on it
// holds however many are merged unless it spans a cut inside a line.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CautionReason, CompactWork, WorkCredit } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/anpo-1960.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
/** The passages of section `index`, in order. */
const sectionTexts = (index: number) => book.passages.filter(([section]) => section === index).map(([, , text]) => text);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

type Module = {
  default: { id: string; title: string; englishTitle: string; language: string; author: string; category: string; yearLabel: string; description: string; credit: WorkCredit; caution?: CautionReason; joiner: string };
  SITTINGS: string[];
  labelOf: (meeting: { date: string; issue: string; nameOfMeeting: string }) => string;
  sittingTurns: (meeting: unknown, issueID: string) => { turns: string[][]; slips: number };
};
const loadModule = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/ja/anpo-1960.mjs", import.meta.url).href)) as Module;
const cachedMeeting = (issueID: string) => {
  const file = new URL(`../../../.cache/web/ja/kokkai/meeting-${issueID}.json`, import.meta.url);
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).meetingRecord[0] : undefined;
};
/** Where the text proper is compared: no blanks or line breaks, and no 「」 (groupProse closes and reopens long quotations). */
const letters = (text: string) => text.replace(/[\s「」]/g, "");
const SENTENCE_END = /(?:[。！？…―]|[」』])[」』）〕]*$/;

/** The 39 sittings: the committee's 第1号–第37号 and its two public hearings, in date order. */
const SECTIONS = [
  "第1号（2月13日）", "第2号（2月19日）", "第3号（2月23日）", "第4号（2月26日）", "第5号（3月8日）", "第6号（3月11日）", "第7号（3月15日）",
  "第8号（3月16日）", "第9号（3月22日）", "第10号（3月25日）", "第11号（4月1日）", "第12号（4月5日）", "第13号（4月6日）", "第14号（4月7日）",
  "第15号（4月8日）", "第16号（4月11日）", "第17号（4月13日）", "第18号（4月14日）", "第19号（4月15日）", "第20号（4月19日）", "第21号（4月20日）",
  "第22号（4月21日）", "第23号（4月26日）", "第24号（4月27日）", "第25号（4月28日）", "第26号（5月2日）", "第27号（5月3日）", "第28号（5月4日）",
  "第29号（5月6日）", "第30号（5月7日）", "第31号（5月9日）", "第32号（5月10日）", "第33号（5月11日）", "第34号（5月12日）",
  "公聴会第1号（5月13日）", "公聴会第2号（5月14日）", "第35号（5月17日）", "第36号（5月18日）", "第37号（5月19日）",
];
/** A turn's opening: ○, the speaker as the record prints him, and a full-width space. */
const TURN = /^○[^\s\u3000]{1,20}\u3000/;

describe("日米安全保障条約等特別委員会 会議録 (anpo-1960)", () => {
  it("is one book, one section per sitting in date order", () => {
    expect(book.id).toBe("anpo-1960");
    expect(book.books).toEqual(["日米安全保障条約等特別委員会 会議録"]);
    expect(book.sections).toEqual(SECTIONS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // 20,823 as cut (20,766 in the book, some already merged); merging every boundary a review may merge (blocks up to 325 characters) would leave about 9,800.
    expect(book.passages.length).toBeGreaterThan(9700);
    expect(book.passages.length).toBeLessThan(21000);
  });

  it("gives its metadata in Japanese, credits its source and warns that the record was machine-read", async () => {
    const work = (await loadModule()).default;
    expect(work.id).toBe("anpo-1960");
    expect(work.language).toBe("ja");
    expect(work.title).toBe("日米安全保障条約等特別委員会 会議録");
    expect(work.englishTitle).toBe("Minutes of the House of Representatives Special Committee on the Japan–US Security Treaty (1960)");
    expect(work.author).toBe("衆議院");
    expect(work.category).toBe("history-documents");
    expect(work.yearLabel).toBe("1960");
    expect(work.description).toBe("1960年2月13日の第1号から5月19日の第37号まで、新安保条約の承認をめぐる衆議院特別委員会の質疑と2日間の公聴会の全記録。");
    expect(work.credit).toEqual({ text: "国会会議録検索システム（国立国会図書館）", url: "https://kokkai.ndl.go.jp/" });
    // The library made the text of the records up to the 144th session (1998) by reading the page images by machine.
    expect(work.caution).toBe("machine-read");
    // Turns stay on lines of their own when the build joins two passages.
    expect(work.joiner).toBe("\n");
    for (const text of [work.title, work.author, work.description, work.credit.text, ...book.books, ...book.sections.map(([, label]) => label)]) {
      expect(text).not.toMatch(/[A-Za-z]/);
    }
  });

  it("opens with the eldest member taking the chair and closes on the night of May 19", () => {
    expect(
      `${texts[0]}\n`.startsWith(
        "○鍛冶委員　これより会議を開きます。\n私が年長者でありますので、衆議院規則第百一条第四項の規定によりまして、委員長が選任されますまで委員長の職務を行ないます。\nこれより委員長の互選を行ないます。\n",
      ),
    ).toBe(true);
    expect(texts.at(-1)!.endsWith("○小澤委員長　休憩前に……（発言する者、離席する者多く、議場騒然、聴取不能）……。\n午後十時二十七分")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("closes each sitting on its recorded time, or on the note that it did not meet again", () => {
    SECTIONS.forEach((label, i) => {
      const last = sectionTexts(i).at(-1)!.split("\n").at(-1)!;
      // 第27号's record runs its time on in the chair's line: '…これにて散会いたします。午後三時四十九分散会'.
      expect(last, label).toMatch(/(?:^|。)(?:午[前後][^。]+(?:散会|分)|〔休憩後は会議を開くに至らなかった〕)$/);
    });
  });

  it("keeps every word of each sitting's speeches, in order (cached records)", async () => {
    const module = await loadModule();
    let checked = 0;
    module.SITTINGS.forEach((issueID, i) => {
      const meeting = cachedMeeting(issueID);
      if (!meeting) return;
      expect(book.sections[i][1]).toBe(module.labelOf(meeting));
      const expected = module.sittingTurns(meeting, issueID).turns.flat().join("");
      expect(letters(sectionTexts(i).join("")), SECTIONS[i]).toBe(letters(expected));
      checked++;
    });
    expect(checked === 0 || checked === 39).toBe(true);
  });

  it("puts every turn on a line of its own, labelled as the record prints it, and leaves out the opening matter", () => {
    const lines = all.split("\n");
    const turns = lines.filter((line) => line.startsWith("○"));
    // 8,358 speeches, after each sitting's opening matter.
    expect(turns).toHaveLength(8358);
    for (const line of turns) expect(line).toMatch(TURN);
    expect(lines.filter((line) => line.includes("○") && !line.startsWith("○"))).toEqual([]);
    for (const label of ["○小澤委員長　", "○岸国務大臣　", "○藤山国務大臣　", "○高橋（通）政府委員　", "○林（修）政府委員　", "○中村参考人　", "○飛鳥田委員　"]) {
      expect(all, label).toContain(label);
    }
    // The opening matter: the members appointed and present, the government's delegates.
    expect(all).not.toMatch(/出席委員|出席国務大臣|出席政府委員|本特別委員は議長の指名/);
    expect(all).not.toMatch(/[—―]{4,}◇|◇[—―]{4,}/);
  });

  it("keeps the record's notes, recorded times and struck words, with its bracket slips set right", () => {
    passageWith("○鍛冶委員　ただいまの椎熊君の動議に御異議ありませんか。\n〔「異議なし」と呼ぶ者あり〕");
    expect(all).toContain("委員長小澤佐重喜君に本席を譲ります。\n〔小澤委員長、委員長席に着く〕");
    expect(all).toContain("\n午前十一時三十一分休憩\n午前十一時四十一分開議\n");
    expect(all).toContain("○赤城国務大臣　━━━━━━━━━━と比較したのは適当でなかったと思いますので、取り消します。");
    expect(all).not.toMatch(/^［|］$/m);
    expect((all.match(/^〔発言する者多し〕$/gm) ?? []).length).toBeGreaterThan(60);
  });

  it("restores the quotation marks the record misread or lost", () => {
    expect(all).toContain("しかも、下の方を見ますと、注に「訓練用集成図」と書いてあります。");
    expect(all).toContain("○高橋（通）政府委員　「新条約の条約区域は『日本国の施政の下にある領域』と明確に定められている。");
    expect(all).toContain("〔「質問がなければ打ち切り」「まだある、休憩」と呼び、その他発言する者、離席する者多く、議場騒然〕");
    expect(all).not.toMatch(/内閣調査「室|とれ」ない|集成図上と/);
    // Every passage pairs its quotation marks and opens on a turn, a line, or inside a line (a quotation it reopens
    // never comes before a turn). The passages that fail either check, in one assertion, as the corpus tests make it:
    // one for each passage takes seconds.
    const marks = (text: string, mark: string) => (text.match(new RegExp(mark, "g")) ?? []).length;
    const failing = texts.filter(
      (text) =>
        [["「", "」"], ["『", "』"]].some(([open, close]) => marks(text, open) !== marks(text, close)) ||
        /^「[○\n]|^\n|\n$/.test(text),
    );
    expect(failing).toEqual([]);
  });

  it("ends passages where a sentence ends, but for the sittings' last lines and sentences longer than a card", () => {
    const cut = texts.filter((text) => !SENTENCE_END.test(text));
    // 83 of 20,823 as cut (0.40%), and of the book's 20,766: the 39 sittings' last passages, 43 pieces of the spoken
    // sentences longer than 350 characters, cut at a comma, and one question the record ends without a 。
    // ('…加えられるのか、聞きたいのです').
    expect(cut.length).toBeLessThanOrEqual(83);
    expect(cut.filter((text) => /、$/.test(text)).length).toBeLessThanOrEqual(44);
    // The passages that fail any check, in one assertion, as the corpus tests make it: one for each passage takes seconds.
    const failing = texts.filter(
      (text) =>
        text.length < 10 ||
        text.length > 450 ||
        text !== text.normalize("NFC") ||
        /[{}<>|\u0000-\u0009\u000B-\u001F]/.test(text),
    );
    expect(failing).toEqual([]);
    expect(texts.filter((text) => text.length > 325).length).toBeLessThanOrEqual(40);
  });
});

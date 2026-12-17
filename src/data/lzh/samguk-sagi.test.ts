// 삼국사기 (三國史記), 김부식 et al., the classical-Chinese original: checks the built book file directly
// (public/books/samguk-sagi.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=samguk-sagi --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/samguk-sagi.json", import.meta.url), "utf8")) as CompactWork;
// The boundary review may merge neighbouring passages of a section, joined with nothing, up to 163
// characters, dropping the marks a cut note was closed and reopened with; the checks hold before and after
// it (checked against simulated merges from none to all).
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("");
const labelOf = (passage: CompactWork["passages"][number]) => book.sections[passage[0]][1];
const bookOf = (passage: CompactWork["passages"][number]) => book.books[book.sections[passage[0]][0]];
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/** Classical Chinese as the work prints it: Han, full-width punctuation, quotation marks, notes, lacuna marks. */
const CLASSICAL = /^[㐀-䶿一-鿿豈-﫿\u{20000}-\u{3134F}，。：；？！·…“”‘’（）▣□■〓]+$/u;
const HAN = /[㐀-䶿一-鿿豈-﫿\u{20000}-\u{3134F}]/gu;
/**
 * Passages whose （…） notes are not whole: every note closes in its passage (a long note cut by a
 * passage boundary is closed there and reopened in the next passage), and none holds another.
 */
const notesOutOfPlace = (list: string[]) =>
  list.filter((text) => {
    let depth = 0;
    for (const ch of text) {
      depth += ch === "（" ? 1 : ch === "）" ? -1 : 0;
      if (depth < 0 || depth > 1) return true;
    }
    return depth !== 0;
  });
/** Where a passage may end: a sentence or clause mark, then closing quotation marks or a closing note. */
const ENDS = /[。！？；：…][”’」』）]*$/u;

describe("삼국사기: scope and order", () => {
  it("holds the annals of the three kingdoms and the biographies, volume by volume", () => {
    expect(book.books).toEqual(["신라본기", "고구려본기", "백제본기", "열전"]);
    const volumes: Record<string, [number, number]> = { 신라본기: [1, 12], 고구려본기: [13, 22], 백제본기: [23, 28], 열전: [41, 50] };
    let previous = 0;
    for (const passage of book.passages) {
      const volume = Number(/^제(\d+)권 · /.exec(labelOf(passage))?.[1]);
      const [first, last] = volumes[bookOf(passage)];
      expect(volume, labelOf(passage)).toBeGreaterThanOrEqual(first);
      expect(volume, labelOf(passage)).toBeLessThanOrEqual(last);
      expect(volume).toBeGreaterThanOrEqual(previous);
      previous = volume;
    }
  });

  it("opens on 혁거세's accession and closes on the last 史論 of 열전", () => {
    expect(texts[0]).toMatch(/^始祖姓朴氏，諱赫居世。前漢孝宣帝五鳳元年甲子，四月丙辰（一曰正月十五日。）即位，號居西干。/);
    expect(texts.at(-1)).toMatch(/豈可與我太祖相抗歟。伹爲之歐民者也。$/);
    const firstOf = (title: string) => book.passages.find((p) => bookOf(p) === title)![2];
    expect(firstOf("고구려본기")).toMatch(/^始祖東明聖王，姓髙氏，諱朱蒙（一云鄒牟，一云衆解。）。/);
    expect(firstOf("백제본기")).toMatch(/^百濟始祖温祚王，其父鄒牟，或云朱蒙。/);
    expect(firstOf("열전")).toMatch(/^金庾信，王京人也。/);
  });

  it("cites each reign or biography by volume and its Korean name", () => {
    const labels = book.sections.map(([, label]) => label);
    expect(labels).toHaveLength(181);
    expect(labels.slice(0, 2)).toEqual(["제1권 · 시조 혁거세 거서간", "제1권 · 남해 차차웅"]);
    for (const label of ["제6권 · 문무왕 상", "제7권 · 문무왕 하", "제13권 · 시조 동명성왕", "제18권 · 광개토왕", "제21권 · 보장왕 상", "제22권 · 보장왕 하", "제23권 · 시조 온조왕", "제24권 · 사반왕·고이왕", "제41권 · 김유신 상", "제43권 · 김윤중·김윤문", "제45권 · 온달", "제48권 · 효녀 지은"]) {
      expect(labels).toContain(label);
    }
    expect(labels.at(-1)).toBe("제50권 · 견훤");
    for (const label of labels) expect(label).toMatch(/^제\d+권 · [가-힣]+(?:[ ·][가-힣]+)*$/);
  });

  it("leaves out the tables, treatises, headers and colophon", () => {
    // Each volume's header ("輸忠定難靖國…臣金富軾，奉" / "宣撰。" / "新羅本紀第一"), the tables and treatises.
    for (const absent of ["輸忠定難靖國", "臣金富軾，奉", "宣撰。", "新羅本紀第", "年表", "三國史記卷", "地理一", "職官上"]) {
      expect(texts.some((text) => text.includes(absent)), absent).toBe(false);
    }
  });
});

describe("삼국사기: text", () => {
  it("is classical Chinese only: no NIKH notes, markup, Hangul or ASCII punctuation", () => {
    for (const text of texts) expect(text, text.slice(0, 40)).toMatch(CLASSICAL);
    expect(all).not.toMatch(/KC\d|을해목활자본|정덕본/);
  });

  it("keeps every word: about 145,000 Han characters", () => {
    const han = count(all, HAN);
    expect(han).toBeGreaterThan(144_500);
    expect(han).toBeLessThan(145_500);
  });

  it("keeps the compilers' notes in （…）", () => {
    expect(passageWith("居西干辰言王（或云呼貴人之稱。）。")).toBeTruthy();
    expect(count(all, /（/g)).toBeGreaterThan(230);
  });

  it("sets glyphs Unicode lacks as the characters NIKH identifies", () => {
    expect(count(all, /莫離支/g)).toBeGreaterThanOrEqual(10);
    expect(all).toContain("手燒薪槱");
    expect(all).toContain("臣姪男嶢");
    expect(all).toContain("中心則曉然");
    expect(all).not.toContain("〓");
  });

  it("repairs NIKH's broken punctuation", () => {
    expect(all).toContain("以酬厥功，如何。”");
    expect(all).toContain("洪灌曰，“非是，此乃新羅人金生所書也。”二人笑曰，“天下除右軍，焉有妙筆如此哉。”洪灌屢言之");
    expect(all).toContain("士卒之常分也。丈夫臨事自决，何必從衆。”遂赴敵陣");
    expect(all).toContain("樂浪等道；右十二軍");
    expect(all).not.toContain("(春三月)");
    expect(all).toContain("輙乘城鼓噪。帝怒");
    expect(all).toContain("大使等何時西還。當遣相送。”");
  });

  it("ends each annal entry before the next one's date", () => {
    // NIKH left these without a final mark, so the next entry ran on ("…南斗。一二十八年" read as year 128);
    // the build throws on any other (checkEntries in the work module).
    for (const end of ["奉迎興輪寺前路。", "民多疫死。十一月，侍中允芬退。", "滎惑犯南斗。一。", "三斤王薨即位。", "三月，雨土。"]) {
      expect(all, end).toContain(end);
    }
  });
});

describe("삼국사기: passages", () => {
  it("are one to a few sentences of classical Chinese", () => {
    const lengths = texts.map((t) => t.length).sort((a, b) => a - b);
    // The median is 40–60 characters before the review; its merges only raise it, up to the cap of 163.
    expect(lengths[Math.floor(lengths.length / 2)]).toBeGreaterThanOrEqual(40);
    expect(lengths.at(-1)).toBeLessThanOrEqual(163);
    expect(lengths[0]).toBeGreaterThanOrEqual(10);
  });

  it("end on a sentence (only the longest lists are cut at a clause)", () => {
    const cut = texts.filter((t) => !ENDS.test(t));
    expect(cut.length, cut.slice(0, 3).join(" | ")).toBeLessThanOrEqual(5);
  });

  it("keep quotation marks paired and notes whole, reopening a long note in the passage it runs on to", () => {
    expect(texts.filter((text) => count(text, /“/g) !== count(text, /”/g))).toEqual([]);
    expect(texts.filter((text) => count(text, /‘/g) !== count(text, /’/g))).toEqual([]);
    expect(notesOutOfPlace(texts)).toEqual([]);
  });

  it("keep a reign's opening line with what follows", () => {
    expect(passageWith("真聖王立。")).toMatch(/^真聖王立。諱曼，/);
  });

  it("keep a verse in regular lines whole, with what introduces it", () => {
    // (Whole in one passage, which the review may join to its neighbours.)
    expect(passageWith("大唐開洪業")).toMatch(/其辝曰。“大唐開洪業，巍巍皇猷昌。.*昭我唐家皇。”/u);
    expect(passageWith("四維分景緯")).toMatch(/賜詩一首。‘四維分景緯，.*風霜恒不渝。’”/u);
    expect(passageWith("神䇿究天文")).toContain("文德遺仲文詩曰，“神䇿究天文，妙筭窮地理。戰勝功旣髙。知足願云止。”");
  });

  it("close a long note where a passage ends inside it and reopen it in the next", () => {
    // Where the review joins the two passages again, it drops the added marks and the note reads on whole.
    const ending = texts.findIndex((text) => text.endsWith("新唐書云，“長慶·寳暦間羅王彦昇卒。”）"));
    if (ending >= 0) expect(texts[ending + 1]).toMatch(/^（而資理通鑑及舊唐書皆云，/);
    else passageWith("新唐書云，“長慶·寳暦間羅王彦昇卒。”而資理通鑑及舊唐書皆云，");
    expect(all).toMatch(/新唐書云，“長慶·寳暦間羅王彦昇卒。”(?:）（)?而資理通鑑及舊唐書皆云，/u);
    // The 沸流 account of 백제's founding runs over five passages (fewer if the review joins some): each of
    // the four after the first reopens the note, or runs on in the note of the passage it joined (never
    // closed and reopened inside one passage).
    for (const start of ["始歸于優台", "其於問基創業", "於是，沸流謂第温祚曰", "遂與弟率黨類"]) {
      expect(passageWith(start), start).toMatch(new RegExp(`(?:^（|[^（])${start}`));
    }
    expect(all).toMatch(/北扶餘王觧扶婁庻孫，母召西奴，卒夲人延陁勃之女。(?:）（)?始歸于優台，/);
  });
});

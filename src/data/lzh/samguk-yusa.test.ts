// 삼국유사 (三國遺事), 일연, the classical-Chinese original: checks the built book file directly
// (public/books/samguk-yusa.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=samguk-yusa --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/samguk-yusa.json", import.meta.url), "utf8")) as CompactWork;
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
/** The first passage cited with `label`. */
const firstIn = (label: string) => book.passages.find((p) => labelOf(p) === label)![2];

/** Classical Chinese as the work prints it, plus the line break after a kept title line. */
const CLASSICAL = /^[㐀-䶿一-鿿豈-﫿\u{20000}-\u{3134F}，。：；？！·…“”‘’（）▣□■〓\n]+$/u;
const HAN = /[㐀-䶿一-鿿豈-﫿\u{20000}-\u{3134F}]/gu;
/** Where a passage may end: a sentence or clause mark, then closing quotation marks or a closing note. */
const ENDS = /[。！？；：…][”’」』）]*$/u;

/** The songs, each of which must sit whole in one passage: [first characters, last characters]. */
const SONGS: [string, string][] = [
  ["去隱春皆理米", "蓬次叱巷中宿尸夜音有叱下是。"], // 모죽지랑가
  ["龜乎龜乎出水路", "入網捕掠燔之喫。"], // 해가
  ["紫布岩乎过希", "花肹折叱可獻乎理音如。"], // 헌화가
  ["君隱父也", "國惡太平恨音叱如。"], // 안민가
  ["咽嗚爾處米", "雪是毛冬乃乎尸花判也。"], // 찬기파랑가
  ["東京明期月良", "奪叱良乙何如為理古。"], // 처용가
  ["善化公主主隠", "薯童房乙夜矣卵乙抱遣去如。"], // 서동요
  ["龜何龜何", "燔灼而喫也。"], // 구지가
  ["膝肹古召旀", "放冬矣用屋尸慈悲也根古。"], // 도천수대비가
  ["來如來如來如", "㓛徳修叱如良来如。"], // 풍요
  ["月下，伊底亦西方", "四十八大願成遣賜去。"], // 원왕생가
  ["今日此矣散花唱良", "弥勒座主陪立羅良。"], // 도솔가
  ["解曰。龍樓此日散花歌", "逺邀兠卛大僊家。"], // 도솔가의 해
  ["生死路隠", "道修良待是古如。"], // 제망매가
  ["舊理東尸汀叱", "此也友物比所音叱彗叱只有叱故。"], // 혜성가
  ["物叱好支栢史", "世理都之叱逸烏隐第也。"], // 원가
  ["自矣心米", "安攴尚宅都乎隐以多。"], // 우적가
];

describe("삼국유사: scope and order", () => {
  it("holds the eight 편 in order, without 왕력", () => {
    expect(book.books).toEqual(["기이", "흥법", "탑상", "의해", "신주", "감통", "피은", "효선"]);
    const volumes: Record<string, number[]> = { 기이: [1, 2], 흥법: [3], 탑상: [3], 의해: [4], 신주: [5], 감통: [5], 피은: [5], 효선: [5] };
    for (const passage of book.passages) {
      expect(volumes[bookOf(passage)], labelOf(passage)).toContain(Number(/^제(\d)권 · /.exec(labelOf(passage))?.[1]));
    }
  });

  it("opens on the preface of 기이 and closes on 빈녀양모, without the byline or closing title", () => {
    expect(texts[0]).toMatch(/^叙曰，“大抵古之聖人方其禮樂興邦仁義設敎，則怪力亂神在所不語。/);
    expect(texts.at(-1)).toMatch(/旌其坊爲孝飬之里。後拾其家爲寺，名两尊寺。$/);
    for (const absent of ["一然撰", "三國遺事卷", "王曆"]) expect(texts.some((text) => text.includes(absent)), absent).toBe(false);
  });

  it("cites each entry by volume and its Korean reading", () => {
    const labels = book.sections.map(([, label]) => label);
    expect(labels).toHaveLength(139);
    expect(labels.slice(0, 3)).toEqual(["제1권 · 서왈", "제1권 · 고조선 왕검조선", "제1권 · 위만조선"]);
    for (const label of ["제1권 · 제18대 실성왕", "제2권 · 만파식적", "제2권 · 처용랑 망해사", "제2권 · 가락국기", "제3권 · 원종흥법 염촉멸신", "제3권 · 백률사", "제4권 · 원효불기", "제5권 · 월명사 도솔가"]) {
      expect(labels).toContain(label);
    }
    expect(labels.at(-1)).toBe("제5권 · 빈녀양모");
    for (const label of labels) expect(label).toMatch(/^제[1-5]권 · [가-힣0-9]+(?:[ ·][가-힣0-9]+)*$/);
  });

  it("leaves a bare title line out, and keeps one that carries the author's note as the entry's first line", () => {
    expect(firstIn("제2권 · 만파식적")).toMatch(/^第三十一神文大王諱政明/);
    expect(firstIn("제2권 · 문무왕 법민")).toMatch(/^王初即位龍朔辛酉/);
    expect(firstIn("제2권 · 효소왕대 죽지랑")).toMatch(/^孝昭王代竹㫖郎（亦作竹曼，亦名智官）\n第三十二孝昭王代，/);
    expect(firstIn("제2권 · 남부여·전백제·북부여")).toMatch(/^南扶餘·前百濟·北扶餘已見上\n扶餘郡者前百濟王都也。/);
    expect(firstIn("제2권 · 가락국기")).toMatch(/^駕洛國記（文庙朝大康年間，金官知州事文人所撰也，今略而載之。）\n開闢之後，/);
    // 五伽耶's title line holds a note too long for one passage, so it runs into the text, with no line break.
    expect(firstIn("제1권 · 오가야")).toMatch(/^五伽耶（按駕洛記賛云，“垂一紫纓/);
    // (Reopened in the next passage, or, where the review joins the two, running on with the marks dropped.)
    expect(passageWith("而本朝史畧並數金官")).toMatch(/(?:^（|金官不入五數當矣。)而本朝史畧並數金官而濫記昌寕誤。）阿羅（一作耶）伽耶/);
    expect(count(all, /\n/g)).toBe(18);
  });
});

describe("삼국유사: text", () => {
  it("is classical Chinese only: no NIKH notes, markup, Hangul or ASCII punctuation", () => {
    for (const text of texts) expect(text, text.slice(0, 40)).toMatch(CLASSICAL);
    expect(all).not.toMatch(/KC\d|규장각본|조병순/);
  });

  it("keeps every word: about 82,000 Han characters", () => {
    const han = count(all, HAN);
    expect(han).toBeGreaterThan(81_500);
    expect(han).toBeLessThan(82_500);
  });

  it("keeps each song whole in one passage", () => {
    for (const [first, last] of SONGS) {
      const passage = passageWith(first);
      expect(passage, first).toContain(last);
    }
  });

  it("keeps each 讚 whole: 28 characters after 讃曰 in the same passage", () => {
    const verses = texts.filter((text) => text.includes("讃曰"));
    expect(count(all, /讃曰/g)).toBeGreaterThanOrEqual(44);
    for (const text of verses) {
      for (const at of [...text.matchAll(/讃曰/g)].map((m) => m.index!)) {
        expect(count(text.slice(at + 2), /[㐀-鿿〓]/gu), text.slice(at, at + 40)).toBeGreaterThanOrEqual(28);
      }
    }
  });

  it("keeps each verse in regular lines whole", () => {
    for (const verse of [
      "其詞曰。大唐開洪業，巍巍皇猷昌。", // the 太平頌, twenty lines
      "因投詞曰。行逢日落千山暮，路隔城遥絶四隣。今日欲投庵下宿，慈悲和尚莫生嗔。",
      "因投一偈曰。日暮千山路行行絶四隣。竹松隂轉邃，溪洞響猶新。乞宿非迷路，尊師欲指津，願惟從我請，且莫問何人。",
      "乃作詞誡之曰。快適湏臾意已閑，", // 調信's 詞, eight lines
      "紫茅黄精𡎺肚皮，蔽衣木葉非蚕機。", // the poem on 包山's two sages, ten lines
    ]) {
      expect(passageWith(verse.slice(0, 12)), verse).toContain(verse);
    }
    // …to their last line, in the same passage (which the review may join to the next).
    expect(passageWith("其詞曰。大唐開洪業")).toMatch(/其詞曰。大唐開洪業.*昭我唐家皇。/u);
    expect(passageWith("乃作詞誡之曰")).toMatch(/乃作詞誡之曰.*時時合眼到清涼。/u);
    expect(passageWith("紫茅黄精")).toMatch(/紫茅黄精.*雲逰逝兮二庵墟，山鹿恣登人跡稀。/u);
  });

  it("keeps an introduction with what it introduces", () => {
    expect(texts.filter((text) => /[曰]。$/.test(text))).toEqual([]);
  });

  it("sets glyphs Unicode lacks as NIKH identifies them", () => {
    expect(all).toContain("真如院址下山末");
    expect(all).toContain("詔寬〓狨千丘惠");
  });

  it("repairs NIKH's broken punctuation", () => {
    expect(all).toContain("豈非隂徳也歟。”新羅旣納");
    expect(all).toContain("至此纔戌初”即天寳");
    expect(all).toContain("因名金光焉。”（僧傳作金羽寺，誤。）");
    expect(all).toContain("靺鞨兵大入北境襲大嶺柵過泥河。");
    expect(all).toContain("或云呼貴人之稱。或曰次次雄");
  });
});

describe("삼국유사: passages", () => {
  it("are one to a few sentences of classical Chinese", () => {
    const lengths = texts.map((t) => t.length).sort((a, b) => a - b);
    // The median is 45–70 characters before the review; its merges only raise it, up to the cap of 163.
    expect(lengths[Math.floor(lengths.length / 2)]).toBeGreaterThanOrEqual(45);
    expect(lengths.at(-1)).toBeLessThanOrEqual(163);
    expect(lengths[0]).toBeGreaterThanOrEqual(10);
  });

  it("end on a sentence (only the longest lists are cut at a clause)", () => {
    const cut = texts.filter((t) => !ENDS.test(t));
    expect(cut.length, cut.slice(0, 3).join(" | ")).toBeLessThanOrEqual(4);
  });

  it("keep quotation marks paired and notes whole, reopening a long note in the passage it runs on to", () => {
    expect(texts.filter((text) => count(text, /“/g) !== count(text, /”/g))).toEqual([]);
    expect(texts.filter((text) => count(text, /‘/g) !== count(text, /’/g))).toEqual([]);
    // Every note closes in its passage: a long note cut by a passage boundary is closed there and
    // reopened in the next passage ("…當矣。）" / "（而本朝…"), and no note holds another.
    const unbalanced = texts.filter((text) => {
      let depth = 0;
      for (const ch of text) {
        depth += ch === "（" ? 1 : ch === "）" ? -1 : 0;
        if (depth < 0 || depth > 1) return true;
      }
      return depth !== 0;
    });
    expect(unbalanced).toEqual([]);
    // (Closed at the passage's end, or run on whole where the review joined the passage that reopens it.)
    expect(firstIn("제1권 · 오가야")).toMatch(/金官不入五數當矣。(?:）$|而本朝史畧並數金官)/);
  });

  it("join the last few words of a long note to the passage before", () => {
    // (The review may join the passages around them, dropping a reopened note's added marks.)
    expect(passageWith("孝明乃孝照一作昭之訛也")).toMatch(/王名㒷光，.*神文之訛也。孝明乃孝照一作昭之訛也。/u);
    expect(passageWith("東岳神也云")).toMatch(/故令安之（一云崩後，.*王從其言。故至今囯祀不絶，即東岳神也云）。$/u);
  });
});

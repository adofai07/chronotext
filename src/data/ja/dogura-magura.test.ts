// ドグラ・マグラ, 夢野久作 (scripts/works/ja/dogura-magura.mjs): checks the built book file directly
// (public/books/dogura-magura.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=dogura-magura --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with nothing between them
// (or the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/dogura-magura.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("");
const labelOf = (i: number) => book.sections[book.passages[i][0]][1];
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  parse: (text: string) => { label: string; paragraphs: string[] }[];
  GAIJI: Record<string, string>;
};
type Aozora = { aozoraText: (bytes: Buffer, sha256: string, label?: string) => string };

/** The ZIP the module pins, as the build caches it (the coverage check is skipped without it, e.g. on a fresh clone). */
const ZIP = new URL("../../../.cache/web/aozora/2093_ruby_28087.zip", import.meta.url);
const SHA256 = "1d5143674b64ebc771c0365d891e5c48b85da2b32d7cc203b6541e4ac3c813b7";
/** Passages as cut, before any review. */
const AS_CUT = 3647;
const SAIMON = "キチガイ地獄外道祭文";
const APPENDIX = "心理遺伝論附録";
/**
 * The sections in reading order, as the documents the narrator reads are titled; the story itself goes by the
 * novel's title, and it and the testament come back after what they frame.
 */
const ORDER = [
  "巻頭歌",
  "ドグラ・マグラ",
  SAIMON,
  ...Array.from({ length: 10 }, (_, i) => `${SAIMON}\u3000${i + 1}`),
  "地球表面は狂人の一大解放治療場",
  "絶対探偵小説\u3000脳髄は物を考える処に非ず",
  "胎児の夢",
  "空前絶後の遺言書",
  `${APPENDIX}\u3000第一回の発作`,
  `${APPENDIX}\u3000第二回の発作`,
  "空前絶後の遺言書",
  "ドグラ・マグラ",
];
/** The epigraph, the novel's first passage, and its last passage as cut. */
const FIRST = "胎児よ\n\n胎児よ\n\n何故躍る\n\n母親の心がわかって\n\nおそろしいのか";
const LAST = "「……アッ……呉青秀……」と私が叫ぶ間もなく、掻き消すように見えなくなってしまった。……ブウウウ…………ンン…………ンンン…………。";
/** The text without whitespace, quotation marks or （） (a cut may add marks; line marks and breaks are layout). */
const bare = (text: string) => text.replace(/[\s\u2063\u2064\uE000-\uE002「」『』（）]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("ドグラ・マグラ (dogura-magura)", () => {
  it("is one book, ドグラ・マグラ", () => {
    expect(book.id).toBe("dogura-magura");
    expect(book.books).toEqual(["ドグラ・マグラ"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/ja/dogura-magura.mjs")).default;
    expect(work).toMatchObject({
      id: "dogura-magura",
      title: "ドグラ・マグラ",
      englishTitle: "Dogra Magra",
      language: "ja",
      author: "夢野久作",
      category: "novels",
      yearLabel: "1935",
      description:
        "九州帝国大学精神病科の一室で記憶を失って目覚めた「私」から、正木博士の遺稿と呉一郎の事件をめぐる迷宮を経て、再び蜜蜂の唸りに戻るまで、三大奇書の一つ。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000096/card2093.html" },
    });
    expect(work.books.map((b) => b.title)).toEqual(["ドグラ・マグラ"]);
    for (const field of [work.title, work.author, work.description, ...book.books, ...book.sections.map(([, label]) => label)]) {
      expect(field, String(field)).not.toMatch(/[A-Za-z]/);
    }
  });

  it("is cited by the documents the narrator reads, in order, the story and the testament resuming after them", () => {
    // A label that comes back is one section of the book file, which the reader shows where each run of it falls.
    expect(book.sections.map(([, label]) => label)).toEqual([...new Set(ORDER)]);
    const runs = book.passages.map((_, i) => labelOf(i)).filter((label, i, labels) => i === 0 || label !== labels[i - 1]);
    expect(runs).toEqual(ORDER);
  });

  it("opens with the epigraph and closes as the bees' hum returns", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(labelOf(0)).toBe("巻頭歌");
    expect(texts[1].startsWith("…………ブウウ――――――ンンン――――――ンンンン………………。私がウスウスと眼を覚ました時、")).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves the titles out of the text, keeping the subtitles, dates and bylines under them on their own lines", () => {
    expect(texts.filter((text) => /(?:^|\n)キチガイ地獄外道祭文(?:\n|$)/.test(text))).toEqual([]);
    expect(passageWith("――一名、狂人の暗黒時代――\n墺国理学博士\n独国哲学博士\u3000面黒楼万児\u3000作歌\n仏国文学博士\n▼ああア――アア――あああ。")).toMatch(/^――一名/);
    expect(passageWith("九州帝国大学\n正木敬之氏談\n精神病科教室\n去る三月初旬以来、")).toMatch(/^九州帝国大学/);
    expect(passageWith("――大正十五年十月十九日夜\n――キチガイ博士手記\nヤアヤア。")).toMatch(/^――大正十五年/);
    // A byline or signature set flush to the foot after text keeps a line of its own.
    passageWith("ワッハッハッハッハッハッハッ。\n（文責在記者）");
    passageWith("延宝七年七月七日\n一行しるす");
    passageWith("やり切なくなって断絶した残骸でなければならぬ。\n――以上――");
    // The 号外's headlines, in large type, keep their lines over the article.
    passageWith("九大精神病学教授\n正木博士投身自殺す\n同時に狂人の解放治療場内に勃発せし稀有の惨殺事件曝露す\n今二十日午後五時頃、");
    // A line break opens a line of the print, or a blank line between stanzas; no space stands beside one.
    for (const text of texts) expect(text, text).not.toMatch(/[^\S\n]\n|\n[^\S\n]|\n{3}/);
  });

  it("keeps the 外字 with no code as three exclamation marks, and leaves out the postcard's stamp box", async () => {
    const { GAIJI } = await load<Module>("../../../scripts/works/ja/dogura-magura.mjs");
    expect(GAIJI).toEqual({ 感嘆符三つ: "！！！" });
    passageWith("狂少年鍬を揮って\n五名の男女を殺傷\n治療場内一面の流血！！！");
    expect(all).not.toMatch(/[┌┐└┘│─]/);
    passageWith("九州帝国大学医学部精神病学教授\n斎藤寿八氏自室気付\n\n面黒楼万児宛");
  });

  it("keeps no notation of 青空文庫 and no placeholder, in NFC", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("ja"));
      expect(text, text).not.toMatch(/[《》｜［］※〓\uE000-\uF8FF\u2063\u2064\u0000-\u0009\u000B-\u001F]/);
      expect(text, text).not.toMatch(/^[\u3000 ]|[\u3000 ]$/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(5);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    // 外字 through JIS X 0213 and code points (ローマ数字, ‼, 﨟, which NFC keeps).
    for (const kept of ["Ⅲ", "‼", "﨟", "顬"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends a passage inside a sentence only at a comma of one longer than a card, or on a line set on its own", () => {
    // The lines: the epigraph, the postcard's address, a byline, the testament's list of pictures to insert.
    const cut = texts.filter((text) => !endsComplete(text.trim(), "ja"));
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(0.005);
    for (const text of cut) expect(text.endsWith("、") || /\n[^\n]+$/.test(text), `…${text.slice(-30)}`).toBe(true);
    // One of the eleven sentences cut: 若林博士's account of the manuscript, which goes on in the next passage (where
    // groupProse reopens his speech, which runs over several paragraphs).
    const at = texts.findIndex((text) => text.endsWith("真夜中の、タッタ一つの時計の音から初めまして、"));
    expect(at).toBeGreaterThan(0);
    expect(texts[at + 1]).toMatch(/^「?次から次へと逐いかけて行きますと、/);
  });

  it("pairs its 『』 and （） in every passage, cutting a long sentence outside them and keeping the notes whole", () => {
    const count = (text: string, mark: string) => text.split(mark).length - 1;
    expect(texts.filter((text) => count(text, "（") !== count(text, "）") || count(text, "『") !== count(text, "』"))).toEqual([]);
    // 正木's question in 『』, and the note on the reflexes in （…）, which the splitter would cut where the title in it
    // closes: each sentence is cut at a comma after them.
    const at = texts.findIndex((text) => text.endsWith("『この絵巻物はこの前に、いつどこで、どんな奴から見せられた事がある』という、」"));
    expect(at).toBeGreaterThan(0);
    expect(texts[at + 1]).toMatch(/^「この事件の黒星のまん中をピカリと思い出すか/);
    passageWith("脳髄の代用となりて（主として交感、迷走神経と連絡せる内臓の諸機関がこの役をつとめ、筋肉、結締組織、脂肪、血液等もこれに参加して、事後に於ける異常の疲労状態を呈す――拙著『精神病理学』参照）五官と直接に連絡し、");
    // Notes of two sentences, kept whole.
    passageWith("▼同席者\u3000野見山法倫氏（同寺の住職にして当時七十七歳。同年八月歿）\n余（Ｗ氏）＝以上二人＝");
    passageWith("（昂奮、錯乱して問答を継続し得ず。爾後、約一週間の後に到り、漸次平静に帰すると共に、放神状態になり行く傾向を認められつつあり）");
  });

  it.skipIf(!existsSync(ZIP))("keeps every sentence of the novel, in order", async () => {
    const { aozoraText } = await load<Aozora>("../../../scripts/works/ja/_aozora.mjs");
    const { parse } = await load<Module>("../../../scripts/works/ja/dogura-magura.mjs");
    const source = parse(aozoraText(readFileSync(ZIP), SHA256)).flatMap((section) => section.paragraphs.filter((p) => !p.startsWith("\u001E")));
    expect(bare(all)).toBe(bare(source.join("")));
  });

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["を続けているのだ。", "「……見よ……聞"], // 絶対探偵小説 脳髄は物を考える処に非ず
      ["…ウ――ン……」", "……と……。アハ"], // 絶対探偵小説 脳髄は物を考える処に非ず
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});

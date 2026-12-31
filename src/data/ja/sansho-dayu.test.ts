// 山椒大夫 (Sansho the Steward), 森鷗外: checks the built book file directly (public/books/sansho-dayu.json), so it runs
// before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=sansho-dayu --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TALE_STAGES, endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/sansho-dayu.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/ja/sansho-dayu.mjs", import.meta.url), "utf8");
const meta = (key: string) => source.match(new RegExp(`^  ${key}: "([^"]*)",$`, "m"))?.[1];
const texts = book.passages.map(([, , text]) => text);
// The reviews may merge neighbouring passages up to 325 characters, joined with nothing (Japanese runs sentences
// together), or with the line break the song's edge had where a cut took it out; the checks hold before and after
// them. `flat` reads the text with no line breaks at all.
const flat = texts.join("").replaceAll("\n", "");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST =
  "越後の春日を経て今津へ出る道を、珍らしい旅人の一群れが歩いている。母は三十歳を踰えたばかりの女で、二人の子供を連れている。";
const LAST = "「厨子王」という叫びが女の口から出た。二人はぴったり抱き合った。";
/** The blind mother's song on 佐渡, four lines. */
const SONG = "安寿恋しや、ほうやれほ。\n厨子王恋しや、ほうやれほ。\n鳥も生あるものなれば、\n疾う疾う逃げよ、逐わずとも。";

describe("山椒大夫 (sansho-dayu)", () => {
  it("is one book, 山椒大夫, cut as the short tales are", () => {
    expect(book.id).toBe("sansho-dayu");
    expect(book.books).toEqual(["山椒大夫"]);
    // 381 as cut; the reviews may join up to 75% of them (the corpus tests' rule for a short tale).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(381 * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(381);
  });

  it("cites its passages by the five stages of the story, as it has no parts", () => {
    expect(book.sections).toEqual(TALE_STAGES.ja.map((stage) => [0, stage]));
    // Each stage is a fifth of the passages as cut, in order; the reviews join passages only within a stage.
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(TALE_STAGES.ja.length - 1);
  });

  it("has Japanese metadata, with the English title kept only for search", () => {
    expect(meta("title")).toBe("山椒大夫");
    expect(meta("englishTitle")).toBe("Sansho the Steward");
    expect(meta("author")).toBe("森鷗外");
    expect(meta("yearLabel")).toBe("1915");
    expect(meta("category")).toBe("novels");
    expect(meta("language")).toBe("ja");
    expect(meta("description")).toBe(
      "越後を旅する母子が人買いにかどわかされ、安寿と厨子王が山椒大夫に売られる日から、国守となった厨子王が佐渡で盲いた母に巡り会うまで、説経節に拠った短編。",
    );
    expect(source).toMatch(/^  credit: \{ text: "青空文庫", url: "https:\/\/www\.aozora\.gr\.jp\/cards\/000129\/card689\.html" \},$/m);
    for (const text of [meta("title"), meta("author"), meta("yearLabel"), meta("description"), ...book.books]) expect(text, text).not.toMatch(/[A-Za-z]/);
  });

  it("opens on the road through 越後 and closes as mother and son embrace, without the date of writing", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(flat).not.toContain("大正四年一月");
    expect(book.passages[0][1]).toBeLessThanOrEqual(2);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(98);
  });

  it("sets the mother's song on its four lines, apart from the narration around it", () => {
    // It is a passage of its own, or a line where the review joined it to its neighbours.
    expect(passageWith(SONG)).toMatch(/(?:^|つぶやいていたのである。\n)安寿恋しや、ほうやれほ。\n厨子王恋しや、ほうやれほ。\n鳥も生あるものなれば、\n疾う疾う逃げよ、逐わずとも。(?:$|\n正道はうっとりとなって)/);
    // Its lines are the only ones set on lines of their own.
    expect(texts.join("").match(/\n/g)?.length ?? 0).toBeLessThanOrEqual(5);
    for (const text of texts) expect(text, text).not.toMatch(/^\n|\n$|\n\n/);
  });

  it("drops the rules between scenes, joining nothing across them", () => {
    expect(flat).not.toMatch(/―{3,}/);
    expect(flat).toContain("主従四人は橋のある方へ急いだ。荒川にかけ渡した応化橋の袂に一群れは来た。");
  });

  it("keeps no notation, notes or colophon of 青空文庫", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("ja"));
      expect(text, text).not.toMatch(/[《》｜［］※〓\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]/); // ruby, notes, 外字, placeholders, control characters
      expect(text, text).not.toMatch(/^[\u3000 ]|[\u3000 ]$/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(5);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    // The 外字 resolved through JIS X 0213.
    for (const kept of ["粔", "籹", "㰏", "艣", "笭", "紱"]) expect(flat, kept).toContain(kept);
  });

  it("ends every passage on a sentence, as Japanese ends one, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "ja"))).toEqual([]);
    for (const text of texts) {
      expect(count(text, /「/g), text).toBe(count(text, /」/g));
      expect(count(text, /『/g), text).toBe(count(text, /』/g));
    }
  });

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["いて飛び立った。", "あくる日に国分寺"], // 結末
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});

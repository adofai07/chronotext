// 人間失格, 太宰治 (scripts/works/ja/ningen-shikkaku.mjs): checks the built book file directly
// (public/books/ningen-shikkaku.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=ningen-shikkaku --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/ningen-shikkaku.json", import.meta.url), "utf8")) as CompactWork;
// The boundary review may merge neighbouring passages of a section, joined with nothing, or with the line break a
// cut beside a poem took out, up to 325 characters; the checks hold before and after it.
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("");
/** Every line of every passage. */
const lines = texts.flatMap((text) => text.split("\n"));
/**
 * `b` starts the line after `a`: in one passage, or across a cut (whose joinBefore, a line break, a merge puts back
 * between them).
 */
const nextLine = (a: string, b: string) => texts.some((text, i) => text.includes(`${a}\n${b}`) || (text.endsWith(a) && texts[i + 1]?.startsWith(b)));
/** The module's cuts and its rule for where a passage ends (for the corpus tests' OWN_ENDINGS). */
const { CUTS, PASSAGE_END } = (await import(/* @vite-ignore */ new URL("../../../scripts/works/ja/ningen-shikkaku.mjs", import.meta.url).href)) as {
  CUTS: string[];
  PASSAGE_END: RegExp;
};
/** Lines of the two poems the third 手記 copies out, each on a line of its own. */
const POEM_LINES = [
  "してその翌日も同じ事を繰返して、",
  "ゆくてを塞ぐ邪魔な石を",
  "蟾蜍は廻って通る。",
  "無駄な御祈りなんか止せったら",
  "涙を誘うものなんか\u3000かなぐりすてろ",
  "正義は人生の指針たりとや？",
  "いいわ\u3000ムスタッファ\u3000わたしそんなの\u3000大嫌い",
];

describe("人間失格 (ningen-shikkaku)", () => {
  it("is one book", () => {
    expect(book.id).toBe("ningen-shikkaku");
    expect(book.books).toEqual(["人間失格"]);
    // 616 as cut; merging every boundary the review may merge would leave 291.
    expect(book.passages.length).toBeGreaterThan(280);
    expect(book.passages.length).toBeLessThan(660);
  });

  it("has Japanese metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/ja/ningen-shikkaku.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("人間失格");
    expect(field("author")).toBe("太宰治");
    expect(field("language")).toBe("ja");
    expect(field("category")).toBe("novels");
    expect(field("yearLabel")).toBe("1948");
    expect(field("description")).toMatch(/^[^A-Za-z]+から[^A-Za-z]+まで、[^A-Za-z]+。$/);
    // Only the search title stays in English.
    expect(field("englishTitle")).toBe("No Longer Human");
    expect(meta).toContain('credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000035/card301.html" }');
  });

  it("cites the preface, the three notebooks (the third in its two halves) and the afterword", () => {
    expect(book.sections).toEqual(["はしがき", "第一の手記", "第二の手記", "第三の手記\u30001", "第三の手記\u30002", "あとがき"].map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    const firstOf = (section: number) => book.passages.find(([s]) => s === section)![2];
    expect(firstOf(1)).toMatch(/^恥の多い生涯を送って来ました。/);
    expect(firstOf(2)).toMatch(/^海の、波打際、といってもいいくらいに海にちかい岸辺に、/);
    expect(firstOf(3)).toMatch(/^竹一の予言の、一つは当り、一つは、はずれました。/);
    expect(firstOf(4)).toMatch(/^堀木と自分。/);
    expect(firstOf(5)).toMatch(/^この手記を書き綴った狂人を、私は、直接には知らない。/);
  });

  it("opens on the three photographs and closes on the madam's words", () => {
    expect(texts[0]).toMatch(/^私は、その男の写真を三葉、見たことがある。/);
    expect(texts.at(-1)).toMatch(
      /「私たちの知っている葉ちゃんは、とても素直で、よく気がきいて、あれでお酒さえ飲まなければ、いいえ、飲んでも、……神様みたいないい子でした」$/,
    );
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("sets the poems' lines and stanzas on lines of their own, and nothing else", () => {
    for (const line of POEM_LINES) expect(lines, line).toContain(line);
    expect(all).toContain("よけいな心づかいなんか忘れっちまいな\n\n不安や恐怖もて人を脅やかす奴輩は");
    // The narration before and after each poem ends and starts a line too.
    expect(nextLine("それが自分の日常でした。", "してその翌日も同じ事を繰返して、")).toBe(true);
    expect(nextLine("蟾蜍は廻って通る。", "上田敏訳のギイ・シャルル・クロオとかいうひとの、こんな詩句を見つけた時、")).toBe(true);
    expect(nextLine("それにたいていルバイヤットの詩句を插入しました。", "無駄な御祈りなんか止せったら")).toBe(true);
    expect(nextLine("わたしそんなの\u3000大嫌い", "けれども、その頃、自分に酒を止めよ、とすすめる処女がいました。")).toBe(true);
    for (const text of texts.filter((t) => t.includes("\n"))) {
      expect(book.sections[book.passages[texts.indexOf(text)][0]][1], text.slice(0, 20)).toBe("第三の手記\u30001");
      expect(text).not.toMatch(/^\n|\n$|\n{3}/);
    }
  });

  it("leaves out 青空文庫's notation and the module's line marks", () => {
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("ja"));
      expect(text).not.toMatch(/[※＃\uE000-\uF8FF\uFDD0-\uFDEF\u0000-\u0009\u000B-\u001F]|^\u3000/);
    }
  });

  it("ends a passage on a sentence, or on a clause's comma only where a sentence longer than a card is cut", () => {
    expect(CUTS).toHaveLength(13);
    // The next passage opens on the cut's words, or on the （ that reopens an aside the cut falls inside.
    const opensOn = (text: string, opening: string) => text.startsWith(opening) || text.startsWith(`（${opening}`);
    book.passages.forEach(([section, , text], i) => {
      expect(PASSAGE_END.test(text.trim()), `…${text.slice(-20)}`).toBe(true);
      if (endsComplete(text.trim(), "ja")) return;
      const next = book.passages[i + 1];
      expect(next[0] === section && CUTS.some((opening) => opensOn(next[2], opening)), `…${text.slice(-30)}`).toBe(true);
    });
    // Each cut follows a clause's comma (or the …… of a list that trails off), and inside an aside the ） and （
    // that close and reopen it there.
    for (const opening of CUTS) expect(all.split(opening)[0], opening).toMatch(/(?:、|……)(?:）（)?$/);
  });

  it("keeps an aside in （…） whole where the sentence holding it fits on a card", () => {
    for (const aside of [
      "（この娘は、いちどよそへお嫁に行って、それからまた、家へ帰っているひとでした。自分は、このひとを、ここの家のひとたちにならって、アネサと呼んでいました）",
      "（それが、自分だ。世間がゆるすも、ゆるさぬもない。葬むるも、葬むらぬもない。自分は、犬よりも猫よりも劣等な動物なのだ。蟾蜍。のそのそ動いているだけだ）",
      "（そんな事をすると、世間からひどいめに逢うぞ）（世間じゃない。あなたでしょう？）",
    ]) {
      expect(texts.filter((text) => text.includes(aside)), aside).toHaveLength(1);
    }
  });

  it("keeps passages on a card, with balanced quotation marks and brackets", () => {
    // An aside in a sentence longer than a card (the memory of the sushi shop, Yōzō's account of the note he leaves
    // for Hirame) is closed and reopened where a passage cuts it, as groupProse closes and reopens a quotation.
    for (const text of texts) {
      expect((text.match(/「/g) ?? []).length, text).toBe((text.match(/」/g) ?? []).length);
      expect((text.match(/（/g) ?? []).length, text).toBe((text.match(/）/g) ?? []).length);
      expect(text.length).toBeGreaterThanOrEqual(10);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });
});

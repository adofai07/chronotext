// 三国志 (Romance of the Three Kingdoms), 吉川英治: checks the built book file directly (public/books/sangokushi.json),
// so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=sangokushi --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/sangokushi.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const count = (text: string, mark: string) => text.split(mark).length - 1;
/** The passages of one volume, in order. */
const volume = (title: string) => book.passages.filter(([s]) => book.books[book.sections[s][0]] === title).map(([, , text]) => text);
const labelsOf = (title: string) => book.sections.filter(([b]) => book.books[b] === title).map(([, label]) => label);

type Module = {
  default: { id: string; title: string; englishTitle: string; language: string; author: string; category: string; yearLabel: string; description: string; credit: { text: string; url: string }; books: { title: string }[] };
  VOLUMES: { card: number; file: string; sha256: string; volume: string }[];
};
const work = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/ja/sangokushi.mjs", import.meta.url).href)) as Module;

const BOOKS = ["序", "桃園の巻", "群星の巻", "草莽の巻", "臣道の巻", "孔明の巻", "赤壁の巻", "望蜀の巻", "図南の巻", "出師の巻", "五丈原の巻", "篇外余録"];
/** Each volume's chapters (大見出し), in order. */
const CHAPTERS = [1, 23, 23, 27, 33, 27, 30, 29, 37, 49, 33, 3];
const FIRST =
  "三国志は、いうまでもなく、今から約千八百年前の古典であるが、三国志の中に活躍している登場人物は、現在でも中国大陸の至る所にそのまま居るような気がする。――中国大陸へ行って、そこの雑多な庶民や要人などに接し、特に親しんでみると、三国志の中に出て来る人物の誰かしらときっと似ている。";
const LAST =
  "しかし、敗るるや、急激だった。四世五十二年にわたる呉の国業も、孫皓が半生の暴政によって一朝に滅んだ。――陸路を船路を、北から南へ北から南へと駸々と犯し来れるもののすべてそれは新しき国の名を持つ晋の旗であった。三国は、晋一国となった。";

describe("三国志 (sangokushi)", () => {
  it("has Japanese metadata, with the English title kept only for search", async () => {
    const meta = (await work()).default;
    expect(meta).toMatchObject({
      id: "sangokushi",
      title: "三国志",
      englishTitle: "Romance of the Three Kingdoms",
      language: "ja",
      author: "吉川英治",
      category: "novels",
      yearLabel: "1939–1943",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/001562/card52409.html" },
    });
    expect(meta.description).toMatch(/^黄巾の乱の世に劉備・関羽・張飛が桃園で義を結ぶ日から、[^A-Za-z]+。$/);
    for (const field of [meta.title, meta.author, meta.yearLabel]) expect(field).not.toMatch(/[A-Za-z]/);
    expect(meta.books.map((b) => b.title)).toEqual(BOOKS);
  });

  it("pins the twelve volume ZIPs of cards 52409–52420", async () => {
    const { VOLUMES } = await work();
    expect(VOLUMES.map((v) => v.card)).toEqual(Array.from({ length: 12 }, (_, i) => 52409 + i));
    expect(VOLUMES.map((v) => v.volume)).toEqual(BOOKS);
    for (const v of VOLUMES) expect(v.sha256).toMatch(/^[0-9a-f]{64}$/);
  });

  it("is twelve books, each volume's chapters labelled with their titles", () => {
    expect(book.books).toEqual(BOOKS);
    expect(BOOKS.map((title) => labelsOf(title).length)).toEqual(CHAPTERS);
    expect(labelsOf("序")).toEqual(["序"]);
    expect(labelsOf("桃園の巻").slice(0, 3)).toEqual(["黄巾賊", "流行る童歌", "白芙蓉"]);
    expect(labelsOf("桃園の巻").at(-1)).toBe("白面郎「曹操」");
    expect(labelsOf("赤壁の巻")).toContain("孔明・風を祈る");
    expect(labelsOf("五丈原の巻")).toContain("死せる孔明、生ける仲達を走らす");
    expect(labelsOf("篇外余録")).toEqual(["諸葛菜", "後蜀三十年", "魏から――晋まで"]);
    // No label is a bare number: the numbered parts of a chapter are scenes of it.
    for (const [, label] of book.sections) expect(label).not.toMatch(/^\d+$/);
    for (const title of BOOKS) expect(new Set(labelsOf(title)).size, title).toBe(labelsOf(title).length);
    for (let i = 1; i < book.passages.length; i++) expect(book.passages[i][0]).toBeGreaterThanOrEqual(book.passages[i - 1][0]);
    // 16,646 passages as cut; the reviews may join up to 60% of them.
    expect(book.passages.length).toBeGreaterThan(6700);
    expect(book.passages.length).toBeLessThanOrEqual(16700);
    for (const title of BOOKS) expect(volume(title).length, title).toBeGreaterThan(title === "序" ? 4 : 80);
  });

  it("opens with the author's 序 and closes with 晋 uniting the three kingdoms", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(volume("桃園の巻")[0].startsWith("後漢の建寧元年のころ。今から約千七百八十年ほど前のことである。")).toBe(true);
    // The 序 ends on its text, without the signature under it.
    expect(volume("序").at(-1)!.endsWith("あえて書肆の希望にまかせて再訂上梓することにした。")).toBe(true);
    expect(volume("序").join("")).not.toContain("著者");
  });

  it("keeps no markup or scene-break marks, and sets proclamations and poems on lines of their own", () => {
    // The passages that fail any check, in one assertion, as the corpus tests make it: one for each passage takes seconds.
    const failing = texts.filter(
      (text) =>
        markupFor("ja").test(text) ||
        /[\u0000-\u0009\u000B-\u001F\uFDD0-\uFDEF]/.test(text) ||
        /^\n|\n$|\n\n|^[\u3000 ]|[\u3000 ]$|\n[\u3000 ]/.test(text) ||
        /^[×\u3000]+$|×\u3000+×/.test(text) ||
        text.normalize("NFC") !== text,
    );
    expect(failing).toEqual([]);
    expect(all).toContain("見ると――\n遍く天下に義勇の士を募る\nという布告の文であった。");
    expect(all).toContain("欣然、各子の武勇に依って、府に迎えん。\n涿郡校尉鄒靖\n");
    expect(all).toContain("\n蒼天已死\n黄夫当立\n歳在甲子\n天下大吉\n");
    // 凞 is folded to its unified form by NFC.
    expect(all).not.toContain("凞");
  });

  it("ends passages on a sentence, as the Japanese rule has it, but for a few lead-ins", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "ja"));
    expect(cut.length / book.passages.length).toBeLessThanOrEqual(0.005);
    expect(texts.filter((text) => text.length > 325)).toEqual([]);
    expect(Math.min(...texts.map((text) => text.length))).toBeGreaterThanOrEqual(20);
  });

  it("pairs its quotation marks and brackets in every passage, keeping the thoughts and chants in （…） whole", () => {
    const pairs = [["「", "」"], ["『", "』"], ["（", "）"], ["〔", "〕"]];
    expect(texts.filter((text) => pairs.some(([open, close]) => count(text, open) !== count(text, close)))).toEqual([]);
    // A chant and a thought, each set in （…） over two of the splitter's sentences, in one passage with what says them.
    expect(texts.some((text) => text.includes("（――蒼天スデニ死ス。黄夫マサニ立ツベシ）と唄った後では"))).toBe(true);
    expect(texts.some((text) => text.includes("（自分は、この人物を買いかぶった。この人こそ、真に憂国の大忠臣だと考えたのだ。"))).toBe(true);
    // The counsel of 呉's ministers for peace, longer than a card, closed where a passage cuts it and reopened after.
    expect(all).toMatch(/蜀は呉と結びたがっていたものだ。(?:）\n（)?それが今日のように国を挙げて/);
    expect(all).toMatch(/呉がおびただしい代償を払う理由などは毫もない。(?:）\n（)?早々召捕って/);
  });

  it("leaves nothing out: a line too short to stand alone opens the passage after it", () => {
    // A reply, and a line that says who speaks next.
    expect(all).toContain("「……なるほど」「すると、左豊は、盧植はわれを恥かしめたりと");
    expect(all).toContain("「お黙りなさい！」孔明は、叱っていう。「ご辺の言は、父母もなく君もない人間でなければいえないことだ。");
    expect(all).toContain("孟達は難しい顔して劉封を説いた。「断りましょう。");
  });

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["のほうを眺めた。", "ゆるやかに、江を"], // 黄巾賊
      ["ね？」と訊いた。", "「持っております"], // 黄巾賊
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});

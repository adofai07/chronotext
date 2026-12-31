// 押絵と旅する男, 江戸川乱歩 (scripts/works/ja/oshie-to-tabisuru-otoko.mjs): checks the built book file directly
// (public/books/oshie-to-tabisuru-otoko.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=oshie-to-tabisuru-otoko --no-catalog
// The boundary and placement reviews may later join neighbouring passages, with nothing between them; the checks hold
// before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TALE_STAGES, endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/oshie-to-tabisuru-otoko.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The work module, for the metadata the book file does not hold (a variable path: it has no type declarations). */
const MODULE = "../../../scripts/works/ja/oshie-to-tabisuru-otoko.mjs";
/** Passages as cut, before any review. */
const AS_CUT = 230;
/** The first passage and the last, as cut. */
const FIRST = "この話が私の夢か私の一時的狂気の幻でなかったならば、あの押絵と旅をしていた男こそ狂人であったに相違ない。";
const LAST =
  "老人は額の包みを抱てヒョイと立上り、そんな挨拶を残して、車の外へ出て行ったが、窓から見ていると、細長い老人の後姿は（それが何と押絵の老人そのままの姿であったか）簡略な柵の所で、駅員に切符を渡したかと見ると、そのまま、背後の闇の中へ溶け込む様に消えて行ったのである。";

describe("押絵と旅する男 (oshie-to-tabisuru-otoko)", () => {
  it("is one book, cut as the short tales are", () => {
    expect(book.id).toBe("oshie-to-tabisuru-otoko");
    expect(book.books).toEqual(["押絵と旅する男"]);
    // The reviews may join at most 75% of them (the corpus tests' rule for a short tale).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const { default: work } = await import(/* @vite-ignore */ MODULE);
    expect(work).toMatchObject({
      id: "oshie-to-tabisuru-otoko",
      title: "押絵と旅する男",
      englishTitle: "The Traveler with the Pasted Rag Picture",
      language: "ja",
      author: "江戸川乱歩",
      category: "novels",
      yearLabel: "1929",
      description: "魚津の蜃気楼を見た帰りの汽車で押絵を抱えた老人と乗り合わせてから、押絵の娘に恋した兄の話を聞き、老人が小駅の闇に消えるまで、夢とも幻ともつかぬ一夜の話。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/001779/card56645.html" },
    });
    expect(work.books.map((b: { title: string }) => b.title)).toEqual(["押絵と旅する男"]);
    for (const field of [work.title, work.author, work.yearLabel, work.description, ...book.books]) expect(field, field).not.toMatch(/[A-Za-z]/);
  });

  it("cites its passages by the five stages of the story, as it has no parts", () => {
    expect(book.sections).toEqual(TALE_STAGES.ja.map((stage) => [0, stage]));
    // Each stage is a fifth of the passages as cut, in order; the reviews join passages only within a stage.
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(TALE_STAGES.ja.length - 1);
  });

  it("opens on the narrator's doubt and closes as the old man melts into the dark", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(2);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(98);
  });

  it("closes and reopens the old man's long story where a passage ends inside it", () => {
    // The story is one speech over twenty paragraphs, which the print opens with a 「 only at its start: where a
    // passage ends inside it, the passage closes it (」), and the next to go on with it reopens it (「), as with the
    // speech's last paragraph; where the reviews join the two, the join drops both marks again.
    const all = texts.join("");
    expect(all).toContain("「あなたは、十二階へ御昇りなすったことがおありですか。");
    for (const words of ["高さが四十六間と申しますから、", "でもね、私は悲しいとは思いませんで、"]) {
      expect(texts.find((text) => text.includes(words))).toMatch(new RegExp(`^「${words}|[^「」]${words}`));
    }
    expect(all).toContain("今も申す通り、明治二十八年の春、兄がこの遠眼鏡を手に入れて間もない頃でした。");
    expect(all).toContain("兄が気の毒で仕様がないのでございますよ」");
  });

  it("keeps no notation, notes or colophon of 青空文庫", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("ja"));
      expect(text, text).not.toMatch(/[《》｜［］※＃〓\u2060-\u2064\uFDD0-\uFDEF\u0000-\u001F]|^[\u3000 ]|[\u3000 ]$/);
      expect(text.normalize("NFC")).toBe(text);
    }
  });

  it("ends every passage on a sentence, as Japanese ends one, with its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "ja"), `…${text.slice(-20)}`).toBe(true);
      expect(count(text, /「/g), text).toBe(count(text, /」/g));
      expect(text.length).toBeGreaterThanOrEqual(10);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });
});

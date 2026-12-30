// 河童, 芥川竜之介 (scripts/works/ja/kappa.mjs): checks the built book file directly (public/books/kappa.json), so
// it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=kappa --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a part, with nothing between them, or
// with the line break the cut took out (a unit's joinBefore); the checks hold before and after them, except the one
// on the aphorisms as cut.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/kappa.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; sections: (raw: string) => { label: string; paragraphs: string[] }[] };
type Aozora = { aozoraText: (bytes: Buffer, sha256: string, label?: string) => string; isBreak: (paragraph: string) => boolean };

/** The ZIP the module pins, as the build caches it (the coverage check is skipped without it, e.g. on a fresh clone). */
const ZIP = new URL("../../../.cache/web/aozora/69_ruby_1321.zip", import.meta.url);
const SHA256 = "8daf7b994cebd17dff5a5447fd18d0408a153855ea821b9bec138ee3e68a49e9";
/** Passages as cut, before any review. */
const AS_CUT = 365;
const SECTIONS = ["序", ...Array.from({ length: 17 }, (_, i) => String(i + 1))];
/** The story's first passage and its last, as cut. */
const FIRST = "これはある精神病院の患者、――第二十三号がだれにでもしゃべる話である。彼はもう三十を越しているであろう。が、一見したところはいかにも若々しい狂人である。彼の半生の経験は、――いや、そんなことはどうでもよい。";
const LAST = "なんでも今は河童の国の精神病院にいるということです。僕はＳ博士さえ承知してくれれば、見舞いにいってやりたいのですがね……。";
/** The blocks of lines: the poster (4), Tock's last poem (13) and the poem read out at the end (17), stanzas apart. */
const BLOCKS = [
  "遺伝的義勇隊を募る！！！\n健全なる男女の河童よ！！！\n悪遺伝を撲滅するために\n不健全なる男女の河童と結婚せよ！！！",
  "「いざ、立ちてゆかん。娑婆界を隔つる谷へ。\n岩むらはこごしく、やま水は清く、\n薬草の花はにおえる谷へ。」",
  "――椰子の花や竹の中に\n仏陀はとうに眠っている。\n\n路ばたに枯れた無花果といっしょに\n基督ももう死んだらしい。\n\nしかし我々は休まなければならぬ\nたとい芝居の背景の前にも。\n\n（そのまた背景の裏を見れば、継ぎはぎだらけのカンヴァスばかりだ？）――",
];
/** The first sentence of each aphorism of マッグ's 阿呆の言葉 (chapter 11), which the print parts with ×. */
const APHORISMS = [
  "阿呆はいつも彼以外のものを阿呆であると信じている。",
  "我々の自然を愛するのは自然は我々を憎んだり嫉妬したりしないためもないことはない。",
  "もっとも賢い生活は一時代の習慣を軽蔑しながら、しかもそのまた習慣を少しも破らないように暮らすことである。",
  "我々のもっとも誇りたいものは我々の持っていないものだけである。",
  "何びとも偶像を破壊することに異存を持っているものはない。",
  "我々の生活に必要な思想は三千年前に尽きたかもしれない。",
  "我々の特色は我々自身の意識を超越するのを常としている。",
  "幸福は苦痛を伴い、平和は倦怠を伴うとすれば、――？",
  "自己を弁護することは他人を弁護することよりも困難である。",
  "矜誇、愛欲、疑惑――あらゆる罪は三千年来、この三者から発している。",
  "物質的欲望を減ずることは必ずしも平和をもたらさない。",
  "我々は人間よりも不幸である。",
  "成すことは成し得ることであり、成し得ることは成すことである。",
  "ボオドレエルは白痴になった後、彼の人生観をたった一語に、――女陰の一語に表白した。",
  "もし理性に終始するとすれば、我々は当然我々自身の存在を否定しなければならぬ。",
];
/** The text without whitespace, quotation marks, （） or the module's line marks, which a cut may add or take away. */
const bare = (text: string) => text.replace(/[\s「」『』（）\u001D\u001F]/g, "");
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** The passages of a part, and the one passage holding `needle`. */
const passagesIn = (label: string) => book.passages.filter(([s]) => book.sections[s][1] === label).map(([, , text]) => text);
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("河童 (kappa)", () => {
  it("is one book, cut into more than 250 passages", () => {
    expect(book.id).toBe("kappa");
    expect(book.books).toEqual(["河童"]);
    // 365 as cut; the reviews may join at most 60% of them (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/ja/kappa.mjs")).default;
    expect(work).toMatchObject({
      id: "kappa",
      title: "河童",
      englishTitle: "Kappa",
      language: "ja",
      author: "芥川竜之介",
      category: "novels",
      yearLabel: "1927",
      description: "上高地で河童を追って穴に落ちた日から、人間の世界へ帰っても河童の国を恋しがる今まで、精神病院の患者第二十三号がだれにでもしゃべる河童の国の話。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000879/card69.html" },
    });
    expect(work.books.map((b) => b.title)).toEqual(["河童"]);
    for (const field of [work.title, work.author, work.description, ...book.books, ...book.sections.map(([, label]) => label)]) {
      expect(field, String(field)).not.toMatch(/[A-Za-z]/);
    }
  });

  it("cites 序 and the seventeen parts (一 … 十三, 一四 … 一七) as 1 to 17, in order", () => {
    expect(book.sections).toEqual(SECTIONS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(passagesIn("1")[0]).toMatch(/^三年前の夏のことです。/);
    expect(passagesIn("11")[0]).toMatch(/^これは哲学者のマッグの書いた「阿呆の言葉」の中の何章かです。――/);
    expect(passagesIn("17")[0]).toMatch(/^僕は河童の国から帰ってきた後、/);
  });

  it("opens with patient No. 23 and closes on Pepp in the kappas' asylum", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    const all = texts.join("");
    // The subtitle goes with the title; the date of writing at the foot of the last page is not the story's text.
    expect(all).not.toMatch(/発音してください|昭和二年/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps the text clean: no notation, no colophon, NFC, the 外字 resolved", () => {
    const all = texts.join("");
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("ja"));
      expect(text).not.toMatch(/[※＃〓\uFDD0-\uFDEF\u0000-\u0009\u000B-\u001F]|^[\u3000\n]|\n$/);
      // The lines of × are scene breaks; the author's own ×× (東京市外××村) stay.
      expect(text).not.toMatch(/(?:^|\n)×(?:\n|$)/);
      expect(text.normalize("NFC")).toBe(text);
    }
    // 感嘆符三つ, which the file gives no code for, on three of the poster's lines; 譃 from its JIS position.
    expect((all.match(/！！！/g) ?? []).length).toBe(3);
    expect((all.match(/譃/g) ?? []).length).toBe(4);
  });

  it("keeps the poster's and the poems' lines, each block whole and on lines of its own", () => {
    for (const block of BLOCKS) expect(passageWith(block)).toMatch(new RegExp(`(?:^|\\n)${escape(block)}(?:\\n|$)`));
    // The prose around a block is set off by a line break, inside a passage.
    passageWith("――（彼は古い電話帳をひろげ、こういう詩をおお声に読みはじめた。）\n――椰子の花や竹の中に");
    passageWith("薬草の花はにおえる谷へ。」\nマッグは僕らをふり返りながら、");
  });

  it("starts each question and answer of the séance on a line, and breaks no other prose", () => {
    for (const text of passagesIn("15")) expect(text, text).not.toMatch(/[^\n][問答](?:\u3000|「)/);
    expect(passageWith("問　君は何ゆえに幽霊に出ずるか？")).toContain("問　君は何ゆえに幽霊に出ずるか？\n答　死後の名声を知らんがためなり。");
    passageWith("答　諸君の生活と異なることなし。");
    // Line breaks stand only in the blocks and the séance.
    for (const [section, , text] of book.passages) {
      if (!["4", "13", "15", "17"].includes(book.sections[section][1])) expect(text, text).not.toContain("\n");
    }
  });

  it("finishes a sentence the narrator's aside in （…） stands inside, and keeps a longer note whole", () => {
    passageWith("この地下の国の温度は比較的低いのにもかかわらず、（平均華氏五十度前後です。）着物というものを知らずにいるのです。");
    for (const text of texts) expect(text, text).not.toMatch(/[^。！？」』）―…\s]（[^（）]*）$/);
    // The note on the word 生活教, four sentences of its own, in one passage.
    passageWith("（「生活教」という訳語は当たっていないかもしれません。この原語は Quemoocha です。cha は英吉利語の ism という意味に当たるでしょう。quemoo の原形 quemal の訳は単に「生きる」というよりも「飯を食ったり、酒を飲んだり、交合を行なったり」する意味です。）");
  });

  it.runIf(book.passages.length === AS_CUT)("cuts マッグ's aphorisms apart where the print sets ×, as cut", () => {
    for (const aphorism of APHORISMS) expect(passageWith(aphorism).startsWith(aphorism), aphorism).toBe(true);
  });

  it("ends every passage on a sentence, with balanced quotation marks and brackets and a card's length", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "ja"), `…${text.slice(-20)}`).toBe(true);
      expect((text.match(/「/g) ?? []).length, text).toBe((text.match(/」/g) ?? []).length);
      expect((text.match(/『/g) ?? []).length, text).toBe((text.match(/』/g) ?? []).length);
      expect((text.match(/（/g) ?? []).length, text).toBe((text.match(/）/g) ?? []).length);
      expect(text.length).toBeGreaterThanOrEqual(10);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(ZIP))("keeps every sentence of every part, in order", async () => {
    const { aozoraText, isBreak } = await load<Aozora>("../../../scripts/works/ja/_aozora.mjs");
    const { sections } = await load<Module>("../../../scripts/works/ja/kappa.mjs");
    for (const { label, paragraphs } of sections(aozoraText(readFileSync(ZIP), SHA256))) {
      expect(bare(passagesIn(label).join("")), label).toBe(bare(paragraphs.filter((p) => !isBreak(p)).join("")));
    }
  });

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["何章かです。――", "阿呆はいつも彼以"], // 11
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});

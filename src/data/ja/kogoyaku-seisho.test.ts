// 口語訳聖書 (scripts/works/ja/kogoyaku-seisho.mjs): the built book file, read directly, so it runs before the
// work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=kogoyaku-seisho --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter; the checks hold either way.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork, WorkCredit } from "../types";

const work = JSON.parse(readFileSync(new URL("../../../public/books/kogoyaku-seisho.json", import.meta.url), "utf8")) as CompactWork;
const texts = work.passages.map(([, , text]) => text);
const all = texts.join("\n");

type Meta = { id: string; title: string; englishTitle: string; language: string; author: string; category: string; yearLabel: string; description: string; format: string; credit?: WorkCredit };
type Module = { default: Meta; JOINED: string[]; WORDS_1955: { ref: string; words: string }[] };
const loadModule = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/ja/kogoyaku-seisho.mjs", import.meta.url).href)) as Module;

/** The 66 books as the 口語訳 names them, with their chapter counts. */
const BOOKS: Array<[string, number]> = [
  ["創世記", 50], ["出エジプト記", 40], ["レビ記", 27], ["民数記", 36], ["申命記", 34], ["ヨシュア記", 24], ["士師記", 21], ["ルツ記", 4],
  ["サムエル記上", 31], ["サムエル記下", 24], ["列王紀上", 22], ["列王紀下", 25], ["歴代志上", 29], ["歴代志下", 36], ["エズラ記", 10],
  ["ネヘミヤ記", 13], ["エステル記", 10], ["ヨブ記", 42], ["詩篇", 150], ["箴言", 31], ["伝道の書", 12], ["雅歌", 8], ["イザヤ書", 66],
  ["エレミヤ書", 52], ["哀歌", 5], ["エゼキエル書", 48], ["ダニエル書", 12], ["ホセア書", 14], ["ヨエル書", 3], ["アモス書", 9],
  ["オバデヤ書", 1], ["ヨナ書", 4], ["ミカ書", 7], ["ナホム書", 3], ["ハバクク書", 3], ["ゼパニヤ書", 3], ["ハガイ書", 2], ["ゼカリヤ書", 14],
  ["マラキ書", 4], ["マタイによる福音書", 28], ["マルコによる福音書", 16], ["ルカによる福音書", 24], ["ヨハネによる福音書", 21],
  ["使徒行伝", 28], ["ローマ人への手紙", 16], ["コリント人への第一の手紙", 16], ["コリント人への第二の手紙", 13], ["ガラテヤ人への手紙", 6],
  ["エペソ人への手紙", 6], ["ピリピ人への手紙", 4], ["コロサイ人への手紙", 4], ["テサロニケ人への第一の手紙", 5], ["テサロニケ人への第二の手紙", 3],
  ["テモテへの第一の手紙", 6], ["テモテへの第二の手紙", 4], ["テトスへの手紙", 3], ["ピレモンへの手紙", 1], ["ヘブル人への手紙", 13],
  ["ヤコブの手紙", 5], ["ペテロの第一の手紙", 5], ["ペテロの第二の手紙", 3], ["ヨハネの第一の手紙", 5], ["ヨハネの第二の手紙", 1],
  ["ヨハネの第三の手紙", 1], ["ユダの手紙", 1], ["ヨハネの黙示録", 22],
];

/** Each passage with its chapter label ("創世記 1:") and verse range. */
const passages = work.passages.map(([section, , text, suffix]) => {
  const [from, to = from] = (suffix ?? "").split("–").map(Number);
  return { chapter: work.sections[section][1], book: work.books[work.sections[section][0]], from, to, text };
});
/** The one passage holding verse `n` of `chapter` ("ヨハネによる福音書 3:"). */
const verse = (chapter: string, n: number) => {
  const found = passages.filter((p) => p.chapter === chapter && p.from <= n && n <= p.to);
  expect(found, `${chapter}${n}`).toHaveLength(1);
  return found[0];
};
const count = (re: RegExp) => (all.match(re) ?? []).length;
/** Where a passage ends a sentence: 。！？ or a dash, then any closing marks (scripts/lib/chunker.mjs's Japanese rule). */
const SENTENCE_END = /(?:[。！？…―]|[」』])[」』）〕]*$/;

describe("口語訳聖書 (kogoyaku-seisho)", () => {
  it("has the 66 books in canonical order, each with all its chapters as sections", () => {
    expect(work.id).toBe("kogoyaku-seisho");
    expect(work.books).toEqual(BOOKS.map(([name]) => name));
    expect(work.sections).toHaveLength(1189);
    expect(work.sections).toEqual(BOOKS.flatMap(([name, chapters], b) => Array.from({ length: chapters }, (_, c) => [b, `${name} ${c + 1}:`])));
    // 20,574 as cut; merging every boundary a review may merge (blocks up to 325 characters) would leave about 6,900.
    expect(work.passages.length).toBeGreaterThan(6800);
    expect(work.passages.length).toBeLessThan(21000);
  });

  it("has Japanese metadata, with only the search title in English", async () => {
    const meta = (await loadModule()).default;
    expect(meta.id).toBe("kogoyaku-seisho");
    expect(meta.language).toBe("ja");
    expect(meta.title).toBe("口語訳聖書");
    expect(meta.englishTitle).toBe("Colloquial Japanese Bible (1955)");
    expect(meta.author).toBe("日本聖書協会");
    expect(meta.category).toBe("series-canons");
    expect(meta.yearLabel).toBe("1954–1955");
    expect(meta.format).toBe("verse");
    expect(meta.description).toBe("創世記からヨハネの黙示録まで、日本聖書協会の口語訳（新約1954年・旧約1955年）による旧新約聖書66巻の全文。");
    // Like 竹取物語 and the Korean works from Wikisource (the 개역한글판 among them), it carries no credit line.
    expect(meta.credit).toBeUndefined();
    for (const text of [meta.title, meta.author, meta.description]) expect(text).not.toMatch(/[A-Za-z]/);
  });

  it("cites every verse once, in order, with the verses the translation joins to the next one", async () => {
    const { JOINED } = await loadModule();
    // A verse number with no text of its own starts the range of the verse that renders it.
    const joined = new Set(JOINED);
    let previous: (typeof passages)[number] | undefined;
    for (const p of passages) {
      expect(p.to, `${p.chapter}${p.from}`).toBeGreaterThanOrEqual(p.from);
      const expected = previous?.chapter === p.chapter ? previous.to + 1 : 1;
      expect(`${p.chapter}${p.from}`).toBe(`${p.chapter}${expected}`);
      previous = p;
    }
    for (const ref of JOINED) {
      const [, chapter, n] = /^(\S+ \d+:)(\d+)$/.exec(ref)!;
      expect(verse(chapter, Number(n)).to, ref).toBeGreaterThan(Number(n));
    }
    expect(joined.size).toBe(17);
    expect(verse("詩篇 132:", 3).to).toBeGreaterThanOrEqual(5);
    // Chapters end on their last verse: as the KJV numbers them, except where the translation follows the RSV.
    const last = (chapter: string) => Math.max(...passages.filter((p) => p.chapter === chapter).map((p) => p.to));
    expect([last("創世記 50:"), last("詩篇 47:"), last("詩篇 119:"), last("コリント人への第二の手紙 13:"), last("ヨハネの第三の手紙 1:"), last("ヨハネの黙示録 12:"), last("ヨハネの黙示録 22:")]).toEqual([26, 9, 176, 13, 15, 18, 21]);
  });

  it("opens on Genesis 1:1 and closes on Revelation 22:21", () => {
    expect(passages[0]).toMatchObject({ chapter: "創世記 1:", from: 1 });
    expect(texts[0].startsWith("はじめに神は天と地とを創造された。地は形なく、むなしく、やみが淵のおもてにあり、神の霊が水のおもてをおおっていた。")).toBe(true);
    expect(passages.at(-1)).toMatchObject({ chapter: "ヨハネの黙示録 22:", to: 21 });
    expect(texts.at(-1)!.endsWith("主イエスの恵みが、一同の者と共にあるように。")).toBe(true);
    expect(work.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(work.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps famous verses word for word", () => {
    expect(verse("創世記 1:", 3).text).toContain("神は「光あれ」と言われた。すると光があった。");
    expect(verse("ヨハネによる福音書 3:", 16).text).toContain("神はそのひとり子を賜わったほどに、この世を愛して下さった。それは御子を信じる者がひとりも滅びないで、永遠の命を得るためである。");
    expect(verse("詩篇 23:", 1).text).toContain("主はわたしの牧者であって、わたしには乏しいことがない。");
    expect(verse("ヨハネによる福音書 1:", 1).text).toContain("初めに言があった。言は神と共にあった。言は神であった。");
  });

  it("keeps the 1955 words in every verse the society has corrected since", async () => {
    const { WORDS_1955 } = await loadModule();
    expect(WORDS_1955).toHaveLength(132);
    for (const { ref, words } of WORDS_1955) {
      const [, chapter, n] = /^(\S+ \d+:)(\d+)$/.exec(ref)!;
      expect(verse(chapter, Number(n)).text, ref).toContain(words);
    }
    expect(count(/らい病/g)).toBe(67);
    expect(count(/重い皮膚病|悪性のかび/g)).toBe(0);
  });

  it("puts back the import's wording where a later Wikisource edit is not the 1955 text", () => {
    expect(verse("詩篇 17:", 8).text).toContain("ひとみのようにわたしを守り");
    expect(verse("詩篇 43:", 2).text).toContain("敵のしえたげによって");
    expect(verse("詩篇 47:", 9).text).toContain("アブラハムの神の民となる。地のもろもろの盾は神のものである。");
    expect(verse("詩篇 63:", 5).to).toBeGreaterThanOrEqual(6);
    expect(passages.some((p) => p.chapter === "詩篇 63:" && p.from === 6)).toBe(false);
    expect(verse("詩篇 78:", 63).text).toContain("火は彼らの若者たちを焼きつくし");
    expect(verse("詩篇 89:", 45).text).toContain("あなたは彼の若き日をちぢめ");
    expect(verse("詩篇 92:", 14).text).toContain("彼らは年老いてなお実を結び");
    expect(verse("詩篇 104:", 21).text).toContain("若きししはほえてえさを求め");
    expect(verse("箴言 2:", 9).text).toContain("そのとき、あなたは、ついに正義と公正、公平とすべての良い道を悟る。");
    expect(verse("箴言 31:", 4).text).toContain("王のすることではない、王のすることではない、濃い酒を求めるのは");
    expect(verse("ヨシュア記 3:", 10).text).toContain("「生ける神があなたがたのうちに");
    expect(verse("イザヤ書 14:", 2).text).toContain("自分たちをしえたげた者を治める");
    expect(verse("エゼキエル書 1:", 2).text).toContain("エホヤキン王の捕え移された第五年");
    expect(verse("エゼキエル書 29:", 2).text).toContain("エジプトの王パロに向け");
    expect(all).not.toMatch(/目に入れても痛くない|老いた年寄りしし|ファラオ|生ける神ら|満ち足りるのです/);
  });

  it("leaves out the transcription's notes and headings, and sets its dashes and lost marks right", () => {
    expect(verse("出エジプト記 22:", 3).text).toContain("その人に血を流した罪がある。彼は必ず償わなければならない。");
    expect(verse("列王紀下 6:", 30).text).toContain("衣を裂き、―王は城壁の上をとおっていたが、民が見ると、その身に荒布を着けていた―");
    expect(verse("歴代志上 17:", 14).text).toContain("彼の位はとこしえに堅く立つであろう」』」。");
    expect(verse("詩篇 119:", 8).text).toContain("わたしを全くお捨てにならないでください。若い人は");
    expect(all).not.toMatch(/ベス若い|\(上\)|\(下 |22\|1/);
    // The passages that fail any check, in one assertion, as the corpus tests make it: one for each passage takes seconds.
    const failing = texts.filter(
      (text) =>
        /[{}<>|=*#'"_&[\]A-Za-z0-9]/.test(text) || // wiki markup, ASCII
        /[\u0000-\u001F]/.test(text) ||
        text !== text.normalize("NFC"),
    );
    expect(failing).toEqual([]);
  });

  it("opens each bracketed passage on its own verse, and closes and reopens what runs past a passage", () => {
    expect(verse("マルコによる福音書 16:", 9).text).toMatch(/(?:^|。)〔週の初めの日の朝早く/);
    expect(verse("マルコによる福音書 16:", 8).text).toMatch(/恐ろしかったからである。$|恐ろしかったからである。〔/);
    expect(verse("マルコによる福音書 16:", 20).text.endsWith("その確かなことをお示しになった。〕")).toBe(true);
    expect(verse("ヨハネによる福音書 7:", 53).text).toContain("〔そして、人々はおのおの家に帰って行った。");
    expect(verse("使徒行伝 1:", 18).text).toContain("（彼は不義の報酬で");
    expect(verse("ハバクク書 3:", 3).text).toContain("そのさんびは地に満ちた。〔セラ");
    expect(all).not.toMatch(/〔セラ[^\s\u3000\n]/);
    // Quotations, brackets and asides are paired in every passage. The passages where one is not, in one assertion,
    // as the corpus tests make it: one for each passage takes seconds.
    const marks = (text: string, mark: string) => (text.match(new RegExp(mark, "g")) ?? []).length;
    const unpaired = texts.filter(
      (text) =>
        [["「", "」"], ["『", "』"], ["（", "）"]].some(([open, close]) => marks(text, open) !== marks(text, close)) ||
        marks(text.replace(/〔セラ/g, ""), "〔") !== marks(text, "〕"),
    );
    expect(unpaired).toEqual([]);
  });

  it("ends passages where a sentence ends, except inside lists longer than a card", () => {
    const cut = texts.filter((text) => !SENTENCE_END.test(text));
    // 22 of 20,574 as cut (0.11%): genealogies, the camps of 民数記 33, the lists of エズラ記 2, ハバクク書's 〔セラ.
    expect(cut.length).toBeLessThan(40);
  });
});

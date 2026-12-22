// 高野聖, 泉鏡花 (scripts/works/ja/koya-hijiri.mjs): checks the built book file directly (public/books/koya-hijiri.json),
// so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=koya-hijiri --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with nothing between them
// (or the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/koya-hijiri.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  parse: (text: string) => { label: string; paragraphs: string[] }[];
};
type Aozora = { aozoraText: (bytes: Buffer, sha256: string, label?: string) => string };

/** The ZIP the module pins, as the build caches it (the coverage check is skipped without it, e.g. on a fresh clone). */
const ZIP = new URL("../../../.cache/web/aozora/521_ruby_20582.zip", import.meta.url);
const SHA256 = "daf4c4984734e87a8375ef9aa47a2d044a86b6b6b828fb36ced0ad5c411a2486";
/** Passages as cut, before any review. */
const AS_CUT = 351;
/**
 * The story's first passage and its last, as cut. The monk's tale opens with 「 and runs on over paragraphs and
 * chapters; groupProse closes it at the end of a passage cut inside it, as it does the first.
 */
const FIRST =
  "「参謀本部編纂の地図をまた繰開いて見るでもなかろう、と思ったけれども、余りの道じゃから、手を触るさえ暑くるしい、旅の法衣の袖をかかげて、表紙を附けた折本になってるのを引張り出した。」";
const LAST =
  "高野聖はこのことについて、あえて別に註して教を与えはしなかったが、翌朝袂を分って、雪中山越にかかるのを、名残惜しく見送ると、ちらちらと雪の降るなかを次第に高く坂道を上る聖の姿、あたかも雲に駕して行くように見えたのである。";
/** The dharani the monk recites, as the print sets it. */
const DHARANI = "若不順我呪\u3000悩乱説法者\n頭破作七分\u3000如阿梨樹枝\n如殺父母罪\u3000亦如厭油殃\n斗秤欺誑人\u3000調達破僧罪\n犯此法師者\u3000当獲如是殃";
/** The text with its whitespace, quotation marks and brackets gone (a cut may add marks; line marks and breaks are layout). */
const bare = (text: string) => text.replace(/[\s\u2063\u2064\uE000-\uE002「」『』（）]/g, "");
const count = (text: string, mark: string) => text.split(mark).length - 1;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("高野聖 (koya-hijiri)", () => {
  it("is one book, 高野聖", () => {
    expect(book.id).toBe("koya-hijiri");
    expect(book.books).toEqual(["高野聖"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Japanese metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/ja/koya-hijiri.mjs")).default;
    expect(work).toMatchObject({
      id: "koya-hijiri",
      title: "高野聖",
      englishTitle: "The Holy Man of Mount Koya",
      language: "ja",
      author: "泉鏡花",
      category: "novels",
      yearLabel: "1900",
      description:
        "敦賀の旅籠で旅僧が語り出す飛騨越えの山道から、蛭の森を抜けた孤家で出会った妖しい婦人との一夜まで、高野の聖の若き日の怪異譚。",
      credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000050/card521.html" },
    });
    expect(work.books.map((b) => b.title)).toEqual(["高野聖"]);
    for (const field of [work.title, work.author, work.description, ...book.books, ...book.sections.map(([, label]) => label)]) {
      expect(field, String(field)).not.toMatch(/[A-Za-z]/);
    }
  });

  it("has the 26 chapters, numbered in Arabic digits, in order", () => {
    expect(book.sections).toEqual(Array.from({ length: 26 }, (_, i) => [0, String(i + 1)]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens with the monk's map of the Hida road and closes as he climbs into the snow, without the closing date", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(all).not.toContain("明治三十三年");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps the idiot's song and the dharani on their own lines", () => {
    // A passage opens on the song, or a line of one does (a review may join the passage before it).
    expect(passageWith("木曽の御嶽山は夏でも寒い、\n袷遣りたや足袋添えて。\n（よく知っておりましょう、）と婦人は聞き澄して莞爾する。")).toMatch(/(?:^|\n)木曽の御嶽山/);
    expect(passageWith(DHARANI)).toMatch(new RegExp(`私は陀羅尼を呪した。\\n${DHARANI}$`));
  });

  it("keeps a bracketed speech with the quotative that says it", () => {
    // 鏡花 sets the speech the monk reports in （…）, and what says it on the next line of the print.
    passageWith("（ご馳走は人参と干瓢ばかりじゃ。）とからからと笑った、");
    passageWith("（何でございますか、私は胸に支えましたようで、ちっとも欲しくございませんから、また後ほどに頂きましょう、）と婦人自分は箸も取らずに二ツの膳を片づけてな。」");
  });

  it("keeps a bracketed speech whole where the sentence holding it fits on a card", () => {
    passageWith(
      "（いえ、それには及びませぬ、雑巾をお貸し下さいまし。ああ、それからもしそのお雑巾次手にずッぷりお絞んなすって下さると助ります、途中で大変な目に逢いましたので体を打棄りたいほど気味が悪うございますので、一ツ背中を拭こうと存じますが、恐入りますな。）",
    );
    // The monk's plea to the snake runs over two lines of the print.
    passageWith("（誠に済みませぬがお通しなすって下さりまし、なるたけお午睡の邪魔になりませぬようにそっと通行いたしまする。ご覧の通り杖も棄てました。）と我折れしみじみと頼んで");
    passageWith("（何、遠慮をしねえで浴びるほどやんなせえ、生命が危くなりゃ、薬を遣らあ、そのために私がついてるんだぜ、なあ姉さん。おい、それだっても無銭じゃあいけねえよ、");
  });

  it("keeps no notation of 青空文庫 and no placeholder, in NFC", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("ja"));
      expect(text, text).not.toMatch(/[《》｜［］※〓\uE000-\uF8FF\u2063\u2064\u0000-\u0009\u000B-\u001F]/);
      expect(text, text).not.toMatch(/^[\u3000 ]|[\u3000 ]$|[^\S\n]\n|\n[^\S\n]/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(5);
      expect(text.length).toBeLessThanOrEqual(325);
    }
    // The 外字, by their code points and JIS X 0213 positions (𢪸 is outside the BMP).
    for (const char of ["眗", "挘", "蘸", "潵", "𢪸"]) expect(all, char).toContain(char);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but the dharani's, with its quotation marks and brackets paired", () => {
    // The dharani has no stop: its passage ends on its last line.
    expect(texts.filter((text) => !endsComplete(text.trim(), "ja"))).toEqual([passageWith(DHARANI)]);
    // The monk's tale opens each chapter with 「 and closes it chapters later; groupProse closes and reopens it
    // where a passage cuts it, and a speech in （…） too long to keep whole (the woman's talk of the spring, the old
    // man's speeches on what she is) is closed and reopened the same way.
    for (const text of texts) {
      expect(count(text, "「"), text).toBe(count(text, "」"));
      expect(count(text, "（"), text).toBe(count(text, "）"));
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every sentence of the story, in order", async () => {
    const { aozoraText } = await load<Aozora>("../../../scripts/works/ja/_aozora.mjs");
    const { parse } = await load<Module>("../../../scripts/works/ja/koya-hijiri.mjs");
    const source = parse(aozoraText(readFileSync(ZIP), SHA256)).flatMap((section) => section.paragraphs.filter((p) => !p.startsWith("\u001E")));
    expect(bare(all)).toBe(bare(source.join("")));
  });
});

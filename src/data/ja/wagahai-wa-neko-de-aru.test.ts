// 吾輩は猫である (I Am a Cat), 夏目漱石: checks the built book file directly (public/books/wagahai-wa-neko-de-aru.json),
// so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=wagahai-wa-neko-de-aru --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/wagahai-wa-neko-de-aru.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/ja/wagahai-wa-neko-de-aru.mjs", import.meta.url), "utf8");
const meta = (key: string) => source.match(new RegExp(`^  ${key}: "([^"]*)",$`, "m"))?.[1];
const texts = book.passages.map(([, , text]) => text);
// The reviews may merge neighbouring passages of a chapter up to 325 characters, joined with nothing (Japanese runs
// sentences together), or with the line break a block's edge had where a cut took it out; the checks hold before and
// after them. `flat` reads the text with no line breaks at all.
const flat = texts.join("").replaceAll("\n", "");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST = "吾輩は猫である。名前はまだ無い。どこで生れたかとんと見当がつかぬ。何でも薄暗いじめじめした所でニャーニャー泣いていた事だけは記憶している。";
const LAST = "死んでこの太平を得る。太平は死ななければ得られぬ。南無阿弥陀仏南無阿弥陀仏。ありがたいありがたい。";

/** The two printed circulars of chapter 9, 候文 with no 。, whole. */
const CIRCULARS = [
  "拝啓愈御多祥奉賀候回顧すれば日露の戦役は連戦連勝の勢に乗じて平和克復を告げ吾忠勇義烈なる将士は今や過半万歳声裡に凱歌を奏し国民の歓喜何ものか之に若かん曩に宣戦の大詔煥発せらるるや義勇公に奉じたる将士は久しく万里の異境に在りて克く寒暑の苦難を忍び一意戦闘に従事し命を国家に捧げたるの至誠は永く銘して忘るべからざる所なり而して軍隊の凱旋は本月を以て殆んど終了を告げんとす依って本会は来る二十五日を期し本区内一千有余の出征将校下士卒に対し本区民一般を代表し以て一大凱旋祝賀会を開催し兼て軍人遺族を慰藉せんが為め熱誠之を迎え聊感謝の微衷を表し度就ては各位の御協賛を仰ぎ此盛典を挙行するの幸を得ば本会の面目不過之と存候間何卒御賛成奮って義捐あらんことを只管希望の至に堪えず候敬具",
  "時下秋冷の候に候処貴家益々御隆盛の段奉賀上候陳れば本校儀も御承知の通り一昨々年以来二三野心家の為めに妨げられ一時其極に達し候得共是れ皆不肖針作が足らざる所に起因すと存じ深く自ら警むる所あり臥薪甞胆其の苦辛の結果漸く茲に独力以て我が理想に適するだけの校舎新築費を得るの途を講じ候其は別義にも御座なく別冊裁縫秘術綱要と命名せる書冊出版の義に御座候本書は不肖針作が多年苦心研究せる工芸上の原理原則に法とり真に肉を裂き血を絞るの思を為して著述せるものに御座候因って本書を普く一般の家庭へ製本実費に些少の利潤を附して御購求を願い一面斯道発達の一助となすと同時に又一面には僅少の利潤を蓄積して校舎建築費に当つる心算に御座候依っては近頃何共恐縮の至りに存じ候えども本校建築費中へ御寄附被成下と御思召し茲に呈供仕候秘術綱要一部を御購求の上御侍女の方へなりとも御分与被成下候て御賛同の意を御表章被成下度伏して懇願仕候匇々敬具",
];
/**
 * Where a passage may end without ending a sentence: a run-on sentence too long to take the speech after it
 * (chapter 4), and the circulars, cut at their clauses. A merge only takes such an ending away.
 */
const CUT_ENDINGS = ["ほっと一息つきながら", "忘るべからざる所なり", "著述せるものに御座候"];

describe("吾輩は猫である (wagahai-wa-neko-de-aru)", () => {
  it("is one book, 吾輩は猫である", () => {
    expect(book.id).toBe("wagahai-wa-neko-de-aru");
    expect(book.books).toEqual(["吾輩は猫である"]);
    // 2,799 as cut; the reviews may join up to 60% of them.
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(2799 * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(2799);
  });

  it("has Japanese metadata, with the English title kept only for search", () => {
    expect(meta("title")).toBe("吾輩は猫である");
    expect(meta("englishTitle")).toBe("I Am a Cat");
    expect(meta("author")).toBe("夏目漱石");
    expect(meta("yearLabel")).toBe("1905–1906");
    expect(meta("category")).toBe("novels");
    expect(meta("language")).toBe("ja");
    expect(meta("description")).toBe("名前のない猫が苦沙弥先生の家に住みついた日から、ビールに酔って水甕に落ちるまで、猫の目で明治の人間たちを眺めた長編。");
    expect(source).toMatch(/^  credit: \{ text: "青空文庫", url: "https:\/\/www\.aozora\.gr\.jp\/cards\/000148\/card789\.html" \},$/m);
    for (const text of [meta("title"), meta("author"), meta("yearLabel"), meta("description"), ...book.books]) expect(text, text).not.toMatch(/[A-Za-z]/);
  });

  it("has the eleven chapters in order, cited by their numbers", () => {
    expect(book.sections).toEqual(Array.from({ length: 11 }, (_, i) => [0, String(i + 1)]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(10);
  });

  it("opens with the nameless cat and closes as it drowns in the water jar", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("sets the poems, the song and the senders on lines of their own, apart from the narration that runs into them", () => {
    passageWith("拝見と云って見ると第一頁に\n世の人に似ずあえかに見え給う\n富子嬢に捧ぐ\nと二行にかいてある。");
    // The poem starts a passage, or a line where the review joined it to the narration before it.
    expect(passageWith("倦んじて薫ずる香裏に君の\n霊か相思の煙のたなびき\nおお我、ああ我、辛きこの世に\nあまく得てしか熱き口づけ\n「これは少々僕には解しかねる」と主人は嘆息しながら迷亭に渡す。")).toMatch(
      /(?:^|巻頭第一章を読み出す。\n)倦んじて/,
    );
    passageWith("君を待つ間の姫小松……………\n障子の内で御師匠さんが二絃琴を弾き出す。");
    passageWith("伏して懇願仕候匇々敬具\n大日本女子裁縫最高等大学院\n校長\u3000\u3000縫田針作\u3000九拝\nとある。");
    passageWith("朝鮮に人参多し先生何が故に服せざる。\n在巣鴨\u3000\u3000天道公平\u3000再拝\n針作君は九拝であったが、");
    // 迷亭's New Year letter, quoted piece by piece between the 主人's asides.
    passageWith("うるさいなと、主人は読みとばす。\n「右の如く謡曲会、俳句会、短歌会、新体詩会等、");
    // A line break only ever stands at a block's edge or between its lines, never inside a line of text.
    for (const text of texts) expect(text, text).not.toMatch(/^\n|\n$|\n\n|[\u3000 ]\n|\n[\u3000 ]/);
  });

  it("keeps the two circulars whole, cut only at their clauses, and the reply between two long speeches", () => {
    for (const circular of CIRCULARS) expect(flat).toContain(circular);
    expect(flat).toContain("第一信は活版ずりで何だかいかめしい文字が並べてある。読んで見ると拝啓愈御多祥奉賀候");
    expect(flat).toContain("候敬具とあって差し出し人は華族様である。");
    expect(flat).toContain("二人ばかり気狂にされているからな」「誰が」「誰がって。一人は理野陶然さ。");
    // The reply stays with the speech it answers.
    passageWith("二人ばかり気狂にされているからな」「誰が」");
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
    // The 外字 resolved through JIS X 0213, and 寒月's formula with its subscripts as plain digits.
    for (const kept of ["譃", "饀", "蹰", "燄", "炷", "ㇶ", "鄢", "匇々敬具"]) expect(flat, kept).toContain(kept);
    expect(flat).toContain("T1cosα1=T2cosα2…… (1)");
  });

  it("ends every passage on a sentence, as Japanese ends one, but where a cut could not, with its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "ja"));
    expect(cut.length).toBeLessThanOrEqual(CUT_ENDINGS.length);
    for (const text of cut) expect(CUT_ENDINGS.some((ending) => text.endsWith(ending)), text.slice(-30)).toBe(true);
    for (const text of texts) {
      expect(count(text, /「/g), text).toBe(count(text, /」/g));
      expect(count(text, /『/g), text).toBe(count(text, /』/g));
    }
  });
});

// 斜陽 (The Setting Sun), 太宰治 (Dazai Osamu, 1909–1948), first printed in 新潮, July–October 1947.
//
// Source: 青空文庫 card 1565 (https://www.aozora.gr.jp/cards/000035/card1565.html), 新字新仮名, the ZIP
// 1565_ruby_8220.zip, pinned by its SHA-256 and read with scripts/works/ja/_aozora.mjs. 底本: 斜陽 (新潮文庫, 1950;
// the 1994 printing); 青空文庫 leaves out the 底本's notes by 渡部芳紀.
//
// Rights: 太宰治 died in 1948, so the text is in the public domain in Japan (since 1999), and so in Korea (Copyright
// Act Art. 3(4)). Published in 1947, its US copyright was restored in 1996 and runs to the end of 2042; it is
// served under the exception the README records, and taken down if a rights holder objects.
//
// Cleaning: parseAozora's, which keeps each ruby base and drops its reading, drops the 傍点 and layout notes, and
// leaves out the header and the colophon; its one 外字 resolves through JIS X 0213 (嫜). The date under Kazuko's
// last letter, "昭和二十二年二月七日。", is the letter's, set like its sign-off, and stays.
//
// Layout: the print sets some lines apart, which would run into the prose if parseAozora dropped their notes and the
// blank lines around them, as it does by default. So it keeps them (its `layout` and `blankLines: "keep"`), and
// markLayout in scripts/works/ja/_lines.mjs marks: the title on the cover of Naoji's notebook
// (夕顔日誌), the addresses and sign-offs of Kazuko's letters ("上原二郎様（…）", "Ｍ・Ｃ様", "Ｍ・Ｃ　マイ、コメデアン。")
// and the date of the last, as lines of their own; each line of the indented blocks (the newspaper poem "昨年は、
// 何も無かった。" twice, Naoji's verse in the notebook, the postscript of Kazuko's first letter), as a line of its own;
// and a blank line between two paragraphs of prose, or two blank lines anywhere, as a scene break (the print's
// 一行アキ, which also parts the letters of chapter 4). Inside the notebook (from "焼け死ぬる思い。" to "姉さん！」"),
// a blank line parts its jottings and shows as an empty line inside a passage rather than ending one, since many are
// a line or two; so does the blank line after "直治の遺書。", which titles the testament that follows it. Then, for
// grouping (prepare), a block short enough for a card is kept whole and a set-off line never ends a passage on its
// own: their sentence marks are hidden from the splitter until the passages are rendered. Each stays with the
// lead-in it completes and the quotative that completes it ("…その表紙には、\n夕顔日誌\nと書きしるされ、…", "…あの
// 詩のように、\n昨年は、何も無かった。\n…\nとでも言いたいくらいで、"), and a letter's sign-off with the sentence
// before it ("…いらっしゃいません？\nＭ・Ｃ様"). The begging letter Naoji copies into the notebook, a quotation over
// thirteen short paragraphs that the print opens and closes once ("「御返事を。" … "姉さん！」"), is grouped as one
// paragraph, so it stays whole. After grouping, the marks become line breaks, and a passage that starts or ends at
// one carries it as its joinBefore (renderUnits).
//
// Sections: the eight chapters, by their numbers (the 中見出し 一 … 八, in Arabic digits).
//
// Passages: groupProse within each scene. groupProse leaves out a sentence longer than a card (325 characters),
// and five of Dazai's are longer, so each is cut first (one of them twice) at a comma where one of its clauses ends
// (CUTS: the words the next piece opens with). Three sentences that run on through a line of speech into its
// quotative ("…見ていらして、\n「かず子は、まだ、駄目なのね。…」\nとおっしゃった。") are longer than a card too, and
// are cut before the speech, which keeps its quotative. A passage may therefore end on a clause's comma, or on a
// sign-off. PASSAGE_END is the rule, for the corpus tests' OWN_ENDINGS and `node scripts/check-book.mjs shayo
// --lang=ja --ends=…`. Where a passage ends inside a quotation (the long speeches, and the Gospel Kazuko quotes),
// groupProse closes it there and reopens it in the next; the units record the marks it added as `closes` and
// `opens` (addedMarks).

import { detectQuoteStyle, endsSentence } from "../../lib/chunker.mjs";
import { sentenceEndFor } from "../../lib/corpus-rules.mjs";
import { loadAozora, parseAozora, splitScenes } from "./_aozora.mjs";
import { NL, OPENS_QUOTATIVE, addedMarks, cutBefore, hide, itemParagraphs, layoutItems, markLayout, renderLayout } from "./_lines.mjs";

const ZIP = "https://www.aozora.gr.jp/cards/000035/files/1565_ruby_8220.zip";
const SHA256 = "712a759c175c7341bb2916f747f95d0d900923b353d511001ad677b7411eabc8";

/** How many chapters, indented blocks and set-off lines there are (see the header). */
const CHAPTERS = 8;
const BLOCKS = 4;
const SET_OFF_LINES = 5;
/** The first and last lines of the jottings in Naoji's notebook. */
const NOTEBOOK = ["焼け死ぬる思い。", "姉さん！」"];
/** Lines that title what follows them across a blank line, which shows as an empty line rather than a scene break. */
const TITLES = ["直治の遺書。"];
/**
 * Speech the print sets without 「」 on a line of its own, with the quotative that finishes its sentence on the next
 * ("…さっさと、向うへ行ってお呉れ。" / "と心の中で念じて、…"): its 。 is hidden from the splitter, so that the two stay
 * together, as a line of speech in 「」 does with its quotative.
 */
const UNQUOTED_SPEECH = ["さっさと、向うへ行ってお呉れ。"];
/** The first and last paragraphs of the letter in 「」 the notebook copies out. */
const QUOTED_LETTER = ["「御返事を。", "姉さん！」"];

/**
 * Where the sentences longer than a card are cut: the words each later piece opens with. Each follows the comma
 * that ends one of the sentence's clauses. One of the sentences runs on across the title of Naoji's notebook ("…その
 * ノートブックの表紙には、\n夕顔日誌\nと書きしるされ、…"), and is cut before the clause that leads into it, so the
 * title stays with what frames it.
 */
export const CUTS = [
  "私は、何気なく足もとの木の箱から",
  "僕はこんどの中毒を、ママにだけは",
  "私はその指図どおりに、",
  "それでも私は、恋も愛もわからず",
  "直治の話を聞いていると、",
  "奥さんの端正なプロフィルが",
];

/**
 * Where a passage of 斜陽 may end: where the corpus rule has it (a sentence mark or a closing 」 or 』, and any
 * closing marks after it: sentenceEndFor in scripts/lib/corpus-rules.mjs), on the comma before one of CUTS, or on
 * the sign-off of one of Kazuko's letters ("Ｍ・Ｃ様", and "…マイ、チャイルド）", which closes the third).
 */
export const PASSAGE_END = new RegExp(`(?:${sentenceEndFor("ja").source}|、|Ｍ・Ｃ様|マイ、チャイルド）)$`, "u");

/**
 * Whether the blank lines after `last` (a line, as it reads) part the next line from it rather than break the scene,
 * for markLayout, which calls it for every line in reading order: inside the notebook, where they part its jottings,
 * and after a title. A new one for each reading of the text, since it follows where the notebook opens and closes.
 */
function partedAfter() {
  let inNotebook = false;
  return (last) => {
    if (last.startsWith(NOTEBOOK[0])) inNotebook = true;
    if (last === NOTEBOOK[1]) inNotebook = false;
    return inNotebook || TITLES.includes(last);
  };
}

const ends = (text) => endsSentence(text, "ja");

/**
 * One chapter's paragraphs as markLayout marks them, made ready for grouping:
 * - the quoted letter in the notebook is one paragraph;
 * - the lines of an indented block are one paragraph, each line after a line break (two before a stanza), with
 *   the sentence marks inside it hidden when the block fits on a card, so that it is never cut;
 * - a set-off line is a paragraph after a line break, its marks hidden, so that it never ends a passage;
 * - a block or a set-off line joins the paragraph before it when that one has not ended its sentence (a lead-in:
 *   "…その表紙には、" 夕顔日誌), and the paragraph after it joins it when the block or line has not ended its
 *   sentence, or when the paragraph opens with a quotative that finishes it ("…何も無かった。" "とでも言いたいくらいで、
 *   …"), whose mark before the quotative is then hidden too;
 * - a run of set-off lines (and blocks) that closes a scene after a sentence of prose is a letter's sign-off: it
 *   joins that sentence, whose mark is hidden, so the two stay together ("…いらっしゃいません？\nＭ・Ｃ様");
 * - a scene break is BREAK.
 */
function prepare(paragraphs) {
  const joinedLetter = [...paragraphs];
  const first = joinedLetter.findIndex((p) => p.startsWith(QUOTED_LETTER[0]));
  if (first >= 0) {
    const close = joinedLetter.indexOf(QUOTED_LETTER[1], first);
    if (close < 0) throw new Error("shayo: the quoted letter in the notebook does not close");
    joinedLetter.splice(first, close - first + 1, joinedLetter.slice(first, close + 1).join(""));
  }
  const items = layoutItems(joinedLetter);
  /** join[i]: item i joins the paragraph before it. */
  const join = items.map(() => false);
  items.forEach((item, i) => {
    // A line of speech and the paragraph whose quotative finishes its sentence ("「…」" / "とおっしゃった。") are one
    // paragraph, so that the sentence is never cut between them (where it is longer than a card, it is cut before the
    // speech instead, after the comma of the clause that leads into it).
    const speech = items[i - 1]?.kind === "prose" && (/[」』！？]$/.test(items[i - 1].text) || UNQUOTED_SPEECH.some((end) => items[i - 1].text.endsWith(end)));
    if (item.kind === "prose" && OPENS_QUOTATIVE.test(item.text) && speech) {
      items[i - 1].text = /。$/.test(items[i - 1].text) ? hide(items[i - 1].text, "last") : items[i - 1].text;
      join[i] = true;
    }
    if (item.kind !== "block" && item.kind !== "setOff") return;
    const [before, after] = [items[i - 1], items[i + 1]];
    if (before && before.kind !== "gap" && !ends(before.text)) join[i] = true;
    if (after && after.kind !== "gap" && OPENS_QUOTATIVE.test(after.text)) item.text = hide(item.text, "last");
    if (after && after.kind !== "gap" && !ends(item.text)) join[i + 1] = true;
    const gapAt = items.findIndex((x, j) => j > i && x.kind === "gap");
    const closesScene = items.slice(i + 1, gapAt < 0 ? items.length : gapAt).every((x) => x.kind === "setOff" || x.kind === "block");
    if (item.kind === "setOff" && before?.kind === "prose" && ends(before.text) && closesScene) {
      before.text = hide(before.text, "last");
      join[i] = true;
    }
  });
  return itemParagraphs(items, join);
}

/** The chapters as { label, scenes }, each scene a list of paragraphs ready for grouping. */
export function chapters(text) {
  const parsed = parseAozora(text, { layout: true, blankLines: "keep" });
  if (parsed.header.join("/") !== "斜陽/太宰治") throw new Error(`shayo: unexpected header ${parsed.header.join("/")}`);
  const marked = markLayout(parsed.sections, { parted: partedAfter() });
  if (marked.blocks !== BLOCKS || marked.setOff !== SET_OFF_LINES) {
    throw new Error(`shayo: ${marked.blocks} indented blocks and ${marked.setOff} set-off lines, expected ${BLOCKS} and ${SET_OFF_LINES}`);
  }
  const labels = marked.sections.map((section) => section.label);
  if (labels.join("/") !== Array.from({ length: CHAPTERS }, (_, i) => String(i + 1)).join("/")) throw new Error(`shayo: chapters ${labels.join(", ")}`);
  return marked.sections.map((section) => ({ label: section.label, scenes: splitScenes(prepare(section.paragraphs)) }));
}

export default {
  id: "shayo",
  title: "斜陽",
  englishTitle: "The Setting Sun",
  language: "ja",
  author: "太宰治",
  category: "novels",
  yearLabel: "1947",
  description: "食堂でスウプを一さじ吸って「あ」と幽かな叫び声を挙げるお母さまから、上原に宛てたかず子の最後の手紙まで、没落してゆく貴族の母と姉弟を描く全八章。",
  credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000035/card1565.html" },
  books: [
    {
      title: "斜陽",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, { groupProse, renderUnits }) => {
        const all = chapters(text);
        const quoteStyle = detectQuoteStyle(all.flatMap((chapter) => chapter.scenes.flat()).join(""));
        const seen = new Map();
        const dropped = [];
        const units = all.flatMap(({ label, scenes }) => {
          let before = null; // the last passage of the scene before, as grouped
          return scenes.flatMap((scene) => {
            const pieces = cutBefore(scene, CUTS, seen);
            const passages = groupProse(pieces, { quoteStyle, onDrop: (t) => dropped.push(t) });
            if (dropped.length) return [];
            const marks = addedMarks(passages, pieces, "shayo");
            // Across a scene break, a passage follows the one before as their paragraphs would: with a line break
            // where either sets a line apart, else with nothing (the joiner).
            const seam = before && (new RegExp(`${NL}$`).test(before) || passages[0].startsWith(NL)) ? "\n" : undefined;
            before = passages.at(-1);
            return renderUnits(passages, renderLayout).map((unit, i) => ({ section: label, ...unit, ...marks[i], ...(i === 0 && seam ? { joinBefore: seam } : {}) }));
          });
        });
        const missed = CUTS.filter((opening) => seen.get(opening) !== 1);
        if (missed.length) throw new Error(`shayo: ${missed.length} cut(s) not found once, e.g. "${missed[0]}"`);
        // Every sentence now fits on a card, and every fragment finds a neighbour: nothing may be left out.
        if (dropped.length) throw new Error(`shayo: groupProse left out ${dropped.length} passage(s), e.g. "${dropped[0].slice(0, 40)}"`);
        return units;
      },
    },
  ],
};

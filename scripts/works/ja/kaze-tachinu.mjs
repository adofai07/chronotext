// 風立ちぬ (The Wind Has Risen), 堀辰雄 (Hori Tatsuo, 1904–1953), its chapters printed 1936–1938 (序曲 and 風立ちぬ in
// 改造, December 1936; 冬 in 文藝春秋, January 1937; 春 in 新女苑, April 1937; 死のかげの谷 in 新潮, March 1938) and
// collected by 野田書房 in April 1938.
//
// Source: 青空文庫 card 4803 (https://www.aozora.gr.jp/cards/001030/card4803.html), 新字新仮名, the ZIP
// 4803_ruby_14149.zip, pinned by its SHA-256 and read with scripts/works/ja/_aozora.mjs. 底本: 昭和文学全集 6 (小学館,
// 1988), from 堀辰雄全集 1 (筑摩書房, 1977), which follows the 野田書房 edition.
//
// Rights: 堀辰雄 died in 1953, so the text is in the public domain in Japan (since 2004), and so in Korea (Copyright
// Act Art. 3(4)). Published in 1936–1938, its US copyright was restored in 1996 and runs to the end of 2033; it is
// served under the exception the README records, and taken down if a rights holder objects.
//
// Cleaning: parseAozora's, which keeps each ruby base and drops its reading, drops the 傍点 and layout notes, and
// leaves out the header and the colophon; its eighteen 外字 all resolve through JIS X 0213 (⁂ among them). The
// epigraph above 序曲, Valéry's "Le vent se lève, il faut tenter de vivre." and his name, is left out: it stands
// before the first chapter in French, belongs to no chapter it could be cited by, and as a card would end on the
// poet's name; its Japanese, "風立ちぬ、いざ生きめやも。", is in the text, twice.
//
// Layout: the print sets some lines apart, which would run into the prose if parseAozora dropped their notes and the
// blank lines around them, as it does by default. So it keeps them (its `layout` and `blankLines: "keep"`), and
// markLayout in scripts/works/ja/_lines.mjs marks: each date that heads an entry of the diaries of
// 冬 and 死のかげの谷 (flush right, "十月二十三日"), the line of verse 序曲 and 春 quote ("風立ちぬ、いざ生きめやも。",
// indented) and the bare "夜" that opens the evening's part of one entry (LABELS), as lines of their own; each line of
// the two passages of Rilke's Requiem in 死のかげの谷 (indented blocks), as a line of its own; and a blank line between
// two paragraphs of prose, or two blank lines anywhere, as a scene break (the print's 一行アキ, which also divides the
// diaries into their entries). Then, for grouping (prepare), a block short enough for a card is kept whole and a
// set-off line never ends a passage on its own: their sentence marks are hidden from the splitter until the passages
// are rendered. Each stays with the lead-in it completes and the quotative that completes it ("…口ずさむことを好ん
// でいた、\n風立ちぬ、いざ生きめやも。\nという詩句が、…"), and a date or a label with the entry it heads. After
// grouping, the marks become line breaks, and a passage that starts or ends at one carries it as its joinBefore
// (renderUnits).
//
// Sections: the five chapters, by their headings: 序曲, 春, 風立ちぬ, 冬, 死のかげの谷.
//
// Passages: groupProse within each scene (between ⁂ lines and the scene breaks above), so none runs across one.
// A scene that opens on a sentence shorter than groupProse's minKeep, followed by one too long to share a passage
// with it ("私はその森を出た。"), has no passage before it to join: it opens the scene's first passage instead
// (groupProse's `fragments: "next"`).
// Where a passage ends inside a quotation (Setsuko's and the narrator's long speeches), groupProse closes it there
// and reopens it in the next; the units record the marks it added as `closes` and `opens` (addedMarks).

import { detectQuoteStyle, endsSentence } from "../../lib/chunker.mjs";
import { loadAozora, parseAozora, splitScenes } from "./_aozora.mjs";
import { LAYOUT_MARKS, NL, OPENS_QUOTATIVE, addedMarks, hide, itemParagraphs, layoutItems, markLayout, renderLayout } from "./_lines.mjs";

const ZIP = "https://www.aozora.gr.jp/cards/001030/files/4803_ruby_14149.zip";
const SHA256 = "74971f6796bb69c088494eeb9d4d81a4e07177ae0acefddec11d9536448b0cbf";

/** The five chapters, by their headings. */
const CHAPTERS = ["序曲", "春", "風立ちぬ", "冬", "死のかげの谷"];
/** The epigraph above 序曲, left out. */
const EPIGRAPH = ["Le vent se lève, il faut tenter de vivre.", "PAUL VALÉRY"];
/** The scene-break mark the print sets between scenes of 春 and 風立ちぬ. */
const SCENE_MARK = "⁂";
/** Lines the print sets apart without a note: a bare label of the time of day within a diary entry. */
const LABELS = ["夜"];
/**
 * How many indented blocks (the passages of the Requiem) and set-off lines there are: the 23 dates, the quoted verse
 * twice, the label 夜, and the poet's name under the epigraph.
 */
const BLOCKS = 2;
const SET_OFF_LINES = 27;

const ends = (text) => endsSentence(text, "ja");

/**
 * One chapter's paragraphs as markLayout marks them, made ready for grouping:
 * - the lines of an indented block are one paragraph, each line after a line break, with the sentence marks inside
 *   it hidden when the block fits on a card, so that it is never cut;
 * - a set-off line is a paragraph after a line break, its marks hidden, so that it never ends a passage;
 * - a block or a set-off line joins the paragraph before it when that one has not ended its sentence (a lead-in:
 *   "…口ずさむことを好んでいた、"), and the paragraph after it joins it when the block or line has not ended its
 *   sentence ("十月二十三日"), or when the paragraph opens with a quotative that finishes it ("という詩句が、…"),
 *   whose mark before the quotative is then hidden too;
 * - the ⁂ lines and the scene breaks are BREAK.
 */
function prepare(paragraphs) {
  const items = layoutItems(paragraphs, { isGap: (p) => p === SCENE_MARK });
  /** join[i]: item i joins the paragraph before it. */
  const join = items.map(() => false);
  items.forEach((item, i) => {
    if (item.kind !== "block" && item.kind !== "setOff") return;
    const [before, after] = [items[i - 1], items[i + 1]];
    if (before && before.kind !== "gap" && !ends(before.text)) join[i] = true;
    if (after && after.kind !== "gap" && OPENS_QUOTATIVE.test(after.text)) item.text = hide(item.text, "last");
    if (after && after.kind !== "gap" && !ends(item.text)) join[i + 1] = true;
  });
  return itemParagraphs(items, join);
}

/** The chapters as { label, scenes }, each scene a list of paragraphs ready for grouping. */
export function chapters(text) {
  const parsed = parseAozora(text, { layout: true, blankLines: "keep" });
  if (parsed.header.join("/") !== "風立ちぬ/堀辰雄") throw new Error(`kaze-tachinu: unexpected header ${parsed.header.join("/")}`);
  const marked = markLayout(parsed.sections, { setOff: (paragraph) => LABELS.includes(paragraph) });
  if (marked.blocks !== BLOCKS || marked.setOff !== SET_OFF_LINES) {
    throw new Error(`kaze-tachinu: ${marked.blocks} indented blocks and ${marked.setOff} set-off lines, expected ${BLOCKS} and ${SET_OFF_LINES}`);
  }
  const [epigraph, ...rest] = marked.sections;
  if (epigraph.level !== 0 || epigraph.paragraphs.join("|").replace(LAYOUT_MARKS, "") !== EPIGRAPH.join("|")) throw new Error("kaze-tachinu: the epigraph is not as expected");
  if (rest.map((section) => section.label).join("/") !== CHAPTERS.join("/")) throw new Error(`kaze-tachinu: chapters ${rest.map((s) => s.label).join(", ")}`);
  return rest.map((section) => ({ label: section.label, scenes: splitScenes(prepare(section.paragraphs)) }));
}

export default {
  id: "kaze-tachinu",
  title: "風立ちぬ",
  englishTitle: "The Wind Has Risen",
  language: "ja",
  author: "堀辰雄",
  category: "novels",
  yearLabel: "1936–1938",
  description: "「序曲」の夏の草原から「死のかげの谷」の雪の山小屋まで、病む節子と過ごした高原のサナトリウムの日々と、その死後の冬。",
  credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/001030/card4803.html" },
  books: [
    {
      title: "風立ちぬ",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, { groupProse, renderUnits }) => {
        const all = chapters(text);
        const quoteStyle = detectQuoteStyle(all.flatMap((chapter) => chapter.scenes.flat()).join(""));
        // Every sentence fits on a card, and every fragment finds a neighbour: nothing may be left out.
        const onDrop = (text) => {
          throw new Error(`kaze-tachinu: groupProse left out "${text.slice(0, 40)}"`);
        };
        return all.flatMap(({ label, scenes }) => {
          let before = null; // the last passage of the scene before, as grouped
          return scenes.flatMap((scene) => {
            const passages = groupProse(scene, { quoteStyle, fragments: "next", onDrop });
            const marks = addedMarks(passages, scene, "kaze-tachinu");
            // Across a scene break, a passage follows the one before as their paragraphs would: with a line break
            // where either sets a line apart, else with nothing (the joiner).
            const seam = before && (before.endsWith(NL) || passages[0].startsWith(NL)) ? "\n" : undefined;
            before = passages.at(-1);
            return renderUnits(passages, renderLayout).map((unit, i) => ({ section: label, ...unit, ...marks[i], ...(i === 0 && seam ? { joinBefore: seam } : {}) }));
          });
        });
      },
    },
  ],
};

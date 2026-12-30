// 人間失格 (No Longer Human), 太宰治 (Dazai Osamu, 1909–1948), first printed in 展望, June–August 1948.
//
// Source: 青空文庫 card 301 (https://www.aozora.gr.jp/cards/000035/card301.html), 新字新仮名, the ZIP
// 301_ruby_5915.zip, pinned by its SHA-256 and read with scripts/works/ja/_aozora.mjs. 底本: 人間失格 (新潮文庫,
// 1952; the 1985 revised printing).
//
// Rights: 太宰治 died in 1948, so the text is in the public domain in Japan (since 1999), and so in Korea (Copyright
// Act Art. 3(4)). Published in 1948, its US copyright was restored in 1996 and runs to the end of 2043; it is
// served under the exception the README records, and taken down if a rights holder objects.
//
// Cleaning: parseAozora's, which keeps each ruby base and drops its reading, drops the 傍点 and layout notes and
// the 改頁 before each 手記, and leaves out the header and the colophon; the text has no 外字. The two poems
// Yōzō copies out in the third 手記 (上田敏's translation of Guy-Charles Cros, and the ten quatrains of the
// Rubáiyát he puts under his drawings) are set as indented blocks, whose lines and stanzas would run together if
// parseAozora dropped the indentation and the blank lines as it does by default. So it keeps them (its `layout` and
// `blankLines: "keep"`), and markLayout (scripts/works/ja/_lines.mjs) marks each line of such a block as a line of
// its own (and an empty line before a new stanza), and the first line of the prose after the block. Then, for
// grouping (prepare), the Cros, short enough for a card, is kept whole: its sentence marks are hidden from the
// splitter until the passages are rendered. The Rubáiyát is cut where its own sentences end (on a ？), and its
// last line, which ends none, stays with the sentence of prose after it. After grouping, the marks become line
// breaks, and a passage that starts or ends at one carries it as its joinBefore (renderUnits).
//
// Sections: the headings as the print sets them: はしがき, 第一の手記, 第二の手記, the two numbered halves of the
// third ("第三の手記　1", "第三の手記　2": the 中見出し 一 and 二 under it, in Arabic digits), and あとがき.
//
// Passages: groupProse within each section. groupProse leaves out a sentence longer than a card (325
// characters), and twelve of Dazai's are longer, so each is cut first (one of them twice) at a comma where one of
// its clauses ends (CUTS: the words the next piece opens with); a passage may therefore end on that comma.
// PASSAGE_END is the rule, for the corpus tests' OWN_ENDINGS and `node scripts/check-book.mjs ningen-shikkaku
// --lang=ja --ends=…`. Where a passage ends inside a quotation (Hirame's long speech), groupProse closes it there
// and reopens it in the next. Dazai's asides in （…）, often set inside a sentence (…失敗談（しかし、…わざと、
// そうしたのでした）を、ことさらに…), are quotations too: each stays whole where the sentence holding it fits on a
// card (keepAsides in scripts/works/ja/_lines.mjs), and one in a longer sentence (the composition about the
// spittoon, the memory of the sushi shop, Yōzō's account of the note he leaves for Hirame) is closed where a passage
// ends inside it and reopened in the next (closeAsides). Two of CUTS fall inside such an aside, so a passage cut
// there ends on "、）". The units record the marks added there and by groupProse as `closes` and `opens`.

import { detectQuoteStyle, endsSentence } from "../../lib/chunker.mjs";
import { sentenceEndFor } from "../../lib/corpus-rules.mjs";
import { byScene } from "../../lib/scenes.mjs";
import { loadAozora, parseAozora, splitScenes } from "./_aozora.mjs";
import { closeAsides, cutBefore, itemParagraphs, keepAsides, layoutItems, markLayout, renderLayout, showAsides } from "./_lines.mjs";

const ZIP = "https://www.aozora.gr.jp/cards/000035/files/301_ruby_5915.zip";
const SHA256 = "fb37d694f86687f9e84e26643804fa84b4346895f5f56a90dd8843a12e2bc9c8";

/** The sections, as the headings label them (bare numbers in Arabic digits), and how many there are. */
const SECTIONS = ["はしがき", "第一の手記", "第二の手記", "第三の手記\u30001", "第三の手記\u30002", "あとがき"];
/** How many indented blocks (poems) the text has. */
const BLOCKS = 2;

/**
 * Where the sentences longer than a card are cut: the words each later piece opens with. Each follows the comma
 * (or the …… of the trailing-off list in 第三の手記) that ends one of the sentence's clauses.
 */
export const CUTS = [
  "殊にも勘定を払う時",
  "牛肉を食いに行くと",
  "自分が極度に消極的なので",
  "その傷は、自分の赤ん坊の時から",
  "或る夏の夜、どうしても離れないので",
  "その上に自分は、一緒に休んだ事のある女に",
  "（もっとも、ヒラメはその店のガラクタに",
  "ただ雰囲気の興覚めた一変が",
  "実に実に陰鬱な気持で",
  "しかし、それこそ「科学の嘘」",
  "そんなプロバビリティを計算するのと",
  "これは自分もひょっとしたら",
  "しかし、ヒラメたちが、なぜ",
];

/**
 * Where a passage of 人間失格 may end: where the corpus rule has it (a sentence mark or a closing 」 or 』, and any
 * closing marks after it: sentenceEndFor in scripts/lib/corpus-rules.mjs), or on the comma before one of CUTS, with
 * the ） that closes an aside the cut falls inside.
 */
export const PASSAGE_END = new RegExp(`(?:${sentenceEndFor("ja").source}|、）?)$`, "u");

/**
 * One section's paragraphs as markLayout marks them, made ready for grouping: the lines of an indented block are one
 * paragraph, each line after a line break (two before a stanza), with the sentence marks inside it hidden when the
 * block fits on a card (the Cros), so that it is never cut; the paragraph after a block joins it when the block has
 * not ended its sentence (the Rubáiyát's last line, "…わたしそんなの　大嫌い"); scene breaks are BREAK.
 */
function prepare(paragraphs) {
  const items = layoutItems(paragraphs);
  const join = items.map((_, i) => items[i - 1]?.kind === "block" && !endsSentence(items[i - 1].text, "ja"));
  return itemParagraphs(items, join);
}

/** The sections as { label, scenes }, each scene a list of paragraphs ready for grouping. */
export function sections(text) {
  const parsed = parseAozora(text, { layout: true, blankLines: "keep" });
  if (parsed.header.join("/") !== "人間失格/太宰治") throw new Error(`ningen-shikkaku: unexpected header ${parsed.header.join("/")}`);
  // A heading with nothing under it but the blank lines before the next one (第三の手記, over its 一 and 二) is no
  // section: parseAozora leaves it out, its heading in the path of the two under it.
  const marked = markLayout(parsed.sections);
  // The print sets no line apart by a note of its own, which prepare would have to place.
  if (marked.blocks !== BLOCKS || marked.setOff !== 0) throw new Error(`ningen-shikkaku: ${marked.blocks} indented blocks and ${marked.setOff} set-off lines, expected ${BLOCKS} and none`);
  const labels = marked.sections.map((section) => section.path.join("\u3000"));
  if (labels.join("/") !== SECTIONS.join("/")) throw new Error(`ningen-shikkaku: sections ${labels.join(", ")}`);
  return marked.sections.map((section, i) => ({ label: labels[i], scenes: splitScenes(prepare(section.paragraphs)) }));
}

export default {
  id: "ningen-shikkaku",
  title: "人間失格",
  englishTitle: "No Longer Human",
  language: "ja",
  author: "太宰治",
  category: "novels",
  yearLabel: "1948",
  description: "「はしがき」の三葉の写真から「あとがき」のマダムの言葉まで、「恥の多い生涯を送って来ました」と綴り始める大庭葉蔵の三つの手記。",
  credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000035/card301.html" },
  books: [
    {
      title: "人間失格",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, { groupProse, renderUnits }) => {
        const all = sections(text);
        const quoteStyle = detectQuoteStyle(all.flatMap((section) => section.scenes.flat()).join(""));
        const seen = new Map();
        const dropped = [];
        // Scene by scene; the first passage of each scene after the first opens after a hard break (byScene).
        const units = all.flatMap(({ label, scenes }) =>
          byScene(scenes, (scene) => {
            const pieces = keepAsides(cutBefore(scene, CUTS, seen));
            const passages = groupProse(pieces, { quoteStyle, onDrop: (t) => dropped.push(t) });
            if (dropped.length) return [];
            const render = (passage) => showAsides(renderLayout(passage));
            return closeAsides(renderUnits(passages, render), pieces, "ningen-shikkaku", { render }).map((unit) => ({ section: label, ...unit }));
          }),
        );
        const missed = CUTS.filter((opening) => seen.get(opening) !== 1);
        if (missed.length) throw new Error(`ningen-shikkaku: ${missed.length} cut(s) not found once, e.g. "${missed[0]}"`);
        // Every sentence now fits on a card, and every fragment finds a neighbour: nothing may be left out.
        if (dropped.length) throw new Error(`ningen-shikkaku: groupProse left out ${dropped.length} passage(s), e.g. "${dropped[0].slice(0, 40)}"`);
        return units;
      },
    },
  ],
};

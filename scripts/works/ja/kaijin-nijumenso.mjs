// 怪人二十面相 (The Fiend with Twenty Faces), 江戸川乱歩 (1894–1965): the master of disguise 二十面相 announces his
// thefts in letters, and the boy detective 小林芳雄 and his teacher 明智小五郎 match wits with him, from the Hashiba
// family's diamonds to the National Museum, until the Boy Detectives catch him. The first of the 少年探偵団 series,
// serialized in 少年倶楽部, January to December 1936.
//
// Source: 青空文庫's 新字新仮名 text, card 57228 (https://www.aozora.gr.jp/cards/001779/card57228.html), the ZIP
// files/57228_ruby_58697.zip, pinned by its SHA-256. Its 底本 is 「怪人二十面相／少年探偵団」 (江戸川乱歩推理文庫,
// 講談社, 1987).
//
// Rights: 江戸川乱歩 died in 1965, so the novel is in the public domain in Japan (since 2016), and so in Korea
// (Copyright Act Art. 3(4)). Published in 1936, its US copyright was restored in 1996 and runs to the end of 2031;
// it is served under the exception the README records, and taken down if a rights holder objects.
//
// Cleaning: parseAozora (scripts/works/ja/_aozora.mjs) leaves out the header and the colophon, and drops the ruby
// readings (keeping their base), the 傍点 notes (keeping the words they mark), the layout notes and each line's
// indentation. The text has no 外字. Then:
// - the print leaves a blank line around each heading and once inside 二十面相の新弟子, where the next day begins.
//   parseAozora reads each as a scene break (its `blankLines` option), and leaves one out where a heading already
//   starts a section;
// - the print sets four texts in a box (罫囲み): three of 二十面相's letters, each closing with his name and the
//   addressee on lines of their own (二十面相より／羽柴壮太郎殿), and the newspaper notice of 明智's return under its
//   headline (明智小五郎氏来修). Each box is a scene of its own, so a passage as cut holds it, or part of it, and none
//   of the narration around it; it starts on a line of its own, and so do its signature, its addressee and its
//   headline, and the narration after it. The letters and notices printed in quotation marks
//   (「余がいかなる人物であるかは…」) are quoted speech, and run on with the narration.
//
// Sections: the thirty-one chapters, labelled by their titles as the print heads them (はしがき … 怪盗捕縛).
// Passages: groupProse at the usual size, scene by scene.

import { keepBreaks, textsOf } from "../../lib/scenes.mjs";
import { BREAK, groupSceneUnits, loadAozora, parseAozora } from "./_aozora.mjs";

const CARD = "https://www.aozora.gr.jp/cards/001779/card57228.html";
const ZIP = "https://www.aozora.gr.jp/cards/001779/files/57228_ruby_58697.zip";
const SHA256 = "c61f562a1afbc3d5dd381a95dcddced0d4ac19cdc17e60a2285273d7e38d0149";
const TITLE = "怪人二十面相";

/** The chapters, in order, as the print heads them. */
const CHAPTERS = [
  "はしがき", "鉄のわな", "人か魔か", "魔法使い", "池の中", "樹上の怪人", "壮二君のゆくえ", "少年探偵", "仏像の奇跡", "おとしあな",
  "七つ道具", "伝書バト", "奇妙な取りひき", "小林少年の勝利", "おそろしき挑戦状", "美術城", "名探偵明智小五郎", "不安の一夜", "悪魔の知恵",
  "巨人と怪人", "トランクとエレベーター", "二十面相の逮捕", "「わしがほんものじゃ」", "二十面相の新弟子", "名探偵の危急", "怪盗の巣くつ",
  "少年探偵団", "午後四時", "名探偵の狼藉", "種明し", "怪盗捕縛",
];

/**
 * U+2063 INVISIBLE SEPARATOR before a line that starts a new line on the card (as LINE in
 * scripts/works/en/_gutenberg-prose.mjs): it is not whitespace, so grouping keeps it in place, and `lines` turns it
 * into a line break once the passages are cut. At the start of a passage it goes, kept as the passage's
 * joinBefore (renderUnits), so that a later merge starts the line again.
 */
const LINE = String.fromCharCode(0x2063);
const lines = (text) => text.replace(new RegExp(`^${LINE}`), "").replaceAll(LINE, "\n");

/** How many blank lines the body has between two lines of text: sixty-one beside the headings, one scene break. */
const BLANK_LINES = 62;

/**
 * The boxed texts, by chapter: a letter as [the opening words of its first paragraph, the signature, the
 * addressee], the notice as [its headline].
 */
const BOXES = {
  壮二君のゆくえ: [["昨夜はダイヤ六個たしかにちょうだいしました。", "二十面相より", "羽柴壮太郎殿"]],
  おそろしき挑戦状: [["小林君によろしく伝えてくれたまえ。", "二十面相より", "中村善四郎君"]],
  美術城: [["紹介者もなく、とつぜんの申し入れをおゆるしください。", "二十面相", "日下部左門殿"], ["明智小五郎氏来修"]],
};

/** The only index in `paragraphs` that `test` accepts after `from` (throws unless there is exactly one). */
function onlyIndex(paragraphs, test, what, from = 0) {
  const found = paragraphs.flatMap((p, i) => (i >= from && test(p, i) ? [i] : []));
  if (found.length !== 1) throw new Error(`kaijin-nijumenso: ${what} found ${found.length} time(s), expected once`);
  return found[0];
}

/**
 * A chapter's paragraphs with its boxes set apart: each box between scene breaks, starting on a line of its own,
 * its signature and addressee (one paragraph of two lines) or its headline (on the line before the notice) on
 * lines of their own, and the narration after it on a new line.
 */
function setBoxes(label, paragraphs) {
  const out = [...paragraphs];
  for (const box of BOXES[label] ?? []) {
    let first;
    let last;
    if (box.length === 3) {
      const [opens, signature, addressee] = box;
      first = onlyIndex(out, (p) => p.startsWith(opens), `the letter ${opens}`);
      last = onlyIndex(out, (p, i) => p === signature && out[i + 1] === addressee, `the signature of ${opens}`, first);
      out.splice(last, 2, LINE + signature + LINE + addressee);
    } else {
      const [headline] = box;
      first = onlyIndex(out, (p) => p === headline, `the headline ${headline}`);
      last = first;
      out.splice(first, 2, headline + LINE + out[first + 1]);
    }
    if (last + 1 >= out.length) throw new Error(`kaijin-nijumenso: no narration after the box at ${out[first].slice(0, 20)}`);
    out[last + 1] = LINE + out[last + 1];
    out.splice(last + 1, 0, BREAK);
    out[first] = LINE + out[first];
    out.splice(first, 0, BREAK);
  }
  return out;
}

function units(raw, { groupProse, renderUnits }) {
  let blanks = 0;
  const onNote = (kind) => {
    if (kind === "blank") blanks++;
  };
  const { sections } = parseAozora(raw, { blankLines: "break", onNote });
  if (blanks !== BLANK_LINES) throw new Error(`kaijin-nijumenso: ${blanks} blank line(s) inside the text, expected ${BLANK_LINES}`);
  const labels = sections.map((section) => section.label);
  if (labels.join() !== CHAPTERS.join()) throw new Error(`kaijin-nijumenso: expected the chapters ${CHAPTERS.join(", ")}, found ${labels.join(", ")}`);
  // groupProse reports a sentence longer than a card, or a fragment too short to keep that it could not join:
  // every sentence is kept, so either stops the build.
  const onDrop = (text) => {
    throw new Error(`kaijin-nijumenso: a passage would be left out (${text.length} characters): "${text.slice(0, 40)}…"`);
  };
  return sections.flatMap(({ label, paragraphs }) => {
    const passages = groupSceneUnits(groupProse, setBoxes(label, paragraphs), { quoteStyle: "corner", onDrop });
    return keepBreaks(passages, renderUnits(textsOf(passages), lines)).map((unit) => ({ section: label, ...unit }));
  });
}

export default {
  id: "kaijin-nijumenso",
  title: TITLE,
  englishTitle: "The Fiend with Twenty Faces",
  language: "ja",
  author: "江戸川乱歩",
  category: "fairy-tales-kids",
  yearLabel: "1936",
  description: "羽柴家に届いた予告状から、明智小五郎と小林少年が変装の名人と知恵くらべをくり広げ、逃げだした怪盗を少年探偵団がとりおさえるまで、少年探偵団シリーズの第一作。",
  credit: { text: "青空文庫", url: CARD },
  books: [{ title: TITLE, load: (helpers) => loadAozora(helpers, ZIP, SHA256), units }],
};

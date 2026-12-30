// 手袋を買いに (Buying Mittens), 新美南吉 (1913–1943): a fox cub whose paws are cold in the first snow goes into town
// at night with one paw changed into a child's hand, to buy mittens at a hatter's. Written in 1933 and first
// published after the author's death, in the collection 「牛をつないだ椿の木」 (1943).
//
// Source: 青空文庫's 新字新仮名 text, card 637 (https://www.aozora.gr.jp/cards/000121/card637.html), the ZIP
// files/637_ruby_4095.zip, pinned by its SHA-256. Its 底本 is 「新美南吉童話集」 (岩波文庫, 1996; second printing
// 1997).
//
// Rights: 新美南吉 died in 1943, so the story is in the public domain in Japan, in Korea and in the United States.
//
// Cleaning: parseAozora (scripts/works/ja/_aozora.mjs) leaves out the header and the colophon, and drops the ruby
// readings (keeping their base) and each line's indentation. The text has no 外字. The lullaby the cub hears
// through a window (「ねむれ　ねむれ／母の胸に、…」) is set in the print on four lines of its own, which parseAozora
// gives as four paragraphs: they become one paragraph whose lines are kept, set off from the narration before and
// after it by a line break, as the print sets the song apart.
//
// Passages: the story is short (3,500 characters), so it is cut as the built-in tale kind cuts the English tales,
// one or two sentences a passage (TALE_CHUNKS in scripts/build-books.mjs), scaled to Japanese: a short tale for the
// corpus tests (SHORT_TALES in src/data/books.test.ts).
//
// Sections: the story has no parts, so, as for the English short tales, each passage is cited by the stage of the
// story it falls in, the passages divided into five equal runs: 冒頭, 序盤, 中盤, 終盤, 結末 (TALE_STAGES in
// scripts/lib/corpus-rules.mjs, the Japanese for the English tales' Beginning, Early, Middle, Late, Finale).

import { TALE_STAGES } from "../../lib/corpus-rules.mjs";
import { keepBreaks, textsOf } from "../../lib/scenes.mjs";
import { groupSceneUnits, loadAozora, parseAozora } from "./_aozora.mjs";

const CARD = "https://www.aozora.gr.jp/cards/000121/card637.html";
const ZIP = "https://www.aozora.gr.jp/cards/000121/files/637_ruby_4095.zip";
const SHA256 = "012d58a394654cda6eb63c90ab730e457a4aa3b196cc5f5d163e18da3e41a7ac";
const TITLE = "手袋を買いに";

/** The built-in short tales' profile (TALE_CHUNKS in scripts/build-books.mjs); groupProse scales it for Japanese. */
const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 480 };
/** The stage of the story a passage falls in: the passages in five equal runs (stageOf in scripts/build-books.mjs). */
const stageOf = (i, total) => TALE_STAGES.ja[Math.floor((i * TALE_STAGES.ja.length) / total)];

/**
 * U+2063 INVISIBLE SEPARATOR before a line that starts a new line on the card (as LINE in
 * scripts/works/en/_gutenberg-prose.mjs): it is not whitespace, so grouping keeps it in place, and `lines` turns it
 * into a line break once the passages are cut. At the start of a passage it goes, kept as the passage's
 * joinBefore (renderUnits), so that a later merge starts the line again.
 */
const LINE = String.fromCharCode(0x2063);
const lines = (text) => text.replace(new RegExp(`^${LINE}`), "").replaceAll(LINE, "\n");

/** The lullaby, line by line, as parseAozora gives it. */
const LULLABY = ["「ねむれ　ねむれ", "母の胸に、", "ねむれ　ねむれ", "母の手に――」"];

/** The paragraphs with the lullaby as one paragraph of lines, on lines of its own (throws unless it is there once). */
function setLullaby(paragraphs) {
  const starts = paragraphs.flatMap((_, i) => (LULLABY.every((line, k) => paragraphs[i + k] === line) ? [i] : []));
  if (starts.length !== 1) throw new Error(`tebukuro-wo-kai-ni: the lullaby found ${starts.length} time(s), expected once`);
  const [at] = starts;
  const after = at + LULLABY.length;
  if (after >= paragraphs.length) throw new Error("tebukuro-wo-kai-ni: the lullaby no longer has narration after it");
  return [...paragraphs.slice(0, at), LINE + LULLABY.join(LINE), LINE + paragraphs[after], ...paragraphs.slice(after + 1)];
}

function units(raw, { groupProse, renderUnits }) {
  const { sections } = parseAozora(raw);
  if (sections.length !== 1 || sections[0].heading !== "") throw new Error(`tebukuro-wo-kai-ni: expected one untitled run of text, found ${sections.length} section(s)`);
  // groupProse reports a sentence longer than a card, or a fragment too short to keep that it could not join:
  // every sentence is kept, so either stops the build.
  const onDrop = (text) => {
    throw new Error(`tebukuro-wo-kai-ni: a passage would be left out (${text.length} characters): "${text.slice(0, 40)}…"`);
  };
  const passages = groupSceneUnits(groupProse, setLullaby(sections[0].paragraphs), { ...TALE_CHUNKS, quoteStyle: "corner", onDrop });
  return keepBreaks(passages, renderUnits(textsOf(passages), lines)).map((unit, i) => ({ section: stageOf(i, passages.length), ...unit }));
}

export default {
  id: "tebukuro-wo-kai-ni",
  title: TITLE,
  englishTitle: "Buying Mittens",
  language: "ja",
  author: "新美南吉",
  category: "fairy-tales-kids",
  yearLabel: "1943",
  description: "雪で冷たくなった子狐のお手々から、片手を人の手に変えてもらって町で手袋を買い、母さん狐が「ほんとうに人間はいいものかしら」とつぶやくまで、狐の親子の童話。",
  credit: { text: "青空文庫", url: CARD },
  books: [{ title: TITLE, load: (helpers) => loadAozora(helpers, ZIP, SHA256), units }],
};

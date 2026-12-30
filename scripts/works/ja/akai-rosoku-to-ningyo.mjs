// 赤い蝋燭と人魚 (The Red Candles and the Mermaid), 小川未明 (1882–1961): a mermaid of the northern sea leaves her
// child on the shore of a town, where an old candle-making couple raise her, until they sell her to a showman and
// the town is lost. First published in 東京朝日新聞, 16–20 February 1921, under this title.
//
// Source: 青空文庫's 新字新仮名 text, card 51005 (https://www.aozora.gr.jp/cards/001475/card51005.html), the ZIP
// files/51005_ruby_46180.zip, pinned by its SHA-256. Its 底本 is 「定本小川未明童話全集　1」 (講談社, 1976; third
// printing 1977), which titles the story 赤いろうそくと人魚, as the card does; the work is listed under the title
// it was first published with.
//
// Rights: 小川未明 died in 1961 and the story was published in 1921, so it is in the public domain in Japan, in
// Korea and in the United States.
//
// Cleaning: parseAozora (scripts/works/ja/_aozora.mjs) leaves out the header and the colophon, and drops the ruby
// readings (the 底本 gives nearly every kanji one; their base is kept) and each line's indentation. The text has
// no 外字.
//
// Sections: the five numbered parts, 一 to 五 in the print, labelled "1" to "5".
// Passages: the story is short (7,000 characters), so it is cut as the built-in tale kind cuts the English tales,
// one or two sentences a passage (TALE_CHUNKS in scripts/build-books.mjs), scaled to Japanese: a short tale for the
// corpus tests (SHORT_TALES in src/data/books.test.ts) that keeps its own parts.

import { groupSceneUnits, loadAozora, parseAozora } from "./_aozora.mjs";

const CARD = "https://www.aozora.gr.jp/cards/001475/card51005.html";
const ZIP = "https://www.aozora.gr.jp/cards/001475/files/51005_ruby_46180.zip";
const SHA256 = "00cd1222bb123373c4737fa1b918a8b0631d62e921a942efb92684fc4889577b";
const TITLE = "赤い蝋燭と人魚";

/** The built-in short tales' profile (TALE_CHUNKS in scripts/build-books.mjs); groupProse scales it for Japanese. */
const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 480 };
/** The parts, in order, as they are labelled. */
const PARTS = ["1", "2", "3", "4", "5"];

function units(raw, { groupProse }) {
  const { sections } = parseAozora(raw);
  const labels = sections.map((section) => section.label);
  if (labels.join() !== PARTS.join()) throw new Error(`akai-rosoku-to-ningyo: expected the parts ${PARTS.join(", ")}, found ${labels.join(", ")}`);
  // groupProse reports a sentence longer than a card, or a fragment too short to keep that it could not join:
  // every sentence is kept, so either stops the build.
  const onDrop = (text) => {
    throw new Error(`akai-rosoku-to-ningyo: a passage would be left out (${text.length} characters): "${text.slice(0, 40)}…"`);
  };
  return sections.flatMap((section) =>
    groupSceneUnits(groupProse, section.paragraphs, { ...TALE_CHUNKS, quoteStyle: "corner", onDrop }).map((unit) => ({ section: section.label, ...unit })),
  );
}

export default {
  id: "akai-rosoku-to-ningyo",
  title: TITLE,
  englishTitle: "The Red Candles and the Mermaid",
  language: "ja",
  author: "小川未明",
  category: "fairy-tales-kids",
  yearLabel: "1921",
  description: "北の海の人魚が人間の町に子を産み落としてから、ろうそく屋の老夫婦に育てられた娘が香具師に売られ、やがて町がほろびるまで、人魚の娘と人間の欲を描いた童話。",
  credit: { text: "青空文庫", url: CARD },
  books: [{ title: TITLE, load: (helpers) => loadAozora(helpers, ZIP, SHA256), units }],
};

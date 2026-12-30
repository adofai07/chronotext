// 藪の中 (In a Grove), 芥川竜之介: first published in 新潮, January 1922.
//
// Source: 青空文庫 card 179 (https://www.aozora.gr.jp/cards/000879/card179.html), its 新字新仮名 text
// 179_ruby_168.zip (SHA-256 8279eab097463fa582503f2e5af15ead91068879e3ebebddcaebed20a3181770), read with
// scripts/works/ja/_aozora.mjs. 底本: 芥川龍之介全集4 (ちくま文庫, 筑摩書房, 1987; 8th printing, 1996), from the
// 筑摩全集類聚 edition of 1971.
//
// Rights: 芥川 died in 1927 and the story was published in 1922, so it is in the public domain in Japan and in
// the United States.
//
// Cleaning: parseAozora keeps the base of each ruby, drops its reading and drops the layout notes; the text has
// no 外字. The row of three × that closes the old woman's testimony, between the four statements made to
// the 検非違使 and the three confessions, is a scene break, and as it ends a section it leaves nothing behind.
// The closing line （大正十年十二月）, set at the foot of the page, dates the writing and is not the story's text,
// so it is left out. The directions in （…） after a speaker's words ("（皮肉なる微笑）", "（長き沈黙）") are
// the author's and stay where he set them.
//
// Sections and passages: each testimony is a section, under its heading as printed (検非違使に問われたる木樵りの物語
// … 巫女の口を借りたる死霊の物語). At the usual size the story would come to only 80 passages, so it is grouped as the
// built-in short tales are (TALE_CHUNKS in scripts/build-books.mjs: one or two sentences a passage, which groupProse
// scales for Japanese to about 30–75 characters), a short tale for the corpus tests (SHORT_TALES in
// src/data/books.test.ts).
//
// Directions: the author sets a speaker's manner in （…） after the sentence it goes with, mostly at the end of a
// paragraph ("…どうか極刑に遇わせて下さい。（昂然たる態度）"). The Japanese sentence rule takes no sentence end
// there, so groupProse may cut just before a direction and open the next passage with it; such a direction goes
// back to the end of the passage before, beside the words it describes (directionsBack). A passage may then end on
// a direction (three testimonies close on one), which PASSAGE_END allows, for the corpus tests' OWN_ENDINGS and
// `node scripts/check-book.mjs yabu-no-naka --lang=ja --ends=<PASSAGE_END.source>`.

import { sentenceEndFor } from "../../lib/corpus-rules.mjs";
import { scaled } from "../../lib/languages.mjs";
import { BREAK, groupSceneUnits, loadAozora, parseAozora } from "./_aozora.mjs";

const CARD = "https://www.aozora.gr.jp/cards/000879/card179.html";
const ZIP = "https://www.aozora.gr.jp/cards/000879/files/179_ruby_168.zip";
const SHA256 = "8279eab097463fa582503f2e5af15ead91068879e3ebebddcaebed20a3181770";
const TITLE = "藪の中";
/** The seven testimonies, in order, as their headings print them. */
export const TESTIMONIES = [
  "検非違使に問われたる木樵りの物語",
  "検非違使に問われたる旅法師の物語",
  "検非違使に問われたる放免の物語",
  "検非違使に問われたる媼の物語",
  "多襄丸の白状",
  "清水寺に来れる女の懺悔",
  "巫女の口を借りたる死霊の物語",
];
/** The date of writing, the last testimony's last line. */
const DATE_LINE = "（大正十年十二月）";
/** A scene break the print sets as text: a row of × with spaces between. */
const BREAK_LINE = /^×[\s×]*$/;
/** The built-in short tales' profile (TALE_CHUNKS in scripts/build-books.mjs); groupProse scales it for Japanese. */
const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 480 };
/** The longest passage groupProse makes with them in Japanese, which a direction moved back keeps to. */
const HARD_MAX = scaled(TALE_CHUNKS.hardMax, "ja");

/**
 * Where a passage may end: on a sentence, as the corpus tests' Japanese rule has it (sentenceEndFor in
 * scripts/lib/corpus-rules.mjs: a mark that ends one, closing marks after it), or on the direction in （…） that
 * the author sets after a speaker's last sentence: "…わかりません。（皮肉なる微笑）", "…娘までも………（跡は泣き入りて
 * 言葉なし）", "…わたしは、――（突然烈しき歔欷）".
 */
export const PASSAGE_END = new RegExp(`(?:${sentenceEndFor("ja").source})(?:（[^（）\\n]+）)?$`, "u");

/** A direction in （…） with no sentence inside it, at the start of a passage. */
const OPENING_DIRECTION = /^（[^（）。！？]+）/;

/**
 * Moves a direction that opens a passage to the end of the passage before (in place), where the author set it,
 * after the sentence it describes, as long as that passage still fits on a card (`hardMax`); never across a scene
 * break, after which a passage opens after a hard break (`breakBefore`, see groupSceneUnits). `passages` are units.
 */
export function directionsBack(passages, hardMax) {
  for (let i = 1; i < passages.length; i++) {
    const direction = OPENING_DIRECTION.exec(passages[i].text)?.[0];
    if (!direction || passages[i].breakBefore || direction.length === passages[i].text.length || passages[i - 1].text.length + direction.length > hardMax) continue;
    passages[i - 1] = { ...passages[i - 1], text: passages[i - 1].text + direction };
    passages[i] = { ...passages[i], text: passages[i].text.slice(direction.length) };
  }
  return passages;
}

/** The testimonies as { label, paragraphs }, without the closing date line (throws when the text is not laid out as checked). */
export function testimonies(raw) {
  const { sections } = parseAozora(raw);
  const labels = sections.map((section) => section.label);
  if (labels.join() !== TESTIMONIES.join()) throw new Error(`yabu-no-naka: unexpected sections ${labels.join(", ")}`);
  const last = sections.at(-1).paragraphs;
  if (last.at(-1) !== DATE_LINE) throw new Error(`yabu-no-naka: the text no longer ends with ${DATE_LINE}`);
  last.pop();
  const breaks = sections.flatMap((section) => section.paragraphs).filter((p) => BREAK_LINE.test(p)).length;
  if (breaks !== 1) throw new Error(`yabu-no-naka: expected one row of ×, found ${breaks}`);
  return sections.map(({ label, paragraphs }) => ({ label, paragraphs: paragraphs.map((p) => (BREAK_LINE.test(p) ? BREAK : p)) }));
}

export default {
  id: "yabu-no-naka",
  title: TITLE,
  englishTitle: "In a Grove",
  language: "ja",
  author: "芥川竜之介",
  category: "novels",
  yearLabel: "1922",
  description: "藪の中で死骸を見つけた木樵りの物語から、巫女の口を借りた死霊の物語まで、一つの殺しをめぐって食い違う七つの証言。",
  credit: { text: "青空文庫", url: CARD },
  books: [
    {
      title: TITLE,
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (raw, { groupProse }) => {
        const dropped = [];
        const units = testimonies(raw).flatMap(({ label, paragraphs }) =>
          directionsBack(groupSceneUnits(groupProse, paragraphs, { ...TALE_CHUNKS, onDrop: (text) => dropped.push(text) }), HARD_MAX).map((unit) => ({
            section: label,
            ...unit,
          })),
        );
        // Every sentence is kept: one too long for a card, or a fragment that fits nowhere, stops the build.
        if (dropped.length) throw new Error(`yabu-no-naka: ${dropped.length} passage(s) left out, e.g. ${dropped[0].slice(0, 40)}`);
        return units;
      },
    },
  ],
};

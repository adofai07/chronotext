// 放浪記 (Diary of a Vagabond), 林芙美子 (Hayashi Fumiko, 1903–1951), in its 新版. The diary was serialised in
// 「女人藝術」 from October 1928 to October 1930; its first two parts were published by 改造社 as 『放浪記』 and
// 『続放浪記』 in 1930, and the third, written after the war, in 1949. The 新版 puts the three together; the work
// keeps the title it is known by, 放浪記.
//
// Rights: 林芙美子 died in 1951, so the text is in the public domain in Japan (since 2002), and so in Korea (Copyright
// Act Art. 3(4)). The 新版's revised text (1939, its third part 1949) had its US copyright restored in 1996, running
// to the end of 2044 at the latest; it is served under the exception the README records, and taken down if a rights
// holder objects.
//
// Source: 青空文庫 card 1813 (https://www.aozora.gr.jp/cards/000291/card1813.html), 新字新仮名, the ZIP
// 1813_ruby_28358.zip (SHA-256 3b9228dde9ab45e886812fea7667d05c2fda5df4acff1db2da9ad9376eca5573), read with
// scripts/works/ja/_aozora.mjs. 底本: 「新版　放浪記」新潮文庫 (1979; the 9th printing of 1983), whose 親本 is
// 「林芙美子作品集第一巻」新潮社 (1955). Its one 外字 resolves through JIS X 0213, so the work needs no map.
//
// Structure: the text marks its parts and chapters with plain lines, not heading notes, so parseAozora returns
// one section. The lines 第一部, 第二部 and 第三部 start the three parts, each a book here (the three books they
// were first published as). Inside a part, the diary runs in chapters the print separates with a '＊' line (or
// a page break: the essay that closes 第二部), each holding several dated entries; 第一部 opens with a chapter
// under its own title, 放浪記以前. The entries' dates (（十二月×日）) stay in the text, each on a line of its own,
// as the print sets them: they name no year and repeat (十二月×日 heads fourteen entries of 第一部), so they could
// not label a section.
//
// Cleaning: parseAozora's (ruby readings, emphasis and layout notes dropped, the 返り点 of the 漢詩 she quotes
// dropped); nothing else is left out.
//
// Lines: the poems and songs, set in indented ranges, keep their lines, and a blank line between stanzas stays
// (markRanges and groupSections in _lines.mjs); so do the dates and the few other lines that end on no
// sentence (setLines). A poem's lines that close no sentence run on into the text after it in a passage.
//
// Labels: the parts are the books (第一部, 第二部, 第三部); the chapters are numbered in each part from 1, as the
// print gives them no titles, except 放浪記以前.

import { BREAK, loadAozora, parseAozora } from "./_aozora.mjs";
import { groupSections, markRanges, setLines } from "./_lines.mjs";

const CARD_PAGE = "https://www.aozora.gr.jp/cards/000291/card1813.html";
const ZIP = "https://www.aozora.gr.jp/cards/000291/files/1813_ruby_28358.zip";
const SHA256 = "3b9228dde9ab45e886812fea7667d05c2fda5df4acff1db2da9ad9376eca5573";

/** The three parts, as their lines name them. */
export const PARTS = ["第一部", "第二部", "第三部"];
/** The one chapter with a title: the first of 第一部. */
const FIRST_CHAPTER = "放浪記以前";
/** The line that separates two chapters. */
const CHAPTER_BREAK = "＊";

const plain = (paragraph) => paragraph.replace(/^[\u2063\u2064]+/, "");

/**
 * The parts and their chapters: [{ book, label, paragraphs }] in order, the paragraphs with their line marks
 * (setLines). Throws unless the parts are PARTS, in order, and 第一部 opens with 放浪記以前.
 */
export function parse(text) {
  const { sections } = parseAozora(markRanges(text));
  if (sections.length !== 1) throw new Error(`horoki: ${sections.length} sections, expected the one text with no heading notes`);
  const chapters = [];
  let book = null;
  let number = 0;
  let open = false; // whether the last chapter takes more text (a ＊ or a page break closes it)
  for (const p of setLines(sections[0].paragraphs)) {
    const line = plain(p);
    if (PARTS.includes(line)) {
      if (line !== PARTS[book === null ? 0 : PARTS.indexOf(book) + 1]) throw new Error(`horoki: ${line} out of order`);
      [book, number, open] = [line, 0, false];
    } else if (p === BREAK || line === CHAPTER_BREAK) {
      open = false;
    } else if (book === null) {
      throw new Error(`horoki: text before 第一部: ${line.slice(0, 40)}`);
    } else if (!open) {
      // 放浪記以前's title line is its label, not its text.
      const titled = book === PARTS[0] && chapters.length === 0 && line === FIRST_CHAPTER;
      chapters.push({ book, label: titled ? FIRST_CHAPTER : String(++number), paragraphs: titled ? [] : [p] });
      open = true;
    } else {
      chapters.at(-1).paragraphs.push(p);
    }
  }
  if (book !== PARTS.at(-1)) throw new Error(`horoki: the last part is ${book}`);
  if (chapters[0]?.label !== FIRST_CHAPTER) throw new Error(`horoki: 第一部 does not open with ${FIRST_CHAPTER}`);
  return chapters;
}

/** All passages, in reading order: [{ book, section, text, joinBefore? }]; `report` counts the sentences cut (cutLong). */
export const buildUnits = (text, helpers, { onDrop, report } = {}) => groupSections(parse(text), helpers, { onDrop, cutLong: report });

export default {
  id: "horoki",
  title: "放浪記",
  englishTitle: "Diary of a Vagabond",
  language: "ja",
  author: "林芙美子",
  category: "memoirs-letters",
  yearLabel: "1928–1949",
  description: "行商の親と九州の炭坑町を渡り歩いた「放浪記以前」から、女給や女工をしながら東京を転々とし、詩を書きつづけた日々まで、林芙美子が日記の形でつづった自伝的作品。",
  credit: { text: "青空文庫", url: CARD_PAGE },
  books: [
    {
      title: "放浪記",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, helpers) => {
        const dropped = [];
        const report = { sentences: 0, cuts: 0 };
        const units = buildUnits(text, helpers, { onDrop: (passage) => dropped.push(passage), report });
        console.log(
          `horoki: ${units.length} passages; ${report.sentences} sentences longer than a card cut in ${report.cuts} places; ` +
            `${dropped.length ? `left out ${dropped.length}: ${dropped.map((d) => `"${d.slice(0, 20)}…"`).join(", ")}` : "nothing left out"}`,
        );
        return units;
      },
    },
  ],
};

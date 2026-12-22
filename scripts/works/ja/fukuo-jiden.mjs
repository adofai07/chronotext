// 福翁自伝 (The Autobiography of Yukichi Fukuzawa), 福沢諭吉 (Fukuzawa Yukichi, 1835–1901), dictated and revised by him,
// serialised in 「時事新報」 from 1 July 1898 to 16 February 1899 and published as a book by 時事新報社 in June 1899.
//
// Source: 青空文庫 card 1864 (https://www.aozora.gr.jp/cards/000296/card1864.html), 新字新仮名, the ZIP
// 1864_ruby_61551.zip (SHA-256 95e83c5327f1d964ea181a0584e2829fc3662a52ddf4ec7691e81abf56f04dd7), read with
// scripts/works/ja/_aozora.mjs. 底本: 「福澤諭吉著作集　第12巻　福翁自伝　福澤全集緒言」慶應義塾大学出版会 (2003),
// whose 親本 is the 1899 book. The 底本's notes on words are not in the file.
//
// 外字 with no code (GAIJI): the small katakana ヲ and ヰ of カリフヲルニヤ, ロシフヲルト, ウヰルモット and ウヰスキー are
// written full size, since no font the reader uses (Noto Sans JP, Noto Sans CJK JP, Plangothic) has U+1B166 or
// U+1B164; 「弋＋頁」 is the 底本's misprinted form of 貳, and stands only inside the volunteers' notes correcting it
// (貳朱), which parseAozora leaves out, so it is mapped to the 貳 it stands for.
//
// Cleaning (beyond parseAozora's: ruby readings dropped, 割り注 kept inline in （…）, くの字点 as 〳〵):
// - Left out: the preface by 石河幹明 of 時事新報社 (慶應義塾の社中にては、… 時事新報社　石河幹明　記), which is not
//   Fukuzawa's, and the closing mark 福翁自伝　終.
// - The 底本 corrects some names and figures beside the text (［＃「三」に「〔五〕」の注記］); those notes go with
//   the other corrections, so the text reads as Fukuzawa dictated it (安政三年, 松木弘庵). Three words the 底本
//   restores from his manuscript in 〔…〕 (〔所で〕, 〔自から〕, 〔能く〕) are kept, without the editor's brackets.
//
// Labels: the fifteen chapters (幼少の時 … 老余の半生, the 大見出し) and inside them the 241 窓見出し, as
// '長崎遊学　長崎に居ること難し'; the text of a chapter before its first 窓見出し is labelled with the chapter
// alone. The 窓見出し are not in the 1899 book: the 底本's editor added them from the notes Fukuzawa wrote into
// his draft, and the volunteers set each at the nearest break in the text. They are kept as labels because they
// are Fukuzawa's own words and cite a passage far better than its chapter alone (a chapter runs to some 14,000
// characters, a 窓見出し to about 830, a few passages); they are never in the text.
//
// Sentences longer than a card (30 of them, 325–1,037 characters: Fukuzawa runs clause after clause together
// with commas as he talks) are cut at the commas nearest to even shares of them (cutLong in _lines.mjs),
// so none is left out, and a passage ends on the 、 of a cut. With two lead-ins that a long sentence after them
// leaves at the end of a passage, 2.2% of the passages end inside a sentence, more than the 0.5% the corpus
// allows a work: the corpus tests are to give this one its own limit (CUT_LIMIT, as they give krv-bible 1.5%).
//
// Quotation marks: the 1899 text opens reported speech with 「 and seldom closes it (306 「, 14 」: 「お前は是れから
// 先き何になる積りかと云うから、…). The marks stay as printed, and groupProse is told not to close or reopen them
// across passages (unclosedQuotes in _lines.mjs), which would add marks the text never has; so about one
// passage in eight holds an unpaired 「, and the corpus tests are to exempt the work from their pairing rule.

import { loadAozora, parseAozora } from "./_aozora.mjs";
import { groupSections, markRanges } from "./_lines.mjs";

const CARD_PAGE = "https://www.aozora.gr.jp/cards/000296/card1864.html";
const ZIP = "https://www.aozora.gr.jp/cards/000296/files/1864_ruby_61551.zip";
const SHA256 = "95e83c5327f1d964ea181a0584e2829fc3662a52ddf4ec7691e81abf56f04dd7";

/** The 外字 that give no code (see above). */
export const GAIJI = { 小書き片仮名ヲ: "ヲ", 小書き片仮名ヰ: "ヰ", "「弋＋頁」": "貳" };

/** The share of passages that may end inside a sentence: the cuts in its 30 sentences longer than a card. */
export const CUT_LIMIT = 0.025;

/** The fifteen chapters, as their 大見出し name them. */
export const CHAPTERS = [
  "幼少の時",
  "長崎遊学",
  "大阪修業",
  "緒方の塾風",
  "大阪を去て江戸に行く",
  "始めて亜米利加に渡る",
  "欧羅巴各国に行く",
  "攘夷論",
  "再度米国行",
  "王政維新",
  "暗殺の心配",
  "雑記",
  "一身一家経済の由来",
  "品行家風",
  "老余の半生",
];

/** The words the 底本 restores from the manuscript, in its brackets: [as the file has them, as kept]. */
const RESTORED = [
  ["下男が一人ある。〔所で〕動もすると", "下男が一人ある。所で動もすると"],
  ["本国に来て見れば〔自から〕公明正大", "本国に来て見れば自から公明正大"],
  ["私は〔能く〕糺問所の有", "私は能く糺問所の有"],
];

/** The preface's first words and the closing mark. */
const PREFACE = /^慶應義塾の社中にては、/;
const END_MARK = "福翁自伝\u3000終";

/**
 * The text's sections: [{ label, paragraphs }], one per 窓見出し (and per chapter opening), the preface and
 * closing mark left out. Throws unless the chapters are the fifteen of CHAPTERS, in order.
 */
export function parse(text) {
  const { sections } = parseAozora(markRanges(text), { gaiji: GAIJI });
  for (const [from, to] of RESTORED) {
    const found = sections.flatMap((section) => section.paragraphs.map((p, i) => [section, i]).filter(([, i]) => section.paragraphs[i].includes(from)));
    if (found.length !== 1 || found[0][0].paragraphs[found[0][1]].split(from).length !== 2) throw new Error(`fukuo-jiden: "${from}" found ${found.length} time(s), expected 1`);
    const [section, i] = found[0];
    section.paragraphs[i] = section.paragraphs[i].replace(from, to);
  }
  const [preface, ...rest] = sections;
  if (preface.level !== 0 || !PREFACE.test(preface.paragraphs[0]) || preface.paragraphs.at(-1) !== "時事新報社\u3000石河幹明\u3000記") throw new Error("fukuo-jiden: the text does not open with 石河幹明's preface");
  const chapters = [...new Set(rest.map((s) => s.path[0]))];
  if (chapters.join() !== CHAPTERS.join()) throw new Error(`fukuo-jiden: chapters ${chapters.join(", ")}`);
  const last = rest.at(-1).paragraphs;
  if (last.at(-1) !== END_MARK) throw new Error(`fukuo-jiden: the text does not end with ${END_MARK}`);
  last.pop();
  return rest.map(({ path, paragraphs }) => ({ label: path.join("\u3000"), paragraphs }));
}

/** All passages, in reading order: [{ section, text, joinBefore? }]; `report` counts the sentences cut. */
export const buildUnits = (text, helpers, { onDrop, report } = {}) => groupSections(parse(text), helpers, { onDrop, cutLong: report, unclosedQuotes: true });

export default {
  id: "fukuo-jiden",
  title: "福翁自伝",
  englishTitle: "The Autobiography of Yukichi Fukuzawa",
  language: "ja",
  author: "福沢諭吉",
  category: "memoirs-letters",
  yearLabel: "1898–1899",
  description: "中津の下級士族の家に育った幼少の時から、長崎と大阪での蘭学修業、幕府使節に随っての欧米行、維新と慶應義塾を経て老余の半生まで、福沢諭吉が自ら語った一代記。",
  credit: { text: "青空文庫", url: CARD_PAGE },
  books: [
    {
      title: "福翁自伝",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, helpers) => {
        const dropped = [];
        const report = { sentences: 0, cuts: 0 };
        const units = buildUnits(text, helpers, { onDrop: (passage) => dropped.push(passage), report });
        console.log(
          `fukuo-jiden: ${units.length} passages; ${report.sentences} sentences longer than a card cut in ${report.cuts} places; ` +
            `${dropped.length ? `left out ${dropped.length}: ${dropped.map((d) => `"${d.slice(0, 20)}…"`).join(", ")}` : "nothing left out"}`,
        );
        return units;
      },
    },
  ],
};

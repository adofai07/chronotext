// 蟹工船 (The Crab Cannery Ship), 小林多喜二 (Kobayashi Takiji, 1903–1933), 「戦旗」 May and June 1929.
//
// Source: 青空文庫 card 1465 (https://www.aozora.gr.jp/cards/000156/card1465.html), 新字新仮名, the ZIP
// 1465_ruby_16804.zip (SHA-256 16eb0c4c83b3930818a70cefa78978b490d536de6cc52d19d30e2bcaf6b363a4), read with
// scripts/works/ja/_aozora.mjs. 底本: 「蟹工船・党生活者」新潮文庫 (1953, revised 1968; the 89th printing of 1998).
// Its 外字 all resolve through JIS X 0213, so the work needs no map of its own.
//
// Cleaning (beyond parseAozora's: ruby readings, emphasis and layout notes dropped, くの字点 as 〳〵):
// - The students' chart in 八 (発案（責任者の図）) is left out: a diagram drawn with ｜, ┐ ┌ and arrows across
//   ten indented lines, which reads as nothing once it is set as text (CHART).
// - The closing date, set flush to the foot of the page (（一九二九・三・三〇）), is left out: a passage cannot
//   end on it, and it is a dateline rather than a sentence of the work.
// - The three '×　×　×' lines are scene breaks: no passage runs across one.
//
// Lines: everything the print sets apart in an indented range (［＃ここから…字下げ］ … ［＃ここで字下げ終わり］)
// keeps its own lines: the two songs, the two notices with their signatures (浅川監督 / 雑夫長), the
// placard on the student's back, the canteen rules, the lettered list of the 附記 and its last sentence.
// Each line opens a line of its own in the passage, and the prose after the range opens one too, as the
// page has them, so '…思うべし。' / '浅川監督' / '雑夫長' / 'この大きなビラが…' never run together.
//
// Grouping: groupProse, chapter by chapter and scene by scene, with the steps of groupSection in
// scripts/works/ja/_lines.mjs (shared with 高野聖, 破戒, ドグラ・マグラ, 福翁自伝 and 放浪記). The asides the print sets
// in （…） stay whole where the sentence holding them fits on a card, as every one does (groupSections' `asides`),
// among them the narrator's note on the unions in 一, two sentences long, which groupProse would cut like any other
// text (（函館の労働組合は…死物狂いになっていた。 | 青森、秋田の組合などとも連絡をとって。――それを何より恐れていた）);
// one a passage still cut would be closed there and reopened in the next (closeAsides). The units record the marks
// added there and by groupProse as `closes` and `opens`.
//
// Labels: the ten chapters 一 … 十 as "1" … "10", and 附記, as their 中見出し name them.

import { BREAK, loadAozora, parseAozora } from "./_aozora.mjs";
import { ASIDES, cut, groupSections, markRanges } from "./_lines.mjs";

const CARD_PAGE = "https://www.aozora.gr.jp/cards/000156/card1465.html";
const ZIP = "https://www.aozora.gr.jp/cards/000156/files/1465_ruby_16804.zip";
const SHA256 = "16eb0c4c83b3930818a70cefa78978b490d536de6cc52d19d30e2bcaf6b363a4";

/** The students' chart in 八: its indented range, from the caption to the last row of arrows. */
const CHART = /^［＃ここから２字下げ］\n\u3000+発案（責任者の図）\n(?:.*\n){8}\u3000+←――――\u3000←――――\u3000←└諸君\u3000┘\n［＃ここで字下げ終わり］\n/m;
/** The closing date, set flush to the foot (地から１字上げ). */
const CLOSING_DATE = /^［＃地から１字上げ］（一九二九・三・三〇）\n/m;
/** A scene break: three ×, spaced. */
const SCENE_BREAK = /^×(?:\u3000+×){2}$/;

/** The parsed sections, with the chart and closing date left out, the ranges marked and the scene breaks found. */
export function parse(text) {
  const cleaned = cut(cut(text, CHART, "kanikosen: the chart in 八"), CLOSING_DATE, "kanikosen: the closing date");
  const { sections } = parseAozora(markRanges(cleaned));
  const labels = sections.map((s) => s.label);
  const expected = [...Array.from({ length: 10 }, (_, i) => String(i + 1)), "附記"];
  if (labels.join() !== expected.join()) throw new Error(`kanikosen: sections ${labels.join(", ")}, expected 1 … 10 and 附記`);
  return sections.map(({ label, paragraphs }) => ({ label, paragraphs: paragraphs.map((p) => (SCENE_BREAK.test(p) ? BREAK : p)) }));
}

/**
 * All passages, in reading order: [{ section, text, joinBefore?, opens?, closes? }]; `report` counts the sentences cut
 * (cutLong).
 */
export const buildUnits = (text, helpers, { onDrop, report } = {}) => groupSections(parse(text), helpers, { onDrop, cutLong: report, asides: ASIDES });

export default {
  id: "kanikosen",
  title: "蟹工船",
  englishTitle: "The Crab Cannery Ship",
  language: "ja",
  author: "小林多喜二",
  category: "novels",
  yearLabel: "1929",
  description: "函館の港を出る博光丸から、監督に抗してストライキに立ち上がる漁夫と雑夫まで、カムサツカの海の蟹工船で酷使される労働者を描いたプロレタリア小説。",
  credit: { text: "青空文庫", url: CARD_PAGE },
  books: [
    {
      title: "蟹工船",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, helpers) => {
        const dropped = [];
        const report = { sentences: 0, cuts: 0 };
        const units = buildUnits(text, helpers, { onDrop: (passage) => dropped.push(passage), report });
        console.log(
          `kanikosen: ${units.length} passages; ${report.sentences} sentences longer than a card cut in ${report.cuts} places; ` +
            `${dropped.length ? `left out ${dropped.length}: ${dropped.map((d) => `"${d.slice(0, 20)}…"`).join(", ")}` : "nothing left out"}`,
        );
        return units;
      },
    },
  ],
};

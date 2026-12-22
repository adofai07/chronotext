// 高野聖 (The Holy Man of Mount Koya), 泉鏡花 (Izumi Kyōka, 1873–1939), 「新小説」 第五年第三巻, February 1900.
//
// Source: 青空文庫 card 521 (https://www.aozora.gr.jp/cards/000050/card521.html), 新字新仮名, the ZIP
// 521_ruby_20582.zip (SHA-256 daf4c4984734e87a8375ef9aa47a2d044a86b6b6b828fb36ced0ad5c411a2486), read with
// scripts/works/ja/_aozora.mjs. 底本: 「ちくま日本文学全集　泉鏡花」筑摩書房 (1991; its 親本 「現代日本文学大系5」,
// 1972). Its 外字 all give a code point or a JIS X 0213 position, so the work needs no map of its own.
//
// Cleaning (beyond parseAozora's: ruby readings and layout notes dropped, the volunteers' ママ note on a
// doubled 」 dropped with the text kept as printed): the closing date (（明治三十三年）, set flush to the foot)
// is left out, as a dateline rather than a sentence of the story. The monk's tale is told inside 「」 and the
// speech he reports inside （…、）, as the print has them; nothing is changed there.
//
// Lines: the idiot's song (木曽の御嶽山は夏でも寒い、…) and the dharani the monk recites keep their lines, as
// the print sets them in indented ranges.
//
// Grouping: groupSections in _lines.mjs (groupProse, with the line, run-on and short-passage handling there),
// chapter by chapter. A bracketed speech stays with the quotative on the next line of the print that says it
// (（ご馳走は人参と干瓢ばかりじゃ。） / とからからと笑った), and the tale's 「, which a chapter opens and a later
// one closes, is closed and reopened by groupProse where a passage cuts it. The speech in （…） is a quotation too
// (groupSections' `asides`): it stays whole where the sentence holding it fits on a card (keepAsides: the woman's
// （いえ、それには及びませぬ、雑巾をお貸し下さいまし。ああ、…恐入りますな。）, and the monk's plea to the snake, which
// runs over two lines of the print), and a longer one (the woman's talk of the spring and of the idiot, the old
// man's two speeches on what she is) is closed where a passage cuts it and reopened in the next, inside the tale's
// 」 and 「 where groupProse closes and reopens the tale there too (…）」 | 「（…; closeAsides). The units record the
// marks added there and by groupProse as `closes` and `opens`.
//
// Labels: the 26 chapters 一 … 二十六 as "1" … "26", as their 中見出し number them.

import { loadAozora, parseAozora } from "./_aozora.mjs";
import { ASIDES, cut, groupSections, markRanges } from "./_lines.mjs";

const CARD_PAGE = "https://www.aozora.gr.jp/cards/000050/card521.html";
const ZIP = "https://www.aozora.gr.jp/cards/000050/files/521_ruby_20582.zip";
const SHA256 = "daf4c4984734e87a8375ef9aa47a2d044a86b6b6b828fb36ced0ad5c411a2486";

/** The closing date, set flush to the foot (地から１字上げ). */
const CLOSING_DATE = /^［＃地から１字上げ］（明治三十三年）\n/m;

/** The parsed chapters, with the closing date left out and the indented ranges marked. */
export function parse(text) {
  const { sections } = parseAozora(markRanges(cut(text, CLOSING_DATE, "koya-hijiri: the closing date")));
  const labels = sections.map((s) => s.label);
  if (labels.join() !== Array.from({ length: 26 }, (_, i) => String(i + 1)).join()) throw new Error(`koya-hijiri: chapters ${labels.join(", ")}, expected 1 … 26`);
  return sections;
}

/**
 * All passages, in reading order: [{ section, text, joinBefore?, opens?, closes? }]; `report` counts the sentences cut
 * (cutLong).
 */
export const buildUnits = (text, helpers, { onDrop, report } = {}) => groupSections(parse(text), helpers, { onDrop, cutLong: report, asides: ASIDES });

export default {
  id: "koya-hijiri",
  title: "高野聖",
  englishTitle: "The Holy Man of Mount Koya",
  language: "ja",
  author: "泉鏡花",
  category: "novels",
  yearLabel: "1900",
  description: "敦賀の旅籠で旅僧が語り出す飛騨越えの山道から、蛭の森を抜けた孤家で出会った妖しい婦人との一夜まで、高野の聖の若き日の怪異譚。",
  credit: { text: "青空文庫", url: CARD_PAGE },
  books: [
    {
      title: "高野聖",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, helpers) => {
        const dropped = [];
        const report = { sentences: 0, cuts: 0 };
        const units = buildUnits(text, helpers, { onDrop: (passage) => dropped.push(passage), report });
        console.log(
          `koya-hijiri: ${units.length} passages; ${report.sentences} sentences longer than a card cut in ${report.cuts} places; ` +
            `${dropped.length ? `left out ${dropped.length}: ${dropped.map((d) => `"${d.slice(0, 20)}…"`).join(", ")}` : "nothing left out"}`,
        );
        return units;
      },
    },
  ],
};

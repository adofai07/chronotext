// こころ (Kokoro), 夏目漱石 (Natsume Sōseki), serialised in the 朝日新聞 from 20 April to 11 August 1914.
//
// Source: 青空文庫 card 773 (https://www.aozora.gr.jp/cards/000148/card773.html), its 新字新仮名 text
// 773_ruby_5968.zip (https://www.aozora.gr.jp/cards/000148/files/773_ruby_5968.zip), SHA-256
// c55d7bf6c7cc5bd960ce291949f38cae9ba6a672a6142c3b9e1a9f5a159fa4c4. The 底本 is the 集英社文庫 edition (1991, 10th
// printing 1995); the volunteers corrected its misprints against 岩波書店's 漱石全集. Sōseki died in 1916, so the text is
// in the public domain in Japan, Korea and the US, and the edition adds nothing of its own to it.
//
// Cleaning is scripts/works/ja/_aozora.mjs's and nothing more: the header and the 底本 footer go, ruby keeps its base
// and drops its reading, the four 外字 resolve through JIS X 0213 (挘, 燄, 愷, 睜), and the notes are dropped: the
// headings' indentation, the three on the 底本's misprints (［＃「私に」は底本では「私は」］ …) and the two page
// breaks before 中 and 下, which fall at a heading and so end nothing a heading does not.
//
// Sections: the novel's three parts, 上　先生と私 (36 chapters), 中　両親と私 (18) and 下　先生と遺書 (56), each
// numbering its chapters from 一. A chapter is cited by its part as the text prints it and its number in Arabic digits,
// joined by a full-width space as the Japanese works join the levels of a heading ("上　先生と私　12"): the numbers
// start again in each part, so the number alone would not say where a passage is.
//
// 下 is the 先生's letter. Each of its chapters reopens the quotation with 「, as a quotation running over several
// chapters does, and only the novel's last paragraph closes it. groupProse closes the quotation at the end of a passage
// cut inside it and reopens it at the start of the next, so every passage's 「」 pair up.
//
// Grouping: groupProse, chapter by chapter. The one line it would leave out as too short for a card of its own,
// the 私's silence closing 上 30 after the 先生's long speech ("私は慰藉の言葉さえ口へ出せなかった。"), joins the
// passage before it (groupProse's `fragments: "before"`).

import { byScene } from "../../lib/scenes.mjs";
import { loadAozora, parseAozora, splitScenes } from "./_aozora.mjs";

const ZIP = "https://www.aozora.gr.jp/cards/000148/files/773_ruby_5968.zip";
const SHA256 = "c55d7bf6c7cc5bd960ce291949f38cae9ba6a672a6142c3b9e1a9f5a159fa4c4";

/** The three parts, as the text heads them, with the number of chapters in each. */
export const PARTS = [
  ["上\u3000先生と私", 36],
  ["中\u3000両親と私", 18],
  ["下\u3000先生と遺書", 56],
];

/** The section label of a chapter: its part and its number ("上　先生と私　12"). */
export const chapterLabel = (part, number) => `${part}\u3000${number}`;

/** The novel's passages, chapter by chapter; `report.dropped` lists what is still left out. */
export function buildUnits(text, { groupProse, detectQuoteStyle }, report = { dropped: [] }) {
  const { sections } = parseAozora(text);
  // Every chapter, in order, under its part: anything else means the text is not the one this module was written for.
  const expected = PARTS.flatMap(([part, count]) => Array.from({ length: count }, (_, i) => [part, String(i + 1)]));
  const found = sections.map((section) => section.path);
  if (JSON.stringify(found) !== JSON.stringify(expected)) throw new Error(`kokoro: unexpected chapters ${JSON.stringify(found.slice(0, 3))} …`);
  return sections.flatMap(({ path: [part, number], paragraphs }) => {
    const quoteStyle = detectQuoteStyle(paragraphs.join(""));
    // Scene by scene; the first passage of each scene after the first opens after a hard break (byScene).
    return byScene(splitScenes(paragraphs), (scene) => groupProse(scene, { quoteStyle, fragments: "before", onDrop: (dropped) => report.dropped.push(dropped), marks: true })).map(
      (unit) => ({ section: chapterLabel(part, number), ...unit }),
    );
  });
}

export default {
  id: "kokoro",
  title: "こころ",
  englishTitle: "Kokoro",
  language: "ja",
  author: "夏目漱石",
  category: "novels",
  yearLabel: "1914",
  description: "鎌倉の海で「先生」と出会う夏から、親友Ｋとの過去を明かす先生の遺書まで、上・中・下の三部からなる長編。",
  credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000148/card773.html" },
  books: [
    {
      title: "こころ",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, helpers) => {
        const report = { dropped: [] };
        const units = buildUnits(text, helpers, report);
        console.log(`kokoro: ${units.length} passages; ${report.dropped.length} left out as longer than a card`);
        return units;
      },
    },
  ],
};

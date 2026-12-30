// 古事記物語 (Tales from the Kojiki), 鈴木三重吉 (1882–1936): the 古事記 retold for children, chapter by chapter in
// 赤い鳥 from 1919 to 1920 and collected in two volumes (赤い鳥社, 1920).
//
// Source: 青空文庫 card 1530 (https://www.aozora.gr.jp/cards/000107/card1530.html), 新字新仮名, the ZIP pinned by
// file name and SHA-256 (ZIP). 底本: 「古事記物語」角川文庫 (1955; 改版 1980).
//
// Cleaning, besides what parseAozora does (ruby readings dropped and their bases kept, the volunteers' notes on the
// 底本's readings and slips (ママ, 底本では) dropped with the text as they give it, the header and the colophon
// left out): the songs the print sets as indented blocks ("上の瀬は瀬が早い、\n下の瀬は瀬が弱い。") keep their
// lines, and the text after a song starts a new line (LINE), as on the page; a song keeps the author's
// own gloss in brackets under it ("（おおなつかしや、…）").
//
// Passages: each chapter is grouped by groupProse with 「」 as its quotation marks, part by part, so that no
// passage runs across one of a chapter's numbered parts (一, 二 …).
//
// Sections: each of the nineteen chapters, labelled with its title ("女神の死" … "うし飼、うま飼").

import { keepBreaks, textsOf } from "../../lib/scenes.mjs";
import { BREAK, groupSceneUnits, loadAozora, parseAozora } from "./_aozora.mjs";
import { markLines, restoreLines, unindent } from "./_lines.mjs";

/** The ZIP on card 1530, with the SHA-256 it was checked against. */
export const ZIP = {
  url: "https://www.aozora.gr.jp/cards/000107/files/1530_ruby_5501.zip",
  sha256: "12f7f54f30bf19ea260e782a20db682975739a65297218af2051f59e26894122",
};

/** The chapters as the book prints them, in order. */
export const CHAPTERS = [
  "女神の死",
  "天の岩屋",
  "八俣の大蛇",
  "むかでの室、へびの室",
  "きじのお使い",
  "笠沙のお宮",
  "満潮の玉、干潮の玉",
  "八咫烏",
  "赤い盾、黒い盾",
  "おしの皇子",
  "白い鳥",
  "朝鮮征伐",
  "赤い玉",
  "宇治の渡し",
  "難波のお宮",
  "大鈴小鈴",
  "しかの群、ししの群",
  "とんぼのお歌",
  "うし飼、うま飼",
];

/** The chapters: [{ label, paragraphs }], each chapter's numbered parts run together with a scene break between them. */
export function chapters(text) {
  const { header, sections } = parseAozora(markLines(text), { raisedApart: "\u3000" });
  if (header[0] !== "古事記物語" || header[1] !== "鈴木三重吉") throw new Error(`kojiki-monogatari: the ZIP is "${header.join(" ")}"`);
  const out = [];
  for (const section of sections) {
    if (section.level === 0 || section.level > 2) throw new Error(`kojiki-monogatari: an unexpected heading: ${section.path.join(" > ") || "(none)"}`);
    const label = section.path[0];
    const paragraphs = section.paragraphs.map(unindent);
    if (out.at(-1)?.label === label) out.at(-1).paragraphs.push(BREAK, ...paragraphs);
    else out.push({ label, paragraphs });
  }
  const labels = out.map((c) => c.label);
  if (labels.join("|") !== CHAPTERS.join("|")) throw new Error(`kojiki-monogatari: the chapters are ${labels.join(", ")}`);
  return out;
}

/** All passages in reading order: [{ section, text, joinBefore? }]. `onDrop(text)` hears of a sentence left out. */
export function buildUnits(text, { groupProse, renderUnits }, { onDrop } = {}) {
  return chapters(text).flatMap(({ label, paragraphs }) => {
    const passages = groupSceneUnits(groupProse, paragraphs, { quoteStyle: "corner", onDrop });
    return keepBreaks(passages, renderUnits(textsOf(passages), restoreLines)).map((unit) => ({ section: label, ...unit }));
  });
}

export default {
  id: "kojiki-monogatari",
  title: "古事記物語",
  englishTitle: "Tales from the Kojiki",
  language: "ja",
  author: "鈴木三重吉",
  category: "fairy-tales-kids",
  yearLabel: "1919–1920",
  description: "「女神の死」から「うし飼、うま飼」まで、国生みの神々から天皇たちの代までの古事記を子どもに語り直した十九の物語。",
  credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000107/card1530.html" },
  books: [
    {
      title: "古事記物語",
      load: (helpers) => loadAozora(helpers, ZIP.url, ZIP.sha256),
      units: (text, helpers) => {
        const dropped = [];
        const units = buildUnits(text, helpers, { onDrop: (t) => dropped.push(t) });
        console.log(`kojiki-monogatari: ${units.length} passages; left out ${dropped.length} sentence(s) longer than a card or too short to stand alone`);
        return units;
      },
    },
  ],
};

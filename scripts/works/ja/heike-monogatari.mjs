// 平家物語 (The Tale of the Heike), 作者不詳 (13th century), in 尾崎士郎's modern translation, 現代語訳 平家物語
// (平凡社「世界名作全集 39」, 1960).
//
// Rights: the tale is anonymous and medieval, and its translator, 尾崎士郎, died in 1964, so the translation is in the
// public domain in Japan (since 2015), and so in Korea (Copyright Act Art. 3(4)). Published in 1960, its US
// copyright was restored in 1996 and runs to the end of 2055; it is served under the exception the README records,
// and taken down if a rights holder objects.
//
// Source: 青空文庫, one card per volume under 作者不詳 (https://www.aozora.gr.jp/cards/001529/card60756.html …),
// 新字新仮名: 第一巻 to 第十二巻 and 灌頂の巻, thirteen ZIPs pinned by file name and SHA-256 (VOLUMES). The cards
// were not numbered in volume order (60756, 60803–60806, 60802, 60798–60801, 60795, 60797, 60796), so VOLUMES
// names each volume as its header does and the module checks it. 底本: 「現代語訳 平家物語（上）（下）」岩波現代
// 文庫 (2015), 親本 the 1960 平凡社 edition. The 解説 card (60807) is a commentary on the tale, and is not read.
//
// Cleaning, besides what parseAozora does (ruby readings dropped and their bases kept, the notes, the header and
// the colophon left out; the volunteers' ［＃「…」はママ］ notes go, and the text stays as printed):
// - Three headings carry the classical episode's name, or a gloss, beside them on the same line: 序詞 （祇園精舎）,
//   飈 （つむじ風）, 大原入 （女院御出家）. It comes out as a paragraph of its own and is put back in the label.
// - The print sets the tale's poems (each waka on two lines, its lower half indented), 今様 and sutra verses, and the
//   date and signature lines of letters, as indented lines; each keeps a line of its own in a passage, and the
//   text after it starts a new line (LINE), as on the page: "…居間の障子に一首の歌をかきつけた。" and then
//   "もえ出るもかるるも同じ野辺の草\nいずれか秋にあわではつべき\n今は得意絶頂の仏さま、…". A date and the
//   sender set apart on one line (［＃地から１字上げ］ in "治承四年五月十八日［＃地から１字上げ］大衆一同」") are
//   kept apart by a full-width space (治承四年五月十八日　大衆一同」), which parseAozora puts there (its `raisedApart`).
// - The names the print gives in small type in the poems that play on them stay as printed, in brackets
//   ("よなきすとただもり（忠盛）たてよ末の代に").
//
// Passages: each episode is grouped by groupProse with 「」 as its quotation marks. No sentence is longer than a
// card. The one sentence too short to stand alone that does not fit the passage before it ("当寺の危急存亡の秋、
// 破滅のときである。", in the letter of 第四巻's 山門への牒状) opens the passage after it, which goes on with the
// letter (groupProse's `fragments: "next"`). Nothing is left out: the build stops if anything is.
//
// Sections: the 序詞 first, then each episode labelled with its volume and its heading as printed, separated by a
// full-width space ("第一巻　殿上の闇討" … "灌頂の巻　大原御幸"); the few paragraphs between 第一巻's own heading
// and its first episode are "第一巻".

import { keepBreaks, textsOf } from "../../lib/scenes.mjs";
import { groupSceneUnits, loadAozora, parseAozora } from "./_aozora.mjs";
import { markLines, restoreLines, unindent } from "./_lines.mjs";

const FILES = "https://www.aozora.gr.jp/cards/001529/files/";

/** The volumes in order: [card, ZIP file name, SHA-256 of the ZIP, the volume as its header names it]. */
export const VOLUMES = [
  [60756, "60756_ruby_74753.zip", "8f655a7d376e1a9af83d74307c80f76dc76803e3f5d67c46d398f580281dfcc6", "第一巻"],
  [60803, "60803_ruby_74890.zip", "25060151d39fc4ca7daf392920c5373d5233b6735826ceb769b5cb3ce58b5dca", "第二巻"],
  [60804, "60804_ruby_75123.zip", "9cbcfd1e59f5928327786cf5e88a5e22e7b5813d8a19aca9f7ea7e157e7b5b49", "第三巻"],
  [60805, "60805_ruby_75265.zip", "c21590293d561a0fce81b0707278e84c2e8945e53686999171bdd915be66521b", "第四巻"],
  [60806, "60806_ruby_75424.zip", "766f8e6c5028a702ef72adbc88d07596e14f199f3b30ae9a5856787ef8c97a22", "第五巻"],
  [60802, "60802_ruby_75621.zip", "bacd675a692efd8d801e6809a3bb07e2da9d9e44c229fbb3b6d06a9a8965586c", "第六巻"],
  [60798, "60798_ruby_75858.zip", "2bc56e73456e9a14a08f6e4eb153d057e8287122402d02e2b369d83aac90135f", "第七巻"],
  [60799, "60799_ruby_76025.zip", "82aa467871f7e609813350164a3d907a9fb88e7c3b0e670e9c97f207f15c3c2d", "第八巻"],
  [60800, "60800_ruby_76200.zip", "15acd136ab3970090baa053f5944ccd273dd1b971399356a8c3547a2c59f42ef", "第九巻"],
  [60801, "60801_ruby_76362.zip", "98238f63a4d748030d898267a22ecdfe7b9390ab3585d779c7f3bfdc76209716", "第十巻"],
  [60795, "60795_ruby_76479.zip", "6f88cde96533864543869d7b8ac391b3881fce6834af8b6e668878c54f49e3ac", "第十一巻"],
  [60797, "60797_ruby_76719.zip", "d1c211c615ee9bbd972a4c30a13490785138ef91c83152205f6d490ccbd6f8e0", "第十二巻"],
  [60796, "60796_ruby_76744.zip", "81407c30c4f9fc50ef0c739887821a9e50a145a0b19ef7b2bbf6bea8ab5eafa5", "灌頂の巻"],
].map(([card, file, sha256, volume]) => ({ card, file, sha256, volume }));

/** The headings printed with a name in brackets beside them, which the label takes back. */
export const BRACKETED = { 序詞: "（祇園精舎）", 飈: "（つむじ風）", 大原入: "（女院御出家）" };

/** One volume's sections: [{ label, paragraphs }], its text cleaned. */
export function volumeSections(volume, text) {
  const { header, sections } = parseAozora(markLines(text), { raisedApart: "\u3000" });
  if (header[0] !== "現代語訳\u3000平家物語" || header[1] !== volume.volume) throw new Error(`heike-monogatari: card ${volume.card} is "${header.slice(0, 2).join(" ")}", expected ${volume.volume}`);
  return sections.map((section) => {
    if (section.level === 0) throw new Error(`heike-monogatari: ${volume.volume} has text before its first heading`);
    let paragraphs = section.paragraphs.map(unindent);
    const { heading } = section;
    let label = heading;
    if (Object.hasOwn(BRACKETED, heading)) {
      if (paragraphs[0] !== BRACKETED[heading]) throw new Error(`heike-monogatari: ${heading} is not followed by ${BRACKETED[heading]}`);
      label += BRACKETED[heading];
      paragraphs = paragraphs.slice(1);
    }
    // The 序詞 stands before the 第一巻; every other section is its volume's, as is 第一巻's own heading.
    if (heading !== "序詞" && heading !== volume.volume) label = `${volume.volume}\u3000${label}`;
    if (section.path.length > 1 && section.path[0] !== volume.volume) throw new Error(`heike-monogatari: ${label} is under ${section.path[0]}`);
    return { label, paragraphs };
  });
}

/** Every volume's ZIP, in order, as text. */
async function loadVolumes(helpers) {
  const texts = [];
  for (const volume of VOLUMES) texts.push(await loadAozora(helpers, `${FILES}${volume.file}`, volume.sha256));
  return texts;
}

/** All passages in reading order: [{ section, text, joinBefore? }]. `onDrop(text)` hears of a passage left out. */
export function buildUnits(texts, { groupProse, renderUnits }, { onDrop } = {}) {
  if (texts.length !== VOLUMES.length) throw new Error(`heike-monogatari: ${texts.length} volumes`);
  const sections = VOLUMES.flatMap((volume, i) => volumeSections(volume, texts[i]));
  const labels = sections.map((s) => s.label);
  if (new Set(labels).size !== labels.length) throw new Error("heike-monogatari: two sections share a label");
  return sections.flatMap(({ label, paragraphs }) => {
    const passages = groupSceneUnits(groupProse, paragraphs, { quoteStyle: "corner", fragments: "next", onDrop });
    return keepBreaks(passages, renderUnits(textsOf(passages), restoreLines)).map((unit) => ({ section: label, ...unit }));
  });
}

export default {
  id: "heike-monogatari",
  title: "平家物語",
  englishTitle: "The Tale of the Heike",
  language: "ja",
  author: "作者不詳（尾崎士郎訳）",
  category: "plays-epics",
  yearLabel: "13世紀 / 1960",
  description: "序詞「祇園精舎」から灌頂の巻「大原御幸」まで、平家一門の栄華と源平の合戦、壇の浦での滅亡を語る十二巻と灌頂の巻の現代語訳。",
  credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/001529/card60756.html" },
  books: [
    {
      title: "平家物語",
      load: loadVolumes,
      units: (texts, helpers) => {
        const dropped = [];
        const units = buildUnits(texts, helpers, { onDrop: (text) => dropped.push(text) });
        // No sentence is longer than a card, and the one short line opens the passage after it: nothing may be left out.
        if (dropped.length) throw new Error(`heike-monogatari: groupProse left out ${dropped.length} passage(s), e.g. "${dropped[0].slice(0, 40)}"`);
        console.log(`heike-monogatari: ${units.length} passages; nothing left out`);
        return units;
      },
    },
  ],
};

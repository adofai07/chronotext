// 三国志 (Romance of the Three Kingdoms), 吉川英治 (1892–1962): his retelling of the 三国志演義 and the 通俗三国志,
// serialised in the 中外商業新報 and other papers from 1939 to 1943.
//
// Rights: 吉川英治 died in 1962, so the text is in the public domain in Japan (since 2013), and so in Korea (Copyright
// Act Art. 3(4)). Serialised in 1939–1943, its US copyright was restored in 1996 and runs to the end of 2038 at the
// latest; it is served under the exception the README records, and taken down if a rights holder objects.
//
// Source: 青空文庫, one card per volume under 吉川英治 (https://www.aozora.gr.jp/cards/001562/card52409.html …
// card52420.html), 新字新仮名: the author's 序, the ten 巻 from 桃園の巻 to 五丈原の巻, and 篇外余録, twelve ZIPs
// pinned by file name and SHA-256 (VOLUMES). 底本: 「三国志」（一）–（八）吉川英治歴史時代文庫, 講談社 (1989).
//
// Cleaning, besides what parseAozora does (ruby readings dropped and their bases kept, the 返り点 of the 漢文
// dropped as reading aids, the notes, the header and the colophon left out):
// - The rows of × that the print sets between scenes are scene breaks: no passage runs across one, nor across one
//   of a chapter's numbered parts.
// - The author's signature under the 序 ("著者", set flush with the foot of the page) is left out.
// - The proclamations, letters, edicts and poems the print sets as indented blocks keep their lines, and the text
//   after them starts a new line (LINE), as on the page: "見ると――\n遍く天下に義勇の士を募る\nという布告の文で
//   あった。"; so do a letter's signature lines, set flush with the foot. A block longer than a card (the roster of
//   the army in 出師の表) goes on in a new paragraph, so it is cut between its lines rather than left out.
// - NFC folds 凞 (U+FA15, 篇外余録) to U+51DE, as it folds every compatibility ideograph.
//
// Passages: each chapter is grouped by groupProse with 「」 as its quotation marks, part by part and scene by
// scene. No sentence is longer than a card. The eight lines too short to stand alone that do not fit the passage
// before them, short replies (「……なるほど」) and the lines that say who speaks next, as 吉川 puts the speaker
// before the speech (「お黙りなさい！」孔明は、叱っていう。), open the passage after them (groupProse's
// `fragments: "next"`). Nothing is left out: the build stops if anything is.
// 吉川 sets a character's unspoken thoughts, a letter read and a song chanted in （…）, which groupProse would cut
// like any other text ("…（――蒼天スデニ死ス。" | "黄夫マサニ立ツベシ）と唄った後では…"): each stays whole where the
// sentence holding it fits on a card (keepAsides in _lines.mjs), with the paragraph after it when that opens on the
// quotative that says it (（ここはもうよいから、…援けにゆけ） / という朱雋の命令には). The one longer than a card,
// the counsel of 呉's ministers for peace in 尉霊大望, is closed where a passage cuts it and reopened in the next
// (closeAsides). The units record the marks added there and by groupProse as `closes` and `opens`.
//
// Books and sections: each volume is a book, titled as its card ("序", "桃園の巻" … "五丈原の巻", "篇外余録"); each
// chapter, a 大見出し with its numbered parts (一, 二 …), is a section labelled with its title ("黄巾賊", "白面郎
// 「曹操」"). The 序 has no chapters, and is labelled "序".

import { keepBreaks, textsOf } from "../../lib/scenes.mjs";
import { BREAK, groupSceneUnits, loadAozora, parseAozora } from "./_aozora.mjs";
import { LINE, closeAsides, keepAsides, markLines, restoreLines, showAsides, unindent } from "./_lines.mjs";

const FILES = "https://www.aozora.gr.jp/cards/001562/files/";

/** The volumes in order: [card, ZIP file name, SHA-256 of the ZIP, the volume as its header names it]. */
export const VOLUMES = [
  [52409, "52409_ruby_51058.zip", "d385dbb8a8bcc5b9074854439acc6cf623ef5e52ff676cd6d0c71c2165e435ba", "序"],
  [52410, "52410_ruby_51060.zip", "af4adbac4e0b3f0e5168dbfe59f02175ffad8f415c6c0fb024a7562dbcac20c3", "桃園の巻"],
  [52411, "52411_ruby_50077.zip", "ad69726d5c97915f21b80383433273832ddb5c29c067840f05bc779ba4043871", "群星の巻"],
  [52412, "52412_ruby_50316.zip", "59c48db93cef8f4d855a0ebb6029ef0a4053398cb16d8f820d12c834a26f8022", "草莽の巻"],
  [52413, "52413_ruby_50406.zip", "07374946b60853779c601dc53ed881b21cf8c5e7c671f824defa2017eee4f8aa", "臣道の巻"],
  [52414, "52414_ruby_50488.zip", "e49d41a0ad7715ae05ee317d43abb92ef60a70a06eb7d622aaa624e9e490fb72", "孔明の巻"],
  [52415, "52415_ruby_50559.zip", "dd50b31bbfafb49beb0f5d9796fa735235190086afb06f2ff144c22c2704d35f", "赤壁の巻"],
  [52416, "52416_ruby_50636.zip", "94b099535c3550567fd9d62607b1d8da1404a771f6e797e16d69f15414e2b5f0", "望蜀の巻"],
  [52417, "52417_ruby_50818.zip", "83aa599af3607864638afe4d1ab3c52f5bec0ba46eeeaa8c88f7e5b2f0e91204", "図南の巻"],
  [52418, "52418_ruby_50895.zip", "43e1c1c7a3c268960b5e66b80f0197a7593f617938c81032d1c516206b5fac96", "出師の巻"],
  [52419, "52419_ruby_51044.zip", "0dabea2dff246c3927ad2e35a6339104a873023d9c52cb655512b32eb729e217", "五丈原の巻"],
  [52420, "52420_ruby_51054.zip", "5c5018e2e82291f1f368f463e47baf1facbda0aeb549f83c3df25521e6afeabd", "篇外余録"],
].map(([card, file, sha256, volume]) => ({ card, file, sha256, volume }));

/** A row of × between scenes (the ○ on the 黄巾 placard in 流行る童歌 is text, inside its block). */
const SCENE_BREAK = /^×(?:\u3000+×)*$/;
/** The signature under the 序. */
const SIGNATURE = "著者";

/**
 * One volume's chapters: [{ label, paragraphs }], each chapter's numbered parts run together with a scene break
 * between them, and the rows of × as scene breaks.
 */
export function volumeChapters(volume, text) {
  const { header, sections } = parseAozora(markLines(text), { raisedApart: "\u3000" });
  if (header[0] !== "三国志" || header[1] !== volume.volume) throw new Error(`sangokushi: card ${volume.card} is "${header.slice(0, 2).join(" ")}", expected ${volume.volume}`);
  const chapters = [];
  for (const section of sections) {
    const paragraphs = section.paragraphs.map((p) => {
      const line = unindent(p);
      return SCENE_BREAK.test(line.replace(/^\u001F/, "")) ? BREAK : line;
    });
    // The 序 has no headings; every other volume has its chapters (大見出し) and their parts (中見出し) only.
    const label = section.level === 0 ? volume.volume : section.path[0];
    if (section.level === 0 ? volume.volume !== "序" : section.level > 2 || (section.level === 2 && section.path.length !== 2)) {
      throw new Error(`sangokushi: ${volume.volume} has an unexpected heading: ${section.path.join(" > ") || "(none)"}`);
    }
    if (chapters.at(-1)?.label === label) chapters.at(-1).paragraphs.push(BREAK, ...paragraphs);
    else if (chapters.some((c) => c.label === label)) throw new Error(`sangokushi: ${volume.volume} has two chapters "${label}"`);
    else chapters.push({ label, paragraphs });
  }
  if (volume.volume === "序") {
    const paragraphs = chapters[0].paragraphs;
    if (paragraphs.at(-1) !== LINE + SIGNATURE) throw new Error("sangokushi: the 序 does not end with its signature");
    paragraphs.pop();
  }
  return chapters;
}

/** A grouped passage as a card shows it: its line marks as line breaks, and the sentence marks keepAsides hid put back. */
const render = (text) => showAsides(restoreLines(text));

/**
 * One volume's passages, in reading order: [{ section, text, joinBefore?, opens?, closes? }]. `onDrop(text)` hears of
 * a passage left out.
 */
export function volumeUnits(volume, text, { groupProse, renderUnits }, { onDrop } = {}) {
  return volumeChapters(volume, text).flatMap(({ label, paragraphs }) => {
    const kept = keepAsides(paragraphs);
    const passages = groupSceneUnits(groupProse, kept, { quoteStyle: "corner", fragments: "next", onDrop });
    return closeAsides(keepBreaks(passages, renderUnits(textsOf(passages), render)), kept, `sangokushi: ${volume.volume} ${label}`, { render }).map((unit) => ({ section: label, ...unit }));
  });
}

export default {
  id: "sangokushi",
  title: "三国志",
  englishTitle: "Romance of the Three Kingdoms",
  language: "ja",
  author: "吉川英治",
  category: "novels",
  yearLabel: "1939–1943",
  description: "黄巾の乱の世に劉備・関羽・張飛が桃園で義を結ぶ日から、五丈原での諸葛孔明の死を経て、三国が晋一国となるまで、後漢末の群雄の興亡を描く長編。",
  credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/001562/card52409.html" },
  books: VOLUMES.map((volume) => ({
    title: volume.volume,
    load: (helpers) => loadAozora(helpers, `${FILES}${volume.file}`, volume.sha256),
    units: (text, helpers) => {
      const dropped = [];
      const units = volumeUnits(volume, text, helpers, { onDrop: (t) => dropped.push(t) });
      // No sentence is longer than a card, and every short line opens the passage after it: nothing may be left out.
      if (dropped.length) throw new Error(`sangokushi: ${volume.volume}: groupProse left out ${dropped.length} passage(s), e.g. "${dropped[0].slice(0, 40)}"`);
      return units;
    },
  })),
};

// 走れメロス (Run, Melos!), 太宰治 (Dazai Osamu, 1909–1948), first printed in 新潮, May 1940.
//
// Source: 青空文庫 card 1567 (https://www.aozora.gr.jp/cards/000035/card1567.html), 新字新仮名, the ZIP
// 1567_ruby_4948.zip, pinned by its SHA-256 and read with scripts/works/ja/_aozora.mjs. 底本: 太宰治全集 3 (ちくま
// 文庫, 1988), from the 筑摩全集類聚版 太宰治全集 (1975–1976).
//
// Rights: 太宰治 died in 1948, so the text is in the public domain in Japan (since 1999), and so in Korea (Copyright
// Act Art. 3(4)). Published in 1940, its US copyright was restored in 1996 and runs to the end of 2035; it is
// served under the exception the README records, and taken down if a rights holder objects.
//
// Cleaning: parseAozora's, which keeps each ruby base and drops its reading and leaves out the header and the
// colophon; the text has no 外字. The author's note on his sources, set flush right under the last line
// ("（古伝説と、シルレルの詩から。）"), is left out with the other apparatus around the story: it is not part of the
// tale, and joined to the last passage it would follow "勇者は、ひどく赤面した。".
//
// Passages: at the usual size the story would come to only about 110 passages, so it is grouped as the built-in short
// tales are (TALE_CHUNKS in scripts/build-books.mjs: one or two sentences a passage, which groupProse scales for
// Japanese to about 30–75 characters), a short tale for the corpus tests (SHORT_TALES in src/data/books.test.ts).
// Melos's farewell to his sister runs on from its lead-in (…花嫁に近寄り、「おめでとう。…」), 252 characters together,
// longer than that profile's longest passage (240 characters in Japanese), so the profile's limit is raised to a
// card's (325), and the lead-in stays with the speech it introduces rather than ending a passage mid-sentence.
//
// Sections: the story has no parts, so, as for the English short tales, each passage is cited by the stage of the
// story it falls in, the passages divided into five equal runs: 冒頭, 序盤, 中盤, 終盤, 結末 (TALE_STAGES in
// scripts/lib/corpus-rules.mjs, the Japanese for the English tales' Beginning, Early, Middle, Late, Finale).

import { TALE_STAGES } from "../../lib/corpus-rules.mjs";
import { loadAozora, parseAozora } from "./_aozora.mjs";

const ZIP = "https://www.aozora.gr.jp/cards/000035/files/1567_ruby_4948.zip";
const SHA256 = "7f533fd6085370c83c5f7960329b7afb62dce1003960f500a3edf9ede673a50e";

/**
 * The built-in short tales' profile (TALE_CHUNKS in scripts/build-books.mjs), which groupProse scales for Japanese,
 * with its longest passage raised to a card's (groupProse's own hardMax) so that the farewell keeps its lead-in.
 */
const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 650 };
/** The stage of the story a passage falls in: the passages in five equal runs (stageOf in scripts/build-books.mjs). */
const stageOf = (i, total) => TALE_STAGES.ja[Math.floor((i * TALE_STAGES.ja.length) / total)];
/** The author's note on his sources, the text's last line. */
const SOURCE_NOTE = "（古伝説と、シルレルの詩から。）";

/** The story's paragraphs, without the source note. */
export function storyParagraphs(text) {
  const { header, sections } = parseAozora(text);
  if (header.join("/") !== "走れメロス/太宰治") throw new Error(`hashire-merosu: unexpected header ${header.join("/")}`);
  if (sections.length !== 1) throw new Error(`hashire-merosu: expected no headings, found ${sections.length - 1}`);
  const paragraphs = sections[0].paragraphs;
  if (paragraphs.at(-1) !== SOURCE_NOTE) throw new Error(`hashire-merosu: the last line is "${paragraphs.at(-1)}", not the source note`);
  return paragraphs.slice(0, -1);
}

export default {
  id: "hashire-merosu",
  title: "走れメロス",
  englishTitle: "Run, Melos!",
  language: "ja",
  author: "太宰治",
  category: "novels",
  yearLabel: "1940",
  description: "「メロスは激怒した。」から、刑場へ駆け戻って緋のマントに赤面するまで、人質の友のために走る牧人メロスの物語。",
  credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/000035/card1567.html" },
  books: [
    {
      title: "走れメロス",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, { groupProse }) => {
        const dropped = [];
        const passages = groupProse(storyParagraphs(text), { ...TALE_CHUNKS, onDrop: (t) => dropped.push(t) });
        // No sentence is longer than a card, and every fragment finds a neighbour: nothing may be left out.
        if (dropped.length) throw new Error(`hashire-merosu: groupProse left out ${dropped.length} passage(s), e.g. "${dropped[0].slice(0, 40)}"`);
        return passages.map((passage, i) => ({ section: stageOf(i, passages.length), text: passage }));
      },
    },
  ],
};

// 竹取物語 (The Tale of the Bamboo Cutter), 作者不詳, of the 9th or early 10th century: the oldest of the 物語.
//
// Source: Japanese Wikisource, 竹取物語 (國民文庫) at revision 247867 (2026-11-19), read with
// scripts/works/ja/_wikisource.mjs (wsRevision, cached as .cache/web/ja/ws/rev-247867.json). The text is that of
// the 國民文庫 (國民文庫刊行會), in its own spelling (旧字旧仮名), imported to Wikisource from 日本古典文学テキスト,
// in nine numbered parts.
//
// Cleaning: cleanJaWikitext takes out the page furniture (the header, the other-versions box, the licence, the
// categories) and keeps each ruby's base ({{r|裳着|もぎ}} → 裳着) and the くの字点 ({{く}} → 〳〵). Two things of the
// transcription's own go too: its "（＊ママ）" after "教へさせたもふ", which marks the spelling as the edition's
// (REMARK), and the closing "竹取物語　了" (END). One slip is put right (ERRATA): a quotation inside かぐや姫's
// speech that opens with 「 and closes with 』 opens with 『, as the closing mark has it.
//
// The poems, each a paragraph of its own (a tanka of 31 syllables, unpunctuated), keep a line of their own in a
// passage, and the text after one starts a new line (LINE): "…ひろげて見れば、\n海山のみちにこゝろをつくしはて
// みいしの鉢のなみだながれき\nかぐや姫、「光やある。」と見るに、…".
//
// Passages: each part is grouped by groupProse with 「」 as its quotation marks. A passage may end on a poem, which
// is not punctuated: the work's passages end by PASSAGE_END, on a sentence or on a poem, and the module checks that
// each such passage ends on one of the poems.
//
// Sections: the parts as Wikisource numbers them, "1" to "9".

import { sentenceEndFor } from "../../lib/corpus-rules.mjs";
import { LINE, restoreLines } from "./_lines.mjs";
import { cleanJaWikitext, jaParagraphs, wsRevision } from "./_wikisource.mjs";
import { applyErrata } from "../ko/_ko-text.mjs";

/** The pinned revision of 竹取物語 (國民文庫). */
export const REVISION = { revid: 247867, title: "竹取物語 (國民文庫)" };

/** The transcription's remark on the edition's spelling, left out (it occurs once). */
const REMARK = ["峰にてすべきやう教へさせたもふ（＊ママ）。", "峰にてすべきやう教へさせたもふ。"];
/**
 * A slip in the transcription, put right: かぐや姫 quotes what she would have the suitors told, 『五人の中に…
 * 「御志勝りたり。」とて仕うまつらん。』, inside her own speech, and the quotation that closes with 』 opens with
 * 「 in the transcription.
 */
const ERRATA = [["は知らん。「五人の中に", "は知らん。『五人の中に"]];
/** The line that closes the text. */
const END = "竹取物語\u3000了";
const PARTS = 9;

/** A poem: a paragraph with no punctuation and no quotation mark, of a tanka's length. */
const isPoem = (paragraph) => /^[^、。「」『』！？]{20,40}$/.test(paragraph);

/** A passage that ends a sentence, as the corpus rule has it for Japanese (sentenceEndFor in scripts/lib/corpus-rules.mjs). */
const SENTENCE_END = new RegExp(`(?:${sentenceEndFor("ja").source})$`, "u");
/**
 * Where a passage may end: after a sentence (SENTENCE_END), or on a poem on a line of its own, which is not
 * punctuated. For the corpus tests' OWN_ENDINGS and
 * `node scripts/check-book.mjs taketori-monogatari --lang=ja --short --ends=<PASSAGE_END.source>`.
 */
export const PASSAGE_END = new RegExp(`${SENTENCE_END.source}|(?:^|\\n)[^\\n、。「」『』！？]{20,40}$`, "u");

/** What opens a paragraph that carries on the poem before it: a quotative (とてかへしいだす, との給ふ, とぞありける). */
const QUOTATIVE = /^(?:と|など)/;

/**
 * The nine parts: [{ label, paragraphs }]. A poem keeps a line of its own (LINE before it), and so does the text
 * after it. A poem stays in one paragraph with the words that lead into it ("…うち歎きてよめる、") and with a
 * quotative after it ("との給ふ。"), so that no passage ends on a lead-in whose poem went to the next.
 */
export function parts(wikitext) {
  const paragraphs = jaParagraphs(cleanJaWikitext(applyErrata(wikitext, [REMARK, ...ERRATA], "taketori-monogatari")));
  if (paragraphs.at(-1) !== END) throw new Error(`taketori-monogatari: the text does not end with ${END}`);
  const out = [];
  let afterPoem = false;
  for (const p of paragraphs.slice(0, -1)) {
    if (/^\d+$/.test(p)) {
      if (Number(p) !== out.length + 1) throw new Error(`taketori-monogatari: part ${p} is out of order`);
      out.push({ label: p, paragraphs: [] });
      afterPoem = false;
      continue;
    }
    const part = out.at(-1);
    if (!part) throw new Error(`taketori-monogatari: text before part 1: ${p.slice(0, 40)}`);
    const poem = isPoem(p);
    const previous = part.paragraphs.length - 1;
    if ((poem && /、$/.test(part.paragraphs[previous] ?? "")) || (afterPoem && QUOTATIVE.test(p))) part.paragraphs[previous] += LINE + p;
    else part.paragraphs.push(poem || afterPoem ? LINE + p : p);
    afterPoem = poem;
  }
  if (out.length !== PARTS) throw new Error(`taketori-monogatari: ${out.length} parts, expected ${PARTS}`);
  return out;
}

/**
 * All passages in reading order: [{ section, text, joinBefore? }]. `onDrop(text)` hears of a sentence left out.
 * Throws when a passage ends neither on a sentence nor on a poem, which PASSAGE_END would take for one.
 */
export function buildUnits(wikitext, { groupProse, renderUnits }, { onDrop } = {}) {
  const units = parts(wikitext).flatMap(({ label, paragraphs }) => {
    const passages = groupProse(paragraphs, { quoteStyle: "corner", onDrop, marks: true });
    return renderUnits(passages, restoreLines).map((unit) => ({ section: label, ...unit }));
  });
  for (const { text } of units) {
    if (!SENTENCE_END.test(text) && !isPoem(text.slice(text.lastIndexOf("\n") + 1))) throw new Error(`taketori-monogatari: a passage ends inside a sentence: "…${text.slice(-40)}"`);
  }
  return units;
}

export default {
  id: "taketori-monogatari",
  title: "竹取物語",
  englishTitle: "The Tale of the Bamboo Cutter",
  language: "ja",
  author: "作者不詳",
  category: "novels",
  yearLabel: "9–10世紀",
  description: "竹取の翁がかぐや姫を竹の中に見つける話から、五人の貴公子と帝の求婚を経て、月へ帰った姫の不死の薬を富士の山で焼くまで、現存する日本最古の物語。",
  books: [
    {
      title: "竹取物語",
      load: async (helpers) => (await wsRevision(helpers, REVISION.revid, { title: REVISION.title })).content,
      units: (wikitext, helpers) => {
        const dropped = [];
        const units = buildUnits(wikitext, helpers, { onDrop: (t) => dropped.push(t) });
        console.log(`taketori-monogatari: ${units.length} passages; left out ${dropped.length} sentence(s) longer than a card or too short to stand alone`);
        return units;
      },
    },
  ],
};

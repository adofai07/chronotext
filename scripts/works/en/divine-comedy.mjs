// The Divine Comedy, Dante Alighieri, in Henry Wadsworth Longfellow's translation (1867): Project
// Gutenberg #1004, "Divine Comedy, Longfellow's Translation, Complete".
//
// Three books, Inferno, Purgatorio and Paradiso, with the hundred cantos ("Inferno: Canto I" in the
// source) as their sections. Longfellow translated line for line, in unrhymed tercets: every canto is
// its tercets and a closing line, 3n + 1 lines, and the three canticles have Dante's 4,720, 4,755 and
// 4,758 lines. A passage keeps the lines ("\n") and sets the tercets apart as the edition does, as
// stanzas ("\n\n"); the work's joiner is "\n\n" too, so where the boundary review joins two passages
// their tercets stay apart. Each passage cites its lines (suffix "1–6": "Canto I · 1–6"), which the
// reader shows in its gutter (format "verse").
//
// Left out: the contents, the appendix (Longfellow's six sonnets on the Divine Comedy) and, in
// Purgatorio XXVI, the footnote translating Arnaut Daniel's Provençal, with its mark; his eight
// lines (140–147) stay in Provençal, as Longfellow printed them.
//
// Errata: collated line by line with the 1867 print (the Boston edition's scans,
// archive.org/details/divinecomedydant01dant, …02dant and …03dant), the transcription has eighteen
// slips: misread words ("Her eyes where shining", "Thou art o’ertakern", "thine eves"), two lines
// opening in lower case where every line has a capital, and lines that do not parse ("the high rock
// graze", "Gabriel and Michael represent" for "represents"). LINE_ERRATA gives the print's lines. Its
// other readings are kept where the transcription's read as English ("The ladies seven" for "The
// maidens seven"): Longfellow revised the translation, and the transcription spells as the London
// edition does ("honour", "colour"), not as the Boston one.
//
// Passages are about two tercets. A passage ends where a sentence does (. ! ?) once it has 200
// characters, or where a clause does (; : —) rather than pass 320; a sentence running on past that is
// kept whole up to 600 characters, and a longer one is cut after its last full stop, else clause, else
// comma. The closing line of a canto stays with the tercet before it. Speeches run over many tercets
// with one pair of quotation marks: a passage ending inside one closes it (”) and the next reopens it
// (“), and the units list those marks (`closes`, `opens`) so the boundary review drops them again.

import { quoteDepthAfter } from "../../lib/chunker.mjs";

const CANTO = /^(Inferno|Purgatorio|Paradiso): Canto ([IVXL]+)$/;
/** Lines per canticle, as in Dante. */
const LINES = { Inferno: 4720, Purgatorio: 4755, Paradiso: 4758 };

/** Passage budgets, in characters (newlines included). */
const VERSE = { min: 200, max: 320, quoteMax: 480, sentenceMax: 600 };

/** How strongly a tercet ends: 3 a sentence, 2 a clause, 1 a phrase, 0 mid-sentence (the next tercet runs on). */
const pause = (text) => (/[.!?…][’”)]*$/.test(text) ? 3 : /[;:—][’”)]*$/.test(text) ? 2 : /,[’”)]*$/.test(text) ? 1 : 0);

/** The print's lines where the transcription slips: [transcription, print], each a whole line, found once. */
const LINE_ERRATA = [
  ["Her eyes where shining brighter than the Star;", "Her eyes were shining brighter than the Star;"], // Inferno II 55
  ["That tremble made the everlasting air.", "That tremulous made the everlasting air."], // Inferno IV 27
  ["We therefore on the right side descended,", "We therefore on the right-hand side descended,"], // Inferno XVII 31
  ["Therefore he moved, and cried: “Thou art o’ertakern.”", "Therefore he moved, and cried: “Thou art o’ertaken.”"], // Inferno XXII 126
  ["Turned to the left, and a crossbow-shot oft", "Turned to the left, and a crossbow-shot off"], // Inferno XXXI 83
  ["of Montaperti, why dost thou molest me?”", "Of Montaperti, why dost thou molest me?”"], // Inferno XXXII 81
  ["Who oped Faenza when the people slep.”", "Who oped Faenza when the people slept.”"], // Inferno XXXII 123
  ["Gualandi with Sismondi and Lanfianchi", "Gualandi with Sismondi and Lanfranchi"], // Inferno XXXIII 32
  ["Or is there changed in heaven some council new,", "Or is there changed in heaven some counsel new,"], // Purgatorio I 47
  ["“But how from thee has so much time be taken?”", "“But how from thee has so much time been taken?”"], // Purgatorio II 93
  ["There were all five of us already sat.", "There where all five of us already sat."], // Purgatorio IX 12
  ["But on this, side and that the high rock graze.", "But on this side and that the high rock grazes."], // Purgatorio XII 108
  ["Gabriel and Michael represent to you,", "Gabriel and Michael represents to you,"], // Paradiso IV 47
  ["was by Demophoon, nor yet Alcides,", "Was by Demophoon, nor yet Alcides,"], // Paradiso IX 101
  ["And unto us those holy lights gave need,", "And unto us those holy lights gave heed,"], // Paradiso XIII 29
  ["When answer made the love that was therein:", "Then answer made the love that was therein:"], // Paradiso XXI 82
  ["To have thine eves unclouded and acute;", "To have thine eyes unclouded and acute;"], // Paradiso XXII 126
  ["Those two that sit above there most enrapture", "Those two that sit above there most enraptured,"], // Paradiso XXXII 118
];

/** The cantos of one canticle, in order: [{ canto: "I", stanzas: [["Midway upon the journey of our life", …], …] }]. */
function cantosOf(raw, part) {
  const text = raw.replace(/\r\n?/g, "\n");
  const body = text.slice(text.indexOf("\nINFERNO\n"), text.indexOf("\nAPPENDIX\n"));
  const cantos = [];
  let footnotes = 0;
  const errata = new Map(LINE_ERRATA);
  const corrected = new Set();
  /** A line as printed: its footnote mark dropped, its spaces single (eight lines have two after a sentence), its slip corrected. */
  const printed = (line) => {
    const plain = line.replace(/(?<=\S)\*$/, "").replace(/ {2,}/g, " ");
    if (!errata.has(plain)) return plain;
    if (corrected.has(plain)) throw new Error(`divine-comedy: "${plain}" is in the source twice`);
    corrected.add(plain);
    return errata.get(plain);
  };
  for (const block of body.split(/\n[ \t]*\n/)) {
    const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
    if (!lines.length || /^(INFERNO|PURGATORIO|PARADISO)$/.test(lines[0])) continue;
    const heading = CANTO.exec(lines[0]);
    if (heading) cantos.push({ part: heading[1], canto: heading[2], stanzas: [] });
    // "* So pleases me your courteous demand, …": the footnote after Purgatorio XXVI.
    else if (lines[0].startsWith("* ")) footnotes++;
    else cantos.at(-1).stanzas.push(lines.map(printed));
  }
  if (cantos.length !== 100 || footnotes !== 1 || corrected.size !== LINE_ERRATA.length) {
    throw new Error(`divine-comedy: ${cantos.length} cantos, ${footnotes} footnotes and ${corrected.size} errata, expected 100, 1 and ${LINE_ERRATA.length}`);
  }
  // Every line opens with a capital (or the quotation mark, apostrophe or bracket before one).
  const lower = cantos.flatMap((c) => c.stanzas.flat()).find((line) => /^[“‘’(]*\p{Ll}/u.test(line));
  if (lower) throw new Error(`divine-comedy: a line opens in lower case: "${lower}"`);
  const own = cantos.filter((c) => c.part === part);
  for (const { canto, stanzas } of own) {
    if (stanzas.at(-1).length !== 1 || stanzas.slice(0, -1).some((s) => s.length !== 3)) throw new Error(`divine-comedy: ${part} ${canto} is not in tercets`);
  }
  const lines = own.reduce((sum, c) => sum + c.stanzas.flat().length, 0);
  if (lines !== LINES[part]) throw new Error(`divine-comedy: ${part} has ${lines} lines, expected ${LINES[part]}`);
  return own;
}

/** One canto's passages: [{ from, to, text, opens?, closes? }], lines numbered from 1. */
function groupTercets(stanzas) {
  // Tercets with their lines and the quotations open before and after them; the closing line joins the last.
  const items = [];
  let line = 1;
  let depth = 0;
  for (const [i, lines] of stanzas.entries()) {
    const text = lines.join("\n");
    const before = depth;
    depth = quoteDepthAfter(text, "curly", depth);
    if (i === stanzas.length - 1) Object.assign(items.at(-1), { text: `${items.at(-1).text}\n\n${text}`, to: line, after: depth });
    else items.push({ text, from: line, to: line + 2, before, after: depth });
    line += lines.length;
  }
  if (depth !== 0) throw new Error(`divine-comedy: a quotation is open at the end of a canto ("${items.at(-1).text.slice(-40)}")`);

  const passages = [];
  let buffer = [];
  const size = (list) => list.reduce((sum, item) => sum + item.text.length, 0) + 2 * (list.length - 1);
  // Inside a quotation within a speech (Inferno II: Virgil tells Beatrice's words, and hers tell Lucia's)
  // a passage ends only when nothing else will do.
  const ending = (item) => (item.after > 1 ? 0 : pause(item.text));
  const flush = (count = buffer.length) => {
    passages.push(buffer.slice(0, count));
    buffer = buffer.slice(count);
  };
  /** Where to cut a sentence too long for a card: after its last full stop, else clause, else comma. */
  const lastPause = () => {
    for (const level of [3, 2, 1]) {
      for (let k = buffer.length - 1; k >= 0; k--) if (ending(buffer[k]) >= level && size(buffer.slice(0, k + 1)) >= 100) return k + 1;
    }
    return buffer.length;
  };
  items.forEach((item, i) => {
    if (buffer.length) {
      const next = size(buffer) + 2 + item.text.length;
      if (next > VERSE.max && ending(buffer.at(-1)) >= 2) flush();
      else if (next > VERSE.sentenceMax) flush(lastPause());
    }
    buffer.push(item);
    // A speech closing with the next tercet's sentence stays whole, within quoteMax.
    const following = items[i + 1];
    const closesSoon = item.after > 0 && following?.after === 0 && pause(following.text) === 3 && size(buffer) + 2 + following.text.length <= VERSE.quoteMax;
    if (size(buffer) >= VERSE.min && ending(item) === 3 && !closesSoon) flush();
  });
  if (buffer.length) flush();

  // One mark for each double quotation open at the cut, so every passage pairs its marks (a speech in
  // single marks inside another, Beatrice's in Inferno II, is not counted).
  return passages.map((group) => {
    const [first, last] = [group[0], group.at(-1)];
    const opens = "“".repeat(first.before);
    const closes = "”".repeat(last.after);
    const text = group.map((item) => item.text).join("\n\n");
    return { from: first.from, to: last.to, text: `${opens}${text}${closes}`, ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
  });
}

/** A canticle's units: each canto's passages, cited by canto and lines. */
const canticle = (part) => ({
  title: part,
  gutenberg: 1004,
  units: (raw) =>
    cantosOf(raw, part).flatMap(({ canto, stanzas }) =>
      groupTercets(stanzas).map(({ from, to, ...passage }) => ({ section: `Canto ${canto} · `, suffix: `${from}–${to}`, ...passage })),
    ),
});

export default {
  id: "divine-comedy",
  title: "The Divine Comedy",
  language: "en",
  author: "Dante Alighieri · tr. Henry Wadsworth Longfellow",
  category: "plays-epics",
  yearLabel: "c. 1308–1321 / 1867",
  description: "All one hundred cantos in Longfellow's line-for-line verse, from the forest dark to 'the Love which moves the sun and the other stars.'",
  format: "verse",
  joiner: "\n\n",
  books: [canticle("Inferno"), canticle("Purgatorio"), canticle("Paradiso")],
};

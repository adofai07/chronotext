// Die Waffen nieder!, Bertha von Suttner (1843–1914): "Die Waffen nieder! Eine Lebensgeschichte", first published in
// 1889 (Dresden and Leipzig: E. Pierson), here in the twenty-ninth printing (Neunundzwanzigste Auflage, Pierson, 1899),
// in two volumes, the six books and the epilogue.
//
// Source: German Wikisource's transcription of the 1899 printing (scans on Commons: "Bertha von Suttner – Die Waffen
// nieder! (Band 1).djvu" and "(Band 2).djvu"), read from the Wikimedia dump of 1 December 2026 (wsdump.mjs; de.wikisource
// resets connections from the build machine): the pages "Die Waffen nieder!/Erstes Buch" … "/Sechstes Buch" and
// "/Epilog" at the revisions the dump holds (PARTS), each with the Seite: pages it transcludes, every one proofread
// twice ("fertig", quality 4) but the three half-titles of the second volume's books, marked "without text", whose
// headings are the sections' labels; the digest of every page's revision is pinned (PARTS' `revisions`).
// Edition: a printing of the author's lifetime from her own publisher, the one proofread transcription of an old
// printing of the novel.
//
// Cleaning: de.wikisource's markup goes (the header boxes, the letter-spacing the print uses for emphasis, page numbers),
// and so do every note: the wiki's own (corrections of the print it makes, links to Wikipedia; the corrections are kept
// in the text, as errata are) and Suttner's three footnotes (a passage of Boulanger's book, the source of the letters
// to Alexander Weill, and the German translation of Hodgson Pratt's English letter), as the README's rule for every
// footnote has it. The print's spelling stays ("thun", "Thräne", "giebt", "Excellenz"), and so do its English and French
// (Hodgson Pratt's letter, the ball's small talk). The print sets its dash long, and the transcription keys it as an
// en dash, as the wiki's rules have it, or as a hyphen after a blank: each is the em dash (printedDashes, DASHES).
// Errata (ERRATA), each read on the scan: the print's quotation marks
// where one is left out inside a paragraph or set in the narrative, so that a passage would read a speech as narrative
// or the narrative as a speech; three words the transcription reads otherwise than the print ("Vaterlandes" for
// "Vaterlands", an "of" too many, a mark set twice); and Hodgson Pratt's English, set wrong by the print ("de famine",
// "considor", "oft just"). A page join the transcription parts with a blank line, inside a sentence of Grammont's
// speech, is joined (FIXES).
//
// Left out: the title pages and contents, the half-titles' pages, "Ende des ersten Bandes.", "Ende." and the printer's
// line after it. Nothing of the novel is left out.
//
// Sections: the six books and the epilogue, each labelled with its heading and the year (or "Friedenszeit") the print
// sets under it: "Erstes Buch, 1859" … "Sechstes Buch, 1870/71", "Epilog, 1889". The print parts the scenes inside a
// book with a row of asterisks, or of dashes: each is a scene break, and the passage after it opens after a hard break
// (`breakBefore`), which no merge crosses. The lines it sets apart stay lines of their own, each joined to the
// paragraph it belongs to so that no passage ends or opens on one alone: a letter's place and date and the heading of
// a newspaper report to the paragraph after it, a signature or a farewell (CLOSING) to the one before. The poems and
// songs quoted in the text are verse, each line on a line of its own.
//
// Passages: each book grouped scene by scene with storyUnits (bunte-steine.mjs), which cuts a sentence longer than a
// card at its clauses, joins a fragment too short for a passage to a neighbour, and reads every passage back against
// the text, so that nothing is left out; a quotation inside another is closed and reopened where a passage cuts it,
// as the outer one is. A quotation the print opens in one paragraph and closes in a later one (a letter, a long
// speech) is closed at the end of a passage that leaves it open and opened again in the next, as at any cut. A
// question asked inside a parenthesis, after which its sentence goes on, is never parted from it (KEPT, keepBlanks).
//
// The reader of de.wikisource texts from the dump (wsWikitext, wsParagraphs, sceneBlocks, printedDashes, unglue) is
// shared with the Manifest der Kommunistischen Partei and Die Entstehung der Kontinente und Ozeane, and its scenes,
// joined lines and kept blanks (sceneBlocks, GLUE, keepBlanks, KEEP, unglue) with Also sprach Zarathustra and the
// Kritik der reinen Vernunft, and with the DTA prose of gedanken-und-erinnerungen.mjs.

import { pinned } from "../../lib/sources/pin.mjs";
import { BREAK, cleanDeWikitext, expandWork } from "../../lib/sources/wsdump.mjs";
import { storyUnits } from "./bunte-steine.mjs";
import { errataFor } from "./die-elixiere-des-teufels.mjs";
import { proseBlock, verseBlock } from "../../lib/sources/prose-verse.mjs";

// ── Shared: de.wikisource texts from the dump ────────────────────────────────────────────────────────────────────
// Die Entstehung der Kontinente und Ozeane and the Manifest der Kommunistischen Partei read theirs with these too, and
// Also sprach Zarathustra and the Kritik der reinen Vernunft join their lines set apart with sceneBlocks and GLUE.

/** U+E052 (private use): opens a paragraph the page sets on a line of its own (centred, set right), while it is read. */
const LINE_MARK = "\uE052";
/** U+E054 (private use): opens a poem's paragraph, while it is read; U+E053 ends each of its lines, U+E055 a stanza. */
const VERSE_MARK = "\uE054";
const VERSE_LINE = "\uE053";
const VERSE_STANZA = "\uE055";

/**
 * A page of de.wikisource as the dump holds it at the pinned revision `revid`, with every Seite: page it transcludes
 * put in place (expandWork in scripts/lib/sources/wsdump.mjs), each of them proofread (quality 3 or 4) or left blank
 * (quality 0, no text), or named in `accept` (a page read for what it holds: a half-title marked "without text" whose
 * heading the module takes as its label): its wikitext. `revisions` pins the digest of the [title, revid] pairs of the page and of each
 * page transcluded, so that a cache refreshed from a later dump cannot change the text quietly.
 */
export async function wsWikitext(title, { revid, revisions, accept = [] }) {
  const work = await expandWork(title, { revid, accept });
  pinned(work.revisions, revisions, `${title}: the revisions of the page and the pages it transcludes`);
  return work.wikitext;
}

/**
 * A template's parameter `k` (its first, or the third of LineCenterSize: size, spacing, text). A text with an equals
 * sign in it reads as a named parameter and would be lost: that throws, for the module to set the sign apart first.
 */
const param = (t, k) => {
  const named = Object.keys(t.named).filter((key) => !/^\d+$/.test(key));
  if (named.length) throw new Error(`wsParagraphs: {{${t.name}|…}} has a named parameter "${named[0]}": an equals sign in its text?`);
  return t.positional[k] ?? t.named[String(k + 1)] ?? "";
};
/** A line of asterisks, dashes or a rule set as text: an ornament between two scenes. */
const ORNAMENT = /^[\s*·•–—_-]+$/;

/**
 * Wikitext as paragraphs: [{ kind, text }] in order, kind "prose" (one line), "line" (a line the page sets apart:
 * a centred or right-set heading, dateline or signature, its own line breaks as "\n"), "verse" (a poem, its lines
 * joined by "\n" and its stanzas by "\n\n") or "break" (a row of asterisks or dashes, or a rule, between two scenes,
 * centred or a paragraph of its own). Footnotes
 * go, the author's and the wiki's editorial notes alike (<ref>), and so do headers, page furniture and comments
 * (cleanDeWikitext); a centred or right-set block (Center, Right, LineCenterSize …) is a line of its own, a centred
 * row of asterisks or dashes a break. `templates` adds or overrides cleanDeWikitext's renderers.
 */
export function wsParagraphs(wikitext, { templates = {}, what }) {
  const apart = (text) => {
    // Its own line breaks stay single, as the block sets them: no blank line inside it parts it.
    const inner = String(text).replace(/(?:\s*<br\s*\/?\s*>\s*)+/gi, "\n").trim();
    if (!inner) return "";
    return ORNAMENT.test(inner.replace(/'{2,}|<[^>]+>/g, "")) ? `\n\n${BREAK}\n\n` : `\n\n${LINE_MARK}${inner}\n\n`;
  };
  const prepared = wikitext
    .replace(/<ref\b[^>]*\/>/gi, "")
    .replace(/<ref\b[^>]*>[\s\S]*?<\/ref\s*>/gi, "")
    .replace(/<poem\b[^>]*>([\s\S]*?)<\/poem\s*>/gi, (_, body) => {
      const stanzas = body.trim().split(/\n[ \t]*\n/).map((stanza) => stanza.trim().split("\n").join(VERSE_LINE));
      return `\n\n${VERSE_MARK}${stanzas.join(VERSE_STANZA)}\n\n`;
    });
  const cleaned = cleanDeWikitext(prepared, {
    templates: {
      center: (t) => apart(param(t, 0)),
      c: (t) => apart(param(t, 0)),
      right: (t) => apart(param(t, 0)),
      left: (t) => apart(param(t, 0)),
      zr: (t) => apart(param(t, 0)),
      linecentersize: (t) => apart(param(t, 2)),
      ...templates,
    },
  });
  const out = [];
  for (const raw of cleaned.split(/\n[ \t]*\n/)) {
    const block = raw.trim();
    if (!block) continue;
    if (block === BREAK) {
      out.push({ kind: "break", text: "" });
      continue;
    }
    if (block.includes(BREAK)) throw new Error(`${what}: a break inside a paragraph: "${block.slice(0, 60)}"`);
    if (block.startsWith(VERSE_MARK)) {
      const text = block
        .slice(1)
        .split(VERSE_STANZA)
        .map((stanza) => stanza.split(VERSE_LINE).map((line) => line.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n"))
        .filter(Boolean)
        .join("\n\n");
      out.push({ kind: "verse", text });
      continue;
    }
    if (/[\uE053-\uE055]/.test(block)) throw new Error(`${what}: a poem's mark outside a poem: "${block.slice(0, 60)}"`);
    if (block.startsWith(LINE_MARK)) {
      if (block.indexOf(LINE_MARK, 1) >= 0) throw new Error(`${what}: two lines in one paragraph: "${block.slice(0, 60)}"`);
      out.push({ kind: "line", text: block.slice(1).split("\n").map((line) => line.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n") });
      continue;
    }
    if (block.includes(LINE_MARK)) throw new Error(`${what}: a line set apart inside a paragraph: "${block.slice(0, 60)}"`);
    // A paragraph of nothing but a row of dashes or asterisks parts two scenes too.
    if (ORNAMENT.test(block) && block.replace(/\s/g, "").length >= 5) {
      out.push({ kind: "break", text: "" });
      continue;
    }
    out.push({ kind: "prose", text: block.replace(/\s+/g, " ").trim() });
  }
  return out;
}

/**
 * U+E050 (private use): where a line set apart meets the paragraph it belongs to, while the text is grouped. It is no
 * whitespace, so no sentence ends there and no passage ends on the line or opens with it; it becomes a line break
 * after grouping (unglue).
 */
export const GLUE = "\uE050";

/**
 * Paragraphs (wsParagraphs) as scenes of blocks for groupBlocks (scripts/lib/sources/prose-verse.mjs), parted at the
 * breaks: a paragraph of prose follows the one before it with a space; each stanza of a poem is verse, set on a line
 * of its own after prose and after a blank line after another stanza, the prose after it on a line of its own. A line
 * set apart joins the paragraph it belongs to (GLUE): one `closing` names (a letter's signature, the farewell over it)
 * the paragraph before it, any other (a letter's place and date, a heading over a quoted report) the paragraph after
 * it, which then starts a line of its own, as the paragraph after a closing line does. `read` puts the work's errata
 * on each text; each of `closing` must be found exactly once.
 */
export function sceneBlocks(paragraphs, read, { closing = [], what }) {
  const found = closing.map(() => 0);
  const scenes = [[]];
  let pending = [];
  let afterLine = false;
  for (const paragraph of paragraphs) {
    const scene = scenes.at(-1);
    const previous = scene.at(-1);
    if (paragraph.kind === "line") {
      if (paragraph.text.includes("\n")) throw new Error(`${what}: a line set apart on two lines: "${paragraph.text}"`);
      const k = closing.indexOf(paragraph.text);
      if (k < 0) {
        pending.push(read(paragraph.text));
        continue;
      }
      found[k] += 1;
      if (!previous || previous.verse || pending.length) throw new Error(`${what}: the closing line "${paragraph.text}" after no paragraph`);
      previous.text += GLUE + read(paragraph.text);
      afterLine = true;
      continue;
    }
    if (paragraph.kind === "break" || paragraph.kind === "verse") {
      if (pending.length) throw new Error(`${what}: the line "${pending[0]}" before a ${paragraph.kind}`);
      if (paragraph.kind === "break") {
        if (scene.length) scenes.push([]);
        afterLine = false;
        continue;
      }
      for (const stanza of paragraph.text.split("\n\n")) {
        scene.push(verseBlock(stanza.split("\n").map(read), scene.at(-1)?.verse ? "\n\n" : "\n"));
      }
      continue;
    }
    const text = read(paragraph.text);
    const before = pending.length || afterLine || previous?.verse ? "\n" : " ";
    scene.push(proseBlock(pending.length ? `${pending.join(GLUE)}${GLUE}${text}` : text, before));
    pending = [];
    afterLine = false;
  }
  if (pending.length) throw new Error(`${what}: the line "${pending[0]}" ends the text`);
  closing.forEach((line, k) => {
    if (found[k] !== 1) throw new Error(`${what}: the closing line "${line}" found ${found[k]} times, not once`);
  });
  return scenes.filter((scene) => scene.length);
}

/**
 * U+E056 (private use): a blank no passage may be cut at, while the text is grouped. It is no whitespace, so no sentence
 * ends there and no clause is cut there; it is a blank again after grouping (unglue). keepBlanks sets it.
 */
export const KEEP = "\uE056";

/**
 * A text with the blank inside each of `places` set as KEEP: [before, after, times?], the words on either side of a
 * blank where a stop ends no sentence though a capital or a figure follows it, which no rule of the language can tell
 * from one that does (an abbreviation's stop before a noun, "das zehnte ꝛc. Jahrhundert"; an ordinal, "auf der XII.
 * Kupfertafel"; a question asked inside a parenthesis, "die öffentliche Meinung? Wohl die Leitartikelschreiber?) in
 * Preußen"; a reference closing its paragraph, "oben dargestellt haben. (S. Bourgeoisie und Proletariat.)"). `used`
 * counts each found; keptOnce checks that each was found `times` times, once if not given.
 */
export function keepBlanks(text, places, used) {
  return places.reduce((out, [before, after], i) => {
    const whole = `${before} ${after}`;
    const n = out.split(whole).length - 1;
    used[i] = (used[i] ?? 0) + n;
    return n ? out.replaceAll(whole, `${before}${KEEP}${after}`) : out;
  }, text);
}

/** Throws unless each of `places` (keepBlanks) was found as often as it says (once if it does not), by `used`. */
export function keptOnce(places, used, what) {
  places.forEach(([before, after, times = 1], i) => {
    if ((used[i] ?? 0) !== times) throw new Error(`${what}: the blank kept in "${before} ${after}" found ${used[i] ?? 0} times, not ${times}`);
  });
}

/**
 * The print's dash where de.wikisource keys it as its rules have it, as an en dash, or where a page keys it as a hyphen
 * after a blank (before another, or before a stop or a closing mark: "unbekannt -, so", "Schlachtfeldern -“"): the em
 * dash of the German prints that set a long dash (read on the scans). An en dash between two figures, a range
 * ("4–5000"), stays. `counts` ({ dashes, hyphens }) counts each changed, for the module to check.
 */
export function printedDashes(text, counts) {
  return text
    .replace(/–/g, (dash, at) => (/\d/.test(text[at - 1] ?? "") && /\d/.test(text[at + 1] ?? "") ? dash : ((counts.dashes = (counts.dashes ?? 0) + 1), "—")))
    .replace(/(?<=^|\s)-(?=\s|$|[,;.:!?“‘])/g, () => ((counts.hyphens = (counts.hyphens ?? 0) + 1), "—"));
}

/** Units grouped from sceneBlocks' scenes, each GLUE a line break again and each KEEP a blank. */
export const unglue = (units) => units.map((unit) => ({ ...unit, text: unit.text.replaceAll(GLUE, "\n").replaceAll(KEEP, " ") }));

// ── Die Waffen nieder! ───────────────────────────────────────────────────────────────────────────────────────────

const ID = "die-waffen-nieder";
/** The two volumes' scans, whose Seite: pages the books transclude. */
const SCAN = (volume) => `Seite:Bertha von Suttner – Die Waffen nieder! (Band ${volume}).djvu`;

/**
 * The six books and the epilogue: their pages at the revisions the dump holds, the digest of the revisions of the
 * pages they transclude, and the half-title pages they transclude that the wiki marks "without text" though they
 * hold the book's heading (accepted: the module takes the heading as the section's label).
 */
export const PARTS = [
  { page: "Die Waffen nieder!/Erstes Buch", revid: 2520829, revisions: "ad8bf0015536e381c97b197c0591c58ff3a9b7dc520f7f1ef24038631e2c54f6" },
  { page: "Die Waffen nieder!/Zweites Buch", revid: 2520830, revisions: "776a0fbdfeba2a059f0b022bc9edc413148f43156666fb4ae038f0e22dfb9e9e" },
  { page: "Die Waffen nieder!/Drittes Buch", revid: 2520831, revisions: "1372c723ef62b42f849228b5f9b2b2f08f899e27324ce75c48eaf3ed6f9669f8" },
  { page: "Die Waffen nieder!/Viertes Buch", revid: 2520832, revisions: "61b3c6d8fa87246705b18ff67eb7c39ff0507ad988ef4fff98c47791dbad1ebe" },
  { page: "Die Waffen nieder!/Fünftes Buch", revid: 2520836, revisions: "f34432a85600ef0f79e601805209e15f913352669ec620cb1d7caa33ea4a82a1", accept: [`${SCAN(2)}/180`] },
  { page: "Die Waffen nieder!/Sechstes Buch", revid: 2520834, revisions: "34e0661cf44a5a39bad45f70171cf58f8cb0b71f288785015f5f7ce364a406d4", accept: [`${SCAN(2)}/240`] },
  { page: "Die Waffen nieder!/Epilog", revid: 2520835, revisions: "9a6b6109b15aeb8afbe2a4da0c47930eabd81a8f280e8d6a19449f1117053ae5", accept: [`${SCAN(2)}/302`] },
];

/**
 * Errata, each read on the scan: [as transcribed, as printed or meant]. The print is careless with its quotation marks:
 * where it leaves one out inside a paragraph, or sets one in the narrative, a passage would read the narrative as
 * speech or a speech as narrative, so the mark is put in or taken out (one it leaves out at the start or the end of a
 * paragraph needs none: grouping opens or closes the quotation there, as at a cut). The transcription sets one mark
 * twice, one word wrong and one too many; and Hodgson Pratt's English letter (Epilog) has the print's letters set wrong.
 */
export const ERRATA = [
  // Erstes Buch (vol. 1, pp. 32, 50): a quotation not opened, and a thought whose mark the print sets on the
  // narrative after it.
  ["Zeit. Der Krieg ist ausgebrochen“.", "Zeit. „Der Krieg ist ausgebrochen“."],
  ["desto besser. Aber wie – flog es mir", "desto besser. „Aber wie – flog es mir"],
  ["„Ich verscheuchte diesen Gedanken", "Ich verscheuchte diesen Gedanken"],
  // Zweites Buch (vol. 1, pp. 98, 101, 111, 122, 134, 152, 158, 170): speeches resumed without a mark, two marks set
  // in the narrative and in the dying mother's words inside Tilling's letter, and the word "Gemütlich" quoted but not
  // closed.
  ["ermüden konnte, der Unsinn: vom Affen", "ermüden konnte, „der Unsinn: vom Affen"],
  ["– natürliche Zuchtwahl“", "– „natürliche Zuchtwahl“"],
  ["und führte sie an die Lippen.“", "und führte sie an die Lippen."],
  ["Ich segne Dich dafür, mein Kind.“", "Ich segne Dich dafür, mein Kind."],
  ["– Madame, j’ai l’honneur", "– „Madame, j’ai l’honneur"],
  ["„Ah, da bist Du ja!“ Der Bediente sagte", "„Ah, da bist Du ja!“ „Der Bediente sagte"],
  ["„O Martha!“ … Ich lebe seit gestern", "„O Martha!“ … „Ich lebe seit gestern"],
  ["„Gemütlich mögen wir immerhin", "„Gemütlich“ mögen wir immerhin"],
  // Drittes Buch (vol. 1, pp. 216, 247, 250, 256, 263, 266, 282): speeches resumed or broken off without a mark, and a
  // mark set in the narrative.
  ["heute noch dort- und dahin? Er nannte", "heute noch dort- und dahin?“ Er nannte"],
  ["Ach, was hilft’s? unterbrach er sich selber", "Ach, was hilft’s?“ unterbrach er sich selber"],
  ["fragte ich. Und haben: Du hast uns", "fragte ich. „Und haben: Du hast uns"],
  ["erklärte er mir eines Tages, – durch Sturm", "erklärte er mir eines Tages, „– durch Sturm"],
  ["die Hände faltend, warum schließen denn", "die Hände faltend, „warum schließen denn"],
  ["achselzuckend. Ärgerlich ist nur", "achselzuckend. „Ärgerlich ist nur"],
  ["„Es fiel aber nicht in die Flammen", "Es fiel aber nicht in die Flammen"],
  ["als Dogma aufgestellt. König Wilhelm scheint", "als Dogma aufgestellt. „König Wilhelm scheint"],
  // Viertes Buch (vol. 2, pp. 12, 13, 100, 126): the father's speech, before the narrator's aside in brackets; a quoted
  // phrase not opened; Martha's cry closed nowhere; the poem a speech quotes, not opened.
  ["Die wird’s ihnen gehörig geben! (Die", "Die wird’s ihnen gehörig geben!“ (Die"],
  ["„Rinderpest“ – bedrohliche Art“", "„Rinderpest“ – „bedrohliche Art“"],
  ["„O, die Seligkeit, ihn wieder zu haben! Wie kam ich", "„O, die Seligkeit, ihn wieder zu haben!“ Wie kam ich"],
  ["Muß es sein – komm zuvor, komm zuvor,", "„Muß es sein – komm zuvor, komm zuvor,"],
  // Fünftes Buch (vol. 2, p. 191): the chaplain's prayer not closed, where the transcription also reads "Vaterlandes".
  ["zu Deiner Ehre und des Vaterlandes Besten. „Gott", "zu Deiner Ehre und des Vaterlands Besten.“ „Gott"],
  // Sechstes Buch (vol. 2, pp. 245, 275, 295): a mark after Martha's own comment on Grammont's speech, one not set
  // after a speech, and the cry the print closes once.
  ["der ihnen aus dem klugen „Das können wir nicht dulden“ erwachsen ist.“", "der ihnen aus dem klugen „Das können wir nicht dulden“ erwachsen ist."],
  ["in drei Tagen müssen wir fort? – „Ich habe", "in drei Tagen müssen wir fort?“ – „Ich habe"],
  ["à mort le Prussien!““", "à mort le Prussien!“"],
  // Epilog (vol. 2, pp. 306–307): Hodgson Pratt's letter, where the transcription also adds a word ("and of
  // elaborating"); the print's other slips there ("ebuity", "yeau") it already reads right.
  ["our children from de famine", "our children from the famine"],
  ["Societies for de declaration", "Societies for the declaration"],
  ["on this occasion and of elaborating", "on this occasion and elaborating"],
  ["in order to considor every case", "in order to consider every case"],
  ["in the cause oft just and pacific", "in the cause of just and pacific"],
];

/**
 * Replacements made in a book's wikitext before it is read, [as the wikitext has it, as read]: where the joining of two
 * pages goes wrong. The transcription ends a page inside Grammont's speech (vol. 2, pp. 244–245) with its italics
 * closed and a blank line, which would part one sentence into two paragraphs.
 */
export const FIXES = { "Die Waffen nieder!/Sechstes Buch": [["Rechten eines Nachbarstaates ''\n\n''uns verpflichtet", "Rechten eines Nachbarstaates uns verpflichtet"]] };

/**
 * The lines the print sets apart that close a letter or a quoted order (signatures, a farewell), by book: each joins
 * the paragraph before it. Every other such line (a letter's place and date, the heading of a newspaper's report)
 * joins the paragraph after it.
 */
const CLOSING = [
  [],
  ["Friedrich Tilling.“"],
  ["Tante Marie."],
  ["Benedek.“"],
  ["Dein Gottfried.“"],
  [],
  ["Yours truly", "Hodgson Pratt."],
];

/** What the volumes print that is not the novel's: the end of the first volume, and the end of the second with its printer's line. */
const MATTER = ["Ende des ersten Bandes.", "Ende.", "Gedruckt von E. Pierson’s Verlag (R. Lincke) in Dresden."];

/**
 * The print's dashes (printedDashes): the long dash the scans show ("Aber wie — flog es mir durch den Kopf — wenn…",
 * vol. 1, p. 50), which the transcription keys as an en dash, and as a hyphen after a blank eight times; the en dash
 * of a range of figures ("4–5000") stays.
 */
const DASHES = { dashes: 3441, hyphens: 8 };

/**
 * Blanks no passage is cut at (keepBlanks): a question asked inside a parenthesis (vol. 2, Sechstes Buch), after which
 * the sentence it stands in goes on.
 */
const KEPT = [["(wer ist das, die öffentliche Meinung?", "Wohl die Leitartikelschreiber?)"]];

/** The novel as sections [{ label, scenes }]: each book (and the epilogue) one section, its scenes parted at the print's rows of asterisks. */
export function novel(wikitexts) {
  const errata = errataFor(ERRATA, ID);
  const dashes = {};
  const used = [];
  const read = (text) => keepBlanks(printedDashes(errata.apply(text), dashes), KEPT, used);
  const left = MATTER.map(() => 0);
  const out = PARTS.map((part, p) => {
    const what = `${ID}: ${part.page}`;
    let text = wikitexts[p];
    for (const [from, to] of FIXES[part.page] ?? []) {
      if (text.split(from).length !== 2) throw new Error(`${what}: "${from.slice(0, 40)}" is not in the text once`);
      text = text.replace(from, to);
    }
    const start = text.indexOf("{{BlockSatzStart}}");
    const end = text.indexOf("{{BlockSatzEnd}}");
    if (start < 0 || end < start || text.indexOf("{{BlockSatzStart}}", start + 1) >= 0) throw new Error(`${what}: the text is not one block`);
    const paragraphs = wsParagraphs(text.slice(start + "{{BlockSatzStart}}".length, end), { what, templates: { kapitel: () => "" } });
    // The book's heading and its year (or "Friedenszeit") open it, each a line of its own: "Erstes Buch, 1859".
    const [heading, subtitle, ...body] = paragraphs;
    if (heading?.kind !== "line" || subtitle?.kind !== "line") throw new Error(`${what}: no heading`);
    const label = `${heading.text.replace(/\.$/, "")}, ${subtitle.text.replace(/\.$/, "")}`;
    const kept = body.filter((paragraph) => {
      const k = MATTER.indexOf(paragraph.text);
      if (k >= 0) left[k] += 1;
      return k < 0;
    });
    // The rule before the printer's line, now at the end.
    while (kept.at(-1)?.kind === "break") kept.pop();
    const scenes = sceneBlocks(kept, read, { closing: CLOSING[p] ?? [], what });
    return { label, scenes };
  });
  errata.check();
  keptOnce(KEPT, used, ID);
  for (const key of Object.keys(DASHES)) {
    if ((dashes[key] ?? 0) !== DASHES[key]) throw new Error(`${ID}: ${dashes[key] ?? 0} ${key} set as the print's dash, not ${DASHES[key]}`);
  }
  if (left.some((n) => n !== 1)) throw new Error(`${ID}: the volumes' matter found ${left.join(", ")} times`);
  return out;
}

export default {
  id: ID,
  title: "Die Waffen nieder!",
  englishTitle: "Lay Down Your Arms",
  language: "de",
  author: "Bertha von Suttner",
  category: "novels",
  yearLabel: "1889",
  description:
    "Aus ihren roten Heften erzählt die Generalstochter Martha, wie sie ihren ersten Mann im Krieg von 1859 verliert, mit ihrem zweiten, Friedrich Tilling, die Kriege von 1864, 1866 und 1870 durchlebt und zur Gegnerin des Krieges wird, bis Friedrich im belagerten Paris als vermeintlicher Spion erschossen wird.",
  books: [
    {
      title: "Die Waffen nieder!",
      load: () => Promise.all(PARTS.map((part) => wsWikitext(part.page, part))),
      units: (wikitexts, helpers) => {
        const units = novel(wikitexts).flatMap(({ label, scenes }) => unglue(storyUnits(scenes, helpers, { section: label, what: ID })));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

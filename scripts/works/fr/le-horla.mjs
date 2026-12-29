// Le Horla, Guy de Maupassant: the story in its final form, the diary, as it opens the collection Le Horla (Paris, Paul
// Ollendorff, 1887).
//
// Source: Project Gutenberg #10775 (https://www.gutenberg.org/ebooks/10775, released 1 January 2004, updated 2024,
// produced by Miranda van de Heijning, Christine De Ryck and the Online Distributed Proofreading Team from the page
// images of the Bibliothèque nationale de France on Gallica), the file fetchText caches as .cache/gutenberg/10775.txt,
// pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). Its title page reads "Le Horla, 1887":
// the collection of fourteen stories Ollendorff published in May 1887, which opens with this one. Edition: the version
// of 1887, written as the narrator's diary, which is both Maupassant's final text and the one readers know; not the
// first version of 26 October 1886 (Gil Blas), a shorter draft told as a case put before a gathering of doctors. Only
// the story is taken, from its heading to the row of asterisks the transcription sets after its last line: the other
// thirteen stories of the collection (Amour to Le Vagabond) are works of their own and are not built here.
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go (the dates that open the entries, a few
// titles and words), and their "--" is the dash the print sets (—); where the .txt writes "oe" for the ligature (coeur,
// oeil, soeur, boeuf), the ebook's HTML, pinned by its SHA-256, gives œ, and each word is taken as the HTML spells it
// (restoreLigatures; moelles keeps its oe there, as French spells it). French spacing is set at load (frenchSpacing:
// U+202F before ; ! ? » and after «, U+00A0 before :), paragraph by paragraph, in place of the transcription's unspaced
// marks. The two quotations of several paragraphs (Dr Parent's speech on 16 juillet, the Revue du Monde Scientifique on
// the first 19 août) reopen each paragraph with «, as the print does: those marks become the » that carries a quotation
// on (the guillemet de suite), as French sets it now and as the corpus reads it (REOPENED counts them). One slip of the
// transcription is put right (ERRATA): "Quand elle fui partie" for "fut", which the 1895 printing on fr.wikisource
// reads too. Otherwise the text is the transcription's, the printing's spelling with it (soyions, trois-mats,
// Grenouillière, goëlettes).
//
// Sections: the diary's dated entries, cited by their dates as the print sets them, without the full stop after ("8
// mai", "12 août, 10 heures du soir", "10 septembre"). The date stays at the head of its entry's text, where the print
// runs it into the first line. Two entries are dated 19 août, one after the other; they make one section. A row of
// asterisks inside an entry (16 juillet, the first 19 août) parts two scenes: no passage runs across it, and the
// passage after it opens after a hard break (`breakBefore`), which no merge crosses (reviewable in
// scripts/lib/review.mjs); the row between 21 août and 10 septembre falls between two sections.
//
// Grouping: groupCut (scripts/lib/sources/long-sentences.mjs) per scene, which groups as groupProse does after cutting
// each sentence longer than a card at its clauses, after a comma where no ; or : will do; a fragment too short for a
// passage of its own joins a neighbour (groupProse's `fragments`), and an entry too short for a passage (9 août: "Rien,
// mais j'ai peur.") is a passage of its own. Each passage is then read back against the text, character by character
// (readBack), which proves that nothing is lost, repeated or changed: the only characters a passage may add are the
// guillemets grouping sets where it cuts a quotation, with their narrow no-break space, recorded as its `opens` and
// `closes`. A quotation inside another (Voltaire's words inside Dr Parent's speech) is kept whole in its passage, since
// groupProse closes and reopens only the outer one. Nothing of the story is left out: the module throws if anything
// would be.
//
// Size: about 8,800 words and 239 passages, fewer than the 250 of a full text, with parts of its own: a short work
// (SHORT_WORKS in src/data/books.test.ts; check-book --short).

import { decodeEntities } from "../../lib/html.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { groupCut } from "../../lib/sources/long-sentences.mjs";
import { pinned } from "../../lib/sources/pin.mjs";

const ID = "le-horla";
const TITLE = "Le Horla";
const GUTENBERG = 10775;
const SHA256 = "2b79ac5273ebaaa7ac70cb5d9b4b07ea6d85f42c38de5c5d7b34db56d4870fe7";
/** The ebook's HTML, for the ligature the .txt writes as "oe", and how many words of the story take œ from it. */
const HTML = {
  url: "https://gutenberg.pglaf.org/cache/epub/10775/pg10775-images.html",
  name: "fr/gutenberg/pg10775-images.html",
  sha256: "ca24543ed7ef2115651e56d5819ca0dd680671173a1d14076e43dabe6853732e",
  restored: 11,
};

/** [the transcription's text, the text read, how many times]: its slips. */
const ERRATA = [["Quand elle fui partie", "Quand elle fut partie", 1]];

/** The entries' dates, in order, as the sections cite them. */
export const ENTRIES = [
  "8 mai", "12 mai", "16 mai", "18 mai", "25 mai", "2 juin", "3 juin", "2 juillet", "3 juillet", "4 juillet", "5 juillet",
  "6 juillet", "10 juillet", "12 juillet", "14 juillet", "16 juillet", "19 juillet", "21 juillet", "30 juillet", "2 août",
  "4 août", "6 août", "7 août", "8 août", "9 août", "10 août", "11 août", "12 août, 10 heures du soir", "13 août", "14 août",
  "15 août", "16 août", "17 août", "18 août", "19 août", "19 août", "20 août", "21 août", "10 septembre",
];
/** An entry's opening as transcribed: its date in italics, with the full stop inside or after the underscores. */
const ENTRY = /^_(\d{1,2} (?:mai|juin|juillet|août|septembre))(?:\._|_(, 10 heures du soir)?\.)--/;
/** A row of asterisks: a scene break. */
const ASTERISKS = /^\s*\*(?:\s+\*){4}\s*$/;
/** A scene break, among a section's paragraphs. */
const BREAK = Symbol("break");
/** How many paragraphs reopen with « a quotation the one before leaves open (see carryQuotations). */
const REOPENED = 2;

/**
 * U+2060 WORD JOINER, between a sentence's end and the space after it inside a quotation that stands inside another,
 * while the text is grouped: groupProse closes and reopens only the outer quotation where a passage cuts it, so the one
 * inside is kept whole in its passage (the sentence rules see no sentence end there). Taken out again after grouping.
 */
const GLUE = "\u2060";
/** U+001F UNIT SEPARATOR, where two paragraphs meet in the text the passages are read back against. */
const SEAM = "\u001F";

/** The transcription's typography as the print's: no _underscores_ for italics, and the dash for its "--". */
const typography = (text) => text.replaceAll("_", "").replaceAll("--", "—");

/**
 * `text` with each word the .txt spells with "oe" spelled as the ebook's HTML spells it, where the HTML has it with
 * œ; throws unless `expected` words change, or where the HTML spells one word both ways.
 */
export function restoreLigatures(text, html, expected) {
  const words = new Set(decodeEntities(html.replace(/<[^>]+>/g, " ")).normalize("NFC").match(/\p{L}+/gu));
  let restored = 0;
  const out = text.replace(/\p{L}*[Oo][Ee]\p{L}*/gu, (word) => {
    const ligature = word.replace(/oe/g, "œ").replace(/Oe/g, "Œ").replace(/OE/g, "Œ");
    if (!words.has(ligature)) return word;
    if (words.has(word)) throw new Error(`${ID}: the HTML spells "${word}" both ways`);
    restored++;
    return ligature;
  });
  if (restored !== expected) throw new Error(`${ID}: ${restored} words take œ from the HTML, not ${expected}`);
  return out;
}

/** The text's blocks: runs of lines between blank lines, each as its lines. */
function blocksOf(lines) {
  const blocks = [];
  let block = [];
  for (const line of [...lines, ""]) {
    if (line.trim()) block.push(line);
    else if (block.length) {
      blocks.push(block);
      block = [];
    }
  }
  return blocks;
}

/**
 * A section's paragraphs with their quotations as the corpus reads them: a paragraph that reopens with « a quotation
 * the one before leaves open carries it on with the guillemet de suite instead (counted in `stats.reopened`), and
 * every quotation opens and closes within the section. A paragraph of narration inside an open quotation, a closing
 * mark with none open, and a section that ends inside a quotation go to `stats.faults`. The sentences of a quotation
 * inside another are glued together (GLUE), and so are the space right after one closes, the outer one still open, and
 * a paragraph that ends on one to the next (groupSection groups the two as one paragraph), so that no passage ends on
 * the two closing marks: French spacing reads » » as one mark too many (see frenchSpacing).
 */
function carryQuotations(paragraphs, section, stats) {
  let depth = 0;
  const out = paragraphs.map((paragraph) => {
    if (paragraph === BREAK) {
      if (depth) stats.faults.push(`${section}: a scene break inside a quotation`);
      return paragraph;
    }
    let text = paragraph;
    if (depth > 0 && text.startsWith("«\u202F")) {
      stats.reopened++;
      text = `»${text.slice(1)}`;
    } else if (depth > 0 && !/^[»—]/.test(text)) stats.faults.push(`${section}: narration inside a quotation: "${text.slice(0, 60)}"`);
    let built = "";
    // Set after a » that closes a quotation inside another, the outer one still open.
    let closedInner = false;
    for (const [k, ch] of [...text].entries()) {
      const before = depth;
      if (ch === "«") depth++;
      else if (ch === "»" && !(k === 0 && depth > 0)) {
        if (depth === 0) stats.faults.push(`${section}: a closing mark with none open: "${text.slice(Math.max(0, k - 50), k + 1)}"`);
        depth = Math.max(0, depth - 1);
      }
      // No sentence or clause ends inside a quotation inside another (where a cut would close only the outer one), nor
      // right after one closes inside the outer one, where a passage would end on two closing marks.
      built += ch === " " && (closedInner || (depth >= 2 && /[.!?…;:,][\u00A0\u202F]?[»”’)]*$/.test(built))) ? `${GLUE} ` : ch;
      if (ch === "»" && before >= 2) closedInner = true;
      else if (ch !== "\u202F" && ch !== "\u00A0") closedInner = false;
    }
    // A paragraph that closes a quotation inside another at its end, the outer one going on into the next paragraph,
    // runs on into it (GLUE: no sentence ends there, and groupSection groups the two as one paragraph), so that no
    // passage ends on the two closing marks: French spacing reads » » as one mark too many (see frenchSpacing).
    if (depth > 0 && /»$/.test(built)) built += GLUE;
    return built;
  });
  if (depth !== 0) stats.faults.push(`${section}: ends inside a quotation`);
  return out;
}

/**
 * The story as [label, paragraphs] in reading order, one per entry (French spacing set; BREAK at a scene break), from
 * the Gutenberg text without its boilerplate and the ebook's HTML.
 */
export function sectionsOf(body, html) {
  let text = body.replace(/\r\n?/g, "\n");
  for (const [printed, read, times] of ERRATA) {
    const found = text.split(printed).length - 1;
    if (found !== times) throw new Error(`${ID}: "${printed}" ${found} times, not ${times}`);
    text = text.replaceAll(printed, read);
  }
  const start = text.search(/^LE HORLA$/m);
  const next = text.search(/^AMOUR$/m);
  if (start < 0 || next < start) throw new Error(`${ID}: the story is not found between its heading and "AMOUR"`);
  // The story ends with a row of asterisks before the next story's heading.
  const story = text.slice(start + "LE HORLA".length, next).trimEnd();
  if (!ASTERISKS.test(story.slice(story.lastIndexOf("\n") + 1))) throw new Error(`${ID}: the story no longer ends with a row of asterisks`);
  const lines = restoreLigatures(story.slice(0, story.lastIndexOf("\n")), html, HTML.restored).split("\n");
  if (/[[\]{}=#<>]/.test(lines.join("\n"))) throw new Error(`${ID}: a mark of the transcription is left`);
  const sections = [];
  for (const block of blocksOf(lines)) {
    if (block.length === 1 && ASTERISKS.test(block[0])) {
      if (!sections.length) throw new Error(`${ID}: a row of asterisks before the first entry`);
      sections.at(-1).paragraphs.push(BREAK);
      continue;
    }
    if (block.some((line) => /^\s/.test(line))) throw new Error(`${ID}: an indented block: "${block[0]}"`);
    const joined = block.join(" ");
    const entry = ENTRY.exec(joined);
    if (entry) sections.push({ label: entry[1] + (entry[2] ?? ""), paragraphs: [] });
    else if (!sections.length) throw new Error(`${ID}: text before the first entry: "${joined.slice(0, 60)}"`);
    sections.at(-1).paragraphs.push(frenchSpacing(typography(joined)));
  }
  if (sections.map(({ label }) => label).join("|") !== ENTRIES.join("|")) throw new Error(`${ID}: the entries are ${sections.map(({ label }) => label).join(", ")}`);
  // A row of asterisks that ends an entry parts it from the next, which a section's end does already.
  for (const section of sections) while (section.paragraphs.at(-1) === BREAK) section.paragraphs.pop();
  const stats = { reopened: 0, faults: [] };
  const out = sections.map(({ label, paragraphs }) => [label, carryQuotations(paragraphs, label, stats)]);
  if (stats.faults.length) throw new Error(`${ID}: quotations out of order:\n${stats.faults.join("\n")}`);
  if (stats.reopened !== REOPENED) throw new Error(`${ID}: ${stats.reopened} quotations reopened with «, not ${REOPENED}`);
  return out;
}

/**
 * The passages of one scene read back against its paragraphs, character by character, whitespace aside: every
 * character of the text must arrive, in order, once, or it throws. Each passage gets the text's own whitespace between
 * its characters (a space where two paragraphs meet, and inside a paragraph its own spaces and no-break spaces). The
 * only characters a passage may add are the guillemets grouping sets where it cuts a quotation: a « at its start (before
 * the text's own «, or where the text has none) and a » at its end (where the text has a » only past the paragraph's
 * end, the guillemet de suite that opens the next), given the narrow no-break space French sets inside them and
 * recorded as `opens` and `closes`, and inside it a » closing a quotation before a paragraph that carries it on with a
 * guillemet de suite, where grouping joins a fragment to the passage; the » « grouping sets between a fragment and the
 * passage it joins inside a quotation go. GLUE is taken out.
 */
function readBack(passages, paragraphs, section) {
  const source = paragraphs.join(SEAM);
  let s = 0; // where the rest of the text starts in `source`
  /** The text's whitespace from `s` to its next character (a space where two paragraphs meet), and that character's place. */
  const gap = () => {
    let i = s;
    let space = "";
    let met = false;
    for (; i < source.length && (source[i] === SEAM || /\s/.test(source[i])); i++) {
      if (source[i] === SEAM) met = true;
      else space += source[i];
    }
    return { space: met ? " " : space, next: i, met };
  };
  const units = passages.map((passage, p) => {
    let text = "";
    let started = false;
    let opens = "";
    let closes = "";
    const chars = [...passage];
    // The last character: a » there that the text has only past a paragraph's end (a guillemet de suite opening the
    // next) is the one grouping added.
    const last = chars.findLastIndex((ch) => !/\s/.test(ch));
    // Where grouping joins a fragment inside a quotation to the passage before, it closes the quotation and reopens it
    // between the two (» «); the passage reads on without them, and they go.
    let skipOpen = false;
    for (const [k, ch] of chars.entries()) {
      if (/\s/.test(ch)) continue;
      const found = gap();
      if (skipOpen) {
        skipOpen = false;
        if (ch === "«" && source[found.next] !== "«") continue;
        throw new Error(`${ID}: a » added inside a passage of ${section} is not followed by a « added: "${chars.slice(Math.max(0, k - 30), k + 10).join("")}"`);
      }
      if (ch === "»" && started && k !== last && source[found.next] !== "»" && source[found.next] !== "«" && chars.slice(k + 1).find((c) => !/\s/.test(c)) === "«") {
        skipOpen = true;
        continue;
      }
      // The first character: a « there before another, where the text has one, is the one grouping added.
      const addedOpen = !started && ch === "«" && chars.slice(k + 1).find((c) => !/\s/.test(c)) === "«";
      if (source[found.next] === ch && !closes && !addedOpen && !(ch === "»" && found.met && (k === last || chars.slice(k + 1).find((c) => !/\s/.test(c)) === "»"))) {
        if (started) text += found.space;
        text += ch;
        s = found.next + 1;
        started = true;
      } else if (ch === "»" && started && !closes && found.met && source[found.next] === "»" && chars.slice(k + 1).find((c) => !/\s/.test(c)) === "»") {
        // A » grouping set to close the quotation where a fragment joins the passage, before the paragraph that carries
        // it on with a guillemet de suite.
        text += "\u202F»";
      } else if (ch === "«" && !started && !opens) {
        opens = "«\u202F";
        text += opens;
      } else if (ch === "»" && started && !closes) {
        closes = "\u202F»";
        text += closes;
      } else {
        throw new Error(`${ID}: passage ${p + 1} of ${section} does not follow the text at "${passage.slice(Math.max(0, k - 30), k + 10)}" (the text goes on "${source.slice(found.next, found.next + 30)}")`);
      }
    }
    if (!started) throw new Error(`${ID}: a passage of ${section} holds none of the text: "${passage}"`);
    return { text: text.replaceAll(GLUE, ""), ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
  });
  const rest = source.slice(s).replace(/[\s\u001F]/g, "");
  if (rest) throw new Error(`${ID}: the passages of ${section} leave out "${rest.slice(0, 60)}…"`);
  return units;
}

/**
 * One entry's paragraphs as units, scene by scene (no passage runs across a BREAK, and the first of each scene after
 * the first opens after a hard break): each sentence longer than a card cut at its clauses and each fragment joined to
 * a neighbour; throws if anything would be left out, and reads the passages back against the text.
 */
function groupSection(paragraphs, helpers, section) {
  const scenes = [[]];
  for (const paragraph of paragraphs) {
    if (paragraph === BREAK) scenes.push([]);
    else scenes.at(-1).push(paragraph);
  }
  if (scenes.some((scene) => !scene.length)) throw new Error(`${ID}: an empty scene in ${section}`);
  const onDrop = (text) => {
    throw new Error(`${ID}: "${text.slice(0, 80)}…" in ${section} would be left out`);
  };
  return scenes.flatMap((scene, k) => {
    // A paragraph that runs on (GLUE at its end, see carryQuotations) is grouped as one with the next.
    const grouped = scene.reduce((out, paragraph) => (out.length && out.at(-1).endsWith(GLUE) ? out.push(`${out.pop()} ${paragraph}`) : out.push(paragraph), out), []);
    const passages = groupCut(grouped, helpers, { quoteStyle: "frenchAngle", commas: true, fragments: "before", onDrop });
    return readBack(passages, scene, section).map((unit, i) => ({ section, ...unit, ...(k > 0 && i === 0 ? { breakBefore: true } : {}) }));
  });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Horla",
  language: "fr",
  author: "Guy de Maupassant",
  category: "novels",
  yearLabel: "1887",
  description: "Du 8 mai au 10 septembre, le journal d'un homme qui sent rôder dans sa maison au bord de la Seine un être invisible qui boit son eau et lui prend sa volonté, jusqu'à l'incendie où il croit le tuer.",
  books: [
    {
      title: TITLE,
      load: async (helpers) => ({
        body: await gutenbergText(helpers, GUTENBERG, SHA256),
        html: pinned(await helpers.fetchWeb(HTML.url, HTML.name), HTML.sha256, `${ID}: the HTML of Gutenberg #${GUTENBERG}`),
      }),
      units: ({ body, html }, helpers) => {
        const units = sectionsOf(body, html).flatMap(([section, paragraphs]) => groupSection(paragraphs, helpers, section));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

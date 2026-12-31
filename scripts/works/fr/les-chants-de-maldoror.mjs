// Les Chants de Maldoror, the Comte de Lautréamont (Isidore Ducasse): the six chants, printed by Albert Lacroix in
// Brussels in 1869 and withheld from sale, the sheets issued in 1874 with a new title page ("Paris et Bruxelles, en
// vente chez tous les libraires").
//
// Source: French Wikisource, "Les Chants de Maldoror (1874)" (ROOT, pinned at revision 9997872), whose table lists the
// six chants' pages (PAGES), each pinned to its revision and read as MediaWiki renders it (wsRenderedPages in
// scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module checks that the
// table lists those pages, in that order. They transclude the scan "Lautreamont - Chants de Maldoror.djvu" (BnF ark
// bpt6k70550b), whose 327 pages taken are all validated, proofread twice (checkQuality throws for any page below
// proofread); the sections taken are pinned by their digest (SECTIONS_SHA256), so that a proofreader's later change to
// a scan page fails loudly.
//
// Edition: the 1869 printing, the only text the author saw through the press (he corrected its proofs) and his last,
// in its 1874 issue. Gutenberg's text (#12005) is the 1890 Genonceaux edition, which says it was revised "d'après le
// manuscrit original" and departs from the 1869 text at some three hundred places; the "Chant premier" of 1868 is an
// earlier state of the first chant alone.
//
// Checked against the print: the transcription was read against the page images (Wikimedia Commons, the scan above)
// on nine pages spread over the six chants (pp. 22, 40, 90, 120, 155, 180, 210, 260 and 315 of the scan, about 2,200
// words), which found four places where it departs from the print: three spellings modernised ("ça et là" for the
// print's "çà et là", "s'assoient" for "s'asseoient", "collèges" for "colléges") and a slip of the print mended without
// a mark ("lui font saigner le sang" for "lui font le saigner le sang"), under two in 1,000 words. The departures of
// those kinds were then looked for through the whole text, each read on the page images: every "-ège" the
// transcription sets where the print of 1869 sets "-ége" (twelve, besides "colléges"); the spellings where it differs
// from Gutenberg's text of the 1890 edition (#12005), collated with it word by word (one more, "stigmate" for the
// print's "stygmate", twice on p. 50); and the guillemets, whose pairing the module checks (a « the transcription
// drops on p. 181). Every departure found is set as the print has it (ERRATA, with the scan page).
//
// The print's slips: the transcription marks the misprints it corrects ({{corr}}, the correction with the print's
// reading as its title). A correction of a reading that was French in no period (a dropped, turned or doubled letter, a
// doubled word, a word that does not agree, a stop left out) is taken (MISPRINTS: "un jour où l'autre", "apperceviez",
// "un attitude", "qu'a sa propre vie", "la la cuisse", "au peines", "cyprés", the full stop after "en avant »"); one
// that changes a spelling the print's day used is not, and the print's reading stays (PRINTED: "cortége", twice). The
// module throws on a correction it has not decided. The print's "lui font le saigner le sang", which the transcription
// mends without a mark, is a doubled word mended as the others are.
//
// What is taken: the six chants, from "Plût au ciel que le lecteur" to "Allez-y voir vous-même, si vous ne voulez pas
// me croire.". Left out: the lines that close each chant ("FIN DU PREMIER CHANT"), the table, Wikisource's header and
// notes, and the rule under each chant's heading.
//
// Cleaning: French spacing is set on every paragraph as it is read (frenchSpacing in scripts/lib/french-spacing.mjs:
// U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a dash, U+00A0 after one that opens
// a line or follows punctuation), since the rendering gives its no-break spaces as spaces. Italics go ("le vampire").
//
// Sections: the six chants as the print heads them ("Chant premier" to "Chant sixième"), and in the sixth the eight
// numbered parts of the tale of Mervyn that follow its two opening strophes ("Chant sixième, I" to "Chant sixième,
// VIII").
//
// Scene breaks: the print parts the strophes of each chant with a short rule (47 in all, STROPHES). No passage runs
// across one, and the passage after it opens after a hard break (`breakBefore`), which no merge crosses (groupSection
// in madame-bovary.mjs).
//
// Grouping: groupSection (madame-bovary.mjs) strophe by strophe, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does, after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour, and
// each passage is read back against the text, character by character, which proves that nothing is lost, repeated or
// changed. The speeches quote speeches of their own, one longer than a card (the Creator's « Chassez le mal… », inside
// his speech to the hair, Chant troisième): groupNested, below, closes and reopens such a quotation where a passage
// cuts it, inside the marks of the one that holds it. The sentences run on: 14 of the 1,570 passages end where a period
// longer than a card is cut after a comma (CUT_LIMIT), and 22 open on a clause in lower case (START_LIMIT). Nothing of
// the work is left out: the module throws if anything would be.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { BREAK as WS_BREAK, pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { withoutFurniture } from "./les-fleurs-du-mal.mjs";
import { checkCorrections, decideCorrections, withAbbreviations } from "./les-dieux-ont-soif.mjs";
import { BREAK, carriedSections, groupSection } from "./madame-bovary.mjs";

const ID = "les-chants-de-maldoror";
const TITLE = "Les Chants de Maldoror";
const { checkQuality, pageLinks, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

/** The root page, whose table lists the chants' pages: [title, pinned revid]. */
const ROOT = ["Les Chants de Maldoror (1874)", 9997872];
/** The chants' pages, in order: [subpage of ROOT, pinned revid, the heading the print sets over the chant]. */
export const PAGES = [
  ["Chant I", 9997874, "CHANT PREMIER"],
  ["Chant II", 9997876, "CHANT DEUXIÈME"],
  ["Chant III", 9997879, "CHANT TROISIÈME"],
  ["Chant IV", 9997881, "CHANT QUATRIÈME"],
  ["Chant V", 9997883, "CHANT CINQUIÈME"],
  ["Chant VI", 9997885, "CHANT SIXIÈME"],
];
/** The SHA-256 of the sections as read, [label, paragraphs] (see sectionsOf). */
const SECTIONS_SHA256 = "bb8ecdf3b6e5c7b627efcb1941511b5dd8635b8b187e69fca57bc6249077894e";

/** The print's misprints the transcription corrects, each [print, correction, times], with the scan page. */
export const MISPRINTS = [
  ["où", "ou", 1], // page 68: "un jour où l'autre"
  ["apperceviez", "aperceviez", 1], // page 76
  ["un", "une", 1], // page 127: "dans un attitude triomphante"
  ["qu’a", "qu’à", 1], // page 147: "qu'a sa propre vie"
  ["la la", "la", 1], // page 167: "qui sentait la la cuisse humaine"
  ["au", "aux", 1], // page 180: "condamné au peines éternelles"
  ["", ".", 1], // page 223: the full stop after "en avant »"
  ["cyprés", "cyprès", 1], // page 248
];
/** The corrections refused, each [print, correction, times]: the print's reading stays. */
export const PRINTED = [
  ["cortége", "cortège", 2], // pages 227 and 267: the period's spelling, which the print sets throughout
];
/**
 * The transcription's departures from the print, each [as transcribed, as printed, times], read on the page images
 * (see the header), with the scan page.
 */
export const ERRATA = [
  ["a le privilège de montrer", "a le privilége de montrer", 1], // page 8
  ["ça et là, presque morts", "çà et là, presque morts", 1], // page 22
  ["s’assoient au chevet", "s’asseoient au chevet", 1], // page 40
  ["d’un stigmate indélébile. Ce stigmate,", "d’un stygmate indélébile. Ce stygmate,", 1], // page 50
  ["ballotté comme un liège", "ballotté comme un liége", 1], // page 125
  ["avec son cortège de rayons", "avec son cortége de rayons", 1], // page 135
  ["au siège du cou", "au siége du cou", 1], // page 140
  ["propre tribunal : Et les hommes", "propre tribunal : « Et les hommes", 1], // page 181
  ["Il reprit son manège", "Il reprit son manége", 1], // page 244
  ["entre les sacrilèges mains", "entre les sacriléges mains", 1], // page 249
  ["qui vous assiègent", "qui vous assiégent", 1], // page 256
  ["la pâle jeunesse des collèges", "la pâle jeunesse des colléges", 1], // page 260
  ["il passe un cortège funéraire", "il passe un cortége funéraire", 1], // page 263
  ["la marche du cortège", "la marche du cortége", 1], // page 264
  ["le même manège avec", "le même manége avec", 1], // page 270
  ["comme ce piège à rats", "comme ce piége à rats", 1], // page 292
  ["de son siège ordinaire", "de son siége ordinaire", 1], // page 295
  ["Prise à ce piège", "Prise à ce piége", 1], // page 301
];
/**
 * The share of passages that may end inside a sentence (check-book's --cut-limit, the corpus tests' limit for this
 * work): 14 of 1,570 do (0.89%), where a period longer than a card has no ; or : to cut at and is cut after a comma
 * (the chants run on in such periods, and one runs to a strophe's end inside a quotation that holds another).
 */
export const CUT_LIMIT = 0.01;
/**
 * The share of passages that may open in lower case (the corpus tests' limit for this work): the clauses those cuts and
 * the cuts after a ; or : open, 22 of 1,570 (1.40%).
 */
export const START_LIMIT = 0.015;
/** How many strophes each chant has, as the print's rules part them (the sixth's tale counted as one). */
const STROPHES = [14, 16, 5, 8, 7, 3];
/** The parts of the tale of Mervyn in the sixth chant. */
const PARTS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
/** How many paragraphs reopen with « a quotation the one before leaves open (carriedSections). */
const REOPENED = 0;

/** The chants' pages as rendered, [root, ...chants], after checking the root's table and the scan pages' quality. */
async function renderedPages(helpers) {
  const [root, ...chants] = await wsRenderedPages(helpers, [[ROOT[1], ROOT[0]], ...PAGES.map(([page, revid]) => [revid, `${ROOT[0]}/${page}`])]);
  const listed = pageLinks(root.html).map(({ title }) => title);
  if (listed.join("|") !== PAGES.map(([page]) => `${ROOT[0]}/${page}`).join("|")) throw new Error(`${ID}: the table lists ${listed.join(", ")}`);
  await checkQuality(helpers, [...new Set(chants.flatMap((page) => scanPages(page.html)))], { what: ID, name: `${ID}-quality` });
  return [root, ...chants];
}

/** A rendered chant's HTML, its corrections decided (each counted in `met`), its rules marked. */
function prepared(html, { page, met }) {
  const out = decideCorrections(withoutFurniture(html), { id: ID, page, misprints: MISPRINTS, printed: PRINTED, met });
  for (const [, style] of out.matchAll(/style="([^"]*)"/g)) {
    if (/text-align|margin-left|padding-left|text-indent|float/.test(style) && !/^text-align:center;clear:both;$/.test(style)) throw new Error(`${ID}: ${page} lays a block out as "${style}"`);
  }
  // The rule between two strophes; the one under the chant's heading is the heading's.
  return out.replace(/<hr style="clear:both;margin:5em auto ;[^"]*" \/>/g, "<p>* * *</p>");
}

/** U+E030 and U+E031 (private use): a quotation's « and » inside another while the text is grouped (groupNested). */
const INNER_OPEN = "\uE030";
const INNER_CLOSE = "\uE031";

/** `text` with the marks of every « » quotation inside another (at depth 2) set as INNER_OPEN and INNER_CLOSE. */
function innerMarked(text, depth) {
  let d = depth;
  let out = "";
  for (const ch of text) {
    if (ch === "«") out += ++d >= 2 ? INNER_OPEN : ch;
    else if (ch === "»") out += d-- >= 2 ? INNER_CLOSE : ch;
    else out += ch;
  }
  return { out, depth: d };
}

/**
 * groupSection (madame-bovary.mjs) for a section whose quotations hold others: Maldoror's speeches quote speeches of
 * their own, some longer than a card (the Creator's « Chassez le mal… » inside his speech to the hair, Chant III).
 * groupSection closes and reopens the outer quotation where a passage cuts it, but not one inside it, so the marks of
 * the quotations inside another are hidden from it while the text is grouped (INNER_OPEN, INNER_CLOSE), and put back
 * after: a passage that opens inside such a quotation reopens it after the outer one (its `opens` « « ), and one that
 * ends inside it closes it before the outer one (its `closes` » »), each mark with the narrow no-break space French
 * sets inside it.
 */
function groupNested(paragraphs, helpers, { id, section }) {
  let depth = 0;
  const hidden = paragraphs.map((paragraph) => {
    if (paragraph === BREAK) {
      depth = 0;
      return paragraph;
    }
    const text = innerMarked(paragraph.text, depth);
    const glued = innerMarked(paragraph.glued, depth);
    depth = text.depth;
    return { ...paragraph, text: text.out, glued: glued.out };
  });
  let inner = 0;
  return groupSection(hidden, helpers, { id, section }).map((unit) => {
    if (unit.breakBefore) inner = 0;
    const startsInside = inner > 0;
    for (const ch of unit.text) inner += ch === INNER_OPEN ? 1 : ch === INNER_CLOSE ? -1 : 0;
    if (inner < 0 || inner > 1) throw new Error(`${id}: the quotations inside others in ${section} are out of order`);
    if ((startsInside && !unit.opens) || (inner > 0 && !unit.closes)) throw new Error(`${id}: a passage of ${section} cuts a quotation inside no other: "${unit.text.slice(0, 60)}…"`);
    let text = unit.text.replaceAll(INNER_OPEN, "«").replaceAll(INNER_CLOSE, "»");
    const marks = {};
    if (startsInside) {
      text = `${unit.opens}«\u202F${text.slice(unit.opens.length)}`;
      marks.opens = `${unit.opens}«\u202F`;
    }
    if (inner > 0) {
      text = `${text.slice(0, -unit.closes.length)}\u202F»${unit.closes}`;
      marks.closes = `\u202F»${unit.closes}`;
    }
    return { ...unit, text, ...marks };
  });
}

/**
 * The work as sections [{ label, book, paragraphs }] (paragraphs as groupSection takes them, BREAK between
 * strophes).
 */
export function sectionsOf(rendered) {
  const [, ...chants] = rendered;
  const met = new Map();
  const sections = [];
  for (const [c, chant] of chants.entries()) {
    const [page, , heading] = PAGES[c];
    const { headings, paragraphs } = renderedText(prepared(chant.html, { page, met }));
    if (headings[0]?.title !== heading || headings[0].index !== 0) throw new Error(`${ID}: ${page} opens with "${headings[0]?.title}"`);
    const label = `Chant ${heading.split(" ")[1].toLowerCase()}`;
    const closing = `FIN DU ${heading.split(" ")[1]} CHANT`;
    if (paragraphs.at(-1) !== closing) throw new Error(`${ID}: ${page} does not end on "${closing}"`);
    const parts = headings.slice(1);
    if (parts.map(({ title }) => title).join() !== (c === 5 ? PARTS.join() : "")) throw new Error(`${ID}: ${page}'s parts: ${parts.map(({ title }) => title).join(", ")}`);
    const bounds = [0, ...parts.map(({ index }) => index), paragraphs.length - 1];
    let strophes = 1;
    for (let s = 0; s + 1 < bounds.length; s++) {
      const section = { label: s === 0 ? label : `${label}, ${parts[s - 1].title}`, book: null, paragraphs: [] };
      for (const text of paragraphs.slice(bounds[s], bounds[s + 1])) {
        if (text === WS_BREAK) {
          if (!section.paragraphs.length) throw new Error(`${ID}: a rule at the start of ${section.label}`);
          section.paragraphs.push(BREAK);
          strophes += 1;
        } else {
          if (text.includes("\n")) throw new Error(`${ID}: a paragraph of several lines in ${section.label}: "${text.slice(0, 60)}"`);
          let read = text;
          for (const erratum of ERRATA) {
            const found = read.split(erratum[0]).length - 1;
            if (found) met.set(erratum, (met.get(erratum) ?? 0) + found);
            read = read.replaceAll(erratum[0], erratum[1]);
          }
          section.paragraphs.push({ text: frenchSpacing(read), kind: "prose", before: " " });
        }
      }
      // The rule after the sixth chant's second strophe stands before the tale's first part, whose heading parts them.
      if (section.paragraphs.at(-1) === BREAK && s === 0 && parts.length) section.paragraphs.pop();
      if (!section.paragraphs.length || section.paragraphs.at(-1) === BREAK) throw new Error(`${ID}: ${section.label} ends on a rule`);
      sections.push(section);
    }
    if (strophes !== STROPHES[c]) throw new Error(`${ID}: ${label} has ${strophes} strophes, not ${STROPHES[c]}`);
  }
  checkCorrections({ id: ID, misprints: MISPRINTS, printed: PRINTED, met });
  for (const erratum of ERRATA) if ((met.get(erratum) ?? 0) !== erratum[2]) throw new Error(`${ID}: the erratum "${erratum[0]}" is met ${met.get(erratum) ?? 0} times, not ${erratum[2]}`);
  pinned(sections.map(({ label, paragraphs }) => [label, paragraphs.map((p) => (p === BREAK ? null : p.text))]), SECTIONS_SHA256, `${ID}: the Wikisource pages`);
  return carriedSections(sections, { id: ID, reopened: REOPENED });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Songs of Maldoror",
  language: "fr",
  author: "Comte de Lautréamont",
  category: "plays-epics",
  yearLabel: "1869",
  description:
    "Les six chants où Maldoror, en guerre contre Dieu et les hommes, salue le vieil océan, s'unit à la femelle du requin et, du haut de la colonne Vendôme, fait tournoyer au bout d'une corde le jeune Mervyn.",
  books: [
    {
      title: TITLE,
      load: (helpers) => renderedPages(helpers),
      units: (rendered, helpers) => {
        const grouping = withAbbreviations(helpers);
        const units = sectionsOf(rendered).flatMap(({ label, paragraphs }) => groupNested(paragraphs, grouping, { id: ID, section: label }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

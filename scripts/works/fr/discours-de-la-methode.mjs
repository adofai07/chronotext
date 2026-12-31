// Discours de la méthode, René Descartes (Leyde, Jan Maire, 1637).
//
// Source: French Wikisource, "Discours de la méthode/Édition Adam et Tannery" (REVID, pinned at revision 14905560),
// read as MediaWiki renders it (wsRendered in scripts/lib/sources/wikisource.mjs, cached as
// .cache/web/fr/ws/parse-14905560.json). The page transcludes pages 23 to 100 of the scan "Descartes - Œuvres, éd. Adam
// et Tannery, VI.djvu" (Œuvres de Descartes, publiées par Charles Adam et Paul Tannery, tome VI, Paris, Léopold Cerf,
// 1902), 76 of them proofread and 2 validated (checkQuality throws for any page below proofread). The paragraphs taken
// are pinned by their digest (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails loudly.
//
// Edition: Adam and Tannery reprint the text of the first edition, Discours de la methode pour bien conduire sa raison,
// & chercher la verité dans les sciences, Leyde, 1637, in its spelling and punctuation ("ie penſe, donc ie ſuis"): the
// text Descartes published, the famous one, and the one proofread transcription of it. Charles Adam died in 1940 and
// Paul Tannery in 1904; the volume appeared in 1902.
//
// Measured against the scan before the transcription was trusted: five pages read whole on the page images (pages 27,
// 41, 42 and 58, about 1,150 words) showed no departure but the transcription's own marked corrections, and the whole
// text was collated word by word with the scan's text layer, folded for its misreadings of the long s, and its odd
// words listed against a lexicon. That found two slips the transcription keeps from the scan's OCR, each read on the
// page image and put right (ERRATA): "eſlolgnées" for the print's "eſloignées" (page 32) and "diſtindement" for
// "diſtinctement" (page 40, the print's ct ligature).
//
// Cleaning, typography only: the long s (ſ) is set as s, as the plan for these corpora sets it in every text; the
// print's spelling stays otherwise ("vne", "ie", "auſſy", "&"). French spacing is set on every paragraph as it is read
// (frenchSpacing in scripts/lib/french-spacing.mjs), since the rendering gives its no-break spaces as spaces; italics
// go. The vertical bars Adam and Tannery set in the text where a page of the 1637 printing ends ("entre | eux") are
// theirs, and the transcription leaves them out, as do the margin's line numbers and running heads. The transcription
// marks fourteen places where Adam and Tannery's print departs from the 1637 text it reproduces ({{corr}}, the
// correction as its text and the print's reading as its title): each restores the 1637 reading the reprint dropped or
// misprinted ("qu'on eſtimaſt" for "qu'on m'eſtimaſt", page 27, read on the scan; "la lecture des bons liures" for "la
// lecture de tous les bons liures", page 27; "receptable" for "receptacle"), so each is taken (CORRECTIONS), and the
// module throws on any correction it has not listed.
//
// What is taken: Descartes's notice to the reader that heads the text ("Si ce diſcours ſemble trop long…") and the six
// parts, to "les plus honorables emplois de la terre." Left out: the title the print sets above the notice, the closing
// "FIN.", the margin heading of each part (the sections' labels), Descartes's one note in the margin of the fifth part
// ("Heruæus, de motu cordis."), which is a note, as every work leaves its notes out, and Wikisource's header, audio
// player and spelling switch. The Dioptrique, the Météores and the Géométrie, which the 1637 volume printed after the
// Discours, are separate works.
//
// Sections: the notice, labelled with the title the print sets above it ("Discours de la méthode"), then the six parts as
// the margin heads them, "Première partie", "Seconde partie", "Troisiesme partie", "Quatriesme partie", "Cinquiesme
// partie" and "Sixiesme partie".
//
// Grouping: groupSection from madame-bovary.mjs, part by part (no part has a scene break): groupCut
// (scripts/lib/sources/long-sentences.mjs) groups as groupProse does after cutting each sentence longer than a card at
// its clauses, after a comma where no ; or : will do, and a fragment too short for a passage of its own joins a
// neighbour. Descartes's periods often run past a card with no ; or : outside an aside, so 6 of the 350 passages end
// on a comma (CUT_LIMIT). Nothing is left out: the module throws if anything would be. Each passage is read back
// against the text, character by character, which proves that nothing is lost, repeated or changed.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { withAbbreviations } from "./les-dieux-ont-soif.mjs";
import { carriedSections, groupSection } from "./madame-bovary.mjs";

const ID = "discours-de-la-methode";
const TITLE = "Discours de la méthode";
const { checkQuality, renderedText, scanPages, wsRendered } = wikisource("fr");

/** The page: [title, pinned revid]. */
export const PAGE = ["Discours de la méthode/Édition Adam et Tannery", 14905560];
/** The SHA-256 of the sections as read (see sectionsOf). */
const PARAGRAPHS_SHA256 = "dc55f4c2fbc4351afaa1b43d7c6a684aec90c285d23033fd24d7cce38680f79b";

/** The print's title, set above the notice: the notice's section label. */
export const NOTICE = "Discours de la méthode";
/** The margin headings of the six parts, as the transcription gives them (each with a full stop after it). */
export const PARTS = ["Première partie", "Seconde partie", "Troisiesme partie", "Quatriesme partie", "Cinquiesme partie", "Sixiesme partie"];
/** The lines of the print's title, left out. */
const TITLE_LINES = ["DISCOURS", "DE LA MÉTHODE", "POUR BIEN CONDUIRE SA RAISON ET CHERCHER", "LA VERITÉ DANS LES SCIENCES"];

/**
 * The transcription's marked corrections, [the print's reading, the correction, scan page], each met once: every one
 * restores the 1637 text that Adam and Tannery's reprint departs from, and is taken.
 */
export const CORRECTIONS = [
  ["eſtimaſt", "m’eſtimaſt", 27],
  ["des", "de tous les", 27],
  ["luy repreſente bonne ou mauuaiſes", "la luy repreſente bonne ou mauuaiſe", 47],
  ["quelquefois", "quelquefois que", 66],
  ["trouuois", "trouuois toutes", 68],
  ["receptable", "receptacle", 69],
  ["ce", "le", 74],
  ["deſenflent", "ſe deſenflent", 74],
  ["qu’vne", "qu’vne ſeule", 76],
  ["eſtres", "eſtre", 79],
  ["recuës", "receuës", 79],
  ["ces", "ſes", 79],
  ["ſubtiles", "ſubtils", 93],
  ["fu", "fuſt", 96],
];

/** The transcription's slips, each read on the scan: [as transcribed, as printed, scan page]. */
export const ERRATA = [
  ["eſlolgnées", "eſloignées", 32],
  ["diſtindement", "diſtinctement", 40],
];

/** The share of passages that may end inside a sentence, on a comma where a period is cut (see the header). */
export const CUT_LIMIT = 0.018;

/** Abbreviations the text uses, besides the French ones: none it ends a sentence on. */
export const ABBREVIATIONS = [];

/** U+E020 (private use): set before a part's margin heading while the page is read, and taken out again. */
const PART_MARK = "\uE020";
/** The print's margin notes: a part's heading, or Descartes's note on Harvey. */
const MARGIN = /<span style="display: block; float: right;[^"]*"><span style="display:block; margin: 0 0pt 0 7pt; font-size: smaller; line-height: 110%;"><span style="font-size:100%">([\s\S]*?)<\/span><\/span><\/span>/g;
/** Descartes's margin note on Harvey, left out. */
const HARVEY = "Heruæus,<br /><i>de motu cordis</i>.";

/** Applies `[from, to]` pairs to `text`, each exactly once, or throws. */
function replaceOnce(text, pairs, what) {
  let out = text;
  for (const [from, to] of pairs) {
    const at = out.indexOf(from);
    if (at < 0 || out.indexOf(from, at + 1) >= 0) throw new Error(`${ID}: ${what} "${from}" is not found exactly once`);
    out = out.slice(0, at) + to + out.slice(at + from.length);
  }
  return out;
}

/** The long s as s (see the header). */
export const shortS = (text) => text.replaceAll("ſ", "s");

/**
 * The work's sections [{ label, paragraphs }], each paragraph { text, kind: "prose", before: " " } with the long s set as
 * s and French spacing set, from the rendered page (see the header). Throws on anything it does not expect.
 */
export function sectionsOf(page) {
  let html = page.html;
  // The marked corrections, each decided (CORRECTIONS), and each met once.
  const met = new Map();
  html = html.replace(/<span class="coquille" title="([^"]*)">([^<]*)<\/span>/g, (_, print, read) => {
    const [p, r] = [decodeEntities(print), decodeEntities(read)];
    const entry = CORRECTIONS.find(([a, b]) => a === p && b === r);
    if (!entry) throw new Error(`${ID}: the transcription corrects "${p}" to "${r}", which the module has not decided`);
    met.set(entry, (met.get(entry) ?? 0) + 1);
    return r;
  });
  for (const entry of CORRECTIONS) if (met.get(entry) !== 1) throw new Error(`${ID}: the correction "${entry[0]}" → "${entry[1]}" is met ${met.get(entry) ?? 0} times`);
  // The margin: a part's heading marks where it begins; the note on Harvey goes.
  const margins = [];
  html = html.replace(MARGIN, (_, inner) => {
    margins.push(inner);
    if (inner === HARVEY) return "";
    const heading = inner.replace(/<span class="sc">([^<]*)<br \/>([^<]*)<\/span>\./, "$1 $2");
    const k = PARTS.indexOf(heading);
    if (k < 0) throw new Error(`${ID}: a note in the margin the module does not know: "${inner}"`);
    return `</p><p>${PART_MARK}${k}</p><p>`;
  });
  if (margins.length !== PARTS.length + 1) throw new Error(`${ID}: ${margins.length} notes in the margin, not ${PARTS.length + 1}`);
  if (/float:\s*right|class="coquille"/.test(html)) throw new Error(`${ID}: a note or correction left unread`);
  const { headings, paragraphs, missingPages } = renderedText(html);
  if (missingPages.length) throw new Error(`${ID}: missing scan pages ${missingPages.join(", ")}`);
  if (headings.length) throw new Error(`${ID}: headings ${headings.map(({ title }) => title).join(" / ")}`);
  const texts = paragraphs.map((p) => {
    if (typeof p !== "string") throw new Error(`${ID}: a scene break`);
    return p;
  });
  if (texts.slice(0, TITLE_LINES.length).join("|") !== TITLE_LINES.join("|")) throw new Error(`${ID}: the page does not open on the title: ${texts.slice(0, 4).join(" / ")}`);
  if (texts.at(-1) !== "FIN.") throw new Error(`${ID}: the text does not end on "FIN."`);
  const body = texts.slice(TITLE_LINES.length, -1);
  pinned(body, PARAGRAPHS_SHA256, `${ID}: the Wikisource page`);
  const sections = [{ label: NOTICE, paragraphs: [] }];
  for (const text of body) {
    if (text.startsWith(PART_MARK)) {
      const k = Number(text.slice(1));
      if (k !== sections.length - 1) throw new Error(`${ID}: the parts are out of order at ${PARTS[k]}`);
      sections.push({ label: PARTS[k], paragraphs: [] });
      continue;
    }
    if (text.includes("\n") || text.includes(PART_MARK)) throw new Error(`${ID}: a paragraph of several lines: "${text.slice(0, 60)}"`);
    sections.at(-1).paragraphs.push(text);
  }
  if (sections.length !== PARTS.length + 1 || sections.some(({ paragraphs: p }) => !p.length)) throw new Error(`${ID}: ${sections.length - 1} parts`);
  // The transcription's slips, each found once in the whole text.
  const joined = replaceOnce(sections.map(({ paragraphs: p }) => p.join("\u001E")).join("\u001D"), ERRATA.map(([from, to]) => [from, to]), "the slip");
  return joined.split("\u001D").map((part, i) => ({
    label: sections[i].label,
    paragraphs: part.split("\u001E").map((text) => ({ text: frenchSpacing(shortS(text)), kind: "prose", before: " " })),
  }));
}

/** The sections as units { section, text, … } (see the header). */
export function unitsOf(sections, helpers) {
  carriedSections(sections, { id: ID, reopened: 0 });
  const bound = withAbbreviations(helpers, ABBREVIATIONS);
  return sections.flatMap(({ label, paragraphs }) => groupSection(paragraphs, bound, { id: ID, section: label }));
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Discourse on the Method",
  language: "fr",
  author: "René Descartes",
  category: "history-documents",
  yearLabel: "1637",
  description:
    "Descartes raconte comment, déçu par ce qu'il avait appris au collège, il s'est fait une méthode pour bien conduire sa raison, en a tiré une morale par provision et, doutant de tout, a trouvé dans sa propre pensée le premier principe de sa philosophie.",
  books: [
    {
      title: TITLE,
      load: async (helpers) => {
        const page = await wsRendered(helpers, PAGE[1], { title: PAGE[0] });
        await checkQuality(helpers, scanPages(page.html), { what: ID, name: `${ID}-quality` });
        return page;
      },
      units: (page, helpers) => {
        const units = unitsOf(sectionsOf(page), helpers);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

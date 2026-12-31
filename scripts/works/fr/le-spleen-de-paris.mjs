// Le Spleen de Paris, Charles Baudelaire: the prose poems that the first edition titles "Petits poëmes en prose"
// (Œuvres complètes, tome IV, Paris, Michel Lévy frères, 1869).
//
// Source: French Wikisource, "Petits Poèmes en prose" (ROOT, pinned at revision 14944481), whose table, transcluded
// from the print's own (scan pages 477–478), lists the pages of the dedication, the fifty poems and the "Épilogue",
// one page per piece (PAGES), each pinned to its revision and read as MediaWiki renders it (wsRenderedPages in
// scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module checks that the table
// lists those pages, in that order. Two of its links lead to a page that lists the poem's editions ("L'Horloge (Le
// Spleen de Paris)", "Le Crépuscule du soir (Le Spleen de Paris)"); the module reads this edition's page instead (the
// third field of PAGES). The pages transclude the scan "Baudelaire - Petits poèmes en prose 1868.djvu" (archive.org
// petitspoemesenp00baudgoog), all of whose pages taken are validated or proofread (checkQuality throws for any below
// proofread); the sections taken are pinned by their digest (SECTIONS_SHA256), so that a proofreader's later change to
// a scan page fails loudly.
//
// Edition: the first edition in book form, the fourth volume of the Œuvres complètes that Asselineau and Banville
// published after Baudelaire's death, following the list he had drawn up. No edition appeared in his lifetime, so this
// is the original text, and the one readers know; the work is known as "Le Spleen de Paris", the title Baudelaire
// meant for it, and this edition prints it as "Petits poëmes en prose".
//
// Checked against the print: the transcription was read against the page images (Wikimedia Commons, the scan above) on
// nine pages spread over the book (pp. 9, 10, 37, 69, 101, 107, 108, 131 and 157 of the scan, about 1,900 words) and
// departs from them nowhere; it keeps the print's spelling ("poëte", "rhythme", "non-seulement") and accents the
// capitals the print sets plain ("À voir", "Âme"), as French typography does, and it closes the print's line-end "«"
// that reopened a quotation on each line ("puis- / « que cela vous est agréable") into the running line, as the print's
// lines are not kept. The transcription marks one misprint it corrects ({{corr}}, the correction with the print's
// reading as its title): "une intrigue superfine" in the dedication, set as "superflue", the reading that makes sense
// of the sentence ("je ne suspends pas la volonté rétive de celui-ci au fil interminable d'une intrigue superflue") and
// later editions read (MISPRINTS). The module throws on a correction it has not decided. One slip of the print is put
// right (ERRATA): in "Les Vocations" the third boy's speech resumes after "dit alors le troisième, …" with no « before
// "Moi, je vais vous raconter" (p. 107 of the scan), though the » that ends it closes it; and one of the transcription,
// the space it leaves out after the second boy's "regardez là-bas… !", before "Le voyez-vous ?".
//
// What is taken: the dedication to Arsène Houssaye ("Mon cher ami, je vous envoie…", with its closing and the initials
// "C. B."), the fifty poems, each with the lines the print sets under its title ("À ÉDOUARD MANET", "N'IMPORTE OÙ HORS
// DU MONDE."), and the verse "Épilogue" ("Le cœur content, je suis monté sur la montagne") that the edition prints
// after the fiftieth poem, as the close of the collection its table lists, from "Mon cher ami" to "Que ne comprennent
// pas les vulgaires profanes.". Left out: the volume's half-title, Les Paradis artificiels and the rest of the volume,
// the table, Wikisource's header and notes, and the rule the print sets after each poem.
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), since the rendering gives its no-break spaces as
// spaces. Italics go ("Gaspard de la Nuit"). The print reopens each paragraph of a quotation that runs over several
// with «, in the old way (the speeches of "La Femme sauvage et la Petite-Maîtresse", the friend's tale in "La Corde"):
// each such mark becomes the » that carries a quotation on (the guillemet de suite), as French sets it now
// (carriedSections in madame-bovary.mjs; REOPENED counts them). In "Les Vocations" the print leaves the fourth boy's
// speech open over the paragraphs where he gives the bohemians' words, each in quotation marks of its own, and resumes
// it with « ("« J'ai tout retenu"): it is closed at the end of the paragraph before them (CLOSE_BEFORE, a » with its
// space added), as the print's marks would read in today's typography.
//
// Sections: "À Arsène Houssaye", then each poem by its numeral and its title as the print's table gives it ("I.
// L'Étranger" to "L. Les Bons Chiens"; the dedication or the French title the table adds after a dash, "La Corde. —
// À Édouard Manet", is not part of the citation), then "Épilogue". The module checks the numerals in order and each
// page's heading against the table.
//
// Grouping: the prose by groupSection (madame-bovary.mjs) piece by piece, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does, after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour, and
// each passage is read back against the text, character by character, which proves that nothing is lost, repeated or
// changed. The lines set apart (a poem's dedication, the dedication's closing) are grouped with what follows them or
// with what they close. The "Épilogue" by groupStanzas (les-fleurs-du-mal.mjs), stanza by stanza. Nothing of the
// work is left out: the module throws if anything would be.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { MARK, fold, groupStanzas, markedParagraphs, poemBlocks, romanValue, titleCase, wikiPoemPages } from "./les-fleurs-du-mal.mjs";
import { checkCorrections, decideCorrections, withAbbreviations } from "./les-dieux-ont-soif.mjs";
import { carriedSections, groupSection } from "./madame-bovary.mjs";

const ID = "le-spleen-de-paris";
const TITLE = "Petits poëmes en prose";
const { renderedText } = wikisource("fr");

/** The root page, whose table lists the pieces' pages: [title, pinned revid]. */
const ROOT = ["Petits Poèmes en prose", 14944481];
/**
 * The pieces' pages, in order: [title, pinned revid], and for a page the root's table does not link to itself, the
 * title it links to (a page listing the poem's editions, of which this is one).
 */
export const PAGES = [
  ["À Arsène Houssaye (Baudelaire)", 5747047], ["L’Étranger", 11734525], ["Le Désespoir de la vieille", 15074801],
  ["Le Confiteor de l’artiste", 15074775], ["Un plaisant", 11734479], ["La Chambre double", 15074819],
  ["Chacun sa chimère", 15074763], ["Le Fou et la Vénus", 11734531], ["Le Chien et le Flacon", 15074770],
  ["Le Mauvais Vitrier", 11734587], ["À une heure du matin", 15075320],
  ["La Femme sauvage et la Petite-Maîtresse", 11734536], ["Les Foules", 11734549], ["Les Veuves", 11734537],
  ["Le Vieux Saltimbanque", 11734507], ["Le Gâteau (Le Spleen de Paris)", 11734509],
  ["Petits Poèmes en prose/L’Horloge", 15074069, "L’Horloge (Le Spleen de Paris)"],
  ["Un hémisphère dans une chevelure", 16272575], ["L’Invitation au voyage (Le Spleen de Paris)", 12997504],
  ["Le Joujou du pauvre", 12327012], ["Les Dons des fées", 15074806],
  ["Les Tentations ou Éros, Plutus et la Gloire", 11734516],
  ["Petits Poèmes en prose/Le Crépuscule du soir", 15074780, "Le Crépuscule du soir (Le Spleen de Paris)"],
  ["La Solitude (Le Spleen de Paris)", 11734519], ["Petits Poèmes en prose/Les Projets", 11870291],
  ["La Belle Dorothée", 15075349], ["Les Yeux des pauvres", 12582428], ["Une mort héroïque", 11734494],
  ["La Fausse Monnaie", 11734497], ["Le Joueur généreux", 11734499], ["La Corde", 15074779],
  ["Les Vocations", 11734502], ["Petits Poèmes en prose/Le Thyrse", 11734577], ["Enivrez-vous", 15074816],
  ["Déjà !", 15074800], ["Les Fenêtres (Le Spleen de Paris)", 11734503], ["Le Désir de peindre", 15074802],
  ["Les Bienfaits de la lune", 15075351], ["Laquelle est la vraie ?", 11734506], ["Un cheval de race", 15074769],
  ["Le Miroir", 5747087], ["Le Port", 11734489], ["Portraits de maîtresses", 11734488],
  ["Le Galant Tireur", 11734591], ["La Soupe et les Nuages", 12692571], ["Le Tir et le Cimetière", 11734595],
  ["Perte d’auréole", 14223176], ["Mademoiselle Bistouri", 11734600], ["Anywhere out of the world", 14201436],
  ["Assommons les pauvres !", 15075322], ["Les Bons Chiens", 15075354], ["Épilogue (Le Spleen de Paris)", 15075357],
];
/** The SHA-256 of the sections as read, [label, paragraphs] (see sectionsOf). */
const SECTIONS_SHA256 = "2861e28f7f01ffb5fc684938ddfb235f0ef9a06bfc9530ff06c63a12f546ef0f";

/** The print's misprints the transcription corrects, each [print, correction, times], with the scan page. */
export const MISPRINTS = [["superfine", "superflue", 1]]; // page 9
/**
 * The slips put right, each [as rendered, read, times], applied to the rendered page: a « the print leaves out in
 * "Les Vocations" (p. 107 of the scan), where the third boy's speech resumes after "dit alors le troisième, …", which
 * the » that ends it closes; and the space the transcription leaves out after the second boy's "là-bas… !", before
 * the next sentence ("Le voyez-vous ?").
 */
export const ERRATA = [
  ["singulières. Moi, je vais vous raconter", "singulières. « Moi, je vais vous raconter", 1],
  ["regardez là-bas…&#160;!<i>Le</i> voyez-vous", "regardez là-bas…&#160;! <i>Le</i> voyez-vous", 1],
];
/**
 * The quotations the print leaves open over paragraphs of a tale told inside them, closed at the end of the paragraph
 * before the one named (carriedSections' `closeBefore`): the fourth boy's speech in "Les Vocations", which his tale
 * of the bohemians interrupts with their own words, each in its paragraph, before "« J'ai tout retenu" resumes it.
 */
const CLOSE_BEFORE = ["Alors l’un a dit"];
/** How many poems the print numbers. */
const POEMS = 50;
/** How many paragraphs reopen with « a quotation the one before leaves open (see the header). */
const REOPENED = 21;
/** The dedication's closing, which the print sets to the right, each on a line of its own. */
const CLOSING = ["Votre bien affectionné,", "C. B."];

/** The print's table, read from the root page: Map(numeral → the title it gives the poem, without what a dash adds). */
function tableOfContents(rootHtml) {
  const { paragraphs } = renderedText(rootHtml);
  const titles = new Map();
  for (const [i, text] of paragraphs.entries()) {
    const numeral = /^([IVXL]+)\.$/.exec(text);
    if (numeral) titles.set(numeral[1], paragraphs[i + 1].replace(/\. — .*$/, ""));
  }
  if (titles.size !== POEMS) throw new Error(`${ID}: the table lists ${titles.size} poems`);
  return titles;
}

/** A rendered page's HTML with ERRATA applied, each counted in `met`. */
function applyErrata(html, met) {
  let out = html;
  for (const erratum of ERRATA) {
    const [print, read] = erratum;
    const found = out.split(print).length - 1;
    if (found) met.set(erratum, (met.get(erratum) ?? 0) + found);
    out = out.replaceAll(print, read);
  }
  return out;
}

/** A paragraph as groupSection takes it: { text, kind, before } (French spacing is set by markedParagraphs). */
function paragraph(text, kind, previous) {
  const before = kind === "prose" ? (previous && previous.kind !== "prose" ? "\n" : " ") : "\n";
  return { text, kind, before };
}

/**
 * The work as sections [{ label, paragraphs }] for the prose (paragraphs as groupSection takes them, their quotations
 * carried) and [{ label, blocks }] for the "Épilogue" (blocks as groupStanzas takes them), in reading order, from the
 * rendered pages [root, ...pieces].
 */
export function sectionsOf(rendered) {
  const [root, ...pages] = rendered;
  const titles = tableOfContents(root.html);
  const met = new Map();
  const sections = [];
  let number = 0;
  for (const [p, page] of pages.entries()) {
    const what = `${ID}: ${PAGES[p][0]}`;
    const prepare = (html) => applyErrata(decideCorrections(html, { id: ID, page: PAGES[p][0], misprints: MISPRINTS, met }), met);
    const read = markedParagraphs(page.html, { what, prepare });
    let k = 0;
    if (p === 0 && read[k]?.mark === MARK.part && read[k].lines.join(" ") === "PETITS POËMES EN PROSE") k++;
    if (read[k]?.mark !== MARK.poem) throw new Error(`${what}: no heading`);
    const heading = read[k].lines.join(" ");
    k++;
    let label;
    if (p === 0) {
      if (heading !== "À ARSÈNE HOUSSAYE") throw new Error(`${what}: the heading "${heading}"`);
      label = "À Arsène Houssaye";
    } else if (p === pages.length - 1) {
      if (heading !== "ÉPILOGUE") throw new Error(`${what}: the heading "${heading}"`);
      sections.push({ label: "Épilogue", blocks: poemBlocks(read.slice(k), { what }) });
      continue;
    } else {
      const found = /^([IVXL]+) (.+)$/.exec(heading);
      if (!found || romanValue(found[1]) !== ++number) throw new Error(`${what}: the heading "${heading}" where poem ${number} was expected`);
      const title = titles.get(found[1]);
      if (fold(found[2]) !== fold(title.replace(/,/g, ""))) throw new Error(`${what}: the heading "${heading}" is not the table's "${title}"`);
      label = frenchSpacing(`${found[1]}. ${title}`);
    }
    const paragraphs = [];
    for (const { mark, lines: all } of read.slice(k)) {
      // A blank line the transcription leaves at a page's foot inside a paragraph is layout.
      const lines = all.filter((line) => line !== MARK.stanza);
      const previous = paragraphs.at(-1);
      if (mark === MARK.centred) paragraphs.push(paragraph(lines.join("\n"), "lines", previous));
      else if (mark === MARK.right || (p === 0 && CLOSING.includes(lines.join(" ")))) {
        if (p !== 0 || !CLOSING.includes(lines.join(" "))) throw new Error(`${what}: a line set to the right: "${lines.join(" ")}"`);
        paragraphs.push(paragraph(lines.join("\n"), "lines", previous));
      } else if (mark === null) {
        if (lines.length !== 1) throw new Error(`${what}: a paragraph of several lines: "${lines.join(" / ").slice(0, 60)}"`);
        paragraphs.push(paragraph(lines[0], "prose", previous));
      } else throw new Error(`${what}: a block the module does not read: "${lines.join(" / ").slice(0, 60)}"`);
    }
    if (!paragraphs.length) throw new Error(`${what}: no text`);
    sections.push({ label, book: null, paragraphs });
  }
  if (number !== POEMS) throw new Error(`${ID}: ${number} poems, not ${POEMS}`);
  checkCorrections({ id: ID, misprints: MISPRINTS, met });
  for (const erratum of ERRATA) if ((met.get(erratum) ?? 0) !== erratum[2]) throw new Error(`${ID}: the erratum "${erratum[0]}" is met ${met.get(erratum) ?? 0} times, not ${erratum[2]}`);
  pinned(sections.map(({ label, paragraphs, blocks }) => [label, paragraphs ?? blocks]), SECTIONS_SHA256, `${ID}: the Wikisource pages`);
  const prose = carriedSections(sections.filter(({ paragraphs }) => paragraphs), { id: ID, reopened: REOPENED, closeBefore: CLOSE_BEFORE });
  return sections.map((section) => (section.paragraphs ? prose.find(({ label }) => label === section.label) : section));
}

export default {
  id: ID,
  title: "Le Spleen de Paris",
  englishTitle: "Paris Spleen",
  language: "fr",
  author: "Charles Baudelaire",
  category: "plays-epics",
  yearLabel: "1869",
  description:
    "Les cinquante poèmes en prose, de L'Étranger aux Bons Chiens, où Baudelaire promène dans Paris ses foules, ses veuves, ses vieux saltimbanques et ses pauvres, que la première édition intitule Petits poëmes en prose.",
  books: [
    {
      title: TITLE,
      load: (helpers) =>
        wikiPoemPages(helpers, { id: ID, root: ROOT, pages: PAGES.map(([title, revid]) => [title, revid]), listed: PAGES.map(([title, , listed]) => listed ?? title) }),
      units: (rendered, helpers) => {
        const grouping = withAbbreviations(helpers);
        const units = sectionsOf(rendered).flatMap(({ label, paragraphs, blocks }) =>
          paragraphs
            ? groupSection(paragraphs, grouping, { id: ID, section: label })
            : groupStanzas(blocks, { what: `${ID}: ${label}` }).map((unit) => ({ section: label, ...unit })),
        );
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

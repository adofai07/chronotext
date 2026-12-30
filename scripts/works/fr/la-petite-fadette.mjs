// La Petite Fadette, George Sand (Le Crédit, 1848–1849; Michel Lévy frères, 1849).
//
// Source: Project Gutenberg #34204 (https://www.gutenberg.org/ebooks/34204, released 3 November 2010, produced by
// Claudine Corbasson and the Online Distributed Proofreading Team from the page images of the Bibliothèque nationale de
// France on Gallica), the file fetchText caches as .cache/gutenberg/34204.txt, pinned by its SHA-256 (gutenbergText in
// scripts/lib/sources/gutenberg.mjs). Its title page reads "La Petite Fadette, par George Sand, nouvelle édition,
// Paris, Michel Lévy frères, éditeurs … 1869": a printing of Sand's lifetime, of the text she published in 1849 with
// the notice she wrote for it in 1851. Edition: the lifetime printing, which the research preferred to the posthumous
// Calmann-Lévy printing of 1926 that fr.wikisource transcribes (La Petite Fadette, from Livre:Sand - La Petite Fadette,
// Calmann-Lévy.djvu), against which it was read: the two differ in some sixty small readings (the 1926 printing spells
// out the sums, "dix-huit livres" for "18 livres", and has slips of its own), none of them a slip of the transcription
// that the context shows, so none is changed. The transcribers mended fifteen printer's slips, which they list at the
// end. The 1869 printing, as the transcription gives it, has neither the dedication to Armand Barbès nor the preface in
// dialogue of the first edition ("Nohant, septembre 1848"), which the 1926 printing has: the module takes the edition
// as it is. Sand died in 1876.
//
// What is taken: the novel with Sand's notice (signed and dated "Nohant, 21 décembre 1851"), from "Le père Barbeau de
// la Cosse n'était pas mal dans ses affaires" to "parce qu'il avait le cœur trop sensible et trop passionné.", its
// forty chapters. Left out: the transcribers' note ("Au lecteur") and their list of corrections at the end, the title
// page, the publisher's list of Sand's works and the printer's line, the closing "FIN.", and the one footnote with its
// call (a gloss of "nape": "Napée, Nymphæa, Nénufar."), as the catalog leaves out footnotes.
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—); where the .txt writes "oe" for the ligature (coeur, soeur, boeufs, moeurs), the ebook's HTML, pinned by its
// SHA-256, gives œ, and each word is taken as the HTML spells it (restoreLigatures in
// scripts/works/fr/le-grand-meaulnes.mjs). French spacing is set at load (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), paragraph by paragraph and line by line, in place
// of the transcription's unspaced marks and of the dashes it runs together with the words on either side. The print's
// spelling stays ("poëte", "très-porté").
//
// Lines set apart, each on a line of its own: the signature and date of the notice, and the rhymes the children sing at
// the Fadette ("Fadet, fadet, petit fadet", "Grelet, grelet, petit grelet"); the prose after them starts a line again.
//
// Sections: "Notice" (the print's heading), then the forty chapters, "Chapitre I" to "Chapitre XL" (the print heads
// each with its numeral alone).
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per chapter, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour. No
// sentence ends inside a block of lines set apart. Nothing of the novel is left out: the module throws if anything
// would be, and each passage is read back against the text, character by character, which proves that nothing is lost,
// repeated or changed. The only characters a passage may add are the guillemets grouping sets where it cuts a
// quotation, with their narrow no-break space, recorded as its `opens` and `closes`.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { restoreLigatures } from "./le-grand-meaulnes.mjs";
import { carriedSections, groupSection, readWork, roman } from "./madame-bovary.mjs";

const ID = "la-petite-fadette";
const GUTENBERG = 34204;
const SHA256 = "9c87b99044607d9c8c50a29b4d06be2a7fb7f8566a2c35987c15547b7d8541a8";
const TITLE = "La Petite Fadette";
/** The ebook's HTML, for the ligature the .txt writes as "oe", and how many words of the file take œ from it. */
const HTML = {
  url: "https://gutenberg.pglaf.org/cache/epub/34204/pg34204-images.html",
  name: "fr/gutenberg/pg34204-images.html",
  sha256: "67b21fa1052b5eb90d1ea0e94d5b2349af6c60758f17716859239399ecd692b7",
  restored: 157,
};

/** How many chapters the novel has. */
const CHAPTERS = 40;
/** The notice's section. */
export const NOTICE = "Notice";
/** The section labels, in order. */
export const LABELS = [NOTICE, ...Array.from({ length: CHAPTERS }, (_, i) => `Chapitre ${roman(i + 1)}`)];

/**
 * [the transcription's text, the text read, how many times]: the footnote and its call. (The last chapter's heading,
 * "XL", is set without the full stop the other thirty-nine have; the headings below take it as it is.)
 */
export const ERRATA = [
  ["fleur de nape[1], la bouche", "fleur de nape, la bouche", 1],
  ["\n\n  [1] Napée, Nymphæa, Nénufar.\n", "\n", 1],
];

/** The blocks set apart, by their first line, each line a line of its own. */
const SET_APART = new Map([
  ["GEORGE SAND.", "lines"],
  ["Nohant, 21 décembre 1851.", "lines"],
  ["Fadet, fadet, petit fadet,", "lines"],
  ["J'ai pris ma cape et mon capet,", "lines"],
  ["Prends ta leçon et ton paquet,", "lines"],
  ["Grelet, grelet, petit grelet,", "lines"],
]);

/** The novel as [label, paragraphs] in reading order, from the transcription with its œ restored. */
export function sectionsOf(text) {
  const headings = [{ lines: ["NOTICE"], label: NOTICE }];
  for (let n = 1; n <= CHAPTERS; n++) {
    const numeral = n === CHAPTERS ? roman(n) : `${roman(n)}.`;
    headings.push({ lines: [...(n === 1 ? ["LA PETITE FADETTE"] : []), numeral], label: LABELS[n] });
  }
  const sections = readWork(text, { id: ID, volume: `Gutenberg #${GUTENBERG}`, headings, end: ["FIN."], setApart: SET_APART, errata: ERRATA });
  return carriedSections(sections, { id: ID, reopened: 0 }).map(({ label, paragraphs }) => [label, paragraphs]);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Little Fadette (Fanchon the Cricket)",
  language: "fr",
  author: "George Sand",
  category: "novels",
  yearLabel: "1849",
  description: "Dans le Berry, Landry, l'un des deux bessons du père Barbeau, s'éprend de la petite Fadette, la sauvageonne que tout le pays tient pour une sorcière, au grand désespoir de son frère jumeau Sylvinet.",
  books: [
    {
      title: TITLE,
      load: async (helpers) => {
        const text = await gutenbergText(helpers, GUTENBERG, SHA256);
        const html = pinned(await helpers.fetchWeb(HTML.url, HTML.name), HTML.sha256, `${ID}: the HTML of Gutenberg #${GUTENBERG}`);
        return restoreLigatures(text, html, HTML.restored, ID);
      },
      units: (text, helpers) => {
        const units = sectionsOf(text).flatMap(([section, paragraphs]) => groupSection(paragraphs, helpers, { id: ID, section }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

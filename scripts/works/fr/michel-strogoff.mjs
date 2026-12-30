// Michel Strogoff, Jules Verne (Paris, J. Hetzel et Cie, 1876).
//
// Source: French Wikisource, "Michel Strogoff", the 32 chapter pages of its two parts (PAGES, each pinned to its
// revision and read as MediaWiki renders it: wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as
// .cache/web/fr/ws/parse-<revid>.json), transcluded from the scan "Verne - Michel Strogoff - Un drame au Mexique,
// 1905.djvu" (J. Hetzel et Cie, Paris, 1905, illustrated by Jules Férat; the Bibliothèque nationale de France's copy).
// The headings and paragraphs taken are pinned by their digest (PARAGRAPHS_SHA256), so that a proofreader's later
// change to a scan page fails loudly; every one of the 342 scan pages the chapters are transcluded from is validated,
// and checkQuality throws for any below "proofread".
//
// Edition: a late printing (1905, the year of Verne's death) of Hetzel's illustrated edition, the closest to the
// author's final text with a proofread transcription. The transcription reads as an earlier e-text (Project Gutenberg
// #7442, from Gallica's images of another printing) does, which Wikisource's proofreaders checked against this scan
// page by page. Of ten passages taken at random, the nine found on the scan read as the print does; the two paragraphs
// that end on no stop end on a comma the print does not have, and are put right (ERRATA), read on the scan.
//
// What is taken: the novel's two parts, from "« Sire, une nouvelle dépêche." to "c'est l'histoire de ses épreuves qui
// méritait d'être racontée.". Left out: "Un drame au Mexique", the story that shares the volume; the lines over each
// part ("PREMIÈRE PARTIE") and the one that closes the first ("FIN DE LA PREMIÈRE PARTIE."); Férat's illustrations and
// their captions; the table of contents; and the footnotes (the corpus keeps no footnotes, the author's own among
// them).
//
// Cleaning, typography only: French spacing is set on every line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs), since the rendering gives its no-break spaces as spaces. A superscript o after a
// figure is º ("1º Défense"), as the corpus writes it; other superscripts read as letters ("Mme", "XVIIIe"). The
// transcription's corrections of the print's misprints ({{corr}}: "Esthioniens" read "Esthoniens", "Féofar-Kan"
// "Féofar-Khan", and four more) are taken, as a DTA <corr> is.
//
// Lines set apart, as the print sets them: the governor's decree at Nijni-Novgorod, the gipsy's song, the journalists'
// telegrams (their addresses and datelines) and the lines of Béranger that Alcide Jolivet hums (SET_APART).
//
// Sections: the chapters, cited as French cites the novel's parts, with the chapter's title as the table of contents
// prints it ("Première partie, chapitre I. Une fête au Palais-Neuf"); the module checks each title against the heading
// over its chapter, which the print sets in small capitals (and as "Ninji-Novgorod" over chapter IV).
//
// Grouping: as for Voyage au centre de la Terre (verneUnits in scripts/works/fr/voyage-au-centre-de-la-terre.mjs): each
// sentence longer than a card cut at its clauses, nothing left out, each passage read back against the text; the
// print's quotation marks carried as the corpus reads them, with the places where it leaves a speech open over the
// narration after it closed there (CLOSE_BEFORE) and those where replies close a quotation it never opened opened
// (OPEN_AT).

import { fold, loadChapters, readChapters, roman, verneSections, verneUnits } from "./voyage-au-centre-de-la-terre.mjs";

const ID = "michel-strogoff";
const TITLE = "Michel Strogoff";
const ROOT = "Michel Strogoff";

/** The parts: their labels, the line over their first chapter, and their chapters' titles, as the table prints them. */
const PARTS = [
  [
    "Première partie",
    "PREMIÈRE PARTIE",
    [
      "Une fête au Palais-Neuf", "Russes et Tartares", "Michel Strogoff", "De Moscou à Nijni-Novgorod", "Un arrêté en deux articles",
      "Frère et sœur", "En descendant le Volga", "En remontant la Kama", "En tarentass nuit et jour", "Un orage dans les monts Ourals",
      "Voyageurs en détresse", "Une provocation", "Au-dessus de tout, le devoir", "Mère et fils", "Les marais de la Baraba",
      "Un dernier effort", "Versets et chansons",
    ],
  ],
  [
    "Deuxième partie",
    "DEUXIÈME PARTIE",
    [
      "Un camp tartare", "Une attitude d’Alcide Jolivet", "Coup pour coup", "L’entrée triomphale", "Regarde de tous tes yeux, regarde\u202F!",
      "Un ami de grande route", "Le passage de l’Yeniseï", "Un lièvre qui traverse la route", "Dans la steppe", "Baïkal et Angara",
      "Entre deux rives", "Irkoutsk", "Un courrier du czar", "La nuit du 5 au 6 octobre", "Conclusion",
    ],
  ],
];
/** The headings that do not read as the table prints their title, as the rendering gives them. */
const HEADING_SLIPS = new Set(["DE MOSCOU À NINJI-NOVGOROD."]);
/** The line that closes the first part. */
const CLOSING = "FIN DE LA PREMIÈRE PARTIE.";

const REVIDS = [
  12398492, 12400365, 12408723, 12409183, 12415545, 12418617, 12419281, 12419302, 12419316, 12450396,
  12451953, 12452306, 12452483, 12452531, 12452585, 12453737, 12454258, 12454261, 12454269, 12456052,
  12456233, 12456400, 12456858, 12456883, 12462650, 12462706, 12462763, 12463018, 12463118, 12463176,
  12463204, 12463982,
];
/** Each chapter as [part index, chapter number]. */
const CHAPTERS = PARTS.flatMap(([, , titles], p) => titles.map((_, c) => [p, c + 1]));
/** The chapter pages, in order: [subpage, pinned revid]. */
export const PAGES = CHAPTERS.map(([p, n], i) => [`Partie ${p + 1}/Chapitre ${n}`, REVIDS[i]]);
/** The SHA-256 of the pages' headings and paragraphs as read (readChapters). */
const PARAGRAPHS_SHA256 = "66567e642234dc8b9eb3a6c5e5c2ea586ae0f4161563c86cc4807f321c01e5fa";

/** The paragraphs set apart, by their first line as read, and how each is read (verneSections). */
const SET_APART = new Map([
  ["« ARRÊTÉ DU GOUVERNEUR DE NIJNI-NOVGOROD.", "lines"],
  ["« 1º Défense à tout sujet russe de sortir de la province, pour quelque cause que ce soit.", "lines"],
  ["« 2º Ordre à tous étrangers d’origine asiatique de quitter la province dans les vingt-quatre heures. »", "lines"],
  ["Le corail luit sur ma peau brune,", "verse"],
  ["L’épingle d’or à mon chignon !", "verse line"],
  ["Je vais chercher fortune", "verse line"],
  ["Au pays de…", "verse line"],
  ["« Daily-Telegraph, Londres.", "lines"],
  ["« De Kolyvan, gouvernement d’Omsk, Sibérie, 6 août.", "lines"],
  ["« Madeleine Jolivet,", "lines"],
  ["Il est un petit homme,", "verse"],
  ["Joufflu comme une pomme,", "verse"],
]);

/** [as the transcription has it, as the print reads, how many times], each read on the scan (the leaf named). */
export const ERRATA = [
  ["c’était, entre tous, Michel Strogoff,", "c’était, entre tous, Michel Strogoff.", 1], // leaf 32
  ["— À peu près en même temps que vous, répondit Wassili Fédor,", "— À peu près en même temps que vous, répondit Wassili Fédor.", 1], // leaf 330
];
/** The paragraphs before which a quotation the print leaves open is closed (carryQuotations). */
export const CLOSE_BEFORE = ["Ce que Michel Strogoff, en effet,"];
/** The replies at whose start a quotation the print never opened is opened (carryQuotations). */
export const OPEN_AT = [];

/** The novel's chapters as [label, paragraphs], from the pages read: headings checked, the parts' lines left out. */
export function chaptersOf(read) {
  return read.map(({ headings, paragraphs }, i) => {
    const [p, n] = CHAPTERS[i];
    const [part, line, titles] = PARTS[p];
    const title = titles[n - 1];
    const before = n === 1 ? 1 : 0;
    const [heading, ...more] = headings;
    if (more.length || heading?.level !== 3 || heading.index !== before || (fold(heading.title) !== fold(title) && !HEADING_SLIPS.has(heading.title))) {
      throw new Error(`${ID}: ${part}, chapter ${n} is headed ${JSON.stringify(headings)}`);
    }
    if (before && paragraphs[0] !== line) throw new Error(`${ID}: ${part} opens on ${JSON.stringify(paragraphs[0])}`);
    let body = paragraphs.slice(before);
    if (p === 0 && n === titles.length) {
      if (body.at(-1) !== CLOSING) throw new Error(`${ID}: ${part} ends on ${JSON.stringify(body.at(-1))}`);
      body = body.slice(0, -1);
    }
    return [`${part}, chapitre ${roman(n)}. ${title}`, body];
  });
}

/** The novel's sections (verneSections), from the rendered pages. */
export function sectionsOf(pages) {
  const read = readChapters(pages, { id: ID, sha256: PARAGRAPHS_SHA256, captions: 80 });
  return verneSections(chaptersOf(read), { what: ID, setApart: SET_APART, errata: ERRATA });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Michael Strogoff",
  language: "fr",
  author: "Jules Verne",
  category: "novels",
  yearLabel: "1876",
  description:
    "Courrier du czar, Michel Strogoff traverse la Sibérie envahie par les Tartares de Féofar-Khan pour porter au grand-duc, à Irkoutsk, l'avertissement de la trahison d'Ivan Ogareff.",
  books: [
    {
      title: TITLE,
      load: (helpers) => loadChapters(helpers, { id: ID, root: ROOT, pages: PAGES }),
      units: (pages, helpers) => {
        const units = verneUnits(sectionsOf(pages), helpers, { id: ID, reopened: 7, closeBefore: CLOSE_BEFORE, openAt: OPEN_AT });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

// Boule de suif, Guy de Maupassant (in Les Soirées de Médan, G. Charpentier, April 1880).
//
// Source: French Wikisource, "Les Soirées de Médan/Boule de suif" (PAGE, pinned at revision 10269157), read as MediaWiki
// renders it (wsRendered in scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-10269157.json). The page
// transcludes pages 62 to 114 of the scan "Les Soirées de Médan.djvu", all validated (checkQuality throws for any page
// below proofread; its answers cached under the name "boule-de-suif-quality"). The text as read is pinned by its digest
// (SECTIONS_SHA256), and what the reader meets in the page by its counts (STATS), so that a proofreader's later change
// to a scan page fails loudly.
//
// Edition: Les Soirées de Médan, G. Charpentier, Paris, 1880, the first edition, the collection of six stories by Zola,
// Maupassant, Huysmans, Céard, Hennique and Alexis in which the story first appeared. Ollendorff's later volume "Boule de
// Suif" (Project Gutenberg #10746) is posthumous and changes the text in places.
//
// What is taken: Maupassant's story alone, whole, from "Pendant plusieurs jours de suite" to "dans les ténèbres.". Left
// out: the heading and the other five stories of the collection.
//
// Measured against the scan: the transcription follows the later edition's text in places that its proofreaders did not
// put right. It was collated word by word with Gutenberg #10746, and word by word and mark by mark with the archive.org
// OCR of another copy of the 1880 edition (lessoiresdem00ca, University of Toronto), since the scan's own text layer is
// unreadable, and the places where they differ in a way an OCR misreading does not explain were read on the page images
// (the second copy decides where the scan is too faint to read): 18 departures from the print are put right (ERRATA, each
// with its scan page): words ("marchands de vin", "les choses délicates", "toute impotente", "quelque bourgeois", "on
// se coucha"), a word added ("en votre si vie"), a word order ("de ne se point découvrir"), a spelling ("Pont-Lévêque"),
// and marks (commas the print does not set, a full stop, "bâillait : un autre", "Bravo citoyenne, » dit-il", "Comment.
// Vous êtes sûr ?"). Eight pages read whole against the scan (scan pages 70, 80, 83, 87, 89, 100, 106 and 109, about
// 2,400 words) differ from the text as built nowhere. Where the transcription mends a misprint of the print without
// marking it ("débris d'une divison", "Toutau fond"), its mended reading is kept.
//
// Cleaning: the Maupassant reader of bel-ami.mjs (the Dumas reader of scripts/works/fr/les-trois-mousquetaires.mjs):
// the lines of the Marseillaise that Cornudet hums stand on lines of their own, French spacing is set on every line as it
// is read (frenchSpacing in scripts/lib/french-spacing.mjs). The proofreaders' marked corrections ({{coquille}}) of the
// print's misprints are taken ("compléant", "avait-t-on", an agreement, a closing mark the dialogue does not need), and
// the print's reading kept where they changed its mark (COQUILLES: "si le prince impérial n'était pas si jeune ?").
//
// Sections: the story has no parts of its own, so its passages are cited by the stage of the story they fall in, divided
// into five equal runs: Début, Première partie, Milieu, Dernière partie, Fin (TALE_STAGES.fr in
// scripts/lib/corpus-rules.mjs), as a tale's are. At some 13,400 words, over the 12,000 under which a story with no parts
// is a short tale, it is a full text (not one of SHORT_TALES in src/data/books.test.ts), grouped at the usual size and
// held to the rules of the rest, as Fräulein Else and Leutnant Gustl are.
//
// Grouping: as bel-ami.mjs groups (groupSection of scripts/works/fr/madame-bovary.mjs); the abbreviations the text uses
// (M., Mme, Mmes, MM.) end no sentence (the chunker's French rules). Nothing is left out, and each passage is read back
// against the text, character by character.

import { taleStagesFor } from "../../lib/corpus-rules.mjs";
import { pinned } from "../../lib/sources/wikisource.mjs";
import { checkErrata, corrected, digestOf, loadPages, maupassantUnits, readPages, scenes, spacedWithBreaks } from "./bel-ami.mjs";
import { checkStats, coquillePolicy, newStats } from "./les-trois-mousquetaires.mjs";

const ID = "boule-de-suif";
const TITLE = "Boule de suif";
/** The story's page: [title, pinned revid]. */
export const PAGES = [["Les Soirées de Médan/Boule de suif", 10269157]];
/** The heading the page opens with. */
const HEADING = "BOULE DE SUIF";
/** The proofreaders' corrections refused, the print's reading kept ([print, correction, times]; see coquillePolicy). */
export const COQUILLES = { keepPrint: [["jeune\u00A0?", "jeune\u00A0!", 1]] };
/** What the reader meets in the page (see checkStats). */
const STATS = { coquilles: 5, printKept: 1, poems: 1, apart: 2, hidden: 0, figures: 0, tables: 0, accounts: 0, formulas: 0, salutations: 0, figureJoins: 0, breaks: 0 };
/** The SHA-256 of the text as read (textSha256 of digestOf). */
const SECTIONS_SHA256 = "4b94065464b5a0f6e4c9aea17f707548df3f7c17fae71c58b459ae6e4fb50879";
/** The stages of a tale, which the passages are cited by. */
export const STAGES = taleStagesFor("fr");

/**
 * Where the transcription departs from the scan, each read on the page image of the scan page given: [the page, the
 * transcription's words, the print's] (see corrected in bel-ami.mjs).
 */
export const ERRATA = [
  [TITLE, "La vie semblait arrêtée ; les boutiques", "La vie semblait arrêtée, les boutiques"], // page 64
  [TITLE, "Dans la voiture, on se regardait", "Dans la voiture on se regardait"], // page 70
  [TITLE, "des marchands de vins en gros", "des marchands de vin en gros"], // page 70
  [TITLE, "Il est impayable, ce Loiseau.", "Il est impayable ce Loiseau."], // page 71
  [TITLE, "De temps en temps, quelqu’un bâillait ; un autre", "De temps en temps quelqu’un bâillait : un autre"], // page 76
  [TITLE, "ça réchauffe, et ça trompe", "ça réchauffe et ça trompe"], // page 76
  [TITLE, "Allons, mesdames, pas de cérémonie", "Allons mesdames, pas de cérémonie"], // page 79
  [TITLE, "un pavé de Pont-l’Évêque", "un pavé de Pont-Lévêque"], // page 80
  [TITLE, "pour dire des choses délicates", "pour dire les choses délicates"], // page 87
  [TITLE, "qu’ils sont propres. — Oh non", "qu’ils sont propres — Oh non"], // page 87
  [TITLE, "— « Bravo, citoyenne ! » dit-il.", "— « Bravo citoyenne, » dit-il."], // page 88
  [TITLE, "brisé de fatigue, ou se coucha.", "brisé de fatigue, on se coucha."], // page 89
  [TITLE, "une aïeule tout impotente", "une aïeule toute impotente"], // page 91
  [TITLE, "abandonnée de quelques bourgeois", "abandonnée de quelque bourgeois"], // page 94
  [TITLE, "la dignité de ne point se découvrir", "la dignité de ne se point découvrir"], // page 99
  [TITLE, "en votre si vie.", "en votre vie."], // page 106
  [TITLE, "pour soupirer : — « Pauvre fille", "pour soupirer — « Pauvre fille"], // page 107
  [TITLE, "— « Comment ! vous êtes sûr ?", "— « Comment. Vous êtes sûr ?"], // page 109
];

/** The story as one section [{ label, paragraphs }], paragraphs as spacedWithBreaks gives them; `stats`, what was met. */
export function sectionsOf(pages) {
  if (pages.length !== PAGES.length) throw new Error(`${ID}: ${pages.length} pages, not ${PAGES.length}`);
  const stats = newStats();
  stats.breaks = 0;
  const policy = coquillePolicy(COQUILLES);
  const [{ headings, paragraphs }] = readPages(pages, { names: [TITLE], policy, stats });
  policy.check(ID);
  if (headings.join(" / ") !== HEADING) throw new Error(`${ID}: the page's headings: ${headings.join(" / ")}`);
  const met = new Set();
  const body = corrected(paragraphs, ERRATA, { id: ID, chapter: TITLE, met });
  const sections = [{ label: TITLE, paragraphs: spacedWithBreaks(scenes(body, stats)) }];
  checkErrata(ERRATA, met, ID);
  checkStats(stats, STATS, { id: ID });
  pinned(digestOf(sections), SECTIONS_SHA256, `${ID}: the Wikisource page`);
  return { sections, stats };
}

/** Units cited by the stage of the story they fall in, the units divided into five equal runs (STAGES). */
export const byStage = (units) => units.map((unit, i) => ({ ...unit, section: STAGES[Math.floor((i * STAGES.length) / units.length)] }));

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Boule de Suif",
  language: "fr",
  author: "Guy de Maupassant",
  category: "novels",
  yearLabel: "1880",
  description: "Pendant l'hiver de 1870, une diligence quitte Rouen occupé ; à Tôtes, un officier prussien la retient jusqu'à ce que Boule de suif, une fille galante, cède à ses avances sous la pression des bourgeois qui l'en méprisent ensuite.",
  books: [
    {
      title: TITLE,
      load: (helpers) => loadPages(helpers, { id: ID, pages: PAGES }),
      units: (pages, helpers) => {
        const { sections } = sectionsOf(pages);
        const units = byStage(maupassantUnits(sections, helpers, { id: ID, quotes: { reopened: 0 } }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

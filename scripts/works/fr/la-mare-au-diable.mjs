// La Mare au diable, George Sand (Desessart, 1846), with its Notice (1851) and the appendix Les Noces de campagne.
// Its year is the book's: "1846".
//
// Printing: George Sand, La Mare au diable, illustrated by Edmond Rudaux, Paris, A. Quantin, 1889 (the BnF's copy,
// Gallica bpt6k103320m), pp. V–VII and 1–189: Sand's Notice, the seventeen chapters and the four chapters of the
// appendix (Les noces de campagne, Les livrées, Le mariage, Le chou).
//
// Scan: the DjVu Wikimedia Commons holds of that copy ("Sand - La Mare au Diable.djvu", its pages 1–214 saved as
// images, pinned by SHA-256 57a094108ca7a6fb366b42af1cdb1bba505bcb9c40d785418951eea884a654be in
// scripts/ocr/queue.json), DjVu pp. 6–209 without the twelve plates between the pages, read with Surya 2.5 by
// scripts/ocr/ocr.py (job la-mare-au-diable) and corrected by the French rules of scripts/ocr/correct.mjs. The
// corrected text and its page index are vendored as scripts/sources/la-mare-au-diable/quantin-1889-ocr.zip, read with
// ocrSources (scripts/lib/sources/ocr.mjs) and pinned by its SHA-256 (SHA256 below).
//
// Witness: the DjVu has no text layer, so the only reading of this printing the correction had is the fr.wikisource
// transcription that was left out ("La Mare au diable/00" to "/17" and "/Appendice 1" to "/Appendice 4", revisions
// 7408871 to 7408913, transcluding the same DjVu's pages; the witness text made of them has SHA-256
// f2f310b9844699e75d4268bde075dc0512a727a6a0690135d6f455df0dcaae32). It departs from the print in its commas (it drops
// many before "et" and adds others) and in some words ("remarier", "passerons", "toute la journée" against the print's
// "marier", "passons", "la journée"), so it decides nothing alone. Gutenberg #23582 is of another printing (Calmann-Lévy,
// 1929) and has no say. Of the 727 places where the transcription read otherwise than Surya, the rules took 122 (letters
// Surya confuses with a form the corpus knows) and left 605 to read on the page images; every one was read there, and
// what the print has is in ERRATA (each found exactly once, or the build throws). Among them: circumflexes Surya read
// as an acute or a grave ("étre", "préte", "chène", "rènes", "gène", "mèlent" for the print's "être", "prête", "chêne",
// "rênes", "gêne", "mêlent"), Surya's misreadings of the print's worn letters ("done", "avec", "quando", "lubourcur",
// "jata", "Calcz", "Basticen", "pustour", "futigué", "murier" for "donc", "avez", "quand", "laboureur", "jeta", "Calez",
// "Bastien", "pastour", "fatigué", "marier"), the words a line's end broke that Surya joined with their hyphen or without
// one ("camp-payne", "long-temps", "quoi-qu'", "jus-qu'", "demidouzaine", "beaufrère" for "campagne", "longtemps",
// "quoiqu'", "jusqu'", "demi-douzaine", "beau-frère"), a running head that ran into the Notice ("NOTICE. VII"), the
// call of Sand's note on "affronteux" (p. 116; ocr.py set the note apart, and the book leaves it out), and the first
// words of the chapters, which the print sets in small capitals after a drop capital ("QUAND", "OUI", "PETIT-PIERRE",
// "LORSQU'ILS"), in their own case. Where the print has what Surya read, the text stands: the transcription's commas
// and words, and the print's own forms and slips: "A" and "O" for "À" and "Ô", "effrayent", "pécheurs", "dévôts",
// "gaieté", "je vas", "là dedans", "on grand' tristesse" in the song, "A la sueur de ton visaige", the stops the print
// sets before a word in lower case ("aller à pied. par ce temps frais", "d'eau. nous pouvons", "avec impatience.
// soignant", "le petit Sylvain. il était"), and the speeches it leaves without their stop ("pas trop commode", "non
// plus", "votre foyer").
//
// Found outside that list and read on the scans: the first words of five chapters, set the same way ("LE père", "LA
// petite", "Ar bout", "I ci finit", "Aussirôt" for "Le père", "La petite", "Au bout", "Ici finit", "Aussitôt"), and the
// heading of chapter XV ("LE RETOIR", for RETOUR).
//
// Measured after the errata, against the page images: ten runs of three passages drawn at random from the book as cut
// (passages 136–138, 175–177, 201–203, 334–336, 429–431, 439–441, 548–550, 775–777, 782–784 and 850–852; 1,385
// words), each found through the page index on its pages (DjVu pp. 35, 45, 50, 81–82, 101–103, 126–127, 182–185 and
// 199) and read there word by word and mark by mark: no wrong word, accent or mark, against the bar of about 2 in
// 1,000.
//
// Cleaning, by rule after the errata: the page numbers and running heads ocr.py dropped; the plate furniture it kept on
// DjVu p. 124 ("E. Rodaux inv et ac.", "Maison Quantin Imp", "LA MARE AU DIABLE – Chapitre XIV.") and the half-title
// "APPENDICE" before the appendix's own heading go (FURNITURE); the thirteen paragraphs a page break cut, which the
// transcription has whole (ten of them open in lower case), are joined again (JOINS); a line break Surya's layout pass
// left inside a paragraph is a space. The print's apostrophe is set as ’, its points stay ("...", "...."), and French
// spacing is set on every line (frenchSpacing in scripts/lib/french-spacing.mjs). The print's spelling and accents stay.
//
// Left out: the chapters' numerals and headings (the labels instead), the half-title, the page numbers and running
// heads, the plates and their captions, Sand's one footnote ("affronteux", p. 116, which ocr.py set apart, and its
// call), the table of contents and the list of engravings.
//
// Layout: the Notice's signature and date on lines of their own; the quatrain under Holbein's engraving (chapter I)
// and the songs of the Livrées (appendix II) as verse; the line of the quatrain the print sets apart inside a sentence
// of chapter II, with the line before it, on lines of their own. The exchange of the fossoyeur and the chanvreur
// (appendix II) is set in the play's form: each speech under its speaker's name, in capitals as the print's small
// capitals, which opens the speech's first paragraph ("LE FOSSOYEUR. Hélas! mes bonnes gens…"), as
// _illustrated.mjs sets a printed play's speeches inside a story.
//
// Sections: the Notice, the seventeen chapters and the four of the appendix, each by its numeral and its title as the
// table of contents sets it ("I. L’auteur au lecteur", "Appendice, I. Les noces de campagne").
//
// Grouping: _illustrated.mjs's illustratedUnits: the quotations carried (every quotation opens and closes in its
// paragraph), then each section grouped with madame-bovary.mjs's groupSection, which cuts each sentence longer than a
// card at its clauses, joins a fragment to a neighbour, reads every passage back against the text and records the
// guillemets it adds where it cuts a quotation as the passage's `opens` and `closes`, so that a join can drop them.

import { fileURLToPath } from "node:url";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { ocrSources } from "../../lib/sources/ocr.mjs";
import { ABBREVIATIONS, illustratedUnits } from "./_illustrated.mjs";

const ID = "la-mare-au-diable";
const TITLE = "La Mare au diable";
const SOURCE = fileURLToPath(new URL("../../sources/la-mare-au-diable/quantin-1889-ocr.zip", import.meta.url));
const SHA256 = "6850a6f805e21f0024eca2f7058e88487ea154136596c318c33ba7b2242f31ec";

/** U+2060 WORD JOINER after a speaker's name while the text is grouped, as _illustrated.mjs sets it. */
const GLUE = "\u2060";

/**
 * The sections: each heading as the text has it (in the print's capitals; the numeral before it is a paragraph of its
 * own, which goes), and its label, the title as the table of contents sets it. Chapter II has no numeral in the text
 * (Surya read none under the engraving that heads the chapter).
 */
export const CHAPTERS = [
  ["NOTICE", "Notice"],
  ["L'AUTEUR AU LECTEUR", "I. L’auteur au lecteur"],
  ["LE LABOUR", "II. Le labour"],
  ["LE PÈRE MAURICE", "III. Le père Maurice"],
  ["GERMAIN LE FIN LABOUREUR", "IV. Germain le fin laboureur"],
  ["LA GUILLETTE", "V. La Guillette"],
  ["PETIT-PIERRE", "VI. Petit-Pierre"],
  ["DANS LA LANDE", "VII. Dans la lande"],
  ["SOUS LES GRANDS CHÊNES", "VIII. Sous les grands chênes"],
  ["LA PRIÈRE DU SOIR", "IX. La prière du soir"],
  ["MALGRÉ LE FROID", "X. Malgré le froid"],
  ["A LA BELLE ÉTOILE", "XI. À la belle étoile"],
  ["LA LIONNE DU VILLAGE", "XII. La lionne du village"],
  ["LE MAITRE", "XIII. Le maître"],
  ["LA VIEILLE", "XIV. La vieille"],
  ["LE RETOUR A LA FERME", "XV. Le retour à la ferme"],
  ["LA MÈRE MAURICE", "XVI. La mère Maurice"],
  ["LA PETITE MARIE", "XVII. La petite Marie"],
  ["APPENDICE\n\nLES NOCES DE CAMPAGNE", "Appendice, I. Les noces de campagne"],
  ["LES LIVRÉES", "Appendice, II. Les livrées"],
  ["LE MARIAGE", "Appendice, III. Le mariage"],
  ["LE CHOU", "Appendice, IV. Le chou"],
];

/** The paragraphs that are no part of the text, each met once: the plate furniture of DjVu p. 124 and the half-title of the appendix. */
const FURNITURE = ["E. Rodaux inv et ac.", "Maison Quantin Imp", "I.A MARE AU DIABLE – Chapitre XIV.", "APPENDICE"];

/** The opening words of the paragraphs a page break cut from the paragraph before them, each met once (the transcription has them whole). */
export const JOINS = [
  "Ma bru est près d'accoucher",
  "gagne quelque chose.",
  "Cela me fera plaisir.",
  "tout droit aux Ormeaux",
  "ta mère, et ça me troublait",
  "de lune rend plus vagues",
  "d'hésitation, et enfin",
  "Par exemple, l'autre jour",
  "s'est éclairci les idées",
  "remercie beaucoup et vous prie",
  "dent. Mes yeux te disent",
  "sur un bâton, avec sa petite sœur",
  "avait tant ri et tant sauté",
];

/** Lines set apart, by their first words: the Notice's signature and date, and the line before the quatrain's in chapter II. */
const LINES = ["GEORGE SAND.", "Nohant, 12 avril 1851.", "C'est alors que le quatrain français", "A la sueur de ton visaige, etc."];
/** Verse, by its first line: the quatrain of chapter I and the songs of the Livrées. */
const VERSE = ["A la sueur de ton visaige\n", "Ouvrez la porte, ouvrez,\n", "Mon père est en chagrin,", "J'ons un beau mouchoir à vous présenter."];

/** The speakers of the Livrées (appendix II), whose names the print sets in small capitals over their speeches. */
const SPEAKERS = ["LE FOSSOYEUR.", "LE CHANVREUR."];

/** [as the text has it, as the page prints it], each found exactly once (see the header). */
export const ERRATA = [
  ["QUAND j", "Quand j"],
  ["mceurs", "mœurs"],
  ["rève", "rêve"],
  ["\n\nNOTICE.\n\nVII ", " "],
  ["naîveté", "naïveté"],
  [" camp-payne ", " campagne "],
  ["étre est", "être est"],
  ["allégre", "allègre"],
  ["comparattre", "comparaître"],
  ["pêcheurs", "pécheurs"],
  ["laboreur", "laboureur"],
  ["destindé", "destinée"],
  ["pendre", "peindre"],
  ["préte à", "prête à"],
  ["crochelant", "crochetant"],
  [" desdents ", " des dents "],
  ["géôliers", "geôliers"],
  ["cœuvres", "œuvres"],
  ["vénais", "venais"],
  ["étres, à", "êtres, à"],
  ["'a percevais ", "'apercevais "],
  ["trainé", "traîné"],
  ["fratchement", "fraîchement"],
  ["sin lubourcur", "fin laboureur"],
  ["visuige", "visaige"],
  ["payé. Et", "payée. Et"],
  ["näivement", "naïvement"],
  ["GERMAIN, lui", "Germain, lui"],
  ["gène : mais", "gêne : mais"],
  ["Done", "Donc"],
  ["ceur, Germain", "cœur, Germain"],
  ["done que", "donc que"],
  ["frasche", "fraîche"],
  ["OUI, j", "Oui, j"],
  [" l'ourche.\n\n— ", " Fourche.\n\n— "],
  ["avec donc", "avez donc"],
  ["avec déjeuné", "avez déjeuné"],
  ["mèlent", "mêlent"],
  ["dés mottes", "des mottes"],
  ["Ca me", "Ça me"],
  ["pustour, ce", "pastour, ce"],
  ["liver", "hiver"],
  [" long-temps, ", " longtemps, "],
  ["ainé.\n\n— Moi", "aîné.\n\n— Moi"],
  ["ainé. Bien", "aîné. Bien"],
  ["effrayé. Germain", "effrayée. Germain"],
  ["chène, quelque", "chêne, quelque"],
  ["jata", "jeta"],
  ["cessaya", "essaya"],
  ["gènera", "gênera"],
  ["AH çà", "Ah çà"],
  ["brunde", "brande"],
  [" .Grise", " Grise"],
  ["'en-\n\nfant, ", "'enfant, "],
  ["chènes. La", "chênes. La"],
  ["rènes de", "rênes de"],
  ["rènes, rompit", "rênes, rompit"],
  [" demidouzaine ", " demi-douzaine "],
  ["étre sûrs", "être sûrs"],
  ["chènes, et", "chênes, et"],
  ["avec bien", "avez bien"],
  ["Calcz", "Calez"],
  ["done des", "donc des"],
  ["done pas", "donc pas"],
  ["souffiez", "soufflez"],
  ["chènes, luttant", "chênes, luttant"],
  ["gènez", "gênez"],
  ["done tes", "donc tes"],
  ["rassasicer", "rassasier"],
  ["Ca se", "Ça se"],
  ["SOIR\n\nPETIT-PIERRE s", "SOIR\n\nPetit-Pierre s"],
  ["Puis, quando il", "Puis, quand il"],
  ["exceité", "excité"],
  ["et quando il", "et quand il"],
  ["quando tu", "quand tu"],
  [" long-temps que", " longtemps que"],
  ["à habiller et", "à babiller et"],
  ["sceur", "sœur"],
  ["honnéte", "honnête"],
  ["chènes restait", "chênes restait"],
  ["grèles", "grêles"],
  ["POUR", "Pour"],
  [" comme mode ", " commode "],
  ["piquères", "piqûres"],
  ["quí était", "qui était"],
  ["plaignit de", "plaignît de"],
  ["pêre", "père"],
  ["sacrificeraient", "sacrifieraient"],
  ["Basticen", "Bastien"],
  ["sais mon", "fais mon"],
  ["projects", "projets"],
  [" jus-qu'aux", " jusqu'aux"],
  ["gites", "gîtes"],
  ["forceé", "forcée"],
  ["juppé", "jappé"],
  ["CEPENDANT", "Cependant"],
  [" vertépinard. ", " vert-épinard. "],
  ["tardicz", "tardiez"],
  ["forced", "forcé"],
  ["admit", "admît"],
  ["LORSQU", "Lorsqu"],
  ["ILS atteignirent", "ils atteignirent"],
  ["Èh bien", "Eh bien"],
  ["Alh ! oui", "Ah ! oui"],
  ["ensciegne", "enseigne"],
  ["Èt en", "Et en"],
  ["étes-vous", "êtes-vous"],
  [" l'fourche.", " Fourche."],
  ["méliant", "méfiant"],
  ["GERMAIN se", "Germain se"],
  ["pores", "porcs"],
  [" demibourgeois, ", " demi-bourgeois, "],
  [", quoi-qu'", ", quoiqu'"],
  ["remercié, mais", "remerciée, mais"],
  ["étes mon", "êtes mon"],
  ["affronteux1", "affronteux"],
  [" bon-jour ", " bonjour "],
  ["honnèteté", "honnêteté"],
  ["'-mère", "'mère"],
  ["quando Germain", "quand Germain"],
  ["parait. Il", "paraît. Il"],
  ["quando, le", "quand, le"],
  ["mélait", "mêlait"],
  ["de pour de", "de peur de"],
  ["UN jour", "Un jour"],
  ["saur sera", "sœur sera"],
  ["mentalment", "mentalement"],
  ["Rt si", "Et si"],
  ["là faiblesse", "la faiblesse"],
  ["ENFIN", "Enfin"],
  ["étes plus", "êtes plus"],
  [" fouet-tait ", " fouettait "],
  ["îvresse morale", "ivresse morale"],
  ["incarnut", "incarnat"],
  ["coifure", "coiffure"],
  ["ranges, c", "rangs, c"],
  [", puis-qu'", ", puisqu'"],
  ["annoncérent", "annoncèrent"],
  ["pustoures", "pastoures"],
  ["caux", "eaux"],
  ["ârrivent", "arrivent"],
  ["queuce", "queue"],
  [" long-temps sonnée", " longtemps sonnée"],
  ["QUAND tout", "Quand tout"],
  ["avec mis", "avez mis"],
  ["pêlerins qui", "pèlerins qui"],
  ["pêlerins? vous", "pèlerins? vous"],
  ["pêlerinage", "pèlerinage"],
  ["pêlerins, vous", "pèlerins, vous"],
  ["Elh bien", "Eh bien"],
  [" gen s, ", " gens, "],
  ["vouluit", "voulait"],
  ["murier", "marier"],
  ["futigué, voyez", "fatigué, voyez"],
  ["futigué.\n\nCelle", "fatigué.\n\nCelle"],
  ["charmunt", "charmant"],
  ["quei", "quoi"],
  ["nasillaient. d", "nasillaient, d"],
  ["tublier", "tablier"],
  ["benu", "beau"],
  ["luissons", "laissons"],
  ["fermaît", "fermait"],
  ["abstint", "abstînt"],
  [", jus-qu'", ", jusqu'"],
  ["aperçut, descendit", "aperçût, descendit"],
  ["vint à", "vînt à"],
  ["jonchaît", "jonchait"],
  ["horizons", "horions"],
  ["y est point", "y eût point"],
  ["cour lui", "cœur lui"],
  [" beaufrère ", " beau-frère "],
  ["joyceuse", "joyeuse"],
  ["ménétricrs", "ménétriers"],
  ["e'était", "c'était"],
  ["ON remonta", "On remonta"],
  [" Bel-air. ", " Belair. "],
  ["et quoi-qu'il", "et quoiqu'il"],
  ["jurdinière", "jardinière"],
  ["puilloux", "pailloux"],
  ["paten", "païen"],
  ["afflublé", "affublé"],
  ["îvresse la", "ivresse la"],
  ["mêches", "mèches"],
  ["écrascront", "écraseront"],
  ["buttez", "battez"],
  ["pus ! ne", "pas ! ne"],
  ["racecommodement", "raccommodement"],
  ["clémentaire", "élémentaire"],
  ["endonnmagé", "endommagé"],
  ["chène. L", "chêne. L"],
  ["regoive", "reçoive"],
  ["baptème", "baptême"],
  ["majestuceusement", "majestueusement"],
  ["virat", "vivat"],
  ["gerbunde", "gerbaude"],
  ["faites, il", "faîtes, il"],
  ["campagne jusqu", "compagne jusqu"],
  ["bceufs", "bœufs"],
  ["joyceux", "joyeux"],
  // Found outside the list: the first words of five chapters, and a heading.
  ["LE père Maurice trouva", "Le père Maurice trouva"],
  ["LA petite Marie ne parut", "La petite Marie ne parut"],
  ["Ar bout d'un quart", "Au bout d'un quart"],
  ["I ci finit l'histoire", "Ici finit l'histoire"],
  ["Aussirôt le chanvreur", "Aussitôt le chanvreur"],
  ["LE RETOIR A LA FERME", "LE RETOUR A LA FERME"],
  ["SOUS LES GRANDS CHÈNES", "SOUS LES GRANDS CHÊNES"],
];

/** Applies ERRATA, each of which must be found exactly once. */
export function applyErrata(text) {
  let out = text;
  for (const [from, to] of ERRATA) {
    const found = out.split(from).length - 1;
    if (found !== 1) throw new Error(`${ID}: erratum ${JSON.stringify(from)} found ${found} times`);
    out = out.replace(from, () => to);
  }
  return out;
}

/** A line's typography: a straight apostrophe is ’, then French spacing. */
const typography = (line) => frenchSpacing(line.replace(/'/g, "’"));

/** The text as paragraphs: the errata applied, the furniture gone, the paragraphs a page break cut joined again. */
export function paragraphsOf(source) {
  const paragraphs = applyErrata(source.text)
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const out = [];
  const furniture = new Set();
  const joined = new Set();
  for (const paragraph of paragraphs) {
    const f = FURNITURE.findIndex((text, i) => text === paragraph && !furniture.has(i));
    if (f >= 0) {
      furniture.add(f);
      continue;
    }
    const join = JOINS.find((words) => paragraph.startsWith(words));
    if (join) {
      if (joined.has(join) || !out.length) throw new Error(`${ID}: a second join at "${join}"`);
      joined.add(join);
      out[out.length - 1] += ` ${paragraph}`;
      continue;
    }
    out.push(paragraph);
  }
  if (furniture.size !== FURNITURE.length) throw new Error(`${ID}: furniture not found: ${FURNITURE.filter((_, i) => !furniture.has(i)).join(", ")}`);
  for (const words of JOINS) if (!joined.has(words)) throw new Error(`${ID}: no paragraph opens with "${words}"`);
  return out;
}

/**
 * The work's sections, [{ label, paragraphs }], each paragraph { text, glued, kind, before, speaker? } as
 * _illustrated.mjs's illustratedUnits takes them (see the header).
 */
export function sectionsOf(source) {
  const paragraphs = paragraphsOf(source);
  const sections = [];
  let chapter = 0;
  let speaker = null;
  const lines = new Set();
  const verse = new Set();
  for (let i = 0; i < paragraphs.length; i++) {
    const paragraph = paragraphs[i];
    const heading = CHAPTERS[chapter]?.[0];
    if (heading && (paragraph === heading || `${paragraph}\n\n${paragraphs[i + 1]}` === heading)) {
      if (speaker) throw new Error(`${ID}: a speaker's name with no speech: ${speaker}`);
      if (paragraph !== heading) i++;
      sections.push({ label: CHAPTERS[chapter][1], paragraphs: [] });
      chapter++;
      continue;
    }
    // A chapter's numeral, before its heading.
    if (/^[IVX]+$/.test(paragraph) && paragraphs[i + 1] === CHAPTERS[chapter]?.[0]) continue;
    if (!chapter) throw new Error(`${ID}: text before the Notice: ${JSON.stringify(paragraph.slice(0, 60))}`);
    const out = sections.at(-1).paragraphs;
    const previous = out.at(-1);
    if (SPEAKERS.includes(paragraph)) {
      if (speaker) throw new Error(`${ID}: two speakers' names in a row: ${speaker}, ${paragraph}`);
      speaker = paragraph;
      continue;
    }
    const line = LINES.find((first) => paragraph === first);
    const stanza = VERSE.find((first) => paragraph.startsWith(first));
    if (line || stanza) {
      if (speaker) throw new Error(`${ID}: a speaker's name over lines set apart: ${speaker}`);
      (line ? lines : verse).add(line ?? stanza);
      const text = paragraph.split("\n").map(typography).join("\n");
      const kind = line ? "lines" : "verse";
      out.push({ text, glued: text, kind, before: previous?.kind === "verse" && kind === "verse" ? "\n\n" : "\n" });
      continue;
    }
    if (!/\p{Ll}/u.test(paragraph)) throw new Error(`${ID}: an unknown heading ${JSON.stringify(paragraph)}`);
    // A line break Surya's layout pass left inside a paragraph is a space.
    const spaced = typography(paragraph.replace(/\s*\n\s*/g, " "));
    if (speaker) {
      const head = typography(speaker);
      out.push({ text: `${head} ${spaced}`, glued: `${head}${GLUE} ${spaced}`, kind: "prose", before: "\n", speaker: head });
      speaker = null;
    } else {
      const before = !previous || previous.kind !== "prose" || previous.speaker ? "\n" : " ";
      out.push({ text: spaced, glued: spaced, kind: "prose", before });
    }
  }
  if (speaker) throw new Error(`${ID}: the text ends on a speaker's name`);
  if (chapter !== CHAPTERS.length) throw new Error(`${ID}: found ${chapter} of ${CHAPTERS.length} sections`);
  for (const first of LINES) if (!lines.has(first)) throw new Error(`${ID}: no line "${first}"`);
  for (const first of VERSE) if (!verse.has(first)) throw new Error(`${ID}: no verse "${first}"`);
  return sections;
}

/**
 * What the quotations of the text must meet (illustratedUnits): every quotation opens and closes in its paragraph, but
 * for the mère Maurice's first words in chapter XVI, which the print opens with « in the narration and never closes,
 * the replies after them opening with a dash: closed at the end of her speech, as today's typography reads the print's
 * opening mark.
 */
const QUOTATIONS = { closings: [["Un jour la mère Maurice", 1]] };

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Devil's Pool",
  language: "fr",
  author: "George Sand",
  category: "novels",
  yearLabel: "1846",
  description:
    "Le laboureur Germain, veuf et père de trois enfants, part demander la main d'une riche veuve et s'égare une nuit près de la Mare au Diable avec la petite Marie, la pauvre bergère qu'il finira par épouser, roman champêtre suivi des Noces de campagne.",
  caution: "ocr",
  books: [
    {
      title: TITLE,
      load: () => ocrSources(SOURCE, SHA256)[0],
      units: (source, helpers) => {
        const units = illustratedUnits(sectionsOf(source), helpers, { id: ID, abbreviations: ABBREVIATIONS, quotations: QUOTATIONS });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

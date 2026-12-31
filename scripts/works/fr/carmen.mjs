// Carmen, Prosper Mérimée (Revue des Deux Mondes, 1845; Michel Lévy frères, 1847; Calmann Lévy, 1890).
//
// Source: French Wikisource, "Carmen (Mérimée)/Carmen" (PAGES, pinned at revision 12675807), read as MediaWiki
// renders it (novelPages in cheri.mjs, cached as .cache/web/fr/ws/parse-<revid>.json). The page transcludes pages 11
// to 116 of the scan "Mérimée - Carmen.djvu", all validated (checkQuality throws for any page below proofread); the
// headings and paragraphs taken are pinned by their digest (PARAGRAPHS_SHA256), so that a proofreader's later change
// to a scan page fails loudly. The volume's root page, "Carmen (Mérimée)", lists the whole collection, so it is not
// read: the novella is this one page.
//
// Edition: Calmann Lévy, Paris, 1890 ("dix-huitième édition"), a printing of the text Mérimée gave the book of 1847,
// with the fourth chapter on the Romani that the Revue's text of 1845 lacks. The volume's other pieces (Arsène Guillot,
// L'Abbé Aubain, La Dame de pique and the rest) are not taken.
//
// What is taken: the epigraph from Palladas and the four chapters, from "J'avais toujours soupçonné les géographes" to
// "En close bouche, n'entre point mouche.". Left out: the half-title "CARMEN", Mérimée's footnotes (glosses of the
// Spanish and Romani words), the row of points that closes the first chapter, and Wikisource's header.
//
// Cleaning: as for Chéri (the reader of cheri.mjs): French spacing set on every paragraph, italics gone, raised letters
// inline. The transcription marks one correction, in a footnote that is left out ("javeque" → "jabeque"); the
// numeral and the word in small capitals it reads are in the footnotes too.
//
// Measured against the scan: the transcription is validated, but it departs from the print of 1890 far more than the
// bar allows (on three pages read whole, 5 departures in about 630 words, some 8 in 1,000): it drops the hyphen of the
// print's "très-" compounds, modernises "collége" and "problême", turns "Monsieur" to lower case, and has words the
// print does not ("je l'avouerais", "quelques temps", "mois aussi", "une vielle femme", "au cimitière", "Par example"),
// or lacks ("si tu es si difficile", "comme il y en a à Séville", "dans les villes et les villages"), and it drops
// commas the print sets ("et, à cause de vous", "puis, reculant d'un pas"). So the transcription was collated token by
// token with the scan's own text layer, which is clean on this print, words, punctuation, hyphens, capitals and accents
// alike, and every place where the text layer reads otherwise in a way that could be the print's (a word, a capital, a
// hyphen, a mark the transcription lacks) was read on the page image: ERRATA put right the 73 places where the
// transcription departs from it, about 80 departures, each with its scan page. Of the pages read whole (20, 23, 31, 37,
// 50, 57 and 88 of the scan, about 1,550 words), two departures were not among the places the collation gave (a comma,
// and "collége", whose accent the text layer misreads too), both put right: the text as built is within the bar, about
// one departure in 1,000 words at most. The print's own spellings stay ("très vains" without its hyphen, "une peigne
// d'or", "demi douzaine").
// The epigraph is set as the print sets it, in two lines, with the Greek ano teleia (· in Unicode's normal form); the
// accents of its words are the transcription's, which the scan does not let one tell apart.
//
// Sections: "Épigraphe", then "Chapitre I" to "Chapitre IV", as the print heads the chapters with their numerals alone.
//
// Grouping: novelUnits from cheri.mjs, which groups each chapter as madame-bovary.mjs's groupSection does (groupCut,
// cutting a sentence longer than a card at its clauses, then reading every passage back against the text, character
// by character), with the abbreviation the text uses (M., before Vidocq) given to the sentence rules.

import { NOVEL_ABBREVIATIONS, novelPages, novelSections, novelUnits } from "./cheri.mjs";

const ID = "carmen";
const TITLE = "Carmen";
/** The scan's pages, its title before them, as Wikisource numbers them. */
const PAGE = "Carmen (Mérimée)/Carmen";

/** The novella's page, [title, pinned revid, headings]: the chapters, which the print heads with their numerals. */
export const PAGES = [[PAGE, 12675807, ["I", "II", "III", "IV"].map((n) => [n, `Chapitre ${n}`])]];
/** The SHA-256 of the page's headings and paragraphs as read (see novelSections in cheri.mjs). */
const PARAGRAPHS_SHA256 = "be2f82d599db2e4be328cb4d7fc6693c4cea39079612c8b36616f4b3b04cb70f";

/** The corrections the transcription marks, each [what the scan shows, correction, times]: one, in a footnote left out. */
export const MISPRINTS = [["javeque", "jabeque", 1]];
/** The corrections refused: none. */
export const PRINTED = [];
/** Where the transcription departs from the scan, each read on the page image: [title, the transcription's words, the print's]. */
export const ERRATA = [
  [PAGE, "ἐστίν˙ ἔχει δ’ ἀγαθὰς δύο ὥρας, τὴν μίαν", "ἐστίν· ἔχει δ’ἀγαθὰς δύο ὥρας\nΤὴν μίαν"], // page 13: two lines
  [PAGE, "très vif", "très-vif"], // page 18
  [PAGE, "très pressé", "très-pressé"], // page 19
  [PAGE, "très sûr", "très-sûr"], // page 20
  [PAGE, "car à force", "car, à force"], // page 21
  [PAGE, "très désagréables", "très-désagréables"], // page 26
  [PAGE, "diable, monsieur, me disait", "diable, Monsieur, me disait"], // page 28
  [PAGE, "j’aurais à répondre", "j’aurai à répondre"], // page 31
  [PAGE, "une demi-douzaine de cavaliers", "une demi douzaine de cavaliers"], // page 31
  [PAGE, "aller à quelques lieues", "aller, à quelques lieues"], // page 31
  [PAGE, "les yeux et ne voient", "les yeux, et ne voient"], // page 34
  [PAGE, "sur les épaules la mantille", "sur ses épaules la mantille"], // page 35
  [PAGE, "je m’arrêtais", "je m’arrêtai"], // page 37
  [PAGE, "collège", "collége"], // page 37
  [PAGE, "je l’avouerais", "je l’avouerai"], // page 37
  [PAGE, "quelques temps", "quelque temps"], // page 37
  [PAGE, "que les amandes", "que des amandes"], // page 38
  [PAGE, "Ah ! monsieur, dit-il", "Ah ! Monsieur, dit-il"], // page 41
  [PAGE, "couvent de Dominicains", "couvent des Dominicains"], // page 43
  [PAGE, "et à cause de vous", "et, à cause de vous"], // page 46
  [PAGE, "sous les verrous", "sous les verroux"], // page 44
  [PAGE, "tous les plus horrible les uns", "tous plus horribles les uns"], // page 44
  [PAGE, "deux dragons et je", "deux dragons, et je"], // page 54
  [PAGE, "provinces », ajouta", "provinces, » ajouta"], // page 56
  [PAGE, "Adieu des galons", "Adieu les galons"], // page 58
  [PAGE, "l’atteindre ! il", "l’atteindre ! Il"], // page 58
  [PAGE, "pensais-je", "pensai-je"], // page 60
  [PAGE, "qui me faisait monter", "qui me faisaient monter"], // page 63
  [PAGE, "dit très bas", "dit très-bas"], // page 63
  [PAGE, "je pense que je me mis", "je pense, que je me mis"], // page 63
  [PAGE, "avec le barre", "avec la barre"], // page 66
  [PAGE, "si elle avait des castagnettes d’ébène où", "si elle avait eu des castagnettes d’ébène ou"], // page 67
  [PAGE, "quand je la reverrai.", "quand je la reverrais."], // page 68
  [PAGE, "payllo, mais tu es", "payllo ; mais tu es"], // page 68
  [PAGE, "noir, il ne t’a pas", "noir, et il ne t’a pas"], // page 69
  [PAGE, "Si tu es difficile", "Si tu es si difficile"], // page 71
  [PAGE, "s’il fallait", "s’il le fallait"], // page 71
  [PAGE, "je suis venue car", "je suis venue, car"], // page 72
  [PAGE, "Va-t’en vite, me dit-elle", "Va-t’en, vite me dit-elle"], // page 73
  [PAGE, "Je restais stupéfait", "Je restai stupéfait"], // page 73
  [PAGE, "comme il y en à Séville", "comme il y en a à Séville"], // page 74
  [PAGE, "je lui parlai de cela", "je lui parlais de cela"], // page 76
  [PAGE, "cerceaux avec une couverture", "cerceaux, avec une couverture"], // page 77
  [PAGE, "jamais, Elle", "jamais. Elle"], // page 77
  [PAGE, "dans les villes et villages", "dans les villes et les villages"], // page 79
  [PAGE, "qu’elle a obtenu la liberté", "qu’elle en a obtenu la liberté"], // page 80
  [PAGE, "! et comme je n’ai", "! et, comme je n’ai"], // page 85
  [PAGE, "mais n’osais guère", "mais je n’osais guère"], // page 86
  [PAGE, "sur les épaules, un peigne", "sur ses épaules, une peigne"], // page 86
  [PAGE, "l’espagnol me cria", "l’espagnol, me cria"], // page 86
  [PAGE, "nous règlerons", "nous réglerons"], // page 90
  [PAGE, "Tu es un bête", "Tu es une bête"], // page 91
  [PAGE, "mois aussi", "moi aussi"], // page 91
  [PAGE, "arrive qui plante.", "arrive qui plante !"], // page 94
  [PAGE, "à nous c’est de vivre", "à nous, c’est de vivre"], // page 96
  [PAGE, "ce temps, monsieur", "ce temps, Monsieur"], // page 98
  [PAGE, "par-dessus tous les deux", "par dessus tous les deux"], // page 99
  [PAGE, "et sur le banc", "et, sur le banc"], // page 99
  [PAGE, "où elle invoquent", "où elles invoquent"], // page 103
  [PAGE, "Je la frappais", "Je la frappai"], // page 105
  [PAGE, "très basané", "très-basané"], // page 107
  [PAGE, "très jolies", "très-jolies"], // page 107
  [PAGE, "Très jeunes elles peuvent passer pour les laiderons", "Très-jeunes elles peuvent passer pour des laiderons"], // page 107
  [PAGE, "une vielle femme", "une vieille femme"], // page 109
  [PAGE, "au cimitière", "au cimetière"], // page 111
  [PAGE, "secrets intime", "secrets intimes"], // page 111
  [PAGE, "un problème", "un problême"], // page 113
  [PAGE, "très anciennement", "très-anciennement"], // page 113
  [PAGE, "on retrouve quantité", "on trouve quantité"], // page 114
  [PAGE, "Par example", "Par exemple"], // page 114
  [PAGE, "χόχχαλον", "κόκκαλον"], // page 114
  [PAGE, "χαρφί", "καρφί"], // page 114
  [PAGE, "Oudin dans son curieux", "Oudin, dans son curieux"], // page 116
];

/** The chapters as sections, the epigraph first (see novelSections in cheri.mjs). */
export const sectionsOf = (rendered) =>
  novelSections(rendered, {
    id: ID,
    pages: PAGES,
    front: [{ page: 0, label: "Épigraphe", lines: ["Πᾶσα γυνὴ χόλος ἐστίν· ἔχει δ’ἀγαθὰς δύο ὥρας\nΤὴν μίαν ἐν θαλάμῳ, τὴν μίαν ἐν θανάτῳ.", "Palladas."] }],
    drop: [
      [0, "CARMEN"],
      [0, ". . . . . . . . . . . . . . . . ."],
    ],
    errata: ERRATA,
    misprints: MISPRINTS,
    printed: PRINTED,
    numerals: 1,
    smallCaps: 1,
    sha256: PARAGRAPHS_SHA256,
  });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Carmen",
  language: "fr",
  author: "Prosper Mérimée",
  category: "novels",
  // The book of 1847, which added the fourth chapter, after the Revue des Deux Mondes of 1 October 1845.
  yearLabel: "1847",
  description: "En Andalousie, un archéologue rencontre le bandit don José, qui lui conte avant d'être garrotté comment il a déserté pour la bohémienne Carmen, est devenu contrebandier, puis l'a tuée parce qu'elle ne l'aimait plus.",
  books: [
    {
      title: TITLE,
      load: (helpers) => novelPages(helpers, { id: ID, root: null, pages: PAGES }),
      units: (rendered, helpers) => {
        const units = novelUnits(sectionsOf(rendered), helpers, { id: ID, abbreviations: NOVEL_ABBREVIATIONS });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

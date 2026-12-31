// Adolphe, Benjamin Constant (London and Paris, 1816; third edition, 1824; Charpentier, 1857).
//
// Source: French Wikisource, "Adolphe" (ROOT, pinned at revision 13445628), whose table lists the pages of the volume;
// the fourteen taken (PAGES) are each pinned to their revision and read as MediaWiki renders them (novelPages in
// cheri.mjs, cached as .cache/web/fr/ws/parse-<revid>.json). They transclude the scan "Constant - Adolphe.djvu", whose
// pages are all validated (checkQuality throws for any page below proofread); the headings and paragraphs taken are
// pinned by their digest (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails loudly. The
// root's table is not checked against PAGES, since it lists the volume's other pieces too.
//
// Edition: Charpentier, Paris, 1857, which reprints the third edition of 1824, the last Constant revised, with its
// "Préface de la troisième édition".
//
// What is taken: Constant's own text and the frame he gave the novel: the preface, the "Avis de l'éditeur", the ten
// chapters, the "Lettre à l'éditeur" and the "Réponse", from "Ce n'est pas sans quelque hésitation" to "des fautes aux
// souffrances.". Left out: Gustave Planche's "Essai sur Adolphe", Constant's "Réflexions sur le théâtre allemand"
// that the volume prints after the novel, the "FIN D'ADOLPHE.", Wikisource's header, and the "Préface de la seconde
// édition", which Wikisource types from another book: the volume of 1857 does not print it.
//
// Cleaning: as for Chéri (the reader of cheri.mjs): French spacing set on every paragraph, italics gone. The two
// corrections the transcription marks are the print's misprints, taken ("nn" for "un", "prononcât"). The blocks the
// wiki marks as no part of the text (its header and the links to the pages before and after) are taken out before the
// pages are read (withoutFurniture), since their layout is not one the reader reads.
//
// Measured against the scan: the transcription is validated, but it departs from the print of 1857: on five pages read
// whole, 3 departures in about 980 words ("poètes" for the print's "poëtes", "Je" for "je" after an exclamation, a
// comma for a semicolon). The scan has no text layer, so the transcription was collated with Project Gutenberg's
// independent transcription of a later Charpentier printing (ebook #28078), and every place where the two differ in a
// word, a capital, an accent or a hyphen was read on the page image (where they differ, the Gutenberg text often has
// the print's reading, and sometimes its own printing's: "dévoûment", "gaîté"). ERRATA put right the 34 places where
// the transcription departs from the print, each with its scan page: words changed ("saisir" for "ressaisir", "sans
// nombre" for "sans bornes", "sans ses peines" for "dans ses peines"), dropped ("le projet de changer son genre de
// vie", "comme par un abîme") or added ("je ne pouvais déjà plus"), and capitals and punctuation, among them a closing
// guillemet the print does not set after the baron's speech, which it never opens. The two texts' punctuation differs
// in some 140 more places, mostly in the Gutenberg printing's own way: of those read on the page image, the
// transcription had the print's mark in most, and the departures found are among ERRATA. The pages read whole and
// these samples put what remains at about one departure in 1,000 words, within the bar.
//
// Sections: "Préface de la troisième édition", "Avis de l'éditeur", "Chapitre premier" to "Chapitre X", "Lettre à
// l'éditeur" and "Réponse", as the print heads them.
//
// Grouping: novelUnits from cheri.mjs, which groups each section as madame-bovary.mjs's groupSection does (groupCut,
// cutting a sentence longer than a card at its clauses, then reading every passage back against the text, character
// by character), with the abbreviation the text uses (M., before de T***) given to the sentence rules.

import { NOVEL_ABBREVIATIONS, novelPages, novelSections, novelUnits } from "./cheri.mjs";

/**
 * A rendered page without the blocks the wiki marks as no part of the text (class ws-noexport: the header, the links
 * to the pages before and after), which renderedText leaves out anyway but whose layout novelSections would read.
 */
export function withoutFurniture(html) {
  const out = [];
  const re = /<(\/?)(div|span|p|small)\b[^>]*>/g;
  let at = 0;
  let depth = 0;
  let tag = null;
  for (let m; (m = re.exec(html)); ) {
    if (tag === null) {
      if (!m[1] && /class="[^"]*\bws-noexport\b/.test(m[0])) {
        out.push(html.slice(at, m.index));
        tag = m[2];
        depth = 1;
      }
      continue;
    }
    if (m[2] !== tag) continue;
    depth += m[1] ? -1 : 1;
    if (depth === 0) {
      tag = null;
      at = m.index + m[0].length;
    }
  }
  if (tag !== null) throw new Error("withoutFurniture: an unclosed block");
  out.push(html.slice(at));
  return out.join("");
}

const ID = "adolphe";
const TITLE = "Adolphe";
export const ROOT = ["Adolphe", 13445628];
const ROMAN = ["premier", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const CHAPTERS = [6214470, 6214471, 6214472, 6214473, 6214474, 6214475, 6214476, 6214477, 6214478, 6214480];
/** The pages taken, in order: [title, pinned revid, headings], each heading [as read, the section it opens]. */
export const PAGES = [
  ["Adolphe/Préface", 6214468, [["DE LA TROISIÈME ÉDITION", "Préface de la troisième édition"]]],
  ["Adolphe/Avis", 6214469, [["AVIS DE L’ÉDITEUR", "Avis de l’éditeur"]]],
  ...CHAPTERS.map((revid, i) => [`Adolphe/${String(i + 1).padStart(2, "0")}`, revid, [[i === 0 ? "CHAPITRE PREMIER" : `CHAPITRE ${ROMAN[i]}.`, `Chapitre ${ROMAN[i]}`]]]),
  ["Adolphe/Lettre", 6214482, [["LETTRE À L’ÉDITEUR.", "Lettre à l’éditeur"]]],
  ["Adolphe/Réponse", 6214483, [["RÉPONSE.", "Réponse"]]],
];
/** The SHA-256 of the pages' headings and paragraphs as read (see novelSections in cheri.mjs). */
const PARAGRAPHS_SHA256 = "5c00afdae495e3a461b1942db801ecc318ac6dce60270c60d26f22f8f67d9ba6";

/** The corrections the transcription marks, each [what the scan shows, correction, times], with the scan pages. */
export const MISPRINTS = [
  ["nn", "un", 1], // page 88: a turned letter
  ["prononcât", "prononçât", 1], // page 159: a dropped cedilla
];
/** The corrections refused: none. */
export const PRINTED = [];
const chapter = (n) => `Adolphe/${String(n).padStart(2, "0")}`;
/** Where the transcription departs from the scan, each read on the page image: [title, the transcription's words, the print's]. */
export const ERRATA = [
  ["Adolphe/Avis", "triste. Il ne témoignait", "triste ; il ne témoignait"], // page 35
  ["Adolphe/Avis", "me répondit-il, d’être", "me répondait-il, d’être"], // page 35
  ["Adolphe/Avis", "de femme et un cahier", "de femme, et un cahier"], // page 37
  [chapter(2), "l’avaient-elles jetée", "l’avait-elle jetée"], // page 56
  [chapter(2), "des poètes anglais", "des poëtes anglais"], // page 61
  [chapter(2), "plus complètement encore", "plus complétement encore"], // page 62
  [chapter(4), "On m’assure, monsieur", "On m’assure, Monsieur"], // page 97
  [chapter(5), "que de leur répondre", "que leur répondre"], // page 108
  [chapter(5), "fus-je éloigne", "fus-je éloigné"], // page 120
  [chapter(5), "extrême, mais elle démêla", "extrême ; mais elle démêla"], // page 124
  [chapter(6), "se réunir avec elle", "se réunir à elle"], // page 128
  [chapter(7), "vous protège", "vous protége"], // page 141
  [chapter(7), "croire que la vérité", "croire à la vérité"], // page 142
  [chapter(7), "sur le sujet qui", "sur un sujet qui"], // page 145
  [chapter(7), "sans ses peines", "dans ses peines"], // page 146
  [chapter(7), "voulais saisir", "voulais ressaisir"], // page 148
  [chapter(7), "servirent à créer", "servirent à me créer"], // page 149
  [chapter(7), "comme un abîme", "comme par un abîme"], // page 152
  [chapter(8), "sentis ainsi", "sentis assez"], // page 162
  [chapter(8), "le projet de son genre", "le projet de changer son genre"], // pages 162–163
  [chapter(8), "une confiance sans nombre", "une confiance sans bornes"], // page 165
  [chapter(8), "Je repoussais ces accusations", "Je repoussais ses accusations"], // page 169
  [chapter(9), "j’en aurai beaucoup", "j’en aurais beaucoup"], // page 174
  [chapter(9), "fut point question", "fut pas question"], // page 175
  [chapter(9), "si malheureux. »", "si malheureux."], // page 179: the print sets no guillemet around the baron's speech
  [chapter(9), "Je ne puis respirer", "je ne puis respirer"], // page 180
  [chapter(9), "moi-même, vous pouvez", "moi-même ; vous pouvez"], // page 180
  [chapter(9), "partie et j’allais", "partie, et j’allais"], // page 182
  [chapter(10), "Le cœur aussi", "le cœur aussi"], // page 193
  [chapter(10), "humiliant et déplorable,", "humiliant et déplorable !"], // page 195
  [chapter(10), "Ce n’était pas les regrets", "Ce n’étaient pas les regrets"], // page 195
  [chapter(10), "pouvais déjà plus", "pouvais plus"], // page 196
  [chapter(10), "elle me dévorent", "elles me dévorent"], // page 204
  ["Adolphe/Lettre", "Vous devriez, monsieur", "Vous devriez, Monsieur"], // page 207
];

/**
 * The share of passages that may open in lower case: Constant’s periods longer than a card are cut at their clauses,
 * after a semicolon or a comma, and the next passage opens on the clause (4 of 663 passages as cut, 0.6%).
 */
export const START_LIMIT = 0.007;

/** The rendered pages without their furniture (withoutFurniture). */
const clean = (rendered) => rendered.map((page) => page && { ...page, html: withoutFurniture(page.html) });

/** The preface, the editor's notice, the chapters and the two letters as sections (see novelSections in cheri.mjs). */
export const sectionsOf = (rendered) =>
  novelSections(clean(rendered), {
    id: ID,
    pages: PAGES,
    drop: [
      [13, "FIN D’ADOLPHE."],
      [13, "RÉFLEXIONS\nSUR LE THÉATRE ALLEMAND"],
    ],
    errata: ERRATA,
    misprints: MISPRINTS,
    printed: PRINTED,
    smallCaps: 2,
    sha256: PARAGRAPHS_SHA256,
  });

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Adolphe",
  language: "fr",
  author: "Benjamin Constant",
  category: "novels",
  yearLabel: "1816",
  description: "Le jeune Adolphe séduit par vanité Ellénore, la compagne du comte de P***, qui quitte tout pour le suivre ; il n'ose ni l'aimer ni la quitter, et elle meurt d'apprendre qu'il voulait rompre.",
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

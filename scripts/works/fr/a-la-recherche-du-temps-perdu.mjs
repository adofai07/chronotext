// À la recherche du temps perdu, Marcel Proust (Grasset, 1913; Nouvelle Revue française, 1919–1927).
//
// Source: French Wikisource, the seven parts' main pages (BOOKS: "Du côté de chez Swann" at revision 13425542, "À
// l'ombre des jeunes filles en fleurs" 16346638, "Le Côté de Guermantes" 14938263, "Sodome et Gomorrhe" 14164751, "La
// Prisonnière" 16164883, "Albertine disparue" 12158871, "Le Temps retrouvé" 11975568), each checked to list its chapter
// pages in order, and the 27 chapter pages under them, each pinned to its revision and read as MediaWiki renders it
// (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json). The headings
// and paragraphs taken are pinned by their digest (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan
// page fails loudly. The pages transclude 3,827 scan pages of fifteen Commons scans, every one proofread at least once
// (1,696 validated, 2,131 proofread; checkQuality throws for any below proofread).
//
// Edition: the Nouvelle Revue française's text, in its in-16 volumes, which Proust revised for the first two parts and
// which gave the last three their first editions. Du côté de chez Swann is the 1919 text Proust revised for the NRF, not
// Grasset's 1913 one: Combray and the first pages of Un amour de Swann from a 1946 printing of the first volume, the rest
// from the 1919 second volume. À l'ombre des jeunes filles en fleurs is the 1919 printing (volumes III–V), Le Côté de
// Guermantes and Sodome et Gomorrhe the printings of 1920–1924 (VI–X), La Prisonnière a 1946 printing of the 1923 text
// (XI–XII), Albertine disparue a 1927 printing of the 1925 text (XIII) and Le Temps retrouvé the first edition of 1927
// (XIV–XV). The NRF prints Proust's text with nothing added but the chapter summaries and a few notes, which are left
// out (below); Albertine disparue is the NRF's 1925 text, not the protected editions of 1987.
//
// Checked against the scans: each part's transcription was collated word for word, and mark for mark between words,
// with a second transcription from Project Gutenberg (Du côté de chez Swann #2650; À l'ombre … #2998, #2999, #3000; Le
// Côté de Guermantes #8946, #12999, #13743; Sodome et Gomorrhe #15288, #15075; La Prisonnière #60720; Albertine disparue
// #64427, #64428; Le Temps retrouvé #74090, #74091; read once, from the Gutenberg mirror, for the collation alone) and
// with the scans' own text layer, the OCR the BnF set inside each DjVu file. Wherever the two transcriptions disagree,
// the scan's text layer decides where it reads one of them; where it reads neither, or where the second transcription
// was itself made from that layer (#74090, #74091), the place was read on the page image. La Prisonnière and Albertine
// disparue proved to be transcribed in good part from another edition's text and fitted to their scans: 482 and 118
// departures from the print in words and marks are put right here (ERRATA), each where the independent second
// transcription and the scan agree against Wikisource, or read on the page image where they do not (the 1946 printing
// of La Prisonnière, for one, sets "en tout cas" where the 1923 text and Wikisource set "en tous cas"); the other parts
// depart from their scans in 41 places, each read on its page image ("gaieté" for the print's "gaîté", "cannelures" for
// "annelures", "Veldurin" for the princesse de Guermantes's "Veldulin"). The print's own misprints that the transcription
// mends without marking them ("situation enviées", "Le dames") stay mended. Ten scan pages, at least one in each part,
// were read whole against the images (about 3,000 words): seven match the text exactly, and on the other three the
// five departures found (La Prisonnière's "dispersé" for "dispersée", a reply's dash, two dropped words; Du côté de chez
// Swann's "semblaient" for "semblent") are put right.
//
// What is taken: the seven parts whole, with Proust's dedications (Du côté de chez Swann to Gaston Calmette, Le Côté de
// Guermantes to Léon Daudet, as the main pages give them, checked on the scans) and the lines of Vigny Sodome et Gomorrhe
// opens with. Left out: the title pages, the lists of works, the tables of contents, the publisher's note that opens La
// Prisonnière ("Le texte dactylographié du présent ouvrage …", not Proust's), the footnotes (the NRF's and Robert
// Proust's notes, Wikisource's), the summaries the NRF sets under the chapters of Le Côté de Guermantes II and Sodome et
// Gomorrhe II (left out as table-of-contents matter, as the corpus leaves out Verne's), and the subtitle under the
// heading of Sodome et Gomorrhe's first part ("PREMIÈRE APPARITION DES HOMMES-FEMMES, …"), a heading.
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs). The transcription marks the print's misprints it corrects ({{corr}}): each is decided
// (DECISIONS), the correction taken where the print's reading was French in no period (a dropped or turned letter, a
// word that does not agree, "d'une d'une") and refused where it changes the print's spelling or reading ("nymphea",
// "repartie", "pandemonium", "nous-même", "cette lettre si incomplète", "allègre"): the print's reading stays. The
// transcriber's "[sic]" goes; Roman numerals typed in lower case and set in small capitals are set in capitals ("XVIIIe");
// the box-drawing dash typed on a few pages is the dash; raised letters read inline ("Mme", "1er"), "n°" for numéro.
// Two lines of Racine's that the transcription sets outside their stanza, each a couplet's half, are joined to it
// (STRAY_LINES), so that no blank line parts a couplet.
//
// Quotations: the NRF prints quote speech in « », set a dialogue's replies after a dash inside the same quotation, and
// follow the old rule that one closing mark ends a quotation and the one inside it together; they also leave a
// quotation open here and there where the narration resumes, or close one whose opening mark they leave out (a reply
// after the narrator's incise). The corpus reads every quotation by its own marks, so the missing marks are added, each
// with the narrow no-break space French sets (balanceQuotations, counted in QUOTES): the second » of a shared close, the «
// of a reply after its dash, the » of a quotation left open before the narration; and a quotation inside another too
// long to stay on one card is set as a quotation of its own, the other closed before it and opened again after it.
//
// Sections: each part's chapters as the print heads them, the levels joined as French cites them: "Première partie.
// Combray, I", "Deuxième partie. Un amour de Swann", "Troisième partie. Noms de pays : le nom"; the volumes of À l'ombre
// des jeunes filles en fleurs and Le Côté de Guermantes, which the in-16 edition's later printings title "Première
// partie" to "Troisième partie", by those titles, with Le Côté de Guermantes II's chapters inside the second ("Deuxième
// partie, chapitre premier"); Sodome et Gomorrhe's two parts and four chapters, "Les Intermittences du cœur" a section
// of its own as the print heads it inside the first; the chapters of the last three parts with their titles ("Chapitre
// premier. Vie en commun avec Albertine"); and "Dédicace" for a dedication. Each part is a book.
//
// Grouping: groupSection from madame-bovary.mjs, section by section and scene by scene (the 23 asterisms between scenes
// are hard breaks, the passage after one opening with breakBefore): groupCut cuts each sentence longer than a card at
// its clauses, after a comma where no ; or : will do, and nothing is left out. A period longer than a card has its
// dashes read as pauses, so that it may be cut inside a long aside, and one that would still hold a piece longer than a
// card (a parenthesis of hundreds of characters) is parted at a comma (PAUSED). Each passage is read back against the
// text, character by character; the only characters a passage may add are the guillemets grouping sets where it cuts a
// quotation, recorded as its opens and closes. Proust's periods make many passages open on a clause in lower case and
// end on a comma (START_LIMIT, CUT_LIMIT).

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { normalizeTitle, pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { headingsOf, markedText, spacedParagraphs } from "./les-miserables-fr.mjs";
import { BREAK, groupSection } from "./madame-bovary.mjs";
import { cutLimits, cutSentence } from "../../lib/sources/long-sentences.mjs";

const ID = "a-la-recherche-du-temps-perdu";
const TITLE = "À la recherche du temps perdu";
const ws = wikisource("fr");

/** The SHA-256 of the pages' headings and paragraphs as renderedText reads them (textSha256 of [[headings, paragraphs], …]). */
const PARAGRAPHS_SHA256 = "3acceb8cba91268b33dbb1b7e5bca4daf4797dc4cb0eb592f89fa94442ec37ad";

/**
 * The share of passages as cut that may open in lower case: Proust's periods run on through semicolons, colons and
 * commas, and those longer than a card are cut at their clauses, so the next passage opens on the clause ("et qu'il
 * …"): 797 of the 23,934 passages as cut (3.3%), a little under this limit. For the corpus tests.
 */
export const START_LIMIT = 0.035;
/**
 * The share of passages as cut that may end inside a sentence, on the clause a long period is cut at (a comma, where
 * no ; or : serves), or on the last line of a dedication: 1.70% as cut, a little under this limit. For the corpus
 * tests and check-book's --cut-limit.
 */
export const CUT_LIMIT = 0.018;

// ── The pages ────────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * The seven books, each [title, root page [title, revid], chapter pages]. A chapter page is [subpage, revid,
 * sections], `sections` the headings it holds in order, each [heading as headingsOf reads it, or null for a page that
 * opens a section with none; the label of the section it opens, or null for a heading that opens none (a part's
 * heading over its first chapter's)].
 */
export const BOOKS = [
  {
    title: "Du côté de chez Swann",
    root: ["Du côté de chez Swann", 13425542],
    pages: [
      ["Partie 1", 4966056, [["PREMIÈRE PARTIE | COMBRAY", null], ["I", "Première partie. Combray, I"], ["II", "Première partie. Combray, II"]]],
      ["Partie 2", 16298012, [["DEUXIÈME PARTIE | UN AMOUR DE SWANN", "Deuxième partie. Un amour de Swann"]]],
      ["Partie 3", 4966058, [["TROISIÈME PARTIE | NOMS DE PAYS : LE NOM", "Troisième partie. Noms de pays : le nom"]]],
    ],
  },
  {
    title: "À l'ombre des jeunes filles en fleurs",
    root: ["À l’ombre des jeunes filles en fleurs", 16346638],
    pages: [
      ["Première partie", 3939419, [[null, "Première partie"]]],
      ["Deuxième partie", 14982744, [[null, "Deuxième partie"]]],
      ["Troisième partie", 2222082, [[null, "Troisième partie"]]],
    ],
  },
  {
    title: "Le Côté de Guermantes",
    root: ["Le Côté de Guermantes", 14938263],
    pages: [
      ["Première partie", 3939407, [[null, "Première partie"]]],
      [
        "Deuxième partie",
        4270224,
        [
          [null, "Deuxième partie"],
          [
            "CHAPITRE PREMIER | MALADIE DE MA GRAND’MÈRE. MALADIE DE BERGOTTE. LE DUC ET LE MÉDECIN. DÉCLIN DE MA GRAND’MÈRE. SA MORT.",
            "Deuxième partie, chapitre premier",
          ],
          [
            "CHAPITRE DEUXIÈME | VISITE D’ALBERTINE. PERSPECTIVE D’UN RICHE MARIAGE POUR QUELQUES AMIS DE SAINT-LOUP. L’ESPRIT DES GUERMANTES DEVANT LA PRINCESSE DE PARME. ÉTRANGE VISITE À M. DE CHARLUS. JE COMPRENDS DE MOINS EN MOINS SON CARACTÈRE. LES SOULIERS ROUGES DE LA DUCHESSE.",
            "Deuxième partie, chapitre deuxième",
          ],
        ],
      ],
      ["Troisième partie", 4497021, [[null, "Troisième partie"]]],
    ],
  },
  {
    title: "Sodome et Gomorrhe",
    root: ["Sodome et Gomorrhe", 14164751],
    pages: [
      ["Partie 1", 4497996, [["PREMIÈRE PARTIE", "Première partie"]]],
      ["Partie 2", 10484544, [["DEUXIÈME PARTIE[1]", null]]],
      ["Partie 2 - chapitre 1", 10484547, [["CHAPITRE PREMIER", "Deuxième partie, chapitre premier"]]],
      ["Partie 2 - chapitre 2", 4616362, [["CHAPITRE DEUXIÈME", "Deuxième partie, chapitre deuxième"]]],
      ["Partie 2 - chapitre 3", 7292642, [["CHAPITRE TROISIÈME", "Deuxième partie, chapitre troisième"]]],
      ["Partie 2 - chapitre 4", 4641264, [["CHAPITRE QUATRIÈME", "Deuxième partie, chapitre quatrième"]]],
    ],
  },
  {
    title: "La Prisonnière",
    root: ["La Prisonnière", 16164883],
    pages: [
      ["Chapitre 1", 4684429, [["CHAPITRE PREMIER | Vie en commun avec Albertine", "Chapitre premier. Vie en commun avec Albertine"]]],
      ["Chapitre 2", 4725952, [["CHAPITRE DEUXIÈME | Les Verdurin se brouillent avec M. de Charlus.", "Chapitre deuxième. Les Verdurin se brouillent avec M. de Charlus"]]],
      ["Chapitre 3", 4748205, [["CHAPITRE TROISIÈME | Disparition d’Albertine.", "Chapitre troisième. Disparition d'Albertine"]]],
    ],
  },
  {
    title: "Albertine disparue",
    root: ["Albertine disparue", 12158871],
    pages: [
      ["Chapitre I", 4766819, [["CHAPITRE PREMIER | Le chagrin et l’oubli", "Chapitre premier. Le chagrin et l'oubli"]]],
      ["Chapitre II", 4775678, [["CHAPITRE II | Mademoiselle de Forcheville", "Chapitre II. Mademoiselle de Forcheville"]]],
      ["Chapitre III", 4784837, [["CHAPITRE III | Séjour à Venise", "Chapitre III. Séjour à Venise"]]],
      ["Chapitre IV", 4793526, [["CHAPITRE IV | Nouvel aspect de Robert de Saint-Loup", "Chapitre IV. Nouvel aspect de Robert de Saint-Loup"]]],
    ],
  },
  {
    title: "Le Temps retrouvé",
    root: ["Le Temps retrouvé", 11975568],
    pages: [
      ["I", 4805044, [["CHAPITRE PREMIER | Tansonville", "Chapitre premier. Tansonville"]]],
      ["II", 4831288, [["CHAPITRE II | M. de Charlus pendant la guerre ; ses opinions, ses plaisirs", "Chapitre II. M. de Charlus pendant la guerre ; ses opinions, ses plaisirs"]]],
      ["III", 4873511, [["CHAPITRE III | Matinée chez la princesse de Guermantes", "Chapitre III. Matinée chez la princesse de Guermantes"]]],
    ],
  },
];

/** The pages to fetch, in order: each book's root page, then its chapter pages: [revid, title]. */
export function pageList() {
  return BOOKS.flatMap(({ root, pages }) => [[root[1], root[0]], ...pages.map(([page, revid]) => [revid, `${root[0]}/${page}`])]);
}

/**
 * The scan pages the chapter pages transclude, in reading order, each once: those checkQuality reads (with the same
 * titles in the same order as when the pages were first fetched, so that the cached answers serve).
 */
export const scanTitles = (chapterPages) => [...new Set(chapterPages.flatMap((page) => ws.scanPages(page.html)))];

/** The rendered pages, in the order of pageList, after checking the roots' tables and the scan pages' quality. */
export async function loadPages(helpers) {
  const pages = await ws.wsRenderedPages(helpers, pageList());
  let p = 0;
  const chapters = [];
  for (const { root, pages: list } of BOOKS) {
    const listed = ws.pageLinks(pages[p].html).map(({ title }) => title);
    const wanted = list.map(([page]) => normalizeTitle(`${root[0]}/${page}`));
    if (listed.join("|") !== wanted.join("|")) throw new Error(`${ID}: the table of "${root[0]}" lists ${listed.join(", ")}`);
    chapters.push(...pages.slice(p + 1, p + 1 + list.length));
    p += 1 + list.length;
  }
  await ws.checkQuality(helpers, scanTitles(chapters), { what: ID, name: `${ID}-quality` });
  return pages;
}

export const DECISIONS = [
  ["Du côté de chez Swann/Partie 1", "manière", "matière", true, 1],
  ["Du côté de chez Swann/Partie 1", "Moriss", "Morris", true, 1],
  ["Du côté de chez Swann/Partie 1", "ecture", "lecture", true, 1],
  ["Du côté de chez Swann/Partie 1", "il", "ils", true, 2],
  ["Du côté de chez Swann/Partie 1", "contrariant", "contrariant,", true, 1],
  ["Du côté de chez Swann/Partie 1", "vu", "vus", true, 1],
  ["Du côté de chez Swann/Partie 1", "revint", "revient", true, 1],
  ["Du côté de chez Swann/Partie 1", "un", "une", true, 1],
  ["Du côté de chez Swann/Partie 1", "", " de", true, 1],
  ["Du côté de chez Swann/Partie 1", "d’une d’une", "d’une", true, 1],
  ["Du côté de chez Swann/Partie 1", "feuillage", "feuillages", true, 1],
  ["Du côté de chez Swann/Partie 1", "", " à", true, 1],
  ["Du côté de chez Swann/Partie 1", "évadé", "évadés", true, 1],
  ["Du côté de chez Swann/Partie 1", "lesquels", "lesquelles", true, 1],
  ["Du côté de chez Swann/Partie 1", "nympheas", "nymphéas", false, 2],
  ["Du côté de chez Swann/Partie 1", "nymphea", "nymphéa", false, 1],
  ["Du côté de chez Swann/Partie 1", "ces", "ses", false, 1],
  ["Du côté de chez Swann/Partie 1", "«", "»", true, 1],
  ["Du côté de chez Swann/Partie 2", "docteur", "Docteur", false, 1],
  ["Du côté de chez Swann/Partie 2", "Berhardt", "Bernhardt", true, 1],
  ["Du côté de chez Swann/Partie 2", "qu", "qui", true, 1],
  ["Du côté de chez Swann/Partie 2", "gêné", "gênée", true, 1],
  ["Du côté de chez Swann/Partie 2", "", "«", true, 1],
  ["Du côté de chez Swann/Partie 2", "comme,", "comme", true, 1],
  ["Du côté de chez Swann/Partie 2", ",)", "),", true, 1],
  ["Du côté de chez Swann/Partie 2", "suite,", "suite", true, 1],
  ["Du côté de chez Swann/Partie 2", "quitta", "quittât", true, 1],
  ["Du côté de chez Swann/Partie 2", "dn", "du", true, 1],
  ["Du côté de chez Swann/Partie 2", "Odette", "Odette,", true, 1],
  ["Du côté de chez Swann/Partie 2", "récréer", "recréer", true, 1],
  ["Du côté de chez Swann/Partie 2", "d’entrer. »", "d’entrer.", true, 1],
  ["Du côté de chez Swann/Partie 3", "riche", "riches", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "choix", "choix,", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "elle", "elles", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "ses", "ces", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "disais-je", "me disais-je", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "", "face", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "Legrand", "Legrandin", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "", "une", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "lu", "lui", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "incomplète", "complète", false, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "un", "une", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "avai", "avait", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "eût", "eut", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "", "(", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "", "»", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "a it", "agit", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "’écria", "s’écria", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "premièr", "première", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "", ")", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "réfléxions", "réflexions", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "coche", "cocher", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "roupe", "groupe", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "nous-même", "nous-mêmes", false, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "dan", "dans", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "che", "chez", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "ou s", "jours", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "lle", "elle", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "petit", "petite", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "une", "un", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "depui", "depuis", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "a", "la", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Deuxième partie", "repartie", "répartie", false, 1],
  ["À l'ombre des jeunes filles en fleurs/Deuxième partie", "était", "étaient", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Deuxième partie", "hôtelet", "hôtel et", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Deuxième partie", "", ",", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Deuxième partie", "ignorace", "ignorance", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Troisième partie", "qualifiés", "qualifiées", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Troisième partie", "à", "a", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Troisième partie", "amphytrion", "amphitryon", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Troisième partie", "les entier", "le sentier", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Troisième partie", "lequel", "laquelle", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Troisième partie", "", "«\u00A0", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Troisième partie", "petit-fils", "petits-fils", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Troisième partie", "des cepticisme", "de scepticisme", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Troisième partie", "traversé", "traversées", true, 1],
  ["À l'ombre des jeunes filles en fleurs/Troisième partie", "papillionacées", "papilionacées", true, 1],
  ["Le Côté de Guermantes/Première partie", "coup", "coups", true, 1],
  ["Le Côté de Guermantes/Première partie", "la", "le", true, 1],
  ["Le Côté de Guermantes/Première partie", "le", "la", true, 1],
  ["Le Côté de Guermantes/Deuxième partie", "Bloch ?", "Bloch.", true, 1],
  ["Le Côté de Guermantes/Deuxième partie", "elle éprouvent", "elles éprouvent", true, 1],
  ["Le Côté de Guermantes/Deuxième partie", "que", "qui", true, 1],
  ["Le Côté de Guermantes/Deuxième partie", "An", "Au", true, 1],
  ["Le Côté de Guermantes/Deuxième partie", "avait déçue", "avait été déçue", true, 1],
  ["Le Côté de Guermantes/Deuxième partie", "sentait", "sentais", true, 1],
  ["Le Côté de Guermantes/Deuxième partie", "grand mère", "grand’mère", true, 1],
  ["Le Côté de Guermantes/Troisième partie", "ou", "où", true, 1],
  ["Le Côté de Guermantes/Troisième partie", "petit", "petite", true, 1],
  ["Le Côté de Guermantes/Troisième partie", "dit", "dît", true, 1],
  ["Le Côté de Guermantes/Troisième partie", "douér", "doués", true, 1],
  ["Le Côté de Guermantes/Troisième partie", "pous", "pour", true, 1],
  ["Le Côté de Guermantes/Troisième partie", "defendre", "défendre", true, 1],
  ["Le Côté de Guermantes/Troisième partie", "qu’ils", "qu’il", true, 1],
  ["Le Côté de Guermantes/Troisième partie", "Sous ces modestes espèces ;", "Sous ces modestes espèces,", true, 1],
  ["Le Côté de Guermantes/Troisième partie", "noes", "nous", true, 1],
  ["Le Côté de Guermantes/Troisième partie", "du", "de", true, 1],
  ["Le Côté de Guermantes/Troisième partie", "autre", "autres", true, 1],
  ["Sodome et Gomorrhe/Partie 1", "transparente", "transparentes", true, 1],
  ["Sodome et Gomorrhe/Partie 1", "par", "pas", true, 1],
  ["Sodome et Gomorrhe/Partie 2 - chapitre 1", "des", "de", true, 1],
  ["Sodome et Gomorrhe/Partie 2 - chapitre 2", "posions", "passions", true, 1],
  ["Sodome et Gomorrhe/Partie 2 - chapitre 2", "?\u00A0»", "»\u00A0?", false, 1],
  ["Sodome et Gomorrhe/Partie 2 - chapitre 2", "des", "de", true, 2],
  ["Sodome et Gomorrhe/Partie 2 - chapitre 4", "un", "une", true, 1],
  ["La Prisonnière/Chapitre 1", "indéchiffrable", "infranchissable", true, 1],
  ["La Prisonnière/Chapitre 1", "Cet", "Cette", true, 1],
  ["La Prisonnière/Chapitre 2", "allègre", "allegro", false, 1],
  ["La Prisonnière/Chapitre 2", "le passé,", "la pensée", false, 1],
  ["La Prisonnière/Chapitre 3", "beaucoup faux", "beaucoup plus faux", true, 1],
  ["Le Temps retrouvé/II", "peuplet", "peuple,", true, 1],
  ["Le Temps retrouvé/II", "pandemonium", "pandémonium", false, 1],
  ["Le Temps retrouvé/III", ";", ",", false, 1],
  ["Le Temps retrouvé/III", ".", "\u00A0?", false, 1],
  ["Le Temps retrouvé/III", "de,", "des", true, 1],
];
export const ERRATA = [
  ["Du côté de chez Swann/Partie 1", "s’il fallait lui dire madame", "s’il fallait dire madame", "tome 1 p. 103"],
  ["Du côté de chez Swann/Partie 2", "dans notre pensée, où nous les disposons", "dans notre pensée où nous les disposons", "tome 2 p. 135"],
  ["Du côté de chez Swann/Partie 2", "Au bout d’une seconde, il y eut", "Au bout d’une seconde il y eut", "tome 2 p. 218"],
  ["Du côté de chez Swann/Partie 3", "J’aime mieux, l’autre prune", "J’aime mieux l’autre prune", "tome 2 p. 250"],
  ["Du côté de chez Swann/Partie 3", "ces dortoirs modèles, qu’on", "ces dortoirs modèles qu’on", "tome 2 p. 225"],
  ["Du côté de chez Swann/Partie 2", "Quant au peintre, il se réjouissait", "Quant au peintre il se réjouissait", "tome 1 p. 269"],
  ["Du côté de chez Swann/Partie 1", "Petites Madeleines qui semblaient avoir été moulés", "Petites Madeleines qui semblent avoir été moulés", "tome 1 p. 61"],
  ["Du côté de chez Swann/Partie 1", "mais eussent été analogues", "mais qui eussent été analogues", "tome 1 p. 117"],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "il se fût servi, comme un point de comparaison", "il se fût servi, comme d’un point de comparaison", "tome 3 p. 10"],
  ["À l'ombre des jeunes filles en fleurs/Deuxième partie", "Mais, en fait, jamais, dans les relations", "Mais, en fait, jamais, même dans les relations", "tome 4 p. 45"],
  ["À l'ombre des jeunes filles en fleurs/Troisième partie", "tenues presque de fillette qui", "tenues presque de fillettes qui", "tome 5 p. 121"],
  ["À l'ombre des jeunes filles en fleurs/Troisième partie", "petite statuette de la gaieté", "petite statuette de la gaîté", "tome 5 p. 173"],
  ["À l'ombre des jeunes filles en fleurs/Troisième partie", "moins dupe que moi de sa crédulité", "moins dupe que moi dans sa crédulité", "tome 5 p. 199"],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "Et nos babys ? », demandait-elle", "Et nos babys ? » demandait-elle", "tome 3 p. 213"],
  ["À l'ombre des jeunes filles en fleurs/Deuxième partie", "dont l’équipage le jour où", "dont l’équipage, le jour où", "tome 4 p. 129"],
  ["À l'ombre des jeunes filles en fleurs/Troisième partie", "la petite bande noble comme", "la petite bande, noble comme", "tome 5 p. 42"],
  ["À l'ombre des jeunes filles en fleurs/Première partie", "invisiblement entièrement dissous", "invisiblement dissous entièrement", "tome 3 p. 11"],
  ["À l'ombre des jeunes filles en fleurs/Deuxième partie", "Il raconta qu’une demeure", "Il racontait qu’une demeure", "tome 5 p. 205"],
  ["Le Côté de Guermantes/Deuxième partie", "insignifiante et transcendantale", "insignifiante et transcendentale", "tome 7 p. 19"],
  ["Le Côté de Guermantes/Deuxième partie", "se mêle la gaieté curieuse", "se mêle la gaîté curieuse", "tome 7 p. 87"],
  ["Le Côté de Guermantes/Troisième partie", "de bonté, de gaieté, de vie", "de bonté, de gaîté, de vie", "tome 8 p. 24"],
  ["Le Côté de Guermantes/Deuxième partie", "ce monsieur ? me demanda le baron", "ce monsieur, me demanda le baron", "tome 7 p. 45"],
  ["Le Côté de Guermantes/Troisième partie", "manger une orange ou comme", "manger une orange, ou comme", "tome 8 p. 258"],
  ["Le Côté de Guermantes/Troisième partie", "qui semblaient les plus ridicules", "qui semblaient le plus ridicules", "tome 7 p. 52"],
  ["Sodome et Gomorrhe/Partie 2 - chapitre 3", "une porte entrebâillée en leur", "une porte entre-bâillée en leur", "tome 10 p. 276"],
  ["Sodome et Gomorrhe/Partie 2 - chapitre 2", "ou d’Athalie, M. Bernard", "ou d’Athalie M. Bernard", "tome 10 p. 312"],
  ["Sodome et Gomorrhe/Partie 2 - chapitre 2", "M. Veldurin a tenu", "M. Veldulin a tenu", "tome 9 p. 50"],
  ["Sodome et Gomorrhe/Partie 2 - chapitre 3", "« oyez d’ailleurs", "« Voyez d’ailleurs", "tome 10 p. 225"],
  ["Sodome et Gomorrhe/Partie 2 - chapitre 3", "Que sais-je ? γυωθι σεαυτου, disait Socrate", "Que sais-je ? γνωθι σεαυτον, disait Socrate", "tome 9 p. 240"],
  ["La Prisonnière/Chapitre 3", "à causer avec M. de Charlus, un peu du plaisir", "à causer avec Charlus, un peu du plaisir", "tome 2 p. 158"],
  ["La Prisonnière/Chapitre 1", "Gomorrhe était dispersé aux quatre coins", "Gomorrhe était dispersée aux quatre coins", "tome 1 p. 29"],
  ["La Prisonnière/Chapitre 1", "que je n’aime pas ? Oh ! pas du tout", "que je n’aime pas ? — Oh ! pas du tout", "tome 1 p. 29"],
  ["La Prisonnière/Chapitre 1", "beaucoup ma mère. En tous cas, elle", "beaucoup ma mère. En tout cas, elle", "tome 1 p. 17"],
  ["La Prisonnière/Chapitre 1", "le temps qui court. En tous cas, voilà le", "le temps qui court. En tout cas, voilà le", "tome 1 p. 51"],
  ["La Prisonnière/Chapitre 1", "ce qu’il vaut. En tous cas il a été", "ce qu’il vaut. En tout cas il a été", "tome 1 p. 51"],
  ["La Prisonnière/Chapitre 1", "fait pas le printemps. En tous cas, si la", "fait pas le printemps. En tout cas, si la", "tome 1 p. 60"],
  ["La Prisonnière/Chapitre 1", "me faisait dire qu’en tous cas elle avait", "me faisait dire qu’en tout cas elle avait", "tome 1 p. 149"],
  ["La Prisonnière/Chapitre 1", "je n’aimais pas. En tous cas, amour ou", "je n’aimais pas. En tout cas, amour ou", "tome 1 p. 169"],
  ["La Prisonnière/Chapitre 1", "nobles choses du passé ». En tous cas, un wagon", "nobles choses du passé ». En tout cas, un wagon", "tome 1 p. 170"],
  ["La Prisonnière/Chapitre 1", "de bêtise et avait en tous cas perdu le", "de bêtise et avait en tout cas perdu le", "tome 1 p. 179"],
  ["La Prisonnière/Chapitre 1", "pas songé à Léa. En tous cas, pour", "pas songé à Léa. En tout cas, pour", "tome 1 p. 182"],
  ["La Prisonnière/Chapitre 1", "je vais vous donner ? En tous cas, celle-ci", "je vais vous donner ? En tout cas, celle-ci", "tome 1 p. 207"],
  ["La Prisonnière/Chapitre 1", "moi-même la rompre. En tous cas, ce projet", "moi-même la rompre. En tout cas, ce projet", "tome 1 p. 226"],
  ["La Prisonnière/Chapitre 2", "et Sarah Bernhardt. En tous cas, même si", "et Sarah Bernhardt. En tout cas, même si", "tome 2 p. 42"],
  ["La Prisonnière/Chapitre 2", "peut-être menteurs, en tous cas trompés", "peut-être menteurs, en tout cas trompés", "tome 2 p. 119"],
  ["La Prisonnière/Chapitre 2", "», conclut-il en riant. « En tous cas il n’était", "», conclut-il en riant. « En tout cas il n’était", "tome 2 p. 121"],
  ["La Prisonnière/Chapitre 3", "gens qu’on aime. En tous cas je vous", "gens qu’on aime. En tout cas je vous", "tome 2 p. 174"],
  ["La Prisonnière/Chapitre 3", "à me consoler. En tous cas, ce", "à me consoler. En tout cas, ce", "tome 2 p. 196"],
  ["La Prisonnière/Chapitre 3", "devenu indifférent. En tous cas, il", "devenu indifférent. En tout cas, il", "tome 2 p. 241"],
  ["La Prisonnière/Chapitre 1", "J’étais, en tous cas, bien content", "J’étais, en tout cas, bien content", "tome 1 p. 164"],
  ["La Prisonnière/Chapitre 1", "la figure jadis simplement profilée", "la figure jadis si simplement profilée", "tome 1 p. 85"],
  ["La Prisonnière/Chapitre 1", "sauf celle que nous voudrions", "sauf celles que nous voudrions", "tome 1 p. 106"],
  ["La Prisonnière/Chapitre 1", "des souvenirs postérieurement à tout événement", "des souvenirs postérieurs à tout événement", "tome 1 p. 108"],
  ["La Prisonnière/Chapitre 1", "d’un être empli jusqu’au bord par la superposition", "d’un être rempli jusqu’au fond par la superposition", "tome 1 p. 116"],
  ["La Prisonnière/Chapitre 1", "notre amie n’y a de regards et de paroles", "notre amie n’y a d’égards et de paroles", "tome 1 p. 118"],
  ["La Prisonnière/Chapitre 1", "c’est la pudeur de sa sensibilité", "c’est la pudeur de la sensibilité", "tome 1 p. 136"],
  ["La Prisonnière/Chapitre 1", "la marchande de poissons :", "la marchande de poisson :", "tome 1 p. 158"],
  ["La Prisonnière/Chapitre 1", "font partie de sa domination", "font partie de la domination", "tome 1 p. 196"],
  ["La Prisonnière/Chapitre 2", "un ourang-outang qui en est", "un orang-outang qui en est", "tome 1 p. 242"],
  ["La Prisonnière/Chapitre 2", "dès sa rupture, M. de Charlus", "dès la rupture, M. de Charlus", "tome 1 p. 244"],
  ["La Prisonnière/Chapitre 2", "me citez le plus obscur des noms de gens", "me citez les plus obscurs des noms de gens", "tome 2 p. 42"],
  ["La Prisonnière/Chapitre 2", "pourrais-je le demander au lecteur", "pourrai-je le demander au lecteur", "tome 2 p. 43"],
  ["La Prisonnière/Chapitre 2", "leur vie de plaisirs, vont répétant", "leur vie de plaisir, vont répétant", "tome 2 p. 48"],
  ["La Prisonnière/Chapitre 2", "observation pénible causaient parfois", "observation pénible causent parfois", "tome 2 p. 50"],
  ["La Prisonnière/Chapitre 2", "d’une sibylle, figureraient", "d’une sybille, figureraient", "tome 2 p. 63"],
  ["La Prisonnière/Chapitre 2", "la chose la plus importante à concevoir", "la chose la plus impossible à concevoir", "tome 2 p. 82"],
  ["La Prisonnière/Chapitre 2", "Mme Mortemart avait tort", "Mme de Mortemart avait tort", "tome 2 p. 87"],
  ["La Prisonnière/Chapitre 2", "Quelle tapette ! Ah ! pour une tapette", "Quelle tapette ! Oh ! pour une tapette", "tome 2 p. 95"],
  ["La Prisonnière/Chapitre 2", "qu’elle n’entreprît auprès d’elle", "qu’elle n’entreprît ultérieurement auprès d’elle", "tome 2 p. 100"],
  ["La Prisonnière/Chapitre 2", "la séparer de moi que son mari allait", "la séparer de moi que celui que son mari allait", "tome 2 p. 100"],
  ["La Prisonnière/Chapitre 2", "profusion des bouquets de fleurs, des boîtes de chocolat", "profusion de bouquets de fleurs, de boîtes de chocolat", "tome 2 p. 105"],
  ["La Prisonnière/Chapitre 2", "des réminiscences confuses et qui, à même", "des réminiscences confuses qui, à même", "tome 2 p. 105"],
  ["La Prisonnière/Chapitre 2", "l’importance gardée dans la famille", "l’importance gardée dans leur famille", "tome 2 p. 115"],
  ["La Prisonnière/Chapitre 2", "Ces mots finissaient, comme au jeu du furet", "Ces mots finiraient, comme au jeu du furet", "tome 2 p. 140"],
  ["La Prisonnière/Chapitre 3", "Je comprenais aussi que les paroles d’Albertine", "Je comprenais ainsi que les paroles d’Albertine", "tome 2 p. 188"],
  ["La Prisonnière/Chapitre 3", "sous une forme aimable. Mais", "sous une forme amiable. Mais", "tome 2 p. 199"],
  ["La Prisonnière/Chapitre 3", "d’Albertine et de Mlle Verdurin que m’avait révélée", "d’Albertine et de Mme Verdurin que m’avait révélée", "tome 2 p. 202"],
  ["La Prisonnière/Chapitre 1", "nous rebat les", "nous rabat les", "tome 1 p. 14"],
  ["La Prisonnière/Chapitre 1", "elles peuvent est", "elles puissent est", "tome 1 p. 19"],
  ["La Prisonnière/Chapitre 1", "pas faire ses adieux", "pas faire des adieux", "tome 1 p. 20"],
  ["La Prisonnière/Chapitre 1", "D’ailleurs j", "D’ailleurs, j", "tome 1 p. 24"],
  ["La Prisonnière/Chapitre 1", "je conseillais d", "je conseillai d", "tome 1 p. 25"],
  ["La Prisonnière/Chapitre 1", "Cloud ou", "Cloud, ou", "tome 1 p. 25"],
  ["La Prisonnière/Chapitre 1", "déclarations et", "déclarations, et", "tome 1 p. 26"],
  ["La Prisonnière/Chapitre 1", "ou « Il", "ou: «Il", "tome 1 p. 26"],
  ["La Prisonnière/Chapitre 1", "ailleurs si", "ailleurs, si", "tome 1 p. 29"],
  ["La Prisonnière/Chapitre 1", "de rester à la", "de céder à mon désir de rester à la", "tome 1 p. 29"],
  ["La Prisonnière/Chapitre 1", "devait y avoir dans la", "devait y avoir un jour dans la", "tome 1 p. 30"],
  ["La Prisonnière/Chapitre 1", "un jour où on", "un moment où on", "tome 1 p. 30"],
  ["La Prisonnière/Chapitre 1", "venir, passées à", "venir, passée à", "tome 1 p. 32"],
  ["La Prisonnière/Chapitre 1", "sortir, et", "sortir et", "tome 1 p. 35"],
  ["La Prisonnière/Chapitre 1", "lui parlais plus", "lui parle plus", "tome 1 p. 36"],
  ["La Prisonnière/Chapitre 1", "roman ? Dans", "roman. Dans", "tome 1 p. 42"],
  ["La Prisonnière/Chapitre 1", "ne n’empêchait", "ne m’empêchait", "tome 1 p. 42"],
  ["La Prisonnière/Chapitre 1", "En tous cas, je ne", "En tout cas, je ne", "tome 1 p. 45"],
  ["La Prisonnière/Chapitre 1", "toilettes du même", "toilettes de même", "tome 1 p. 47"],
  ["La Prisonnière/Chapitre 1", "que, chez", "que chez", "tome 1 p. 47"],
  ["La Prisonnière/Chapitre 1", "d’actions minuscules", "d’action minuscules", "tome 1 p. 47"],
  ["La Prisonnière/Chapitre 1", "lui partait de", "lui parlait de", "tome 1 p. 48"],
  ["La Prisonnière/Chapitre 1", "Dreyfus affaire", "Dreyfus, affaire", "tome 1 p. 50"],
  ["La Prisonnière/Chapitre 1", "mettait aucune malice", "mettait pas de malice", "tome 1 p. 51"],
  ["La Prisonnière/Chapitre 1", "Je ne peux pas", "Je ne veux pas", "tome 1 p. 51"],
  ["La Prisonnière/Chapitre 1", "duiesse, répondit Bréauté qui", "duiesse, répondit Bréauté, qui", "tome 1 p. 51"],
  ["La Prisonnière/Chapitre 1", "éprouvant avec", "éprouvant, avec", "tome 1 p. 52"],
  ["La Prisonnière/Chapitre 1", "Juif, on", "Juif on", "tome 1 p. 52"],
  ["La Prisonnière/Chapitre 1", "fiancée nous prodigue", "fiancée vous prodigue", "tome 1 p. 56"],
  ["La Prisonnière/Chapitre 1", "si dièse. Son", "si dièze. Son", "tome 1 p. 56"],
  ["La Prisonnière/Chapitre 1", "adresse inscrite au", "adresse écrite au", "tome 1 p. 57"],
  ["La Prisonnière/Chapitre 1", "impoli, en", "impoli en", "tome 1 p. 57"],
  ["La Prisonnière/Chapitre 1", "passe ! Pourvu", "passe. Pourvu", "tome 1 p. 58"],
  ["La Prisonnière/Chapitre 1", "ami, qui", "ami qui", "tome 1 p. 61"],
  ["La Prisonnière/Chapitre 1", "plaisir les dames", "plaisir le nom des dames", "tome 1 p. 62"],
  ["La Prisonnière/Chapitre 1", "chose de plus, de", "chose d’autre, de", "tome 1 p. 62"],
  ["La Prisonnière/Chapitre 1", "pût refuser", "pût se refuser", "tome 1 p. 64"],
  ["La Prisonnière/Chapitre 1", "avait exposé à", "avait exposée à", "tome 1 p. 65"],
  ["La Prisonnière/Chapitre 1", "recevait, par", "recevait par", "tome 1 p. 66"],
  ["La Prisonnière/Chapitre 1", "m’attardai chez", "m’attardais chez", "tome 1 p. 67"],
  ["La Prisonnière/Chapitre 1", "de seringa la", "de seringas la", "tome 1 p. 68"],
  ["La Prisonnière/Chapitre 1", "en tous cas d", "en tout cas d", "tome 1 p. 68"],
  ["La Prisonnière/Chapitre 1", "plus ce soir", "plus de ce soir", "tome 1 p. 71"],
  ["La Prisonnière/Chapitre 1", "ferais. » Ses", "ferais!» Ses", "tome 1 p. 74"],
  ["La Prisonnière/Chapitre 1", "à Mme de Guermantes, et", "à Mme de Guermantes et", "tome 1 p. 77"],
  ["La Prisonnière/Chapitre 1", "y admirai les", "y admirais les", "tome 1 p. 77"],
  ["La Prisonnière/Chapitre 1", "pleine des sentiments", "pleine de sentiments", "tome 1 p. 80"],
  ["La Prisonnière/Chapitre 1", "On vous vante", "On nous vante", "tome 1 p. 80"],
  ["La Prisonnière/Chapitre 1", "corroborer cela", "corroborer tout cela", "tome 1 p. 82"],
  ["La Prisonnière/Chapitre 1", "inconnues, actrices", "inconnues, ravissantes actrices", "tome 1 p. 84"],
  ["La Prisonnière/Chapitre 1", "autres insoupçonnées de", "autres insoupçonnés de", "tome 1 p. 85"],
  ["La Prisonnière/Chapitre 1", "aurait disposée là", "aurait déposée là", "tome 1 p. 86"],
  ["La Prisonnière/Chapitre 1", "En le tenant", "En la tenant", "tome 1 p. 86"],
  ["La Prisonnière/Chapitre 1", "lèvres, à", "lèvres à", "tome 1 p. 87"],
  ["La Prisonnière/Chapitre 1", "à la simple", "à la plus simple", "tome 1 p. 87"],
  ["La Prisonnière/Chapitre 1", "qu’une actrice", "qu’aucune actrice", "tome 1 p. 88"],
  ["La Prisonnière/Chapitre 1", "même que des gens", "même que les gens", "tome 1 p. 91"],
  ["La Prisonnière/Chapitre 1", "cligner les yeux", "cligner des yeux", "tome 1 p. 92"],
  ["La Prisonnière/Chapitre 1", "en fleurs qui", "en fleur qui", "tome 1 p. 95"],
  ["La Prisonnière/Chapitre 1", "qu’Albertine m’eût obéi", "qu’Albertine n’eût obéi", "tome 1 p. 98"],
  ["La Prisonnière/Chapitre 1", "hanche renflée, la", "hanche enflée, la", "tome 1 p. 98"],
  ["La Prisonnière/Chapitre 1", "Non remontez", "Non, remontez", "tome 1 p. 99"],
  ["La Prisonnière/Chapitre 1", "Mais celle", "Mais comme celle", "tome 1 p. 99"],
  ["La Prisonnière/Chapitre 1", "dire (et ne l", "dire (et je ne l", "tome 1 p. 100"],
  ["La Prisonnière/Chapitre 1", "perdues parce", "perdues, parce", "tome 1 p. 102"],
  ["La Prisonnière/Chapitre 1", "de commencer à travailler", "de travailler", "tome 1 p. 103"],
  ["La Prisonnière/Chapitre 1", "je puisse les", "je pusse les", "tome 1 p. 104"],
  ["La Prisonnière/Chapitre 1", "avais beau questionner, c", "avais bien questionné, c", "tome 1 p. 105"],
  ["La Prisonnière/Chapitre 1", "pour objets, les", "pour objet, les", "tome 1 p. 105"],
  ["La Prisonnière/Chapitre 1", "ainsi avide de", "ainsi avides de", "tome 1 p. 106"],
  ["La Prisonnière/Chapitre 1", "particulièrement celle", "particulièrement de celle", "tome 1 p. 107"],
  ["La Prisonnière/Chapitre 1", "pommiers en fleurs, des", "pommiers en fleur, des", "tome 1 p. 107"],
  ["La Prisonnière/Chapitre 1", "mémoire), avec", "mémoire) avec", "tome 1 p. 107"],
  ["La Prisonnière/Chapitre 1", "En tous cas, je", "En tout cas, je", "tome 1 p. 107"],
  ["La Prisonnière/Chapitre 1", "passé, qui", "passé qui", "tome 1 p. 108"],
  ["La Prisonnière/Chapitre 1", "était rentrée, sur", "était entrée, sur", "tome 1 p. 108"],
  ["La Prisonnière/Chapitre 1", "pouvais parfois me", "pouvais me", "tome 1 p. 111"],
  ["La Prisonnière/Chapitre 1", "de promenade qui", "de promenades qui", "tome 1 p. 113"],
  ["La Prisonnière/Chapitre 1", "êtres, mêmes plus", "êtres, même plus", "tome 1 p. 114"],
  ["La Prisonnière/Chapitre 1", "fragmentés, portant au", "fragmentés, partant au", "tome 1 p. 114"],
  ["La Prisonnière/Chapitre 1", "contre ce mur", "contre le mur", "tome 1 p. 114"],
  ["La Prisonnière/Chapitre 1", "étions calme, nous", "étions calmes, nous", "tome 1 p. 115"],
  ["La Prisonnière/Chapitre 1", "avant qu’on n’y", "avant qu’on y", "tome 1 p. 116"],
  ["La Prisonnière/Chapitre 1", "manière complète, puisque", "manière complexe, puisque", "tome 1 p. 118"],
  ["La Prisonnière/Chapitre 1", "en rétablir la", "en établir la", "tome 1 p. 118"],
  ["La Prisonnière/Chapitre 1", "de la phrase qui", "de cette phrase qui", "tome 1 p. 119"],
  ["La Prisonnière/Chapitre 1", "faire du tort", "faire de tort", "tome 1 p. 120"],
  ["La Prisonnière/Chapitre 1", "alors fallait", "alors, fallait", "tome 1 p. 120"],
  ["La Prisonnière/Chapitre 1", "qui dépensent par", "qui dépensons par", "tome 1 p. 121"],
  ["La Prisonnière/Chapitre 1", "moins intime, moins", "moins utile, moins", "tome 1 p. 121"],
  ["La Prisonnière/Chapitre 1", "esprit, la dignité", "esprit, a dignité", "tome 1 p. 123"],
  ["La Prisonnière/Chapitre 1", "qui altérant la", "qui altérait la", "tome 1 p. 123"],
  ["La Prisonnière/Chapitre 1", "Mais à mon", "Mais, à mon", "tome 1 p. 123"],
  ["La Prisonnière/Chapitre 1", "sa communication, je", "sa conversation, je", "tome 1 p. 123"],
  ["La Prisonnière/Chapitre 1", "Et pourtant pour", "Et, pourtant pour", "tome 1 p. 124"],
  ["La Prisonnière/Chapitre 1", "pourtant pour", "pourtant, pour", "tome 1 p. 124"],
  ["La Prisonnière/Chapitre 1", "ne dise rien", "ne disse rien", "tome 1 p. 125"],
  ["La Prisonnière/Chapitre 1", "plaisir ; or", "plaisir, or", "tome 1 p. 129"],
  ["La Prisonnière/Chapitre 1", "que pour moi", "que moi", "tome 1 p. 130"],
  ["La Prisonnière/Chapitre 1", "Marché ou aux", "Marché et aux", "tome 1 p. 130"],
  ["La Prisonnière/Chapitre 1", "qui le comprennent", "qui comprennent", "tome 1 p. 131"],
  ["La Prisonnière/Chapitre 1", "pas venir chez", "pas aller chez", "tome 1 p. 134"],
  ["La Prisonnière/Chapitre 1", "vis de tout le monde et", "vis de tout le monde, et", "tome 1 p. 137"],
  ["La Prisonnière/Chapitre 1", "seconde, car il les a souvent", "seconde, les ayant souvent", "tome 1 p. 138"],
  ["La Prisonnière/Chapitre 1", "sans se parler", "sans parler", "tome 1 p. 138"],
  ["La Prisonnière/Chapitre 1", "que votre bonheur", "que notre bonheur", "tome 1 p. 138"],
  ["La Prisonnière/Chapitre 1", "dit tendrement en", "dit en", "tome 1 p. 143"],
  ["La Prisonnière/Chapitre 1", "jamais », me dit", "jamais», dit", "tome 1 p. 143"],
  ["La Prisonnière/Chapitre 1", "dehors, me", "dehors me", "tome 1 p. 146"],
  ["La Prisonnière/Chapitre 1", "était : « ah", "était «ah", "tome 1 p. 147"],
  ["La Prisonnière/Chapitre 1", "ah le", "ah! le", "tome 1 p. 147"],
  ["La Prisonnière/Chapitre 1", "milieu d’un mot", "milieu du mot", "tome 1 p. 148"],
  ["La Prisonnière/Chapitre 1", "homme triste", "homme, triste", "tome 1 p. 150"],
  ["La Prisonnière/Chapitre 1", "peur qu’elle l", "peur qu’elle ne l", "tome 1 p. 150"],
  ["La Prisonnière/Chapitre 1", "bonne. « Je", "bonne: «Je", "tome 1 p. 151"],
  ["La Prisonnière/Chapitre 1", "hauteurs énormes", "hauteurs si énormes", "tome 1 p. 152"],
  ["La Prisonnière/Chapitre 1", "Françoise il", "Françoise, il", "tome 1 p. 152"],
  ["La Prisonnière/Chapitre 1", "air prononcées d", "air prononcés d", "tome 1 p. 153"],
  ["La Prisonnière/Chapitre 1", "qui, sautant d", "qui, sortant d", "tome 1 p. 153"],
  ["La Prisonnière/Chapitre 1", "veille. Encore", "veille? Encore", "tome 1 p. 154"],
  ["La Prisonnière/Chapitre 1", "aptitude ou de", "aptitude et de", "tome 1 p. 154"],
  ["La Prisonnière/Chapitre 1", "une variété de", "une vérité de", "tome 1 p. 154"],
  ["La Prisonnière/Chapitre 1", "électrique, on", "électrique on", "tome 1 p. 154"],
  ["La Prisonnière/Chapitre 1", "Le pronostic de", "Le diagnostic de", "tome 1 p. 156"],
  ["La Prisonnière/Chapitre 1", "ténèbres je", "ténèbres, je", "tome 1 p. 156"],
  ["La Prisonnière/Chapitre 1", "stable, le", "stable; le", "tome 1 p. 157"],
  ["La Prisonnière/Chapitre 1", "on les déplace", "on le déplace", "tome 1 p. 157"],
  ["La Prisonnière/Chapitre 1", "créait la", "créait de la", "tome 1 p. 157"],
  ["La Prisonnière/Chapitre 1", "pour rentrer auprès", "pour la faire rentrer auprès", "tome 1 p. 158"],
  ["La Prisonnière/Chapitre 1", "en ai si", "en avais si", "tome 1 p. 158"],
  ["La Prisonnière/Chapitre 1", "c’était pour Balbec", "c’était bon pour Balbec", "tome 1 p. 159"],
  ["La Prisonnière/Chapitre 1", "tonneaux. » On", "tonneaux!» On", "tome 1 p. 159"],
  ["La Prisonnière/Chapitre 1", "mot même était", "mot était", "tome 1 p. 159"],
  ["La Prisonnière/Chapitre 1", "peuple pieux du", "peuple vieux du", "tome 1 p. 159"],
  ["La Prisonnière/Chapitre 1", "que des choses dont", "que les choses dont", "tome 1 p. 160"],
  ["La Prisonnière/Chapitre 1", "du beau chasselas", "du bon chasselas", "tome 1 p. 160"],
  ["La Prisonnière/Chapitre 1", "cesse, n", "cesse n", "tome 1 p. 161"],
  ["La Prisonnière/Chapitre 1", "que, pourtant", "que pourtant", "tome 1 p. 161"],
  ["La Prisonnière/Chapitre 1", "vu, ç", "vu ç", "tome 1 p. 167"],
  ["La Prisonnière/Chapitre 1", "un autre sifflet", "un nouveau sifflet", "tome 1 p. 171"],
  ["La Prisonnière/Chapitre 1", "et boulevards", "et les boulevards", "tome 1 p. 171"],
  ["La Prisonnière/Chapitre 1", "alimentation, rendraient inutiles", "alimentation, rendaient inutiles", "tome 1 p. 171"],
  ["La Prisonnière/Chapitre 1", "pantins et", "pantins, et", "tome 1 p. 172"],
  ["La Prisonnière/Chapitre 1", "la lalaire, tra", "la la laire, tra", "tome 1 p. 172"],
  ["La Prisonnière/Chapitre 1", "qui, en tous cas", "qui, en tout cas", "tome 1 p. 173"],
  ["La Prisonnière/Chapitre 1", "dans leur panier les", "dans leurs paniers les", "tome 1 p. 173"],
  ["La Prisonnière/Chapitre 1", "une telle fringale", "une fringale", "tome 1 p. 174"],
  ["La Prisonnière/Chapitre 1", "quoique bien gamine", "quoique gamine", "tome 1 p. 175"],
  ["La Prisonnière/Chapitre 1", "de voir que le", "de voir le", "tome 1 p. 176"],
  ["La Prisonnière/Chapitre 1", "femmes de ce qu’on", "femmes de ce que l’on", "tome 1 p. 177"],
  ["La Prisonnière/Chapitre 1", "fille au bord", "fille du bord", "tome 1 p. 178"],
  ["La Prisonnière/Chapitre 1", "heures du travail", "heures de travail", "tome 1 p. 178"],
  ["La Prisonnière/Chapitre 1", "plus ce qu", "plus que ce qu", "tome 1 p. 178"],
  ["La Prisonnière/Chapitre 1", "une déchéance", "une petite déchéance", "tome 1 p. 180"],
  ["La Prisonnière/Chapitre 1", "les mots qui", "les modes qui", "tome 1 p. 180"],
  ["La Prisonnière/Chapitre 1", "Léa c", "Léa, c", "tome 1 p. 180"],
  ["La Prisonnière/Chapitre 1", "en tous cas pour", "en tout cas pour", "tome 1 p. 182"],
  ["La Prisonnière/Chapitre 1", "nous y charment", "nous charment", "tome 1 p. 182"],
  ["La Prisonnière/Chapitre 1", "similitude actuelle nous", "similitude nous", "tome 1 p. 183"],
  ["La Prisonnière/Chapitre 1", "n’est aucun", "n’a aucun", "tome 1 p. 183"],
  ["La Prisonnière/Chapitre 1", "elle. Aussitôt elle", "elle. Alors elle", "tome 1 p. 184"],
  ["La Prisonnière/Chapitre 1", "veut », et", "veut» et", "tome 1 p. 185"],
  ["La Prisonnière/Chapitre 1", "nous voyions, moi", "nous voyons, moi", "tome 1 p. 186"],
  ["La Prisonnière/Chapitre 1", "salle, et", "salle et", "tome 1 p. 190"],
  ["La Prisonnière/Chapitre 1", "souvent, prise", "souvent prise", "tome 1 p. 191"],
  ["La Prisonnière/Chapitre 1", "avais attendu cette", "avais entendu cette", "tome 1 p. 191"],
  ["La Prisonnière/Chapitre 1", "elle me rendait", "elle lui rendait", "tome 1 p. 192"],
  ["La Prisonnière/Chapitre 1", "bonne pour moi", "bonne avec moi", "tome 1 p. 192"],
  ["La Prisonnière/Chapitre 1", "Je regrettai que", "Je regrettais que", "tome 1 p. 193"],
  ["La Prisonnière/Chapitre 1", "rire. En tous cas", "rire. En tout cas", "tome 1 p. 194"],
  ["La Prisonnière/Chapitre 1", "en tous cas, si", "en tout cas, si", "tome 1 p. 194"],
  ["La Prisonnière/Chapitre 1", "heures signifiait trois", "heures signifiaient trois", "tome 1 p. 194"],
  ["La Prisonnière/Chapitre 1", "à vous voler", "à nous voler", "tome 1 p. 195"],
  ["La Prisonnière/Chapitre 1", "En tous cas, pour ce qui", "En tout cas, pour ce qui", "tome 1 p. 195"],
  ["La Prisonnière/Chapitre 1", "patience, et", "patience et", "tome 1 p. 196"],
  ["La Prisonnière/Chapitre 1", "robes même que", "robes que", "tome 1 p. 196"],
  ["La Prisonnière/Chapitre 1", "Albertine étant encore", "Albertine était encore", "tome 1 p. 197"],
  ["La Prisonnière/Chapitre 1", "la variété que", "la diversité que", "tome 1 p. 199"],
  ["La Prisonnière/Chapitre 1", "en saisir, la", "en servir, la", "tome 1 p. 200"],
  ["La Prisonnière/Chapitre 1", "phrases, commençant", "phrases commençant", "tome 1 p. 200"],
  ["La Prisonnière/Chapitre 1", "un « Le", "un: «Le", "tome 1 p. 200"],
  ["La Prisonnière/Chapitre 1", "Non factice, peut", "Non fictive, peut", "tome 1 p. 201"],
  ["La Prisonnière/Chapitre 1", "en présentait une", "en présentant une", "tome 1 p. 203"],
  ["La Prisonnière/Chapitre 1", "confortablement ? », aurait", "confortablement», aurait", "tome 1 p. 204"],
  ["La Prisonnière/Chapitre 1", "aussitôt, gardant seulement", "aussitôt, conservant seulement", "tome 1 p. 204"],
  ["La Prisonnière/Chapitre 1", "grue » répétait", "grue», répétait", "tome 1 p. 205"],
  ["La Prisonnière/Chapitre 1", "calma, Albertine", "calma. Albertine", "tome 1 p. 205"],
  ["La Prisonnière/Chapitre 1", "Je sentais que ma", "Je sentis que ma", "tome 1 p. 205"],
  ["La Prisonnière/Chapitre 1", "de grandes économies", "de grosses économies", "tome 1 p. 206"],
  ["La Prisonnière/Chapitre 1", "en emmenant avec", "en amenant avec", "tome 1 p. 207"],
  ["La Prisonnière/Chapitre 1", "doucement éclairées par", "doucement éclairée par", "tome 1 p. 208"],
  ["La Prisonnière/Chapitre 1", "attributs divins dont", "attributs divers dont", "tome 1 p. 208"],
  ["La Prisonnière/Chapitre 1", "renversante ? » Nous", "renversante.» Nous", "tome 1 p. 210"],
  ["La Prisonnière/Chapitre 1", "le surfisse ; dans", "le surprisse; dans", "tome 1 p. 210"],
  ["La Prisonnière/Chapitre 1", "je voulus que", "je voulais que", "tome 1 p. 211"],
  ["La Prisonnière/Chapitre 1", "corps semblait s", "corps sembla s", "tome 1 p. 215"],
  ["La Prisonnière/Chapitre 1", "vide des heures où", "vide où", "tome 1 p. 219"],
  ["La Prisonnière/Chapitre 1", "et lui dis", "et je lui dis", "tome 1 p. 225"],
  ["La Prisonnière/Chapitre 1", "jours des mélancolies où", "jours de mélancolie où", "tome 1 p. 227"],
  ["La Prisonnière/Chapitre 1", "En tous cas, maintenant", "En tout cas, maintenant", "tome 1 p. 229"],
  ["La Prisonnière/Chapitre 1", "phrase, de", "phrase de", "tome 1 p. 231"],
  ["La Prisonnière/Chapitre 1", "là des mensonges", "là de mensonges", "tome 1 p. 240"],
  ["La Prisonnière/Chapitre 2", "et partis", "et je partis", "tome 1 p. 242"],
  ["La Prisonnière/Chapitre 2", "me rappela la", "me rappelait la", "tome 1 p. 242"],
  ["La Prisonnière/Chapitre 2", "colère, je", "colère je", "tome 1 p. 243"],
  ["La Prisonnière/Chapitre 2", "pas forcée. Perdre", "pas forcés. Perdre", "tome 1 p. 245"],
  ["La Prisonnière/Chapitre 2", "ils devaient s", "ils avaient dû s", "tome 1 p. 245"],
  ["La Prisonnière/Chapitre 2", "en fils d’un valet", "en fils de valet", "tome 1 p. 245"],
  ["La Prisonnière/Chapitre 2", "livre au", "livre, au", "tome 1 p. 245"],
  ["La Prisonnière/Chapitre 2", "d’automobilisme cesse", "d’automobile cesse", "tome 1 p. 246"],
  ["La Prisonnière/Chapitre 2", "de sourcils s", "de sourcil s", "tome 1 p. 246"],
  ["La Prisonnière/Chapitre 2", "souffrit longtemps encore la", "souffrit encore longtemps la", "tome 1 p. 247"],
  ["La Prisonnière/Chapitre 2", "une sculpture grecque", "une sépulture grecque", "tome 1 p. 247"],
  ["La Prisonnière/Chapitre 2", "idées sur l", "idées de l", "tome 1 p. 248"],
  ["La Prisonnière/Chapitre 2", "un laboratoire — de", "un observatoire—de", "tome 1 p. 248"],
  ["La Prisonnière/Chapitre 2", "besognes qu’on", "besognes que l’on", "tome 1 p. 248"],
  ["La Prisonnière/Chapitre 2", "est plus cette", "est pas cette", "tome 1 p. 248"],
  ["La Prisonnière/Chapitre 2", "il eut la chance", "il eut pourtant la chance", "tome 1 p. 250"],
  ["La Prisonnière/Chapitre 2", "Edmond de Polignac", "Edmond Polignac", "tome 1 p. 251"],
  ["La Prisonnière/Chapitre 2", "qu’on voit qu", "qu’on sait qu", "tome 1 p. 251"],
  ["La Prisonnière/Chapitre 2", "bulles montant du", "bulles montent du", "tome 1 p. 252"],
  ["La Prisonnière/Chapitre 2", "il était émergé", "il avait émergé", "tome 1 p. 253"],
  ["La Prisonnière/Chapitre 2", "Brichot, revoyant", "Brichot revoyant", "tome 1 p. 253"],
  ["La Prisonnière/Chapitre 2", "dans sa pensée le", "dans son passé le", "tome 1 p. 253"],
  ["La Prisonnière/Chapitre 2", "déclarait pourtant qu", "déclarait qu", "tome 1 p. 254"],
  ["La Prisonnière/Chapitre 2", "l’actuel", "l’état actuel", "tome 1 p. 254"],
  ["La Prisonnière/Chapitre 2", "je ne connaîtrais pas, à", "je ne connaissais pas, à", "tome 1 p. 254"],
  ["La Prisonnière/Chapitre 2", "années, qu", "années qu", "tome 1 p. 255"],
  ["La Prisonnière/Chapitre 2", "car depuis", "car, depuis", "tome 1 p. 255"],
  ["La Prisonnière/Chapitre 2", "mensonge, pourtant", "mensonge pourtant", "tome 1 p. 256"],
  ["La Prisonnière/Chapitre 2", "sent affluer la", "sent affleurer la", "tome 1 p. 256"],
  ["La Prisonnière/Chapitre 2", "par moralité. Mme", "par l’immoralité. Mme", "tome 1 p. 256"],
  ["La Prisonnière/Chapitre 2", "hommes. Mais", "hommes! Mais", "tome 1 p. 256"],
  ["La Prisonnière/Chapitre 2", "l’un l", "l’un à l", "tome 1 p. 256"],
  ["La Prisonnière/Chapitre 2", "anthropophagie et", "anthropophagie, et", "tome 1 p. 256"],
  ["La Prisonnière/Chapitre 2", "enferme, il", "enferme; il", "tome 2 p. 10"],
  ["La Prisonnière/Chapitre 2", "Sur ses derniers", "Sur ces derniers", "tome 2 p. 10"],
  ["La Prisonnière/Chapitre 2", "homme on", "homme, on", "tome 2 p. 10"],
  ["La Prisonnière/Chapitre 2", "d’exercer son", "d’excuser son", "tome 2 p. 11"],
  ["La Prisonnière/Chapitre 2", "et après", "et, après", "tome 2 p. 13"],
  ["La Prisonnière/Chapitre 2", "circonstances ») et", "circonstances»), et", "tome 2 p. 15"],
  ["La Prisonnière/Chapitre 2", "Si des conversations", "Si les conversations", "tome 2 p. 16"],
  ["La Prisonnière/Chapitre 2", "sienne, le fait", "sienne, la fait", "tome 2 p. 17"],
  ["La Prisonnière/Chapitre 2", "était » il", "était», il", "tome 2 p. 19"],
  ["La Prisonnière/Chapitre 2", "ci n’eussent pas", "ci n’aient pas", "tome 2 p. 23"],
  ["La Prisonnière/Chapitre 2", "Charlus avait un", "Charlus avait eu un", "tome 2 p. 27"],
  ["La Prisonnière/Chapitre 2", "si allégrement, qu", "si allègrement, qu", "tome 2 p. 29"],
  ["La Prisonnière/Chapitre 2", "Mais, même dans cette mesure", "Mais, dans une certaine mesure", "tome 2 p. 31"],
  ["La Prisonnière/Chapitre 2", "j’avais pu les", "j’aurais pu les", "tome 2 p. 32"],
  ["La Prisonnière/Chapitre 2", "colore mais", "colore, mais", "tome 2 p. 32"],
  ["La Prisonnière/Chapitre 2", "sans craindre d", "sans crainte d", "tome 2 p. 34"],
  ["La Prisonnière/Chapitre 2", "pourquoi, avec", "pourquoi avec", "tome 2 p. 40"],
  ["La Prisonnière/Chapitre 2", "ses amies. Naturellement", "ses amis. Naturellement", "tome 2 p. 40"],
  ["La Prisonnière/Chapitre 2", "qui, en tous cas", "qui, en tout cas", "tome 2 p. 43"],
  ["La Prisonnière/Chapitre 2", "s’il avait été ou", "s’il a été ou", "tome 2 p. 45"],
  ["La Prisonnière/Chapitre 2", "ne saurais pas", "ne savais pas", "tome 2 p. 49"],
  ["La Prisonnière/Chapitre 2", "la répétition, et", "la réception, et", "tome 2 p. 49"],
  ["La Prisonnière/Chapitre 2", "pour ça. Il", "pour cela. Il", "tome 2 p. 51"],
  ["La Prisonnière/Chapitre 2", "là, demandai", "là ? demandai", "tome 2 p. 51"],
  ["La Prisonnière/Chapitre 2", "britannique. Aussi, quand", "britannique. Ainsi, quand", "tome 2 p. 52"],
  ["La Prisonnière/Chapitre 2", "sur les femmes du", "sur la femme du", "tome 2 p. 57"],
  ["La Prisonnière/Chapitre 2", "remercier comme", "remercier, comme", "tome 2 p. 57"],
  ["La Prisonnière/Chapitre 2", "saluts des retardataires", "saluts de retardataires", "tome 2 p. 59"],
  ["La Prisonnière/Chapitre 2", "inspiration, et", "inspiration et", "tome 2 p. 63"],
  ["La Prisonnière/Chapitre 2", "l’allegro. Je regardai ces musiciens", "l’allégro. Je regardai les musiciens", "tome 2 p. 63"],
  ["La Prisonnière/Chapitre 2", "rayons horizontaux du", "rayons du", "tome 2 p. 63"],
  ["La Prisonnière/Chapitre 2", "vu ou", "vu oui ou", "tome 2 p. 64"],
  ["La Prisonnière/Chapitre 2", "plus, pour", "plus pour", "tome 2 p. 65"],
  ["La Prisonnière/Chapitre 2", "musées, et qui était l", "musées, et qui étaient l", "tome 2 p. 68"],
  ["La Prisonnière/Chapitre 2", "cherchant puissamment à", "cherchant à", "tome 2 p. 69"],
  ["La Prisonnière/Chapitre 2", "Un accent", "Un tel accent", "tome 2 p. 69"],
  ["La Prisonnière/Chapitre 2", "Vinteuil, séparé", "Vinteuil, est séparé", "tome 2 p. 69"],
  ["La Prisonnière/Chapitre 2", "œuvres, semblait", "œuvres semblait", "tome 2 p. 70"],
  ["La Prisonnière/Chapitre 2", "transposition, dans", "transposition dans", "tome 2 p. 70"],
  ["La Prisonnière/Chapitre 2", "septuor, qui", "septuor qui", "tome 2 p. 73"],
  ["La Prisonnière/Chapitre 2", "dernière période de", "dernière partie de", "tome 2 p. 73"],
  ["La Prisonnière/Chapitre 2", "reprises si", "reprises, si", "tome 2 p. 74"],
  ["La Prisonnière/Chapitre 2", "savais que", "savais bien que", "tome 2 p. 75"],
  ["La Prisonnière/Chapitre 2", "En tous cas, pour", "En tout cas, pour", "tome 2 p. 75"],
  ["La Prisonnière/Chapitre 2", "aurait voulue. Cette", "aurait voulu. Cette", "tome 2 p. 77"],
  ["La Prisonnière/Chapitre 2", "soir, amené", "soir amené", "tome 2 p. 81"],
  ["La Prisonnière/Chapitre 2", "en tous cas, avec", "en tout cas, avec", "tome 2 p. 82"],
  ["La Prisonnière/Chapitre 2", "Mais mon cousin, disait", "Mais, mon cousin, disait", "tome 2 p. 84"],
  ["La Prisonnière/Chapitre 2", "En tous cas, il", "En tout cas, il", "tome 2 p. 84"],
  ["La Prisonnière/Chapitre 2", "toutes de personnes", "toutes les personnes", "tome 2 p. 87"],
  ["La Prisonnière/Chapitre 2", "Non, surtout", "Non surtout", "tome 2 p. 87"],
  ["La Prisonnière/Chapitre 2", "la préserver et", "la présenter et", "tome 2 p. 89"],
  ["La Prisonnière/Chapitre 2", "gardiens du sérail", "gardiens de sérail", "tome 2 p. 89"],
  ["La Prisonnière/Chapitre 2", "faisait, et qui", "faisait, ce qui", "tome 2 p. 93"],
  ["La Prisonnière/Chapitre 2", "y viens bien", "y vais bien", "tome 2 p. 94"],
  ["La Prisonnière/Chapitre 2", "ensemble concertant", "ensemble si concertant", "tome 2 p. 95"],
  ["La Prisonnière/Chapitre 2", "son propre petit", "son petit", "tome 2 p. 96"],
  ["La Prisonnière/Chapitre 2", "elle, de", "elle de", "tome 2 p. 96"],
  ["La Prisonnière/Chapitre 2", "imaginez pas comme", "imaginez comme", "tome 2 p. 98"],
  ["La Prisonnière/Chapitre 2", "vous savez, oui, et de", "vous le savez, oui, de", "tome 2 p. 99"],
  ["La Prisonnière/Chapitre 2", "En tous cas, si", "En tout cas, si", "tome 2 p. 99"],
  ["La Prisonnière/Chapitre 2", "voulez. Ce", "voulez? Ce", "tome 2 p. 99"],
  ["La Prisonnière/Chapitre 2", "était arrivé souvent", "était ainsi souvent", "tome 2 p. 100"],
  ["La Prisonnière/Chapitre 2", "elle, si elle n", "elle, si cela n", "tome 2 p. 100"],
  ["La Prisonnière/Chapitre 2", "un instant à", "un petit instant à", "tome 2 p. 101"],
  ["La Prisonnière/Chapitre 2", "pas de mal du", "pas du mal du", "tome 2 p. 101"],
  ["La Prisonnière/Chapitre 2", "avait emmené et", "avait amené et", "tome 2 p. 105"],
  ["La Prisonnière/Chapitre 2", "de rejouer pour", "de jouer pour", "tome 2 p. 107"],
  ["La Prisonnière/Chapitre 2", "bien annoncer des", "bien amorcer des", "tome 2 p. 108"],
  ["La Prisonnière/Chapitre 2", "pas baron", "pas, baron", "tome 2 p. 108"],
  ["La Prisonnière/Chapitre 2", "collaboré entre", "collaboré, entre", "tome 2 p. 110"],
  ["La Prisonnière/Chapitre 2", "bête était encore", "bête est encore", "tome 2 p. 110"],
  ["La Prisonnière/Chapitre 2", "lèvres, fît", "lèvres fît", "tome 2 p. 111"],
  ["La Prisonnière/Chapitre 2", "à demi abaissées", "à dessein abaissées", "tome 2 p. 111"],
  ["La Prisonnière/Chapitre 2", "nous les reconnaissons", "nous le reconnaissons", "tome 2 p. 112"],
  ["La Prisonnière/Chapitre 2", "faire. « La", "faire: «La", "tome 2 p. 112"],
  ["La Prisonnière/Chapitre 2", "suivez, baron", "suivez baron", "tome 2 p. 113"],
  ["La Prisonnière/Chapitre 2", "seul allégrement dans", "seul allègrement dans", "tome 2 p. 113"],
  ["La Prisonnière/Chapitre 2", "à M. de Charlus en entendant", "à M. de Charlus, en entendant", "tome 2 p. 114"],
  ["La Prisonnière/Chapitre 2", "Bureau des Renseignements", "Bureau de Renseignements", "tome 2 p. 120"],
  ["La Prisonnière/Chapitre 2", "dix ! », reprit", "dix!» reprit", "tome 2 p. 120"],
  ["La Prisonnière/Chapitre 2", "le principal, sur", "le principat, sur", "tome 2 p. 121"],
  ["La Prisonnière/Chapitre 2", "que trois innocents sur dix, il", "que 3 innocents sur 10, il", "tome 2 p. 125"],
  ["La Prisonnière/Chapitre 2", "savez je", "savez que je", "tome 2 p. 125"],
  ["La Prisonnière/Chapitre 2", "entre ce nombre", "entre le nombre", "tome 2 p. 126"],
  ["La Prisonnière/Chapitre 2", "tous nos héros", "tous les héros", "tome 2 p. 127"],
  ["La Prisonnière/Chapitre 2", "été tout le temps", "été de tout temps", "tome 2 p. 128"],
  ["La Prisonnière/Chapitre 2", "Eh bien j", "Eh bien, j", "tome 2 p. 130"],
  ["La Prisonnière/Chapitre 2", "sujet. « Tenez", "sujet: «Tenez", "tome 2 p. 134"],
  ["La Prisonnière/Chapitre 2", "ému. « Il", "ému: «Il", "tome 2 p. 134"],
  ["La Prisonnière/Chapitre 2", "futile, qu", "futile qu", "tome 2 p. 134"],
  ["La Prisonnière/Chapitre 2", "de sa Patronne", "de la Patronne", "tome 2 p. 135"],
  ["La Prisonnière/Chapitre 2", "qui porterait le", "qui portait le", "tome 2 p. 135"],
  ["La Prisonnière/Chapitre 2", "etc. » Morel", "etc.». Morel", "tome 2 p. 136"],
  ["La Prisonnière/Chapitre 2", "clair, quoiqu", "clair quoiqu", "tome 2 p. 137"],
  ["La Prisonnière/Chapitre 2", "n’oserez pas", "n’oseriez pas", "tome 2 p. 137"],
  ["La Prisonnière/Chapitre 2", "partie, en effet elle", "partie, car elle", "tome 2 p. 138"],
  ["La Prisonnière/Chapitre 2", "partie plus vite", "partie si vite", "tome 2 p. 140"],
  ["La Prisonnière/Chapitre 2", "cela » s", "cela», s", "tome 2 p. 141"],
  ["La Prisonnière/Chapitre 2", "mari : « Eh", "mari. «Eh", "tome 2 p. 142"],
  ["La Prisonnière/Chapitre 2", "Charlus tandis", "Charlus, tandis", "tome 2 p. 146"],
  ["La Prisonnière/Chapitre 2", "violon. « Tu", "violon: «Tu", "tome 2 p. 146"],
  ["La Prisonnière/Chapitre 2", "Morel, voyant", "Morel voyant", "tome 2 p. 148"],
  ["La Prisonnière/Chapitre 2", "rancune, bien", "rancune, mais bien", "tome 2 p. 151"],
  ["La Prisonnière/Chapitre 2", "des paraboles de", "des paroles de", "tome 2 p. 151"],
  ["La Prisonnière/Chapitre 2", "il aussi à", "il à", "tome 2 p. 152"],
  ["La Prisonnière/Chapitre 2", "de maison furent", "de la maison furent", "tome 2 p. 152"],
  ["La Prisonnière/Chapitre 2", "rigueur, on", "rigueur on", "tome 2 p. 154"],
  ["La Prisonnière/Chapitre 2", "de remerciements, des", "de remerciement, des", "tome 2 p. 154"],
  ["La Prisonnière/Chapitre 2", "d’enfance. On", "d’enfant. On", "tome 2 p. 154"],
  ["La Prisonnière/Chapitre 2", "méchanceté car", "méchanceté, car", "tome 2 p. 155"],
  ["La Prisonnière/Chapitre 3", "quelque fond de", "quelque fonds de", "tome 2 p. 158"],
  ["La Prisonnière/Chapitre 3", "apôtre ! Songez", "apôtre. Songez", "tome 2 p. 159"],
  ["La Prisonnière/Chapitre 3", "je trouve à", "je trouverai à", "tome 2 p. 159"],
  ["La Prisonnière/Chapitre 3", "les eusses mangés", "les eusse mangés", "tome 2 p. 160"],
  ["La Prisonnière/Chapitre 3", "sorbonnards ! s", "sorbonnards, s", "tome 2 p. 160"],
  ["La Prisonnière/Chapitre 3", "ravissement. Dire", "ravissement! Dire", "tome 2 p. 160"],
  ["La Prisonnière/Chapitre 3", "qu’en tous cas", "qu’en tout cas", "tome 2 p. 160"],
  ["La Prisonnière/Chapitre 3", "devant la porte", "devant ma porte", "tome 2 p. 161"],
  ["La Prisonnière/Chapitre 3", "Verdurin. » (Il", "Verdurin.» Il", "tome 2 p. 164"],
  ["La Prisonnière/Chapitre 3", "qui eus dû", "qui eût dû", "tome 2 p. 165"],
  ["La Prisonnière/Chapitre 3", "après ces mensonges", "après ses mensonges", "tome 2 p. 168"],
  ["La Prisonnière/Chapitre 3", "il y a rien", "il n’y a rien", "tome 2 p. 168"],
  ["La Prisonnière/Chapitre 3", "sous enveloppe à", "sous enveloppes à", "tome 2 p. 169"],
  ["La Prisonnière/Chapitre 3", "non pas par", "non par", "tome 2 p. 169"],
  ["La Prisonnière/Chapitre 3", "Ainsi, tenez", "Ainsi tenez", "tome 2 p. 170"],
  ["La Prisonnière/Chapitre 3", "dire c’est sur", "dire sur", "tome 2 p. 171"],
  ["La Prisonnière/Chapitre 3", "vous voudriez la", "vous voudrez la", "tome 2 p. 173"],
  ["La Prisonnière/Chapitre 3", "dites, Albertine", "dites Albertine", "tome 2 p. 173"],
  ["La Prisonnière/Chapitre 3", "En tous cas, il était", "En tout cas, il était", "tome 2 p. 174"],
  ["La Prisonnière/Chapitre 3", "ne recevrais pas", "ne recevais pas", "tome 2 p. 175"],
  ["La Prisonnière/Chapitre 3", "aie eue pour", "aie eues pour", "tome 2 p. 175"],
  ["La Prisonnière/Chapitre 3", "rétrograder aussi dans", "rétrograder dans", "tome 2 p. 176"],
  ["La Prisonnière/Chapitre 3", "Cette peur qu", "Cette crainte qu", "tome 2 p. 182"],
  ["La Prisonnière/Chapitre 3", "on comprend immédiatement", "on devine immédiatement", "tome 2 p. 183"],
  ["La Prisonnière/Chapitre 3", "virginité, faisait renaître", "virginité, faisant renaître", "tome 2 p. 187"],
  ["La Prisonnière/Chapitre 3", "en tous cas que", "en tout cas que", "tome 2 p. 192"],
  ["La Prisonnière/Chapitre 3", "depuis trop longtemps", "depuis longtemps", "tome 2 p. 192"],
  ["La Prisonnière/Chapitre 3", "qui, jugeant que", "qui, jugent que", "tome 2 p. 193"],
  ["La Prisonnière/Chapitre 3", "entendis s’écrier : « Ah", "entendis crier: «Ah", "tome 2 p. 195"],
  ["La Prisonnière/Chapitre 3", "demain soir, ma", "demain, ma", "tome 2 p. 198"],
  ["La Prisonnière/Chapitre 3", "mon œuvre ? Bientôt", "mon amour? Bientôt", "tome 2 p. 200"],
  ["La Prisonnière/Chapitre 3", "eu l’idée de l", "eu l’intention de l", "tome 2 p. 202"],
  ["La Prisonnière/Chapitre 3", "n’avait pu", "n’aurait pu", "tome 2 p. 202"],
  ["La Prisonnière/Chapitre 3", "se trouvait qu", "se pouvait qu", "tome 2 p. 203"],
  ["La Prisonnière/Chapitre 3", "de la palper", "de le palper", "tome 2 p. 207"],
  ["La Prisonnière/Chapitre 3", "francs », Françoise", "francs.» Françoise", "tome 2 p. 208"],
  ["La Prisonnière/Chapitre 3", "dépassant du lit", "dépassant le lit", "tome 2 p. 208"],
  ["La Prisonnière/Chapitre 3", "jalousie ? D", "jalousie. D", "tome 2 p. 209"],
  ["La Prisonnière/Chapitre 3", "ou de ces", "ou d’un de ces", "tome 2 p. 209"],
  ["La Prisonnière/Chapitre 3", "me remettant à", "me mettant à", "tome 2 p. 209"],
  ["La Prisonnière/Chapitre 3", "et de vieille", "et de la vieille", "tome 2 p. 210"],
  ["La Prisonnière/Chapitre 3", "revenir comme", "revenir, comme", "tome 2 p. 210"],
  ["La Prisonnière/Chapitre 3", "monde (ou tous", "monde (où tous", "tome 2 p. 212"],
  ["La Prisonnière/Chapitre 3", "il serait absurde", "il était absurde", "tome 2 p. 215"],
  ["La Prisonnière/Chapitre 3", "formés, avait", "formés avait", "tome 2 p. 215"],
  ["La Prisonnière/Chapitre 3", "et que, quand", "et que quand", "tome 2 p. 217"],
  ["La Prisonnière/Chapitre 3", "appréhender quelque", "appréhender, quelque", "tome 2 p. 218"],
  ["La Prisonnière/Chapitre 3", "pu vous rappeler", "pu nous rappeler", "tome 2 p. 218"],
  ["La Prisonnière/Chapitre 3", "être était-ce", "être est-ce", "tome 2 p. 218"],
  ["La Prisonnière/Chapitre 3", "dire avec tant de", "dire avec autant de", "tome 2 p. 220"],
  ["La Prisonnière/Chapitre 3", "la voiture au", "la voiture, au", "tome 2 p. 220"],
  ["La Prisonnière/Chapitre 3", "énigme à", "énigme, à", "tome 2 p. 221"],
  ["La Prisonnière/Chapitre 3", "brusquement comme", "brusquement, comme", "tome 2 p. 221"],
  ["La Prisonnière/Chapitre 3", "j’avais peur d’oublier", "j’aurais peur d’oublier", "tome 2 p. 222"],
  ["La Prisonnière/Chapitre 3", "Laclos, qui", "Laclos qui", "tome 2 p. 223"],
  ["La Prisonnière/Chapitre 3", "ces Lebedev, Karamazoff", "ces Lebedeff, Karamazoff", "tome 2 p. 224"],
  ["La Prisonnière/Chapitre 3", "En tous cas elle", "En tout cas elle", "tome 2 p. 224"],
  ["La Prisonnière/Chapitre 3", "Aglaé, Nastasia", "Aglaé Nastasia", "tome 2 p. 224"],
  ["La Prisonnière/Chapitre 3", "auguste, comme", "auguste comme", "tome 2 p. 225"],
  ["La Prisonnière/Chapitre 3", "En tous cas, me", "En tout cas, me", "tome 2 p. 226"],
  ["La Prisonnière/Chapitre 3", "rétrospectivement une", "rétrospectivement pour moi une", "tome 2 p. 229"],
  ["La Prisonnière/Chapitre 3", "indifférente, je", "indifférente; je", "tome 2 p. 229"],
  ["La Prisonnière/Chapitre 3", "qu’elles connaissait", "qu’elle connaissait", "tome 2 p. 230"],
  ["La Prisonnière/Chapitre 3", "la salure des", "la saline des", "tome 2 p. 232"],
  ["La Prisonnière/Chapitre 3", "hors de soi-même", "hors de moi-même", "tome 2 p. 233"],
  ["La Prisonnière/Chapitre 3", "est le plus habile des ennemis. Elle", "est la plus habile des ennemies. Elle", "tome 2 p. 236"],
  ["La Prisonnière/Chapitre 3", "lui. « Mais", "lui: «Mais", "tome 2 p. 237"],
  ["La Prisonnière/Chapitre 3", "dire leur regret", "dire le regret", "tome 2 p. 237"],
  ["La Prisonnière/Chapitre 3", "au train, comme", "au tram, comme", "tome 2 p. 238"],
  ["La Prisonnière/Chapitre 3", "projets, exprimaient combien", "projets, exprimant combien", "tome 2 p. 240"],
  ["La Prisonnière/Chapitre 3", "c’est que je", "c’était que je", "tome 2 p. 240"],
  ["La Prisonnière/Chapitre 3", "pour une part", "pour ma part", "tome 2 p. 241"],
  ["La Prisonnière/Chapitre 3", "me redire bonsoir", "me dire bonsoir", "tome 2 p. 242"],
  ["La Prisonnière/Chapitre 3", "encore, par les gravures de Titien", "encore, depuis les gravures du Titien", "tome 2 p. 242"],
  ["La Prisonnière/Chapitre 3", "devant la gondole qui s’avance, changent", "devant les gondoles qui s’avancent, changent", "tome 2 p. 243"],
  ["La Prisonnière/Chapitre 3", "Je pensai que", "Je pensais que", "tome 2 p. 244"],
  ["La Prisonnière/Chapitre 3", "qui elle en avait", "qui elle avait", "tome 2 p. 245"],
  ["La Prisonnière/Chapitre 3", "inconscience du changement", "inconscience de changement", "tome 2 p. 246"],
  ["La Prisonnière/Chapitre 3", "en tous cas", "en tout cas", "tome 2 p. 249"],
  ["La Prisonnière/Chapitre 3", "sans arrêter, d", "sans s’arrêter, d", "tome 2 p. 249"],
  ["La Prisonnière/Chapitre 3", "ensemble, puisque Albertine", "ensemble, puisqu’Albertine", "tome 2 p. 252"],
  ["La Prisonnière/Chapitre 3", "vénitiens, et", "vénitiens et", "tome 2 p. 253"],
  ["La Prisonnière/Chapitre 3", "guêpe « Tiens", "guêpe. «Tiens", "tome 2 p. 254"],
  ["La Prisonnière/Chapitre 3", "assiettes des", "assiettes, des", "tome 2 p. 256"],
  ["La Prisonnière/Chapitre 3", "être latéral. Mais", "être naturel. Mais", "tome 2 p. 256"],
  ["La Prisonnière/Chapitre 3", "voir isolément aussi", "voir isolement aussi", "tome 2 p. 257"],
  ["La Prisonnière/Chapitre 3", "jupon révélaient des", "jupon révélait des", "tome 2 p. 259"],
  ["La Prisonnière/Chapitre 3", "et fait remuer", "et faisait remuer", "tome 2 p. 263"],
  ["Albertine disparue/Chapitre I", "celle qu’on préfèrerait maintenant", "celle qu’on préférerait maintenant", "Albertine disparue p. 19"],
  ["Albertine disparue/Chapitre I", "dont l’alternance avait fait toute la vie", "dont l’alternative avait fait toute la vie", "Albertine disparue p. 92"],
  ["Albertine disparue/Chapitre I", "parce qu’elle me donnait docilement les baisers", "parce qu’elle me rendait docilement les baisers", "Albertine disparue p. 103"],
  ["Albertine disparue/Chapitre I", "« je sens que je pourrais être utile", "« Je sais que je pourrais être utile", "Albertine disparue p. 113"],
  ["Albertine disparue/Chapitre I", "donnait au moins dix francs de pourboire", "donnait au moins 10 francs de pourboire", "Albertine disparue p. 123"],
  ["Albertine disparue/Chapitre I", "qu’elle me fit ce qu’elle faisait", "qu’elle me fît ce qu’elle faisait", "Albertine disparue p. 135"],
  ["Albertine disparue/Chapitre I", "il ne me suffisait pas de connaître cette faute", "il ne suffisait pas de connaître cette faute", "Albertine disparue p. 139"],
  ["Albertine disparue/Chapitre I", "qu’elle les aurait compris, partagées", "qu’elle les aurait comprises, partagées", "Albertine disparue p. 144"],
  ["Albertine disparue/Chapitre I", "que j’aurais crue tout aussi impossible", "que j’aurais cru tout aussi impossible", "Albertine disparue p. 147"],
  ["Albertine disparue/Chapitre II", "faire en moi des progrès que le souvenir", "faire en moi de tels progrès que le souvenir", "Albertine disparue p. 179"],
  ["Albertine disparue/Chapitre II", "la femme s’élevait de moi, débarrassé", "la femme s’élevait en moi, débarrassé", "Albertine disparue p. 179"],
  ["Albertine disparue/Chapitre II", "dans la petite bande de jeunes filles se promenant", "dans la petite bande des jeunes filles se promenant", "Albertine disparue p. 183"],
  ["Albertine disparue/Chapitre II", "sentis que ce n’était que des journaux", "sentis que ce n’étaient que des journaux", "Albertine disparue p. 187"],
  ["Albertine disparue/Chapitre II", "arbitraires, créatrice de dangereuses suggestions", "arbitraires, créatrices de dangereuses suggestions", "Albertine disparue p. 195"],
  ["Albertine disparue/Chapitre III", "quand on les crut oubliées, être exhumés", "quand on les eut oubliés, être exhumés", "Albertine disparue p. 268"],
  ["Albertine disparue/Chapitre I", "je considèrerais son", "je considérerais son", "Albertine disparue p. 27"],
  ["Albertine disparue/Chapitre I", "J’écrirais et j’attendrais", "J’attendrais", "Albertine disparue p. 74"],
  ["Albertine disparue/Chapitre I", "pour mieux la voir", "pour la mieux voir", "Albertine disparue p. 90"],
  ["Albertine disparue/Chapitre I", "de ne pouvoir aller me", "de ne pas pouvoir aller me", "Albertine disparue p. 98"],
  ["Albertine disparue/Chapitre I", "faisait seulement glisser", "faisait glisser", "Albertine disparue p. 102"],
  ["Albertine disparue/Chapitre I", "action précipités, comme", "action précipitée, comme", "Albertine disparue p. 104"],
  ["Albertine disparue/Chapitre I", "je souhaitais si", "je souhaiterais si", "Albertine disparue p. 106"],
  ["Albertine disparue/Chapitre I", "Et ainsi il", "Et aussi il", "Albertine disparue p. 106"],
  ["Albertine disparue/Chapitre I", "Les premiers", "Les deux premiers", "Albertine disparue p. 107"],
  ["Albertine disparue/Chapitre I", "venue vers mon", "venue sur mon", "Albertine disparue p. 108"],
  ["Albertine disparue/Chapitre I", "avais appris que", "avais su que", "Albertine disparue p. 111"],
  ["Albertine disparue/Chapitre I", "et : « cet", "et «cet", "Albertine disparue p. 114"],
  ["Albertine disparue/Chapitre I", "beau aussi, que", "beau ainsi, que", "Albertine disparue p. 115"],
  ["Albertine disparue/Chapitre I", "eût eue tout", "eût eu tout", "Albertine disparue p. 115"],
  ["Albertine disparue/Chapitre I", "semble conclure", "semble en conclure", "Albertine disparue p. 115"],
  ["Albertine disparue/Chapitre I", "ne sais si", "ne savais si", "Albertine disparue p. 116"],
  ["Albertine disparue/Chapitre I", "ensemble, au", "ensemble; au", "Albertine disparue p. 118"],
  ["Albertine disparue/Chapitre I", "être devenu si", "être si", "Albertine disparue p. 118"],
  ["Albertine disparue/Chapitre I", "c’était celles", "c’étaient celles", "Albertine disparue p. 120"],
  ["Albertine disparue/Chapitre I", "puis, un seul petit fait", "puis, sur un seul fait", "Albertine disparue p. 121"],
  ["Albertine disparue/Chapitre I", "si c’est pour en", "si c’était pour en", "Albertine disparue p. 121"],
  ["Albertine disparue/Chapitre I", "on se dit", "on dit", "Albertine disparue p. 122"],
  ["Albertine disparue/Chapitre I", "femmes, et par", "femmes, et croyant par", "Albertine disparue p. 122"],
  ["Albertine disparue/Chapitre I", "qui forma avec", "qui formait avec", "Albertine disparue p. 122"],
  ["Albertine disparue/Chapitre I", "hélas, d", "hélas! d", "Albertine disparue p. 122"],
  ["Albertine disparue/Chapitre I", "causer enfin avec", "causer avec", "Albertine disparue p. 123"],
  ["Albertine disparue/Chapitre I", "de détails, les", "de détail, les", "Albertine disparue p. 124"],
  ["Albertine disparue/Chapitre I", "vice et de", "vice ou de", "Albertine disparue p. 124"],
  ["Albertine disparue/Chapitre I", "c’était des", "c’étaient des", "Albertine disparue p. 124"],
  ["Albertine disparue/Chapitre I", "elle a-t-elle", "elle avait-elle", "Albertine disparue p. 124"],
  ["Albertine disparue/Chapitre I", "un des pouvoirs", "un de ces pouvoirs", "Albertine disparue p. 127"],
  ["Albertine disparue/Chapitre I", "valable de", "valable en faveur de", "Albertine disparue p. 132"],
  ["Albertine disparue/Chapitre I", "me redemandais s", "me demandais s", "Albertine disparue p. 132"],
  ["Albertine disparue/Chapitre I", "de soi dans", "de soin dans", "Albertine disparue p. 133"],
  ["Albertine disparue/Chapitre I", "si l’Albertine", "si Albertine", "Albertine disparue p. 140"],
  ["Albertine disparue/Chapitre I", "pitié si sincère", "pitié sincère", "Albertine disparue p. 140"],
  ["Albertine disparue/Chapitre I", "faire de chagrin", "faire du chagrin", "Albertine disparue p. 141"],
  ["Albertine disparue/Chapitre I", "la puissance douloureuse", "la connaissance douloureuse", "Albertine disparue p. 148"],
  ["Albertine disparue/Chapitre I", "idée de la culpabilité d", "idée de culpabilité d", "Albertine disparue p. 148"],
  ["Albertine disparue/Chapitre I", "c’est moi", "c’était moi", "Albertine disparue p. 153"],
  ["Albertine disparue/Chapitre I", "aussi avant avec", "aussi avec", "Albertine disparue p. 155"],
  ["Albertine disparue/Chapitre I", "avec votre propre", "avec notre propre", "Albertine disparue p. 156"],
  ["Albertine disparue/Chapitre I", "lecture des journaux m", "lecture m", "Albertine disparue p. 156"],
  ["Albertine disparue/Chapitre I", "eusse continué ma", "eusse terminé ma", "Albertine disparue p. 163"],
  ["Albertine disparue/Chapitre I", "ne peuvent effacer", "ne peut effacer", "Albertine disparue p. 164"],
  ["Albertine disparue/Chapitre I", "Albertine, causer comme", "Albertine, parler comme", "Albertine disparue p. 169"],
  ["Albertine disparue/Chapitre II", "le tableau de", "le portrait de", "Albertine disparue p. 177"],
  ["Albertine disparue/Chapitre II", "tant de confiance", "tant confiance", "Albertine disparue p. 180"],
  ["Albertine disparue/Chapitre II", "fenêtre, ou", "fenêtre ou", "Albertine disparue p. 181"],
  ["Albertine disparue/Chapitre II", "entre moi et elle une", "entre elle et moi une", "Albertine disparue p. 182"],
  ["Albertine disparue/Chapitre II", "avait la", "avait eu la", "Albertine disparue p. 182"],
  ["Albertine disparue/Chapitre II", "on a décrit", "on décrit", "Albertine disparue p. 182"],
  ["Albertine disparue/Chapitre II", "à leur maître avec", "à leurs maîtres avec", "Albertine disparue p. 188"],
  ["Albertine disparue/Chapitre II", "compte trop lentement", "compte très lentement", "Albertine disparue p. 188"],
  ["Albertine disparue/Chapitre II", "le travail de", "le tour de", "Albertine disparue p. 189"],
  ["Albertine disparue/Chapitre II", "bien. » (Vives", "bien» (Vives", "Albertine disparue p. 189"],
  ["Albertine disparue/Chapitre II", "jolie pensée dans", "jolie phrase dans", "Albertine disparue p. 190"],
  ["Albertine disparue/Chapitre II", "puisse dire", "puisse mieux dire", "Albertine disparue p. 191"],
  ["Albertine disparue/Chapitre II", "pensée, et", "pensée et", "Albertine disparue p. 192"],
  ["Albertine disparue/Chapitre II", "ne pensait pas", "ne parlait pas", "Albertine disparue p. 199"],
  ["Albertine disparue/Chapitre II", "venait plus lui", "venait pas lui", "Albertine disparue p. 199"],
  ["Albertine disparue/Chapitre II", "avait mal traités, vivants", "avait maltraités, vivants", "Albertine disparue p. 200"],
  ["Albertine disparue/Chapitre II", "de mes amis. Voilà", "de nos amis. Voilà", "Albertine disparue p. 202"],
  ["Albertine disparue/Chapitre II", "elle comme", "elle, comme", "Albertine disparue p. 203"],
  ["Albertine disparue/Chapitre II", "regarder le dessin. « Tiens", "regarder les dessins. «Tiens", "Albertine disparue p. 206"],
  ["Albertine disparue/Chapitre II", "rendit qu’à", "rendit à", "Albertine disparue p. 206"],
  ["Albertine disparue/Chapitre II", "plongé — … avisa", "plongé—avisa", "Albertine disparue p. 208"],
  ["Albertine disparue/Chapitre II", "fasse ? répondit", "fasse, répondit", "Albertine disparue p. 214"],
  ["Albertine disparue/Chapitre II", "années plus tard un", "années après un", "Albertine disparue p. 215"],
  ["Albertine disparue/Chapitre II", "certains écrivains qui", "certains qui", "Albertine disparue p. 215"],
  ["Albertine disparue/Chapitre II", "leur laisse sa", "leur laissera sa", "Albertine disparue p. 217"],
  ["Albertine disparue/Chapitre II", "bien terminer", "bien en terminer", "Albertine disparue p. 219"],
  ["Albertine disparue/Chapitre II", "en aurait dit", "en avait dit", "Albertine disparue p. 224"],
  ["Albertine disparue/Chapitre II", "Albertine restaient encore", "Albertine restèrent encore", "Albertine disparue p. 224"],
  ["Albertine disparue/Chapitre II", "la Broglie", "la de Broglie", "Albertine disparue p. 233"],
  ["Albertine disparue/Chapitre II", "plaisir, et", "plaisir et", "Albertine disparue p. 236"],
  ["Albertine disparue/Chapitre II", "de nos intuitions", "de mes intuitions", "Albertine disparue p. 237"],
  ["Albertine disparue/Chapitre II", "ne l’avait pas", "ne l’ayant pas", "Albertine disparue p. 241"],
  ["Albertine disparue/Chapitre II", "tout pour cela", "tout cela", "Albertine disparue p. 242"],
  ["Albertine disparue/Chapitre II", "mère dés le", "mère dès le", "Albertine disparue p. 242"],
  ["Albertine disparue/Chapitre II", "restent ainsi incertains", "restent aussi incertains", "Albertine disparue p. 243"],
  ["Albertine disparue/Chapitre II", "certains peut-être n", "certains n", "Albertine disparue p. 246"],
  ["Albertine disparue/Chapitre II", "de sentiment, l", "de sentiments, l", "Albertine disparue p. 249"],
  ["Albertine disparue/Chapitre III", "nouvelle vie aussi", "nouvelle ville aussi", "Albertine disparue p. 256"],
  ["Albertine disparue/Chapitre III", "élevé, et presque", "élevé, presque", "Albertine disparue p. 257"],
  ["Albertine disparue/Chapitre III", "derrière ses balustres", "derrière ces balustres", "Albertine disparue p. 257"],
  ["Albertine disparue/Chapitre III", "bleue, par le", "bleue par le", "Albertine disparue p. 261"],
  ["Albertine disparue/Chapitre III", "Tendrement, Albertine", "Tendrement. Albertine", "Albertine disparue p. 275"],
  ["Albertine disparue/Chapitre III", "a des cheveux", "a les cheveux", "Albertine disparue p. 276"],
  ["Albertine disparue/Chapitre III", "même quand j", "même lorsque j", "Albertine disparue p. 277"],
  ["Albertine disparue/Chapitre III", "atteint de cancer", "atteint du cancer", "Albertine disparue p. 278"],
  ["Albertine disparue/Chapitre III", "et le fond des", "et les fonds des", "Albertine disparue p. 281"],
  ["Albertine disparue/Chapitre III", "je serais seul", "je resterais seul", "Albertine disparue p. 283"],
  ["Albertine disparue/Chapitre III", "de marbre pareilles", "de marbres pareilles", "Albertine disparue p. 283"],
  ["Albertine disparue/Chapitre IV", "cette situation de", "cette citation de", "Albertine disparue p. 290"],
  ["Albertine disparue/Chapitre IV", "je te dis", "je te le dis", "Albertine disparue p. 290"],
  ["Albertine disparue/Chapitre IV", "raison d’être sociale", "raison sociale", "Albertine disparue p. 291"],
  ["Albertine disparue/Chapitre IV", "très beau. Mais", "très bien. Mais", "Albertine disparue p. 292"],
  ["Albertine disparue/Chapitre IV", "mère disait", "mère me disait", "Albertine disparue p. 292"],
  ["Albertine disparue/Chapitre IV", "choquée que", "choquée aussi que", "Albertine disparue p. 293"],
  ["Albertine disparue/Chapitre IV", "pas. — C", "pas. C", "Albertine disparue p. 295"],
  ["Albertine disparue/Chapitre IV", "fut envoyé quelque", "fut envoyée quelque", "Albertine disparue p. 310"],
  ["Albertine disparue/Chapitre IV", "offrait pas d", "offrait plus d", "Albertine disparue p. 330"],
  ["Le Temps retrouvé/I", "leurs cannelures blanches", "leurs annelures blanches", "tome 1 p. 27"],
  ["Le Temps retrouvé/II", "pour la première fois, je vis devant moi", "pour la première fois, et vis devant moi", "tome 1 p. 148"],
  ["Le Temps retrouvé/III", "ces paroles sussurrées", "ces paroles sussurées", "tome 1 p. 205"],
  ["Le Temps retrouvé/I", "jugés un à un M. de Guermantes", "jugés un à un. M. de Guermantes", "tome 1 p. 38"],
  ["Le Temps retrouvé/II", "contre la migraine, était plutôt", "contre la migraine était plutôt", "tome 1 p. 99"],
  ["Le Temps retrouvé/II", "pendant toute la soirée ; cette campagne", "pendant toute la soirée, cette campagne", "tome 1 p. 119"],
  ["Le Temps retrouvé/III", "à la pointe d’un sommet ; il nous fait", "à la pointe d’un sommet, il nous fait", "tome 2 p. 14"],
  ["Le Temps retrouvé/III", "j’avais éprouvée, en lisant le titre", "j’avais éprouvée en lisant le titre", "tome 2 p. 30"],
  ["Le Temps retrouvé/III", "sans le connaître, jusqu’au fond", "sans le connaître jusqu’au fond", "tome 2 p. 40"],
  ["Le Temps retrouvé/III", "c’est vrai » Et comme", "c’est vrai. » Et comme", "tome 2 p. 152"],
  ["Le Temps retrouvé/III", "Gilberte et moi, fut interrompue", "Gilberte et moi fut interrompue", "tome 2 p. 171"],
  ["Le Temps retrouvé/III", "que pour la duchesse ; sur les libres", "que pour la duchesse, sur les libres", "tome 2 p. 201"],
];

// ── Reading a page ───────────────────────────────────────────────────────────────────────────────────────────────

/** A marked correction: the correction as its text, the print's reading as its title. */
const COQUILLE = /<span class="coquille" title="([^"]*)">([^<]*)<\/span>/g;
/** The transcriber's "[sic]", set raised in green after a word. */
const SIC = /<sup><span class="colore"[^>]*>\[<i>sic<\/i>\]<\/span><\/sup>/g;
/** A Roman numeral the transcription types in lower case and sets in small capitals ({{rom}}): "xviii" for XVIII. */
const ROMAIN = /<span class="romain" title="(\d+)">([ivxlc]+)<\/span>/g;
/** A chapter's summary, set in italics under its heading (Sodome et Gomorrhe, deuxième partie). */
const SUMMARY = /<div class="alineanegatif"[^>]*><i>[\s\S]*?<\/i><\/div>/g;
/** A paragraph the transcription sets flush left (a sentence carried on after verse): prose, not a line set apart. */
const ALINEA = /<div class="alinea" style="padding-left:0em;text-indent:0em;text-align:justify;margin:0 0 0 0;">/g;
/** U+2500 BOX DRAWINGS LIGHT HORIZONTAL, which the transcription types for the dash on a few pages. */
const BOX_DASH = /\u2500/g;
/** The asterism the print sets between two scenes. */
const ASTERISM = "⁂";

/** The value of a Roman numeral. */
function romanValue(text) {
  const values = { i: 1, v: 5, x: 10, l: 50, c: 100 };
  let total = 0;
  for (let i = 0; i < text.length; i++) {
    const value = values[text[i]];
    total += value < (values[text[i + 1]] ?? 0) ? -value : value;
  }
  return total;
}

/**
 * A chapter page's HTML, ready for markedText: each marked correction set as the module decides it (`decide`), the
 * transcriber's "[sic]" gone, the Roman numerals typed in lower case set in capitals, a chapter's summary gone, and a
 * paragraph set flush left read as prose. `counts` gathers what was changed.
 */
function prepared(html, { page, decide, counts }) {
  return html
    .replace(COQUILLE, (_, print, read) => decide(decodeEntities(print), decodeEntities(read), page))
    .replace(SIC, () => {
      counts.sic += 1;
      return "";
    })
    .replace(ROMAIN, (_, value, text) => {
      if (romanValue(text) !== Number(value)) throw new Error(`${ID}: ${page} sets "${text}" for ${value}`);
      counts.romain += 1;
      return text.toUpperCase();
    })
    .replace(SUMMARY, () => {
      counts.summaries += 1;
      return "";
    })
    .replace(ALINEA, () => {
      counts.alinea += 1;
      return "<div>";
    })
    .replace(BOX_DASH, () => {
      counts.boxDash += 1;
      return "—";
    });
}

/**
 * The chapter pages read: sections [{ book, label, page, raw }] in reading order, `raw` the paragraphs markedText
 * gives ({ text, kind }, or a scene break as renderedText marks it), after the marked corrections are decided
 * (`decisions`) and the errata applied to each page's paragraphs (`errata`). Also gives what was changed (`counts`)
 * and how many times each decision and erratum was met (`met`, `metErrata`).
 */
export function readSections(pages, { decisions = DECISIONS, errata = ERRATA } = {}) {
  const list = pageList();
  if (pages.length !== list.length) throw new Error(`${ID}: ${pages.length} pages, not ${list.length}`);
  const counts = { sic: 0, romain: 0, summaries: 0, alinea: 0, boxDash: 0, hidden: 0, numero: 0, bar: 0, smallCaps: 0 };
  const met = new Map();
  const metErrata = errata.map(() => 0);
  const decide = (print, read, page) => {
    const entry = decisions.find(([where, p, r]) => where === page && p === print && r === read);
    if (!entry) throw new Error(`${ID}: ${page} corrects the print's "${print}" to "${read}", which the module has not decided`);
    met.set(entry, (met.get(entry) ?? 0) + 1);
    return entry[3] ? read : print;
  };
  const sections = [];
  let p = 0;
  for (const { title: book, pages: chapterPages } of BOOKS) {
    p += 1; // the root page
    for (const [page, , spec] of chapterPages) {
      const where = `${book}/${page}`;
      const html = prepared(pages[p].html, { page: where, decide, counts });
      const headings = headingsOf(html);
      const { headings: indexed, paragraphs, missingPages } = markedText(html, counts);
      if (missingPages.length) throw new Error(`${ID}: ${where} lacks ${missingPages.join(", ")}`);
      if (headings.length !== indexed.length) throw new Error(`${ID}: ${where}'s headings read two ways`);
      // The errata of this page, each found once in one of its paragraphs.
      for (const [i, [at, from, to]] of errata.entries()) {
        if (at !== where) continue;
        for (const paragraph of paragraphs) {
          if (typeof paragraph === "symbol") continue;
          const found = paragraph.text.split(from).length - 1;
          if (!found) continue;
          metErrata[i] += found;
          paragraph.text = paragraph.text.replace(from, () => to);
        }
      }
      const opening = spec[0][0] === null ? 1 : 0;
      if (headings.map(({ text }) => text).join(" / ") !== spec.slice(opening).map(([heading]) => heading).join(" / ")) {
        throw new Error(`${ID}: ${where} is headed ${headings.map(({ text }) => text).join(" / ")}`);
      }
      const starts = [...(opening ? [[0, spec[0][1]]] : []), ...indexed.map(({ index }, h) => [index, spec[opening + h][1]])];
      for (const [k, [start, label]] of starts.entries()) {
        const stop = starts[k + 1]?.[0] ?? paragraphs.length;
        if (label === null) {
          if (stop !== start) throw new Error(`${ID}: text under a heading that opens no section in ${where}`);
          continue;
        }
        sections.push({ book, label, page: where, raw: paragraphs.slice(start, stop) });
      }
      p += 1;
    }
  }
  return { sections, counts, met, metErrata };
}

// ── The work ─────────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Proust's dedications, which the root pages of Du côté de chez Swann and Le Côté de Guermantes give between the
 * title page's "GALLIMARD" and the table: [book, the lines].
 */
const DEDICATIONS = [
  ["Du côté de chez Swann", ["À MONSIEUR GASTON CALMETTE", "Comme un témoignage de profonde\net affectueuse reconnaissance.", "Marcel Proust"]],
  [
    "Le Côté de Guermantes",
    [
      "À LÉON DAUDET",
      "À L’AUTEUR",
      "DU VOYAGE DE SHAKESPEARE",
      "DU PARTAGE DE L’ENFANT",
      "DE L’ASTRE NOIR",
      "DE FANTÔMES ET VIVANTS",
      "DU MONDE DES IMAGES",
      "DE TANT DE CHEFS-D’ŒUVRE",
      "À L’INCOMPARABLE AMI",
      "EN TÉMOIGNAGE",
      "DE RECONNAISSANCE ET D’ADMIRATION",
      "M. P.",
    ],
  ],
];
/** The label of a dedication's section. */
export const DEDICATION = "Dédicace";
/** The subtitle the print sets under the heading of Sodome et Gomorrhe's first part, left out as a heading. */
const SUBTITLE = ["Sodome et Gomorrhe/Partie 1", "PREMIÈRE APPARITION DES HOMMES-FEMMES, DESCENDANTS DE CEUX DES HABITANTS DE SODOME QUI FURENT ÉPARGNÉS PAR LE FEU DU CIEL."];
/** A title the print sets inside a chapter, which opens a section of its own: [page, the title, the section's label]. */
const INNER_TITLES = [["Sodome et Gomorrhe/Partie 2 - chapitre 1", "LES INTERMITTENCES DU CŒUR", "Deuxième partie, chapitre premier. Les intermittences du cœur"]];
/**
 * The lines of verse the transcription sets outside their stanza's paragraph, which would read as stanzas of their own:
 * [page, the line, "next" to open the stanza after it or "previous" to close the one before]. Both are the second line
 * of one of Racine's couplets in Esther, or the first, as Proust quotes them: Albertine's "Rien ne met à l'abri de cet
 * ordre fatal, / Ni le rang, ni le sexe…" (set between the row of dots and the stanza it opens), and the line on
 * Mardochée that Proust glosses, "Dans un lieu séparé de profanes témoins, / Il (l'excellent ambassadeur) met à les
 * former…" (set in a block of its own for its hanging indent). Each is joined to its stanza (joinedLines).
 */
const STRAY_LINES = [
  ["Sodome et Gomorrhe/Partie 2 - chapitre 1", "Il (l’excellent ambassadeur) met à les former son étude et ses soins.", "previous"],
  ["La Prisonnière/Chapitre 1", "Rien ne met à l’abri de cet ordre fatal,", "next"],
];
/** How many scene breaks (an asterism between two paragraphs) the text has. */
const BREAKS = 23;
/** How many quotations balanceQuotations opens and closes to complete the print's guillemets. */
const QUOTES = { opened: 26, closed: 14, shared: 65, lifted: 5 };
/** What prepared and markedText change, counted: see prepared and markedText. */
const COUNTS = { sic: 1, romain: 42, summaries: 4, alinea: 1, boxDash: 10, hidden: 1, numero: 9, bar: 0, smallCaps: 10 };

/** The text of a page's dedication, from its rendered root page. */
function dedication(html, book, lines) {
  const { paragraphs, headings } = ws.renderedText(html);
  const at = paragraphs.indexOf("GALLIMARD");
  const found = paragraphs.slice(at + 1, headings[0]?.index);
  if (at < 0 || found.join("\n") !== lines.join("\n")) throw new Error(`${ID}: the dedication of ${book} reads ${JSON.stringify(found)}`);
  return lines.join("\n");
}

/**
 * A section's paragraphs (on `page`) with each of STRAY_LINES there joined to its stanza, on a line of its own, and
 * counted in `met` (by its index in STRAY_LINES).
 */
function joinedLines(paragraphs, page, met) {
  let out = paragraphs;
  for (const [i, [where, line, side]] of STRAY_LINES.entries()) {
    if (where !== page) continue;
    const at = out.findIndex((paragraph) => typeof paragraph !== "symbol" && paragraph.text === line);
    if (at < 0) continue;
    const k = side === "next" ? at + 1 : at - 1;
    const stanza = out[k];
    if (out[at].kind !== "verse" || !stanza || typeof stanza === "symbol" || stanza.kind !== "verse") throw new Error(`${ID}: the line "${line}" in ${page} is not verse beside its stanza`);
    const text = side === "next" ? `${line}\n${stanza.text}` : `${stanza.text}\n${line}`;
    out = out.flatMap((paragraph, j) => (j === at ? [] : j === k ? [{ ...paragraph, text }] : [paragraph]));
    met[i] += 1;
  }
  return out;
}

/** A section's paragraphs as groupSection takes them: spaced scene by scene, BREAK between two scenes. */
function sceneParagraphs(raw, where) {
  const scenes = [[]];
  for (const paragraph of raw) {
    if (typeof paragraph === "symbol" || (paragraph.kind === "lines" && paragraph.text === ASTERISM)) scenes.push([]);
    else scenes.at(-1).push(paragraph);
  }
  if (scenes.some((scene) => !scene.length)) throw new Error(`${ID}: an empty scene in ${where}`);
  return scenes.flatMap((scene, k) => [...(k ? [BREAK] : []), ...spacedParagraphs(scene)]);
}

/**
 * The print's guillemets set as the corpus reads them, a section's paragraphs at a time (BREAK between scenes). The NRF
 * prints set Proust's speech in « », a dialogue's replies after a dash inside the same quotation, and often leave a
 * quotation open where the narration resumes, or close one whose opening mark they leave out (a reply after the
 * narrator's incise: « … », dis-je. — Aussi … ? »). Each such quotation is completed with the mark it lacks, with the
 * narrow no-break space French sets inside it:
 *   - a closing » with no quotation open opens one: a « after the dash of the reply it closes, the last dash before it
 *     in its paragraph after any closing mark, or at the paragraph's start (counted in `stats.opened`);
 *   - a quotation still open at the end of a paragraph is closed there (» for each level open) when the next
 *     paragraph of the scene is narration, one that opens with neither a dash nor a guillemet and is no verse or line
 *     set apart, or when the scene or section ends (`stats.closed`).
 * Paragraphs that open with a dash or a guillemet de suite, and verse, carry a quotation on.
 */
/**
 * The longest quotation inside another that stays inside it (balanceQuotations): a longer one is set as a quotation of
 * its own, since no passage can end inside a quotation inside another and a card holds 683 characters.
 */
const NESTED_MAX = 500;

/** How far the quotation that opens at index k of a text runs: the index of its closing mark less k, or -1 if it does not close in the text. */
function nestedLength(text, k) {
  let level = 0;
  for (let x = k; x < text.length; x++) {
    if (text[x] === "«") level++;
    else if (text[x] === "»" && text[x - 1] !== "\n") {
      level--;
      if (level === 0) return x - k;
    }
  }
  return -1;
}

/** U+2060 WORD JOINER, which groupSection (madame-bovary.mjs) reads as no sentence end and takes out after grouping. */
const GLUE = "\u2060";

function balanceQuotations(paragraphs, stats) {
  let depth = 0;
  const out = paragraphs.map((paragraph) => (paragraph === BREAK ? BREAK : { ...paragraph }));
  /** Whether paragraph i carries a quotation on to the next: the next opens with a dash or a guillemet, or is verse or lines. */
  const carries = (i) => {
    const next = out[i + 1];
    return Boolean(next && next !== BREAK && (next.kind !== "prose" || /^[—»]/.test(next.text)));
  };
  /**
   * Whether the quotations open at index k of paragraph i (`level` of them) come down to `floor` later, in this
   * paragraph or those it carries on to: whether a quotation open there is closed by a mark of its own.
   */
  const closesLater = (i, k, level, floor) => {
    let d = level;
    for (let j = i; j < out.length && out[j] !== BREAK; j++) {
      const text = out[j].text;
      for (let x = j === i ? k : 0; x < text.length; x++) {
        if (text[x] === "«") d += 1;
        else if (text[x] === "»" && !(x === 0 || text[x - 1] === "\n")) d -= 1;
        if (d <= floor) return true;
      }
      if (!carries(j)) return false;
    }
    return false;
  };
  for (const [i, paragraph] of out.entries()) {
    if (paragraph === BREAK) {
      depth = 0;
      continue;
    }
    let text = paragraph.text;
    for (let k = 0; k < text.length; k++) {
      const ch = text[k];
      if (ch === "«") depth++;
      else if (ch === "»") {
        if (k === 0 || text[k - 1] === "\n") {
          depth = Math.max(depth, 1);
        } else if (depth > 1 && !closesLater(i, k + 1, depth - 1, depth - 2)) {
          // The quotation inside another ends with it, and the one mark closes both, as French prints set it.
          text = `${text.slice(0, k + 1)}\u202F»${text.slice(k + 1)}`;
          stats.shared += 1;
          depth -= 2;
          k += 2;
        } else if (depth > 0) depth--;
        else {
          const before = text.slice(0, k);
          const dash = before.lastIndexOf("—\u00A0");
          const at = dash >= 0 && dash > before.lastIndexOf("»") ? dash + 2 : /^—\u00A0/.test(text) ? 2 : 0;
          text = `${text.slice(0, at)}«\u202F${text.slice(at)}`;
          stats.opened += 1;
          k += 2;
        }
      }
    }
    paragraph.text = text;
    if (!carries(i) && depth > 0) {
      paragraph.text += "\u202F»".repeat(depth);
      stats.closed += depth;
      depth = 0;
    }
  }
  // A quotation inside another, too long to stay whole on a card, is set as a quotation of its own: the other is closed
  // before it, and opened again after it where it goes on (where the other closes right after it, its mark goes).
  let open = 0;
  for (const paragraph of out) {
    if (paragraph === BREAK) {
      open = 0;
      continue;
    }
    let text = paragraph.text;
    for (let k = 0; k < text.length; k++) {
      if (text[k] === "«") {
        const span = open === 1 ? nestedLength(text, k) : -1;
        if (span > NESTED_MAX) {
          const close = k + span;
          const head = text.slice(0, k).replace(/ $/, "");
          const inner = text.slice(k, close + 1);
          const after = text.slice(close + 1);
          const rest = after.startsWith("\u202F»") ? after.slice(2) : ` «\u202F${after.replace(/^ /, "")}`;
          text = `${head}\u202F» ${inner}${rest}`;
          stats.lifted += 1;
          k = head.length + 3 + span; // the lifted quotation's closing mark
          open = 0;
          continue;
        }
        open++;
      } else if (text[k] === "»") open = k === 0 || text[k - 1] === "\n" ? Math.max(open, 1) : Math.max(0, open - 1);
    }
    paragraph.text = text;
  }
  // The text grouping reads: GLUE between the sentences of a quotation inside another, so that no passage ends there.
  let level = 0;
  for (const paragraph of out) {
    if (paragraph === BREAK) continue;
    let glued = "";
    for (const [k, ch] of [...paragraph.text].entries()) {
      if (ch === "«") level++;
      else if (ch === "»") level = k === 0 || paragraph.text[k - 1] === "\n" ? Math.max(level, 1) : Math.max(0, level - 1);
      glued += ch === " " && level >= 2 && /[.!?…][\u00A0\u202F]?[»”’)]*$/.test(glued) ? `${GLUE} ` : ch;
    }
    paragraph.glued = glued;
    paragraph.endsNested = level >= 2;
  }
  return out;
}

/**
 * The work as sections [{ book, label, paragraphs }] in reading order, from the rendered pages (in the order of
 * pageList): each book's dedication where it has one, then its parts and chapters, each paragraph { text, kind,
 * before } as groupSection takes them (French spacing set), BREAK between two scenes, the quotations carried
 * (carriedSections). Throws unless every decision and erratum is met as often as it says and every count is as
 * expected.
 */
export function sectionsOf(pages, options = {}) {
  pinned(
    pages.map((page) => {
      const { headings, paragraphs } = ws.renderedText(page.html);
      return [headings.map(({ title }) => title), paragraphs.map(String)];
    }),
    PARAGRAPHS_SHA256,
    `${ID}: the Wikisource pages`,
  );
  const { sections: read, counts, met, metErrata } = readSections(pages, options);
  const decisions = options.decisions ?? DECISIONS;
  const errata = options.errata ?? ERRATA;
  for (const entry of decisions) if ((met.get(entry) ?? 0) !== entry[4]) throw new Error(`${ID}: the correction "${entry[1]}" → "${entry[2]}" in ${entry[0]} is met ${met.get(entry) ?? 0} times, not ${entry[4]}`);
  for (const [i, [page, from]] of errata.entries()) if (metErrata[i] !== 1) throw new Error(`${ID}: the erratum "${from}" is in ${page} ${metErrata[i]} times, not once`);
  for (const [key, times] of Object.entries(COUNTS)) if (counts[key] !== times) throw new Error(`${ID}: ${key} met ${counts[key]} times, not ${times}`);
  const roots = new Map();
  let p = 0;
  for (const { title, pages: list } of BOOKS) {
    roots.set(title, pages[p].html);
    p += 1 + list.length;
  }
  const out = [];
  let breaks = 0;
  const quoteStats = { opened: 0, closed: 0, shared: 0, lifted: 0 };
  const joined = STRAY_LINES.map(() => 0);
  for (const { book, label, page, raw } of read) {
    const dedicated = DEDICATIONS.find(([title]) => title === book);
    if (dedicated && !out.some((section) => section.book === book)) {
      const lines = [{ text: frenchSpacing(dedication(roots.get(book), book, dedicated[1])), kind: "lines", before: " " }];
      out.push({ book, label: DEDICATION, paragraphs: balanceQuotations(lines, quoteStats) });
    }
    let paragraphs = joinedLines(raw, page, joined);
    if (page === SUBTITLE[0]) {
      if (paragraphs[0]?.text !== SUBTITLE[1]) throw new Error(`${ID}: ${page} does not open on its subtitle`);
      paragraphs = paragraphs.slice(1);
    }
    const parts = [[label, paragraphs]];
    for (const [where, title, inner] of INNER_TITLES) {
      if (where !== page) continue;
      const at = paragraphs.findIndex((paragraph) => typeof paragraph !== "symbol" && paragraph.text === title);
      if (at < 0 || paragraphs.filter((paragraph) => paragraph.text === title).length !== 1) throw new Error(`${ID}: the title "${title}" is not found once in ${page}`);
      parts.splice(0, 1, [label, paragraphs.slice(0, at)], [inner, paragraphs.slice(at + 1)]);
    }
    for (const [name, list] of parts) {
      const spaced = balanceQuotations(sceneParagraphs(list, `${book}, ${name}`), quoteStats);
      breaks += spaced.filter((paragraph) => paragraph === BREAK).length;
      out.push({ book, label: frenchSpacing(name), paragraphs: spaced });
    }
  }
  for (const [i, [page, line]] of STRAY_LINES.entries()) if (joined[i] !== 1) throw new Error(`${ID}: the line "${line}" is joined to its stanza in ${page} ${joined[i]} times, not once`);
  for (const key of Object.keys(QUOTES)) if (quoteStats[key] !== QUOTES[key]) throw new Error(`${ID}: the quotations completed: ${JSON.stringify(quoteStats)}, not ${JSON.stringify(QUOTES)}`);
  if (breaks !== BREAKS) throw new Error(`${ID}: ${breaks} scene breaks, not ${BREAKS}`);
  return out;
}

/** The rendered pages and their sections, read once for the seven books. */
let loaded = null;
let read = null;
const pagesOnce = (helpers) => (loaded ??= loadPages(helpers));
const sectionsOnce = (pages) => {
  if (read?.pages !== pages) read = { pages, sections: sectionsOf(pages) };
  return read.sections;
};

/**
 * U+2015 HORIZONTAL BAR, for a dash inside a period longer than a card while the text is grouped (as madame-bovary.mjs's
 * groupSection reads a dash after a semicolon, and les-miserables-fr.mjs a few of Hugo's): groupCut never cuts inside an
 * aside set between two dashes, and Proust's longest periods hold asides of hundreds of characters ("— voyant sur les
 * boulevards les marronniers qui, … la progressive poussée —"), which would leave no clause to cut the period at. Read
 * as pauses, the period may be cut at a comma inside the aside. groupSection sets every one back to the dash.
 */
const PAUSE = "\u2015";
/** The longest sentence whose dashes still set an aside apart (a card's 683 characters, less the marks a cut may add). */
const LONGEST_ASIDE_SENTENCE = 680;

/**
 * A section's paragraphs as grouped: the dashes of each period longer than a card read as pauses (PAUSE) in the text
 * grouping reads (`glued`; `stats.pauses` counts the periods), and a period that groupCut could still not cut into
 * pieces that fit on a card (a parenthesis of hundreds of characters: "(ayant seulement alors la révélation que … devant
 * les porches)") parted into two paragraphs at the comma nearest the middle of its longest piece, as often as it takes
 * (`stats.parted`). The parts read back as the paragraph did, the space between them included, so nothing changes in
 * the text but where a passage may end.
 */
function pausedParagraphs(paragraphs, helpers, stats) {
  const { longest } = cutLimits("fr");
  return paragraphs.flatMap((paragraph) => {
    if (paragraph === BREAK || paragraph.kind !== "prose") return [paragraph];
    let glued = paragraph.glued;
    const sentences = locate(glued, helpers.splitSentences(glued));
    for (const [at, sentence] of sentences) {
      if (sentence.length <= LONGEST_ASIDE_SENTENCE || !sentence.includes("—")) continue;
      stats.pauses += 1;
      glued = glued.slice(0, at) + sentence.replaceAll("—", PAUSE) + glued.slice(at + sentence.length);
    }
    // Where groupCut would still leave a piece longer than a card, the paragraph is parted at a comma.
    const parts = [];
    for (const [at, sentence] of locate(glued, helpers.splitSentences(glued))) {
      if (sentence.length <= longest) continue;
      let offset = 0;
      for (const piece of cutSentence(sentence, { commas: true, lang: "fr" })) {
        const from = sentence.indexOf(piece, offset);
        offset = from + piece.length;
        for (let rest = piece, base = at + from; rest.length > longest; ) {
          const commas = [...rest.matchAll(/, (?=\S)/g)].map((m) => m.index + 1).filter((i) => i <= longest && rest.length - i - 1 <= Math.max(longest, rest.length - longest));
          if (!commas.length) throw new Error(`${ID}: no comma to part "${rest.slice(0, 60)}" at`);
          const cut = commas.reduce((best, i) => (Math.abs(i - rest.length / 2) < Math.abs(best - rest.length / 2) ? i : best));
          parts.push(base + cut);
          stats.parted += 1;
          base += cut + 1;
          rest = rest.slice(cut + 1);
        }
      }
    }
    if (!parts.length) return [{ ...paragraph, glued }];
    // The same cuts in the text, which differs from glued only by GLUE (and PAUSE for a dash).
    const toText = (g) => glued.slice(0, g).replaceAll(GLUE, "").length;
    const cuts = parts.sort((a, b) => a - b);
    return cuts.concat(glued.length).map((cut, i) => {
      const g0 = i ? cuts[i - 1] + 1 : 0;
      const t0 = i ? toText(cuts[i - 1]) + 1 : 0;
      const t1 = toText(cut);
      if (i && paragraph.text[t0 - 1] !== " ") throw new Error(`${ID}: a paragraph parted off a space`);
      return { ...paragraph, text: paragraph.text.slice(t0, t1), glued: glued.slice(g0, cut), before: i ? " " : paragraph.before, endsNested: i === cuts.length ? paragraph.endsNested : false };
    });
  });
}

/** The sentences of `text` as splitSentences gives them (without the spaces between them), each with its index in text. */
function locate(text, sentences) {
  let from = 0;
  return sentences.map((sentence) => {
    const at = text.indexOf(sentence, from);
    if (at < 0) throw new Error(`${ID}: a sentence is not found in its paragraph: "${sentence.slice(0, 60)}"`);
    from = at + sentence.length;
    return [at, sentence];
  });
}

/** Book by book, how many periods longer than a card hold dashes read as pauses, and how many partings (pausedParagraphs). */
export const PAUSED = {
  "Du côté de chez Swann": [58, 3],
  "À l'ombre des jeunes filles en fleurs": [52, 1],
  "Le Côté de Guermantes": [31, 0],
  "Sodome et Gomorrhe": [7, 0],
  "La Prisonnière": [23, 0],
  "Albertine disparue": [18, 0],
  "Le Temps retrouvé": [23, 2],
};

/** One book's units: each of its sections grouped and read back against its text (groupSection). */
function bookUnits(pages, helpers, title) {
  const stats = { pauses: 0, parted: 0 };
  const units = sectionsOnce(pages)
    .filter(({ book }) => book === title)
    .flatMap(({ label, paragraphs }) => groupSection(pausedParagraphs(paragraphs, helpers, stats), helpers, { id: ID, section: label }));
  if (stats.pauses !== PAUSED[title][0] || stats.parted !== PAUSED[title][1]) throw new Error(`${ID}: ${title}: ${stats.pauses} long periods with dashes and ${stats.parted} partings, not ${PAUSED[title].join(" and ")}`);
  console.log(`${ID}: ${title}: ${units.length} passages, ${stats.pauses} long periods with dashes, ${stats.parted} parted`);
  return units;
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "In Search of Lost Time",
  language: "fr",
  author: "Marcel Proust",
  category: "novels",
  yearLabel: "1913–1927",
  description:
    "Du coucher de Combray à la matinée chez la princesse de Guermantes, le narrateur traverse l'amour de Swann pour Odette, ses propres amours pour Gilberte et Albertine, le monde des Guermantes et des Verdurin, et retrouve dans la mémoire involontaire la vocation d'écrire.",
  books: BOOKS.map(({ title }) => ({ title, load: pagesOnce, units: (pages, helpers) => bookUnits(pages, helpers, title) })),
};

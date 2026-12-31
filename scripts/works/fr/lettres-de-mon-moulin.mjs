// Lettres de mon moulin, Alphonse Daudet (Hetzel, 1869; Charpentier, printing of 1895).
//
// Source: French Wikisource, "Lettres de mon moulin" (ROOT, pinned at revision 16326638), whose table lists the 25
// pages of the letters (PAGES), each pinned to its revision and read as MediaWiki renders it (novelPages in cheri.mjs,
// cached as .cache/web/fr/ws/parse-<revid>.json); the module checks that the table lists those pages, in that order.
// The pages transclude the scan "Daudet - Lettres de mon moulin.djvu", whose pages are all validated (checkQuality
// throws for any page below proofread); the headings and paragraphs taken are pinned by their digest
// (PARAGRAPHS_SHA256), so that a proofreader's later change to a scan page fails loudly.
//
// Edition: Bibliothèque Charpentier, Paris, 1895, a printing of the augmented collection, the final arrangement of the
// letters as Daudet left it: the Avant-propos and the 24 letters from "Installation" to "Nostalgies de caserne",
// rather than the 19 pieces of the first edition of 1869.
//
// What is taken: the Avant-propos (the deed of sale of the mill), the letters with their dedications and subtitles
// ("À M. Pierre Gringoire, poète lyrique à Paris.", "Conte de Noël."), the songs set in them, from "Par devant maître
// Honorat Grapazi" to "Toujours Paris !". Left out: the title pages, the "FIN", the table of contents and
// Wikisource's header.
//
// Cleaning: as for Chéri (the reader of cheri.mjs): French spacing set on every paragraph, italics gone, words in small
// capitals (the parts of the Ballades and of En Camargue, the subtitles, which a block's style sets in them) read in
// capitals. Before the pages are read (prepared), the blocks the wiki marks as no part of the text are taken out
// (withoutFurniture in adolphe.mjs), the numerals that head the parts of Les Trois Messes basses are made headings, and
// the douanier's song, which the wiki indents as a list, is read as verse. The transcription marks the print's misprints
// it corrects ({{corr}}): those that were French in no period are taken (MISPRINTS: "en en", "aperçu" for "aperçut",
// "quand j'était petit"); the print's "siroco", a spelling of its day, and the dash that closes a speech inside its
// paragraph are kept (PRINTED). The module throws on a correction it has not decided.
//
// Measured against the scan: pages read whole (47 and 160 of the scan) match the transcription word for word and mark
// for mark. The transcription was collated token by token with the scan's own text layer, and the places where the
// text layer reads another real word or another mark were read on the page image: nearly all were the text layer's
// misreadings; two departures were found, put right in ERRATA: "les poulets" for the print's "les poules", and a line
// of Le Curé de Cucugnan that the transcription parts in two at its second exclamation mark. What remains is well within
// the bar.
//
// Quotations: the print opens each paragraph of a long quotation with « and often closes none at its end, where the
// narration resumes (the baker's tale, Bartoli's, the curé's sermon, Bixiou's talk, the frère Gaucher's): each « that
// carries a quotation on becomes the guillemet de suite, and each quotation left open is closed at the end of its last
// paragraph (QUOTATIONS), as today's typography sets them.
//
// Sections: one a letter, as the print heads them ("La Chèvre de M. Seguin"), and one a part where the print numbers
// them ("Les Trois Messes basses, II", "En Camargue, III. À l'espère ! (À l'affût !)"; the Ballades' opening lines
// are a section of their own, "Ballades en prose").
//
// Grouping: novelUnits from cheri.mjs, which groups each section as madame-bovary.mjs's groupSection does (groupCut,
// cutting a sentence longer than a card at its clauses, then reading every passage back against the text, character
// by character), with the abbreviations the text uses (M., Mme) given to the sentence rules.
import { NOVEL_ABBREVIATIONS, novelPages, novelSections, novelUnits } from "./cheri.mjs";
import { withoutFurniture } from "./adolphe.mjs";
import { PARAGRAPH } from "./la-bete-humaine.mjs";

const ID = "lettres-de-mon-moulin";
const TITLE = "Lettres de mon moulin";
export const ROOT = ["Lettres de mon moulin", 16326638];
const P = (name) => `Lettres de mon moulin/${name}`;
export const PAGES = [
  [P("Avant-propos"), 16326640, [["AVANT-PROPOS", "Avant-propos"]]],
  [P("Installation"), 16326641, [["INSTALLATION.", "Installation"]]],
  [P("La diligence de Beaucaire"), 16326642, [["LA DILIGENCE DE BEAUCAIRE.", "La Diligence de Beaucaire"]]],
  [P("Le secret de maître Cornille"), 16326643, [["LE SECRET DE MAÎTRE CORNILLE", "Le Secret de maître Cornille"]]],
  [P("La chèvre de monsieur Seguin"), 16326644, [["LA CHÈVRE DE M. SEGUIN", "La Chèvre de M. Seguin"]]],
  [P("Les étoiles"), 16326645, [["LES ÉTOILES.", "Les Étoiles"]]],
  [P("L’Arlésienne"), 4578198, [["L’ARLÉSIENNE", "L’Arlésienne"]]],
  [P("La mule du Pape"), 16330019, [["LA MULE DU PAPE.", "La Mule du pape"]]],
  [P("Le phare des Sanguinaires"), 16330846, [["LE PHARE DES SANGUINAIRES", "Le Phare des Sanguinaires"]]],
  [P("L’agonie de la Sémillante"), 16330969, [["L’AGONIE DE LA SÉMILLANTE", "L’Agonie de la Sémillante"]]],
  [P("Les douaniers"), 16331917, [["LES DOUANIERS", "Les Douaniers"]]],
  [P("Le curé de Cucugnan"), 16331975, [["LE CURÉ DE CUCUGNAN.", "Le Curé de Cucugnan"]]],
  [P("Les vieux"), 16332198, [["LES VIEUX.", "Les Vieux"]]],
  [P("Ballades en prose"), 3985595, [["BALLADES EN PROSE.", "Ballades en prose"], ["I LA MORT DU DAUPHIN", "Ballades en prose, I. La Mort du Dauphin"], ["II LE SOUS-PRÉFET AUX CHAMPS.", "Ballades en prose, II. Le Sous-préfet aux champs"]]],
  [P("Le portefeuille de Bixiou"), 16332317, [["LE PORTEFEUILLE DE BIXIOU.", "Le Portefeuille de Bixiou"]]],
  [P("La légende de l’homme à la cervelle d’or"), 3985611, [["LA LÉGENDE DE L’HOMME À LA CERVELLE D’OR.", "La Légende de l’homme à la cervelle d’or"]]],
  [P("Le poète Mistral"), 16332584, [["LE POÈTE MISTRAL.", "Le Poète Mistral"]]],
  [P("Les trois messes basses"), 16334070, [["LES TROIS MESSES BASSES.", null], ["I", "Les Trois Messes basses, I"], ["II", "Les Trois Messes basses, II"], ["III", "Les Trois Messes basses, III"]]],
  [P("Les oranges"), 16332724, [["LES ORANGES", "Les Oranges"]]],
  [P("Les deux auberges"), 16333777, [["LES DEUX AUBERGES.", "Les Deux Auberges"]]],
  [P("À Milianah"), 3985630, [["À MILIANAH.", "À Milianah"]]],
  [P("Les sauterelles"), 3985633, [["LES SAUTERELLES.", "Les Sauterelles"]]],
  [P("L’élixir du Père Gaucher"), 3985636, [["L’ÉLIXIR DU RÉVÉREND PÈRE GAUCHER.", "L’Élixir du révérend père Gaucher"]]],
  [P("En Camargue"), 4375529, [["EN CAMARGUE.", null], ["I LE DÉPART", "En Camargue, I. Le Départ"], ["II LA CABANE.", "En Camargue, II. La Cabane"], ["III À L’ESPÈRE ! (À L’AFFÛT !)", "En Camargue, III. À l’espère ! (À l’affût !)"], ["IV LE ROUGE ET LE BLANC.", "En Camargue, IV. Le Rouge et le blanc"], ["V LE VACCARÈS.", "En Camargue, V. Le Vaccarès"]]],
  [P("Nostalgies de caserne"), 16333722, [["NOSTALGIE DE CASERNES.", "Nostalgies de caserne"]]],
];
const PARAGRAPHS_SHA256 = "a63f6aa1f9d96e32c10ad7070bc75d1d6400c54a9acda3f557482ba00c99d40b";
export const MISPRINTS = [
  ["en en", "en", 1], // page 26: a doubled word
  ["", "—", 1], // page 30: the dash of a line of dialogue, dropped
  ["aperçu", "aperçut", 1], // page 53
  [",", "", 1], // page 59: "De temps, en temps"
  ["qu’elle", "quelle", 1], // page 88
  [". Le", ", le", 1], // page 222: "Pendant que …, le révérend achevait"
  ["", "vous", 1], // page 252: "Qu’est-ce que vous voulez"
  ["on", "ont", 1], // page 257
  ["était", "étais", 1], // page 293: "quand j’étais petit"
];
export const PRINTED = [
  ["siroco", " sirocco", 1], // page 271: the print's spelling, which its day wrote too
  ["siroco", "sirocco", 1], // page 282
  ["—", "", 1], // page 297: the dash that closes a speech inside its paragraph
];
export const ERRATA = [
  [P("Installation"), "les poulets parlent", "les poules parlent"], // page 20
  [P("Le curé de Cucugnan"), `Vous en venez !${PARAGRAPH}!… Eh bien ?`, "Vous en venez ! !… Eh bien ?"], // page 144: one line, which the transcription parts at its second mark
];

/** The rendered pages made ready to read: furniture out, a part's numeral set centred made a heading of its own. */
export const prepared = (rendered) =>
  rendered.map(
    (page) =>
      page && {
        ...page,
        html: withoutFurniture(page.html)
          .replace(/<div (?:style="text-align: ?center;(?:clear:both;)?"|class="center")>(?:<big>)?([IVX]+)(?:<\/big>)?<\/div>/g, "<h4>$1</h4>")
          // A subtitle the block's style sets in small capitals reads in capitals, as one set in a span of them does.
          .replace(/<div style="text-align:center;clear:both;font-variant:small-caps;">([^<]*)<\/div>/g, '<div style="text-align:center;clear:both;"><span class="sc">$1</span></div>')
          .replace(/<dl><dd><dl>([\s\S]*?)<\/dl><\/dd><\/dl>/g, (_, inner) => `<div class="poem"><p>${inner.replace(/<\/dd>\s*<dd>/g, "<br />").replace(/<\/?dd>/g, "").trim()}</p></div>`),
      },
  );

export const sectionsOf = (rendered) =>
  novelSections(prepared(rendered), {
    id: ID,
    pages: PAGES,
    drop: [[24, "FIN"]],
    errata: ERRATA,
    misprints: MISPRINTS,
    printed: PRINTED,
    smallCaps: 12,
    sha256: PARAGRAPHS_SHA256,
  });
/** The print's quotations, read in today's way (carriedSections in madame-bovary.mjs): the « that carry one on, and the
 * paragraphs before which one the print leaves open is closed (the opening words of the paragraph after). */
export const QUOTATIONS = {
  reopened: 73,
  closeBefore: [
    "Il y eut une nouvelle explosion de rires.",
    "Pauvre vieux Bartoli\u202F!",
    "Ému, blême de peur",
    "Là-dessus il se fourra le nez",
    "Je lui versai son eau-de-vie.",
    "Il n’eut pas le temps de finir.",
  ],
};
export default {
  id: ID,
  title: TITLE,
  englishTitle: "Letters from My Windmill",
  language: "fr",
  author: "Alphonse Daudet",
  category: "series-canons",
  yearLabel: "1869",
  description: "Depuis un moulin de Provence, les lettres de Daudet à ses amis de Paris : la chèvre de M. Seguin qui se bat contre le loup, le secret de maître Cornille, la mule du pape, le curé de Cucugnan et l'élixir du père Gaucher.",
  books: [
    {
      title: TITLE,
      load: (helpers) => novelPages(helpers, { id: ID, root: ROOT, pages: PAGES }),
      units: (rendered, helpers) => {
        const units = novelUnits(sectionsOf(rendered), helpers, { id: ID, abbreviations: NOVEL_ABBREVIATIONS, quotations: QUOTATIONS });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

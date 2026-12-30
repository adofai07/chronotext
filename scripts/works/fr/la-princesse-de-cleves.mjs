// La Princesse de Clèves, Madame de La Fayette (Paris, Barbin, 1678, published without her name).
//
// Source: fr.wikisource, "La Princesse de Clèves, édition Lepetit, 1820", its four parts (PARTS: each page's revision,
// rendered with wsRendered from scripts/lib/sources/wikisource.mjs and cached as .cache/web/fr/ws/parse-<revid>.json,
// and the SHA-256 of its paragraphs, `pinned`), transcluded from the scan Livre:La Fayette, Tencin, Fontaines - Œuvres
// complètes, Lepetit, 1820, tome 2.djvu, pp. 13–222, every page of text in which is validated (checkQuality throws for
// any page below "proofread"; the three left blank under the part titles have no text). The printing is the Œuvres complètes de Mmes de La Fayette, de Tencin et de Fontaines
// (Paris, Lepetit, 1820), tome II, in the spelling of its day ("était", "guères", "par-tout").
//
// Edition: the research chose the second edition of Barbin (1689) in Project Gutenberg's #18797, for its old spelling,
// but only that ebook's publisher's note keeps the print's spelling: its text is set in today's ("était", "Henri
// second", "c'étaient tous les jours"), which no printing of 1689 has, and it names no edition it was taken from, so it
// is not used. fr.wikisource's transcription of the 1678 first edition has only its first tome proofread (the other
// three are mostly unproofread). The Lepetit text is the only complete one transcribed from an old printing and
// validated page by page; La Fayette never revised the novel, and the 1820 editors print its text whole, in their own
// spelling and punctuation.
//
// What is taken: the four parts, from "La magnificence et la galanterie n'ont jamais paru en France" to "laissa des
// exemples de vertu inimitables." Left out: the heading over each part ("LA PRINCESSE DE CLÈVES", "SECONDE PARTIE.") and
// the line that closes it ("fin de la première partie."), and the rest of the volume (its editors' notices, the other
// works). The pages of the novel carry no notes.
//
// Cleaning, typography only: the transcription's apostrophe (’) is kept; French spacing is set on every paragraph as
// it is read (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :),
// in place of the no-break spaces fr.wikisource sets. The novel quotes its speeches without marks ("Je vous attendis
// tout hier, lui dit madame de Clèves"); its few « » (Mme de Thémines's letter in the second part) are kept.
//
// Sections: the four parts, by the words the print heads them with ("Première partie", "Seconde partie", "Troisième
// partie", "Quatrième partie"; the first part has no heading of its own under the title).
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per part, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour.
// Nothing of the novel is left out: the module throws if anything would be, and each passage is read back against the
// text, character by character, which proves that nothing is lost, repeated or changed. The only characters a passage
// may add are the guillemets grouping sets where it cuts a quotation, with their narrow no-break space, recorded as its
// `opens` and `closes`.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { carriedSections, groupSection } from "./madame-bovary.mjs";

const ID = "la-princesse-de-cleves";
const TITLE = "La Princesse de Clèves";
const BASE = "La Princesse de Clèves, édition Lepetit, 1820";

/**
 * The four parts, each a page of fr.wikisource transcluded from the scan's pages: [revid, the page's title under
 * BASE, the section label, the SHA-256 of its rendered paragraphs (pinned), the heading lines over it, its closing line].
 */
export const PARTS = [
  [9098471, "Première partie", "Première partie", "e50706bd79a94b5e07aecf0959700d1d2a7244a0678612467dae422554bd2972", ["LA PRINCESSE", "DE CLÈVES."], "fin de la première partie."],
  [9100722, "Seconde partie", "Seconde partie", "3fd60ca48da7c232d82e8d9a01ddb4060e262074ed7c5d4b2f87cb15f656d2f0", ["LA PRINCESSE", "DE CLÈVES.", "SECONDE PARTIE."], "fin de la seconde partie."],
  [9100723, "Troisième partie", "Troisième partie", "fe4e3d6c96c8ea4664c06ae33b5346b6af757003359212d46ca3ec198035c527", ["LA PRINCESSE", "DE CLÈVES.", "TROISIÈME PARTIE."], "fin de la troisième partie."],
  [9100724, "Quatrième partie", "Quatrième partie", "61467e91ef04d33ecea651f0f336dd2750782d7ea3842f83131ecebeebe3f3fb", ["LA PRINCESSE", "DE CLÈVES.", "QUATRIÈME PARTIE."], "fin de la quatrième et dernière partie"],
];

const ws = wikisource("fr");

/** Each part's rendered HTML, after checking that every scan page it takes is proofread. */
async function loadParts(helpers) {
  const htmls = [];
  for (const [revid, title] of PARTS) {
    const { html } = await ws.wsRendered(helpers, revid, { title: `${BASE}/${title}` });
    await ws.checkQuality(helpers, ws.scanPages(html), { what: `${ID}: ${title}` });
    htmls.push(html);
  }
  return htmls;
}

/** The parts as sections { label, paragraphs }, each paragraph as groupSection takes it, French spacing set. */
export function sectionsOf(htmls) {
  return PARTS.map(([revid, title, label, sha256, heading, closing], i) => {
    const { paragraphs, missingPages } = ws.renderedText(htmls[i]);
    if (missingPages.length) throw new Error(`${ID}: ${title} has scan pages nobody typed: ${missingPages.join(", ")}`);
    if (paragraphs.some((p) => typeof p !== "string")) throw new Error(`${ID}: ${title} has a scene break`);
    pinned(paragraphs, sha256, `${ID}: Wikisource revid ${revid} (${title})`);
    const head = paragraphs.slice(0, heading.length);
    if (head.join("\n") !== heading.join("\n") || paragraphs.at(-1) !== closing) throw new Error(`${ID}: ${title} does not open and close as it did: ${JSON.stringify(head)} … ${paragraphs.at(-1)}`);
    const body = paragraphs.slice(heading.length, -1).map((text) => ({ text: frenchSpacing(text), kind: "prose", before: " " }));
    return { label, book: null, paragraphs: body };
  });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Princess of Clèves",
  language: "fr",
  author: "Madame de La Fayette",
  category: "novels",
  yearLabel: "1678",
  description: "À la cour d'Henri II, Mlle de Chartres épouse le prince de Clèves sans l'aimer, s'éprend du duc de Nemours, avoue cette passion à son mari et, veuve, renonce à celui qu'elle aime.",
  books: [
    {
      title: TITLE,
      load: loadParts,
      units: (htmls, helpers) => {
        const sections = carriedSections(sectionsOf(htmls), { id: ID, reopened: 0 });
        const units = sections.flatMap(({ label, paragraphs }) => groupSection(paragraphs, helpers, { id: ID, section: label }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

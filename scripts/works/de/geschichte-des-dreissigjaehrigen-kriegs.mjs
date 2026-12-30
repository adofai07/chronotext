// Geschichte des dreyßigjährigen Kriegs, Friedrich Schiller (1759–1805): the history in the text in which it first
// appeared, in Göschen's "Historischer Calender für Damen" for the years 1791, 1792 and 1793 (out each autumn before,
// 1790 to 1792, the years the yearLabel gives), its five books and the continuation of the third, here in the printing
// "Frankfurt und Leipzig, 1792", which reprints the Calender's text, each Calender's part under the title again, and
// whose imprint suggests an unauthorised reprint. The Calender text is the one that made the work famous; Schiller
// revised it for Göschen's edition of 1802, the final text, of which no transcription exists, and whose only printing
// is in Fraktur.
//
// Source: German Wikisource's transcription of that printing, "Geschichte des dreyßigjährigen Kriegs" (its five books
// are subpages: PAGES, each pinned by revision), transcluded from the 485 pages of its scan (Google Books -moIAAAAQAAJ,
// on Commons), every one proofread twice ("fertig", quality 4), read from the Wikimedia dump of 1 December 2026
// (scripts/lib/sources/wsdump.mjs), which never changes; the revisions of the scan pages each book transcludes are
// pinned besides (PAGES' `pages`, the digest of their titles and revisions). The DTA's import of the same text
// (schiller_krieg_1792) is in none of its bulk downloads. Wikisource follows the print, its inconsistent spelling kept
// ("Grosses", "Schuz", "jezt", "gieng", "privatvortheil"); its editors set right the print's plain misprints and give
// the print's reading in a comment ("Gemeimniß", "Samktion", "spanischer Schrecken" for "panischer", "Macht" for
// "Nacht"), and those corrections are taken, as the DTA's <corr> over its <sic> are.
//
// Cleaning (cleanDeWikitext in wsdump.mjs, then schillerText): wiki markup goes (letter-spacing, which Wikisource sets
// as italics, keeps its words); the dash Wikisource writes for the print's (–) is the dash the German works set (—),
// the one between figures excepted; the print's apostrophe is the curved one. Erratum (ERRATA): a dash Wikisource sets
// against the quotation mark after it.
//
// Left out: the title over each part ("Geschichte des dreyßigjährigen Kriegs."), the heading of each book (the label),
// the line that ends the first part ("Ende des ersten Theils.") and the rules around the titles; and Schiller's two
// footnotes, as the notes of every work are.
//
// Sections: the five books, "Erstes Buch" to "Fünftes Buch", and the continuation of the third, which opens the
// Calender of 1793 under a heading of its own ("Fortsetzung des dritten Buchs"). The print sets no rule inside a book.
//
// Passages: each section grouped by chapterUnits (gedanken-und-erinnerungen.mjs), which groups with sectionUnits
// (die-elixiere-des-teufels.mjs: groupBlocks, which cuts a sentence longer than a card at its clauses, after a comma
// where no ; or : will do, joins a fragment too short for a passage to a neighbour, and reads every passage back
// against the text, so that nothing is left out).

import { pinned } from "../../lib/sources/pin.mjs";
import { cleanDeWikitext, expandWork, isBreak } from "../../lib/sources/wsdump.mjs";
import { errataFor, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { typography } from "./bunte-steine.mjs";
import { chapterUnits } from "./gedanken-und-erinnerungen.mjs";

const ID = "geschichte-des-dreissigjaehrigen-kriegs";
const TITLE = "Geschichte des dreyßigjährigen Kriegs";

/**
 * The five books: each subpage's title, the revision pinned (the dump's), the digest of the scan pages it transcludes
 * at their revisions (textSha256 of [[title, revid], …]), and its sections' labels, with the heading that parts the
 * third ("Fortsetzung des dritten Buchs.").
 */
export const PAGES = [
  { book: "Erstes Buch", revid: 1236894, pages: "c5df7bbbcdc94981c8344ddd77d65f72accb263bd93cfb4f47a779497cb7b124" },
  { book: "Zweytes Buch", revid: 1300624, pages: "3ede6c7e2a87313c89b2cfbfb21ad1dbddac56698a23e6ddd5323de46986ff95" },
  { book: "Drittes Buch", revid: 1351161, pages: "113a781f440e5810d79afe4772ce8dc980bddaf87b4be31f6189efa172e3f987" },
  { book: "Viertes Buch", revid: 1351162, pages: "1bda34f3e153dfc564484789966b8981f239d26908c36dce00650e4b4aef422f" },
  { book: "Fünftes Buch", revid: 1334945, pages: "a0677e9ef730d36c243665b8e70629b995380a11563d3731c9a179449c1bd1e5" },
];

/** The heading that opens the continuation of the third book, and its label. */
export const CONTINUATION = { heading: "Fortsetzung des dritten Buchs.", label: "Fortsetzung des dritten Buchs" };

/** Errata, [as read, as printed or meant]: a dash Wikisource sets against the quotation mark after it ("–„Der"). */
export const ERRATA = [["werden.“ —„Der Vorschlag", "werden.“ — „Der Vorschlag"]];

/** The furniture each subpage's wikitext carries around the text, taken out before it is cleaned (see the header). */
export const FURNITURE = [
  /\{\{Navigation\|[^{}]*\}\}/g,
  /<div \{\{PageDefEinzV1\|5\|5\|0\}\}>|<\/div>/g,
  /\{\{Headline\|\d+\|[\d.]+\|(?:Geschichte|des|dreyßigjährigen Kriegs\.|(?:Erstes|Zweytes|Drittes|Viertes|Fünftes) Buch\.)\}\}/g,
  /\{\{Center\|'''Ende des ersten Theils\.'''\}\}/g,
  /\{\{Linie\}\}/g,
  /\{\{References\}\}/g,
];

/**
 * The five subpages expanded (expandWork), each at its pinned revision, every scan page proofread (quality 3 or
 * more; all are 4), the scan pages' revisions pinned.
 */
export async function loadBooks() {
  return Promise.all(
    PAGES.map(async (page) => {
      const title = `${TITLE}/${page.book}`;
      const work = await expandWork(title, { revid: page.revid, minQuality: 3 });
      pinned(work.revisions, page.pages, `${ID}: the pages of ${page.book}`);
      return work.wikitext;
    }),
  );
}

/**
 * The work's sections [{ label, paragraphs }] from the five books' wikitext: the furniture out (FURNITURE), the third
 * parted at the continuation's heading, cleaned (cleanDeWikitext), each paragraph on one line, its dashes and apostrophe
 * as the German works set them, its errata made.
 */
export function schillerText(wikitexts) {
  const made = errataFor(ERRATA, ID);
  const counts = {};
  const dashes = { made: 0 };
  const read = (paragraph) =>
    typography(
      made.apply(paragraph.replace(/\s+/g, " ").trim().replace(/(?<!\d)–(?!\d)/g, () => (dashes.made++, "—"))),
      counts,
    );
  const out = [];
  PAGES.forEach((page, b) => {
    let wikitext = wikitexts[b];
    for (const furniture of FURNITURE) wikitext = wikitext.replace(furniture, "");
    const parts = wikitext.split(`{{Headline|120|0.1|${CONTINUATION.heading}}}`);
    if (parts.length !== (page.book === "Drittes Buch" ? 2 : 1)) throw new Error(`${ID}: ${page.book} has ${parts.length - 1} continuation headings`);
    parts.forEach((part, p) => {
      const cleaned = cleanDeWikitext(part);
      if (/\{\{|\}\}|\[\[|<\/?\w|''/.test(cleaned)) throw new Error(`${ID}: markup left in ${page.book}: "${/\{\{|\}\}|\[\[|<\/?\w|''/.exec(cleaned)}"`);
      const paragraphs = cleaned.split(/\n{2,}/).map((paragraph) => paragraph.trim()).filter((paragraph) => paragraph && !isBreak(paragraph)).map(read);
      out.push({ label: p ? CONTINUATION.label : page.book, paragraphs });
    });
  });
  made.check();
  const expected = { dashes: 192 };
  if (dashes.made !== expected.dashes) throw new Error(`${ID}: ${dashes.made} dashes set as —, not ${expected.dashes}`);
  if (Object.keys(counts).length) throw new Error(`${ID}: typography made ${JSON.stringify(counts)}`);
  return out;
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "History of the Thirty Years' War",
  language: "de",
  author: "Friedrich Schiller",
  category: "history-documents",
  yearLabel: "1790–1792",
  description:
    "Schiller erzählt den Krieg vom Prager Fenstersturz und der Schlacht am Weißen Berg über Gustav Adolfs Siegeszug bis zu seinem Tod bei Lützen, von Wallensteins Aufstieg und Ermordung in Eger bis zum Westfälischen Frieden, in den fünf Büchern seines Damenkalenders.",
  books: [
    {
      title: TITLE,
      load: loadBooks,
      units: (wikitexts, helpers) => {
        const units = schillerText(wikitexts).flatMap(({ label, paragraphs }) =>
          chapterUnits(scenesOf(paragraphs, (text) => ({ text }), `${ID}: ${label}`), helpers, { section: label, what: ID }),
        );
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

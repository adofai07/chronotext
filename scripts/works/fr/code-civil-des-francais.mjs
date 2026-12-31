// Code civil des Français: the civil code of 1804, the thirty-six laws decreed from 14 ventôse an XI to 24 ventôse
// an XII (5 March 1803 to 15 March 1804) and joined into one code, with one numbering of its 2,281 articles, by the
// loi du 30 ventôse an XII (21 March 1804): its titre préliminaire on laws, and its three livres, of persons, of
// property and of the ways property is acquired, from the enjoyment of civil rights to marriage, divorce,
// paternal power, ownership, successions, contracts, matrimonial property, sale, lease, mortgages and prescription.
//
// Source: French Wikisource, "Code civil des Français 1804" (ROOT, pinned at revision 10303160), whose table lists
// the titre préliminaire, the titres of the three livres and the loi du 30 ventôse an XII, one page each (PAGES), each
// pinned to its revision and read as MediaWiki renders it (wsRenderedPages in scripts/lib/sources/wikisource.mjs,
// cached as .cache/web/fr/ws/parse-<revid>.json); the module checks that the table lists those pages, in that order.
// The pages transclude the scan "Code civil des Français, 1804.djvu" (Commons; BnF bpt6k1061517), whose 562 pages
// taken are all validated, proofread twice (checkQuality throws for any page below proofread); the headings and
// paragraphs read are pinned by their digest (READ_SHA256), so that a proofreader's later change fails loudly.
//
// Edition: "Code civil des Français. Édition originale et seule officielle", Paris, Imprimerie de la République, an
// XII (1804): the code as enacted, before the 1807 edition renamed it Code Napoléon and changed its words (the
// Premier Consul, the République) to the Empire's. The print's spelling stays ("parens", "enfans", "testamens",
// "réglemens", "priviléges"), as does its bracket in art. 1 ("[environ vingt lieues anciennes]").
//
// Measured against the scan: eighteen pages read word by word and mark by mark (about 3,500 words) held six departures
// (1.7 in 1,000), all on three pages, which are put right (ERRATA): "règlement" three times in art. 1854 for the
// print's "réglement"; a comma the transcription drops in art. 1065 ("Ce délai pourra être prolongé, s'il y a lieu.");
// in the loi du 30 ventôse an XII's list of the laws, a comma it adds ("Loi du 20 pluviôse an XII") and a word it
// drops ("Loi du 15 ventôse an XII"). A collation with the scan's own OCR (the text layer of the djvu on Commons) found
// four more where the transcription reads ungrammatically, each checked on the page image and put right: "régime dota"
// (art. 1529), "au préjudicie" (art. 2098), "navigables ou flottable" (art. 650) for the print's "dotal", "préjudice"
// and "flottables", and in the loi du 30 ventôse an XII "des onze lois-ordonnances" for the print's "des onze lois
// suivantes". The transcription also runs art. 1258 into art. 1257, leaving out the number the print sets above it
// (p. 306), which is put back (MISSING_NUMBERS). The collation's other differences, where the transcription reads
// well, were taken for the OCR's misreadings.
//
// Cleaning: the transcription marks four of the print's misprints it corrects (a span of class "coquille", the
// correction as its text, the print's reading as its title): "domicile.," (art. 78), ", ." (art. 219), "personne les"
// (art. 1510) and a stray comma after "créances privilégiées" (art. 2112); each correction is taken (MISPRINTS). Its
// "Graphie originale" marks ("priviléges") keep the print's spelling. The figures of a list ("1.º", the print's raised
// o after the figure's stop) and of a number ("n.º 151") keep their raised o as º; "I.er", "I.re" keep their letters
// inline. French spacing is set on every line (frenchSpacing).
//
// What is taken: the titre préliminaire, the three livres with their titres, chapitres, sections and paragraphes, every
// article, and the loi du 30 ventôse an XII the print sets after the code (pp. 561–564), which joins the thirty-six
// laws into it. Left out: the print's forty marginal notes, the day each law was decreed and promulgated ("Décrété le
// 14 Ventôse an XI. Promulgué le 24 du même mois.", and the same for arts. 152 to 157 and art. 530, inserted later),
// which are notes in the margin, not the code's text; its title page,
// running heads and table (pp. 565–581); and Wikisource's header and table of contents.
//
// Books and sections: one book for the titre préliminaire, one per livre ("Livre premier. Des personnes"), and one for
// the loi du 30 ventôse an XII; one section per titre ("Titre V. Du mariage"), the general provisions that open the
// third livre ("Dispositions générales") a section of their own. The headings below the titre (chapitres, sections,
// paragraphes) are lines of the text, the number and the name each on a line of its own, as the print sets them, set
// once before the first article under them; each article is labelled as the code is cited ("Article 1er", "Article
// 1382"), the print setting its number alone above it.
//
// Passages: groupStatute through codeUnits (code-penal.mjs), which cuts between articles where it can, then before an
// alinéa, then between the items of a list (ITEM: "1.º", "2.º"); a sentence longer than a card at its clauses (; and
// :) and else at a comma; a passage that would repeat another word for word is cut again with a neighbour
// (uniqueUnits). A passage ends on a sentence, a clause or an item of a list (PASSAGE_END).

import { sentenceEndFor } from "../../lib/corpus-rules.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { normalizeTitle, pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { ABBREVIATION_END, codeUnits } from "./code-penal.mjs";

export { ABBREVIATION_END };

const ID = "code-civil-des-francais";
const { checkQuality, pageLinks, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

/** The work's root page and its revision. */
export const ROOT = ["Code civil des Français 1804", 10303160];
/** Its pages, in the order of its table: [subpage, revid]. */
export const PAGES = [
  ["Titre Préliminaire", 6056463],
  ["Livre I, Titre I", 6108066],
  ["Livre I, Titre II", 6057237],
  ["Livre I, Titre III", 6057259],
  ["Livre I, Titre IV", 6063974],
  ["Livre I, Titre V", 6064345],
  ["Livre I, Titre VI", 6123087],
  ["Livre I, Titre VII", 6096282],
  ["Livre I, Titre VIII", 6101934],
  ["Livre I, Titre IX", 6101969],
  ["Livre I, Titre X", 6101990],
  ["Livre I, Titre XI", 6102015],
  ["Livre II, Titre I", 6112625],
  ["Livre II, Titre II", 6110951],
  ["Livre II, Titre III", 6111009],
  ["Livre II, Titre IV", 15436518],
  ["Livre III, Titre 0", 6115572],
  ["Livre III, Titre I", 15171077],
  ["Livre III, Titre II", 15171076],
  ["Livre III, Titre III", 6132768],
  ["Livre III, Titre IV", 6132773],
  ["Livre III, Titre V", 6143632],
  ["Livre III, Titre VI", 6147374],
  ["Livre III, Titre VII", 6143916],
  ["Livre III, Titre VIII", 6145425],
  ["Livre III, Titre IX", 6147478],
  ["Livre III, Titre X", 6147527],
  ["Livre III, Titre XI", 6147556],
  ["Livre III, Titre XII", 6147635],
  ["Livre III, Titre XIII", 6149892],
  ["Livre III, Titre XIV", 6149905],
  ["Livre III, Titre XV", 6149942],
  ["Livre III, Titre XVI", 6149954],
  ["Livre III, Titre XVII", 6149964],
  ["Livre III, Titre XVIII", 15171078],
  ["Livre III, Titre XIX", 6122858],
  ["Livre III, Titre XX", 6136421],
  ["Loi", 6105179],
];

/** The digest of what the module reads: each page's headings and paragraphs, after its corrections and errata. */
export const READ_SHA256 = "2cc2cef9dae82bce48649ba7b922e68667d8d2f8a0b103584acbc689143c55e2";

/** The print's misprints the transcription corrects, each [print, correction]: every correction is taken (see the header). */
export const MISPRINTS = [
  ["domicile.,", "domicile,"],
  [",.", ", "],
  ["personne les", "personnelles"],
  [",", ""],
];

/**
 * The transcription's departures from the scan, put right (see the header): [from, to, count] on the paragraphs as read
 * (count 1 where not given), each of which must match as often as it says.
 */
export const ERRATA = [
  // Art. 1854 (scan p. 451): the print's "réglement".
  ["pour le règlement des parts, ce règlement ne peut", "pour le réglement des parts, ce réglement ne peut"],
  ["connaissance du règlement, ou si ce réglement", "connaissance du réglement, ou si ce réglement"],
  // Art. 1065 (p. 260).
  ["Ce délai pourra être prolongé s’il y a lieu.", "Ce délai pourra être prolongé, s’il y a lieu."],
  // Art. 1529 (p. 380), art. 2098 (p. 507), art. 650 (p. 161).
  ["sans se soumettre au régime dota,", "sans se soumettre au régime dotal,"],
  ["de privilége au préjudicie des droits", "de privilége au préjudice des droits"],
  ["des rivières navigables ou flottable,", "des rivières navigables ou flottables,"],
  // The loi du 30 ventôse an XII (pp. 562–563).
  ["Loi du 20 pluviôse, an XII.", "Loi du 20 pluviôse an XII."],
  ["Loi 15 ventôse an XII.", "Loi du 15 ventôse an XII."],
  ["des onze lois-ordonnances,", "des onze lois suivantes,"],
];

/**
 * A marginal note as the transcription sets it, a block floated into the margin beside the paragraph it opens: the day
 * a law (or articles inserted later: arts. 152 to 157, art. 530) was decreed and promulgated.
 */
const MARGINAL = /<span style="display: block; float: (?:left|right);[^"]*width: 107pt;[^"]*"><span style="[^"]*"><span style="font-size:70%">([\s\S]*?)<\/span><\/span><\/span>/g;
/** What a marginal note says: "Décrété le 14 Ventôse an XI. Promulgué le 24 du même mois." and the like. */
const MARGINAL_TEXT = /^(?:Décrété|Article décrété|Articles [\d, et]+, décrétés) le [^<]+<br \/>\s*Promulgués? le [\s\S]+$/;
/**
 * An article's number as the print sets it alone above its text: "Article I.er", "Art. I.er", "2."; the transcription
 * leaves the stop out of three ("633", "976", "977").
 */
const NUMBER = /^(?:(?:Article|Art\.) I\.er|(\d+)\.?)$/;
/**
 * An article's number the transcription leaves out, running the article into the one before it, as the scan prints it
 * (p. 306): [number, the line its text opens with], each inserted before that line, which must be met once.
 */
export const MISSING_NUMBERS = [["1258", "Pour que les offres réelles soient valables, il faut,"]];
/**
 * Where a heading breaks its number from its name, while a page is read: a broken bar, which the code's text never
 * holds (renderedText keeps it, where it drops private-use characters).
 */
const BREAK = "\u00A6";

/**
 * A rendered page's HTML, ready to read: the marginal notes taken out (MARGINAL, each told by its words or thrown on, and
 * listed in `notes`), each correction the transcription marks taken (MISPRINTS; throws on one the module does not know),
 * the raised o of "1.º" and "n.º" set as º, and the line break between a heading's number and its name marked (BREAK).
 */
function prepared(html, where, met, notes) {
  let out = html.replace(MARGINAL, (_, text) => {
    if (!MARGINAL_TEXT.test(text)) throw new Error(`${where}: a marginal note the module does not know: "${text.slice(0, 80)}"`);
    notes.push(text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
    return "";
  });
  out = out.replace(/<span class="coquille" title="([^"]*)">([^<]*)<\/span>/g, (_, print, read) => {
    const [p, r] = [decodeEntities(print), decodeEntities(read)];
    const known = MISPRINTS.find(([mp, mr]) => mp === p && mr === r);
    if (!known) throw new Error(`${where}: a correction of "${p}" to "${r}" the module has not decided`);
    met.set(known, (met.get(known) ?? 0) + 1);
    return r;
  });
  // "1.º", "n.º"; and "3º." where the print sets the stop after the raised o (art. 1258).
  out = out.replace(/(\d|\bn)\.\s?<sup[^>]*>o<\/sup>/g, "$1.º").replace(/(\d)<sup[^>]*>o<\/sup>/g, "$1º");
  out = out.replace(/<(h[2-6])\b([^>]*)>([\s\S]*?)<\/\1>/g, (_, tag, attrs, inner) => `<${tag}${attrs}>${inner.replace(/<br\s*\/?>/g, ` ${BREAK} `)}</${tag}>`);
  return out;
}

/** A heading's number and name as lines: "Chapitre II." and "De la privation des droits civils.", the name capitalised. */
function headingLines(title, where) {
  // A heading may break its lines twice ("Titre préliminaire.<br /><br />De la publication…").
  const parts = title.split(BREAK).map((part) => part.trim()).filter(Boolean);
  const capital = (text) => `${text[0].toUpperCase()}${text.slice(1)}`;
  // A name alone: the "Dispositions générales" that open the third livre.
  if (parts.length === 1 && !/^(?:Livre|Titre|Chapitre|Section|§)/.test(parts[0])) return [capital(parts[0])];
  if (parts.length !== 2) throw new Error(`${where}: a heading that is not a number and a name: "${title}"`);
  // The transcription sets some numbers in small capitals, which read in lower case ("chapitre IV.").
  return [capital(parts[0]), capital(parts[1])];
}

/** A heading as a label or a book's title: "Titre I.er" and "de la jouissance…" → "Titre Ier. De la jouissance…". */
export function headingTitle(lines) {
  if (lines.length === 1) return lines[0].replace(/\.$/, "");
  const [number, name] = lines;
  return `${number.replace(/\.$/, "").replace(/ I\.(er|re)$/, " I$1")}. ${name.replace(/\.$/, "")}`;
}

/**
 * The code read from its pages (see the header): { pages: [{ subpage, items }], read }, `items` in order, each {
 * kind: "heading", level, lines } (level 2 a livre, 3 a titre, 4 a chapitre, 5 a section, 6 a paragraphe), { kind:
 * "article", label }, or { kind: "line", text }; `read` the headings and paragraphs as read, for the pin; `notes` the
 * marginal notes left out.
 */
export function readCode(pages) {
  const met = new Map();
  const inserted = new Map();
  const read = [];
  const notes = [];
  const out = pages.map((page, k) => {
    const subpage = PAGES[k][0];
    const where = `${ID} ${subpage}`;
    const { headings, paragraphs, missingPages } = renderedText(prepared(page.html, where, met, notes));
    if (missingPages.length) throw new Error(`${where}: missing scan pages ${missingPages.join(", ")}`);
    const items = [];
    let h = 0;
    const flushHeadings = (index) => {
      while (h < headings.length && headings[h].index <= index) {
        const { level, title } = headings[h++];
        if (level < 2 || level > 6) throw new Error(`${where}: a heading of level ${level}`);
        items.push({ kind: "heading", level, lines: headingLines(decodeEntities(title), where) });
        read.push(`h${level} ${title}`);
      }
    };
    paragraphs.forEach((paragraph, index) => {
      flushHeadings(index);
      read.push(paragraph);
      const number = NUMBER.exec(paragraph);
      if (number) items.push({ kind: "article", label: number[1] ? `Article ${number[1]}` : "Article 1er" });
      else {
        for (const line of paragraph.split("\n")) {
          if (!line.trim()) continue;
          const missing = MISSING_NUMBERS.find(([, opening]) => line.trim() === opening);
          if (missing) {
            items.push({ kind: "article", label: `Article ${missing[0]}` });
            inserted.set(missing, (inserted.get(missing) ?? 0) + 1);
          }
          items.push({ kind: "line", text: line.trim() });
        }
      }
    });
    flushHeadings(Infinity);
    return { subpage, items };
  });
  for (const [entry, times] of MISPRINTS.map((entry) => [entry, met.get(entry) ?? 0])) {
    if (times !== 1) throw new Error(`${ID}: the correction ${JSON.stringify(entry)} is met ${times} times, not once`);
  }
  for (const [entry, times] of MISSING_NUMBERS.map((entry) => [entry, inserted.get(entry) ?? 0])) {
    if (times !== 1) throw new Error(`${ID}: the line before which article ${entry[0]} is set is met ${times} times, not once`);
  }
  return { pages: out, read, notes };
}

/** The errata applied to every line of the code, each matching as often as it says (see ERRATA). */
function corrected(pages) {
  const lines = pages.flatMap((page) => page.items.filter((item) => item.kind === "line"));
  for (const [from, to, count = 1] of ERRATA) {
    const hits = lines.reduce((n, line) => n + line.text.split(from).length - 1, 0);
    if (hits !== count) throw new Error(`${ID}: the erratum ${JSON.stringify(from)} matches ${hits} times, not ${count}`);
    for (const line of lines) line.text = line.text.split(from).join(to);
  }
  return pages;
}

/**
 * The code's sections for codeUnits: [{ book, label, blocks }] in order (see the header), every line set with French
 * spacing. Throws on text before an article's label, and on an article with no text.
 */
export function codeSections(pages) {
  const sections = [];
  let book = null;
  let section = null;
  let pending = [];
  let block = null;
  const finish = () => {
    if (block && !block.lines.length) throw new Error(`${ID}: ${block.headings.at(-1)} has no text`);
    block = null;
  };
  for (const { subpage, items } of corrected(pages)) {
    for (const item of items) {
      if (item.kind === "heading") {
        finish();
        // A titre is known by its words: the transcription sets Titre XVII's heading as a chapitre's (h4).
        const titre = item.level === 3 || (item.level === 4 && /^Titre /.test(item.lines[0]));
        if (item.level === 2) book = headingTitle(item.lines);
        if (titre) {
          const title = headingTitle(item.lines);
          if (subpage === "Titre Préliminaire") book = "Titre préliminaire";
          if (subpage === "Loi") book = "Loi sur la réunion des lois civiles en un seul corps";
          section = { book, label: title, blocks: [] };
          sections.push(section);
          pending = [];
        }
        if (item.level >= 4 && !titre) pending.push(...item.lines);
        continue;
      }
      if (item.kind === "article") {
        finish();
        if (!section) throw new Error(`${ID}: ${subpage}: an article before any titre`);
        block = { headings: [...pending, item.label].map(frenchSpacing), lines: [] };
        section.blocks.push(block);
        pending = [];
        continue;
      }
      if (!block) throw new Error(`${ID}: ${subpage}: text before an article: "${item.text.slice(0, 60)}"`);
      block.lines.push(frenchSpacing(item.text));
    }
  }
  finish();
  return sections;
}

/** What opens an item of the code's lists ("1.º Lorsque…"), and the first item of one. */
export const ITEM = /^\d+(?:\.º|º\.)\s/u;
export const FIRST_ITEM = /^1\.º\s/u;

/**
 * Where a passage may end: on a sentence or a clause, or on an item of a list, which the code may end without a stop.
 * For the corpus tests' OWN_ENDINGS and `node scripts/check-book.mjs code-civil-des-francais --lang=fr
 * --ends=<PASSAGE_END.source>`.
 */
export const PASSAGE_END = new RegExp(`(?:${sentenceEndFor("fr").source})$|(?:^|\\n)${ITEM.source.slice(1)}[^\\n]*$`, "u");

/**
 * The pages as rendered from their pinned revisions, after checking that the root's table lists them in order and
 * that every scan page they take is proofread or validated.
 */
export async function loadPages(helpers) {
  const [table, ...pages] = await wsRenderedPages(helpers, [[ROOT[1], ROOT[0]], ...PAGES.map(([page, revid]) => [revid, `${ROOT[0]}/${page}`])]);
  const listed = pageLinks(table.html)
    .map(({ title }) => title)
    .filter((title) => !/\/(?:Table|Texte entier)$/.test(title));
  const wanted = PAGES.map(([page]) => normalizeTitle(`${ROOT[0]}/${page}`));
  if (listed.join("|") !== wanted.join("|")) throw new Error(`${ID}: the table of "${ROOT[0]}" lists ${listed.join(", ")}`);
  await checkQuality(helpers, [...new Set(pages.flatMap((page) => scanPages(page.html)))], { what: ID, name: `${ID}-quality` });
  return pages;
}

/** The code read and checked against its pin. */
export function checkedCode(pages) {
  const code = readCode(pages);
  pinned(code.read, READ_SHA256, `${ID}: the pages as read`);
  return code;
}

export default {
  id: ID,
  title: "Code civil des Français",
  englishTitle: "Civil Code of the French (Napoleonic Code)",
  language: "fr",
  author: "France",
  category: "history-documents",
  yearLabel: "1804",
  description:
    "Du titre préliminaire sur les lois aux personnes, au mariage et au divorce, à la propriété, aux successions, aux contrats et aux hypothèques, le code civil de 1804 dans son édition originale et seule officielle.",
  joiner: "\n",
  books: [
    {
      title: "Titre préliminaire",
      load: (helpers) => loadPages(helpers),
      units: (pages, helpers) => codeUnits(codeSections(checkedCode(pages).pages), helpers, ID, { item: ITEM, firstItem: FIRST_ITEM }),
    },
  ],
};

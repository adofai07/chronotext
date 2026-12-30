// Candide, ou l'Optimisme, Voltaire (1759).
//
// Source: French Wikisource, "Candide, ou l’Optimisme/Garnier 1877" (ROOT, pinned at revision 14248244), whose table
// lists the thirty chapter pages (PAGES), each pinned to its revision and read as MediaWiki renders it (wsRenderedPages
// in scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module checks that the
// table lists those pages, in that order. The pages transclude the scan "Voltaire - Œuvres complètes Garnier
// tome21.djvu" (from archive.org's oeuvrescomplte21voltuoft, the University of Toronto's copy), whose pages are all
// validated (checkQuality throws for any page below proofread); the headings and paragraphs taken are pinned by their
// digest (SHA256), so that a proofreader's later change to a scan page fails loudly.
//
// Edition: Œuvres complètes de Voltaire, edited by Louis Moland, Garnier frères, Paris, 1877–1885, tome XXI, Romans
// (1879), pp. 137–218 (scan pages 163–244). Moland prints Voltaire's final text, the Kehl edition's, with the passages
// added to chapter XXII in 1761. The validated transcription is chosen over Project Gutenberg #4650, one volunteer's
// OCR of Beuchot's edition with its notes.
//
// What is taken: the thirty chapters, from "Il y avait en Vestphalie, dans le château de M. le baron" to "mais il faut
// cultiver notre jardin.". Left out: the title page (the title, "traduit de l’allemand de M. le docteur Ralph, avec les
// additions qu’on a trouvées dans la poche du docteur…"), the "FIN DE CANDIDE." that closes the print, and the notes,
// Moland's and Beuchot's at the foot of the pages, with Voltaire's own few among them, as every work leaves its notes
// out. The pages carry no preface by Voltaire.
//
// Cleaning: French spacing is set on every paragraph as it is read (frenchSpacing in scripts/lib/french-spacing.mjs),
// since the rendering gives its no-break spaces as spaces. Italics go, and the transcription's accents on capitals stay
// ("À ce discours" where the print sets "A", as French typography sets them now); the guillemets the print sets at the
// start of every line of a quotation, as its century did, are not kept, as the transcription keeps them not. The
// transcription marks the print's misprints it corrects ({{coquille}}, the correction shown and the print's reading
// kept as its title): a correction that mends a misprint is taken (MISPRINTS), and the module throws on one it has not
// decided. Two misprints of the print's own quotation marks are mended (MENDED): the recruiters' speech in chapter II
// that nothing closes, and a second guillemet that opens the old man's history of Eldorado in chapter XVIII.
//
// Errata: the transcription departs from its scan in many places: its words are another edition's laid over Moland's
// pages ("paient" and "évènements" for the print's "payent" and "événements", "n'osait" for "n'osa", "habitent la
// patrie" for "habitent dans la patrie", and commas, colons and semicolons the print sets otherwise). The text was
// therefore collated with two independent OCR readings of the printing, archive.org's reading of the scan itself (the
// Toronto copy, ABBYY) and its reading of another copy of the same volume (india.history.resource.78337, 1879,
// Tesseract), and every place where the transcription differs from the readings was settled: where both readings agree
// on a word against the transcription, their word is the print's; every other difference that could be a reading, and
// every difference of punctuation, was read on the page image. The print's readings are restored (ERRATA, 96 places,
// each with its scan page): about 3 departures in 1,000 words, above the 2 a transcription may keep, so the text as
// built is the collated one, which has none of the departures found. The print's own misprints the transcription mends
// without marking them ("Symrne", "pierrieries", "Porstmouth", "un furie") keep the transcription's correction.
// Thirteen passages, the first, the middle, the last and ten at random, were then read whole against the page images:
// one colon both readings had missed was found and is restored; the rest agree.
//
// Sections: the thirty chapters, labelled with the print's numerals and titles, in the case of its table of contents
// ("Chapitre I. Comment Candide fut élevé dans un beau château, et comment il fut chassé d’icelui"). The old woman's
// story, which chapter XI leaves open and chapter XII carries on, is closed where the chapter ends (`openEnds`).
//
// Grouping: groupSection from madame-bovary.mjs, chapter by chapter (no chapter has a scene break): groupCut
// (scripts/lib/sources/long-sentences.mjs) groups as groupProse does after cutting each sentence longer than a card at
// its clauses, after a comma where no ; or : will do, and a fragment too short for a passage of its own joins a
// neighbour. The sentence rules are given the abbreviations the text uses (MOLAND_ABBREVIATIONS: M., MM., Mme, Mlle,
// St, chap.), so that no passage ends on one. Nothing is left out: the module throws if anything would be. Each passage
// is then read back against the text, character by character, which proves that nothing is lost, repeated or changed,
// and gives it the text's own whitespace and no-break spaces. The only characters a passage may add are the guillemets
// grouping sets where it cuts a quotation, with their narrow no-break space, recorded as its `opens` and `closes`.
//
// The reader of these transcriptions (molandPages, molandSections, molandUnits, with the coquilles and errata they
// take) is exported for the other tales of the same volume read from the same wiki in the same way, zadig, micromegas
// and l-ingenu, and for manon-lescaut, a novel transcribed on the same wiki whose pages it reads alike.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { normalizeTitle, pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { carryQuotations, groupSection } from "./madame-bovary.mjs";

const ID = "candide";
const TITLE = "Candide, ou l'Optimisme";
const { checkQuality, pageLinks, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

// ── The tales of Moland's tome XXI on fr.wikisource (shared with zadig, micromegas and l-ingenu) ───────────────────

/** The abbreviations these texts use: M. (monsieur), MM., Mme, Mlle, St (saint), chap. */
export const MOLAND_ABBREVIATIONS = ["m", "mm", "mme", "mlle", "st", "chap"];

/** The scan the tales are transcluded from. */
export const TOME21 = "Voltaire - Œuvres complètes Garnier tome21.djvu";

/** Roman numerals, for the chapters' headings. */
export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI", "XXVII", "XXVIII", "XXIX", "XXX"];

/** U+2029 PARAGRAPH SEPARATOR, where the paragraphs of a page meet while its errata are applied. */
const PARAGRAPH = "\u2029";

/** Folds a heading for comparison: letters and figures only, lower case, without accents. */
const fold = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");

/**
 * The pages of a tale as rendered from their pinned revisions: the root (`root`, [title, revid]) and its chapter pages
 * (`pages`, [subpage, revid, …]), after checking that the root's table lists those pages in that order (`table`, the
 * subpages it lists, where it lists others the work leaves out, such as an editor's notice), and that every scan page
 * they take is proofread or validated (checkQuality, its answers cached under `${id}-quality`).
 */
export async function molandPages(helpers, { id, root, pages, table: listing = pages.map(([page]) => page) }) {
  const [table, ...rendered] = await wsRenderedPages(helpers, [[root[1], root[0]], ...pages.map(([page, revid]) => [revid, `${root[0]}/${page}`])]);
  const listed = pageLinks(table.html)
    .map(({ title }) => title)
    .filter((title) => title.startsWith(`${normalizeTitle(root[0])}/`));
  const wanted = listing.map((page) => normalizeTitle(`${root[0]}/${page}`));
  if (listed.join("|") !== wanted.join("|")) throw new Error(`${id}: the table of "${root[0]}" lists ${listed.join(", ")}`);
  await checkQuality(helpers, [...new Set(rendered.flatMap((page) => scanPages(page.html)))], { what: id, name: `${id}-quality` });
  return rendered;
}

/** The ranges of a page's HTML that are note lists (their text is not the work's, and nor are their coquilles). */
function noteRanges(html) {
  const ranges = [];
  for (const m of html.matchAll(/<ol class="references">/g)) ranges.push([m.index, html.indexOf("</ol>", m.index)]);
  return ranges;
}

/**
 * A page's HTML ready to read: each correction the transcription marks in the text (a span of class "coquille", the
 * correction as its text and the print's reading as its title) set as the module decides it, the correction where it
 * mends a misprint (`misprints`) and the print's reading where the correction changes what the print wrote rightly
 * (`printed`), each [print, correction, times] and counted in `met`. Throws on a correction neither list names; the
 * notes' own corrections are left to the notes, which are not read.
 */
function decided(html, { id, page, misprints, printed, met }) {
  const notes = noteRanges(html);
  return html.replace(/<span class="coquille" title="([^"]*)">((?:(?!<\/?span\b)[\s\S])*(?:<span[^>]*>(?:(?!<\/?span\b)[\s\S])*<\/span>(?:(?!<\/?span\b)[\s\S])*)*)<\/span>/g, (all, title, inner, at) => {
    if (notes.some(([from, to]) => at > from && at < to)) return all;
    const print = decodeEntities(title).normalize("NFC");
    const read = decodeEntities(inner.replace(/<[^>]+>/g, "")).replace(/\u00A0/g, " ").normalize("NFC");
    for (const [list, take] of [[misprints, inner], [printed, print.replace(/&/g, "&amp;").replace(/</g, "&lt;")]]) {
      const entry = list.find(([p, r]) => p === print && r === read);
      if (entry) {
        met.set(entry, (met.get(entry) ?? 0) + 1);
        return take;
      }
    }
    throw new Error(`${id}: ${page} corrects the print's "${print}" to "${read}", which the module has not decided`);
  });
}

/**
 * A page's paragraphs with the transcription's departures from the scan put right (`errata`, [subpage, the
 * transcription's words, the print's, scan page], as the rendering's text gives them, with plain spaces; each met once
 * on its page, and counted in `met`).
 */
function corrected(paragraphs, { id, page, errata, met }) {
  const mine = errata.filter(([subpage]) => subpage === page);
  if (!mine.length) return paragraphs;
  if (paragraphs.some((paragraph) => paragraph.includes(PARAGRAPH))) throw new Error(`${id}: ${page} has a paragraph errata cannot read`);
  let text = paragraphs.join(PARAGRAPH);
  for (const erratum of mine) {
    const [, found, read] = erratum;
    const times = text.split(found).length - 1;
    if (times !== 1) throw new Error(`${id}: the erratum "${found}" is met ${times} times in ${page}, not once`);
    text = text.replace(found, () => read);
    met.add(erratum);
  }
  return text.split(PARAGRAPH);
}

/**
 * A tale's pages as read, before the errata: [{ subpage, label, paragraphs }], each page's paragraphs as the rendering
 * gives them once its coquilles are decided (see decided), its heading (and the title the print sets under it) taken
 * out after checking them, after checking the pages' digest. `spec` as molandSections takes it.
 */
export function molandRead(rendered, spec) {
  const { id, pages, misprints = [], printed = [], sha256 } = spec;
  if (rendered.length !== pages.length) throw new Error(`${id}: ${rendered.length} pages, not ${pages.length}`);
  pinned(
    rendered.map((page) => renderedText(page.html)).map(({ headings, paragraphs }) => [headings.map(({ title }) => title), paragraphs]),
    sha256,
    `${id}: the Wikisource pages`,
  );
  const met = new Map();
  const out = pages.map(([subpage, , label, heading], p) => {
    const { headings, paragraphs: read, missingPages } = renderedText(decided(rendered[p].html, { id, page: subpage, misprints, printed, met }));
    if (missingPages.length) throw new Error(`${id}: ${subpage} has scan pages nobody typed: ${missingPages.join(", ")}`);
    if (read.some((paragraph) => typeof paragraph !== "string")) throw new Error(`${id}: ${subpage} has a scene break`);
    let paragraphs = read;
    const [h3, title] = Array.isArray(heading) ? heading : [heading, null];
    if (h3 === null) {
      if (headings.length) throw new Error(`${id}: ${subpage} has headings ${JSON.stringify(headings)}`);
    } else {
      if (headings.length !== 1 || headings[0].index !== 0 || fold(headings[0].title) !== fold(h3)) throw new Error(`${id}: ${subpage} is headed ${JSON.stringify(headings)}, not "${h3}"`);
      if (title !== null) {
        if (fold(paragraphs[0]) !== fold(title) || /\p{Ll}/u.test(paragraphs[0])) throw new Error(`${id}: ${subpage} opens on "${paragraphs[0]}", not its title "${title}"`);
        paragraphs = paragraphs.slice(1);
      }
    }
    return { subpage, label, paragraphs };
  });
  for (const [list, what] of [[misprints, "misprint"], [printed, "printed reading"]]) {
    for (const entry of list) if ((met.get(entry) ?? 0) !== entry[2]) throw new Error(`${id}: the ${what} "${entry[0]}" → "${entry[1]}" is met ${met.get(entry) ?? 0} times, not ${entry[2]}`);
  }
  return out;
}

/**
 * A tale's chapters as sections [{ label, book: null, paragraphs }], each paragraph { text, kind, before } as
 * groupSection takes it: "prose", "verse" (a paragraph of lines, the print's verse: each line a line) or "lines" (a
 * line the print sets apart, `apart` naming its opening words: a date, a signature). `before` is what parts it from
 * the paragraph before: a space between two of prose, and a line break next to verse or lines set apart.
 *
 * `spec`: `id`; `pages`, [subpage, revid, label, heading], the heading the page's h3 gives (compared letters and
 * figures alone, without case or accents), or [heading, title] where the print sets the chapter's title in capitals in
 * a paragraph of its own under its numeral (taken out), or null for a page with no heading (front matter, whose own headings `front` lists as [subpage, the
 * heading lines, label], each opening a section of its own); `closing`, the line that closes the last page, and
 * `closings`, { subpage: line } for any other page (taken out); `misprints` and `printed`, the coquilles (see decided); `errata` (see corrected), and `mended`, the print's own
 * misprints of its quotation marks the module mends, read as errata are after them; `apart`, the opening words
 * of the lines set apart; `verse`, how many paragraphs of verse the tale has; `sha256`, the digest of the pages'
 * headings and paragraphs as rendered, before the coquilles are decided and the errata applied (textSha256 of
 * [[headings, paragraphs], …]).
 */
export function molandSections(rendered, spec) {
  const { id, pages, front = [], closing, closings = {}, errata = [], mended = [], apart = [], verse = 0 } = spec;
  const fixed = new Set();
  const seenApart = new Set();
  let verses = 0;
  const sections = [];
  for (const [p, { subpage, label, paragraphs: read }] of molandRead(rendered, spec).entries()) {
    let paragraphs = corrected(corrected(read, { id, page: subpage, errata, met: fixed }), { id, page: subpage, errata: mended, met: fixed });
    const closes = closings[subpage] ?? (p === pages.length - 1 ? closing : undefined);
    if (closes) {
      if (paragraphs.at(-1) !== closes) throw new Error(`${id}: ${subpage} closes on "${paragraphs.at(-1)}", not "${closes}"`);
      paragraphs = paragraphs.slice(0, -1);
    }
    // Front matter: the page's own headings part it into sections.
    const parts = [];
    const mine = front.filter(([page]) => page === subpage);
    if (mine.length) {
      let at = 0;
      for (const [, lines, partLabel] of mine) {
        const found = paragraphs.findIndex((paragraph, i) => i >= at && lines.every((line, k) => paragraphs[i + k] === line));
        if (found < 0) throw new Error(`${id}: the heading ${JSON.stringify(lines)} is not found in ${subpage}`);
        if (parts.length) parts.at(-1).texts = paragraphs.slice(at, found);
        else if (found !== 0) throw new Error(`${id}: ${subpage} has text before its first heading: "${paragraphs[0]}"`);
        parts.push({ label: partLabel, texts: [] });
        at = found + lines.length;
      }
      parts.at(-1).texts = paragraphs.slice(at);
    } else parts.push({ label, texts: paragraphs });
    for (const part of parts) {
      const out = [];
      for (const text of part.texts) {
        const opening = apart.find((words) => text.startsWith(words));
        let kind = "prose";
        if (opening) {
          seenApart.add(opening);
          kind = "lines";
        } else if (text.includes("\n")) {
          kind = "verse";
          verses += 1;
        } else if (!/\p{Ll}/u.test(text)) throw new Error(`${id}: a paragraph like a heading in ${subpage}: "${text}"`);
        const previous = out.at(-1);
        const before = !previous ? " " : kind === "prose" && previous.kind === "prose" ? " " : kind === "verse" && previous.kind === "verse" ? "\n\n" : "\n";
        out.push({ text: text.split("\n").map((line) => frenchSpacing(line)).join("\n"), kind, before });
      }
      if (!out.length) throw new Error(`${id}: the section "${part.label}" is empty`);
      sections.push({ label: part.label, book: null, paragraphs: out });
    }
  }
  for (const erratum of [...errata, ...mended]) if (!fixed.has(erratum)) throw new Error(`${id}: the erratum "${erratum[1]}" in ${erratum[0]} is not met`);
  for (const words of apart) if (!seenApart.has(words)) throw new Error(`${id}: no line set apart opens "${words}"`);
  if (verses !== verse) throw new Error(`${id}: ${verses} paragraphs of verse, not ${verse}`);
  return sections;
}

/**
 * The sections as units { section, text, joinBefore?, opens?, closes? }: their quotations carried (carryQuotations in
 * madame-bovary.mjs, with `quotations` as carriedSections there takes them, and `openEnds`, the sections the print ends
 * inside a quotation that the next section carries on, whose last passage grouping closes), then each section grouped
 * and read back against its text (groupSection), the sentence rules given the tale's `abbreviations` (words that never
 * end a sentence, in lower case without their full stop).
 */
export function molandUnits(sections, helpers, { id, quotations = {}, abbreviations = MOLAND_ABBREVIATIONS }) {
  const { reopened = 0, dashReopened = 0, continues = [], closeBefore = [], openAt = [], openEnds = [] } = quotations;
  const stats = { reopened: 0, dashReopened: 0, faults: [], continued: new Set(), closed: [], opened: [] };
  for (const { label, paragraphs } of sections) {
    const before = stats.faults.length;
    carryQuotations(paragraphs, label, { continues, closeBefore, openAt, stats });
    // A chapter the print ends inside a quotation that the next carries on (a tale told over several chapters).
    if (openEnds.includes(label)) {
      const at = stats.faults.findIndex((fault, i) => i >= before && fault === `${label}: ends inside a quotation`);
      if (at < 0) throw new Error(`${id}: ${label} does not end inside a quotation`);
      stats.faults.splice(at, 1);
    }
  }
  if (stats.faults.length) throw new Error(`${id}: quotations out of order:\n${stats.faults.join("\n")}`);
  if (stats.reopened !== reopened) throw new Error(`${id}: ${stats.reopened} quotations carried on with a guillemet de suite, not ${reopened}`);
  if (stats.dashReopened !== dashReopened) throw new Error(`${id}: ${stats.dashReopened} replies carry a quotation on after their dash, not ${dashReopened}`);
  for (const words of continues) if (!stats.continued.has(words)) throw new Error(`${id}: no quotation is carried on by "${words}"`);
  for (const [list, done, what] of [[closeBefore, stats.closed, "closed before"], [openAt, stats.opened, "opened at"]]) {
    for (const words of list) {
      const times = done.filter((w) => w === words).length;
      if (times !== 1) throw new Error(`${id}: a quotation is ${what} "${words}" ${times} times, not once`);
    }
  }
  const words = new Set(abbreviations);
  const bound = {
    ...helpers,
    splitSentences: (text, options = {}) => helpers.splitSentences(text, { ...options, abbreviations: new Set([...(options.abbreviations ?? []), ...words]) }),
    groupProse: (paragraphs, options = {}) => helpers.groupProse(paragraphs, { ...options, sentences: { ...options.sentences, abbreviations: new Set([...(options.sentences?.abbreviations ?? []), ...words]) } }),
  };
  return sections.flatMap(({ label, paragraphs }) => groupSection(paragraphs, bound, { id, section: label }));
}

// ── Candide ──────────────────────────────────────────────────────────────────────────────────────────────────────

/** The root page, whose table lists the chapter pages: [title, pinned revid]. */
export const ROOT = ["Candide, ou l’Optimisme/Garnier 1877", 14248244];

/**
 * The chapters' titles, in the words of the headings the print sets over them and the case of its table of contents
 * (which reads "ce qu’il en advint", "Cunégonde et la vieille", "et de leur embarquement" and "nommés" in chapters IV,
 * X and XVI, where the headings read as below).
 */
const TITLES = [
  "Comment Candide fut élevé dans un beau château, et comment il fut chassé d’icelui",
  "Ce que devint Candide parmi les Bulgares",
  "Comment Candide se sauva d’entre les Bulgares, et ce qu’il devint",
  "Comment Candide rencontra son ancien maître de philosophie, le docteur Pangloss, et ce qui en advint",
  "Tempête, naufrage, tremblement de terre, et ce qui advint du docteur Pangloss, de Candide et de l’anabaptiste Jacques",
  "Comment on fit un bel auto-da-fé pour empêcher les tremblements de terre, et comment Candide fut fessé",
  "Comment une vieille prit soin de Candide, et comment il retrouva ce qu’il aimait",
  "Histoire de Cunégonde",
  "Ce qui advint de Cunégonde, de Candide, du grand inquisiteur et d’un juif",
  "Dans quelle détresse Candide, Cunégonde, et la vieille, arrivent à Cadix, et leur embarquement",
  "Histoire de la vieille",
  "Suite des malheurs de la vieille",
  "Comment Candide fut obligé de se séparer de la belle Cunégonde et de la vieille",
  "Comment Candide et Cacambo furent reçus chez les jésuites du Paraguai",
  "Comment Candide tua le frère de sa chère Cunégonde",
  "Ce qui advint aux deux voyageurs avec deux filles, deux singes, et les sauvages nommées Oreillons",
  "Arrivée de Candide et de son valet au pays d’Eldorado, et ce qu’ils y virent",
  "Ce qu’ils virent dans le pays d’Eldorado",
  "Ce qui leur arriva à Surinam, et comment Candide fit connaissance avec Martin",
  "Ce qui arriva sur mer à Candide et à Martin",
  "Candide et Martin approchent des côtes de France et raisonnent",
  "Ce qui arriva en France à Candide et à Martin",
  "Candide et Martin vont sur les côtes d’Angleterre : ce qu’ils y voient",
  "De Paquette et de frère Giroflée",
  "Visite chez le seigneur Pococurante, noble vénitien",
  "D’un souper que Candide et Martin firent avec six étrangers, et qui ils étaient",
  "Voyage de Candide à Constantinople",
  "Ce qui arriva à Candide, à Cunégonde, à Pangloss, à Martin, etc.",
  "Comment Candide retrouva Cunégonde et la vieille",
  "Conclusion",
];

/** The chapter pages, in order: [subpage, pinned revid, label, heading]. */
export const PAGES = [
  12770179, 12770181, 12770182, 12770225, 12770227, 12770230, 12770232, 12770235, 12770237, 12770246, 15388903, 12770254, 12770259, 12770265, 12770267,
  12770270, 12770274, 12770277, 12770279, 12770280, 12770288, 12770290, 12770292, 12770295, 14947010, 12770508, 12770514, 12770516, 12770518, 12770520,
].map((revid, i) => [`Chapitre ${i + 1}`, revid, `Chapitre ${ROMAN[i]}. ${TITLES[i]}`, `Chapitre ${ROMAN[i]}. ${TITLES[i]}`]);

/** The SHA-256 of the pages' headings and paragraphs as rendered (see molandSections). */
const SHA256 = "12aeb681d2f66e867b37ff2c68fb92cc5a197baee33ca678eb15e1bc2d8e74fa";

/** The coquilles: misprints the transcription mends and the module takes, [print, correction, times], with their scan pages. */
const MISPRINTS = [
  [".", ". »", 1], // page 169: the closing guillemet the print drops after the orator's wife
];
/** The coquilles refused, [print, correction, times]: the print's reading stays. */
const PRINTED = [];
/**
 * Where the transcription departs from its scan, each read on the page image or where both OCR readings agree: [subpage,
 * the transcription's words, the print's, scan page], applied in this order (from each page's end).
 */
export const ERRATA = [
  ["Chapitre 1", "baron et", "baron, et", 163],
  ["Chapitre 2", "génie, il", "génie : il", 167],
  ["Chapitre 2", "tête ; il", "tête : il", 167],
  ["Chapitre 2", "de baguette,", "de baguettes,", 167],
  ["Chapitre 2", "hommes ; cela lui", "hommes. Cela lui", 167],
  ["Chapitre 2", "ne paient jamais", "ne payent jamais", 166],
  ["Chapitre 2", "châteaux qui", "châteaux, qui", 165],
  ["Chapitre 3", "soit, ou", "soit ou", 169],
  ["Chapitre 3", "mais qu’il", "mais, qu’il", 169],
  ["Chapitre 3", "palpitants ou", "palpitants, ou", 168],
  ["Chapitre 4", "justice qui", "justice, qui", 172],
  ["Chapitre 4", "qui paie pour", "qui paye pour", 171],
  ["Chapitre 4", "nécessaire ; car", "nécessaire : car", 171],
  ["Chapitre 4", "connu cet", "connu, cet", 170],
  ["Chapitre 4", "qui avait mis", "qui avaient mis", 170],
  ["Chapitre 4", "mais revenu", "mais, revenu", 170],
  ["Chapitre 4", "mot : son", "mot ; son", 170],
  ["Chapitre 5", "absolue ; car", "absolue : car", 174],
  ["Chapitre 5", "effets ; il", "effets : il", 173],
  ["Chapitre 5", "et ayant", "et, ayant", 173],
  ["Chapitre 5", "secousse, qu’il", "secousse qu’il", 172],
  ["Chapitre 6", "jour la", "jour, la", 175],
  ["Chapitre 6", "n’avaient point voulu", "n’avaient pas voulu", 175],
  ["Chapitre 6", "pour l’avoir écouté", "pour avoir écouté", 174],
  ["Chapitre 7", "Candide, vous", "Candide ; vous", 176],
  ["Chapitre 7", "surlendemain elle", "surlendemain, elle", 176],
  ["Chapitre 7", "soir et", "soir, et", 176],
  ["Chapitre 7", "lendemain la", "lendemain, la", 176],
  ["Chapitre 8", "» mais la", "» Mais la", 179],
  ["Chapitre 8", "mercredis, et", "mercredis et", 178],
  ["Chapitre 8", "au ciel d’envoyer", "au Ciel d’envoyer", 177],
  ["Chapitre 11", "chambre avaient", "chambre, avaient", 184],
  ["Chapitre 11", "mère : vous", "mère ; vous", 184],
  ["Chapitre 11", "comme des soldats", "comme les soldats", 183],
  ["Chapitre 12", "malheurs, si", "malheurs si", 188],
  ["Chapitre 12", "aventure ; je", "aventure : je", 188],
  ["Chapitre 12", "nous, il", "nous ; il", 187],
  ["Chapitre 12", "Smyrne ; de", "Smyrne, de", 187],
  ["Chapitre 12", "marchand qui", "marchand, qui", 187],
  ["Chapitre 13", "il n’osait pas", "il n’osa pas", 189],
  ["Chapitre 14", "vous qui", "vous, qui", 192],
  ["Chapitre 14", "l’ardeur du soleil", "l’ardeur de soleil", 192],
  ["Chapitre 15", "Dieu ! dit-il", "Dieu, dit-il", 194],
  ["Chapitre 17", "bien ; car", "bien : car", 201],
  ["Chapitre 17", "village, mais", "village ; mais", 201],
  ["Chapitre 17", "en paiement les", "en payement les", 200],
  ["Chapitre 17", "du pays qui jouent", "du pays, qui jouent", 199],
  ["Chapitre 17", ", de Tétuan, et", ", de Tétuan et", 199],
  ["Chapitre 18", "moutons au", "moutons, au", 205],
  ["Chapitre 18", "hissés eux", "hissés, eux", 205],
  ["Chapitre 18", "pierreries, et", "pierreries et", 205],
  ["Chapitre 18", "les ramena chez", "les remena chez", 204],
  ["Chapitre 18", "dit-il, en", "dit-il ; en", 202],
  ["Chapitre 19", "persécutaient, parce", "persécutaient parce", 209],
  ["Chapitre 19", "stupéfait le", "stupéfait, le", 208],
  ["Chapitre 19", "Candide éperdu", "Candide, éperdu", 208],
  ["Chapitre 19", "singes, et", "singes et", 206],
  ["Chapitre 19", "Candide transporté", "Candide, transporté", 205],
  ["Chapitre 20", "mouton, qu’il", "mouton qu’il", 211],
  ["Chapitre 20", "français, qu’on", "français qu’on", 210],
  ["Chapitre 20", "? quelle est", "? Quelle est", 210],
  ["Chapitre 21", "hypocrites, et", "hypocrites et", 213],
  ["Chapitre 21", "extraordinaires, qu’il", "extraordinaires qu’il", 212],
  ["Chapitre 22", "sottises ; cela", "sottises : cela", 221],
  ["Chapitre 22", "Alors se", "Alors, se", 218],
  ["Chapitre 22", "exemplaire qu’il", "exemplaire, qu’il", 218],
  ["Chapitre 22", "tête tout-à-fait noble", "tête tout à fait noble", 217],
  ["Chapitre 22", "tragédie, que", "tragédie que", 215],
  ["Chapitre 24", "moitié ; le", "moitié : le", 226],
  ["Chapitre 24", "moi je", "moi, je", 225],
  ["Chapitre 25", "semaines, s’écoulaient", "semaines s’écoulaient", 231],
  ["Chapitre 25", "bizarre, et", "bizarre et", 230],
  ["Chapitre 25", "barbare, qui", "barbare qui", 230],
  ["Chapitre 25", "habitent la", "habitent dans la", 230],
  ["Chapitre 25", "Pococurante, il", "Pococurante ; il", 230],
  ["Chapitre 25", "quatrième, et", "quatrième et", 228],
  ["Chapitre 25", "Votre excellence ne", "Votre Excellence ne", 228],
  ["Chapitre 25", "souverains paient si", "souverains payent si", 228],
  ["Chapitre 26", "domestique s’approchant", "domestique, s’approchant", 232],
  ["Chapitre 26", "convives étonnés", "convives, étonnés", 232],
  ["Chapitre 26", "étrangers, qui", "étrangers qui", 232],
  ["Chapitre 26", "Ah ciel !", "Ah Ciel !", 231],
  ["Chapitre 27", ", répondait Cacambo", ", répondit Cacambo", 237],
  ["Chapitre 28", "des évènements de", "des événements de", 239],
  ["Chapitre 28", "à la renverse ; et,", "à la renverse : et,", 238],
  ["Chapitre 28", "et voyant", "et, voyant", 239],
  ["Chapitre 29", "les évènements contingents", "les événements contingents", 239],
  ["Chapitre 30", "car, quand l’homme fut", "car quand l’homme fut", 243],
  ["Chapitre 30", "philosophes ; car", "philosophes : car", 243],
  ["Chapitre 30", "métairie fit", "métairie, fit", 243],
  ["Chapitre 30", "Candide en", "Candide, en", 243],
  ["Chapitre 30", "excessif, que", "excessif que", 241],
  ["Chapitre 30", "juifs, qu’il", "juifs qu’il", 241],
  ["Chapitre 30", "désastres, Candide", "désastres Candide", 240],
  ["Chapitre 10", "arriverons à Cadix ».", "arriverons à Cadix. »", 181],
  ["Chapitre 22", "Oui, madame, » répondit", "Oui madame », répondit", 219],
];

/**
 * The print's own misprints of its quotation marks, mended: [subpage, the print's words, as mended, scan page]. The
 * recruiters' speech closes with no mark, and a guillemet opens the old man's history of Eldorado a second time, which
 * nothing closes.
 */
const MENDED = [
  ["Chapitre 2", "votre gloire est assurée. On lui met", "votre gloire est assurée. » On lui met", 166],
  ["Chapitre 18", "par les Espagnols. « Les princes", "par les Espagnols. Les princes", 201],
];

/** How molandSections reads the tale. */
export const SPEC = { id: ID, pages: PAGES, closing: "FIN DE CANDIDE.", misprints: MISPRINTS, printed: PRINTED, errata: ERRATA, mended: MENDED, sha256: SHA256 };

/**
 * The quotations: the paragraphs of a story told over several (the old woman's, Martin's, the old man's in Eldorado) that
 * the print opens with « while the one before is still open, carried on with the guillemet de suite instead
 * (`reopened`), and the old woman's story, which chapter XI leaves open and chapter XII carries on.
 */
const QUOTATIONS = { reopened: 20, openEnds: [PAGES[10][2]] };

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Candide, or Optimism",
  language: "fr",
  author: "Voltaire",
  category: "novels",
  yearLabel: "1759",
  description: "Chassé du château de Thunder-ten-tronckh, Candide court le monde, de la guerre à l'Inquisition et de l'Eldorado à Constantinople, et voit l'optimisme de son maître Pangloss démenti à chaque pas.",
  books: [
    {
      title: TITLE,
      load: (helpers) => molandPages(helpers, { id: ID, root: ROOT, pages: PAGES }),
      units: (rendered, helpers) => {
        const sections = molandSections(rendered, SPEC);
        const units = molandUnits(sections, helpers, { id: ID, quotations: QUOTATIONS });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

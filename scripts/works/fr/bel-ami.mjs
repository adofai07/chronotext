// Bel-Ami, Guy de Maupassant (Gil Blas, April to May 1885; Victor Havard, 1885).
//
// Source: French Wikisource, "Bel-Ami/Édition Conard, 1910" (ROOT, pinned at revision 13641280), whose table lists the
// novel's eighteen chapter pages (PAGES), each pinned to its revision and read as MediaWiki renders it (wsRenderedPages
// in scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module checks that the
// table lists those pages in that order, then the four pages it leaves out. The pages transclude the scan "Maupassant -
// Bel-Ami, OC, Conard, 1910.djvu", whose pages the novel takes are all validated (checkQuality throws for any page below
// proofread; its answers cached under the name "bel-ami-quality"). The sections as read are pinned by their digest
// (SECTIONS_SHA256), and what the reader meets in the pages by its counts (STATS), so that a proofreader's later change to
// a scan page fails loudly.
//
// Edition: Œuvres complètes de Guy de Maupassant, volume XIII, Louis Conard, Paris, 1910, which reprints the text of the
// editions Maupassant saw through the press (Havard, 1885, and its later printings). No printing from his lifetime has a
// proofread transcription; of the two validated ones, Conard's is the standard old collected edition, and the other,
// Ollendorff's illustrated volume of 1901, is no closer to the author.
//
// What is taken: the novel's two parts and their eighteen chapters, whole. Left out: Conard's editorial matter after the
// novel (the anonymous "Note" on the manuscript, the "Appendice" of press articles with Maupassant's reply to his
// critics, a newspaper piece and no part of the novel, the "Variantes d'après le manuscrit original" and the "Opinion de
// la presse"), the "FIN" that closes the print, the headings (the sections' labels give them), the table of contents and
// Wikisource's header.
//
// Measured against the scan: the transcription follows another edition's text in many places that its proofreaders
// did not put right. It was collated word by word and mark by mark with the scan's own text layer (the OCR of the
// Conard scan, read from Commons' metadata of the DjVu file), and 312 places where the two differ in a way an OCR
// misreading does not explain were read on the page images: 271 of them are departures from the print, about 2.4 in
// 1,000 words, and are put right (ERRATA, each with its scan page): 105 words ("Il pensa" where the transcription has
// "Il passa", "depuis dix ans" for "six ans", "lente à venir" for "longue", "et sans regarder personne" and "brusquement"
// that it adds, "par mois" and "son salut" that it drops), two capitals ("la Vie française", "monsieur le commissaire")
// and 164 marks (commas the print does not set, "difficulté : la note" for "difficulté ; la note", "Garçon, deux bocks ?"
// for "!", a dash before narration). Two entries (scan page 471) are layout, not departures: the space the print sets before
// the notary's name, which the page fills with dots it hides, and the short rule under his letterhead. One more (scan
// page 364) takes out a control character, U+0092, that the transcription carries inside a word ("n’avait"). Eight
// pages read whole against the scan (scan pages 23, 43, 150, 171, 400, 444, 517 and 576, about 2,200 words) differ from
// the text as built nowhere. Where the transcription mends a misprint of the print without marking it ("qu'il craignait
// de laissait tomber", "Voilà toute le vérité", "tant vu mourir de de ces feuilles"), its mended reading is kept.
//
// Cleaning: the reader of the Dumas novels of fr.wikisource (scripts/works/fr/les-trois-mousquetaires.mjs): the decorated
// initials read as their letters, the blocks the page sets apart (a letter's address and signature, the title of
// Duroy's first article) and the verse (two lines of Norbert de Varenne's) on lines of their own, French spacing set on
// every line as it is read (frenchSpacing in scripts/lib/french-spacing.mjs). The proofreaders' marked corrections
// ({{coquille}}) of the print's misprints are taken (a dropped accent, "eux-même", a misplaced mark, a dash that sets
// narration as dialogue), and the print's spelling kept where they changed it (COQUILLES: "en tête à tête"). The notary's
// letterhead is read as lines, without the short rule under it. The rows of dots the print sets across the page are
// scene breaks: the passage after each opens after a hard break (`breakBefore`), which no merge crosses.
//
// Sections: "Première partie, chapitre I" to "Deuxième partie, chapitre X", as French cites the novel.
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per chapter, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour, and
// lines set apart are grouped with what follows them. The abbreviations the text uses (M., Mme, Mlle, Me, MM.) end no
// sentence (the chunker's French rules). Nothing is left out: the module throws if anything would be, and each passage
// is read back against the text, character by character. The print opens each paragraph of a letter or of a newspaper
// piece quoted whole with « again, in the old way: each such mark becomes the guillemet de suite (», REOPENED), as French
// sets it now; and where it leaves a quotation open (Rival's instructions before the duel), the quotation is closed at
// the end of its paragraph (CLOSE_BEFORE), as the corpus reads it.
//
// The reader below (loadPages, readPages, corrected, scenes, spacedWithBreaks, digestOf, maupassantUnits) is exported for
// the other Maupassant works read from the same wiki: pierre-et-jean and boule-de-suif.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { normalizeTitle, pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { BREAK } from "./madame-bovary.mjs";
import { checkStats, cleanHtml, coquillePolicy, headingsOf, newStats, paragraphsOf, roman, unitsOf } from "./les-trois-mousquetaires.mjs";

const ws = wikisource("fr");

// ── The Maupassant works of fr.wikisource: shared with pierre-et-jean.mjs and boule-de-suif.mjs ───────────────────────

/** U+2029 PARAGRAPH SEPARATOR: between a chapter's paragraphs while its errata are applied. */
export const PARAGRAPH = "\u2029";
/** A paragraph of dots alone: the row the print sets across the page between two scenes. */
const DOTS = /^(?:\. ?){5,}$/;

/**
 * The pages of a work as rendered from their pinned revisions, after checking that the index page (`root`, [title,
 * revid]) lists them in order (`pages`, [subpage, revid] under `prefix`), followed by the pages `leftOut` names and no
 * others, and that every scan page their text is transcluded from is proofread or validated (checkQuality, its answers
 * cached under `${id}-quality`). Without `root`, the work is one page, `pages` its title and revid.
 */
export async function loadPages(helpers, { id, root = null, prefix = "", pages, leftOut = [] }) {
  const titled = pages.map(([page, revid]) => [revid, prefix ? `${prefix}/${page}` : page]);
  const rendered = await ws.wsRenderedPages(helpers, root ? [[root[1], root[0]], ...titled] : titled);
  const chapters = root ? rendered.slice(1) : rendered;
  if (root) {
    const listed = ws.pageLinks(rendered[0].html).map(({ title }) => title);
    const wanted = [...pages.map(([page]) => page), ...leftOut].map((page) => normalizeTitle(prefix ? `${prefix}/${page}` : page));
    if (listed.join("|") !== wanted.join("|")) throw new Error(`${id}: the table of "${root[0]}" lists ${listed.join(", ")}`);
  }
  await ws.checkQuality(helpers, [...new Set(chapters.flatMap((page) => ws.scanPages(page.html)))], { what: id, name: `${id}-quality` });
  return chapters;
}

/**
 * The rendered pages read: [{ headings, paragraphs }], paragraphs { text, kind } as the Dumas reader gives them (prose,
 * lines set apart, verse), each {{coquille}} read by `policy` (coquillePolicy) and what was met gathered in `stats`.
 */
export function readPages(pages, { names, policy, stats }) {
  return pages.map((page, i) => {
    const html = cleanHtml(page.html, { coquille: policy.read, stats });
    return { headings: headingsOf(html), paragraphs: paragraphsOf(html, { where: names[i], stats }) };
  });
}

/**
 * A chapter's paragraphs with the transcription's departures from the scan put right: each erratum of `errata` ([chapter,
 * as read, as printed]) whose chapter is `chapter` is found exactly once in the chapter's text (its paragraphs joined by
 * PARAGRAPH) and replaced, in order, and recorded in `met`. A PARAGRAPH in the print's words parts a paragraph in two
 * (the second takes the first's kind); one in the transcription's joins two.
 */
export function corrected(paragraphs, errata, { id, chapter, met }) {
  const mine = errata.filter(([name]) => name === chapter);
  if (!mine.length) return paragraphs;
  if (paragraphs.some(({ text }) => text.includes(PARAGRAPH))) throw new Error(`${id}: ${chapter} has a paragraph errata cannot read`);
  let text = paragraphs.map(({ text: t }) => t).join(PARAGRAPH);
  const kinds = paragraphs.map(({ kind }) => kind);
  for (const erratum of mine) {
    const [, found, read] = erratum;
    const at = text.indexOf(found);
    if (at < 0 || text.indexOf(found, at + 1) >= 0) throw new Error(`${id}: the erratum "${found}" is met ${text.split(found).length - 1} times in ${chapter}, not once`);
    const index = text.slice(0, at).split(PARAGRAPH).length - 1;
    const delta = read.split(PARAGRAPH).length - found.split(PARAGRAPH).length;
    if (delta > 0) kinds.splice(index + 1, 0, ...Array(delta).fill(kinds[index]));
    if (delta < 0) kinds.splice(index + 1, -delta);
    text = text.slice(0, at) + read + text.slice(at + found.length);
    met.add(erratum);
  }
  const out = text.split(PARAGRAPH);
  if (out.length !== kinds.length) throw new Error(`${id}: the errata of ${chapter} part its paragraphs wrongly`);
  return out.map((t, i) => ({ text: t, kind: kinds[i] }));
}

/** Throws unless every erratum of `errata` was met (corrected records them in `met`). */
export function checkErrata(errata, met, id) {
  for (const erratum of errata) if (!met.has(erratum)) throw new Error(`${id}: the erratum "${erratum[1]}" is for ${erratum[0]}, which is not a chapter of the work`);
}

/** A chapter's paragraphs with each row of dots the print sets between two scenes read as a BREAK, counted in `stats`. */
export function scenes(paragraphs, stats) {
  return paragraphs.map((paragraph) => {
    if (!DOTS.test(paragraph.text)) return paragraph;
    stats.breaks = (stats.breaks ?? 0) + 1;
    return BREAK;
  });
}

/**
 * A section's paragraphs as groupSection takes them, as the Dumas reader's `spaced` gives them (French spacing set line
 * by line, and `before`: " " between prose paragraphs, "\n" before a line set apart and before the prose after one,
 * "\n\n" between two blocks of verse), a BREAK kept as it is.
 */
export function spacedWithBreaks(paragraphs) {
  let previous = null;
  return paragraphs.map((paragraph) => {
    if (paragraph === BREAK) {
      previous = null;
      return BREAK;
    }
    const { text, kind } = paragraph;
    const before = kind === "prose" ? (previous && previous !== "prose" ? "\n" : " ") : previous === "verse" && kind === "verse" ? "\n\n" : "\n";
    previous = kind;
    return { text: text.split("\n").map(frenchSpacing).join("\n"), kind, before };
  });
}

/** The sections' text, for `pinned`: each one's label and its paragraphs, a BREAK as null. */
export const digestOf = (sections) => sections.map(({ label, paragraphs }) => [label, paragraphs.map((p) => (p === BREAK ? null : p.text))]);

/**
 * The units of a work's sections ([{ label, paragraphs }], paragraphs as spacedWithBreaks gives them): their quotations
 * carried as the corpus reads them (carriedSections, with `quotes`), then each section grouped scene by scene
 * (groupSection), every passage read back against the text.
 */
export const maupassantUnits = (sections, helpers, { id, quotes }) => unitsOf(sections, helpers, { id, quotes });

// ── Bel-Ami ──────────────────────────────────────────────────────────────────────────────────────────────────────

const ID = "bel-ami";
const TITLE = "Bel-Ami";
/** The index page, whose table lists the chapter pages: [title, pinned revid]. */
const ROOT = ["Bel-Ami/Édition Conard, 1910", 13641280];
/** The chapter pages, in order: [subpage of ROOT, pinned revid]. */
export const PAGES = [
  ["Bel-Ami/Première partie/I", 7045668],
  ["Bel-Ami/Première partie/II", 7041879],
  ["Bel-Ami/Première partie/III", 7046905],
  ["Bel-Ami/Première partie/IV", 7047039],
  ["Bel-Ami/Première partie/V", 7047127],
  ["Bel-Ami/Première partie/VI", 7048500],
  ["Bel-Ami/Première partie/VII", 7059495],
  ["Bel-Ami/Première partie/VIII", 7059625],
  ["Bel-Ami/Deuxième partie/I", 7060780],
  ["Bel-Ami/Deuxième partie/II", 7061013],
  ["Bel-Ami/Deuxième partie/III", 7063410],
  ["Bel-Ami/Deuxième partie/IV", 7063808],
  ["Bel-Ami/Deuxième partie/V", 7063874],
  ["Bel-Ami/Deuxième partie/VI", 7063893],
  ["Bel-Ami/Deuxième partie/VII", 7064722],
  ["Bel-Ami/Deuxième partie/VIII", 7064797],
  ["Bel-Ami/Deuxième partie/IX", 7064866],
  ["Bel-Ami/Deuxième partie/X", 7064968],
];
/** The pages the table lists after the novel, Conard's editorial matter, left out. */
const LEFT_OUT = ["Note", "Appendice", "Variantes", "Opinion de la presse"];
/** The parts: the heading that opens each, its label and how many chapters it has. */
const PARTS = [
  { heading: "PREMIÈRE PARTIE.", label: "Première partie", chapters: 8 },
  { heading: "DEUXIÈME PARTIE.", label: "Deuxième partie", chapters: 10 },
];
/** The line that closes the print. */
const CLOSING = "FIN";
/** The proofreaders' corrections refused, the print's reading kept ([print, correction, times]; see coquillePolicy). */
export const COQUILLES = { keepPrint: [["tête à tête", "tête-à-tête", 1]] };
/** How many paragraphs and lines reopen with « a quotation the one before leaves open (the letters). */
const REOPENED = 24;
/**
 * Where the print leaves a quotation open: it is closed at the end of the paragraph before these, as the corpus reads
 * it (Rival's instructions before the duel, which go on after his reply in a paragraph opened with «).
 */
const CLOSE_BEFORE = ["Et Duroy se répétait mentalement"];
/** What the reader meets in the pages (see checkStats). */
const STATS = { coquilles: 14, printKept: 1, hidden: 1, poems: 2, apart: 31, breaks: 2, figures: 0, tables: 0, accounts: 0, formulas: 0, salutations: 0, figureJoins: 0 };
/** The SHA-256 of the sections as read (textSha256 of digestOf). */
const SECTIONS_SHA256 = "476967dc4f3b31d5970d5669cca3130454ccffdccc9abd3f8851d560b702cf54";

/**
 * Where the transcription departs from the scan, each read on the page image of the scan page given: [chapter, the
 * transcription's words, the print's] (see corrected).
 */
export const ERRATA = [
  ["Première partie/I", "28 juin, et il", "28 juin, il"], // page 12
  ["Première partie/I", "pipe sous des portes", "pipe sous les portes"], // page 13
  ["Première partie/I", "par-ci, par", "par-ci par"], // page 14
  ["Première partie/I", "connaissait trop, les", "connaissait trop les"], // page 15
  ["Première partie/I", "dix heures et", "dix heures, et"], // page 15
  ["Première partie/I", "un chien ! que", "un chien, que"], // page 15
  ["Première partie/I", "sous dans le gilet", "sous dans leur gilet"], // page 17
  ["Première partie/I", "onze heures ?\u2029Il passa : « J", "onze heures ?\u2029Il pensa : « J"], // page 17
  ["Première partie/I", "sa pensée, sans", "sa pensée sans"], // page 18
  ["Première partie/I", "chemin. Mais une", "chemin. Mais, une"], // page 21
  ["Première partie/I", "collé sur les deux", "collé sur ses deux"], // page 22
  ["Première partie/I", "habit.\u2029Puis, tout", "habit.\u2029Puis tout"], // page 26
  ["Première partie/I", "cinquante francs et tes voitures", "cinquante francs par mois et tes voitures"], // page 26
  ["Première partie/I", "ils se remirent en", "ils se mirent en"], // page 27
  ["Première partie/I", "deux bocks ! »\u2029Puis", "deux bocks ? »\u2029Puis"], // page 27
  ["Première partie/I", "vrai. Moi, quand", "vrai. Moi quand"], // page 27
  ["Première partie/I", "Bergère, bigre ? nous", "Bergère, bigre ! nous"], // page 28
  ["Première partie/I", "ton important :\u2029— Avec", "ton important.\u2029— Avec"], // page 29
  ["Première partie/I", "le décor, en", "le décor en"], // page 31
  ["Première partie/I", "toutes depuis six ans", "toutes depuis dix ans"], // page 32
  ["Première partie/I", "dix louis, je", "dix louis je"], // page 33
  ["Première partie/I", "pas, toi !\u2029Elle", "pas, toi ?\u2029Elle"], // page 35
  ["Première partie/II", "s’était pas même reconnu", "s’était même pas reconnu"], // page 39
  ["Première partie/II", "s’apercevant brusquement dans", "s’apercevant dans"], // page 39
  ["Première partie/II", "derrière une porte soulevée", "derrière une portière soulevée"], // page 41
  ["Première partie/II", "elle murmura en", "elle murmura, en"], // page 43
  ["Première partie/II", "de Charles.\u2029— Mme de", "de Charles.\u2029— Madame de"], // page 44
  ["Première partie/II", "présentations :\u2029— M. Georges", "présentations :\u2029— Monsieur Georges"], // page 44
  ["Première partie/II", "ses lunettes, comme", "ses lunettes comme"], // page 51
  ["Première partie/II", "aller prendre des renseignements", "aller prendre les renseignements"], // page 52
  ["Première partie/II", "grande difficulté ; la", "grande difficulté : la"], // page 53
  ["Première partie/II", "bien ! monsieur, dit", "bien ! monsieur, lui dit"], // page 58
  ["Première partie/II", "mon enfant, tu", "mon enfant : tu"], // page 59
  ["Première partie/III", "un monsieur et", "un monsieur, et"], // page 67
  ["Première partie/III", "lit, souffla la lumière", "lit, souffla sa lumière"], // page 69
  ["Première partie/III", "il jeta, à", "il jeta à"], // page 69
  ["Première partie/III", "rapide, et, ayant", "rapide, et ayant"], // page 71
  ["Première partie/III", "sans toi, je", "sans toi je"], // page 72
  ["Première partie/III", "Les reliures de", "Les reliures, de"], // page 74
  ["Première partie/III", "coup :\u2029— Maintenant, nous", "coup :\u2029— Maintenant nous"], // page 77
  ["Première partie/III", "il. En tout cas", "il. En tous cas"], // page 85
  ["Première partie/III", "hommes négligés, au", "hommes négligés au"], // page 85
  ["Première partie/III", "son bras.\u2029— Tiens", "son bras :\u2029— Tiens"], // page 86
  ["Première partie/III", "un superbe, en", "un superbe en"], // page 86
  ["Première partie/III", "amas de papier gisait", "amas de papiers gisait"], // page 88
  ["Première partie/IV", "un café, bien", "un café bien"], // page 94
  ["Première partie/IV", "sa démission. Il tressaillait d", "sa démission. Il tressaillit d"], // page 95
  ["Première partie/IV", "la Lanterne, et", "la Lanterne et"], // page 95
  ["Première partie/IV", "est vous, monsieur Duroy", "est vous, M. Duroy"], // page 96
  ["Première partie/IV", "à Forestier :\u2029— Quant", "à Forestier.\u2029— Quant"], // page 104
  ["Première partie/IV", "l’air effaré :\u2029— Ah", "l’air affairé :\u2029— Ah"], // page 110
  ["Première partie/IV", "Saint-Potin qui", "Saint-Potin, qui"], // page 110
  ["Première partie/IV", "fer, lui faisaient trois", "fer, lui faisait trois"], // page 111
  ["Première partie/IV", "qui se paie un", "qui se paye un"], // page 113
  ["Première partie/IV", "les vins, et", "les vins et"], // page 116
  ["Première partie/V", "semblait bien longue à venir. Il s", "semblait bien lente à venir. Il s"], // page 118
  ["Première partie/V", "du Bois, étant", "du Bois étant"], // page 119
  ["Première partie/V", "Il savait d", "Il savait, d"], // page 119
  ["Première partie/V", "égal. Moi je", "égal. Moi, je"], // page 125
  ["Première partie/V", "confident ou simple témoin", "confident ou simplement témoin"], // page 131
  ["Première partie/V", "quand l’un demande", "quand l’une demande"], // page 134
  ["Première partie/V", "en demandant, à", "en demandant à"], // page 137
  ["Première partie/V", "Il sentait, à", "Il sentait à"], // page 138
  ["Première partie/V", "il ; demain, ce", "il ; demain ce"], // page 140
  ["Première partie/V", "seuil de la chambre.\u2029Il fit", "seuil de sa chambre. Il fit"], // page 141
  ["Première partie/V", "les bras, et", "les bras et"], // page 142
  ["Première partie/V", "Tais-toi.\u2029On", "Tais-toi !\u2029On"], // page 143
  ["Première partie/V", "noirs dans les plaines", "noirs dans des plaines"], // page 146
  ["Première partie/V", "par le sifflet des trains.\u2029Il rentra", "par le sifflement des trains. Il rentra"], // page 146
  ["Première partie/V", "en reps, et", "en reps et"], // page 151
  ["Première partie/V", "nous aimerons, là", "nous aimerons là"], // page 151
  ["Première partie/V", "un tire-bouchon et", "un tire-bouton et"], // page 152
  ["Première partie/V", "à quelque danger terrible.\u2029Quelquefois", "à quelque terrible danger.\u2029Quelquefois"], // page 160
  ["Première partie/V", "d’ailleurs, depuis", "d’ailleurs depuis"], // page 161
  ["Première partie/V", "dettes inavouables de", "dettes inavouables, de"], // page 161
  ["Première partie/V", "chez moi, et", "chez moi et"], // page 163
  ["Première partie/V", "te fâcher.\u2029Il se souleva, exaspéré", "te fâcher.\u2029Il se leva, exaspéré"], // page 165
  ["Première partie/V", "ajouta :\u2029— Maintenant, allons", "ajouta :\u2029— Maintenant allons"], // page 166
  ["Première partie/V", "te garder ce", "te garder, ce"], // page 166
  ["Première partie/V", "s’arrêta en", "s’arrêta, en"], // page 167
  ["Première partie/V", "en bégayant.\u2029— Oh", "en bégayant :\u2029— Oh"], // page 168
  ["Première partie/V", "la recevoir après", "la recevoir, après"], // page 170
  ["Première partie/V", "lui dit :\u2029— Croiras-tu", "lui dit :\u2029— Croirais-tu"], // page 174
  ["Première partie/V", "ayant rattrapée la", "ayant rattrapée, la"], // page 178
  ["Première partie/V", "il répondit. « Où", "il répondit : « Où"], // page 178
  ["Première partie/V", "mit dans les mains du", "mit dans la main du"], // page 179
  ["Première partie/VI", "se sentait, dans", "se sentait dans"], // page 181
  ["Première partie/VI", "l’aperçut, en", "l’aperçut en"], // page 183
  ["Première partie/VI", "long sur un canapé", "long sur son canapé"], // page 184
  ["Première partie/VI", "moi, on me vient voir", "moi, on vient me voir"], // page 184
  ["Première partie/VI", "le propriétaire, et", "le propriétaire et"], // page 190
  ["Première partie/VI", "à parler. Il", "à parler, il"], // page 191
  ["Première partie/VI", "la tête de Duroy", "la tête à Duroy"], // page 192
  ["Première partie/VI", "en alla avec", "en alla, avec"], // page 195
  ["Première partie/VI", "boulevard Malesherbes gaîment, à", "boulevard Malesherbes gaiement, à"], // page 196
  ["Première partie/VI", "lequel il paie ses", "lequel il paye ses"], // page 200
  ["Première partie/VI", "par l’un ou l’autre", "par l’un ou par l’autre"], // page 200
  ["Première partie/VI", "ce divertissement, et", "ce divertissement et"], // page 201
  ["Première partie/VI", "de supériorité dans", "de supériorité, dans"], // page 202
  ["Première partie/VI", "saluerait-il, ou", "saluerait-il ou"], // page 202
  ["Première partie/VI", "l’accostèrent. Il", "l’accostèrent, il"], // page 204
  ["Première partie/VI", "un maître de cérémonies", "un maître des cérémonies"], // page 207
  ["Première partie/VI", "Puis il éclaira :\u2029— Un", "Puis il déclara :\u2029— Un"], // page 208
  ["Première partie/VI", "il prononça tout bas", "il prononça, tout bas"], // page 209
  ["Première partie/VI", "leurs regards d", "leurs regards, d"], // page 212
  ["Première partie/VI", "angoisse horrible ; la", "angoisse horrible : la"], // page 222
  ["Première partie/VI", "cercles, en tout cas", "cercles, en tous cas"], // page 225
  ["Première partie/VI", "pourtant pas de", "pourtant pas, de"], // page 227
  ["Première partie/VI", "lui rendit avec", "lui rendit son salut avec"], // page 232
  ["Première partie/VII", "Vous avez vu la", "Vous avez lu la"], // page 236
  ["Première partie/VII", "de cassis, qu", "de cassis qu"], // page 238
  ["Première partie/VII", "obéissait, levait les bras", "obéissait, levait le bras"], // page 242
  ["Première partie/VII", "le quitta :\u2029— Tirez", "le quitta.\u2029— Tirez"], // page 242
  ["Première partie/VII", "avoir dîné chez Boisrenard", "avoir dîné avec Boisrenard"], // page 245
  ["Première partie/VII", "dominatrice, irrésistible, le", "dominatrice, irrésistible le"], // page 248
  ["Première partie/VII", "il arriver ?\u2029Certes", "il arriver !\u2029Certes"], // page 248
  ["Première partie/VII", "écrasait maintenant. « Il", "écrasait maintenant : « Il"], // page 249
  ["Première partie/VII", "moindres bruits : le", "moindres bruits ; le"], // page 254
  ["Première partie/VII", "leurs leçons, en", "leurs leçons en"], // page 255
  ["Première partie/VII", "la tête. « Quand", "la tête : « Quand"], // page 255
  ["Première partie/VII", "ses impressions.\u2029— Ça", "ses impressions :\u2029— Ça"], // page 259
  ["Première partie/VIII", "le timbre et", "le timbre, et"], // page 267
  ["Première partie/VIII", "recevoir, un appel de", "recevoir, un rappel de"], // page 277
  ["Première partie/VIII", "y eût du", "y eût eu du"], // page 277
  ["Première partie/VIII", "air gaillard ce", "air gaillard, ce"], // page 278
  ["Première partie/VIII", "voiles déployées, blanches", "voiles déployées blanches"], // page 280
  ["Première partie/VIII", "Rien ne la calmait", "Rien ne le calmait"], // page 282
  ["Première partie/VIII", "un coup, le", "un coup le"], // page 284
  ["Première partie/VIII", "dit :\u2029— Maintenant, confessez", "dit :\u2029— Maintenant confessez"], // page 285
  ["Première partie/VIII", "se leva, et", "se leva et"], // page 285
  ["Première partie/VIII", "Je ne veux pas mourir", "Je ne veux point mourir"], // page 287
  ["Première partie/VIII", "comprit, et, poussant", "comprit, et poussant"], // page 288
  ["Première partie/VIII", "n’avait point trouvé", "n’avait pas trouvé"], // page 289
  ["Première partie/VIII", "restaient fixes sur lui", "restaient fixés sur lui"], // page 289
  ["Première partie/VIII", "là reparût, qui", "là reparût qui"], // page 290
  ["Première partie/VIII", "Une terreur confuse", "Une terreur, confuse"], // page 290
  ["Première partie/VIII", "serait fort avec", "serait fort, avec"], // page 292
  ["Première partie/VIII", "et sûrement !\u2029Et", "et sûrement.\u2029Et"], // page 292
  ["Première partie/VIII", "Paris il sera peut", "Paris il serait peut"], // page 296
  ["Première partie/VIII", "je veux vous dire", "je veux dire"], // page 296
  ["Première partie/VIII", "il murmura, à", "il murmura à"], // page 296
  ["Première partie/VIII", "devant une des choses", "devant une de ces choses"], // page 299
  ["Deuxième partie/I", "Duroy ?\u2029Elle redevint brusquement", "Duroy ?\u2029Elle devint brusquement"], // page 305
  ["Deuxième partie/I", "tombant à genoux", "tombant à ses genoux"], // page 305
  ["Deuxième partie/I", "fort perplexe :\u2029— Mais", "fort perplexe.\u2029— Mais"], // page 307
  ["Deuxième partie/I", "abord, puis à l", "abord, puis de l"], // page 309
  ["Deuxième partie/I", "jusqu’à mille", "jusqu’à cinq mille"], // page 312
  ["Deuxième partie/I", "la nouvelle même que", "la nouvelle que"], // page 313
  ["Deuxième partie/I", "Réfléchis, voyons, réfléchis", "Réfléchis, voyons ! réfléchis"], // page 314
  ["Deuxième partie/I", "cœur.\u2029Alors, elle", "cœur.\u2029Alors elle"], // page 315
  ["Deuxième partie/I", "t’en va pas", "t’en vas pas"], // page 316
  ["Deuxième partie/I", "très bien, au", "très bien au"], // page 317
  ["Deuxième partie/I", "leurs malles, après", "leurs malles après"], // page 317
  ["Deuxième partie/I", "épervier sur une proie", "épervier sur sa proie"], // page 321
  ["Deuxième partie/I", "Saint-Germain ; et", "Saint-Germain et"], // page 321
  ["Deuxième partie/I", "rapidité fiévreuse et", "rapidité fiévreuse, et"], // page 328
  ["Deuxième partie/I", "la réveilla.\u2029— Regarde", "la réveilla :\u2029— Regarde"], // page 331
  ["Deuxième partie/I", "et large, que", "et large que"], // page 331
  ["Deuxième partie/I", "montrant par place ses", "montrant par places ses"], // page 332
  ["Deuxième partie/I", "t-il, les", "t-il les"], // page 335
  ["Deuxième partie/I", "la trouvait de son", "la trouvait à son"], // page 336
  ["Deuxième partie/I", "répondit gaiement :\u2029— Oui", "répondit gaiement.\u2029— Oui"], // page 337
  ["Deuxième partie/II", "ancienne besogne en", "ancienne besogne, en"], // page 346
  ["Deuxième partie/II", "et quand il eut", "et quand elle eut"], // page 350
  ["Deuxième partie/II", "vases achetés, au", "vases achetés au"], // page 350
  ["Deuxième partie/II", "des notes, et", "des notes ; et"], // page 350
  ["Deuxième partie/II", "passages entiers, et", "passages entiers ; et"], // page 353
  ["Deuxième partie/II", "fermement que tous les", "fermement que les"], // page 355
  ["Deuxième partie/II", "par-là. Charles", "par-là, Charles"], // page 359
  ["Deuxième partie/II", "un mépris supérieur", "un mépris d’homme supérieur"], // page 360
  ["Deuxième partie/II", "fut flattée et", "fut flattée, et"], // page 360
  ["Deuxième partie/II", "cette irritation, qu", "cette irritation qu"], // page 360
  ["Deuxième partie/II", "Roy reprit avec", "Roy reprit, avec"], // page 360
  ["Deuxième partie/II", "il ajouta avec", "il ajouta, avec"], // page 360
  ["Deuxième partie/II", "perdus dans d’hallucination", "perdus dans l’hallucination"], // page 362
  ["Deuxième partie/II", "n\u0092’avait pas de bout", "n’avait pas de bout"], // page 364: a control character (U+0092) the transcription carries
  ["Deuxième partie/II", "mouvement sec et", "mouvement sec, et"], // page 366
  ["Deuxième partie/II", "de colère à", "de colère, à"], // page 367
  ["Deuxième partie/III", "témoin dans notre affaire", "témoin dans mon affaire"], // page 371
  ["Deuxième partie/III", "Georges :\u2029— Ainsi, je", "Georges :\u2029— Ainsi je"], // page 374
  ["Deuxième partie/III", "Tu sais, que", "Tu sais que"], // page 374
  ["Deuxième partie/III", "sais ?\u2029— Ça c", "sais ?\u2029— Ça, c"], // page 379
  ["Deuxième partie/III", "relations avec la Vie Française.\u2029Mme Walter", "relations avec la Vie française.\u2029Mme Walter"], // page 381
  ["Deuxième partie/III", "gens en costumes d", "gens en costume d"], // page 384
  ["Deuxième partie/III", "le reste de son corps", "le reste du corps"], // page 387
  ["Deuxième partie/III", "l’heure ! » L", "l’heure ? » L"], // page 388
  ["Deuxième partie/III", "qui sont, en", "qui sont en"], // page 390
  ["Deuxième partie/III", "en général, hommes", "en général hommes"], // page 390
  ["Deuxième partie/III", "levée aussi, celle", "levée aussi celle"], // page 391
  ["Deuxième partie/III", "s’embêter ceux", "s’embêter, ceux"], // page 393
  ["Deuxième partie/III", "plaisante.\u2029— Alors, c", "plaisante.\u2029— Alors c"], // page 399
  ["Deuxième partie/III", "Et puis, je", "Et puis je"], // page 399
  ["Deuxième partie/III", "la taille et", "la taille, et"], // page 399
  ["Deuxième partie/IV", "elles trouveraient ça une", "elles trouveraient cela une"], // page 408
  ["Deuxième partie/IV", "son émotion.\u2029George murmura", "son émotion.\u2029Georges murmura"], // page 413
  ["Deuxième partie/IV", "sa chair et", "sa chair, et"], // page 415
  ["Deuxième partie/IV", "veux que nous me", "veux que vous me"], // page 417
  ["Deuxième partie/IV", "moi.\u2029— Et l’ayant salué", "moi.\u2029Et l’ayant salué"], // page 420
  ["Deuxième partie/V", "du Conseil, que", "du Conseil que"], // page 431
  ["Deuxième partie/V", "avait ajouté : « La", "avait ajouté. « La"], // page 432
  ["Deuxième partie/V", "son mari, qui", "son mari qui"], // page 434
  ["Deuxième partie/V", "Elle déclara, lentement", "Elle déclara lentement"], // page 435
  ["Deuxième partie/V", "pain, et sans regarder personne, s’adressant", "pain, et, s’adressant"], // page 437
  ["Deuxième partie/V", "doute à ses douches", "doute à ces douches"], // page 438
  ["Deuxième partie/V", "quatre heures, il devait", "quatre heures il devait"], // page 438
  ["Deuxième partie/V", "Mais en rentrant à", "Mais en entrant à"], // page 439
  ["Deuxième partie/V", "par un excès de", "par un accès de"], // page 439
  ["Deuxième partie/V", "chaude, fatiguée mais", "chaude, fatiguée, mais"], // page 442
  ["Deuxième partie/V", "cette maison ? Et", "cette maison. Et"], // page 448
  ["Deuxième partie/V", "pied, et, violemment", "pied, et violemment"], // page 448
  ["Deuxième partie/V", "es grossier, que", "es grossier ! que"], // page 448
  ["Deuxième partie/V", "Elle reprit, d", "Elle reprit d"], // page 450
  ["Deuxième partie/V", "Puis il se mit à", "Puis il se remit à"], // page 452
  ["Deuxième partie/V", "Tu comprends l’affaire ? Tu comprends aussi", "Tu comprends aussi"], // page 452
  ["Deuxième partie/V", "là.\u2029Alors, elle", "là.\u2029Alors elle"], // page 453
  ["Deuxième partie/V", "qu’en vérité c", "qu’en réalité c"], // page 454
  ["Deuxième partie/V", "Oh ! Georges, je", "Oh ! Georges. Je"], // page 454
  ["Deuxième partie/V", "cheveu autour d’un bouton", "cheveu autour du bouton"], // page 455
  ["Deuxième partie/V", "dîner demain ? Il", "dîner demain. Il"], // page 457
  ["Deuxième partie/V", "chaise et elle le remit rapidement.\u2029Il voulait", "chaise et le remit rapidement. Il voulait"], // page 462
  ["Deuxième partie/V", "revint donc, flânant", "revint donc flânant"], // page 463
  ["Deuxième partie/VI", "prononça, comme parlant", "prononça, comme se parlant"], // page 469
  ["Deuxième partie/VI", "pour ça ?\u2029Puis", "pour ça.\u2029Puis"], // page 470
  ["Deuxième partie/VI", "Recevez, etc.Lamaneur.", "Recevez, etc. Lamaneur."], // page 471
  ["Deuxième partie/VI", "17, rue des Vosges.\n—", "17, rue des Vosges."], // page 471
  ["Deuxième partie/VI", "eût laissée ? Pourquoi", "eût laissée. Pourquoi"], // page 478
  ["Deuxième partie/VI", "es stupide, à", "es stupide à"], // page 480
  ["Deuxième partie/VI", "tu voudras.\u2029Il commença à", "tu voudras.\u2029Il recommença à"], // page 481
  ["Deuxième partie/VI", "de cette façon on", "de cette façon, on"], // page 481
  ["Deuxième partie/VI", "compromettre. Autrement, ça", "compromettre. Autrement ça"], // page 481
  ["Deuxième partie/VI", "de cinq cent mille", "de cinq cents mille"], // page 483
  ["Deuxième partie/VI", "homme hésita puis", "homme hésita, puis"], // page 484
  ["Deuxième partie/VI", "répondit :\u2029— Non, monsieur", "répondit :\u2029— Non monsieur"], // page 484
  ["Deuxième partie/VI", "des rentes, il", "des rentes il"], // page 484
  ["Deuxième partie/VI", "Madeleine rentrèrent fort tard", "Madeleine rentrèrent tard"], // page 485
  ["Deuxième partie/VII", "Laroche-Mathieu.\u2029Quand à", "Laroche-Mathieu.\u2029Quant à"], // page 487
  ["Deuxième partie/VII", "musée, sans s’occuper des", "musée, sans se préoccuper des"], // page 494
  ["Deuxième partie/VII", "n’ai pas pu", "n’ai pu"], // page 496
  ["Deuxième partie/VII", "en souriant, et les", "en souriant, les"], // page 501
  ["Deuxième partie/VII", "joué un peu plus", "joué un jeu plus"], // page 502
  ["Deuxième partie/VII", "pour enjeu ! Comment", "pour enjeu ? Comment"], // page 502
  ["Deuxième partie/VII", "prise dans des griffes", "prise dans tes griffes"], // page 509
  ["Deuxième partie/VII", "vague, cependant, naissant dans son esprit. Il répondit", "vague, cependant, naissait dans son esprit. Il répondit"], // page 509
  ["Deuxième partie/VII", "soie rose, elle", "soie rose elle"], // page 510
  ["Deuxième partie/VII", "près de lui et", "près de lui, et"], // page 512
  ["Deuxième partie/VII", "pourtant beau, à", "pourtant beau à"], // page 514
  ["Deuxième partie/VII", "soir même, avec", "soir même avec"], // page 515
  ["Deuxième partie/VII", "monde reconnut, en", "monde reconnut en"], // page 518
  ["Deuxième partie/VII", "en effet, que", "en effet que"], // page 518
  ["Deuxième partie/VIII", "et Suzanne, le", "et Suzanne le"], // page 520
  ["Deuxième partie/VIII", "Je vous jure", "Je vous le jure"], // page 522
  ["Deuxième partie/VIII", "elle dit d", "elle dit, d"], // page 523
  ["Deuxième partie/VIII", "salua, puis lui dit", "salua, puis il dit"], // page 527
  ["Deuxième partie/VIII", "— Eh bien, Monsieur le commissaire", "— Eh bien, monsieur le commissaire"], // page 527
  ["Deuxième partie/VIII", "s’effaça pour", "s’effaça, pour"], // page 528
  ["Deuxième partie/VIII", "presque dévêtue dans", "presque dévêtue, dans"], // page 532
  ["Deuxième partie/IX", "d’air agitaient les", "d’air agitait les"], // page 543
  ["Deuxième partie/IX", "vous enlèverai !\u2029Elle", "vous enlèverai.\u2029Elle"], // page 547
  ["Deuxième partie/IX", "ce qui arrivait", "ce qui lui arrivait"], // page 555
  ["Deuxième partie/IX", "Il demanda effaré :", "Il demeura effaré."], // page 556
  ["Deuxième partie/IX", "ne conserva point de", "ne conserva plus de"], // page 557
  ["Deuxième partie/IX", "était enfuie.\u2029Il tomba sur un", "était enfuie.\u2029Il tomba dans un"], // page 557
  ["Deuxième partie/IX", "un prêtre tout", "un prêtre, tout"], // page 560
  ["Deuxième partie/IX", "se souriaient. Ils", "se souriaient, ils"], // page 562
  ["Deuxième partie/X", "à sourire :\u2029— Parbleu", "à sourire.\u2029— Parbleu"], // page 566
  ["Deuxième partie/X", "main un besoin furieux de frapper.\u2029Il répéta", "main un furieux besoin de frapper. Il répéta"], // page 568
  ["Deuxième partie/X", "pleurant doucement.\u2029Il", "pleurant doucement :\u2029Il"], // page 569
  ["Deuxième partie/X", "de septembre, la", "de septembre la"], // page 570
  ["Deuxième partie/X", "rue Royale, un", "rue Royale un"], // page 571
  ["Deuxième partie/X", "à peu, il", "à peu il"], // page 572
  ["Deuxième partie/X", "cinquante mille ; et", "cinquante mille : et"], // page 580
  ["Deuxième partie/X", "discret de ses doigts", "discret de ces doigts"], // page 582
  ["Deuxième partie/X", "courir de longs frissons", "courir de légers frissons"], // page 582
  ["Deuxième partie/X", "s’approcha un", "s’approcha, un"], // page 582
];

/** The chapters as sections [{ label, paragraphs }], paragraphs as spacedWithBreaks gives them; `stats`, what was met. */
export function sectionsOf(pages) {
  if (pages.length !== PAGES.length) throw new Error(`${ID}: ${pages.length} pages, not ${PAGES.length}`);
  const stats = newStats();
  const policy = coquillePolicy(COQUILLES);
  const read = readPages(pages, { names: PAGES.map(([name]) => name), policy, stats });
  policy.check(ID);
  const met = new Set();
  const sections = [];
  let part = -1;
  let chapter = 0;
  for (const [p, { headings, paragraphs }] of read.entries()) {
    const name = PAGES[p][0];
    if (headings.length === 2) {
      if (part >= 0 && chapter !== PARTS[part].chapters) throw new Error(`${ID}: ${PARTS[part].label} has ${chapter} chapters`);
      part += 1;
      chapter = 0;
      if (headings[0] !== PARTS[part]?.heading) throw new Error(`${ID}: ${name} opens a part headed "${headings[0]}"`);
    } else if (headings.length !== 1 || part < 0) throw new Error(`${ID}: ${name}'s headings: ${headings.join(" / ")}`);
    chapter += 1;
    if (headings.at(-1) !== roman(chapter)) throw new Error(`${ID}: ${name} is headed "${headings.at(-1)}", not chapter ${roman(chapter)}`);
    let body = corrected(paragraphs, ERRATA, { id: ID, chapter: name.replace(/^Bel-Ami\//, ""), met });
    if (p === read.length - 1) {
      if (body.at(-1).text !== CLOSING) throw new Error(`${ID}: the text closes "${body.at(-1).text}"`);
      body = body.slice(0, -1);
    }
    // The notary's letterhead, set as verse by the transcription, is lines set apart.
    body = body.map((paragraph) => (paragraph.text.startsWith("Étude de Me Lamaneur\n") ? { ...paragraph, kind: "lines" } : paragraph));
    sections.push({ label: `${PARTS[part].label}, chapitre ${roman(chapter)}`, paragraphs: spacedWithBreaks(scenes(body, stats)) });
  }
  if (part !== PARTS.length - 1 || chapter !== PARTS[part].chapters) throw new Error(`${ID}: the novel ends in ${PARTS[part].label}, chapter ${chapter}`);
  checkErrata(ERRATA, met, ID);
  checkStats(stats, STATS, { id: ID });
  pinned(digestOf(sections), SECTIONS_SHA256, `${ID}: the Wikisource pages`);
  return { sections, stats };
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Bel-Ami",
  language: "fr",
  author: "Guy de Maupassant",
  category: "novels",
  yearLabel: "1885",
  description: "Ancien sous-officier sans le sou, Georges Duroy entre à la Vie française grâce à son camarade Forestier et, de maîtresse en mariage, se pousse dans le journalisme, la politique et la fortune jusqu'à épouser la fille de son patron.",
  books: [
    {
      title: TITLE,
      load: (helpers) => loadPages(helpers, { id: ID, root: ROOT, prefix: ROOT[0], pages: PAGES, leftOut: LEFT_OUT }),
      units: (pages, helpers) => {
        const { sections } = sectionsOf(pages);
        const units = maupassantUnits(sections, helpers, { id: ID, quotes: { reopened: REOPENED, closeBefore: CLOSE_BEFORE } });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

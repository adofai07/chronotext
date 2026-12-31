// Der goldne Topf, E. T. A. Hoffmann (1776–1822): "Der goldne Topf. Ein Mährchen aus der neuen Zeit", the tale in
// twelve Vigilien, first printed in the third volume of the Fantasiestücke in Callot's Manier (Bamberg: Kunz, 1814),
// here in the second, revised edition of the collection, the last of Hoffmann's lifetime and his final text:
// Fantasiestücke in Callot's Manier, Zweite, durchgesehene Auflage in zwei Theilen, Zweiter Theil, Bamberg: Kunz, 1819,
// pp. 79–228.
//
// Source: German Wikisource's transcription of that volume (scan on Commons: "Hoffmann Fantasiestücke in Callots Manier
// Bd.2 1819.pdf"), the page "Der goldne Topf" (revision 3433758) with the 149 Seite: pages it transcludes, every one
// proofread twice ("fertig", quality 4), read from the Wikimedia dump of 1 December 2026 (wsdump.mjs); the digest of
// every page's revision is pinned (PAGE's `revisions`). Edition: a proofread transcription of the author's final text
// in its old printing, which the German works prefer to a modern printing. The TextGrid Repository's keyed text
// (textgrid:q5vv.0, from Hoffmann's Poetische Werke, Berlin: Aufbau, 1963) was read as a second witness and is not
// used: it modernises the spelling and, collated with the transcription, departs from the 1819 print in about 35 words,
// where the scan agrees with the transcription ("Blumen" for "Bäume", "innersten" for "innigsten", "Faulmanns" for
// "Paulmanns", words added and left out). Gutenberg's #17362 is a 1913 popular edition that edits the text, and is not
// used.
//
// Measured against the scan: the transcription was collated word by word with the Internet Archive's OCR of the
// Bayerische Staatsbibliothek's copy of the same printing (archive.org 10926008bsb, MDZ bsb10926008) and with the keyed
// text above, and every place where either disagreed with it, and every word whose spelling or capital the OCR read
// otherwise, was read on the MDZ's page images; six pages drawn at random (pp. 103, 117, 139, 152, 196, 214; about
// 1,300 words) were read word by word and mark by mark. The transcription departs from the print in 12 places in about
// 29,000 words, about 0.4 in 1,000, each put right (ERRATA): two misread words ("aufgegangene" for "aufgehangene",
// "jeder Tag"), spellings modernised ("Lamentier’", "Königin", "Holunderbusch", "unwillkürlich"), the capitals of
// "schwarze Thor" (three times) and of the familiar "Dich", "Du" and "Deinetwegen" set otherwise. Its correction of the
// print's doubled "durch durch" (p. 196) is kept, as errata are. The pages drawn at random showed no other departure.
//
// Cleaning: de.wikisource's markup goes (its header, the bold of the headings, the letter-spacing the print uses for
// emphasis, the Antiqua of the Latin words, its one note). The print's spelling and punctuation stay ("Thor", "seyn",
// "wol", "Hr. Anselmus", "Conrektor", "Hofräthinn", "eilf"). Typography as the scans show it: the print quotes in
// guillemets pointing outwards, «…» (as at «Lamentir’ der Herr nicht so schrecklich in der Finsterniß …», p. 93), which
// the transcription keys as „…“ by the wiki's rules, so each is set back (`quotes`); the print's long dash, keyed as an
// en dash, is the em dash (`dashes`; printedDashes in die-waffen-nieder.mjs). The print's apostrophe is keyed curved.
//
// Left out: the half-title's numeral and title ("II. Der goldne Topf. Ein Mährchen aus der neuen Zeit."), the line that
// ends the tale ("Ende des Mährchens."), and the wiki's note. Nothing of the tale is left out.
//
// Sections: the twelve Vigilien, labelled with their headings as printed ("Erste Vigilie" … "Eilfte Vigilie", "Zwölfte
// Vigilie"). Each heading's argument, Hoffmann's own summary of the chapter set under it ("Die Unglücksfälle des
// Studenten Anselmus. Des Conrektors Paulmann Sanitätsknaster und die goldgrünen Schlangen."), opens its section as a
// passage of its own, whole (its blanks kept, keepBlanks), with a hard break after it. The print parts the last
// Vigilie's scenes with rules (pp. 224, 227: the vision of Atlantis between them): each is a scene break, and the
// passage after it opens after a hard break (`breakBefore`), which no merge crosses. Lindhorst's letter closes with its
// subscription on lines of their own ("Ew. Wohlgeboren", "ergebenster", "der Salamander Lindhorst", "p. t. Königl. geh.
// Archivarius."), joined to the letter, and its farewell ("Mit Achtung") stays with the sentence before it (KEPT).
//
// Passages: each Vigilie grouped scene by scene with storyUnits (bunte-steine.mjs), which cuts a sentence longer than a
// card at its clauses, joins a fragment too short for a passage to a neighbour, closes and reopens a quotation a
// passage cuts, and reads every passage back against the text, so that nothing is left out; it is grouped in „…“, as
// the transcription keys it, and every mark is set as the print's «…» after (the marks grouping adds included). The
// abbreviations the tale uses besides German's own ("geh. Archivarius", "Königl.", "u. dergl.") end no sentence
// (ABBREVIATIONS).

import { storyUnits } from "./bunte-steine.mjs";
import { errataFor } from "./die-elixiere-des-teufels.mjs";
import { withAbbreviations } from "./der-untertan.mjs";
import { proseBlock } from "../../lib/sources/prose-verse.mjs";
import { KEEP, keepBlanks, keptOnce, printedDashes, sceneBlocks, unglue, wsParagraphs, wsWikitext } from "./die-waffen-nieder.mjs";

const ID = "der-goldne-topf";

/** The work's page at the revision the dump holds, and the digest of the revisions of it and the pages it transcludes. */
export const PAGE = { title: "Der goldne Topf", revid: 3433758, revisions: "d9d7100b83a92f44b7ec878f6c99e09516b410952b054c0b060e5fd5eab32531" };

/** The twelve Vigilien, as the print heads them. */
export const LABELS = ["Erste", "Zweite", "Dritte", "Vierte", "Fünfte", "Sechste", "Siebente", "Achte", "Neunte", "Zehnte", "Eilfte", "Zwölfte"].map((n) => `${n} Vigilie`);

/** Abbreviations the tale uses that German's own list lacks: no sentence ends after them. */
export const ABBREVIATIONS = new Set(["geh", "königl", "dergl"]);

/**
 * Errata, [as transcribed, as the 1819 print has it], each read on the MDZ's page images (bsb10926008; the print's
 * pages): see the header.
 */
export const ERRATA = [
  // Words the transcription misreads.
  ["als ertönten die Blüthen wie aufgegangene Kristallglöckchen", "als ertönten die Blüthen wie aufgehangene Kristallglöckchen"], // p. 88
  ["während der Arbeit jeder Tag einen Speziesthaler", "während der Arbeit jeden Tag einen Speziesthaler"], // p. 101
  // Spellings the transcription modernises.
  ["„Lamentier’ der Herr nicht", "„Lamentir’ der Herr nicht"], // p. 93
  ["die zuletzt als Königin herrschte", "die zuletzt als Königinn herrschte"], // p. 109
  ["Himmelfahrtstage unter dem Holunderbusch hörte", "Himmelfahrtstage unter dem Hollunderbusch hörte"], // p. 173
  ["mußte er zuweilen unwillkürlich an Veronika denken", "mußte er zuweilen unwillkührlich an Veronika denken"], // p. 184
  // Capitals the print sets otherwise.
  ["in Dresden durchs Schwarze Thor", "in Dresden durchs schwarze Thor"], // p. 81
  ["Gelächters am Schwarzen Thor.", "Gelächters am schwarzen Thor."], // p. 83
  ["der Hexe vom Schwarzen Thore entgegen", "der Hexe vom schwarzen Thore entgegen"], // p. 112
  ["wenn ich Dich nicht wiedersehe, dich nicht habe", "wenn ich Dich nicht wiedersehe, Dich nicht habe"], // p. 120
  ["siehst du plötzlich in der Ferne", "siehst Du plötzlich in der Ferne"], // p. 161
  ["Der Vater ist deinetwegen heute", "Der Vater ist Deinetwegen heute"], // p. 165
];

/**
 * The share of passages that may open in lower case (the corpus tests' limit for this work): the clauses a sentence
 * longer than a card is cut at, after a colon or a semicolon ("daß wir ihr Antlitz zu schauen wähnen"), 4 of 654.
 */
export const START_LIMIT = 0.007;

/** The print's marks set back (see the header), as often as the text has each. */
const EXPECTED = { dashes: 633, quotes: 512 };

/** The heading over the tale (its numeral in the collection, its title and subtitle), and the line that ends it. */
const TITLE_DIV = /<div style="text-align: center;">'''II\.'''<br>\s*'''Der goldne Topf\.'''<br>\s*'''Ein Mährchen aus der neuen Zeit\.'''<\/div>/;
const END_DIV = '<div style="text-align: center;">Ende des Mährchens.</div>';
/** A Vigilie's heading and its argument, centred over the chapter. */
const HEADING_DIV = /<div style="text-align: center;">'''([^'<]+?) Vigilie\.'''<br\s*\/?>\s*'''([\s\S]+?)'''<\/div>/g;
/** U+E060 (private use): opens a Vigilie's heading while the wikitext is read. */
const HEAD = "\uE060";

/** The subscription of Lindhorst's letter, which the print sets on lines of their own: each joins the letter. */
export const CLOSING = ["Ew. Wohlgeboren", "ergebenster", "der Salamander Lindhorst", "p. t. Königl. geh. Archivarius."];
/**
 * Blanks no passage is cut at (keepBlanks in die-waffen-nieder.mjs): the letter's farewell, which ends its last
 * paragraph, stays with the sentence before it, so that the subscription closes the letter's passage.
 */
export const KEPT = [["Hörensagen kennen.", "Mit Achtung"]];

/**
 * The tale's wikitext as sections [{ label, scenes }] (sceneBlocks in die-waffen-nieder.mjs), each Vigilie one, its
 * argument a paragraph of its own before its first, with the errata and the print's dashes made (`counts`).
 */
export function vigilien(wikitext, counts) {
  const start = wikitext.indexOf("{{BlockSatzStart}}");
  const end = wikitext.indexOf("== Anmerkungen (Wikisource)==");
  if (start < 0 || end < start) throw new Error(`${ID}: the text is not one block`);
  let body = wikitext.slice(start + "{{BlockSatzStart}}".length, end);
  for (const [pattern, what] of [
    [TITLE_DIV, "the heading over the tale"],
    [END_DIV, "the line that ends the tale"],
    ["::Ew. Wohlgeboren", "the letter's first closing line"],
  ]) {
    const found = typeof pattern === "string" ? body.split(pattern).length - 1 : (body.match(new RegExp(pattern.source, "g")) ?? []).length;
    if (found !== 1) throw new Error(`${ID}: ${what} found ${found} times, not once`);
  }
  body = body.replace(TITLE_DIV, "").replace(END_DIV, "").replace("::Ew. Wohlgeboren", "{{Right|Ew. Wohlgeboren}}");
  const heads = [];
  body = body.replace(HEADING_DIV, (_, ordinal, argument) => {
    heads.push({ label: `${ordinal} Vigilie`, argument: argument.replace(/<\/?tt>/g, "").replace(/\s+/g, " ").trim() });
    return `\n\n${HEAD}${heads.length - 1}\n\n`;
  });
  if (JSON.stringify(heads.map((h) => h.label)) !== JSON.stringify(LABELS)) throw new Error(`${ID}: the headings read ${JSON.stringify(heads.map((h) => h.label))}`);
  const made = errataFor(ERRATA, ID);
  const used = [];
  const read = (text) => keepBlanks(printedDashes(made.apply(text), counts), KEPT, used);
  const paragraphs = wsParagraphs(body, { what: ID, templates: { idt: () => "", idt2: () => "" } });
  const sections = [];
  let run = null;
  for (const paragraph of paragraphs) {
    const k = paragraph.text.startsWith(HEAD) ? Number(paragraph.text.slice(1)) : -1;
    if (k >= 0) {
      if (paragraph.kind !== "prose" || paragraph.text !== `${HEAD}${k}`) throw new Error(`${ID}: a heading inside a paragraph: "${paragraph.text.slice(0, 60)}"`);
      if (k !== sections.length) throw new Error(`${ID}: heading ${k} out of order`);
      run = { label: heads[k].label, argument: heads[k].argument, paragraphs: [] };
      sections.push(run);
      continue;
    }
    if (!run) throw new Error(`${ID}: text before the first Vigilie: "${paragraph.text.slice(0, 60)}"`);
    run.paragraphs.push(paragraph);
  }
  const out = sections.map(({ label, argument, paragraphs: list }) => {
    // The rule after each Vigilie but the last (the wiki's {{Linie}}) parts the chapters: no scene break of its own.
    while (list.at(-1)?.kind === "break") list.pop();
    const scenes = sceneBlocks(list, read, { closing: label === LABELS.at(-1) ? CLOSING : [], what: `${ID}: ${label}` });
    // The argument is a passage of its own, whole: a scene before the chapter's, its blanks kept (KEEP).
    return { label, scenes: [[proseBlock(read(argument).replaceAll(" ", KEEP))], ...scenes] };
  });
  made.check();
  keptOnce(KEPT, used, ID);
  return out;
}

/** The print's guillemets for the transcription's „…“, counted in `counts`. */
const guillemets = (text, counts) =>
  text.replace(/[„“]/g, (mark) => {
    counts.quotes = (counts.quotes ?? 0) + 1;
    return mark === "„" ? "«" : "»";
  });

/** The work's units: each Vigilie grouped scene by scene with storyUnits (bunte-steine.mjs), its marks set as printed. */
export function workUnits(wikitext, helpers) {
  const counts = {};
  const sections = vigilien(wikitext, counts);
  for (const key of Object.keys(EXPECTED)) if (key !== "quotes" && (counts[key] ?? 0) !== EXPECTED[key]) throw new Error(`${ID}: ${counts[key] ?? 0} ${key} set as printed, not ${EXPECTED[key]}`);
  const bound = withAbbreviations(helpers, ABBREVIATIONS);
  const quoted = {};
  const units = sections.flatMap(({ label, scenes }) =>
    unglue(storyUnits(scenes, bound, { section: label, what: ID })).map((unit) => {
      const set = (text) => guillemets(text, quoted);
      const own = guillemets(unit.text.slice((unit.opens ?? "").length, unit.text.length - (unit.closes ?? "").length), counts);
      return { ...unit, text: set(unit.opens ?? "") + own + set(unit.closes ?? ""), ...(unit.opens ? { opens: set(unit.opens) } : {}), ...(unit.closes ? { closes: set(unit.closes) } : {}) };
    }),
  );
  if (counts.quotes !== EXPECTED.quotes) throw new Error(`${ID}: ${counts.quotes} quotation marks set as the print's, not ${EXPECTED.quotes}`);
  return units;
}

export default {
  id: ID,
  title: "Der goldne Topf",
  englishTitle: "The Golden Pot",
  language: "de",
  author: "E. T. A. Hoffmann",
  category: "novels",
  yearLabel: "1814",
  description:
    "Der ungeschickte Student Anselmus verliebt sich in Dresden in eine goldgrüne Schlange im Holunderbusch, die Tochter des Archivarius Lindhorst, der in Wahrheit ein verbannter Salamander aus Atlantis ist, und gewinnt sie beim Abschreiben geheimnisvoller Handschriften gegen die Ränke eines alten Äpfelweibs und die bürgerlichen Hoffnungen der Konrektorstochter Veronika.",
  books: [
    {
      title: "Der goldne Topf",
      load: () => wsWikitext(PAGE.title, PAGE),
      units: (wikitext, helpers) => {
        const units = workUnits(wikitext, helpers);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

// La Religieuse, Denis Diderot (written in 1760 and revised to 1782, circulated in Grimm's manuscript Correspondance
// littéraire from 1780 to 1782; first printed by Buisson, Paris, 1796).
//
// Source: Project Gutenberg #28827 (https://www.gutenberg.org/ebooks/28827, released 15 May 2009, updated 5 January
// 2021, produced by Laurent Vogel and the Online Distributed Proofreading Team from the page images of the
// Bibliothèque nationale de France on Gallica), the file fetchText caches as .cache/gutenberg/28827.txt, pinned by its
// SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs); the ebook's HTML, pinned too, gives the œ the .txt
// writes as "oe" (restoreLigatures, scripts/works/fr/jacques-le-fataliste.mjs). The printing is the Œuvres complètes de
// Diderot edited by Jules Assézat (Paris, Garnier frères, 1875), tome V: the 1796 text, which Assézat read against a
// copy of the manuscript for its first pages. Edition: the standard old printing of the text Diderot left; the
// manuscript-based texts exist only in modern editions whose editors' work is protected. Passages read against the
// scan of the volume on Wikimedia Commons (Diderot - Œuvres complètes, éd. Assézat, V.djvu, pp. 49, 98 and 136) agree
// with it word for word.
//
// What is taken: Suzanne Simonin's memoir to the marquis de Croismare, from "La réponse de M. le marquis de Croismare"
// to the postscript's "Mais c'est naturellement et sans artifice.", with the few lines in which its fictitious editor
// says where the memoir breaks off ("Ici les Mémoires de la sœur Suzanne sont interrompus…", in small type: a paragraph
// on a line of its own here, and the memoir after it starts a line again). Left out: the transcribers' heading line, Assézat's "Notice préliminaire", his notes and the variants he
// records (the calls in the text go), and the "Préface-annexe" the volume sets after the novel: Grimm's account of 1770
// of the hoax played on Croismare, with the letters exchanged, which is not the novel.
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—); French spacing is set on every paragraph as it is read (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F
// before ; ! ? » and after «, U+00A0 before :, and a space on each side of a dash, U+00A0 after one that opens a line
// or follows punctuation). Quotations as the corpus reads them: the one paragraph that reopens with « a quotation the
// one before leaves open carries it on with the guillemet de suite instead (REOPENED).
//
// Sections: the memoir has no parts or chapters, so its passages are cited by the stage of the story they fall in, the
// passages divided into five equal runs: Début, Première partie, Milieu, Dernière partie, Fin (TALE_STAGES.fr in
// scripts/lib/corpus-rules.mjs). The print parts its scenes with a row of asterisks, 36 times (the last pages, after
// the memoir breaks off, are notes Suzanne set down to be written up, each after a row): no passage runs across one,
// and the passage after it opens after a hard break (`breakBefore`), which no merge crosses (reviewable in
// scripts/lib/review.mjs).
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per scene, which groups with groupCut
// (scripts/lib/sources/long-sentences.mjs) as groupProse does after cutting each sentence longer than a card at its
// clauses, after a comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour.
// Nothing of the novel is left out: the module throws if anything would be, and each passage is read back against the
// text, character by character, which proves that nothing is lost, repeated or changed. The only characters a passage
// may add are the guillemets grouping sets where it cuts a quotation, with their narrow no-break space, recorded as its
// `opens` and `closes`.

import { TALE_STAGES } from "../../lib/corpus-rules.mjs";
import { applyErrata, closeLeftOpen, dropFootnotes, loadWithHtml, restoreLigatures } from "./jacques-le-fataliste.mjs";
import { carriedSections, groupSection, readWork } from "./madame-bovary.mjs";

const ID = "la-religieuse";
const TITLE = "La Religieuse";
const GUTENBERG = 28827;
const SHA256 = "9e73b4464013c7bc0f8f0b4acccfae1348a36de2213cbfe6a8ce29baa6c61629";
/** The ebook's HTML: where its footnotes end, and the ligature the .txt writes as "oe". */
const HTML = {
  url: "https://gutenberg.pglaf.org/cache/epub/28827/pg28827-images.html",
  name: "fr/gutenberg/pg28827-images.html",
  sha256: "aaaf99af2366212e6e0405ed6af96c569fb1b2b2c922c308844257bc02a6d7d6",
};

/** The novel's heading, after Assézat's notice, and its last words, before the Préface-annexe. */
const HEADING = "LA RELIGIEUSE";
const LAST = "Mais c'est naturellement et sans artifice.";
/** What the text ends before: a line set after it, so that the last heading has an end to look for. */
const END = "\u0000END";
/** How many words take œ from the HTML, in the novel. */
const LIGATURES = 304;
/** A row of asterisks, the print's scene break, as the transcription sets it. */
const ASTERISKS = /^[ \t]*\*(?:[ \t]+\*){4}[ \t]*$/gm;
/** The scene breaks. */
const BREAKS = 36;
/** How many paragraphs reopen with « a quotation the one before leaves open, carried on with the guillemet de suite. */
const REOPENED = 1;
/** How many quotations the print leaves open where its narration takes up again, closed there (closeLeftOpen). */
const CLOSED = 0;

/** The blocks set apart, by their first line: the editor's word where Suzanne's memoir breaks off, set in small type. */
const INTERRUPTION = "Ici les Mémoires de la sœur Suzanne sont interrompus";
const SET_APART = new Map([[`${INTERRUPTION}; ce qui suit ne`, "prose"]]);

/** [the transcription's text, the text read, how many times]. */
const ERRATA = [];

/** The novel's paragraphs, in reading order, as one section. */
export function sectionsOf({ text, html }) {
  const start = text.indexOf(`\n${HEADING}\n\n\nLa réponse`);
  if (start < 0 || !text.includes(LAST)) throw new Error(`${ID}: the novel's heading or its last words are not found`);
  // Assézat's notes on the novel follow it in the file, after the Préface-annexe: their calls go.
  let body = dropFootnotes(text.slice(start, text.indexOf(LAST) + LAST.length), html, { id: ID, endnotes: true }).text;
  body = applyErrata(restoreLigatures(body, html, { id: ID, expected: LIGATURES }), ERRATA, ID);
  const rows = body.match(ASTERISKS)?.length ?? 0;
  if (rows !== BREAKS) throw new Error(`${ID}: ${rows} rows of asterisks, not ${BREAKS}`);
  // A row of asterisks becomes a blank line, which readWork reads as the wider space of a scene break; no other wider
  // space parts two paragraphs.
  body = body.replace(/\n(?:[ \t]*\n){2,}/g, "\n\n").replace(ASTERISKS, "");
  const sections = readWork(`${body}\n\n\n${END}\n`, { id: ID, volume: `Gutenberg #${GUTENBERG}`, headings: [{ lines: [HEADING], label: TITLE }], end: [END], setApart: SET_APART, breaks: BREAKS });
  // The editor's word, in small type, starts a line of its own, and so does the memoir after it.
  const { paragraphs } = sections[0];
  const i = paragraphs.findIndex((p) => typeof p !== "symbol" && p.text.startsWith(INTERRUPTION));
  if (i < 0 || typeof paragraphs[i + 1] === "symbol") throw new Error(`${ID}: the editor's word is not found`);
  paragraphs[i].before = "\n";
  paragraphs[i + 1].before = "\n";
  return sections;
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Nun",
  language: "fr",
  author: "Denis Diderot",
  category: "novels",
  yearLabel: "1796 / 1875",
  description: "Enfant illégitime que sa famille veut oublier, Suzanne Simonin est forcée de prendre le voile et raconte au marquis de Croismare ses souffrances dans trois couvents, de la persécution de Longchamp aux avances de la supérieure d'Arpajon.",
  books: [
    {
      title: TITLE,
      load: (helpers) => loadWithHtml(helpers, { id: ID, gutenberg: GUTENBERG, sha256: SHA256, html: HTML }),
      units: (source, helpers) => {
        const sections = sectionsOf(source);
        const closed = closeLeftOpen(sections[0].paragraphs);
        if (closed.length !== CLOSED) throw new Error(`${ID}: ${closed.length} quotations closed where the narration takes up again, not ${CLOSED}:\n${closed.join("\n")}`);
        const [{ paragraphs }] = carriedSections(sections, { id: ID, reopened: REOPENED });
        const units = groupSection(paragraphs, helpers, { id: ID, section: TITLE }).map(({ section, ...unit }, i, all) => ({ section: TALE_STAGES.fr[Math.floor((i * TALE_STAGES.fr.length) / all.length)], ...unit }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

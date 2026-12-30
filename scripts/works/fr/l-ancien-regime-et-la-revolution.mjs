// L'Ancien Régime et la Révolution, Alexis de Tocqueville (Paris, Michel Lévy frères, June 1856).
//
// Source: Project Gutenberg #54339, "L'ancien régime et la révolution" (released 10 March 2017, updated 23 October 2024,
// produced by Clarity, Christian Boissonnas and the Online Distributed Proofreading Team from the Internet Archive's
// images), the file fetchText caches as .cache/gutenberg/54339.txt, pinned by its SHA-256 (gutenbergText in
// scripts/lib/sources/gutenberg.mjs). Its title page reads "Deuxième édition … Paris, Michel Lévy frères, libraires-
// éditeurs … 1856": the edition of the year the book appeared, in Tocqueville's lifetime, rather than the posthumous
// text of the Œuvres complètes (1866). The transcription gives œ as the print does, and its producers mended a few
// printer's slips (their note says so). A few words were read against archive.org's scan of the same printing
// (lancienrgimeetla00tocq): they agree.
//
// What is taken: Tocqueville's Avant-propos, the three books (5, 12 and 8 chapters) and his Appendice on the pays
// d'états and the Languedoc, from "Le livre que je publie en ce moment" to "devenir et rester les maîtres.". Left
// out: the transcribers' note, the title pages and half-titles, each chapter's heading (the chapter becomes its
// section) and its title set under it ("Jugements contradictoires qui sont portés sur la Révolution à sa naissance."),
// the "FIN." after the Appendice, the author's two footnotes with their calls, and his Notes after the text (some
// fifty notes keyed to the pages, with the documents he quotes in them), as the catalog leaves out notes, the
// author's own among them; and the table of contents.
//
// Cleaning, typography only: the transcription's _underscores_ for italics go; French spacing is set on every
// paragraph as it is read (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0
// before :, and a space on each side of a dash). The line of Tartuffe the print sets apart (Livre II, chapitre IX) is
// a line of its own. The transcription sets one chapter's heading in small letters
// ("Chapitre XI.") where the print, like every other, has capitals (LAYOUT). A paragraph that reopens with « a
// quotation the one before leaves open carries it on with the guillemet de suite instead (REOPENED).
//
// Sections: "Avant-propos", "Livre premier, chapitre premier" … "Livre III, chapitre VIII", "Appendice", the print's
// books and chapters as French cites them.
//
// Grouping: groupSection (scripts/works/fr/madame-bovary.mjs) per chapter, read with readTocqueville
// (scripts/works/fr/de-la-democratie-en-amerique.mjs), which groups with groupCut (scripts/lib/sources/long-sentences.mjs)
// as groupProse does after cutting each sentence longer than a card at its clauses, after a comma where no ; or : will
// do; a fragment too short for a passage of its own joins a neighbour. Nothing of the work is left out: the module
// throws if anything would be, and each passage is read back against the text, character by character, which proves
// that nothing is lost, repeated or changed. The only characters a passage may add are the guillemets grouping sets
// where it cuts a quotation, with their narrow no-break space, recorded as its `opens` and `closes`.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { applyEntries, readTocqueville } from "./de-la-democratie-en-amerique.mjs";
import { carriedSections, groupSection } from "./madame-bovary.mjs";

const ID = "l-ancien-regime-et-la-revolution";
const GUTENBERG = 54339;
const SHA256 = "672b733ea09de9f4325adeb6074d78c4804c836bc2d214d593c9d6725aeebfdf";
const TITLE = "L'Ancien Régime et la Révolution";

/** The heading the transcription sets in small letters, as the print sets it. [text, read, times]. */
const LAYOUT = [["\nChapitre XI.\n", "\nCHAPITRE XI.\n", 1]];
/** The blocks set in from the margin that are text, by their first line, and how each is read: the line of Tartuffe. */
const QUOTED = new Map([["Et, tel que l'on le voit, il est bon gentilhomme.", "lines"]]);
/** Paragraphs that reopen with « a quotation the one before leaves open. */
const REOPENED = 0;

/** The work as [label, paragraphs] in reading order. */
export function sectionsOf(raw) {
  const volume = `Gutenberg #${GUTENBERG}`;
  const text = applyEntries(raw.replace(/\r\n?/g, "\n"), LAYOUT, { id: ID, what: volume });
  const sections = readTocqueville(text, {
    id: ID,
    volume,
    prefix: "",
    ranges: [[["AVANT-PROPOS."], ["FIN."]]],
    named: new Map([
      ["AVANT-PROPOS.", "avant-propos"],
      ["APPENDICE.", "appendice"],
    ]),
    quoted: QUOTED,
    notes: "numbered",
  });
  return carriedSections(sections, { id: ID, reopened: REOPENED }).map(({ label, paragraphs }) => [label, paragraphs]);
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Old Regime and the Revolution",
  language: "fr",
  author: "Alexis de Tocqueville",
  category: "history-documents",
  yearLabel: "1856",
  description:
    "Des droits féodaux à la centralisation, de la tutelle administrative aux gens de lettres, Tocqueville montre que la Révolution est sortie de l'Ancien Régime qu'elle a détruit, et pourquoi elle a éclaté en France.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = sectionsOf(text).flatMap(([section, paragraphs]) => groupSection(paragraphs, helpers, { id: ID, section }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

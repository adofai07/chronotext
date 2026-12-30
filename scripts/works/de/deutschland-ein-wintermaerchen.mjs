// Deutschland. Ein Wintermährchen, Heinrich Heine (1797–1856): the poem in twenty-seven Caput, as it closes the "Neue
// Gedichte", Hamburg: Hoffmann und Campe, 1844, pp. 277–421, its first printing, with Heine's Vorwort from the separate
// edition of the same year ("Deutschland. Ein Wintermährchen", Hamburg: Hoffmann und Campe, 1844, pp. V–XII), which
// the Neue Gedichte do not have.
//
// Source: German Wikisource, read from the Wikimedia dump of 1 December 2026 (scripts/lib/sources/wsdump.mjs):
// "Deutschland. Ein Wintermährchen" at revision 3468889 and "Deutschland. Ein Wintermährchen (Vorwort)" at revision
// 3468890 (REVISIONS), each with its transcluded Seite: pages, every one validated (quality 4): 144 pages of the Neue
// Gedichte's scans (p. 278, the blank back of the half-title, is not transcluded) and the preface's 8. The list of
// pages and their revisions is pinned by its SHA-256 besides. Edition: the Neue Gedichte text is the poem as it
// appeared first, which the separate edition, printed for the censors, varies and cuts (its Caput III has no stanzas on
// the eagle of the Aachen post-house sign, its Caput XIX none on King Ernst August of Hanover, its Caput XVIII calls
// the eagle "the known" one where this text has "the Prussian"); the Vorwort, written for the separate edition, is
// Heine's own and goes first, as there. The DTA's transcription of the separate edition (heine_wintermaehrchen_1844)
// and its import of an earlier state of this Wikisource text (heine_wintermaehrchen1_1844) were read against it, word
// by word, to find the places to look at on the scans. Gutenberg's text (6079) comes from Projekt Gutenberg-DE and
// names no edition.
//
// Cleaning: the dump's wikitext rendered by cleanDeWikitext (the header box, the line numbers Wikisource sets in each
// Caput, the centring and letter-spacing templates and the italics for the print's spaced type go); the print's
// spelling and punctuation stay ("Göttinn", "seyn", "Brod", "Douanièrs", "einandermahl", the "wir wir" of Caput I, the
// apostrophe of "Die hundertköpfige Hyder’;", and the "Den ****" the print sets for a name it leaves out). Wikisource
// sets the print's dashes as en dashes, as its editorial rules for the text say: each is the em dash it is (DASH).
// Errata (REVISIONS' `errata`), each read on the scan: a dash the transcription keys as a hyphen ("gesprochen —", Caput
// IV, p. 295); in the Vorwort a comma it leaves out ("genießen, und", p. VII) and a spelling it modernises ("Ergebniß",
// p. XII).
//
// Left out: the poem's title and subtitle over Caput I ("Deutschland." "Ein Wintermährchen."), and the Wikisource
// pages' editorial notes. Kept: the line Heine sets under the title, "Geschrieben im Januar 1844.", at the head of
// Caput I, and the Vorwort's place, date and signature, on lines of their own.
//
// Sections: "Vorwort", then the poem's twenty-seven parts as the print heads them, "Caput I" to "Caput XXVII".
//
// Passages: the Vorwort grouped as prose by storyUnits (bunte-steine.mjs, through groupBlocks, which reads every
// passage back against the text); each Caput's quatrains by groupVerses (scripts/lib/chunker.mjs, bound to German), as
// martin-fierro.mjs groups its sextains: a passage is mostly two stanzas (VERSES), one where two would come to more
// than a card should hold, and keeps going to the end of a sentence, each stanza on its lines and stanzas set apart as
// the print sets them ("\n\n", the work's joiner too, so that a merge keeps them apart). A speech that runs over
// several stanzas opens each with „ again, as the print sets it, and closes once at its end: a passage that ends inside
// one closes it with “, and one that starts inside one without that mark opens it with „ (`opens`, `closes`;
// balanceStanzas).

import { curlyUnpaired } from "../../lib/corpus-rules.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { cleanDeWikitext, expandWork } from "../../lib/sources/wsdump.mjs";
import { storyUnits } from "./bunte-steine.mjs";
import { errataFor, scenesOf } from "./die-elixiere-des-teufels.mjs";

const ID = "deutschland-ein-wintermaerchen";

/**
 * The share of passages that may end inside a sentence (check-book's --cut-limit, the corpus tests' limit for this
 * work): two of 323 do. The Vorwort's sentence on the Elsass and Lothringen runs over a card with no ; or : in it, and
 * is cut after a comma; and in Caput XII the wolf's speech runs on from one stanza into the next, which opens with the
 * print's „ again, so that a passage must end before it (balanceStanzas): 0.62%.
 */
export const CUT_LIMIT = 0.007;
/**
 * The share of passages that may open in lower case (the corpus tests' limit for this work): the passage after the
 * Vorwort's cut ("aus seiner Erniedrigung retten, …"), 1 of 323 (0.31%).
 */
export const START_LIMIT = 0.004;

/**
 * The two Wikisource pages, at their pinned revisions, with the SHA-256 of the [title, revid] pairs of each page and
 * its transcluded Seite: pages (expandWork's `revisions`), and the errata each needs, [as read, as printed].
 */
export const REVISIONS = {
  preface: {
    title: "Deutschland. Ein Wintermährchen (Vorwort)",
    revid: 3468890,
    pages: 8,
    sha256: "6e61ca8155862567b27ed63eaafe40d9dfe247f7b591c16a80f33b5997b990b4",
    errata: [
      ["Hochachtung der Censur genießen und in", "Hochachtung der Censur genießen, und in"],
      ["sind das Ergebnis dieser", "sind das Ergebniß dieser"],
    ],
  },
  poem: {
    title: "Deutschland. Ein Wintermährchen",
    revid: 3468889,
    pages: 144,
    sha256: "1cc6cbf8ba8f66dc55bb444789436e687fa97f76e2b67b5c3eee5464f9775e37",
    errata: [["Sein großes „Halt!“ gesprochen -", "Sein großes „Halt!“ gesprochen —"]],
  },
};

/**
 * groupVerses' budgets for the quatrains (before the language's scale): a passage takes a second stanza where the first
 * comes to less than `min` and the two to no more than `max`, so that most passages are two stanzas.
 */
const VERSES = { min: 200, max: 320 };

/** How many en dashes each page sets for the print's em dash (DASH). */
const DASHES = { preface: 3, poem: 134 };
/** The poem's title and subtitle, left out, and the line under them, kept at the head of Caput I. */
const TITLE = ["Deutschland.", "Ein Wintermährchen."];
export const WRITTEN = "Geschrieben im Januar 1844.";
/** The Vorwort's heading, and its place and date and its signature, each a line of its own. */
const PREFACE = "Vorwort.";
const SIGNED = ["Hamburg, d. 17. Sept. 1844.", "Heinrich Heine."];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI", "XXVII"];

/** A page's text between Wikisource's {{BlockSatzStart}} and {{BlockSatzEnd}}, rendered, its dashes set (DASH). */
function rendered(wikitext, key) {
  const start = wikitext.indexOf("{{BlockSatzStart}}");
  const end = wikitext.indexOf("{{BlockSatzEnd}}");
  if (start < 0 || end < start) throw new Error(`${ID}: ${key} has no {{BlockSatzStart}} … {{BlockSatzEnd}}`);
  const text = cleanDeWikitext(wikitext.slice(start, end));
  // DASH: the print's em dash, which Wikisource's rules for the text key as an en dash; no figures stand around one.
  const dashes = text.match(/–/g)?.length ?? 0;
  if (dashes !== DASHES[key] || /\d–|–\d/.test(text)) throw new Error(`${ID}: ${key} sets ${dashes} en dashes, not ${DASHES[key]}`);
  return text.replaceAll("–", "—");
}

/** A Wikisource page and its Seite: pages, expanded from the dump at the pinned revisions. */
async function expanded({ title, revid, pages, sha256 }) {
  const work = await expandWork(title, { revid, minQuality: 4 });
  if (work.pages.length !== pages) throw new Error(`${ID}: "${title}" transcludes ${work.pages.length} pages, not ${pages}`);
  pinned(work.revisions, sha256, `${ID}: the pages of "${title}"`);
  return work.wikitext;
}

/** The two pages' wikitext, { preface, poem }. */
export async function loadWork() {
  return { preface: await expanded(REVISIONS.preface), poem: await expanded(REVISIONS.poem) };
}

/** The Vorwort as one scene for storyUnits: its paragraphs, then its place and date and its signature as lines. */
export function readPreface(wikitext) {
  const made = errataFor(REVISIONS.preface.errata, `${ID}: Vorwort`);
  const blocks = rendered(wikitext, "preface").split(/\n\n+/).map((block) => made.apply(block.replace(/\n/g, " ")));
  made.check();
  if (blocks[0] !== PREFACE || blocks.slice(-2).join("|") !== SIGNED.join("|")) throw new Error(`${ID}: the Vorwort reads ${blocks[0]} … ${blocks.slice(-2).join(" / ")}`);
  const scenes = scenesOf(
    blocks.slice(1).map((text, i, all) => ({ text, line: i >= all.length - SIGNED.length })),
    (block) => block,
    `${ID}: Vorwort`,
  );
  if (scenes.length !== 1) throw new Error(`${ID}: the Vorwort reads as ${scenes.length} scenes`);
  return scenes;
}

/** The poem as [{ label, stanzas }], each stanza its lines joined with "\n"; Caput I opens with the line WRITTEN. */
export function readPoem(wikitext) {
  const made = errataFor(REVISIONS.poem.errata, `${ID}: poem`);
  const blocks = rendered(wikitext, "poem").split(/\n\n+/).map((block) => made.apply(block));
  made.check();
  if (blocks.slice(0, 3).join("|") !== [...TITLE, WRITTEN].join("|")) throw new Error(`${ID}: the poem opens "${blocks.slice(0, 3).join(" / ")}"`);
  const out = [];
  for (const block of blocks.slice(3)) {
    const lines = block.split("\n").map((line) => line.trim());
    const heading = /^Caput ([IVX]+)\.$/.exec(lines[0]);
    if (heading) {
      out.push({ label: `Caput ${heading[1]}`, stanzas: [] });
      lines.shift();
    }
    if (!out.length || lines.length !== 4 || lines.some((line) => !line)) throw new Error(`${ID}: a stanza of ${lines.length} lines: "${block.slice(0, 60)}"`);
    out.at(-1).stanzas.push(lines.join("\n"));
  }
  if (out.map((caput) => caput.label).join() !== ROMAN.map((n) => `Caput ${n}`).join()) throw new Error(`${ID}: the parts are ${out.map((caput) => caput.label).join(", ")}`);
  out[0].stanzas.unshift(WRITTEN);
  return out;
}

/**
 * How many „ … “ quotations are open after `stanza`, from `open` before it: a „ opens one, except the „ that opens a
 * stanza while a quotation is open, which carries a speech on from the stanza before (the print opens each stanza of
 * a speech with it), and “ closes one.
 */
function openAfter(stanza, open) {
  let depth = open;
  for (const { 0: mark, index } of stanza.matchAll(/[„“]/g)) {
    if (mark === "“") depth = Math.max(0, depth - 1);
    else if (!(index === 0 && depth > 0)) depth++;
  }
  return depth;
}

/**
 * A Caput's stanzas grouped by groupVerses into units, each passage's quotations paired. A stanza that carries a speech
 * on, opening with the print's „ again, always opens a passage, since a passage holding it after another stanza of the
 * speech would hold a „ that closes nowhere: the stanzas are grouped in runs, each run from one such stanza to the
 * next. A passage that ends inside a speech closes it (`closes`), and one that starts inside a speech without the
 * print's „ opens it (`opens`).
 */
export function balanceStanzas(stanzas, groupVerses, where) {
  const runs = [];
  let open = 0;
  for (const stanza of stanzas) {
    if (!runs.length || (open > 0 && stanza.startsWith("„"))) runs.push([]);
    runs.at(-1).push(stanza);
    open = openAfter(stanza, open);
  }
  if (open) throw new Error(`${where}: a speech is open at the end`);
  return runs.flatMap((run) =>
    groupVerses(run.map((text, i) => ({ verse: i + 1, text })), { joiner: "\n\n", ...VERSES }).map(({ from, to, text }) => {
      const before = open;
      for (const stanza of run.slice(from - 1, to)) open = openAfter(stanza, open);
      if (before > 1 || open > 1) throw new Error(`${where}: a quotation inside another runs over a cut: "${text.slice(0, 60)}"`);
      const opens = before && !text.startsWith("„") ? "„" : "";
      const closes = open ? "“" : "";
      const unit = { text: `${opens}${text}${closes}`, ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
      if (curlyUnpaired(unit.text, "de")) throw new Error(`${where}: a passage with its quotation marks unpaired: "${unit.text.slice(0, 80)}"`);
      return unit;
    }),
  );
}

/** The work's units: the Vorwort's, each joined to the one before with a space, then each Caput's. */
export function workUnits({ preface, poem }, helpers) {
  const prose = storyUnits(readPreface(preface), helpers, { section: "Vorwort", what: ID }).map((unit, i) => (i > 0 && unit.joinBefore === undefined ? { ...unit, joinBefore: " " } : unit));
  const verse = readPoem(poem).flatMap(({ label, stanzas }) => balanceStanzas(stanzas, helpers.groupVerses, `${ID}: ${label}`).map((unit) => ({ section: label, ...unit })));
  return [...prose, ...verse];
}

export default {
  id: ID,
  title: "Deutschland. Ein Wintermärchen",
  englishTitle: "Germany. A Winter's Tale",
  language: "de",
  author: "Heinrich Heine",
  category: "plays-epics",
  yearLabel: "1844",
  description: "Im November 1843 reist der Dichter aus dem Pariser Exil über Aachen, Köln und den Teutoburger Wald nach Hamburg, spottet über Preußen, Zensur und Kirche, träumt im Kyffhäuser vom Kaiser Rotbart und schaut am Ende im Nachtstuhl der Göttin Hammonia die Zukunft Deutschlands.",
  // Stanzas stay apart when passages are joined.
  joiner: "\n\n",
  books: [
    {
      title: "Deutschland. Ein Wintermärchen",
      load: () => loadWork(),
      units: (raw, helpers) => workUnits(raw, helpers),
    },
  ],
};

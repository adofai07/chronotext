// Kritik der reinen Vernunft, Immanuel Kant (1724–1804): "Critik der reinen Vernunft", Riga: Johann Friedrich Hartknoch,
// 1781, the first edition (the A text), whole: the dedication to Freiherr von Zedlitz, the preface, the introduction,
// the Elementarlehre (Aesthetik and Logik, its Analytik and Dialectik) and the Methodenlehre.
//
// Source: the Deutsches Textarchiv's TEI file kant_rvernunft_1781 (double-keyed from the print), read from its
// core-corpus Wissenschaft ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256, the file pinned
// besides (TEI_SHA256). Its XML is CC BY-SA 4.0, credited (`credit`); the text itself is in the public domain.
// Edition: the first edition of 1781. Kant's final text is the second edition of 1787 (the B text), which rewrote the
// preface, the introduction, the deduction of the categories and the paralogisms; but its only old printings are in
// Fraktur, which no transcription of an old printing renders, and the corpus reads no Fraktur by OCR. So the work
// ships in the A text, the earlier edition by the author, labelled with its year (yearLabel "1781").
//
// Cleaning: _dta.mjs applies the German works' spelling rule (ſ becomes s, the small e over a vowel ä, ö or ü, a word
// broken at a line's end joined) and takes the DTA's corrections (`<corr>` over `<sic>`) and the letters it supplies
// where the copy has lost them; the print's spelling and punctuation stay ("Critik", "Erkentniß", "iederzeit",
// "Princip", "Transscendental", "seyn", "gnug"), and so do the Latin words it sets in
// Antiqua ("a priori", "mundus intelligibilis"). The apostrophe is the curved one ("Princip’s"). A word the DTA's
// copy has lost to a damaged margin is filled (TEI_FIXES: "so läßt sich verstehen", p. 26, its trace read on the page
// image and the word the later editions print), and the colon the DTA supplies where the copy has lost it ("vor dem
// Regressus liegen:") follows its word with no space. A footnote goes with the space the print sets before its call
// where the call stands before a stop ("verborgen *),"; withoutNoteSpaces).
//
// The antinomies: the print sets each of the four conflicts of the transcendental ideas across facing pages, the
// thesis with its proof and the remark on it on the left, the antithesis with its proof and remark on the right, each
// column running on over the next spread, under one heading over both pages ("Die Antinomie / der reinen Vernunft.",
// "Erster Widerstreit / der transscendentalen Ideen."). The DTA keys the pages in their order, column by column, linked
// page to page; the module reads each conflict as Kant's argument runs: the left column whole, then the right
// (antinomies), each paragraph the print carries over to the column's next page joined again, under the heading of the
// two pages read as one ("Die Antinomie der reinen Vernunft. Erster Widerstreit der transscendentalen Ideen").
//
// Left out: the title page, the contents and Kant's footnotes (the README's rule for every footnote, the author's own
// among them). Nothing of the text is left out.
//
// Sections: the dedication ("Zueignung", which the print sets without a heading), the preface and the introduction,
// then every division as the print heads it, labelled by its own heading, which names the division it belongs to ("Der
// Transscendentalen Aesthetik Erster Abschnitt. Von dem Raume"; "Der Antinomie der reinen Vernunft Siebenter
// Abschnitt. Critische Entscheidung des cosmologischen Streits der Vernunft mit sich selbst"), the full stop at its end
// dropped; a heading that does not (a number, "Beweis.", "Erläuterung.", "Thesis.", the introduction's parts) after the
// heading over it, joined with a comma ("Einleitung, I. Idee der Transscendental-Philosophie"; "B. Zweyte Analogie.
// Grundsatz der Erzeugung, Beweis"; "…, Thesis, Beweis"). The tables of the judgments, the categories, the principles
// and of Nothing, and the lists Kant numbers, are set line by line, as the print sets them. A rule the print sets
// between two parts of a division is a scene break.
//
// Passages: each section grouped with storyUnits (bunte-steine.mjs), which cuts a sentence longer than a card at its
// clauses (after a comma where no ; or : will do), joins a fragment too short for a passage to a neighbour, keeps a
// line of a table whole and reads every passage back against the text, so that nothing is left out. The lines the
// dedication sets apart are joined to the paragraph they belong to: the address and the salutation to its first, the
// closing formula, the date and Kant's signature to its last. Kant's "transsc." ("die transsc. Deduction") and "no."
// ("(no. 1)") end no sentence (ABBREVIATIONS), nor does the "ꝛc." of "das zehnte ꝛc. Jahrhundert" (KEPT).

import { pinned } from "../../lib/sources/pin.mjs";
import { dtaTei, sections, teiDocument } from "./_dta.mjs";
import { wordsAtBreaks } from "./_line-breaks.mjs";
import { storyUnits } from "./bunte-steine.mjs";
import { curlyApostrophes } from "./die-elixiere-des-teufels.mjs";
import { keepBlanks, keptOnce, sceneBlocks, unglue } from "./die-waffen-nieder.mjs";

const ID = "kritik-der-reinen-vernunft";
/**
 * The share of passages that may end inside a sentence (check-book's --cut-limit, the corpus tests' limit for this
 * work): Kant's periods run on for half a page and more, clause after clause, and where one has no ; or : to cut it
 * at, it is cut at a comma: 60 of the 3,851 passages; and the print ends two divisions without a full stop ("…wenn man
 * Natur nennt", "…Wahrheit fest zusetzen"): 62 in all (1.61%).
 */
export const CUT_LIMIT = 0.017;
export const DTA_DIR = "kant_rvernunft_1781";
export const TEI_SHA256 = "f8d03b20a73ac1ccd9e8e64afaa109f7ef5e1b42eb509ab8926e9d1635f5c8fe";

/**
 * Replacements made in the TEI file before it is read, [as the file has it, as read]: a word its copy has lost (p. 26),
 * and the blank before the colon the DTA supplies where its copy has lost it (p. 513), which the stop follows its word
 * without.
 */
export const TEI_FIXES = [
  ['<gap quantity="2" unit="chars"/> laͤßt ſich verſtehen', "ſo laͤßt ſich verſtehen"],
  ["Regreſſus liegen <supplied>:</supplied>", "Regreſſus liegen<supplied>:</supplied>"],
];

/** A footnote, whole (no footnote holds another). */
const NOTE = String.raw`<note\b[^>]*>(?:(?!<\/note>)[\s\S])*<\/note>`;

/**
 * The TEI file with the blank the print sets before a footnote's call taken out where the call stands before a stop
 * ("verborgen *),", "im Raume *)."), which the note leaves before the stop when it goes; returns the file and how many
 * it took out (NOTE_SPACES).
 */
export function withoutNoteSpaces(xml) {
  let count = 0;
  const out = xml.replace(new RegExp(`\\s+(${NOTE})(?=[.,;:!?)])`, "g"), (_, note) => (count++, note));
  return { xml: out, count };
}
/** The blanks before a footnote's call before a stop (pp. 10, 344). */
const NOTE_SPACES = 2;

/**
 * Words Kant shortens with a full stop that ends no sentence, though a capital or a figure follows it: "transsc."
 * ("die transsc. Deduction", "im transsc. Verstande") and "no." ("(no. 1)").
 */
export const ABBREVIATIONS = new Set(["transsc", "no"]);

/** The language's helpers with the book's abbreviations added to every grouping and sentence split. */
const withAbbreviations = (helpers) => ({
  ...helpers,
  groupProse: (paragraphs, options = {}) => helpers.groupProse(paragraphs, { ...options, sentences: { abbreviations: ABBREVIATIONS, ...options.sentences } }),
  splitSentences: (text, options = {}) => helpers.splitSentences(text, { abbreviations: ABBREVIATIONS, ...options }),
});

/**
 * Blanks no passage is cut at (keepBlanks in die-waffen-nieder.mjs): an "ꝛc." that stands for the ordinals Kant leaves
 * out before the noun they number ("das fünfte, das zehnte ꝛc. Jahrhundert", p. 843).
 */
const KEPT = [["das zehnte ꝛc.", "Jahrhundert"]];

/** The pages of the four antinomies, first and last (the DTA's facsimile numbers), each spread two columns. */
const ANTINOMY_PAGES = [456, 491];

/** The end of the element that opens at `start` (an opening tag of `name`), nested ones of the same name included. */
function elementEnd(xml, start, name) {
  const re = new RegExp(`<(/?)${name}\\b[^>]*?(/?)>`, "g");
  re.lastIndex = start;
  let depth = 0;
  for (let m = re.exec(xml); m; m = re.exec(xml)) {
    if (m[2]) continue;
    depth += m[1] ? -1 : 1;
    if (depth === 0) return m.index + m[0].length;
  }
  throw new Error(`${ID}: a <${name}> never closed`);
}

/**
 * The TEI file with the antinomies read as Kant's argument runs (see the header): for each conflict, its pages (from
 * the one with the "Widerstreit" heading to the next such), the left pages' text in order and then the right pages',
 * each without the divisions the DTA wraps a page in, a paragraph the print carries over to the column's next page
 * joined again (the DTA's `prev`), a footnote carried over (a paragraph holding nothing but its rest) dropped, and the
 * heading of the two facing pages as one ("Die Antinomie" "der reinen Vernunft." …). Each heading inside a column
 * ("Thesis.", "Beweis.", "Anmerkung …") opens a division of its own.
 */
export function antinomies(xml) {
  const pages = [];
  for (const m of xml.matchAll(/<div n="8" xml:id="f0(\d{3})"[^>]*>/g)) {
    const n = Number(m[1]);
    if (n < ANTINOMY_PAGES[0] || n > ANTINOMY_PAGES[1]) continue;
    pages.push({ n, start: m.index, end: elementEnd(xml, m.index, "div") });
  }
  if (pages.length !== ANTINOMY_PAGES[1] - ANTINOMY_PAGES[0] + 1 || pages.some((page, i) => page.n !== ANTINOMY_PAGES[0] + i)) throw new Error(`${ID}: the antinomies' pages are not ${ANTINOMY_PAGES.join("–")}`);
  const conflicts = [];
  for (const page of pages) {
    const inner = xml.slice(page.start, page.end);
    if (/Widerſtreit<\/head>/.test(inner)) conflicts.push([]);
    conflicts.at(-1).push(inner);
  }
  if (conflicts.length !== 4) throw new Error(`${ID}: ${conflicts.length} antinomies, not 4`);
  const out = conflicts.map((spreads) => {
    // The spread's heading: the left page's two lines, each finished by the right page's.
    const heads = (page) => [...page.matchAll(/<head (?:xml:id|prev)="[^"]+">([\s\S]*?)<\/head>/g)].map((m) => m[1]);
    const [l1, l2] = heads(spreads[0]);
    const [r1, r2] = heads(spreads[1]);
    if (!l1 || !l2 || !r1 || !r2) throw new Error(`${ID}: an antinomy's heading is not on its first two pages`);
    const column = (k) =>
      spreads
        .filter((_, i) => i % 2 === k)
        .map((page) =>
          page
            .replace(/<head (?:xml:id|prev)="[^"]+">[\s\S]*?<\/head>/g, "")
            .replace(/<p>\s*<note\b[\s\S]*?<\/note>\s*<\/p>/g, "")
            .replace(/<\/?div\b[^>]*>/g, ""),
        )
        .join("")
        // A paragraph carried over: its parts joined at the page's last line, which the DTA ends with its line break
        // either inside the paragraph or after it.
        .replace(/(<lb\/>\s*)?<\/p>((?:\s|<lb\/>|<fw\b[^>]*>[\s\S]*?<\/fw>)*)<p prev="#[^"]+"(?: xml:id="[^"]+")?>/g, (_, lb, between) => `${lb ?? ""}${/<lb\/>/.test(lb ?? "") ? "" : "<lb/>"}${between.replace(/<lb\/>/g, "")}`);
    const divided = (text) =>
      text
        .split(/(?=<head>)/)
        .filter((piece) => piece.replace(/<[^>]+>|\s/g, ""))
        .map((piece) => {
          if (!piece.startsWith("<head>")) throw new Error(`${ID}: an antinomy's column opens with text under no heading`);
          return `<div n="10">${piece}</div>`;
        })
        .join("");
    const left = column(0);
    const right = column(1);
    if (/ prev="/.test(left + right)) throw new Error(`${ID}: a paragraph carried over is not joined`);
    return `<div n="9"><head>${l1}<lb/> ${r1}<lb/> ${l2}<lb/> ${r2}</head>${divided(left)}${divided(right)}</div>`;
  });
  return xml.slice(0, pages[0].start) + out.join("") + xml.slice(pages.at(-1).end);
}

/** A heading as a label: on one line, without its full stop at the end. */
const headingText = (heading) => curlyApostrophes(heading.replace(/\s+/g, " ").trim().replace(/\s*\.$/, ""));

/** Headings that name no division of their own, read after the heading over them. */
const GENERIC = /^(?:II\. Anmerkung zur Antithesis\.?|[IVX]+\.?|[A-C]\.|Beweis(?: dieser ersten Analogie)?\.?|Thesis\.?|Antithesis\.?|Erläuterung\.?|Vorläufige Erinnerung\.?|Schlüsse aus (?:obigen|diesen) Begriffen\.?)$/;
/** The introduction's heading, which its parts' labels name. */
const INTRODUCTION = "Einleitung.";
/** The two top divisions, which no label under them names (every heading under them names its own). */
const TOP = /^(?:Critik der reinen Vernunft\. I\. Transscendentale Elementarlehre|II\. Transscendentale Methodenlehre)\.?$/;

/**
 * A run's label from the headings over it (see the header); `column` names the antinomy's column a "Beweis." follows
 * ("Thesis", "Antithesis"), so that its two proofs are told apart.
 */
function labelOf(path, column) {
  const heads = path.filter((heading) => !TOP.test(heading.replace(/\s+/g, " ").trim()));
  // The text a top division opens with, before its first part (the Methodenlehre's).
  if (!heads.length) return path.length ? headingText(path.at(-1)) : null;
  const last = heads.length - 1;
  let k = last;
  while (k > 0 && (GENERIC.test(heads[k].trim()) || heads[k - 1].trim() === INTRODUCTION)) k--;
  const parts = heads.slice(k).map(headingText);
  if (column && /^Beweis$/.test(parts.at(-1))) parts.splice(-1, 0, column);
  return parts.join(", ");
}

/**
 * A run's blocks as paragraphs for sceneBlocks (die-waffen-nieder.mjs): prose, lines set apart (the dedication's
 * address, salutation, date and signature), a table or a numbered list as verse (each item, and each heading over
 * the items, a line of its own), a printed rule as a break.
 */
function paragraphsOf(blocks, what) {
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (block.kind === "break") {
      out.push({ kind: "break", text: "" });
      continue;
    }
    if (block.kind !== "p") throw new Error(`${what}: a ${block.kind} block`);
    const text = curlyApostrophes(block.text.replace(/\s+/g, " ").trim());
    // A table: its items, with the short lines over them that head the table and its groups.
    const startsTable = (j) => {
      for (; j < blocks.length && blocks[j].kind === "p" && blocks[j].tag === "p" && blocks[j].text.trim().length < 45; j++);
      return j < blocks.length && blocks[j].tag === "item" && j > i - 1;
    };
    if (block.tag === "item" || (block.tag === "p" && text.length < 45 && startsTable(i))) {
      const lines = [];
      let j = i;
      for (; j < blocks.length && blocks[j].kind === "p" && (blocks[j].tag === "item" || (blocks[j].tag === "p" && blocks[j].text.trim().length < 45 && startsTable(j))); j++) {
        lines.push(curlyApostrophes(blocks[j].text.replace(/\s+/g, " ").trim()));
      }
      out.push({ kind: "verse", text: lines.join("\n") });
      i = j - 1;
      continue;
    }
    out.push({ kind: block.tag === "p" ? "prose" : "line", text });
  }
  return out;
}

/** The dedication's last lines, under its last paragraph: joined to it. */
const DEDICATION_CLOSING = ["Ew. Excellenz", "Königsberg den 29sten Merz 1781.", "unterthäniggehorsamster Diener Immanuel Kant."];

/** The book as sections [{ label, paragraphs }] in reading order (see the header). */
export function critique(xml) {
  pinned(xml, TEI_SHA256, `${ID}: ${DTA_DIR}`);
  let fixed = xml;
  for (const [from, to] of TEI_FIXES) {
    if (fixed.split(from).length !== 2) throw new Error(`${ID}: "${from}" is not in the TEI file once`);
    fixed = fixed.replace(from, to);
  }
  const spaced = withoutNoteSpaces(fixed);
  if (spaced.count !== NOTE_SPACES) throw new Error(`${ID}: ${spaced.count} blanks before a footnote's call taken out, not ${NOTE_SPACES}`);
  const doc = teiDocument(wordsAtBreaks(antinomies(spaced.xml)), { milestones: "break" });
  if (doc.stats.strayHyphens) throw new Error(`${ID}: ${doc.stats.strayHyphens} words broken across two blocks`);
  if (doc.stats.gaps) throw new Error(`${ID}: ${doc.stats.gaps} gaps left in the text`);
  const out = [];
  const add = (label, paragraphs) => {
    if (!paragraphs.some((p) => p.kind !== "break")) return;
    if (out.at(-1)?.label === label) out.at(-1).paragraphs.push(...paragraphs);
    else {
      if (out.some((section) => section.label === label)) throw new Error(`${ID}: the section "${label}" twice`);
      out.push({ label, paragraphs });
    }
  };
  for (const run of sections(doc.front)) {
    if (run.type === "contents") continue;
    if (run.type === "dedication" || (!run.path.length && out.at(-1)?.label === "Zueignung")) {
      add("Zueignung", paragraphsOf(run.blocks, `${ID}: Zueignung`).map((p) => ({ ...p, kind: p.kind === "prose" && run.type === "dedication" ? "line" : p.kind })));
      continue;
    }
    const label = labelOf(run.path, null);
    if (label !== "Vorrede") throw new Error(`${ID}: front matter under ${JSON.stringify(run.path)}`);
    add(label, paragraphsOf(run.blocks, `${ID}: ${label}`));
  }
  let column = null;
  for (const run of sections(doc.body)) {
    const last = run.path.at(-1)?.trim() ?? "";
    if (/^(?:Thesis|Antithesis)\.$/.test(last)) column = last.slice(0, -1);
    else if (!/^Beweis\.$/.test(last)) column = null;
    const label = labelOf(run.path, column);
    if (!label) {
      if (run.blocks.some((block) => block.kind !== "break")) throw new Error(`${ID}: text under no heading`);
      continue;
    }
    add(label, paragraphsOf(run.blocks, `${ID}: ${label}`));
  }
  return out.map((section) => {
    // A break at a section's start or end parts nothing.
    const paragraphs = section.paragraphs.filter((p, i, list) => p.kind !== "break" || (list.slice(0, i).some((q) => q.kind !== "break") && list.slice(i + 1).some((q) => q.kind !== "break") && list[i - 1].kind !== "break"));
    return { ...section, paragraphs };
  });
}

export default {
  id: ID,
  title: "Kritik der reinen Vernunft",
  englishTitle: "Critique of Pure Reason",
  language: "de",
  author: "Immanuel Kant",
  category: "history-documents",
  yearLabel: "1781",
  description:
    "Kant fragt, wie synthetische Urteile a priori möglich sind, findet in Raum und Zeit die Formen der Anschauung und in den Kategorien die des Verstandes, und zeigt, wie sich die Vernunft in Paralogismen, Antinomien und Gottesbeweisen verstrickt, wo sie die Grenzen möglicher Erfahrung überschreitet.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DTA_DIR}` },
  books: [
    {
      title: "Critik der reinen Vernunft",
      load: () => dtaTei("kernWissenschaft", DTA_DIR),
      units: (xml, helpers) => {
        const used = [];
        const read = (text) => keepBlanks(text, KEPT, used);
        const units = critique(xml).flatMap(({ label, paragraphs }) =>
          unglue(storyUnits(sceneBlocks(paragraphs, read, { closing: label === "Zueignung" ? DEDICATION_CLOSING : [], what: `${ID}: ${label}` }), withAbbreviations(helpers), { section: label, what: ID })),
        );
        keptOnce(KEPT, used, ID);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

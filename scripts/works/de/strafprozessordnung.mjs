// Strafprozeßordnung: Germany's code of criminal procedure, enacted as the Reichs-Strafprozeßordnung of 1 February
// 1877 (RGBl. 1877 S. 253, in force since 1 October 1879), newly promulgated by the Bekanntmachung of 7 April 1987
// (BGBl. I S. 1074, 1319), in its current consolidated text: from the courts' jurisdiction through the investigation,
// the trial, appeals, the reopening of proceedings, the victim's part, the special proceedings and the enforcement of
// sentences to the protection of data.
//
// Licence: statutes are amtliche Werke, free of copyright (§ 5 Abs. 1 UrhG), and government edicts, which the US does
// not protect either. gesetze-im-internet.de, the Federal Ministry of Justice's and the Federal Office of Justice's
// service, publishes no licence; the work's `credit` names it, as the corpus does every official source.
//
// Source: gesetze-im-internet.de's XML (https://www.gesetze-im-internet.de/stpo/xml.zip, BJNR006290950.xml, DTD
// gii-norm 1.01), read with scripts/works/de/_gii.mjs and pinned by its build (BUILD: builddate 20261228215510 and the
// SHA-256 of the XML), kept as .cache/gii/stpo-20261228215510.zip: GII serves only its latest build, and a download of
// another fails loudly instead of changing the book. Its Stand: "Neugefasst durch Bek. v. 7.4.1987 I 1074, 1319;
// zuletzt geändert durch Art. 1 G v. 30.11.2026 I Nr. 360", with the change of Art. 22 Abs. 13 G v. 22.12.2026 I Nr.
// 429 already in the text ("textlich nachgewiesen"). It is the only consolidation of the law there is, made by juris
// for the Ministry, which calls it "nicht amtlich" (only the Bundesgesetzblatt is authentic): the current text, as the
// statutes are taken, and born digital, so no scan stands behind it to measure.
//
// What is kept: every unit in force, in the order of the law, under the headings of its Bücher and Abschnitte, each
// unit headed by its label and title as GII gives them ("§ 1 Anwendbarkeit des Gerichtsverfassungsgesetzes"), each
// Absatz, list item and line a line of its own ("(1) …", "1. …", "a) …"). Left out, as juris's furniture rather than
// the law (lawUnits in _gii.mjs, giiLaw below): the Inhaltsübersicht, the "Anhang EV" notes on the Unification Treaty,
// footnotes and the text GII marks <noindex>, the Stand lines, the ten units that read only "(weggefallen)" (DROPPED),
// the nine Absätze and items inside units still in force that read only "(weggefallen)", and the heading of the
// Zweites Buch's Dritter Abschnitt, "(weggefallen)", with no unit under it.
//
// Typography: GII keys the print's „…“ as straight quotation marks (the oaths of §§ 64 and 65: „Ich schwöre es, so
// wahr mir Gott helfe“); they are set back, pair by pair within each line (giiTypography). Nothing else is changed.
//
// Sections: one per Abschnitt, cited with its Buch ("Erstes Buch, Erster Abschnitt: Sachliche Zuständigkeit der
// Gerichte", "Erstes Buch, Abschnitt 4a: Gerichtliche Entscheidungen"), or per Buch where it has no Abschnitte
// ("Viertes Buch: Wiederaufnahme eines durch rechtskräftiges Urteil abgeschlossenen Verfahrens"): 44. GII keys
// Abschnitt 4a and 4b a level below the Vierter Abschnitt, which they follow as its equals in the law; they are read
// as Abschnitte (stpoLevel). Every heading of the structure is also a line of the text, set once before the first unit
// under it, its designation and its title on lines of their own as the print sets them ("Erstes Buch" / "Allgemeine
// Vorschriften" / "Erster Abschnitt" / "Sachliche Zuständigkeit der Gerichte"), so that a section's first passage
// opens as the law does.
//
// Passages: each section is grouped by groupStatute (scripts/works/ko/_lawgo.mjs) bound to German, which cuts between
// units where it can, then before an Absatz, then between the items of a list (ITEM and FIRST_ITEM in _gii.mjs: "1.",
// "1a.", "a)", "aa)"; an Absatz's "(1)" is none), into passages near the German budgets; a unit's heading and the
// headings above it stay with its text, a line that introduces a list stays with the list, and a passage ends on a
// sentence or clause, or on an item of a list (PASSAGE_END). A line longer than a card is cut at its sentences, by the
// German rules with the abbreviations the statutes use (STATUTE_ABBREVIATIONS: "ABl. L 283", "BGBl. I", "Nrn."), and a
// sentence longer than CLAUSE_PIECE at its clauses (statuteSentences: after ; or :, else after a comma, else before
// und, oder or sowie), so that no passage runs past a card; no passage ends on an abbreviation (ABBREVIATION_END). The
// law's sentences run long (the catalogue of offences of § 100a, the data rules of the Achtes Buch), so some passages
// end inside a sentence (CUT_LIMIT), most of them the lead-in of a list too long to share a card with it ("…wenn
// Gegenstand der Untersuchung" / "1. eine Straftat des Friedensverrats…"), and open in lower case (START_LIMIT). A
// passage that would repeat another word for word is joined to a neighbour or cut again with it (uniqueUnits), so that
// every passage of the work is unique.
//
// The reader of a federal statute (giiLaw, giiSections, headingLines, statuteUnits, uniqueUnits and the rules around
// them) is exported for verwaltungsverfahrensgesetz and for the Grundgesetz's book of grundgesetz-und-verfassungen,
// which group the same way.

import { sentenceEndFor } from "../../lib/corpus-rules.mjs";
import { scaled } from "../../lib/languages.mjs";
import { repeatKey } from "../../lib/repeats.mjs";
import { clausePoints } from "../../lib/sources/long-sentences.mjs";
import { groupStatute } from "../ko/_lawgo.mjs";
import { FIRST_ITEM, ITEM, REPEALED_LINE, giiZip, lawUnits, parseGii, unitLabel } from "./_gii.mjs";

const ID = "strafprozessordnung";

// ── The federal statutes of gesetze-im-internet.de, grouped (shared with verwaltungsverfahrensgesetz and with the
//    Grundgesetz's book of grundgesetz-und-verfassungen) ─────────────────────────────────────────────────────────

/**
 * The words a full stop never ends a sentence after in the statutes, beyond the German rules' own
 * (scripts/lib/chunker.mjs: Abs., Nr., Ziff., lit., vgl., bzw., a single letter as in "S. 1" or "i. V. m."): the
 * Amtsblatt and the Bundesgesetzblatt the laws cite ("ABl. L 283", "BGBl. I S. 1"), Buchst. and Nrn., and the
 * abbreviated words of the old constitutions' tables and references ("Reuß ält. Linie", "Bundesgesetzbl. vom Jahre
 * 1870", "resp.", "Gr. v. Bismarck", and "u.s.w." inside a sentence: "des Aufsichts- u.s.w. Dienstes").
 */
export const STATUTE_ABBREVIATIONS = ["abl", "bgbl", "buchst", "nrn", "ält", "jüng", "bundesgesetzbl", "resp", "gr", "u.s.w"];

/**
 * Where a passage of a German statute may end: on a sentence or a clause, as anywhere in the corpus (sentenceEndFor in
 * scripts/lib/corpus-rules.mjs), or on an item of a list, which a law writes without a stop ("1. natürliche Personen,"):
 * a passage whose last line opens as an item does (`item`, ITEM of _gii.mjs for the federal statutes). For the corpus
 * tests' OWN_ENDINGS and `node scripts/check-book.mjs <id> --lang=de --ends=<PASSAGE_END.source>`.
 */
export const passageEnd = (item = ITEM) => new RegExp(`(?:${sentenceEndFor("de").source})$|(?:^|\\n)${item.source.slice(1)}[^\\n]*$`, "u");
export const PASSAGE_END = passageEnd(ITEM);

/**
 * An abbreviation at a passage's end, which no passage may end on: those the statutes use (STATUTE_ABBREVIATIONS, and
 * the German rules' Abs., Nr., Art., Dr. …) and a single letter ("S.", "d. J."), but a list's label alone.
 */
export const ABBREVIATION_END = /(?<![\p{L}\p{N}])(?:Abs|Nr|Nrn|Art|Ziff|Buchst|ABl|BGBl|Bundesgesetzbl|vgl|bzw|resp|ält|jüng|Gr|Dr|\p{L})\.$/u;

/**
 * GII's typography set as the Bundesgesetzblatt prints it: the straight quotation marks juris keys for the print's „…“
 * (an oath, a name: "Befreiung von Nationalsozialismus und Militarismus"), paired within each line, and the straight
 * apostrophe for ’ ("d'Hondt"). Throws on a line with an odd number of quotation marks, or an apostrophe that is not
 * between two letters.
 */
export function giiTypography(text, what = "giiTypography") {
  const quotes = text.split('"').length - 1;
  if (quotes % 2) throw new Error(`${what}: an odd number of quotation marks in "${text.slice(0, 80)}…"`);
  let open = false;
  const quoted = text.replace(/"/g, () => ((open = !open) ? "„" : "“"));
  if (/'/.test(quoted.replace(/(?<=\p{L})'(?=\p{L})/gu, ""))) throw new Error(`${what}: an apostrophe that is not inside a word in "${text.slice(0, 80)}…"`);
  return quoted.replace(/'/g, "’");
}

/** A unit whose whole text stands for a provision the Neufassung does not print: "(Inkrafttreten)". */
const PLACEHOLDER = /^\((?:Inkrafttreten|Außerkrafttreten|Änderung anderer Vorschriften|Aufhebung von Vorschriften)\)$/;

/**
 * A law's units from its pinned GII build ({ builddate, sha256 }), as lawUnits in _gii.mjs reads them (its headings and
 * its units in force, without the Inhaltsübersicht, the Anhang EV, footnotes, repealed units and the lines that read
 * only "(weggefallen)"), each line in the print's typography (giiTypography), and without a unit whose only text is a
 * placeholder for a provision the Neufassung leaves out ("§ 103 (Inkrafttreten)"). Returns { parsed, units, dropped }:
 * `dropped` counts the repealed units, the "(weggefallen)" lines and the placeholders left out.
 */
export async function giiLaw(abbrev, build) {
  const parsed = parseGii(await giiZip(abbrev, build));
  const norms = parsed.units.filter((u) => u.kind === "norm");
  const dropped = { repealed: norms.filter((u) => u.repealed).length, repealedLines: 0, placeholders: 0 };
  const units = [];
  for (const unit of lawUnits(parsed)) {
    if (unit.kind !== "norm") {
      units.push(unit);
      continue;
    }
    const source = norms.find((u) => u.doknr === unit.doknr);
    dropped.repealedLines += source.lines.filter((l) => REPEALED_LINE.test(l.text)).length;
    if (unit.lines.length === 1 && PLACEHOLDER.test(unit.lines[0].text)) {
      dropped.placeholders++;
      continue;
    }
    const where = `${abbrev} ${unit.enbez}`;
    units.push({ ...unit, titel: unit.titel && giiTypography(unit.titel, where), lines: unit.lines.map((l) => ({ ...l, text: giiTypography(l.text, where) })) });
  }
  return { parsed, units, dropped };
}

/** A designation that is a numeral with its stop ("I.", "IV a.", "VIIIa."), which the title follows on its line. */
const NUMERAL = /^[IVXL]+ ?[a-z]?\.$/;

/**
 * A heading of a law's structure as the lines the print sets it in: a numeral and its title on one line ("I. Die
 * Grundrechte"), a designation in words and its title on two ("Erstes Buch" / "Allgemeine Vorschriften", "Teil I" /
 * "Verwaltungsakt").
 */
export const headingLines = (heading) => (NUMERAL.test(heading.bez) ? [`${heading.bez} ${heading.titel}`.trim()] : [heading.bez, heading.titel].filter(Boolean));

/** A heading as a section label cites it: "I. Die Grundrechte", "Erster Abschnitt: Gerichtsstand". */
export const headingCitation = (heading) => (NUMERAL.test(heading.bez) ? `${heading.bez} ${heading.titel}` : heading.titel ? `${heading.bez}: ${heading.titel}` : heading.bez);

/** A unit's own heading line: its label and its title ("§ 1 Sachliche Zuständigkeit", "Art. 1"). */
export const unitHeading = (unit) => [unitLabel(unit.enbez), unit.titel].filter(Boolean).join(" ");

/**
 * A law's sections: [{ label, blocks }], blocks for groupStatute ({ headings, lines, enbez, doknr }), one per unit in
 * order. A unit's `headings` are the lines of every heading of the law's structure it is the first unit under (each set
 * once, before the first unit under it: headingLines), then its own heading (`unitHeadingOf`, unitHeading where not
 * given). A heading's level is `level(heading)` (GII's, from the length of its key, where not given), and it replaces
 * any heading of its level or deeper; a heading with no unit under it (a repealed Abschnitt) is never set. A section is
 * the run of units under the same headings of the first `depth` levels, labelled `label(path)` from them (the path may
 * be empty before the first heading). Throws if a label comes back after another.
 */
export function giiSections(units, { depth, label, level = (heading) => heading.level, unitHeadingOf = unitHeading, what = "giiSections" }) {
  const path = [];
  let printed = [];
  const sections = [];
  const empty = new Set();
  let pending = [];
  for (const unit of units) {
    if (unit.kind === "heading") {
      const at = level(unit);
      if (!Number.isInteger(at) || at < 1 || at > path.length + 1) throw new Error(`${what}: the heading "${unit.bez} ${unit.titel}" at level ${at} under ${path.length} levels`);
      for (const replaced of path.slice(at - 1)) if (!printed.includes(replaced)) empty.add(replaced);
      path.length = at - 1;
      path[at - 1] = unit;
      pending.push(unit);
      continue;
    }
    if (unit.kind !== "norm") continue;
    if (!unit.lines.length) throw new Error(`${what}: ${unit.enbez} has no text`);
    const current = [...path];
    let same = 0;
    while (same < current.length && same < printed.length && current[same] === printed[same]) same++;
    printed = current;
    pending = [];
    const sectionLabel = label(current.slice(0, depth));
    if (sections.at(-1)?.label !== sectionLabel) {
      if (sections.some((section) => section.label === sectionLabel)) throw new Error(`${what}: the section "${sectionLabel}" comes twice`);
      sections.push({ label: sectionLabel, blocks: [] });
    }
    sections.at(-1).blocks.push({
      headings: [...current.slice(same).flatMap(headingLines), unitHeadingOf(unit)],
      lines: unit.lines.map((line) => line.text),
      enbez: unit.enbez,
      doknr: unit.doknr,
    });
  }
  for (const heading of pending) empty.add(heading);
  return { sections, emptyHeadings: [...empty].map((heading) => `${heading.bez} ${heading.titel}`.trim()) };
}

// ── Grouping ─────────────────────────────────────────────────────────────────

/**
 * The longest piece of a sentence the statutes' grouping works with. groupStatute cuts a line longer than a card at
 * its sentences, and a sentence still longer than the room it has after the comma nearest its middle; the statutes'
 * sentences are cut here first, before groupStatute sees them (statuteSentences), each longer than CLAUSE_PIECE: at
 * its clauses (after ; or :, clausePoints in scripts/lib/sources/long-sentences.mjs), else after a comma, else before
 * "und", "oder" or "sowie", else between two words, nearest the middle, again and again, outside a parenthesis or a
 * quotation, and never into a piece shorter than CLAUSE_MIN. groupStatute then ends a passage inside a sentence only
 * where it must, and at a clause where it can.
 */
export const CLAUSE_PIECE = scaled(200, "de");
const CLAUSE_MIN = scaled(60, "de");

/** The places a sentence may be cut, by kind: after ; or :, after a comma, before a conjunction, between words. */
function sentencePoints(sentence) {
  const outside = (at) => {
    const before = sentence.slice(0, at);
    const count = (re) => (before.match(re) ?? []).length;
    return count(/\(/g) === count(/\)/g) && count(/„/g) === count(/“/g);
  };
  const fit = (p) => p.end >= CLAUSE_MIN && sentence.length - p.next >= CLAUSE_MIN && sentence.slice(p.end, p.next) === " " && outside(p.end);
  const clauses = clausePoints(sentence, { lang: "de" }).filter(fit);
  const commas = [...sentence.matchAll(/, (?=\S)/g)].map((m) => ({ end: m.index + 1, next: m.index + 2 })).filter(fit);
  const conjunctions = [...sentence.matchAll(/ (?=(?:und|oder|sowie) )/g)].map((m) => ({ end: m.index, next: m.index + 1 })).filter(fit);
  const words = [...sentence.matchAll(/ (?=\p{L})/gu)].map((m) => ({ end: m.index, next: m.index + 1 })).filter(fit);
  return [clauses, commas, conjunctions, words];
}

/** A sentence cut into pieces of CLAUSE_PIECE at most where it can (see CLAUSE_PIECE). */
function cutClauses(sentence) {
  if (sentence.length <= CLAUSE_PIECE) return [sentence];
  const points = sentencePoints(sentence).find((list) => list.length);
  if (!points) return [sentence];
  const middle = sentence.length / 2;
  const cost = (p) => Math.abs(p.end - middle) - (p.opens ? 60 : 0);
  const best = points.reduce((a, b) => (cost(b) < cost(a) ? b : a));
  return [...cutClauses(sentence.slice(0, best.end)), ...cutClauses(sentence.slice(best.next))];
}

/** A statute's sentences: the German rules with `abbreviations`, each longer than CLAUSE_PIECE cut (cutClauses). */
export function statuteSentences(helpers, abbreviations = STATUTE_ABBREVIATIONS) {
  const words = new Set(abbreviations);
  return (text) => helpers.splitSentences(text, { abbreviations: words }).flatMap((sentence) => cutClauses(sentence.trim()));
}

/** The longest passage uniqueUnits makes, and the shortest piece it leaves: groupStatute's card and a short line. */
const CARD = scaled(650, "de");
const SHORTEST = scaled(60, "de");

/**
 * The places a passage's text may be cut again: { end, seam, comma? } at each line end but after a heading line, and
 * between two sentences of a line; with `commas`, after a comma of a line, outside a parenthesis or a quotation,
 * instead of between its sentences.
 */
function cutPointsOf(whole, { headings, splitSentences, commas }) {
  const points = [];
  let offset = 0;
  for (const line of whole.split("\n")) {
    let at = 0;
    for (const sentence of splitSentences(line)) {
      const start = line.indexOf(sentence, at);
      if (start < 0) break;
      at = start + sentence.length;
      if (!commas && at < line.length && line[at] === " ") points.push({ end: offset + at, seam: " " });
    }
    if (commas && !headings.has(line)) {
      for (const m of line.matchAll(/, (?=\S)/g)) {
        const before = line.slice(0, m.index);
        const count = (re) => (before.match(re) ?? []).length;
        if (m.index < SHORTEST || line.length - m.index < SHORTEST) continue;
        if (count(/\(/g) === count(/\)/g) && count(/„/g) === count(/“/g)) points.push({ end: offset + m.index + 1, seam: " ", comma: true });
      }
    }
    offset += line.length;
    if (offset < whole.length && !headings.has(line)) points.push({ end: offset, seam: "\n" });
    offset += 1;
  }
  return points.sort((a, b) => a.end - b.end);
}

/**
 * Where two passages' text (`whole`) may be cut again (uniqueUnits): { left, right, seam } at a line or sentence end,
 * but not where they were cut before (`original`), after a heading line, or where the first piece would not end as a
 * passage may (`end`) or would end on an abbreviation; both pieces no longer than a card, no shorter than SHORTEST,
 * and unique. The cut that leaves the longer piece shortest, or null; where there is none, and only then, after a
 * comma.
 */
function recut(whole, options) {
  return recutAt(whole, options) ?? recutAt(whole, { ...options, commas: true });
}

function recutAt(whole, { headings, splitSentences, unique, original, end, commas = false }) {
  const fits = cutPointsOf(whole, { headings, splitSentences, commas })
    .filter((point) => !commas || point.comma)
    .map(({ end: at, seam }) => ({ left: whole.slice(0, at), right: whole.slice(at + seam.length), seam, at }))
    .filter(({ left, right, at }) => at !== original && left.length <= CARD && right.length <= CARD && left.length >= SHORTEST && right.length >= SHORTEST)
    .filter(({ left, right }) => (commas || end.test(left)) && !ABBREVIATION_END.test(left) && left !== right && unique(left) && unique(right));
  return fits.sort((x, y) => Math.max(x.left.length, x.right.length) - Math.max(y.left.length, y.right.length))[0] ?? null;
}

/**
 * Passages that repeat another word for word cut again, so that each is unique while every passage still fits on a
 * card. A statute repeats itself (the StPO gives the same sentence on deleting data to several sections), and the
 * constitutions of 1867 and 1871 share many articles word for word; the build joins a repeated passage only to a
 * neighbour of its own section, whole, which in a statute's long paragraphs runs past a card, and the corpus wants every
 * passage of a work unique. Here a repeated unit is joined to a neighbour of its book and section where the two fit in
 * one passage; else the two are cut again at another line or sentence end between them (recut); else the passage alone
 * is cut in two, its twin left whole; else it is left to the build. `units` are the work's units in order ({ book?,
 * section, text, joinBefore? }); `headings` the heading lines of their blocks, after which no cut is made; `end` the
 * work's PASSAGE_END.
 */
export function uniqueUnits(units, { headings, splitSentences, end }) {
  const list = units.map((unit) => ({ ...unit }));
  for (let pass = 0; pass < 500; pass++) {
    const counts = new Map();
    for (const unit of list) counts.set(repeatKey(unit.text), (counts.get(repeatKey(unit.text)) ?? 0) + 1);
    const unique = (text) => !counts.has(repeatKey(text));
    let done = false;
    for (let i = 0; i < list.length && !done; i++) {
      if (counts.get(repeatKey(list[i].text)) < 2) continue;
      for (const at of [i, i - 1]) {
        const [a, b] = [list[at], list[at + 1]];
        if (!a || !b || a.book !== b.book || a.section !== b.section) continue;
        const seam = b.joinBefore ?? "\n";
        const whole = `${a.text}${seam}${b.text}`;
        if (whole.length <= CARD && unique(whole)) {
          list.splice(at, 2, { ...a, text: whole });
          done = true;
          break;
        }
        const cut = recut(whole, { headings, splitSentences, unique, original: a.text.length, end });
        if (cut) {
          list.splice(at, 2, { ...a, text: cut.left }, { ...(b.book !== undefined ? { book: b.book } : {}), section: b.section, text: cut.right, joinBefore: cut.seam });
          done = true;
          break;
        }
      }
      if (done) break;
      const own = recut(list[i].text, { headings, splitSentences, unique, original: -1, end });
      if (own) {
        const { book, section } = list[i];
        list.splice(i, 1, { ...list[i], text: own.left }, { ...(book !== undefined ? { book } : {}), section, text: own.right, joinBefore: own.seam });
        done = true;
      }
    }
    if (!done) break;
  }
  return list;
}

/**
 * The units of a statute's sections ([{ book?, label, blocks }]): each section grouped by groupStatute bound to German
 * (scripts/works/ko/_lawgo.mjs), with the statute's sentences (statuteSentences, with `abbreviations`) and items
 * (`item` and `firstItem`, ITEM and FIRST_ITEM of _gii.mjs where not given), each unit given its book and section, then
 * the passages that repeat another cut again (uniqueUnits). Throws unless each section's passages rebuild its lines in
 * order, every heading, label and line once, and on a passage whose „…“ are unpaired.
 */
export function statuteUnits(sections, helpers, { item = ITEM, firstItem = FIRST_ITEM, abbreviations = STATUTE_ABBREVIATIONS, end = passageEnd(item), what = "statuteUnits" } = {}) {
  if (helpers.lang !== "de") throw new Error(`${what}: the helpers are bound to "${helpers.lang}", not German`);
  const splitSentences = statuteSentences(helpers, abbreviations);
  const units = sections.flatMap(({ book, label, blocks }) => {
    const where = `${what} ${book ? `${book} / ` : ""}${label}`;
    const lines = blocks.flatMap((block) => [...block.headings, ...block.lines]);
    const bad = lines.find((line) => typeof line !== "string" || !line || line !== line.trim() || line.includes("\n"));
    if (bad !== undefined) throw new Error(`${where}: a line that is empty, untrimmed or not one line: ${JSON.stringify(bad)}`);
    const grouped = groupStatute(blocks, { splitSentences, lang: "de", item, firstItem });
    const rebuilt = grouped.map((unit, i) => `${i ? unit.joinBefore : ""}${unit.text}`).join("");
    if (rebuilt !== lines.join("\n")) {
      const whole = lines.join("\n");
      let at = 0;
      while (at < whole.length && whole[at] === rebuilt[at]) at++;
      throw new Error(`${where}: the passages do not rebuild the text, from "${whole.slice(at, at + 60)}"`);
    }
    return grouped.map((unit) => ({ ...(book !== undefined ? { book } : {}), section: label, ...unit }));
  });
  const headings = new Set(sections.flatMap(({ blocks }) => blocks.flatMap((block) => block.headings)));
  const unique = uniqueUnits(units, { headings, splitSentences, end });
  for (const unit of unique) {
    if ((unit.text.match(/„/g) ?? []).length !== (unit.text.match(/[“”]/g) ?? []).length) throw new Error(`${what}: a passage whose quotation marks are unpaired: "${unit.text.slice(0, 80)}…"`);
  }
  return unique;
}

// ── The Strafprozeßordnung ───────────────────────────────────────────────────

/** The build of the law on gesetze-im-internet.de this book is read from (see the header). */
export const BUILD = { abbrev: "stpo", builddate: "20261228215510", sha256: "23d35deac896865b928cf39c25d9aae50565b584dc3099fc9d026148636ad03b" };

/** A heading's level in the StPO: a Buch 1, an Abschnitt 2 (GII keys Abschnitt 4a and 4b a level deeper). */
const stpoLevel = (heading) => {
  if (/^\S+ Buch$/.test(heading.bez)) return 1;
  if (/^(?:\S+ Abschnitt|Abschnitt \d+[a-z])$/.test(heading.bez)) return 2;
  throw new Error(`${ID}: an unexpected heading "${heading.bez}"`);
};

/** A section's label: the Buch and the Abschnitt with its title, or the Buch with its title where it has no Abschnitte. */
const stpoLabel = ([buch, abschnitt]) => {
  if (!buch) throw new Error(`${ID}: a unit before the first Buch`);
  return abschnitt ? `${buch.bez}, ${headingCitation(abschnitt)}` : headingCitation(buch);
};

/**
 * The share of the passages that may end inside a sentence, for the corpus tests and `node scripts/check-book.mjs
 * strafprozessordnung --lang=de --ends=<PASSAGE_END.source> --cut-limit=<CUT_LIMIT>`: lead-ins of a list too long to
 * share a card with it, and sentences longer than a card with no ; or : cut at a comma, 13 of the 1,765 passages as cut
 * (0.74%).
 */
export const CUT_LIMIT = 0.008;
/** The share of the passages that may open in lower case: those after such a cut, or after a clause cut at ; or : (17, 0.96%). */
export const START_LIMIT = 0.01;

/** What the book leaves out and keeps (see the header), checked on every build. */
export const DROPPED = { repealed: 10, repealedLines: 9, placeholders: 0, emptyHeadings: ["Dritter Abschnitt (weggefallen)"] };
export const KEPT = { units: 674, sections: 44 };

/** The StPO's sections, read from its pinned build, checked against DROPPED and KEPT. */
export async function stpoSections() {
  const { units, dropped } = await giiLaw(BUILD.abbrev, BUILD);
  const { sections, emptyHeadings } = giiSections(units, { depth: 2, level: stpoLevel, label: stpoLabel, what: ID });
  const counts = { ...dropped, emptyHeadings };
  const kept = { units: sections.reduce((n, s) => n + s.blocks.length, 0), sections: sections.length };
  if (JSON.stringify(counts) !== JSON.stringify(DROPPED) || JSON.stringify(kept) !== JSON.stringify(KEPT)) {
    throw new Error(`${ID}: left out ${JSON.stringify(counts)} and kept ${JSON.stringify(kept)}, expected ${JSON.stringify(DROPPED)} and ${JSON.stringify(KEPT)}`);
  }
  return sections;
}

export default {
  id: ID,
  title: "Strafprozeßordnung",
  englishTitle: "Code of Criminal Procedure",
  language: "de",
  author: "Deutschland",
  category: "history-documents",
  yearLabel: "1877",
  description:
    "Von der Zuständigkeit der Gerichte über das Ermittlungsverfahren, die Hauptverhandlung und die Rechtsmittel bis zur Strafvollstreckung und zum Schutz der Daten, das deutsche Strafverfahrensrecht in seiner geltenden Fassung.",
  credit: { text: "gesetze-im-internet.de (Bundesministerium der Justiz und Bundesamt für Justiz)", url: "https://www.gesetze-im-internet.de/stpo/" },
  joiner: "\n",
  books: [
    {
      title: "Strafprozeßordnung",
      load: () => stpoSections(),
      units: (sections, helpers) => statuteUnits(sections, helpers, { what: ID }),
    },
  ],
};

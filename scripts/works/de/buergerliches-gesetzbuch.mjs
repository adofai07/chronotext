// Bürgerliches Gesetzbuch: Germany's civil code, promulgated on 18 August 1896 (RGBl. 1896 S. 195, in force since 1
// January 1900), newly promulgated by the Bekanntmachung of 2 January 2002 (BGBl. I S. 42, 2909; 2003 S. 738), in its
// current consolidated text: its five Bücher, the general part, the law of obligations, property, family law and
// succession.
//
// Licence: statutes are amtliche Werke, free of copyright (§ 5 Abs. 1 UrhG), and government edicts, which the US does
// not protect either. gesetze-im-internet.de, the Federal Ministry of Justice's and the Federal Office of Justice's
// service, publishes no licence; the work's `credit` names it, as the corpus does every official source.
//
// Source: gesetze-im-internet.de's XML (https://www.gesetze-im-internet.de/bgb/xml.zip, BJNR001950896.xml, DTD
// gii-norm 1.01), read with scripts/works/de/_gii.mjs and pinned by its build (BUILD: builddate 20261222215511 and the
// SHA-256 of the XML), kept as .cache/gii/bgb-20261222215511.zip: GII serves only its latest build, and a download of
// another fails loudly instead of changing the book. Its Stand: "Neugefasst durch Bek. v. 2.1.2002 I 42, 2909; 2003,
// 738; zuletzt geändert durch Art. 1 G v. 21.12.2026 I Nr. 410". It is the only consolidation of the law there is, made
// by juris for the Ministry, which calls it "nicht amtlich" (only the Bundesgesetzblatt is authentic): the current
// text, as the statutes are taken, and born digital, so no scan stands behind it to measure.
//
// What is kept: every unit in force, in the order of the law, under the headings of its Bücher, Abschnitte, Titel,
// Untertitel, Kapitel and Unterkapitel, each unit headed by its label and title ("§ 823 Schadensersatzpflicht"), each
// Absatz, list item and line a line of its own ("(1) …", "1. …", "a) …"), and a line break where GII sets one inside
// an Absatz (the forms of security of § 232 on lines of their own). The law's own words stay as GII gives them, its
// "Reich" and "Bundesstaat" of §§ 979 to 982 and the 3,62 Prozent of § 247, and so do the slips juris put right and
// marks in italics as its own (a comma too many in § 40, "Außerhalb" in § 312). Left out, as juris's furniture rather
// than the law (lawUnits in _gii.mjs, giiLaw in strafprozessordnung.mjs, codeLaw below): the Inhaltsübersicht,
// footnotes and the text GII marks <noindex>, the Stand lines, the 65 units that read only "(weggefallen)" (the ranges
// juris lists as "(XXXX) §§ 3 bis 6" among them), the 19 Absätze and items inside units still in force that read
// only "(weggefallen)", and § 548 Abs. 3, which reads only "(aufgehoben)" (DROPPED).
//
// Typography: GII keys the print's „…“ as straight quotation marks; they are set back, pair by pair within each line
// (giiTypography in strafprozessordnung.mjs). The dash of § 188 Abs. 2, which GII keys as a hyphen between spaces
// ("Zeitraum - Jahr, halbes Jahr, Vierteljahr - bestimmt"), is the print's dash again (codeLaw). Nothing else is
// changed.
//
// Books and sections: a book per Buch ("Buch 1: Allgemeiner Teil" … "Buch 5: Erbrecht"), and in each a section per
// Titel, cited with its Abschnitt ("Abschnitt 3, Titel 2: Willenserklärung"), or per Abschnitt where it has no Titel
// ("Abschnitt 2: Sachen und Tiere"): 112 sections. Every heading of the structure is also a line of the text, set once
// before the first unit under it, its designation and its title on lines of their own as the print sets them ("Buch 1"
// / "Allgemeiner Teil" / "Abschnitt 1" / "Personen" / "Titel 1" / "Natürliche Personen, Verbraucher, Unternehmer"),
// so that a book's and a section's first passage opens as the law does.
//
// Passages: each section is grouped by groupStatute (scripts/works/ko/_lawgo.mjs) bound to German, which cuts between
// units where it can, then before an Absatz, then between the items of a list (ITEM and FIRST_ITEM in _gii.mjs: "1.",
// "1a.", "a)", "aa)"; an Absatz's "(1)" is none), into passages near the German budgets; a unit's heading and the
// headings above it stay with its text, a line that introduces a list stays with the list, and a passage ends on a
// sentence or clause, or on an item of a list (PASSAGE_END). An item's caption stays with the item's text on the line
// after it ("1a. (Zahlungsfrist)" / "eine Bestimmung, …", §§ 308 and 309), and the last item of a list with the end of
// the sentence that carries on after the list (glueLines), so that no passage ends on a caption or inside such a
// sentence. A line longer than a card is cut at its sentences, by the German rules with the abbreviations the federal
// codes use (CODE_ABBREVIATIONS: "ABl. L 283", "BGBl. I", "RGBl. I", "Nrn.", "usw." inside a formula), and a sentence
// longer than CLAUSE_PIECE at its clauses: after ; or :, else after a comma, never inside a parenthesis or a quotation,
// nor at a comma before a figure or a § ("§§ 107, 108"); a stretch with neither still longer than COMMA_FREE is cut
// before und, oder or sowie that open a phrase, never before a figure ("Satz 1 und 2") (codeSentences). So a passage
// that ends inside a sentence ends at a clause or a comma, and a few do: lead-ins of a list too long to share a card
// with it, and sentences longer than a card (CUT_LIMIT, START_LIMIT). No passage ends on an abbreviation
// (ABBREVIATION_END). A passage that would repeat another word for word is joined to a neighbour or cut again with it
// (uniqueUnits in strafprozessordnung.mjs), so that every passage of the work is unique, in all five books.
//
// The reader of the federal codes (codeLaw, codeSections, codeSentences, codeUnits and the rules around them) is
// exported for the Strafgesetzbuch, the Zivilprozessordnung and the Handelsgesetzbuch, which group the same way.

import { scaled } from "../../lib/languages.mjs";
import { clausePoints } from "../../lib/sources/long-sentences.mjs";
import { groupStatute } from "../ko/_lawgo.mjs";
import { FIRST_ITEM, ITEM, giiZip, unitLabel } from "./_gii.mjs";
import { PASSAGE_END, STATUTE_ABBREVIATIONS, giiLaw, giiSections, headingCitation, passageEnd, uniqueUnits } from "./strafprozessordnung.mjs";

export { PASSAGE_END };

const ID = "buergerliches-gesetzbuch";

// ── The federal codes of gesetze-im-internet.de (shared with strafgesetzbuch, zivilprozessordnung and
//    handelsgesetzbuch) ───────────────────────────────────────────────────────────────────────────────────

/**
 * The words a full stop never ends a sentence after in the federal codes: the statutes' (STATUTE_ABBREVIATIONS in
 * strafprozessordnung.mjs: "ABl. L 283", "BGBl. I", "Nrn.", "Buchst."), the Reichsgesetzblatt the ZPO cites ("RGBl. I
 * S. 1499"), and the "usw." of the formula of § 725 ZPO ("wird dem usw. (Bezeichnung der Partei) … erteilt"), which a
 * capital after a parenthesis follows.
 */
export const CODE_ABBREVIATIONS = [...STATUTE_ABBREVIATIONS, "rgbl", "usw"];

/**
 * An abbreviation at a passage's end, which no passage may end on: the statutes' (Abs., Nr., Nrn., Ziff., Buchst.,
 * ABl., BGBl., RGBl., vgl., bzw.) and a single letter ("S.", "d. J."). "Art." is not among them: the codes write the
 * word ("Verhältnisse derselben Art."), and the German rules end no sentence after the abbreviation before a figure
 * ("Art. 3"), so a passage that ends on it ends a sentence (the tests check that no figure opens the next).
 */
export const ABBREVIATION_END = /(?<![\p{L}\p{N}])(?:Abs|Nr|Nrn|Ziff|Buchst|ABl|BGBl|RGBl|Bundesgesetzbl|vgl|bzw|resp|Dr|\p{L})\.$/u;

const tidy = (text) => text.replace(/[\s\u00A0]+/g, " ").trim();
const decodeXml = (text) => text.replace(/&(quot|apos|lt|gt|amp);/g, (_, name) => ({ quot: '"', apos: "'", lt: "<", gt: ">", amp: "&" })[name]);
const plainXml = (text) => tidy(decodeXml(text.replace(/<FnR\b[^>]*\/>/g, "").replace(/<[^>]+>/g, " ")));

/**
 * The titles GII breaks with a <BR/> (a heading of the structure's <gliederungstitel>, a unit's <titel>), in a law's
 * XML: [{ enbez, bez, parts }], `enbez` the unit's ("§ 257") or `bez` the heading's ("Fünfter Titel"), `parts` the
 * title's pieces between the breaks, as GII's typography sets them. The Anhang EV is left out, as the book leaves it.
 */
export function titleBreaks(xml) {
  const found = [];
  for (const norm of xml.split(/(?=<norm\b)/)) {
    const enbez = /<enbez>([\s\S]*?)<\/enbez>/.exec(norm)?.[1];
    if (/^Anhang EV\b/.test(enbez ?? "")) continue;
    const bez = /<gliederungsbez>([\s\S]*?)<\/gliederungsbez>/.exec(norm)?.[1];
    const title = /<(?:gliederungs)?titel\b[^>]*>([\s\S]*?)<\/(?:gliederungs)?titel>/.exec(norm)?.[1];
    if (!title || !/<BR\s*\/>/.test(title)) continue;
    const parts = title.split(/<BR\s*\/>/).map(plainXml).filter(Boolean);
    found.push(enbez ? { enbez: plainXml(enbez), parts } : { bez: plainXml(bez ?? ""), parts });
  }
  return found;
}

/**
 * A law's units from its pinned GII build, as giiLaw in strafprozessordnung.mjs reads them (its headings and units in
 * force, the print's quotation marks), and then:
 * - every heading, title and line in Unicode's composed form: GII keys a few umlauts as a letter and a combining
 *   diaeresis (the "fördern" of § 127 StGB);
 * - without the note calls juris sets in the text, a "*)" after a title or a sentence whose change could not be
 *   carried out (§§ 325a and 814 ZPO): each of `noteCalls` ({ enbez, text }) must be found once, as written;
 * - each dash GII keys as a hyphen between spaces set as the print's dash, "–" (§ 188 BGB);
 * - each title GII breaks with a <BR/> (titleBreaks) either on lines of their own (`breaks`, by enbez or bez: "§ 257",
 *   "Fünfter Titel"), as GII sets it, or run on with a space (`wraps`), where the break only wraps a phrase ("bei
 *   der" / "Vollstreckung aus Urkunden"); a title broken otherwise throws, and so does one listed that is not.
 * - each item GII opens with an empty element, its label alone on a line, set on one line with its text (§ 267 HGB);
 * - without an Absatz or a run of them that reads only "(aufgehoben)" or "(weggefallen)", which lawUnits keeps
 *   (REPEALED_OTHER).
 * Returns { parsed, units, dropped, cleaned, lines }: `dropped` giiLaw's counts and `repealedOther`, `cleaned` counts
 * what was set right ({ composed, noteCalls, dashes, emptyItems }), and `lines` maps a title broken onto lines (as
 * giiLaw reads it, its parts joined with a space) to its parts, for codeSections.
 */
export async function codeLaw(build, { noteCalls = [], breaks = [], wraps = [] } = {}) {
  const { parsed, units, dropped } = await giiLaw(build.abbrev, build);
  const what = `${build.abbrev} (${build.builddate})`;
  const keyOf = (entry) => entry.enbez ?? entry.bez;
  const found = titleBreaks(await giiZip(build.abbrev, build));
  const lines = new Map();
  for (const entry of found) {
    const key = keyOf(entry);
    if (breaks.includes(key)) lines.set(tidy(entry.parts.join(" ")).normalize("NFC"), entry.parts.map((part) => part.normalize("NFC")));
    else if (!wraps.includes(key)) throw new Error(`${what}: the title of ${key} is broken (${entry.parts.join(" | ")}), and the module sets it neither on lines nor run on`);
  }
  for (const key of [...breaks, ...wraps]) if (!found.some((entry) => keyOf(entry) === key)) throw new Error(`${what}: no broken title of ${key}`);

  const cleaned = { composed: 0, noteCalls: 0, dashes: 0, emptyItems: 0 };
  const calls = noteCalls.map((call) => ({ ...call, found: 0 }));
  const clean = (text, enbez) => {
    if (text == null) return text;
    let out = text.normalize("NFC");
    if (out !== text) cleaned.composed++;
    for (const call of calls.filter((c) => c.enbez === enbez)) {
      const at = out.indexOf(call.text);
      if (at < 0) continue;
      const rest = call.text.replace(/\s*\*\)/, "");
      if (rest === call.text) throw new Error(`${what}: the note call of ${enbez} names no "*)"`);
      out = out.slice(0, at) + rest + out.slice(at + call.text.length);
      call.found++;
      cleaned.noteCalls++;
    }
    out = out.replace(/ - /g, () => {
      cleaned.dashes++;
      return " – ";
    });
    if (/\*\)/.test(out)) throw new Error(`${what}: a note call left in ${enbez}: "${out.slice(0, 80)}…"`);
    return out;
  };
  // An item whose text GII opens with an empty <LA/> comes as its label alone, then its text at the same depth
  // ("2." / "15 000 000 Euro Umsatzerlöse …", § 267 HGB): the two are one line, as the print sets the item. A label
  // alone before the deeper lines of a list inside the item stays a line of its own.
  const itemLines = (lines) =>
    lines.reduce((out, line) => {
      const previous = out.at(-1);
      if (previous && BARE_LABEL.test(previous.text) && previous.depth === line.depth && !ITEM.test(line.text)) {
        cleaned.emptyItems++;
        out[out.length - 1] = { ...line, text: `${previous.text} ${line.text}` };
      } else out.push(line);
      return out;
    }, []);
  // The Absätze lawUnits keeps that are repealed all the same: a run of them ("(3) bis (7) (weggefallen)", § 184 StGB)
  // and one GII marks "(aufgehoben)" (§ 548 BGB).
  let repealedOther = 0;
  const inForce = (lines) =>
    lines.filter((line) => {
      if (!REPEALED_OTHER.test(line.text)) return true;
      repealedOther++;
      return false;
    });
  const read = units.map((unit) =>
    unit.kind === "heading"
      ? { ...unit, bez: clean(unit.bez, unit.bez), titel: clean(unit.titel, unit.bez) }
      : { ...unit, titel: clean(unit.titel, unit.enbez), lines: itemLines(inForce(unit.lines).map((line) => ({ ...line, text: clean(line.text, unit.enbez) }))) },
  );
  const empty = read.find((unit) => unit.kind === "norm" && !unit.lines.length);
  if (empty) throw new Error(`${what}: ${empty.enbez} has no text left`);
  const missed = calls.find((call) => call.found !== 1);
  if (missed) throw new Error(`${what}: the note call "${missed.text}" of ${missed.enbez} found ${missed.found} times`);
  return { parsed, units: read, dropped: { ...dropped, repealedOther }, cleaned, lines };
}

/** An Absatz, or a run of them, that reads only "(weggefallen)" or "(aufgehoben)": "(3) bis (7) (weggefallen)". */
export const REPEALED_OTHER = /^\(\w+\)(?: bis \(\w+\))? \((?:weggefallen|aufgehoben)\)$/;

/** A list item's label alone on its line: "1.", "1a.", "a)", "aa)", "I.", "A.". */
export const BARE_LABEL = /^(?:\d+[a-z]?\.|[a-z]{1,3}\)|[IVX]+\.|[A-Z]\.)$/;
/** An item that is its label and a caption in parentheses, its text on the next line ("1a. (Zahlungsfrist)", § 308). */
export const CAPTION = /^(?:\d+[a-z]?\.|[a-z]{1,3}\)|[IVX]+\.|[A-Z]\.) \([^()]*\)$/;

/**
 * A heading's citation in a section label (headingCitation in strafprozessordnung.mjs: "Titel 2: Willenserklärung",
 * "Erster Abschnitt: Das Strafgesetz", "Allgemeiner Teil"), a title broken onto lines (`lines` of codeLaw) joined
 * with `join`: the law's own way of joining two titles in one ("; " in the StGB's Inhaltsübersicht, ", " in the
 * HGB's).
 */
export const codeCitation = (heading, lines = new Map(), join = "; ") => {
  const parts = lines.get(heading.titel);
  return headingCitation(parts ? { ...heading, titel: parts.join(join) } : heading);
};

/**
 * A law's sections (giiSections in strafprozessordnung.mjs: [{ label, blocks }], each heading of the structure set as
 * lines before the first unit under it), each heading line that is a title broken onto lines (`lines` of codeLaw) set
 * on its lines, and each unit's own heading too ("§ 257 Aufbewahrung von Unterlagen" / "Aufbewahrungsfristen"). Throws
 * unless every such title is set, once. Returns { sections, emptyHeadings }.
 */
export function codeSections(units, { lines = new Map(), ...options }) {
  const { sections, emptyHeadings } = giiSections(units, options);
  const unitLines = new Map();
  for (const unit of units) {
    if (unit.kind === "norm" && lines.has(unit.titel)) {
      const [first, ...rest] = lines.get(unit.titel);
      unitLines.set(`${unitLabel(unit.enbez)} ${unit.titel}`, [`${unitLabel(unit.enbez)} ${first}`, ...rest]);
    }
  }
  const used = new Map();
  const split = (line) => {
    const parts = unitLines.get(line) ?? lines.get(line);
    if (!parts) return [line];
    used.set(line, (used.get(line) ?? 0) + 1);
    return parts;
  };
  const out = sections.map((section) => ({ ...section, blocks: section.blocks.map((block) => ({ ...block, headings: block.headings.flatMap(split) })) }));
  const headingTitles = new Set(units.filter((unit) => unit.kind === "heading").map((unit) => unit.titel));
  const expected = [...unitLines.keys(), ...[...lines.keys()].filter((title) => headingTitles.has(title))];
  for (const line of expected) if (used.get(line) !== 1) throw new Error(`${options.what ?? "codeSections"}: the broken title "${line}" set ${used.get(line) ?? 0} times`);
  return { sections: out, emptyHeadings };
}

// ── Grouping ─────────────────────────────────────────────────────────────────

/**
 * The longest sentence the codes' grouping leaves whole inside a line longer than a card (codeSentences): a longer one
 * is cut at its clauses, into pieces from which groupStatute chooses where a passage ends inside it, so that every
 * place it may choose is a clause's or a comma's end.
 */
export const CLAUSE_PIECE = scaled(200, "de");
/** The longest stretch of a sentence with no clause end and no comma to cut at that is left whole. */
export const COMMA_FREE = scaled(480, "de");
/** The shortest piece a cut leaves. */
const SHORTEST_PIECE = scaled(60, "de");

/** True when the place `at` of `sentence` is outside a parenthesis and a quotation. */
const outside = (sentence, at) => {
  const before = sentence.slice(0, at);
  const count = (re) => (before.match(re) ?? []).length;
  return count(/\(/g) === count(/\)/g) && count(/„/g) === count(/[“”]/g);
};

/**
 * The places a sentence may be cut, by preference: after ; or : (clausePoints in
 * scripts/lib/sources/long-sentences.mjs); after a comma, but before a figure or a § (a list of citations: "§§ 107,
 * 108", "Nummer 1, 3"); before und, oder or sowie, but before a figure or a § ("Satz 1 und 2", "§ 28 und § 29"), and
 * rather where a phrase follows it, which opens with a word in lower case ("… oder als Inhaber …"), than a noun it
 * pairs with the one before ("Kreditinstituts oder Finanzdienstleistungsinstituts"); and between two words. Each
 * outside a parenthesis and a quotation, and leaving no piece shorter than SHORTEST_PIECE: [{ end, next, opens?,
 * phrase? }].
 */
function sentencePoints(sentence) {
  const fit = (p) => p.end >= SHORTEST_PIECE && sentence.length - p.next >= SHORTEST_PIECE && sentence.slice(p.end, p.next) === " " && outside(sentence, p.end);
  const clauses = clausePoints(sentence, { lang: "de" }).filter(fit);
  const commas = [...sentence.matchAll(/, (?![\d§])(?=\S)/g)].map((m) => ({ end: m.index + 1, next: m.index + 2 })).filter(fit);
  const conjunctions = [...sentence.matchAll(/ (?=(?:und|oder|sowie) (?![\d§]))/g)].map((m) => ({ end: m.index, next: m.index + 1, phrase: /^\S+ \p{Ll}/u.test(sentence.slice(m.index + 1)) })).filter(fit);
  const phrases = conjunctions.filter((p) => p.phrase);
  const words = [...sentence.matchAll(/ (?=\p{L})/gu)].map((m) => ({ end: m.index, next: m.index + 1 })).filter(fit);
  return { clauses, commas, conjunctions: phrases.length ? phrases : conjunctions, words };
}

/**
 * A sentence cut into pieces: one longer than CLAUSE_PIECE at its clauses, else at its commas, the place nearest its
 * middle first (a clause that opens with a capital counting as nearer), again and again; a piece with neither still
 * longer than COMMA_FREE before a conjunction (sentencePoints), else between two words; a shorter one is left whole.
 */
export function cutSentence(sentence) {
  if (sentence.length <= CLAUSE_PIECE) return [sentence];
  const { clauses, commas, conjunctions, words } = sentencePoints(sentence);
  let points = clauses.length ? clauses : commas;
  if (!points.length) {
    if (sentence.length <= COMMA_FREE) return [sentence];
    points = conjunctions.length ? conjunctions : words;
    if (!points.length) return [sentence];
  }
  const middle = sentence.length / 2;
  const cost = (p) => Math.abs(p.end - middle) - (p.opens ? 60 : 0);
  const best = points.reduce((a, b) => (cost(b) < cost(a) ? b : a));
  return [...cutSentence(sentence.slice(0, best.end)), ...cutSentence(sentence.slice(best.next))];
}

/** A code's sentences: the German rules with `abbreviations`, each longer than CLAUSE_PIECE cut (cutSentence). */
export function codeSentences(helpers, abbreviations = CODE_ABBREVIATIONS) {
  const words = new Set(abbreviations);
  return (text) => helpers.splitSentences(text, { abbreviations: words }).flatMap((sentence) => cutSentence(sentence.trim()));
}

/** A line that is an item's label alone or with its caption, which never ends a passage. */
const isLabel = (line) => BARE_LABEL.test(line) || CAPTION.test(line);

/**
 * A block whose lines that no passage may end on are joined to the line after them, with the line break between them,
 * so that groupStatute cuts no passage there (`glued` gathers them, for uniqueUnits, which cuts none there either):
 * - an item's label alone ("1." before the lines of a list inside the item, § 115 ZPO) or its label and caption ("1a.
 *   (Zahlungsfrist)" before the item's text, §§ 308 and 309 BGB): a passage opens with the item and its caption, as
 *   the print sets them, and none ends on a label;
 * - the last item of a list that a sentence carries on after, on a line of its own that opens in lower case ("3. für
 *   eine dieser Tätigkeiten anwirbt oder sie unterstützt" / "und dadurch Bestrebungen dient, …", § 109f StGB):
 *   groupStatute takes an item for a place a passage may end, which this one is not, so a passage that cuts the list
 *   ends on an item before it, and the next opens with that item and the sentence's end.
 */
function glueLines(block, item, glued) {
  const lines = [];
  let pending = null;
  block.lines.forEach((line, i) => {
    const text = pending === null ? line : `${pending}\n${line}`;
    const next = block.lines[i + 1];
    const carriedOn = next !== undefined && item.test(line) && /^\p{Ll}/u.test(next) && !item.test(next);
    if (isLabel(line) || carriedOn) {
      glued.add(line);
      pending = text;
    } else {
      lines.push(text);
      pending = null;
    }
  });
  if (pending !== null) throw new Error(`glueLines: a unit that ends on a label: "${pending}"`);
  return { ...block, lines };
}

/**
 * The units of a code's sections ([{ book?, label, blocks }]): each section grouped by groupStatute bound to German
 * (scripts/works/ko/_lawgo.mjs), with the code's sentences (codeSentences, with `abbreviations`) and items (`item` and
 * `firstItem`, ITEM and FIRST_ITEM of _gii.mjs where not given), each unit given its book and section, then the
 * passages that repeat another cut again (uniqueUnits in strafprozessordnung.mjs). Throws unless each section's
 * passages rebuild its lines in order, every heading, label and line once, and on a passage whose „…“ are unpaired.
 */
export function codeUnits(sections, helpers, { item = ITEM, firstItem = FIRST_ITEM, abbreviations = CODE_ABBREVIATIONS, end = passageEnd(item), what = "codeUnits" } = {}) {
  if (helpers.lang !== "de") throw new Error(`${what}: the helpers are bound to "${helpers.lang}", not German`);
  const splitSentences = codeSentences(helpers, abbreviations);
  const glued = new Set();
  const units = sections.flatMap(({ book, label, blocks }) => {
    const where = `${what} ${book ? `${book} / ` : ""}${label}`;
    const lines = blocks.flatMap((block) => [...block.headings, ...block.lines]);
    const bad = lines.find((line) => typeof line !== "string" || !line || line !== line.trim() || line.includes("\n"));
    if (bad !== undefined) throw new Error(`${where}: a line that is empty, untrimmed or not one line: ${JSON.stringify(bad)}`);
    const grouped = groupStatute(
      blocks.map((block) => glueLines(block, item, glued)),
      { splitSentences, lang: "de", item, firstItem },
    );
    const whole = lines.join("\n");
    const rebuilt = grouped.map((unit, i) => `${i ? unit.joinBefore : ""}${unit.text}`).join("");
    if (rebuilt !== whole) {
      let at = 0;
      while (at < whole.length && whole[at] === rebuilt[at]) at++;
      throw new Error(`${where}: the passages do not rebuild the text, from "${whole.slice(at, at + 60)}"`);
    }
    return grouped.map((unit) => ({ ...(book !== undefined ? { book } : {}), section: label, ...unit }));
  });
  // No cut is made again after a heading, nor after a line glued to the next (glueLines).
  const headings = new Set([...sections.flatMap(({ blocks }) => blocks.flatMap((block) => block.headings)), ...glued]);
  const unique = uniqueUnits(units, { headings, splitSentences, end });
  for (const unit of unique) {
    if ((unit.text.match(/„/g) ?? []).length !== (unit.text.match(/[“”]/g) ?? []).length) throw new Error(`${what}: a passage whose quotation marks are unpaired: "${unit.text.slice(0, 80)}…"`);
  }
  return unique;
}

/**
 * Checks what a code's reading left out and kept against the counts its module records (DROPPED, KEPT, CLEANED),
 * throwing with both where they differ.
 */
export function checkCounts(what, actual, expected) {
  for (const [name, value] of Object.entries(actual)) {
    if (JSON.stringify(value) !== JSON.stringify(expected[name])) throw new Error(`${what}: ${name} ${JSON.stringify(value)}, expected ${JSON.stringify(expected[name])}`);
  }
}

// ── The Bürgerliches Gesetzbuch ──────────────────────────────────────────────

/** The build of the law on gesetze-im-internet.de this book is read from (see the header). */
export const BUILD = { abbrev: "bgb", builddate: "20261222215511", sha256: "3ad14cc923e726f594dec554a0429c3226ec3c8bd6e21111626f72559be6ad20" };

/** A section's label within its Buch: the Abschnitt and the Titel with its title, or the Abschnitt with its title. */
const label = (path) => {
  const [buch, ...rest] = path;
  if (!buch || !rest.length) throw new Error(`${ID}: a unit outside an Abschnitt`);
  return rest.map((heading, i) => (i === rest.length - 1 ? headingCitation(heading) : heading.bez)).join(", ");
};

/**
 * The share of the passages that may end inside a sentence, for the corpus tests and `node scripts/check-book.mjs
 * buergerliches-gesetzbuch --lang=de --ends=<PASSAGE_END.source> --cut-limit=<CUT_LIMIT>`: lead-ins of a list too long
 * to share a card with it, and sentences longer than a card cut at a comma (see the header).
 */
export const CUT_LIMIT = 0.005;
/** The share of the passages that may open in lower case: those after such a cut, or after a clause cut at ; or :. */
export const START_LIMIT = 0.005;

/** What the book leaves out, sets right and keeps (see the header), checked on every build. */
export const DROPPED = { repealed: 65, repealedLines: 19, placeholders: 0, repealedOther: 1, emptyHeadings: [] };
export const CLEANED = { composed: 0, noteCalls: 0, dashes: 2, emptyItems: 0 };
export const KEPT = { units: 2484, sections: 112 };

/** The titles of the five books, a Buch each, in order. */
export const BOOKS = ["Buch 1: Allgemeiner Teil", "Buch 2: Recht der Schuldverhältnisse", "Buch 3: Sachenrecht", "Buch 4: Familienrecht", "Buch 5: Erbrecht"];

/** The BGB's sections ([{ book, label, blocks }], a book per Buch), read from its pinned build and checked. */
export async function bgbSections() {
  const { units, dropped, cleaned, lines } = await codeLaw(BUILD);
  const books = [];
  for (const unit of units) {
    if (unit.kind === "heading" && unit.level === 1) books.push([]);
    else if (!books.length) throw new Error(`${ID}: a unit before the first Buch`);
    books.at(-1).push(unit);
  }
  const emptyHeadings = [];
  const sections = books.flatMap((run) => {
    const book = codeCitation(run[0], lines);
    const read = codeSections(run, { depth: 3, label, lines, what: `${ID} ${book}` });
    emptyHeadings.push(...read.emptyHeadings);
    return read.sections.map((section) => ({ book, ...section }));
  });
  const kept = { units: sections.reduce((n, s) => n + s.blocks.length, 0), sections: sections.length };
  checkCounts(ID, { DROPPED: { ...dropped, emptyHeadings }, CLEANED: cleaned, KEPT: kept, BOOKS: [...new Set(sections.map((s) => s.book))] }, { DROPPED, CLEANED, KEPT, BOOKS });
  return sections;
}

export default {
  id: ID,
  title: "Bürgerliches Gesetzbuch",
  englishTitle: "German Civil Code",
  language: "de",
  author: "Deutschland",
  category: "history-documents",
  yearLabel: "1896",
  description:
    "Vom Allgemeinen Teil über das Recht der Schuldverhältnisse, das Sachenrecht und das Familienrecht bis zum Erbrecht, das deutsche bürgerliche Recht in seiner geltenden Fassung.",
  credit: { text: "gesetze-im-internet.de (Bundesministerium der Justiz und Bundesamt für Justiz)", url: "https://www.gesetze-im-internet.de/bgb/" },
  joiner: "\n",
  // One entry for the five books: its units carry their Buch (`book`), so that no passage repeats another in any book.
  books: [
    {
      title: BOOKS[0],
      load: () => bgbSections(),
      units: (sections, helpers) => codeUnits(sections, helpers, { what: ID }),
    },
  ],
};

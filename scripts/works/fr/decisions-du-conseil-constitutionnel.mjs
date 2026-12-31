// Décisions du Conseil constitutionnel: eighteen of the decisions that made the Conseil constitutionnel's case law,
// from its refusal to review a law the people had adopted by referendum (62-20 DC, 6 November 1962) to its review of
// the immigration law of 2024 (2023-863 DC, 25 January 2024).
//
// Source: the DILA's open-data base CONSTIT, its full stock Freemium_constit_global_20261108-140000.tar.gz of 8
// November 2026 (https://echanges.dila.gouv.fr/OPENDATA/CONSTIT/, 7,423 decisions from 1958 to 16 October 2026; its
// SHA-256 is CONSTIT_STOCK's in scripts/works/fr/_dila-juri.mjs). The decisions' XML files were taken out of it once,
// unchanged, into scripts/sources/decisions-du-conseil-constitutionnel/constit.tar.gz (ARCHIVE, pinned by SHA-256, its
// manifest naming the stock and the stock's SHA-256; `node scripts/works/fr/_dila-juri.mjs extract` with the ids of
// DECISIONS and DUPLICATES makes it again), and the module reads that archive (loadDecisions). The Licence Ouverte 2.0
// under which the DILA publishes the base asks for its name, the file's name and date and a link to it: the work's
// `credit` (dilaCredit). Decisions of a court are official acts, free of copyright in France, and edicts of government
// that the US does not protect either.
//
// Edition: the decisions as the base gives them, the text the Journal officiel published. Measured against a second
// witness before it was trusted: the Conseil's own pages of the eighteen decisions
// (www.conseil-constitutionnel.fr/decision/<year>/<number>.htm, fetched once to .cache/web/fr/cc/decisions/ for the
// check; the build does not read them), word for word over the 106,700 words: the two texts differ in one slip of the
// base, "nécessairepar" for "nécessaire par" (2004-505 DC), one heading the base leaves out before considérant 56 of
// 84-181 DC, "Quant à l'ensemble de l'article 13", and the capitals of "LE CONSEIL CONSTITUTIONNEL," (99-412 DC), each
// put right from the Conseil's text (ERRATA), as is a space the base leaves out after a semicolon ("laïcité ;que",
// 2004-505 DC); and in the numbers 1 to 13 of the considérants of 99-412 DC, which the base gives and the page does not,
// kept. The Conseil's text keeps its own slips, and so does this one ("la loi du 1er févier 1994", 2010-14/22 QPC; "les
// articles 63, 63 1, 63-4"). Every quotation mark the base types as a straight " is a « or » on the Conseil's page, and
// the two agree mark for mark, but where the page reverses a nested pair (»personne«, 84-181 DC; »étudiant«, 93-325 DC).
// Both texts run two paragraphs of an article 2023-849 DC quotes into the line before ("…par une loi organique. « Si
// l'Assemblée nationale…", "…des annexes :« 1° Présentant…"), where the « reads as a quotation opened inside the
// quotation: each starts a line, as the paragraphs after it do (ERRATA).
//
// What is taken: each decision's text, the base's BLOC_TEXTUEL/CONTENU, whole: from its opening ("Le Conseil
// constitutionnel, / Saisi …", "LE CONSEIL CONSTITUTIONNEL A ÉTÉ SAISI …") through its visas and considérants (or, from
// 2016, its numbered paragraphs) to its dispositif, and, where the decision has them, the line that says when the
// Conseil deliberated and who sat, its president's signature and the day it was made public. The older decisions end
// on their last article, as the Journal officiel printed them. Left out: the referrals (SAISINES) and the government's
// observations (OBSERVATIONS) the base keeps beside each decision, which members of Parliament and the government
// wrote; the record's metadata (its title, the Journal officiel's reference, the ECLI); the Conseil's abstracts and
// commentaries, which are not in the base. The base holds two of the decisions twice, under two ids (74-54 DC and
// 99-419 DC, DUPLICATES): both records are vendored, and dedupeDecisions keeps the original of each, the two texts being
// the same.
//
// Cleaning, typography only (decisionLines): French spacing on every line (frenchSpacing in
// scripts/lib/french-spacing.mjs); the straight quotation marks of the older records as the guillemets the Journal
// officiel and the Conseil's pages set, each read as opening or closing by the spaces and letters on either side of it
// (a quotation inside a quotation opens a second pair: « Dans la présente loi : 1° le mot « personne » désigne… »), and
// one that opens a line while a quotation is open carrying it on (guillemets); a quotation of several paragraphs, which
// the Conseil's text opens again with a « at each, carries on with the guillemet de suite instead, as the corpus reads
// it (REOPENED); the non-breaking hyphens (U+2011) of 2023-863 DC as hyphens; the two straight apostrophes 2010-14/22
// QPC types among its 295 curly ones as curly (APOSTROPHES); "D É C I D E :", set in spaced capitals, as "DÉCIDE :"
// (TYPOGRAPHY). The base's capitals without accents in some headings (CITOYENNETE, CONSTITUTIONNALITE) stay, as French
// capitals often are set.
//
// Sections: one per decision, in the order of their dates, labelled as the Conseil cites them: "Décision n° 74-54 DC du
// 15 janvier 1975" (decisionLabel in _dila-juri.mjs).
//
// Grouping (decisionUnits): every line of the decision (a visa, a considérant, a heading, an article, an item of a
// list, a quoted paragraph of a law) starts a line; groupSection from madame-bovary.mjs groups each decision's lines and
// reads the passages back against the text character by character, which proves that nothing is lost, repeated or
// changed. A considérant is one clause of the decision's one sentence, and ends on a semicolon: a passage may end there
// as on a sentence (CLAUSE_END), and a line longer than a card is given to grouping in its clauses, cut after each
// semicolon outside a quotation (clausePieces); a sentence still longer than a card is cut at a comma (the lists of the
// members of Parliament who referred a law, the line of the members who sat). A line that ends neither a sentence nor a
// clause (Le Conseil constitutionnel, / Décide : / Article premier : / - SUR … :, a lead-in to a list, a line of a list
// that runs on with a comma, a signature) stays with the line after it. A quotation a passage cuts is closed at its end
// and opened again at the next one's start (opens, closes). The text's own abbreviations (MM., M., L. 111-3, art.,
// al., p. 100, n°) end no sentence, nor does a Roman numeral that numbers a paragraph of a law (« II. Lorsque…,
// ABBREVIATIONS). The decisions repeat their formulas, and a passage that would repeat another word for word is joined
// to a neighbour, or the two are cut again elsewhere (uniqueUnits), so that the build joins none by its own rules. A
// passage ends on a sentence or a clause, but where a list of names or a sentence longer than a card was cut at a comma
// (CUT_LIMIT), and opens in lower case where it carries a considérant on (START_LIMIT).
//
// The reader of the decisions' lines (decisionLines, decisionUnits, uniqueUnits, guillemets, ABBREVIATIONS,
// ABBREVIATION_END) is exported for arrets-de-la-cour-de-cassation.mjs, which reads the CASS base the same way.

import { fileURLToPath } from "node:url";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { scaled } from "../../lib/languages.mjs";
import { joinable, joinUnits, repeatKey } from "../../lib/repeats.mjs";
import { CONSTIT_STOCK, decisionLabel, dedupeDecisions, loadDecisions } from "./_dila-juri.mjs";
import { dilaCredit } from "./_dila.mjs";
import { withAbbreviations } from "./les-dieux-ont-soif.mjs";
import { carriedSections, groupSection } from "./madame-bovary.mjs";

const ID = "decisions-du-conseil-constitutionnel";
const TITLE = "Décisions du Conseil constitutionnel";

// ── The decisions' lines (shared with arrets-de-la-cour-de-cassation) ───────────────────────────────────────────

/**
 * Words whose full stop ends no sentence in the decisions, beyond the French ones the chunker knows (MM., Mme, M. and
 * the initials, al., p., c., art. before a figure): the Roman numerals that number the paragraphs of a law the
 * decisions quote (« II. Lorsque…, « IV. Sous les réserves…) or a part of a text (le titre XV. Le…), read so, as a
 * sentence of their own would leave a passage on an item's number.
 */
export const ABBREVIATIONS = ["ii", "iii", "iv", "vi", "vii", "viii", "ix", "xi", "xii", "xiii", "xiv", "xv", "xvi", "xvii", "xviii", "xix", "xx"];

/**
 * A passage that ends on one of the text's abbreviations, for the tests: M., MM., Mme, Mmes, Me, art., al., cf., p.,
 * c., L., R. and L.O. before an article's number, or the Roman numeral that numbers a paragraph of a quoted law, right
 * after its guillemet (« II.). A passage never ends on one.
 */
export const ABBREVIATION_END = /(?:^|[\s(«»'’])(?:MM|Mmes?|Mlle|Me|M|Art|art|al|cf|[pc]|L|R|L\.O)\.$|[«»\n][\u202F\u00A0 ]?[IVX]+\.$/u;

/** A card: the longest passage groupProse makes in French, and the longest uniqueUnits makes. */
const CARD = scaled(650, "fr");

/**
 * U+E021 three times: the three dots of a name the base leaves out (M. X..., Mme K... S...), while the text is grouped,
 * so that the sentence rules see no sentence end in them before the capital of the next name. Set back to "..." in each
 * passage. (groupCut marks its own reopened quotations with U+E001.)
 */
const DOTS = "\uE021\uE021\uE021";
/** The three dots after a capital that stands for a name the base leaves out: X..., d'X..., (V...). */
const NAME_DOTS = /(?<=(?:^|[\s(«'’\u00A0\u202F])\p{Lu})\.\.\.(?!\.)/gu;
/**
 * U+E022: the full stop after the number a considérant or a paragraph opens with ("56. Considérant…"), while the text is
 * grouped. The chunker takes a number alone before its full stop for a paragraph's, which ends no sentence, but not
 * where a heading without a stop is grouped with the paragraph after it ("Quant à l'ensemble de l'article 13 56.
 * Considérant…"), where it would end one on the number. Set back to "." in each passage.
 */
const NUMBER_STOP = "\uE022";
/** The full stop of the number a line opens with, before the capital of its first word. */
const LINE_NUMBER = /^(\d{1,3})\.(?= \p{Lu})/u;

/**
 * The straight quotation marks of a decision's lines as guillemets: each " is an opening mark where it stands after a
 * space, the line's start or an opening bracket or apostrophe and before a letter (qu'"aucune faute), a closing one where
 * it stands after a letter or a mark and before a space, a mark or the line's end, and where the spaces say neither (" La
 * loi fixe… "), an opening one if no quotation is open and a closing one if one is. A " that opens a line while a
 * quotation an earlier line opened is still open carries it on (a « too, which carryQuotations sets as the guillemet de
 * suite). Throws, naming `where`, on a closing mark with no quotation open, or a quotation left open at the end. Gives
 * { lines, marks }: the lines with « and », and how many straight marks were set.
 */
export function guillemets(lines, where) {
  let depth = 0;
  let openedOn = -1;
  let marks = 0;
  const out = lines.map((line, k) =>
    line.replace(/"/g, (_, i) => {
      marks++;
      const before = i === 0 ? "" : line[i - 1];
      const after = line[i + 1] ?? "";
      const spaceBefore = before === "" || /[\s(\['’«]/.test(before);
      const spaceAfter = after === "" || /[\s.,;:)\]!?»…]/.test(after);
      if (i === 0 && depth > 0 && k !== openedOn) return "«";
      const opens = spaceBefore && !spaceAfter ? true : !spaceBefore && spaceAfter ? false : depth === 0;
      if (opens) {
        if (depth === 0) openedOn = k;
        depth++;
        return "«";
      }
      if (depth === 0) throw new Error(`${where}: a closing quotation mark with none open: "${line.slice(Math.max(0, i - 40), i + 10)}"`);
      depth--;
      return "»";
    }),
  );
  if (depth !== 0) throw new Error(`${where}: a quotation left open at the end`);
  return { lines: out, marks };
}

/**
 * A decision's lines as groupSection's paragraphs ({ text, kind, before }), its typography set as the corpus sets it
 * (see the header):
 *   - `typography`: whole lines replaced, { line: replacement }, each of which must be found (spaced capitals);
 *   - the straight quotation marks set as guillemets (guillemets);
 *   - `apostrophes`: how many straight apostrophes a record that types its apostrophes curly has, set as curly (a record
 *     typing both kinds otherwise throws);
 * and then U+2011 as a hyphen, French spacing, the dots of a name left out as DOTS and the full stop of a line's number
 * as NUMBER_STOP. Every line starts a line of its passage (`before` "\n"); a line longer than a card is given in its
 * clauses (clausePieces), each after the first running on in the line (`before` " "), and each piece that ends on a
 * semicolon takes CLAUSE_END. A piece that ends neither a sentence nor a clause is kind "lines", which groupSection keeps
 * with the line after it: one that ends on a comma or on no mark, or a short one on a colon (a heading, a lead-in); the
 * others are "prose". Returns { paragraphs, stats } (how many quotation marks, hyphens, names, clauses and clause ends
 * were set).
 */
export function decisionLines(lines, { where, typography = {}, apostrophes = 0 }) {
  const found = new Set();
  let text = lines.map((line) => {
    if (!Object.hasOwn(typography, line)) return line;
    found.add(line);
    return typography[line];
  });
  for (const line of Object.keys(typography)) if (!found.has(line)) throw new Error(`${where}: no line "${line}"`);
  const { lines: quoted, marks: quotes } = guillemets(text, where);
  text = quoted;
  const joined = text.join("\n");
  const straightApostrophes = (joined.match(/'/g) ?? []).length;
  const curly = (joined.match(/’/g) ?? []).length;
  if (apostrophes ? straightApostrophes !== apostrophes : straightApostrophes && curly) {
    throw new Error(`${where}: ${straightApostrophes} straight and ${curly} curly apostrophes (apostrophes: ${apostrophes})`);
  }
  if (apostrophes) text = text.map((line) => line.replaceAll("'", "’"));
  const hyphens = (joined.match(/\u2011/g) ?? []).length;
  let names = 0;
  let clauses = 0;
  let clauseEnds = 0;
  let depth = 0;
  const paragraphs = text.flatMap((line) => {
    const spaced = frenchSpacing(line.replaceAll("\u2011", "-"))
      .replace(NAME_DOTS, () => {
        names++;
        return DOTS;
      })
      .replace(LINE_NUMBER, `$1${NUMBER_STOP}`);
    const cut = clausePieces(spaced, depth);
    depth = cut.depth;
    const pieces = spaced.length > CLAUSE_LINE ? cut.pieces : [spaced];
    clauses += pieces.length - 1;
    if (spaced.includes(`;${CLAUSE_END}`)) throw new Error(`${where}: the text has a "${CLAUSE_END}" after a semicolon`);
    return pieces.map((piece, k) => {
      const end = /[.;:!?…](?:[\s\u00A0\u202F]*[»”"’)\]])*$/u.exec(piece)?.[0] ?? "";
      const lines = !end || (end.startsWith(":") && piece.length <= 200);
      const clause = !lines && piece.endsWith(";");
      if (clause) clauseEnds++;
      return { text: clause ? `${piece}${CLAUSE_END}` : piece, kind: lines ? "lines" : "prose", before: k === 0 ? "\n" : " " };
    });
  });
  return { paragraphs, stats: { quotes, hyphens, names, clauses, clauseEnds } };
}

/**
 * An em dash, set after the semicolon that ends a line or a clause of a decision while the text is grouped, where
 * groupProse reads a sentence's end (it ends one on a broken-off dash), so that a passage may end there as on a
 * sentence: a considérant, an attendu and each of their clauses is one clause of the decision's one sentence, and
 * groupProse would otherwise run a passage on through them to a card's length. Taken out again after grouping (the
 * texts have no dash right after a semicolon).
 */
const CLAUSE_END = "—";

/**
 * A line longer than a card is given to grouping in its clauses (clausePieces), so that a passage may end at any of
 * them, as groupProse ends one at any sentence: one sentence of clauses after semicolons, a considérant longer than a
 * card is otherwise cut where groupCut makes pieces of about 546 characters, longer than the passages it groups. A line
 * a card holds stays whole.
 */
const CLAUSE_LINE = CARD;

/**
 * A line of a decision in its clauses: cut after each semicolon that ends a clause of the considérant, outside any
 * quotation, before the lower-case word that carries the sentence on ("; que…", "; qu’ainsi…", "; d’où il suit…").
 * `depth` is how many quotations are open where the line starts (a line opening with « while one is open carries it
 * on). Gives { pieces, depth }, the quotations open at the line's end.
 */
function clausePieces(text, depth) {
  const pieces = [];
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "«" && !(i === 0 && depth > 0)) depth++;
    else if (ch === "»") depth = Math.max(0, depth - 1);
    else if (ch === ";" && depth === 0 && text[i - 1] === "\u202F" && text[i + 1] === " " && /\p{Ll}/u.test(text[i + 2] ?? "")) {
      pieces.push(text.slice(start, i + 1));
      start = i + 2;
    }
  }
  pieces.push(text.slice(start));
  return { pieces, depth };
}

/**
 * The units of the decisions, `sections` [{ label, paragraphs }] (decisionLines), in order: each section's quotations
 * carried (carriedSections; `reopened`, how many paragraphs carry a quotation on with the guillemet de suite), then
 * grouped and read back (groupSection) with ABBREVIATIONS, made unique (uniqueUnits), and the dots of the names left
 * out and the full stops of the lines' numbers set back.
 */
export function decisionUnits(sections, helpers, { id, reopened, continues = [] }) {
  carriedSections(sections, { id, reopened, continues });
  const bound = withAbbreviations(helpers, ABBREVIATIONS);
  const units = sections.flatMap(({ label, paragraphs }) =>
    groupSection(paragraphs, bound, { id, section: label }).map((unit) => ({ ...unit, text: unit.text.replaceAll(`;${CLAUSE_END}`, ";") })),
  );
  return uniqueUnits(units, { id, splitSentences: bound.splitSentences }).map((unit) => ({ ...unit, text: unit.text.replaceAll(DOTS, "...").replaceAll(NUMBER_STOP, ".") }));
}

/** The shortest passage uniqueUnits leaves where it cuts two passages again. */
const SHORTEST = scaled(60, "fr");
/** A passage's end where uniqueUnits may cut: a sentence's or a clause's (; but not :), with any closing marks. */
const RECUT_END = /[.;!?…](?:[\u00A0\u202F]?[»”’)\]])*$/u;

/**
 * The units with no passage repeating another word for word. The decisions repeat their formulas ("La présente
 * décision sera publiée au Journal officiel de la République française.", "Elles ne présentent pas non plus de lien,
 * même indirect, avec aucune autre des dispositions…"), and the four judgments of 15 April 2011 much of their
 * reasoning, and the build would join a repeated passage to a neighbour, borrowing a sentence of it by the default
 * sentence rules where the whole would not fit, which know none of the text's abbreviations. Here a repeated unit is
 * joined to the neighbour of its section, before or after it, that makes a unique passage no longer than a card, the
 * shorter of the two (joinUnits, which keeps the seam the cut took out and the marks a cut added); where neither
 * does, the two are cut again elsewhere (recut). Once all but one of a formula's passages are joined, the last is unique
 * as it stands. Throws where a repeat is left. `splitSentences` is the module's, with ABBREVIATIONS.
 */
export function uniqueUnits(units, { id, splitSentences }) {
  let list = units.map((unit) => ({ ...unit }));
  for (;;) {
    const counts = new Map();
    for (const unit of list) counts.set(repeatKey(unit.text), (counts.get(repeatKey(unit.text)) ?? 0) + 1);
    const repeated = list.flatMap((unit, i) => (counts.get(repeatKey(unit.text)) > 1 ? [i] : []));
    if (!repeated.length) return list;
    const unique = (text) => !counts.has(repeatKey(text));
    const pairs = (i) => [i - 1, i].map((at) => [at, list[at], list[at + 1]]).filter(([, a, b]) => a && b && a.section === b.section && !b.breakBefore && joinable(a, b));
    const joined = repeated
      .map((i) =>
        pairs(i)
          .map(([at, a, b]) => [at, [joinUnits(a, b, " ", "fr")]])
          .filter(([, [whole]]) => whole.text.length <= CARD && unique(whole.text))
          .sort(([, [x]], [, [y]]) => x.text.length - y.text.length)[0],
      )
      .find(Boolean);
    const fix = joined ?? repeated.map((i) => pairs(i).map(([at, a, b]) => [at, recut(a, b, { splitSentences, unique })]).find(([, cut]) => cut)).find(Boolean);
    if (!fix) throw new Error(`${id}: no neighbour makes "${list[repeated[0]].text.slice(0, 60)}…" unique on a card`);
    const [at, replacement] = fix;
    list = [...list.slice(0, at), ...replacement, ...list.slice(at + 2)];
  }
}

/**
 * Two neighbouring units of a section, `a` and `b`, cut again elsewhere so that both are unique: at the start of a
 * line of the two, or after a sentence or a clause inside one, outside any quotation, where the first piece ends a
 * sentence or a clause (RECUT_END) and both pieces fit on a card and are no shorter than SHORTEST, the cut nearest the
 * middle; not where they were cut, and not between two units a cut inside a quotation parted (their added marks).
 * [left, right], or null.
 */
function recut(a, b, { splitSentences, unique }) {
  if (a.closes || b.opens) return null;
  const whole = joinUnits(a, b, " ", "fr").text;
  const original = a.text.length;
  const points = [];
  let depth = 0;
  let offset = 0;
  for (const [k, line] of whole.split("\n").entries()) {
    if (k > 0 && depth === 0) points.push({ end: offset - 1, seam: "\n" });
    let at = 0;
    for (const sentence of splitSentences(line).flatMap((s) => s.split(/(?<=\u202F;) (?=\p{Ll})/u))) {
      const start = line.indexOf(sentence, at);
      if (start < 0) break;
      for (let i = at; i < start + sentence.length; i++) {
        const ch = line[i];
        if (ch === "«") depth++;
        else if (ch === "»") depth = i === 0 ? Math.max(depth, 1) : Math.max(0, depth - 1);
      }
      at = start + sentence.length;
      if (at < line.length && line[at] === " " && depth === 0) points.push({ end: offset + at, seam: " " });
    }
    offset += line.length + 1;
  }
  const fits = points
    .filter(({ end }) => end !== original)
    .map(({ end, seam }) => ({ left: whole.slice(0, end), right: whole.slice(end + seam.length), seam }))
    .filter(({ left, right }) => left.length <= CARD && right.length <= CARD && left.length >= SHORTEST && right.length >= SHORTEST)
    .filter(({ left, right }) => RECUT_END.test(left) && left !== right && unique(left) && unique(right))
    .sort((x, y) => Math.max(x.left.length, x.right.length) - Math.max(y.left.length, y.right.length));
  if (!fits.length) return null;
  const { left, right, seam } = fits[0];
  const { closes, ...first } = a;
  return [
    { ...first, text: left },
    { section: b.section, text: right, ...(seam !== " " ? { joinBefore: seam } : {}), ...(b.closes ? { closes: b.closes } : {}) },
  ];
}

// ── The Conseil constitutionnel ──────────────────────────────────────────────────────────────────────────────────

/** The vendored decisions (see the header): the archive and its SHA-256. */
export const ARCHIVE = {
  file: fileURLToPath(new URL("../../sources/decisions-du-conseil-constitutionnel/constit.tar.gz", import.meta.url)),
  sha256: "f4224570ce1bdcee1cb8dd652c4800384c24027f8852176889d77d32f56125ee",
};

/** The decisions, in the order of their dates: the base's id, the number and nature the Conseil cites, the date. */
export const DECISIONS = [
  ["CONSTEXT000017665198", "62-20 DC", "1962-11-06"],
  ["CONSTEXT000017665605", "71-44 DC", "1971-07-16"],
  ["CONSTEXT000017665674", "74-54 DC", "1975-01-15"],
  ["CONSTEXT000017667343", "81-132 DC", "1982-01-16"],
  ["CONSTEXT000017667697", "84-181 DC", "1984-10-11"],
  ["CONSTEXT000017667855", "85-197 DC", "1985-08-23"],
  ["CONSTEXT000017667384", "92-308 DC", "1992-04-09"],
  ["CONSTEXT000017666369", "93-325 DC", "1993-08-13"],
  ["CONSTEXT000017666553", "94-343/344 DC", "1994-07-27"],
  ["CONSTEXT000017667958", "99-412 DC", "1999-06-15"],
  ["CONSTEXT000017667969", "99-419 DC", "1999-11-09"],
  ["CONSTEXT000017664791", "2004-505 DC", "2004-11-19"],
  ["CONSTEXT000022480064", "2010-1 QPC", "2010-05-28"],
  ["CONSTEXT000022762681", "2010-14/22 QPC", "2010-07-30"],
  ["CONSTEXT000027415593", "2013-669 DC", "2013-05-17"],
  ["CONSTEXT000037434560", "2018-717/718 QPC", "2018-07-06"],
  ["CONSTEXT000047482287", "2023-849 DC", "2023-04-14"],
  ["CONSTEXT000049184156", "2023-863 DC", "2024-01-25"],
].map(([id, cited, date]) => ({ id, cited, date }));

/** The second records of the decisions the base holds twice, vendored beside them and dropped (dedupeDecisions). */
export const DUPLICATES = { CONSTEXT000049184150: "CONSTEXT000017665674", CONSTEXT000052372181: "CONSTEXT000017667969" };

/**
 * Where the base departs from the Conseil's own text of a decision (see the header), put right on the record's HTML,
 * each entry found once.
 */
export const ERRATA = {
  // 84-181 DC: the heading the Conseil sets before considérant 56.
  CONSTEXT000017667697: [["d'égalité ;<br/>56. Considérant", "d'égalité ;<br/>Quant à l'ensemble de l'article 13<br/>56. Considérant"]],
  // 99-412 DC.
  CONSTEXT000017667958: [["<br/>Le CONSEIL CONSTITUTIONNEL,<br/>", "<br/>LE CONSEIL CONSTITUTIONNEL,<br/>"]],
  // 2004-505 DC.
  CONSTEXT000017664791: [
    ["nécessairepar le tribunal", "nécessaire par le tribunal"],
    ["laïcité ;que, dans", "laïcité ; que, dans"],
  ],
  // 2023-849 DC: two paragraphs of a text the decision quotes run on in the line before, as on the Conseil's page,
  // their « reading there as a quotation opened inside the quotation; each starts a line, as the paragraphs after them do.
  CONSTEXT000047482287: [
    ["une loi organique. «\u00A0Si l’Assemblée", "une loi organique.<br/>«\u00A0Si l’Assemblée"],
    ["des annexes :«\u00A01° Présentant", "des annexes :<br/>«\u00A01° Présentant"],
  ],
};

/** Lines set in spaced capitals, set as words (decisionLines' `typography`), by decision. */
export const TYPOGRAPHY = {
  CONSTEXT000017667958: { "D É C I D E :": "DÉCIDE :" },
  CONSTEXT000027415593: { "D É C I D E :": "DÉCIDE :" },
};

/** The decision that types two straight apostrophes among its curly ones (decisionLines' `apostrophes`). */
export const APOSTROPHES = { CONSTEXT000022762681: 2 };

/** How many paragraphs open with « a quotation the one before leaves open, each carried on with the guillemet de suite. */
export const REOPENED = 79;

/**
 * The share of the work's passages that may end inside a sentence, for the corpus tests and `node
 * scripts/check-book.mjs decisions-du-conseil-constitutionnel --lang=fr --cut-limit=0.052`: the lists of the members of
 * Parliament who referred a law, which the decisions of 1974 to 2024 give in their opening sentence and which run to
 * thousands of characters, are cut at their commas, and so are the sentences longer than a card with no semicolon or
 * colon to cut at; three decisions end on their president's signature or on the list of the members who sat, with no
 * stop after it (94-343/344 DC, 99-412 DC, 2004-505 DC). 100 of the 1,951 passages as cut (5.13%).
 */
export const CUT_LIMIT = 0.052;

/**
 * The share of the work's passages that may open in lower case, for the corpus tests: a considérant (until 2016) is one
 * sentence of clauses after semicolons ("Considérant que …; que …; qu'ainsi …;"), and one longer than a card is grouped
 * in its clauses, so that the passage after a cut opens on the clause ("que …", "qu'il …"); so does the second line of
 * a list of members of Parliament that runs on from the first ("et, d'autre part, le 14 septembre 1984, par MM …").
 * 240 of the 1,951 passages as cut (12.30%).
 */
export const START_LIMIT = 0.125;

/** The decisions, read from the archive, checked against DECISIONS and DUPLICATES, one record of each. */
export function loadConstit(archive = ARCHIVE) {
  const records = loadDecisions(archive.file, archive.sha256, { errata: ERRATA });
  const { decisions, dropped } = dedupeDecisions(records);
  const droppedIds = Object.fromEntries(dropped.map((d) => [d.dropped, d.kept]));
  if (JSON.stringify(droppedIds) !== JSON.stringify(DUPLICATES)) throw new Error(`${ID}: the duplicates dropped are ${JSON.stringify(droppedIds)}`);
  const cited = decisions.map((d) => ({ id: d.id, cited: `${d.number} ${d.nature}`, date: d.date }));
  if (JSON.stringify(cited) !== JSON.stringify(DECISIONS)) throw new Error(`${ID}: the archive's decisions are not DECISIONS: ${JSON.stringify(cited)}`);
  return decisions;
}

/** The decisions as sections [{ label, paragraphs }] (decisionLines), with what the typography set, by decision. */
export function constitSections(decisions) {
  return decisions.map((decision) => {
    const label = decisionLabel(decision);
    const { paragraphs, stats } = decisionLines(decision.lines, {
      where: `${ID}: ${label}`,
      typography: TYPOGRAPHY[decision.id],
      apostrophes: APOSTROPHES[decision.id] ?? 0,
    });
    return { label, paragraphs, stats };
  });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Decisions of the French Constitutional Council",
  language: "fr",
  author: "Conseil constitutionnel",
  category: "history-documents",
  yearLabel: "1962–2024",
  description:
    "Dix-huit décisions qui ont fait la jurisprudence du Conseil constitutionnel, du référendum de 1962 à la loi sur l'immigration de 2024, en passant par la liberté d'association, l'interruption volontaire de grossesse, les nationalisations, le pluralisme de la presse, le traité de Maastricht, le pacte civil de solidarité, la garde à vue, le mariage des couples de même sexe et le principe de fraternité.",
  credit: dilaCredit("CONSTIT", CONSTIT_STOCK.file),
  books: [
    {
      title: TITLE,
      load: () => loadConstit(),
      units: (decisions, helpers) => {
        const units = decisionUnits(constitSections(decisions), helpers, { id: ID, reopened: REOPENED });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

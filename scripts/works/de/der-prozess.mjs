// Der Prozess, Franz Kafka (1883–1924): the novel as Max Brod first published it from Kafka's papers, Berlin: Verlag
// Die Schmiede, 1925 ("Die Romane des XX. Jahrhunderts"), its ten chapters from K.'s arrest to his death in the quarry.
//
// Source: Project Gutenberg #69327 (released 11 November 2022, updated 19 October 2024; Jeroen Hellingman and the Online
// Distributed Proofreading Team, from page images of the Internet Archive's Canadian Libraries), the file the build's
// fetchText caches as .cache/gutenberg/69327.txt from the mirror gutenberg.pglaf.org, pinned by its SHA-256 (SHA256;
// gutenbergText in scripts/lib/sources/gutenberg.mjs). Its title page reads "Franz Kafka / Der Prozess / Roman / Verlag
// Die Schmiede / Berlin / 1925". Edition: Brod's first edition is the text that made the novel known, as for Kafka's
// other novels; it is public domain at home (Kafka died in 1924) and in the US (published in 1925; its renewal of 1952
// ran out at the end of 2020). Brod's later editions (from 1935, with the passages he had first left out) and the
// critical editions are not used: what they add is still protected in the US. Brod says in his afterword that the
// division into chapters and their headings are Kafka's.
//
// The transcription was measured against the print. It was collated word by word and mark by mark with de.wikisource's
// transcription of the same edition ("Der Prozess", its ten chapters' pages at the revisions of the dump of 1 December
// 2026, 401 scan pages, all validated) and with the OCR the Internet Archive made of another copy of it
// (prozess0000kafka_1925); every place where the two transcriptions differ and the OCR does not side with this one was
// read on the ÖNB's scan of the book (ANNO-Buch 318). Of those, 18 are departures of this transcription from the print
// (ERRATA: words such as "angezogenen" for "angezogen", "Barte" for "Bärte", "ihn" for the print's "ihm" twice,
// "ausforschen" for "auszuforschen", an "er" and a "nur" left out, and seven marks, as "Lächeln, „Guten" for "Lächeln.
// „Guten" or "K.s" for "K.’s"), about 0.25 in 1,000 words: the print's reading is restored. At five places the
// transcription mends a slip of the printer's, and its reading is kept, as errata are: "das" for the print's "daß" twice
// ("dem telephonischen Gespräch zu, das gerade hergestellt worden war", "das Vertrauen, das er in mich setzt"), the
// print's "ein ein" at a line's end read once, and the opening ‚ and closing “ the print leaves out of two speeches. It
// keeps the print's own slips ("Untersuchungsricher", "des Direktor-Stellvertreter, der"), and so does this text. At the
// other places where the two transcriptions differ (about 170 words and marks, most of them de.wikisource's "-en" for the
// print's "Aussehn", "stehn", "eingestehn"), the OCR reads as this one does.
//
// Cleaning: the print's dash is an en dash between spaces (read on the scan: "z. B.“ – er zeigte auf Willem –", p. 147),
// which the transcription keys as an em dash, and once as a hyphen between spaces ("An einem Wintervormittag - draußen
// fiel Schnee"): each is the en dash (printTypography). Its quotation marks („…“, and ‚…‘ for K.'s thoughts) and its
// apostrophes are the print's already. The print's spelling and punctuation stay ("telephonieren", "Bureau", "sehn",
// "½10 Uhr", "40 jähriger").
//
// Left out: the title page, Brod's afterword ("Nachwort", still protected at home until the end of 2038, Brod having
// died in 1968), and the chapters' headings, which are the sections' labels. Nothing of the novel is left out.
//
// Sections: the ten chapters, cited by the print's headings, the chapter's number and its title joined with a comma, in
// German case ("Erstes Kapitel, Verhaftung · Gespräch mit Frau Grubach · Dann Fräulein Bürstner"), the middle dots as
// printed. The print parts two scenes with an asterisk once, in the first chapter, before "In diesem Frühjahr pflegte K.
// die Abende" (p. 29), which the transcription marks with a wider gap: the passage after it opens after a hard break
// (`breakBefore`), which no merge crosses. de.wikisource's pages leave the wider space there too, and nowhere else.
//
// Passages: each chapter grouped scene by scene with novelUnits (effi-briest.mjs: groupBlocks, which cuts a sentence
// longer than a card at its clauses, after a comma where no ; or : will do, joins a fragment too short for a passage to
// a neighbour, closes and reopens a quotation a passage cuts, a ‚…‘ too, and reads every passage back against the text,
// so that nothing is left out, repeated or changed). Two of Kafka's periods longer than a card, with no ; or : in them,
// are cut at a comma, within the corpus's limit. The German sentence rules read "K." before a capital as an initial, so a
// sentence that ends on it ("sagte K.") goes on into the next, the safe way to be wrong; "z. B." is an abbreviation they
// know, and no passage ends on one.
//
// The reader of these Gutenberg transcriptions below (readTranscription, printTypography, guillemetUnits, byStage) is
// shared with die-verwandlung, in-der-strafkolonie, das-urteil and bahnwaerter-thiel.

import { quotesUnpaired, taleStagesFor } from "../../lib/corpus-rules.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { groupBlocks, proseBlock, verseBlock } from "../../lib/sources/prose-verse.mjs";
import { novelUnits } from "./effi-briest.mjs";

// ── Shared: German stories from Project Gutenberg ────────────────────────────────────────────────────────────────
// Die Verwandlung, In der Strafkolonie, Das Urteil and Bahnwärter Thiel read theirs with these too.

/** A row of asterisks, which the transcriptions set where the print parts two scenes with an ornament. */
const ASTERISKS = /^\*(?:\s+\*)+$/;

/** A text's lines as blocks between blank lines: [{ at (1-based line), gap (blank lines before it), lines }]. */
function blocksOf(lines) {
  const blocks = [];
  let block = null;
  let gap = 0;
  lines.forEach((line, i) => {
    if (line.trim() === "") {
      block = null;
      gap += 1;
    } else if (block) block.lines.push(line);
    else {
      blocks.push((block = { at: i + 1, gap, lines: [line] }));
      gap = 0;
    }
  });
  return blocks;
}

/**
 * The transcription's typography set as the print's, each change counted by kind in `counts`:
 *   - `dash`, the print's dash, for the transcription's "--" and, where the print's dash is not the em dash, for its
 *     "—" (`dashes`), and for a hyphen between two spaces (`hyphens`);
 *   - `quotes` "low", for a print that quotes in „…“ with ‚…‘ inside, which the transcription keys as »…« and '…': each
 *     » is the „ and each « the “ (`guillemets`), and a straight ' that opens a word the ‚, one after a word while a ‚
 *     is open the ‘ (`singles`); "reversed" keeps the »…« the print sets, or the transcription gives;
 *   - any other straight ' is the print's curved apostrophe (`apostrophes`: "hör’", "gibt’s");
 *   - the underscores the transcription sets around a word printed letter-spaced go (`spaced`).
 * Throws on a ‚ left open at the end of the text, on an underscore left over and on a straight double quotation mark.
 */
export function printTypography(text, { dash, quotes }, counts) {
  const count = (key) => {
    counts[key] = (counts[key] ?? 0) + 1;
  };
  let out = text.replace(/_([^_]+)_/g, (_, words) => (count("spaced"), words));
  if (/[_"]/.test(out)) throw new Error(`printTypography: an underscore or a straight quotation mark in "${out.slice(0, 80)}"`);
  out = out.replace(/--/g, () => (count("dashes"), dash));
  if (dash !== "—") out = out.replace(/—/g, () => (count("dashes"), dash));
  out = out.replace(/(?<=\s)-(?=\s)/g, () => (count("hyphens"), dash));
  if (quotes === "low") out = out.replace(/[»«]/g, (mark) => (count("guillemets"), mark === "»" ? "„" : "“"));
  else if (quotes !== "reversed") throw new Error(`printTypography: quotes "${quotes}"`);
  let open = 0;
  out = out.replace(/'/g, (_, i, s) => {
    if (quotes === "low" && /[\s„(]/.test(s[i - 1] ?? " ") && /\S/.test(s[i + 1] ?? " ")) {
      open += 1;
      count("singles");
      return "‚";
    }
    if (quotes === "low" && open > 0) {
      open -= 1;
      count("singles");
      return "‘";
    }
    count("apostrophes");
    return "’";
  });
  if (open) throw new Error(`printTypography: a ‚ left open in "${out.slice(0, 80)}"`);
  return out;
}

/**
 * Errata, [as transcribed (with the print's typography set), as printed, how many times (1 if not given)]: `apply`
 * makes them in a text, `check` throws unless each was made as often as it says.
 */
export function errataFor(errata, what) {
  const made = errata.map(() => 0);
  return {
    apply: (text) =>
      errata.reduce((out, [from, to], i) => {
        const found = out.split(from).length - 1;
        made[i] += found;
        return found ? out.replaceAll(from, to) : out;
      }, text),
    check: () =>
      errata.forEach(([from, , times = 1], i) => {
        if (made[i] !== times) throw new Error(`${what}: the erratum "${from}" was made ${made[i]} times, not ${times}`);
      }),
  };
}

/**
 * A work's text in one Gutenberg file as sections [{ label, scenes }], each scene a list of blocks for groupBlocks
 * (proseBlock and verseBlock in scripts/lib/sources/prose-verse.mjs), in reading order. Each block between blank lines is
 * a paragraph, its lines joined with a space (the transcriptions join a word the print breaks at a line's end, and keep
 * the hyphen of one that finishes later, "Bahn- oder Telegraphenarbeiter"); its typography is set as the print's
 * (printTypography) and its errata made. `spec`:
 *   - `what`, the work's id, for errors; `from`, the trimmed first line of the block the work opens with, and `until`,
 *     that of the block it ends before (null: the end of the file), each found once;
 *   - `sections`, [{ heading, label }] in order: the trimmed lines of the blocks of the section's heading, one line each
 *     (none for a section with no heading of its own), which are left out, the label being its citation;
 *   - `wideGap`, a number of blank lines: a block after at least that many, not the first of its section, opens a
 *     scene, as a row of asterisks does (the transcriptions' two ways of marking where the print parts scenes);
 *     `breaks`, how many scene breaks the text has;
 *   - `lines`, the trimmed first lines of the blocks the print sets as lines of their own (a dedication): each a block
 *     of lines, and the paragraph after it starts a line;
 *   - `typography` ({ dash, quotes }) and `expected`, the changes printTypography must make, by kind; `errata`.
 * Throws on a block with no lower-case letter that is not named (a heading not accounted for), on a line ending in a
 * lone hyphen before a word that is not "und" or "oder", and on anything the checks do not find as they say.
 */
export function readTranscription(text, spec) {
  const { what, from, until = null, sections, wideGap = 0, breaks = 0, lines: setApart = [], typography, expected = {}, errata = [] } = spec;
  const blocks = blocksOf(text.replace(/\r\n?/g, "\n").split("\n"));
  const opening = (line, start = 0) => {
    const found = blocks.flatMap((block, i) => (i >= start && block.lines[0].trim() === line ? [i] : []));
    if (found.length !== 1) throw new Error(`${what}: ${found.length} blocks open with "${line}", not one`);
    return found[0];
  };
  const first = opening(from);
  const last = until === null ? blocks.length : opening(until);
  const counts = {};
  const fixes = errataFor(errata, what);
  const read = (t) => fixes.apply(printTypography(t, typography, counts));
  const seen = new Set();
  let b = first;
  let found = 0;
  const out = sections.map((section, s) => {
    for (const line of section.heading) {
      const block = blocks[b];
      if (!block || b >= last || block.lines.length !== 1 || block.lines[0].trim() !== line) throw new Error(`${what}: the heading "${line}" is not at line ${block?.at}`);
      b += 1;
    }
    const next = sections[s + 1];
    const end = next ? opening(next.heading[0], b) : last;
    if (end > last) throw new Error(`${what}: the heading "${next.heading[0]}" is after the end`);
    const scenes = [[]];
    let previous = null;
    for (; b < end; b += 1) {
      const block = blocks[b];
      const trimmed = block.lines.map((line) => line.trim().replace(/\s+/g, " "));
      const where = `line ${block.at}`;
      if (ASTERISKS.test(trimmed.join(" "))) {
        if (!scenes.at(-1).length) throw new Error(`${what}: a scene break at ${where} with nothing before it`);
        scenes.push([]);
        found += 1;
        continue;
      }
      if (wideGap && block.gap >= wideGap && scenes.at(-1).length) {
        scenes.push([]);
        found += 1;
      }
      trimmed.forEach((line, i) => {
        if (/(?<!-)-$/.test(line) && !/^(?:und|oder) /.test(trimmed[i + 1] ?? "")) throw new Error(`${what}: a line ending in a hyphen at ${where}: "${line}"`);
      });
      if (setApart.includes(trimmed[0])) {
        seen.add(trimmed[0]);
        scenes.at(-1).push(verseBlock(trimmed.map(read), "\n"));
        previous = "lines";
        continue;
      }
      if (!/\p{Ll}/u.test(trimmed.join(" "))) throw new Error(`${what}: a block like a heading at ${where}: "${trimmed.join(" | ")}"`);
      scenes.at(-1).push(proseBlock(read(trimmed.join(" ")), previous === "lines" ? "\n" : " "));
      previous = "prose";
    }
    if (scenes.some((scene) => !scene.length)) throw new Error(`${what}: an empty scene in "${section.label}"`);
    return { label: section.label, scenes };
  });
  if (b !== last) throw new Error(`${what}: the text stops at line ${blocks[b]?.at}, not at its end`);
  if (found !== breaks) throw new Error(`${what}: ${found} scene breaks, not ${breaks}`);
  for (const line of setApart) if (!seen.has(line)) throw new Error(`${what}: the lines set apart "${line}" are not found`);
  fixes.check();
  const keys = [...new Set([...Object.keys(counts), ...Object.keys(expected)])];
  if (keys.some((key) => (counts[key] ?? 0) !== (expected[key] ?? 0))) throw new Error(`${what}: typography made ${JSON.stringify(counts)}, not ${JSON.stringify(expected)}`);
  return out;
}

/**
 * The units of a text that quotes in the reversed guillemets »…« and nothing inside them (readTranscription's sections):
 * each scene grouped with groupBlocks (scripts/lib/sources/prose-verse.mjs), which cuts a sentence longer than a card at
 * its clauses, after a comma where no ; or : will do, joins a fragment too short for a passage to a neighbour, closes and
 * reopens a quotation a passage cuts and reads every passage back against the text; the first unit of each scene after
 * the first opens after a hard break (`breakBefore`), which no merge crosses. Throws on a quotation inside another and on
 * a passage whose guillemets are unpaired (quotesUnpaired).
 */
export function guillemetUnits(sections, helpers, what) {
  return sections.flatMap(({ label, scenes }) =>
    scenes.flatMap((scene, k) => {
      const where = `${what}: ${label}`;
      for (const block of scene) {
        if (/[„“‚‘›‹]/.test(block.text)) throw new Error(`${where}: a mark of another style: "${block.text.slice(0, 60)}"`);
        let depth = 0;
        for (const mark of block.text.match(/[»«]/g) ?? []) {
          depth += mark === "»" ? 1 : -1;
          if (depth > 1) throw new Error(`${where}: a quotation inside another: "${block.text.slice(0, 60)}"`);
        }
      }
      const units = groupBlocks(scene, helpers, { what: where, quoteStyle: "reversed", commas: true, fragments: "before" });
      return units.map((unit, i) => {
        if (quotesUnpaired(unit.text, "de")) throw new Error(`${where}: a passage with its guillemets unpaired: "${unit.text.slice(0, 80)}"`);
        return { section: label, ...unit, ...(k > 0 && i === 0 ? { breakBefore: true } : {}) };
      });
    }),
  );
}

/** The five stages of a story (TALE_STAGES.de), which a story with no parts of its own is cited by. */
export const STAGES = taleStagesFor("de");
/** Units cited by the stage of the story they fall in, the units divided into five equal runs. */
export const byStage = (units) => units.map((unit, i) => ({ ...unit, section: STAGES[Math.floor((i * STAGES.length) / units.length)] }));

// ── Der Prozess ──────────────────────────────────────────────────────────────────────────────────────────────────

const ID = "der-prozess";
export const GUTENBERG = 69327;
export const SHA256 = "70bc3a510dbdccff83e47c57629165da916dd2938b9e8d49bc792e8e5f121391";

/** The chapters: their headings as the transcription sets them (two lines, in capitals), and their labels. */
export const CHAPTERS = [
  ["ERSTES KAPITEL", "VERHAFTUNG · GESPRÄCH MIT FRAU GRUBACH · DANN FRÄULEIN BÜRSTNER", "Verhaftung · Gespräch mit Frau Grubach · Dann Fräulein Bürstner"],
  ["ZWEITES KAPITEL", "ERSTE UNTERSUCHUNG", "Erste Untersuchung"],
  ["DRITTES KAPITEL", "IM LEEREN SITZUNGSSAAL · DER STUDENT · DIE KANZLEIEN", "Im leeren Sitzungssaal · Der Student · Die Kanzleien"],
  ["VIERTES KAPITEL", "DIE FREUNDIN DES FRÄULEIN BÜRSTNER", "Die Freundin des Fräulein Bürstner"],
  ["FÜNFTES KAPITEL", "DER PRÜGLER", "Der Prügler"],
  ["SECHSTES KAPITEL", "DER ONKEL · LENI", "Der Onkel · Leni"],
  ["SIEBENTES KAPITEL", "ADVOKAT · FABRIKANT · MALER", "Advokat · Fabrikant · Maler"],
  ["ACHTES KAPITEL", "KAUFMANN BLOCK · KÜNDIGUNG DES ADVOKATEN", "Kaufmann Block · Kündigung des Advokaten"],
  ["NEUNTES KAPITEL", "IM DOM", "Im Dom"],
  ["ZEHNTES KAPITEL", "ENDE", "Ende"],
].map(([number, title, label]) => ({ heading: [number, title], label: `${number[0]}${number.slice(1, -8).toLowerCase()} Kapitel, ${label}` }));

/**
 * Errata, [as transcribed (the print's dash set), as printed], each read on the scan (ANNO-Buch 318, the page given):
 * where the transcription departs from the print.
 */
export const ERRATA = [
  // Words.
  ["Die meisten waren schwarz angezogenen, in alten", "Die meisten waren schwarz angezogen, in alten"], // p. 66
  ["griffen hie und da in ihre Barte,", "griffen hie und da in ihre Bärte,"], // p. 73
  ["Was dieser hier z. B.“ – zeigte auf Willem –", "Was dieser hier z. B.“ – er zeigte auf Willem –"], // p. 147
  ["sich in das Fauteuil zu setzen, wozu ihn K. einlud,", "sich in das Fauteuil zu setzen, wozu ihm K. einlud,"], // p. 157
  ["die Geschichte von der Schokolade war offenbar zu dem Zweck", "die Geschichte von der Schokolade war offenbar nur zu dem Zweck"], // p. 161
  ["sagte K., trotzdem ihn die eilige und dringliche Art,", "sagte K., trotzdem ihm die eilige und dringliche Art,"], // p. 169
  ["ging ein bitterer anfeuernder Geruch wie von Pfeffer", "ging ein bitterer anfeurender Geruch wie von Pfeffer"], // p. 191
  ["Du hast wahrscheinlich im seinem vollständigen Zusammenbrechen", "Du hast wahrscheinlich zu seinem vollständigen Zusammenbrechen"], // p. 194
  ["den Angeklagten über das Verhör ausforschen und", "den Angeklagten über das Verhör auszuforschen und"], // p. 201
  ["für einen möglichen Rückzug offengelassen.", "für einen möglichen Rückzug offen gelassen."], // p. 333
  ["fragte K., „er hat sie nicht erfüllt.", "fragte K., „Er hat sie nicht erfüllt."], // p. 379
  // Marks.
  ["durch eine chronische Muskelzerrung bewirkten Lächeln, „Guten Morgen!“", "durch eine chronische Muskelzerrung bewirkten Lächeln. „Guten Morgen!“"], // p. 27
  ["flüsterte Fräulein Bürstner an K.s Ohr,", "flüsterte Fräulein Bürstner an K.’s Ohr,"], // p. 49
  ["fuhren in einer Elektrischen quer über K.s Weg,", "fuhren in einer Elektrischen quer über K.’s Weg,"], // p. 58
  ["daß es nur K, sein konnte,", "daß es nur K. sein konnte,"], // p. 141
  ["sperrte die Tür auf, „Steigen Sie ohne Scheu", "sperrte die Tür auf. „Steigen Sie ohne Scheu"], // p. 287
  ["auf den Kutschbock setzen, K. jagte ihn aber herunter.", "auf den Kutschbock setzen. K. jagte ihn aber herunter."], // p. 289
  ["wie dieser Mann mit mir gesprochen hat? Man kann", "wie dieser Mann mit mir gesprochen hat. Man kann"], // p. 338
];

/** The typography the transcription keys otherwise than the print (printTypography). */
const EXPECTED = { dashes: 201, hyphens: 2 };

/** The novel as sections [{ label, scenes }] (readTranscription). */
export function readProzess(text) {
  return readTranscription(text, {
    what: ID,
    from: CHAPTERS[0].heading[0],
    until: "NACHWORT",
    sections: CHAPTERS,
    wideGap: 3,
    breaks: 1,
    typography: { dash: "–", quotes: "low" },
    expected: EXPECTED,
    errata: ERRATA,
  });
}

export default {
  id: ID,
  title: "Der Prozess",
  englishTitle: "The Trial",
  language: "de",
  author: "Franz Kafka",
  category: "novels",
  yearLabel: "1925",
  description:
    "Der Bankprokurist Josef K. wird am Morgen seines dreißigsten Geburtstags verhaftet, ohne zu erfahren, wessen man ihn anklagt, sucht ein Jahr lang vergeblich Hilfe gegen ein Gericht in Dachkammern und Kanzleien, beim Advokaten Huld, bei Leni, beim Maler Titorelli und beim Geistlichen im Dom, der ihm die Legende vom Türhüter erzählt, bis ihn am Vorabend seines nächsten Geburtstags zwei Herren in einen Steinbruch führen und erstechen.",
  books: [
    {
      title: "Der Prozess",
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, helpers) => {
        const units = novelUnits(readProzess(text), helpers, ID);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

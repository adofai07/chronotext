// Gedanken und Erinnerungen, Otto von Bismarck (1815–1898): the memoirs in their first edition, Stuttgart: J. G.
// Cotta'sche Buchhandlung Nachfolger, 1898, the two volumes published that November, after Bismarck's death, as he left
// them, with chapters 1 to 33.
//
// Source: the Deutsches Textarchiv's TEI files bismarck_erinnerungen01_1898 and bismarck_erinnerungen02_1898 (copies:
// SBB-PK), read from its core-corpus Belletristik ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by
// SHA-256, each file pinned besides (VOLUMES). The DTA read them by OCR and had native speakers correct them against
// the print under its transcription rules; its XML is CC BY-SA 4.0, credited (`credit`). Edition: the first edition,
// the text Bismarck revised for the press until his last years and the one the two volumes made famous. The third
// volume ("Erinnerung und Gedanke", 1921) is not in this work: its only printing is in Fraktur, of which no
// transcription exists, and the first two volumes are the work as published in 1898.
//
// Cleaning, by the reader below (readVolume, textReader): _dta.mjs's spelling rule (ſ becomes s, a word broken at a
// line's end joined); the print's spelling and punctuation stay ("Regirung", "Oestreich", "Theil", "Baiern", "giebt"),
// and so do the letters and documents Bismarck quotes in French, English and Italian, as he gives them. The notes go
// before the text is read (withoutNotes), and with them the space the transcription keys before a note's call between a
// word and its stop ("ermitteln lassen ¹).") and the second stop a call leaves after an abbreviation's ("Manteuffel
// jun.¹)."). Typography (textReader): the print's apostrophe, keyed straight, is the curved one; the low single
// quotation mark, which Fraktur sets like a comma and the transcription keys as one before a word (",öffentlichen
// Plätze‘"), is the mark (‚) again, and the turned single mark the transcription keys at the end of four quotations
// ("‚Viel oder Wenig‛") is the print's closing mark (‘). Fixes in the TEI (FIXES_1), each read on the DTA's page
// images: the title of the fourth chapter, "Diplomat.", which the transcription leaves out of its heading; the fraction
// "1/100", which it keys as a formula; a dot it sets before the numbers of a list. Errata (VOLUMES' `errata`), each
// read on the DTA's page images: the transcription's misreadings of the letters Fraktur sets alike, found by swapping
// those letters against a word list of the DTA's core corpus; the closing single mark it keys as an apostrophe; a space
// it keys before a stop, a comma it adds before a quotation, and a Greek final sigma it keys as a stigma.
//
// Letters: the letters and documents Bismarck quotes keep their layout as lines (letterLines): a dateline, a salutation
// and a signature the print sets apart (right-aligned or centred) are each a line of their own, and so are the
// datelines the transcription runs into a paragraph under a closing formula (datelines) and the items of a list the
// print numbers ("1) des Schreibens des Papstes …"). A closing formula that ends no sentence ("… bin ich in alter
// Treue") is kept on one card with the signature under it (keepTogether).
//
// Left out: the title pages and the copyright lines; Horst Kohl's preface ("Vorwort des Herausgebers") and the tables
// of contents, the editor's; and every footnote, Bismarck's own (marked ✱ in the print) and the editor's (numbered), as
// the notes of every work are.
//
// Books and sections: the two volumes are the books, "Erster Band" and "Zweiter Band". Each chapter is cited by its
// heading and its title, and by the part the print numbers inside it where it has parts ("Erstes Kapitel, Bis zum
// Ersten Vereinigten Landtage, I."; "Zwölftes Kapitel, Rückblick auf die preußische Politik"), the ordinal and title as
// printed, the title without its final full stop (but a Roman numeral's: "Kaiser Wilhelm I."). The print sets a rule
// after each chapter, and one inside the eighteenth, before the letters of King Ludwig II: a scene break, and the
// passage after it opens after a hard break (`breakBefore`), which no merge crosses.
//
// Passages: each section grouped by chapterUnits below, which groups with sectionUnits (die-elixiere-des-teufels.mjs:
// groupBlocks, which cuts a sentence longer than a card at its clauses, after a comma where no ; or : will do, keeps a
// line of verse whole, joins a fragment too short for a passage to a neighbour, and reads every passage back against
// the text, so that nothing is left out). "No." before a numeral, "Kgl." (Se. Kgl. Hoheit, der Kgl. Preußischen) and
// "sog." end no sentence (ABBREVIATIONS), nor does the ordinal in "seit dem XIV. Jahrhundert" (VOLUMES' `keep`). The
// lines that close or head a letter's part, which grouping would leave at the edge of a passage apart from it, are
// joined to it, each on a line of its own (VOLUMES' `joined`, joinLines): Obolenski's signature to his letter's last
// paragraph, the Duke of Augustenburg's close ("Mit ꝛc. ꝛc.") and his place, date and name to his, and the heading of
// the Emperor's postscript of 1887 ("N. Sch.", Nachschrift) to the postscript. Bismarck's longest periods have no ;
// or : to cut at, and are cut at a comma: 24 passages of 4,443 end so, and one on the salutation of a letter ("Mein
// lieber Bismarck,"), within CUT_LIMIT.
//
// The reader below (readVolume, withoutNotes, letterLines, textReader, keepTogether, chapterUnits) is shared with
// reise-um-die-welt and reise-in-die-aequinoktial-gegenden.

import { curlyUnpaired, endsComplete } from "../../lib/corpus-rules.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { dtaTei, sections, teiDocument } from "./_dta.mjs";
import { frakturI } from "./_fraktur-i.mjs";
import { wordsAtBreaks } from "./_line-breaks.mjs";
import { BREAK, errataFor, fixTei, scenesOf, sectionUnits, shieldOrphans } from "./die-elixiere-des-teufels.mjs";
import { typography } from "./bunte-steine.mjs";
import { GLUE, KEEP, keepBlanks, keptOnce } from "./die-waffen-nieder.mjs";

// ── Shared: the DTA's prose, volume by volume ─────────────────────────────────────────────────────────────────────

/** A note, footnote or marginal note, whole (no note holds another). */
const NOTE = String.raw`<note\b[^>]*>(?:(?!<\/note>)[\s\S])*<\/note>`;

/**
 * The TEI without its notes, which every work leaves out, taken out before the text is read, so that a note holding
 * paragraphs of its own does not part the paragraph it is called in; and with what its call leaves behind put right,
 * counted in `counts`: the space the transcription keys before or after a call between a word and the stop after it
 * ("ermitteln lassen ¹)."), which would stand before the stop (`spaces`), and the stop after a call that follows a
 * stop of its own ("Manteuffel jun.¹)."), which would make two (`stops`).
 */
export function withoutNotes(xml, counts) {
  return xml
    .replace(new RegExp(`(?<=\\.)${NOTE}\\.(?!\\.)`, "g"), () => (counts.stops++, ""))
    .replace(new RegExp(`(\\s*)${NOTE}(\\s*)(?=[.,;:!?)])`, "g"), (_, before, after) => ((before || after) && counts.spaces++, ""))
    .replace(new RegExp(NOTE, "g"), "");
}

/**
 * A volume's TEI file as these works read it: pinned (`sha256`), its `fixes` made (fixTei), its notes left out
 * (withoutNotes, with `notes`: { spaces, stops } the spaces and stops it takes out, checked), a word a line's end breaks
 * before "noch" or "wie" that is one word read as one (wordsAtBreaks), each printed rule a `break` block, and its
 * `lines` (letterLines) set apart when asked, and a module's own `transform` made after the notes are out; `lineBreaks`
 * as teiDocument takes it. These prints spell "ck" within a
 * line and keep it before a line's end ("zurück-" / "kehren"), so no "k-k" is read back as "ck".
 */
export function readVolume(xml, { what, sha256, fixes = [], notes = {}, lines = null, transform = (text) => text, lineBreaks }) {
  pinned(xml, sha256, what);
  const counts = { spaces: 0, stops: 0 };
  let fixed = wordsAtBreaks(transform(withoutNotes(fixTei(xml, fixes, what), counts)));
  for (const key of ["spaces", "stops"]) {
    if (counts[key] !== (notes[key] ?? 0)) throw new Error(`${what}: ${counts[key]} ${key} by a note taken out, not ${notes[key] ?? 0}`);
  }
  if (lines) {
    const set = letterLines(fixed, what);
    for (const key of ["signed", "salute"]) {
      if (set.counts[key] !== lines[key]) throw new Error(`${what}: ${set.counts[key]} lines set apart as ${key}, not ${lines[key]}`);
    }
    fixed = set.xml;
  }
  return teiDocument(fixed, { milestones: "break", ...(lineBreaks ? { lineBreaks } : {}) });
}

/** A run of a paragraph that holds no word, only stops and closing marks, beside markup. */
const STOPS_ONLY = /^(?:\s|<[^>]+>)*[.,;:!?“”‘’]+(?:\s|<[^>]+>)*$/;

/** A `<hi>` set right-aligned or centred, with no `<hi>` inside it: its rendition and its content. */
const ALIGNED = /<hi rendition="#(right|c)">((?:(?!<\/?hi\b)[\s\S])*)<\/hi>/g;

/**
 * The lines a print sets apart in the letters and documents a work quotes (a dateline or a signature set right, a
 * salutation or a title centred), as `<signed>` (right) or `<salute>` (centred), which teiDocument reads as blocks of
 * their own (their `tag`), for the module to set on lines of their own: a paragraph the DTA renders right-aligned or
 * centred whole (`<p rendition="#right">`), and each `<hi>` so rendered inside a paragraph, which is parted from the
 * paragraph's text before and after it (a signature the DTA keys at the end of a paragraph, a salutation at its start,
 * a signature and the narrative after it in one paragraph), a stop keyed after its end tag going with it. Running heads (`<fw>`), which may be set right-aligned too,
 * are held aside meanwhile. Returns the TEI and how many of each were set; throws on an aligned `<hi>` with another
 * inside it.
 */
export function letterLines(xml, what) {
  const counts = { signed: 0, salute: 0 };
  const element = (rendition, content) => {
    const tag = rendition === "right" ? "signed" : "salute";
    counts[tag]++;
    return `<${tag}>${content}</${tag}>`;
  };
  const heads = [];
  const masked = xml.replace(/<fw\b[\s\S]*?<\/fw>/g, (fw) => `\uE0F0${heads.push(fw) - 1}\uE0F1`);
  /** A run of a paragraph between its aligned lines: a paragraph if it has text, else its markup alone (no notes). */
  const piece = (run) => {
    if (/<hi rendition="#(?:right|c)">/.test(run)) throw new Error(`${what}: an aligned line with another inside it: "${run.replace(/<[^>]+>/g, "").slice(0, 80)}"`);
    const text = run.replace(/<note\b[\s\S]*?<\/note>|<[^>]+>|\uE0F0\d+\uE0F1/g, "").trim();
    return text ? `<p>${run}</p>` : run.replace(/<note\b[\s\S]*?<\/note>/g, "");
  };
  const out = masked.replace(/<p(\s[^>]*)?>([\s\S]*?)<\/p>/g, (whole, attrs = "", inner) => {
    const own = /rendition="#(right|c)"/.exec(attrs);
    if (own) return element(own[1], inner);
    if (!/<hi rendition="#(?:right|c)">/.test(inner)) return whole;
    let result = "";
    let from = 0;
    let line = null;
    for (const m of inner.matchAll(ALIGNED)) {
      const run = inner.slice(from, m.index);
      // A stop the transcription keys after the line's end tag ("Ludwig</hi>.") ends the line.
      if (line && STOPS_ONLY.test(run)) result += element(line.rendition, line.content + run);
      else result += (line ? element(line.rendition, line.content) : "") + piece(run);
      line = { rendition: m[1], content: m[2] };
      from = m.index + m[0].length;
    }
    const rest = inner.slice(from);
    if (STOPS_ONLY.test(rest)) return result + element(line.rendition, line.content + rest);
    return result + element(line.rendition, line.content) + piece(rest);
  });
  return { xml: out.replace(/\uE0F0(\d+)\uE0F1/g, (_, i) => heads[Number(i)]), counts };
}

/**
 * The low single quotation mark that the transcription keys as a comma before a word, after a space, an opening mark,
 * a bracket or a dash (",öffentlichen Plätze‘"): Fraktur sets the two alike.
 */
const COMMA_OPENER = /(?<=^|[\s„(—]),(?=\p{L})/gu;

/**
 * How a volume's text is read: `read(raw)` gives a paragraph or line with its `errata` made (errataFor), its typography
 * set (typography in bunte-steine.mjs: the print's apostrophe the curved one, the transcription's spaced stops, dashes
 * and hyphens as German sets them), a low single mark keyed as a comma the mark again (COMMA_OPENER), a closing single
 * mark keyed turned (‛) the print's ‘, and a capital J before a consonant the I that Fraktur sets with it (frakturI);
 * `check()` throws unless each erratum was made as often as it says, and each typographic change as often as `expected`
 * says ({ spaces, commas, straight, hyphens, dashes, openers, turned }, each none if not given).
 */
export function textReader({ what, errata = [], expected = {} }) {
  const made = errataFor(errata, what);
  const counts = {};
  const count = (key) => () => {
    counts[key] = (counts[key] ?? 0) + 1;
  };
  const openers = count("openers");
  const turned = count("turned");
  return {
    read: (raw) =>
      frakturI(
        typography(made.apply(raw), counts)
          .replace(COMMA_OPENER, () => (openers(), "‚"))
          .replace(/‛/g, () => (turned(), "‘")),
      ),
    check: () => {
      made.check();
      for (const key of new Set([...Object.keys(counts), ...Object.keys(expected)])) {
        if ((counts[key] ?? 0) !== (expected[key] ?? 0)) throw new Error(`${what}: typography "${key}" made ${counts[key] ?? 0} times, not ${expected[key] ?? 0}`);
      }
    },
  };
}

/**
 * A letter's closing formula and the signature the print sets apart under it ("… In alter Treue" / "Ihr v. B.“"),
 * kept on one card: where a paragraph that ends no sentence (endsComplete) is followed by lines set apart (`line`),
 * its last sentence (`splitSentences`) and those lines, up to the first that ends a sentence, become one block of lines
 * (`lines`), each on a line of its own, as the print sets the signature; the rest of the paragraph stays a paragraph.
 * Takes and gives the readings scenesOf reads (BREAK among them).
 */
export function keepTogether(readings, splitSentences, what) {
  const out = [];
  for (let i = 0; i < readings.length; i++) {
    const reading = readings[i];
    if (reading === BREAK || reading.text === undefined || reading.line || !readings[i + 1]?.line || endsComplete(reading.text, "de")) {
      out.push(reading);
      continue;
    }
    const lines = [];
    let j = i + 1;
    while (j < readings.length && readings[j]?.line) {
      lines.push(readings[j].text);
      if (endsComplete(readings[j++].text, "de")) break;
    }
    const last = splitSentences(reading.text).at(-1) ?? "";
    const at = reading.text.lastIndexOf(last);
    if (!last || at < 0 || at + last.length !== reading.text.length) throw new Error(`${what}: the last sentence of "${reading.text.slice(-80)}"`);
    const head = reading.text.slice(0, at).trim();
    if (head) out.push({ text: head });
    out.push({ lines: [last, ...lines] });
    i = j - 1;
  }
  return out;
}

/**
 * Readings with each of `joined` ([text, "before" | "after"], a line a letter sets apart, as read) joined to the
 * paragraph before or after it by GLUE, which no passage is cut at and which chapterUnits makes a line break, so that
 * no passage parts a signature from the letter it closes, nor a heading from the part of a letter it heads; `found`
 * counts each. Takes and gives the readings scenesOf reads (BREAK among them).
 */
export function joinLines(readings, joined, found, what) {
  const out = [];
  const prose = (reading) => reading && reading !== BREAK && reading.text !== undefined;
  for (let i = 0; i < readings.length; i++) {
    const reading = readings[i];
    const k = prose(reading) ? joined.findIndex(([text]) => text === reading.text) : -1;
    if (k < 0) {
      out.push(reading);
      continue;
    }
    found[k] = (found[k] ?? 0) + 1;
    if (joined[k][1] === "before") {
      if (!prose(out.at(-1))) throw new Error(`${what}: the line "${reading.text}" after no paragraph`);
      out[out.length - 1] = { ...out.at(-1), text: `${out.at(-1).text}${GLUE}${reading.text}` };
    } else {
      if (!prose(readings[i + 1])) throw new Error(`${what}: the line "${reading.text}" before no paragraph`);
      out.push({ ...readings[i + 1], text: `${reading.text}${GLUE}${readings[i + 1].text}` });
      i++;
    }
  }
  return out;
}

/** The single marks while a section is grouped (chapterUnits): the white corner marks, which no German text has. */
const SINGLE = { "‚": "『", "‘": "』" };

/**
 * A section's scenes (scenesOf) as units, grouped by sectionUnits (die-elixiere-des-teufels.mjs), which follows the
 * outer „…“ and a „…“ inside it; while it groups, the single marks of a quotation in ‚…‘ are set as 『』, an inner style
 * groupBlocks closes and reopens where a passage cuts one, and after grouping each is set back: the print's in their
 * places, the ones a cut added as ‚ and ‘. Every paragraph must pair its single marks, so that an apostrophe set as ‘
 * is not taken for one; every passage keeps its „ and “ paired (curlyUnpaired), but one that holds one of `orphans`:
 * closing marks the print sets with no quotation open, each by the text before it and the mark, kept as printed and
 * hidden from grouping meanwhile (shieldOrphans in die-elixiere-des-teufels.mjs), so that it is not read as one that
 * carries a quotation on; `used` counts each found. The blanks of `keep` ([before, after, times?]: a stop that ends no
 * sentence, keepBlanks in die-waffen-nieder.mjs) are cut at by no passage, `kept` counting each found; a GLUE
 * (joinLines) is a line break once grouped. `options` go to sectionUnits (`sentences: { abbreviations }`).
 */
export function chapterUnits(scenes, helpers, { section, what, orphans = [], used = [], keep = [], kept = [], ...options }) {
  const where = `${what}: ${section}`;
  const marks = [];
  const encoded = scenes.map((scene) =>
    scene.map((block) => {
      if (/[『』]/.test(block.text)) throw new Error(`${where}: a text with 『 or 』: "${block.text.slice(0, 60)}"`);
      if ((block.text.match(/‚/g) ?? []).length !== (block.text.match(/‘/g) ?? []).length) throw new Error(`${where}: a paragraph's single marks are unpaired: "${block.text.slice(0, 100)}"`);
      return { ...block, text: keepBlanks(shieldOrphans(block.text, orphans, used), keep, kept).replace(/[‚‘]/g, (mark) => (marks.push(mark), SINGLE[mark])) };
    }),
  );
  let k = 0;
  const units = sectionUnits(encoded, helpers, { section, what, inner: ["reversed", "corner", "whiteCorner"], ...options }).map((unit) => {
    const [opens, closes] = [unit.opens ?? "", unit.closes ?? ""];
    const body = unit.text.slice(opens.length, unit.text.length - closes.length).replace(/[『』]/g, (mark) => {
      if (SINGLE[marks[k]] !== mark) throw new Error(`${where}: a single mark out of place: "${unit.text.slice(0, 60)}"`);
      return marks[k++];
    });
    const [opened, closed] = [opens.replaceAll("『", "‚"), closes.replaceAll("』", "‘")];
    const text = (opened + body + closed).replaceAll(KEEP, " ").replaceAll(GLUE, "\n");
    if (/[『』]/.test(text)) throw new Error(`${where}: a single mark added in a passage's body: "${text.slice(0, 60)}"`);
    if (curlyUnpaired(text, "de") && !orphans.some((snippet) => text.includes(snippet))) throw new Error(`${where}: a passage with its quotation marks unpaired: "${text.slice(0, 80)}"`);
    return { ...unit, text, ...(opens ? { opens: opened } : {}), ...(closes ? { closes: closed } : {}) };
  });
  if (k !== marks.length) throw new Error(`${where}: ${marks.length - k} single marks not set back`);
  return units;
}

// ── Gedanken und Erinnerungen ─────────────────────────────────────────────────────────────────────────────────────

const ID = "gedanken-und-erinnerungen";

/**
 * Fixes in the first volume's TEI file, [as the file has it, as read, how many times], each read on the DTA's page
 * image: the fourth chapter's title, "Diplomat.", which the transcription leaves out of its heading (p. 78); the fraction
 * "1/100", which it keys as a formula (p. 265); and a dot it sets before the numbers of a list the print numbers "1)",
 * "2)", "3)" (p. 371).
 */
const FIXES_1 = [
  ["<head>Viertes Kapitel.<lb/>\n</head>", '<head>Viertes Kapitel.<lb/>\n<hi rendition="#b">Diplomat.</hi><lb/>\n</head>'],
  ['<formula notation="TeX">\\frac{1}{100}</formula>', "1/100"],
  ["<p>∙", "<p>", 3],
];

/**
 * The two volumes: their books' titles, their TEI files and digests (pinned besides the ZIP's), the fixes made in the
 * TEI, the errata made in the text as read, the typographic changes expected (textReader), how many spaces before a note
 * and stops withoutNotes takes out, how many datelines datelines sets apart and how many lines letterLines does, the
 * blanks no passage is cut at (chapterUnits' `keep`), the lines joined to the paragraph before or after them
 * (joinLines), and the chapters each holds.
 */
export const VOLUMES = [
  {
    title: "Erster Band",
    dirName: "bismarck_erinnerungen01_1898",
    sha256: "c026ea9dc3c5c27e7457f84d045f57124cdc1d7667b8c22bbff8760d0908452a",
    fixes: FIXES_1,
    errata: [
      // The transcription's misreadings of the letters Fraktur sets alike (k and t, N and R, B and V, n and u, s and f), an
      // umlaut it leaves out and a letter it doubles, found by swapping those letters against a word list of the DTA's
      // core corpus, each read on the page images.
      ["Artitel", "Artikel"],
      ["Riebuhr", "Niebuhr"],
      ["stellle", "stellte"],
      ["welfchen", "welschen"],
      ["Krieg vou", "Krieg von"],
      // The final sigma the transcription keys as a stigma (ϛ) in the Greek of p. 278 ("πρῶτον ψεῦδος").
      ["ψεῦδο\u03DB", "ψεῦδος"],
      // A comma the transcription keys before a quotation the print opens with no comma before it (p. 243).
      ["unsrer, ‚auswärtigen", "unsrer ‚auswärtigen"],
      // The closing single mark, which the transcription keys as an apostrophe (pp. 159, 185).
      ["Prinzips' einen", "Prinzips‘ einen"],
      ["Catoni placuit' kann", "Catoni placuit‘ kann"],
    ],
    expected: { openers: 27, turned: 4 },
    notes: { spaces: 23, stops: 2 },
    datelines: 9,
    lines: { signed: 90, salute: 10 },
    // An ordinal before the noun it numbers (p. 190), which no rule tells from a numeral that ends a sentence.
    keep: [["seit dem XIV.", "Jahrhundert"]],
    // Obolenski's signature, under the last paragraph of his letter ("Agréez p. p.", p. 233); the place and date under
    // it head Bismarck's answer, as they do already.
    joined: [["P. M. Obolenski.", "before"]],
    chapters: [1, 18],
  },
  {
    title: "Zweiter Band",
    dirName: "bismarck_erinnerungen02_1898",
    sha256: "2aa77d94a602694f41c42a732a970635673c901a8860a507f11bf293ec85b61c",
    fixes: [],
    errata: [
      // The transcription's misreadings of the letters Fraktur sets alike (k and t, N and R, B and V, n and u, s and f), an
      // umlaut it leaves out and a letter it doubles, found by swapping those letters against a word list of the DTA's
      // core corpus, each read on the page images.
      ["Sonveränetät", "Souveränetät"],
      ["Verliner", "Berliner"],
      ["Konig", "König"],
      // The closing single mark, which the transcription keys as an apostrophe (pp. 126, 301).
      ["heiligen Geist', und", "heiligen Geist‘, und"],
      ["Allerhöchsten Befehl' —", "Allerhöchsten Befehl‘ —"],
      // A space the transcription keys between a letter-spaced word and the stop after it (pp. 223, 224).
      ["peut-être plus . Vous", "peut-être plus. Vous"],
      ["j'y tiens énormément .", "j'y tiens énormément."],
    ],
    expected: { openers: 8 },
    notes: { spaces: 1 },
    datelines: 1,
    lines: { signed: 41, salute: 6 },
    keep: [],
    // The Duke of Augustenburg's close and his place, date and name under it, under his letter's last paragraph (p. 26);
    // the heading of the Emperor's postscript ("N. Sch.", Nachschrift), over the postscript (p. 300).
    joined: [
      ["Mit ꝛc. ꝛc.", "before"],
      ["Gotha, den 11. Dec. 63. Friedrich.“", "before"],
      ["N. Sch.", "after"],
    ],
    chapters: [19, 33],
  },
];

/**
 * The datelines the print sets on a line of their own under a letter's closing formula and over its signature (the
 * letter of 30 March 1848 and King Ludwig's: "Hohenschwangau, den 2. December 1870.", "Berg, den 18. Juni 1876"), which
 * the transcription runs into the paragraph: each is set right-aligned, as the signature under it is, so that
 * letterLines sets it on a line of its own. Returns the TEI and how many it set.
 */
export function datelines(xml) {
  let count = 0;
  const out = xml.replace(/<lb\/>\n([A-ZÄÖÜ][^<\n]{2,40}, (?:den |am )?\d{1,2}\. [A-Za-zäöü]+\.? \d{4}\.?)(?=<lb\/>\n<hi rendition="#right">|<\/p>)/g, (_, line) => {
    count++;
    return `<lb/>\n<hi rendition="#right">${line}</hi>`;
  });
  return { xml: out, count };
}

/** Kohl's preface, with the table of contents the transcription nests in it, and each volume's table of contents: left out. */
const LEFT_OUT = new Set(["Vorwort des Herausgebers.", "Inhaltsverzeichniß."]);

/** The chapters' ordinals as the print heads them, "Erstes" to "Dreiunddreißigstes". */
const UNITS = ["", "Ein", "Zwei", "Drei"];
const ORDINALS = [
  ...["Erstes", "Zweites", "Drittes", "Viertes", "Fünftes", "Sechstes", "Siebentes", "Achtes", "Neuntes", "Zehntes", "Elftes", "Zwölftes"],
  ...["Dreizehntes", "Vierzehntes", "Fünfzehntes", "Sechzehntes", "Siebzehntes", "Achtzehntes", "Neunzehntes"],
  ...["Zwanzigstes", "Dreißigstes"].flatMap((ten) => [...UNITS, "Vier", "Fünf", "Sechs", "Sieben", "Acht", "Neun"].map((unit) => (unit ? `${unit}und${ten.toLowerCase()}` : ten))),
].slice(0, 33);

/** A heading with its blanks collapsed and none before a stop ("Petersburg .", "Ludwig II . von Baiern"). */
const tidy = (heading) => heading.replace(/\s+/g, " ").replace(/ (?=[.,])/g, "").trim();

/**
 * A volume's sections [{ label, readings }] in reading order: each chapter, or each part the print numbers in it, with
 * its paragraphs, verse, the lines letterLines sets apart and the items of a list the print numbers ("1) des
 * Schreibens …"), each a line of its own, and its printed rules (BREAK), as scenesOf reads them.
 */
export function readBismarck(xml, volume) {
  const what = `${ID}: ${volume.dirName}`;
  const dated = (tei) => {
    const set = datelines(tei);
    if (set.count !== volume.datelines) throw new Error(`${what}: ${set.count} datelines set apart, not ${volume.datelines}`);
    return set.xml;
  };
  const doc = readVolume(xml, { what, sha256: volume.sha256, fixes: volume.fixes, notes: volume.notes, lines: volume.lines, transform: dated });
  const text = textReader({ what, errata: volume.errata, expected: volume.expected });
  const out = [];
  const joined = [];
  for (const run of sections(doc.body)) {
    if (run.blocks.every((block) => block.kind === "break")) continue;
    if (LEFT_OUT.has(run.path[0]) || LEFT_OUT.has(run.path.at(-1))) continue;
    const heading = /^(\S+) Kapitel\.(?: (.+?))?(?<! [IVX]+)\.?$/.exec(tidy(run.path[0] ?? ""));
    if (!heading || run.path.length > 2) throw new Error(`${what}: text under ${JSON.stringify(run.path)}`);
    const part = run.path[1] ? tidy(run.path[1]) : null;
    if (part !== null && !/^[IVX]+\.$/.test(part)) throw new Error(`${what}: the part "${part}"`);
    const label = [`${heading[1]} Kapitel`, heading[2], part].filter(Boolean).join(", ");
    const readings = run.blocks.map((block) => {
      if (block.kind === "break") return BREAK;
      // A quotation the print indents (floatingText) is a paragraph of its own.
      if (block.kind === "p" && (block.tag === "p" || !block.tag) && (!block.within?.length || block.within.join() === "floatingText")) {
        const read = text.read(block.text);
        return /^\d\) /.test(read) ? { text: read, line: true } : { text: read };
      }
      if (block.kind === "p" && ["signed", "salute"].includes(block.tag) && !block.within?.length) return { text: text.read(block.text), line: true };
      if (block.kind === "lg" && !block.within?.length) return { lines: block.lines.map(text.read) };
      throw new Error(`${what}: a ${block.kind} block (${block.tag ?? ""} in ${block.within ?? "-"}) in ${label}`);
    });
    out.push({ label, chapter: heading[1], readings: joinLines(readings, volume.joined, joined, `${what}: ${label}`) });
  }
  text.check();
  volume.joined.forEach(([line], k) => {
    if (joined[k] !== 1) throw new Error(`${what}: the line "${line}" joined ${joined[k] ?? 0} times, not once`);
  });
  const chapters = [...new Set(out.map((section) => section.chapter))];
  const [first, last] = volume.chapters;
  if (chapters.join("|") !== ORDINALS.slice(first - 1, last).join("|")) throw new Error(`${what}: the chapters are ${chapters.join(", ")}`);
  return out;
}

/**
 * The share of passages as cut that may end inside a sentence (check-book's --cut-limit, the corpus tests'
 * CUT_LIMITS_DE): Bismarck's periods longer than a card with no ; or : to cut at, cut at a comma (24 of 4,443), and the
 * salutation of Roon's letter of 31 August 1862 ("Mein lieber Bismarck,"), which ends a passage.
 */
export const CUT_LIMIT = 0.006;

/**
 * Words the print shortens with a full stop that ends no sentence, though a capital or a figure follows it: "No." ("No.
 * I und No. III"), "Kgl." ("Se. Kgl. Hoheit", "der Kgl. Preußischen") and "sog." ("in dem sog. Ministerium Gladstone").
 */
export const ABBREVIATIONS = new Set(["no", "kgl", "sog"]);

export default {
  id: ID,
  title: "Gedanken und Erinnerungen",
  englishTitle: "Thoughts and Reminiscences",
  language: "de",
  author: "Otto von Bismarck",
  category: "memoirs-letters",
  yearLabel: "1898",
  description:
    "Bismarck blickt vom jungen Landjunker über die Revolution von 1848, die Gesandtenjahre in Frankfurt, Petersburg und Paris und die Kriege von 1864 bis 1871 auf seine Politik bis zum Tod Kaiser Friedrichs III. zurück, in den zwei Bänden, die nach seinem Tod 1898 erschienen.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${VOLUMES[0].dirName}` },
  books: VOLUMES.map((volume) => ({
    title: volume.title,
    load: () => dtaTei("kernBelletristik", volume.dirName),
    units: (xml, helpers) => {
      const kept = [];
      const units = readBismarck(xml, volume).flatMap(({ label, readings }) => {
        const where = `${ID}: ${label}`;
        const scenes = scenesOf(keepTogether(readings, helpers.splitSentences, where), (reading) => reading, where);
        return chapterUnits(scenes, helpers, { section: label, what: ID, keep: volume.keep, kept, sentences: { abbreviations: ABBREVIATIONS } });
      });
      keptOnce(volume.keep, kept, `${ID}: ${volume.title}`);
      console.log(`${ID}: ${volume.title}, ${units.length} passages`);
      return units;
    },
  })),
};

// Die Chronik der Sperlingsgasse, Wilhelm Raabe (1831–1910): his first novel, published under the name Jakob Corvinus
// by Franz Stage, Berlin (out in 1856, dated 1857), here in the text he revised for its later editions, as the
// Grote'sche Verlagsbuchhandlung printed it in 1922 ("Neue Ausgabe", 155th printing), with his "Vorrede zur dritten
// Auflage".
//
// Source: Project Gutenberg #46411, "Die Chronik der Sperlingsgasse" (released 25 July 2014, updated 24 October 2024,
// prepared by Norbert H. Langkau, Jens Sadowski and the Online Distributed Proofreading Team from page images of the
// print), read from Gutenberg's mirror: the ebook's HTML (pg46411-images.html) and its plain-text file
// (.cache/gutenberg/46411.txt), each pinned by its SHA-256 (loadEbook in frau-jenny-treibel.mjs). The text is the
// HTML's, which sets the print's marks as it sets them: its „…“ and ‚…‘, its apostrophe ’ and its "…", where the plain
// text, made for Latin-1, writes »…«, >…<, ' and "...", and the print's Greek words in Greek letters, which the plain
// text gives in Latin ones ("[Griechisch: Daimoniê]"). The plain text is read against it word by word and mark by mark
// (checkAgainstText in frau-jenny-treibel.mjs), and the two agree throughout, but for that Greek.
//
// Edition: the title page reads "Die Chronik der Sperlingsgasse von Wilhelm Raabe / Neue Ausgabe / Mit Illustrationen
// von Ernst Bosch und einem Bildnis des Dichters von Hanns Fechner / 155. Auflage / G. Grote'sche Verlagsbuchhandlung /
// Berlin 1922", in the spelling of 1901 ("Tür", "teuer"). Raabe revised the chronicle after its first edition (the
// Deutsches Textarchiv's raabe_sperlingsgasse_1857 is that first edition, double-keyed); the revised text is the one
// he kept, and so it is the one chosen, from a transcription proofread against an old printing of it. The
// transcribers mended thirteen misprints (quotation marks and stops, "wandten", "welchen", "Chronk", "Yorik"), which
// they list at the end of the file.
//
// Cleaning, typography only: the transcribers' marks for letter-spaced, bold and Antiqua words (the HTML's <em>, <b>
// and spans) go, and so do the page numbers and the illustrations. Errata (ERRATA), two quotation marks the print
// leaves out: the one that opens Dr. Wimmer's letter ("Liebe und Getreue!"), which closes with “ after its signature
// and quotes the words spoken in it in ‚…‘, and the one that closes Strobel's account of the Wimmers ("…wieder in
// Marsch."), which the next paragraph calls "diese Schilderung" (the first edition sets the letter without quotation
// marks, and has no such account).
//
// Left out: the title pages and their backs (series title, half-title, copyright and printer's lines), Ernst Bosch's
// illustrations, and the transcribers' notes and list.
//
// Sections: Raabe's preface ("Pro domo, Vorrede zur dritten Auflage") and the chronicle's entries, each under the date
// or time the print heads it with ("Am 15. November", "Am Nachmittag", "Am 21. März. Abend" …). The print parts the
// scenes inside an entry with a blank, or a row of dashes or three asterisks, which the HTML sets as a paragraph of its
// own: each is a scene break, and the passage after it opens after a hard break (`breakBefore`), which no merge
// crosses. The verses (songs, inscriptions, Reineke Fuchs) are verse, each line on a line of its own; the lines the
// print sets apart, centred or to the right (a preface's date and signature, the letters' salutations and signatures,
// an inscription, a heading inside an entry, Wimmer's calling card, a prescription), are lines of their own too, and so
// is the prose after them.
//
// Passages: each entry grouped scene by scene with quotedUnits (frau-jenny-treibel.mjs: groupBlocks, which cuts a
// sentence longer than a card at its clauses, joins a fragment too short for a passage to a neighbour and reads every
// passage back against the text, so that nothing is left out). A quotation in „…“, a „…“ inside it and a ‚…‘ that a
// passage cuts is closed where the passage ends and reopened where the next begins; the stories the characters tell and
// the letters, which the print quotes whole with one „ before their first words and one “ after their last, are closed
// and reopened so too (SPANS).
// The "P. Scr." that opens a postscript ends no sentence (ABBREVIATIONS).

import { BREAK, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { blockText, checkAgainstText, ebookBlocks, errataFor, joinRepeats, loadEbook, PICTURE, quotedUnits } from "./frau-jenny-treibel.mjs";

const ID = "die-chronik-der-sperlingsgasse";
const GUTENBERG = 46411;
const SHA256 = "7570a6aa103afd913da281fde14f75df2187c8304042f1bd7de9cdecdd1d7d2a";
const HTML_SHA256 = "a46b6bbd38e6ac105a2b37f1fe45cc6db58ba5044625054b3067b05b62f7b056";

/** The sections: the preface and the chronicle's entries, as the print heads them. */
export const LABELS = [
  "Pro domo, Vorrede zur dritten Auflage",
  "Am 15. November",
  "Am 20. November",
  "Am 30. November",
  "Am 2. Dezember",
  "Am Nachmittag",
  "Am 3. Dezember",
  "Am 5. Dezember",
  "Am 10. Dezember",
  "Am 24. Dezember",
  "Am 1. Januar",
  "Am 5. Januar",
  "Am 10. Januar",
  "Am 11. Januar",
  "Am 12. Januar",
  "Am 25. Januar",
  "Am 10. Februar",
  "Am 28. Februar",
  "Abends 11 Uhr",
  "Am 7. März",
  "Am 14. März",
  "Am Abend",
  "Am 21. März. Abend",
  "Am 15. April",
  "Am 1. Mai. Abend",
];
/** The scene breaks inside the entries (the print's blanks, rows of dashes and asterisks). */
export const SCENE_BREAKS = 15;
/** How the plain text sets the HTML's marks (the Latin-1 file has no „ “ ‚ ‘ ’ — …). */
export const MARKS = { "„": "»", "“": "«", "‚": ">", "‘": "<", "’": "'", "—": "--", "…": "..." };
/**
 * Where the plain text sets the HTML's words otherwise, [plain text, HTML with its marks as the plain text sets them,
 * times]: the Greek.
 */
export const DIFFERENCES = [
  ["[Griechisch: Daimoniê]", "Δαιμονίη", 1],
  ["[Griechisch: kat' exochên]", "κατ' ἐξοχήν", 1],
];
/** Errata, [as printed, as read, how many times (1 if not given)]: the print's slips (see the header). */
export const ERRATA = [
  // The opening mark of Dr. Wimmer's letter, which closes with “ after its signature.
  ["Liebe und Getreue!", "„Liebe und Getreue!"],
  // The closing mark of Strobel's account of the Wimmers, which the next paragraph calls "diese Schilderung".
  ["Damit setzt sich das Haus Pümpel & Komp. wieder in Marsch.", "Damit setzt sich das Haus Pümpel & Komp. wieder in Marsch.“"],
];
/**
 * The quotations the print opens once and closes paragraphs later, with no mark to reopen them in between
 * (quotedUnits' `spans`), [first words, last words, 2 for one inside another]: the stories the characters tell
 * (Franz's, and old Burchhard's inside it; the Doktor's to Lise; Mother Karsten's …) and the letters, from their
 * salutation or first line to their last. The print never reopens a quotation at a paragraph's start: a „ there opens
 * one inside the story (`reopens: false`).
 */
export const SPANS = [
  ["„Höre, Johannes, ich muß Dir eine Geschichte", "Das Schloß Seeburg ist jetzt eine Fabrik!“"],
  ["„Was ist da weiter zu berichten!", "ohne über sein Verbleiben etwas zu hinterlassen …“", 2],
  ["„Verkauften wir unsere Liegenschaften", "weil ihr Liebster sich wahnsinnig gestellt hatte …“", 2],
  ["„Gut denn, wenn Du hübsch artig", "nun, Lischen, wer war es?“"],
  ["„Richtig, die Katze, Miez", "Nun, wer mochte diese zweite Person wohl sein Lise?“"],
  ["„Geraten, es war Bello", "diese merkwürdige Geschichte vorgefallen ist.“"],
  ["„Liebster Freund!", "Der Redaktionspudel begleitet mich!“"],
  ["„die personifizierte Gutmütigkeit", "der Doktor Wimmer — derselbe …“"],
  ["„O es war wunderschön, was ich gesehen habe!", "sagte der kluge Herr Brennessel böse …“"],
  ["„… meiner Liebsten noch einen Gruß", "Tischlergeselle.“"],
  ["„Nun, wenn Sie’s denn wollen", "später erfuhr ich’s!“"],
  ["„Gut. Von nun ab bekümmerte sich", "Dein Vater, Annchen.“"],
  ["„Ich will was erzählen", "Komm, Annechen!“"],
  ["„Lise!", "Bring Deine Korbtasche mit!“"],
  ["„Lieber Gustav!", "Elise.“"],
  ["„Liebe und Getreue!", "H. Wimmer.“"],
  ["„Seit der Doktor den bösen politischen Husten", "wieder in Marsch.“"],
  ["„Ich saß neulich des Abends", "mein Märchen ist zu Ende!“"],
];
/**
 * The words whose full stop ends no sentence, besides the language's (quotedUnits' `abbreviations`): the "P. Scr." that
 * opens a postscript ("P. Scr. Verehrtester, überreichen Sie doch …").
 */
export const ABBREVIATIONS = new Set(["scr"]);
/** The paragraphs of running prose, by their classes in the HTML. */
const PROSE = new Set(["", "first", "noindent", "block", "txtblock"]);
/** The lines the print sets apart, by their classes in the HTML: each line of them a line of its own. */
const LINES = new Set(["right", "big right", "center", "small center", "motto", "unwrap block", "wimmer", "sign", "txtblock adr"]);

/** A heading's text as a section's label: its lines joined with a comma, without the full stop that ends it. */
const labelOf = (heading) => blockText(heading).split("\n").join(", ").replace(/\.$/, "");

/** The chronicle as sections [{ label, scenes }], each section's scenes parted at the print's breaks (scenesOf). */
export function readChronicle({ text, html }) {
  const blocks = ebookBlocks(html, ID);
  checkAgainstText(blocks, text, { what: ID, from: "Pro domo", to: "Anmerkungen zur Transkription", marks: MARKS, markup: /[_#^]/g, differences: DIFFERENCES, skip: (block) => block.classes?.includes("tb") });
  const errata = errataFor(ERRATA, ID);
  const read = (raw) => errata.apply(blockText(raw));
  const first = blocks.findIndex((block) => block.kind === "p" && block.tag === "h2");
  const last = blocks.findIndex((block) => block.within?.includes("div.trnote"));
  if (first < 0 || last < first) throw new Error(`${ID}: the entries are not found`);
  const sections = [];
  let breaks = 0;
  let poem = null;
  for (const block of blocks.slice(first, last)) {
    const section = sections.at(-1);
    if (block.kind === "p" && block.tag === "h2") {
      sections.push({ label: labelOf(block.text), items: [] });
      continue;
    }
    if (block.kind === "img" && block.within.join() === "div.centerpic") continue;
    if (block.kind !== "p" || block.tag !== "p" || block.text.includes(PICTURE)) throw new Error(`${ID}: a ${block.kind} block in ${section.label}`);
    const kind = block.classes.join(" ");
    if (kind === "line" && block.within.join() === "div.poem") {
      if (poem?.id !== block.stanza) section.items.push((poem = { id: block.stanza, lines: [] }));
      poem.lines.push(read(block.text));
      continue;
    }
    poem = null;
    if (block.within.length && !block.within.every((name) => /^div\.letter/.test(name))) throw new Error(`${ID}: a paragraph in ${block.within.join(" ")}`);
    if (kind === "tb") {
      section.items.push(BREAK);
      breaks++;
    } else if (PROSE.has(kind)) section.items.push({ text: read(block.text) });
    else if (LINES.has(kind)) {
      const lines = read(block.text).split("\n");
      section.items.push(lines.length > 1 ? { lines } : { text: lines[0], line: true });
    } else throw new Error(`${ID}: a paragraph of class "${kind}" in ${section.label}`);
  }
  errata.check();
  if (sections.map((section) => section.label).join("|") !== LABELS.join("|")) throw new Error(`${ID}: the sections are ${sections.map((s) => s.label).join(", ")}`);
  if (breaks !== SCENE_BREAKS) throw new Error(`${ID}: ${breaks} scene breaks, not ${SCENE_BREAKS}`);
  return sections.map(({ label, items }) => ({
    label,
    scenes: scenesOf(items.map((item) => (item.id ? { lines: item.lines } : item)), (item) => item, `${ID}: ${label}`),
  }));
}

export default {
  id: ID,
  title: "Die Chronik der Sperlingsgasse",
  englishTitle: "The Chronicle of Sparrow Lane",
  language: "de",
  author: "Wilhelm Raabe",
  category: "novels",
  yearLabel: "1856",
  description:
    "Der alte Johannes Wachholder schreibt von November bis Mai in seiner Stube in der Sperlingsgasse einer großen Stadt die Erinnerungen an seine Jugendliebe Marie, an ihre Tochter Elise, die er großgezogen hat, und an die Nachbarn und Freunde der kleinen Gasse auf.",
  books: [
    {
      title: "Die Chronik der Sperlingsgasse",
      load: (helpers) => loadEbook(helpers, { id: ID, gutenberg: GUTENBERG, sha256: SHA256, htmlSha256: HTML_SHA256 }),
      units: (source, helpers) => joinRepeats(quotedUnits(readChronicle(source), helpers, ID, { style: "low", spans: SPANS, reopens: false, abbreviations: ABBREVIATIONS }), ID),
    },
  ],
};

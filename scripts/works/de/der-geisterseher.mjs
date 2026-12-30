// Der Geisterseher, Friedrich Schiller (1759–1805): the novel Schiller left unfinished, in its first book edition,
// Leipzig: Göschen, 1789.
//
// Source: the Deutsches Textarchiv's transcription schiller_geisterseher_1789, read by OCR and then checked by native
// speakers against the page images by the DTA's guidelines, read with scripts/works/de/_dta.mjs from its core
// corpus's Belletristik ZIP of 10 February 2026, which that helper pins by SHA-256; the TEI file's own digest is pinned
// here too (TEI_SHA256). The printing is the SBB-PK's copy (19 ZZ 8142), in Fraktur. Licence: the DTA's XML is
// CC BY-SA 4.0 and the text itself is in the public domain (Schiller died in 1805), so the DTA is credited (`credit`).
//
// Edition: the 1789 book, not the serial in Schiller's Thalia (1787–89) nor the later editions he revised, which
// shorten the philosophical conversation: the novel's fame rests on the 1789 text, with the whole of that conversation,
// and it is the one edition with a proofread transcription.
//
// Cleaning: _dta.mjs's spelling rule (ſ becomes s, a word broken at a line's end is joined); the print's spelling and
// punctuation stay ("seyn", "Beyspiel", "nehmlichen", "Gränze"). The print repeats „ at the start of every line of a
// letter it quotes (the Baron's last letters in the Count's continuation, the Prince's sister's): those repeats go
// (`lineQuotes: "drop"`). Straight apostrophes become ’. The names the print suppresses stay as it sets them ("der
// Prinz von **", "Baron von F***", "in der *** Kirche").
//
// Corrections (TEI_FIXES, ERRATA), each read on the DTA's page image: the letter its copy has lost at "Mensche[n],"
// (p. 140); the keyers' slips: a figure 0 for the O of "O***", the „Ich of "„Ich verhafte euch.“" (p. 31) and a „
// (p. 30) left out, a comma for a full stop (p. 24) and a comma left out (p. 202); two marks the reading took for the
// print repeating a quotation's mark at a line's start (pp. 24, 38); the space before a question mark that the
// transcription keeps twice, as it does nowhere else; and the print's own faults: two words it misprints
// ("tarlarischen", "vorsetzl ch"), closing marks set upside down ("hast.„", "gewähren.„", pp. 29, 152), an opening mark
// set high (p. 148), and the opening marks it leaves out before a speech or the words that resume one (pp. 9, 19, 22,
// 25, 31, 33, 38, 69, 124, 186). The Baron's report of the Prince's meeting with the lady (p. 195) opens her two lines
// with a doubled mark and closes none of the four: each of her lines is closed once here, and once by grouping, as
// every line of the exchange is.
//
// Left out: the title page and the subtitle under the title ("Aus den Papieren des Grafen von O**."), the footnotes
// (the Count's and the Baron's own, as every work leaves out footnotes), the line that ends the volume ("Ende des
// ersten Bandes."), the running heads, signatures and catchwords. Nothing of the novel's text is left out.
//
// Sections: the two books as the print heads them, "Erstes Buch" and "Zweytes Buch" (its opening before the letters);
// the Baron's nine letters, by the number their headings give ("Zweytes Buch, Erster Brief", the heading's "Baron von
// F*** an den Grafen von O***" the same for all nine); "Zweytes Buch, Der Graf von O*** zur Fortsetzung", with the
// letters he copies; and "Zweytes Buch, An den Prinzen von *** von seiner Schwester", her letter and, after a printed
// rule, the Count's closing narrative. A printed rule inside a section (after the opening of the first book, after the
// sister's letter) is a scene break: no passage runs across it, and the passage after it opens after a hard break
// (`breakBefore`), which no merge crosses (reviewable in scripts/lib/review.mjs).
//
// Passages: groupBlocks (scripts/lib/sources/prose-verse.mjs) per scene, which groups as groupProse does after cutting
// each sentence longer than a card at its clauses, after a comma where no ; or : will do (one passage ends so), joins a
// fragment too short for a passage to a neighbour, and reads every passage back against the text, so that nothing is
// left out, repeated or changed. The dates of the letters and the sister's signature keep lines of their own. A
// quotation a passage cuts is closed and reopened, and the marks added are recorded (`opens`, `closes`); the print
// quotes inside a quotation with the same „ “ (the Sicilian's story, the Prince's account of Lanoy), so that one is
// closed and reopened inside the outer one's marks (nestedQuotes, below). Ten passages drawn at random were read
// against the page images: one comma the transcription leaves out, put right above.
//
// The reader below (fixTei, readTei, errataFor, scenesOf, sectionUnits) is shared with gespraeche-mit-goethe.mjs and
// heinrich-von-ofterdingen.mjs, which read DTA prose too.

import { groupBlocks, proseBlock, verseBlock } from "../../lib/sources/prose-verse.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { dtaTei, sections, teiDocument } from "./_dta.mjs";

// ── Prose from the DTA (Gespräche mit Goethe and Heinrich von Ofterdingen read theirs with these too) ───────────────

/**
 * Replacements made in a TEI file before it is read, [as the file has it, as read, how many times]: a gap the DTA
 * leaves where its copy is damaged, read on the page image, or markup it breaks. Throws unless each is found exactly
 * that many times, so that a changed file is read again before its fixes are.
 */
export function fixTei(xml, fixes, what) {
  let out = xml;
  for (const [from, to, times = 1] of fixes) {
    const found = out.split(from).length - 1;
    if (found !== times) throw new Error(`${what}: "${from}" is in the TEI file ${found} times, not ${times}`);
    out = out.replaceAll(from, to);
  }
  return out;
}

// The XML-level form of teiDocument's `ck`, for the tests that compare a text's letters with its source's.
export { ckAtBreaks } from "./_line-breaks.mjs";

/**
 * The TEI file read as _dta.mjs reads it (teiDocument, with a printed rule a scene break), with "ck" broken as "k-k"
 * spelt as the print spells it within a line (teiDocument's `ck`), the words "dennoch", "sowie" … broken at a line's
 * end read as one (its `joinWords`), and its footnotes left out without the space before their call: the call stands
 * between a word and the mark after it ("Archipelagus*);"), and the space the line break before it leaves would part
 * the two ("Archipelagus ;").
 */
export function readTei(xml, options = {}) {
  const closed = xml
    .replace(/\s+(<note\b[^>]*>(?:(?!<\/?note\b)[\s\S])*<\/note>)(?=\s*(?:<pb\b[^>]*\/>\s*)?[,.;:!?])/g, "$1")
    .replace(/(<p rendition="#(?:right|c)">)/g, `$1${APART}`);
  return teiDocument(closed, { milestones: "break", ck: true, ...options });
}

/**
 * Put at the start of a paragraph the print sets apart, flush right or centred (a letter's date or signature, an
 * inscription), while the file is read (readTei): a private-use character, which no text has, taken out by `apart`.
 */
const APART = "\uE010";

/** A paragraph's text without the mark readTei puts on one the print sets apart, and whether it had it. */
export const apart = (text) => ({ text: text.replace(APART, ""), line: text.includes(APART) });

/**
 * Errata to the text as read, [as read, as printed, how many times]: `apply(text)` makes them in one paragraph or line,
 * and `check()` throws unless each was made exactly that many times over the whole work.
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

/** The print's apostrophe, which the DTA keys as a straight mark: the curved one (’), as the German works set it. */
export const curlyApostrophes = (text) => text.replace(/'/g, "’");

/**
 * A run of the DTA's blocks (a section's, in reading order) as the scenes of a section, each a list of blocks for
 * groupBlocks (scripts/lib/sources/prose-verse.mjs): a paragraph a block of running prose, a stanza a block of verse,
 * and a printed rule (`break`) the end of a scene. `read(block)` gives a block's reading: { text } for a paragraph,
 * { lines } for verse, with `line: true` for a paragraph set on a line of its own (a letter's date or signature, a
 * poem's title), or null to leave it out. What parts a block from the one before it: a space between two paragraphs,
 * a line break before or after a line of its own or a stanza, a blank line between two stanzas.
 */
export function scenesOf(blocks, read, what) {
  const scenes = [[]];
  let previous = null;
  for (const block of blocks) {
    if (block.kind === "break") {
      scenes.push([]);
      previous = null;
      continue;
    }
    const reading = read(block);
    if (reading === null) continue;
    const scene = scenes.at(-1);
    if (reading.lines) {
      const lines = reading.lines.map((line) => line.trim()).filter(Boolean);
      if (!lines.length) throw new Error(`${what}: an empty stanza`);
      scene.push(verseBlock(lines, previous?.verse ? "\n\n" : "\n"));
      previous = { verse: true };
    } else {
      const text = reading.text.replace(/\s+/g, " ").trim();
      if (!text) throw new Error(`${what}: an empty paragraph`);
      scene.push(proseBlock(text, previous && (previous.verse || previous.line || reading.line) ? "\n" : " "));
      previous = { line: Boolean(reading.line) };
    }
  }
  return scenes.filter((scene) => scene.length);
}

/**
 * A section's scenes (scenesOf) as units { section, text, joinBefore?, opens?, closes?, breakBefore? }: each scene
 * grouped apart with groupBlocks, which cuts a sentence longer than a card at its clauses (after a comma where no ; or :
 * will do), joins a fragment too short for a passage to a neighbour, reads every passage back against the text and
 * throws if anything would be left out; the first unit of each scene after the first opens after a hard break
 * (`breakBefore`), which no merge crosses (reviewable in scripts/lib/review.mjs).
 */
export function sectionUnits(scenes, helpers, { section, what, ...options }) {
  return scenes.flatMap((scene, k) =>
    groupBlocks(nestedQuotes(scene), helpers, { what: `${what}: ${section}`, quoteStyle: "low", inner: ["corner"], commas: true, fragments: "before", ...options }).map(
      (unit, i) => ({
        section,
        ...outerMarks(unit),
        ...(k > 0 && i === 0 ? { breakBefore: true } : {}),
      }),
    ),
  );
}

/**
 * The prints quote inside a quotation with the same „ “ (Goethe quoting Behrisch, a philosopher, Grimm), and
 * groupProse follows one level of quotation only: where a passage cuts a quotation inside another, it would close and
 * reopen the outer one alone. So while a scene is grouped, a quotation inside another is set in marks of another style
 * (「 」, which no German text has), which groupBlocks closes and reopens as an inner style, inside the marks
 * groupProse adds (`inner`); outerMarks sets them back. A paragraph opens outside any quotation, as groupProse reads it
 * (one that carries a speech on opens with its „ again), so the first „ of a paragraph is the outer one; a closing
 * mark with no quotation open in the paragraph closes one the paragraph carries on, and stays.
 */
function nestedQuotes(scene) {
  return scene.map((block) => {
    if (/[「」]/.test(block.text)) throw new Error(`nestedQuotes: a text with 「 or 」: "${block.text.slice(0, 60)}"`);
    let depth = 0;
    const text = block.text.replace(/[„“”‟]/g, (mark) => {
      if (mark === "„") return ++depth >= 2 ? "「" : mark;
      if (depth === 0) return mark;
      if (depth-- >= 2) {
        if (mark !== "“") throw new Error(`nestedQuotes: a quotation inside another closed with ${mark}: "${block.text.slice(0, 60)}"`);
        return "」";
      }
      return mark;
    });
    return { ...block, text };
  });
}

/** A unit grouped from nestedQuotes' text with the inner quotations' marks set back to „ “. */
function outerMarks(unit) {
  const back = (text) => text.replace(/「/g, "„").replace(/」/g, "“");
  return { ...unit, text: back(unit.text), ...(unit.opens ? { opens: back(unit.opens) } : {}), ...(unit.closes ? { closes: back(unit.closes) } : {}) };
}

// ── Der Geisterseher ─────────────────────────────────────────────────────────────────────────────────────────────

const ID = "der-geisterseher";
export const DTA_DIR = "schiller_geisterseher_1789";
export const TEI_SHA256 = "d1487b74a474972597a6d8d4a9efe6408fac5cdfeecf1775b2412793fe2e96a8";

/** Gaps the DTA leaves where its copy is damaged, read on the page image (p. 140: "Mensche[n],"). */
export const TEI_FIXES = [["Menſche<gap unit=\"chars\" quantity=\"1\"/>,", "Menſchen,"]];
/**
 * Errata, each read on the page image, [as read, as set here, how many times]: the keyers' slips, and the quotation
 * marks the print sets wrong or leaves out (see the header).
 */
export const ERRATA = [
  // The keyers' slips: a figure for a letter, two words and a mark left out, a comma for a full stop and one left out.
  ["liebster 0***", "liebster O***"],
  ["rief er uns zu. verhafte euch.“", "rief er uns zu. „Ich verhafte euch.“"],
  ["Ja! Ich erkenne dich,“", "„Ja! Ich erkenne dich,“"],
  ["empfangen hat,“", "empfangen hat.“"],
  ["so sehr ich mich dagegen setzte und die Art", "so sehr ich mich dagegen setzte, und die Art"],
  // The print's misprints that make no word: a letter set wrong, and one its copy has lost.
  ["tarlarischen", "tartarischen"],
  ["vorsetzl ch", "vorsetzlich"],
  // The print's space before a question mark, which the transcription keeps twice and leaves out everywhere else.
  ["lieber Graf ? wenn", "lieber Graf? wenn"],
  ["entlegen sind ?", "entlegen sind?"],
  // Two marks at a line's start that open a quotation of their own, which the reading took for the print repeating one
  // (p. 24: a stray „ before the narrator's words, which the Lord's words then open; p. 38: the Lord's words resumed
  // after a closing mark the print leaves out).
  ["„Der Prinz besann sich einen Augenblick — Lieber gleich", "Der Prinz besann sich einen Augenblick — „Lieber gleich"],
  ["können, sagte der Lord, wenn uns", "können,“ sagte der Lord, „wenn uns"],
  // Closing marks set upside down (pp. 29, 152), and an opening mark set high (p. 148).
  ["hast.„", "hast.“"],
  ["gewähren.„", "gewähren.“"],
  ["’Wann werd'", "„Wann werd'"],
  // Opening marks the print leaves out.
  ["eine — —“ hier verschied er.", "eine — —“ „hier verschied er."],
  ["kehrte) wenn diese Herren", "kehrte) „wenn diese Herren"],
  ["zu ihm, du wirst keinen Geist", "zu ihm, „du wirst keinen Geist"],
  ["— Er war sein Mitschuldiger", "— „Er war sein Mitschuldiger"],
  ["der Engländer, warum der arme Teufel", "der Engländer, „warum der arme Teufel"],
  ["fuhr er fort, daß ich Ihnen nicht recht bin", "fuhr er fort, „daß ich Ihnen nicht recht bin"],
  ["Sehen Sie, sagte er, wie vielen", "„Sehen Sie, sagte er, wie vielen"],
  ["Gnädigster Herr, antwortete ich, Sie scheinen", "„Gnädigster Herr, antwortete ich, Sie scheinen"],
  ["Was verlangen Sie von mir?“", "„Was verlangen Sie von mir?“"],
  ["Wie erging es weiter?“", "„Wie erging es weiter?“"],
  // The lady's two lines, which open with a doubled mark: closed once here, and once by grouping, as every line of the
  // exchange the print leaves open is.
  ["lispelte sie —", "lispelte sie —“"],
  ["war es, sagte sie —", "war es, sagte sie —“"],
];

/** The print's headings, as the sections cite them. */
export function sectionLabel(path) {
  const [title, book, part] = path;
  if (title !== "Der Geisterseher.") throw new Error(`${ID}: a division under "${title}"`);
  if (!book) return null;
  const label = book.replace(/\.$/, "");
  if (!part) return label;
  const letter = /^(?:Der )?Baron von F\*\*\* an den Grafen von O\*\*\*\. (\S+ Brief)\.$/.exec(part);
  if (letter) return `${label}, ${letter[1]}`;
  return `${label}, ${part.replace(/^\((.*)\)$/, "$1").replace(/\.$/, "")}`;
}

/** The sister's signature under her letter, which the transcription does not mark as set apart. */
const SIGNATURE = "Henriette***.";
/** What the print adds that is not the novel's text: the subtitle under its title, and the line that ends the volume. */
const LEFT_OUT = new Set(["Aus den Papieren des Grafen von O**.", "Ende des ersten Bandes."]);

/** The novel as sections [{ label, scenes }] in reading order (see the header). */
export function readNovel(xml, { errata = ERRATA } = {}) {
  const doc = readTei(fixTei(xml, TEI_FIXES, ID), { lineQuotes: "drop" });
  const fixes = errataFor(errata, ID);
  const left = new Set();
  const out = [];
  for (const run of sections(doc.body)) {
    const label = sectionLabel(run.path);
    const read = (block) => {
      if (block.kind !== "p") throw new Error(`${ID}: a ${block.kind} block in ${label}`);
      // The letters' dates, which the print sets flush right, and the sister's signature keep lines of their own.
      const { text, line } = apart(block.text);
      if (LEFT_OUT.has(text)) {
        left.add(text);
        return null;
      }
      return { text: curlyApostrophes(fixes.apply(text)), line: line || text === SIGNATURE };
    };
    const scenes = scenesOf(run.blocks, read, `${ID}: ${label}`);
    if (!label) {
      if (scenes.length) throw new Error(`${ID}: text outside the books: "${scenes[0][0].text.slice(0, 60)}"`);
      continue;
    }
    if (out.at(-1)?.label === label) throw new Error(`${ID}: ${label} twice`);
    out.push({ label, scenes });
  }
  fixes.check();
  for (const text of LEFT_OUT) if (!left.has(text)) throw new Error(`${ID}: no "${text}" to leave out`);
  return out;
}

export default {
  id: ID,
  title: "Der Geisterseher",
  englishTitle: "The Ghost-Seer",
  language: "de",
  author: "Friedrich Schiller",
  category: "novels",
  yearLabel: "1789",
  description: "Vom Armenier, der dem Prinzen von ** auf dem Markusplatz in Venedig den Tod des Erbprinzen ankündigt, über die Geisterbeschwörung des Sicilianers bis zu den Briefen des Barons von F***, die vom Abstieg des Prinzen berichten, der Roman, den Schiller unvollendet ließ.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DTA_DIR}` },
  books: [
    {
      title: "Der Geisterseher",
      load: async () => pinned(await dtaTei("kernBelletristik", DTA_DIR), TEI_SHA256, `${ID}: ${DTA_DIR}`),
      units: (xml, helpers) => {
        const units = readNovel(xml).flatMap(({ label, scenes }) => sectionUnits(scenes, helpers, { section: label, what: ID }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

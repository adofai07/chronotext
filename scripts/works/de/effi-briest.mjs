// Effi Briest, Theodor Fontane (1819–1898): the novel in its first book edition, Berlin: F. Fontane & Co., 1896 (out in
// October 1895), 520 pages, after its first printing in six instalments of the Deutsche Rundschau (October 1894 to
// March 1895); the book is Fontane's final text.
//
// Source: the Deutsches Textarchiv's TEI file fontane_briest_1896 (copy: SBB-PK, 505445 R), read from its core-corpus
// Belletristik ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256, the file pinned besides
// (TEI_SHA256). The DTA read it by OCR and had native speakers correct it against the print under its transcription
// rules; its XML is CC BY-SA 4.0, credited (`credit`). Gutenberg's #5323 comes from Projekt Gutenberg-DE, names no
// edition and modernises the spelling, and is not used.
//
// Cleaning, by the reader below (novelText and readNovel, shared with irrungen-wirrungen, der-stechlin, stopfkuchen and
// pole-poppenspaeler) and the DTA reader of bunte-steine.mjs: _dta.mjs's spelling rule (ſ becomes s, a word broken at a
// line's end joined); the print's spelling and punctuation stay ("Thür", "thun", "giebt", "Effi's", "frug",
// "Crampas'sche", "'mal", "einemmale"), and so do its slips ("sie hatte doch wenigsten die Freude", "War ich der ein
// Schrecknis?"). The DTA takes the print's corrections where it marks a misprint. Typography (novelText, and typography
// in bunte-steine.mjs): the print's apostrophe, keyed straight, is the curved one; the space the transcription keys
// before a question mark, colon or semicolon goes (six times), and a comma it keys as a low single mark before a space
// is the comma (twice); Fraktur sets the low single quotation mark like a comma, and where the transcription keys it as
// one before a word (",Nein‘", 82 times) it is the mark (‚) again; the closing single mark, which it keys as an
// apostrophe or as ‛ in places ("‚Gesellschaft'"), is the print's ‘ (ERRATA). Errata (ERRATA), each read on the DTA's
// page image before it is made: the transcription's slips, found by collating the text with a second keying (TextGrid's
// text of the Aufbau edition, 1973, whose spelling is modernised), by a search for the letters Fraktur sets alike and
// for full stops before a word in lower case; the two speeches the print opens with ‚ and closes with “, and a single
// mark it sets where no single quotation is open; and Innstetten's initial, which Fraktur sets with the one capital it
// has for I and J ("E. v. I.").
//
// Left out: the title page, the copyright line ("Alle Rechte … vorbehalten"), and the printer's line at the end. The
// novel has no notes, preface or apparatus.
//
// Sections: the thirty-six chapters, as the print heads them ("Erstes Kapitel" … "Sechsunddreißigstes Kapitel"). The
// print parts the scenes inside a chapter with an asterism, which the DTA marks as a rule: each is a scene break, and
// the passage after it opens after a hard break (`breakBefore`), which no merge crosses. The rhymes (Effi's "Flut,
// Flut", the apothecary's Christmas verses, the rhyme on Schrimm and Samter, the greeting for Effi's mother) are verse,
// each line on a line of its own; a paragraph the print goes on with after them starts on a new line, as printed.
//
// Passages: each chapter grouped scene by scene with novelUnits below (groupBlocks, which cuts a sentence longer than a
// card at its clauses, joins a fragment too short for a passage to a neighbour, and reads every passage back against
// the text, so that nothing is left out). A quotation in „…“, one in „…“ inside it, and one in single marks (‚…‘) that
// a passage cuts is closed where the passage ends and reopened where the next begins.

import { dtaTei, sections } from "./_dta.mjs";
import { curlyUnpaired } from "../../lib/corpus-rules.mjs";
import { groupBlocks } from "../../lib/sources/prose-verse.mjs";
import { BREAK, headingLabel, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { dtaText } from "./bunte-steine.mjs";
import { frakturI } from "./_fraktur-i.mjs";

const ID = "effi-briest";
export const DTA_DIR = "fontane_briest_1896";
export const TEI_SHA256 = "80a361facdf77815644355903220c88703925c628d58faad7cc2d1cf84b2b187";

// ── Shared: Fontane's novels from the DTA ─────────────────────────────────────────────────────────────────────────

/** The chapters' ordinals as Fontane's prints head them, "Erstes" to "Sechsundvierzigstes". */
const UNITS = ["", "Ein", "Zwei", "Drei", "Vier", "Fünf", "Sechs", "Sieben", "Acht", "Neun"];
const FIRST = ["Erstes", "Zweites", "Drittes", "Viertes", "Fünftes", "Sechstes", "Siebentes", "Achtes", "Neuntes", "Zehntes", "Elftes", "Zwölftes", "Dreizehntes", "Vierzehntes", "Fünfzehntes", "Sechzehntes", "Siebzehntes", "Achtzehntes", "Neunzehntes"];
export const ORDINALS = [
  ...FIRST,
  ...["Zwanzigstes", "Dreißigstes", "Vierzigstes"].flatMap((ten) => UNITS.map((unit) => (unit ? `${unit}und${ten.toLowerCase()}` : ten))),
].slice(0, 46);

/** The chapters' labels: "Erstes Kapitel" … for `count` chapters. */
export const chapterLabels = (count) => ORDINALS.slice(0, count).map((ordinal) => `${ordinal} Kapitel`);

/**
 * The low single quotation mark that the transcription keys as a comma before a word, after a space, an opening mark,
 * a bracket or a dash (",Nein‘"): Fraktur sets the two alike.
 */
const COMMA_OPENER = /(?<=^|[\s„(—]),(?=\p{L})/gu;

/** The front and back matter left out: the copyright line, the printer's line, the publisher's advertisements. */
const MATTER = new Set(["copyright", "imprint", "advertisement"]);

/**
 * A DTA file as read for these novels (and for stopfkuchen and pole-poppenspaeler): dtaText's reading (bunte-steine.mjs:
 * pinned, its TEI `fixes` made, its `errata` made and its typography set, each change counted against `expected`),
 * with the low single marks the transcription keys as commas set as the mark (COMMA_OPENER, `openers` of them) and
 * Fraktur's one capital for I and J read as German writes it (frakturI), and every paragraph read checked to pair its
 * single marks (‚ with ‘), but the paragraphs whose marks the print leaves unpaired or nests without telling the levels
 * apart (`singles`, a snippet of each, each found once), which novelUnits leaves untracked.
 * `prepare(raw)` changes a paragraph before it is read (Pole Poppenspäler's dashes). Gives { doc, read, check }.
 */
export function novelText(xml, { what, sha256, fixes = [], errata = [], expected = {}, openers = 0, singles = [], prepare = (raw) => raw }) {
  const text = dtaText(xml, { what, sha256, fixes, errata, expected });
  let commas = 0;
  const unpaired = singles.map(() => 0);
  const read = (raw) => {
    const out = frakturI(text.read(prepare(raw).replace(COMMA_OPENER, () => (commas++, "‚"))));
    const i = singles.findIndex((snippet) => out.includes(snippet));
    if (i >= 0) unpaired[i]++;
    else if ((out.match(/‚/g) ?? []).length !== (out.match(/‘/g) ?? []).length) throw new Error(`${what}: a paragraph's single quotation marks are unpaired: "${out.slice(0, 100)}"`);
    return out;
  };
  const check = () => {
    text.check();
    if (commas !== openers) throw new Error(`${what}: ${commas} low single marks keyed as commas, not ${openers}`);
    unpaired.forEach((n, i) => {
      if (n !== 1) throw new Error(`${what}: the paragraph with untracked single marks "${singles[i]}" found ${n} times, not once`);
    });
  };
  return { doc: text.doc, read, check };
}

/**
 * A Fontane novel from its DTA file, as chapters [{ label, scenes }] in reading order, each chapter's scenes (scenesOf)
 * parted at the print's rules. `novel`: novelText's options (what, sha256, fixes, errata, expected, openers, singles),
 * and
 *   labels    the chapters' labels, in order;
 *   parts     true where the chapters stand under parts of their own (Der Stechlin): a label is then the part's
 *             heading and the chapter's, "Schloß Stechlin, Erstes Kapitel";
 *   lines     the tags of blocks set on a line of their own (a letter's dateline, its salutation, its signature).
 * The front and back matter must be only the copyright line, the printer's line and advertisements (MATTER).
 */
export function readNovel(xml, { labels, parts = false, lines = [], ...novel }) {
  const { what } = novel;
  const text = novelText(xml, novel);
  const { read } = text;
  for (const part of [text.doc.front, text.doc.back]) {
    for (const run of sections(part)) {
      if (run.blocks.every((block) => block.kind === "break") || MATTER.has(run.type)) continue;
      throw new Error(`${what}: matter under ${JSON.stringify(run.path)} (${run.type})`);
    }
  }
  const chapters = [];
  for (const run of sections(text.doc.body)) {
    if (run.blocks.every((block) => block.kind === "break")) continue;
    if (run.path.length !== (parts ? 2 : 1)) throw new Error(`${what}: text under ${JSON.stringify(run.path)}`);
    const label = run.path.map(headingLabel).join(", ");
    const scenes = scenesOf(
      run.blocks,
      (block) => {
        if (block.kind === "break") return BREAK;
        if (block.kind === "p" && !block.within?.length && (block.tag === "p" || !block.tag)) return { text: read(block.text) };
        if (block.kind === "p" && (lines.includes(block.tag) || lines.includes(block.within?.at(-1)))) return { text: read(block.text), line: true };
        if (block.kind === "lg" && !block.within?.length) return { lines: block.lines.map(read) };
        throw new Error(`${what}: a ${block.kind} block (${block.tag ?? ""} in ${block.within ?? "-"}) in ${label}`);
      },
      `${what}: ${label}`,
    );
    chapters.push({ label, scenes });
  }
  text.check();
  if (chapters.map((c) => c.label).join("|") !== labels.join("|")) throw new Error(`${what}: the chapters are ${chapters.map((c) => c.label).join(", ")}`);
  return chapters;
}

/**
 * The marks a quotation inside another is set in while a scene is grouped (novelUnits): a „…“ inside an open „…“ in
 * the reversed guillemets »…«, and a ‚…‘ in the white corner marks 『』, inner styles groupBlocks closes and reopens
 * where a passage cuts one (no German text has either), and a ‚…‘ inside another in INNER_SINGLE's. Fontane quotes
 * inside a quotation with the same single „ and “,
 * so two closing marks together ("…für sich.‘““") close two quotations, where the prints of the sectionUnits reader in
 * die-elixiere-des-teufels.mjs (Stifter's, Gotthelf's) double the marks of one.
 */
const INNER = { "„": "»", "“": "«", "‚": "『", "‘": "』" };
/** A ‚…‘ inside another ‚…‘ (Störzer's words as Stopfkuchen gives them, quoting another), in the corner marks 「」. */
const INNER_SINGLE = { "‚": "「", "‘": "」" };
const ADDED = { "»": "„", "«": "“", "『": "‚", "』": "‘", "「": "‚", "」": "‘" };
const ENCODED = /[»«『』「」]/g;

/**
 * A novel's chapters (readNovel) as units { section, text, joinBefore?, opens?, closes?, breakBefore? }: each scene
 * grouped with groupBlocks (scripts/lib/sources/prose-verse.mjs), which cuts a sentence longer than a card at its
 * clauses, joins a fragment too short for a passage to a neighbour, closes and reopens a quotation a passage cuts, and
 * reads every passage back against the text; the first unit of each scene after the first opens after a hard break
 * (`breakBefore`), which no merge crosses. While a scene is grouped, a quotation inside another and the single marks of
 * a quotation in ‚…‘ are set in INNER's marks (a paragraph opens outside any quotation; a closing “ with none open
 * closes one the paragraph carries on, and stays), and after grouping each is set back: the print's in their places,
 * the ones a cut added as „ “ ‚ ‘. The single marks of a paragraph the print leaves unpaired (`singles`, a snippet of
 * each, as readNovel takes them) are not tracked, and stay as printed. Every passage keeps its „ and “ paired
 * (curlyUnpaired).
 */
export function novelUnits(chapters, helpers, what, { singles = [] } = {}) {
  return chapters.flatMap(({ label, scenes }) =>
    scenes.flatMap((scene, k) => {
      const where = `${what}: ${label}`;
      const marks = [];
      const blocks = scene.map((block) => {
        if (/[»«『』「」]/.test(block.text)) throw new Error(`${where}: a text with » « 『 』 「 or 」: "${block.text.slice(0, 60)}"`);
        const untracked = singles.some((snippet) => block.text.includes(snippet));
        let depth = 0;
        let singleDepth = 0;
        const inner = (mark, encoded = INNER[mark]) => (marks.push([mark, encoded]), encoded);
        const text = block.text.replace(/[„“‚‘]/g, (mark) => {
          if (mark === "‚") return untracked ? mark : inner(mark, ++singleDepth >= 2 ? INNER_SINGLE[mark] : INNER[mark]);
          if (mark === "‘") return untracked ? mark : inner(mark, singleDepth-- >= 2 ? INNER_SINGLE[mark] : INNER[mark]);
          if (mark === "„") return ++depth >= 2 ? inner(mark) : mark;
          if (depth === 0) return mark;
          return depth-- >= 2 ? inner(mark) : mark;
        });
        return { ...block, text };
      });
      const units = groupBlocks(blocks, helpers, { what: where, quoteStyle: "low", inner: ["reversed", "whiteCorner", "corner"], commas: true, fragments: "before" });
      let n = 0;
      const out = units.map((unit, i) => {
        const [opens, closes] = [unit.opens ?? "", unit.closes ?? ""];
        const body = unit.text.slice(opens.length, unit.text.length - closes.length).replace(ENCODED, (mark) => {
          if (marks[n]?.[1] !== mark) throw new Error(`${where}: an inner quotation mark out of place: "${unit.text.slice(0, 60)}"`);
          return marks[n++][0];
        });
        const [opened, closed] = [opens.replace(ENCODED, (mark) => ADDED[mark]), closes.replace(ENCODED, (mark) => ADDED[mark])];
        const text = opened + body + closed;
        if (curlyUnpaired(text, "de")) throw new Error(`${where}: a passage with its quotation marks unpaired: "${text.slice(0, 80)}"`);
        return { section: label, ...unit, text, ...(opens ? { opens: opened } : {}), ...(closes ? { closes: closed } : {}), ...(k > 0 && i === 0 ? { breakBefore: true } : {}) };
      });
      if (n !== marks.length) throw new Error(`${where}: ${marks.length - n} inner quotation marks not set back`);
      return out;
    }),
  );
}

// ── Effi Briest ───────────────────────────────────────────────────────────────────────────────────────────────────

/** Errata, [as read, as printed, how many times (1 if not given)], each read on the DTA's page image (see the header). */
export const ERRATA = [
  // The transcription's slips, each read on the DTA's page image: words it leaves out (pp. 144, 397), misreads (pp.
  // 115, 183, 220, 250, 261, 411, 479), and Innstetten's initial, which Fraktur sets with the one capital it has for
  // I and J (pp. 397, 420: "E. v. I.", Effi von Innstetten; the print's "schon als I." the DTA keys so).
  ["hat sie dann Trippelli", "hat sie dann in die Trippelli"],
  ["markgräflichen Luftschloß", "markgräflichen Lustschloß"],
  ["Frau Registratur Rode", "Frau Registrator Rode"],
  ["eine leichte Welle träufelte", "eine leichte Welle kräuselte"],
  ["vorzüglich; dir Mitspielenden", "vorzüglich; die Mitspielenden"],
  ["nach der Oberförstern", "nach der Oberförsterei"],
  ["Ich hatte nie geglaubt", "Ich hätte nie geglaubt"],
  ["an der mir angelehnten", "an der nur angelehnten"],
  ["oder „E. J.“ eine", "oder „E. v. I.“ eine"],
  ["Ministerialrat v. J. (Keithstraße)", "Ministerialrat v. I. (Keithstraße)"],
  // Commas the transcription reads as full stops (pp. 46, 123).
  ["Glanz und Ehre. und dann", "Glanz und Ehre, und dann"],
  ["„Gut. gut.“", "„Gut, gut.“"],
  // The print's slips: a speech opened with the single mark ‚ and closed with “ (pp. 435, 473).
  ["schließen. ‚Lassen Sie's", "schließen. „Lassen Sie's"],
  ["reichte. ‚Meine liebe", "reichte. „Meine liebe"],
  // A closing single mark the print sets after the closing double mark, where no single quotation is open (p. 356).
  ["Frau empfehlen …“‛", "Frau empfehlen …“"],
  // The closing single mark, which the transcription keys as an apostrophe or as ‛ (the print's ‘; at "nich‘" it
  // stands for the apostrophe too, p. 191).
  ["das Bessere'. Denn", "das Bessere‘. Denn"],
  ["doch nich' — Gott", "doch nich‘ — Gott"],
  ["stürz' ich',", "stürz' ich‘,"],
  ["es ist so,' ja", "es ist so,‘ ja"],
  ["von Halberstadt'.", "von Halberstadt‘."],
  ["Engel gebracht'.", "Engel gebracht‘."],
  ["Sache erstickt' …", "Sache erstickt‘ …"],
  ["so lange her';", "so lange her‘;"],
  ["mit lange her'.", "mit lange her‘."],
  ["‚Lokal‛", "‚Lokal‘"],
  ["herüber bringen, —'", "herüber bringen, —‘"],
  ["noch nie gegessen.'", "noch nie gegessen.‘"],
  ["wenn ich darf.‛", "wenn ich darf.‘"],
  ["wenn ich darf'.", "wenn ich darf‘."],
  ["‚Gesellschaft'.", "‚Gesellschaft‘."],
  ["‚Gesellschaft', wenn", "‚Gesellschaft‘, wenn"],
];

export const LABELS = chapterLabels(36);

/** The novel as chapters [{ label, scenes }] (readNovel). */
export const readEffi = (xml) => readNovel(xml, { what: ID, sha256: TEI_SHA256, errata: ERRATA, expected: { spaces: 6, commas: 2 }, openers: 82, labels: LABELS });

export default {
  id: ID,
  title: "Effi Briest",
  englishTitle: "Effi Briest",
  language: "de",
  author: "Theodor Fontane",
  category: "novels",
  yearLabel: "1895",
  description:
    "Die siebzehnjährige Effi heiratet den viel älteren Baron von Innstetten, langweilt sich im pommerschen Kessin und hat eine Affäre mit Major Crampas, die Innstetten Jahre später durch alte Briefe entdeckt, worauf er Crampas im Duell tötet und Effi verstößt.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DTA_DIR}` },
  books: [
    {
      title: "Effi Briest",
      load: () => dtaTei("kernBelletristik", DTA_DIR),
      units: (xml, helpers) => novelUnits(readEffi(xml), helpers, ID),
    },
  ],
};

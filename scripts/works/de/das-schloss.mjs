// Das Schloß, Franz Kafka (1883–1924): the novel as Max Brod first published it from Kafka's papers, München: Kurt
// Wolff, 1926, ending where that edition ends, with the door shut behind Frieda and Jeremias in the corridor of the
// Herrenhof.
//
// Source: German Wikisource, read from the Wikimedia dump of 1 December 2026 (scripts/lib/sources/wsdump.mjs): the
// work's page "Das Schloß" (revision 4424322), whose contents list the eighteen chapters' pages ("Das Schloß/Das erste
// Kapitel" … "Das achtzehnte Kapitel", CHAPTERS, each at the revision the dump holds), each transcluding its stretch of
// the Seite: pages of the index "Das Schloß (Kafka)", the ÖNB's scan of the book (ANNO-Buch 319, copied to Wikimedia
// Commons). All 495 pages, the title pages among them, are validated (quality 4, proofread twice); the [title, revid]
// pairs of every page read are pinned by their SHA-256 (REVISIONS). Edition: Brod's first edition is the famous text, as
// for Kafka's other novels; it is public domain at home (Kafka died in 1924) and in the US (published in 1926; its
// renewal of 1953 ran out at the end of 2021). Brod's afterword is not transcribed by Wikisource, and the excerpt of it
// on the work's page is not read. Brod's later editions (from 1935, with the passages he had left out) and the critical
// edition of 1982 are not used: what they add is still protected in the US.
//
// Cleaning (the shared reader below, wsBlocks and typography): the page's templates, italics and furniture go
// (cleanDeWikitext); the print's spelling and punctuation stay ("Schloß-Kastellans", "telephonieren", "Bureauchef",
// "K.s"), and so do its slips that Wikisource keeps as printed ("großen Trumph", "nicht wahr K?", "sagte Friede", which it
// marks "sic!"). Wikisource's three corrections of the print's misprints are taken, each noted with the scan's reading
// ("mas", "fortgegangan", "das" for "des"), the notes left out. The print sets its dash as an en dash between spaces,
// which Wikisource's rules key as "–" and its pages here 281 times as a hyphen (between spaces, before a closing mark or
// a full stop) and twice as an em dash: each is the en dash; 21 quotation marks keyed straight are the print's „ and “.
// Errata (ERRATA), each read on the scan: two dashes keyed as hyphens against the word before them ("jetzt –.“", the
// broken-off "Bar–“"), a ‚…‘ keyed as a comma and an apostrophe, the full stop after "K." three times left out, and
// "z. B." three times keyed without its space. Though validated, the transcription has in places the words of a later
// edition rather than the print's, most of them in the first six chapters ("lächelnd" for the print's "lachend",
// "rief" for "sagte", "im Eifer des Erzählens" for "der Erzählung", "Telefon", "aufstehen" for "aufstehn"), and two
// slips of its own ("Bück", "Amaha"). Passages read against the scans showed none, so the whole text was read against an
// OCR witness, the page images read by scripts/ocr/ocr.py, and every word that differs was looked up on the scan: 41
// such places read otherwise and are put right. The witness was read from the small images Commons serves, which it
// misreads more often than larger ones, and it reads the print's commas and full stops too unreliably to find slips of
// punctuation, so a few may remain. A paragraph the print ends at the foot of a page and the one it opens on the next
// are one paragraph in the transcription, which marks that break three times only ({{PRZU}}); a passage joins its
// paragraphs with a space, so its text is the same either way.
//
// Left out: the title page and its back (pages I–IV), Wikisource's notes, and Brod's afterword (not transcribed).
//
// Sections: the print heads no chapter; each opens a new page under a rule, with a large initial (the eighteen such
// pages are the first pages of the eighteen chapters' pages of the wiki, checked on the scans). So the chapters are
// numbered "1" to "18", as the parts a print sets apart without a heading are in the other languages. The fifteenth,
// the Olga episode, is parted by the four headings the print sets in capitals, which Brod's afterword says are Kafka's
// own: "15" before the first, then "15, Amalias Geheimnis", "15, Amalias Strafe", "15, Bittgänge", "15, Olgas Pläne".
// The print leaves no blank line between scenes inside a chapter: the line gaps were measured on every page image, and
// the only wide ones are the chapters' openings and the space above two of Kafka's headings.
//
// Passages: each section grouped by storyUnits (bunte-steine.mjs), which groups with sectionUnits
// (die-elixiere-des-teufels.mjs: groupBlocks, which cuts a sentence longer than a card at its clauses, after a comma
// where no ; or : will do, joins a fragment too short for a passage to a neighbour, closes and reopens a quotation a
// passage cuts, and reads every passage back against the text, so that nothing is left out). Kafka's periods longer
// than a card with no ; or : in them are cut at a comma (CUT_LIMIT).
//
// The de.wikisource reader below (wsTexts … singleQuoteUnits) is shared with ein-hungerkuenstler, traumnovelle and
// fraeulein-else.

import { pinned } from "../../lib/sources/pin.mjs";
import { proseBlock } from "../../lib/sources/prose-verse.mjs";
import { BREAK as WS_BREAK, cleanDeWikitext, expandWork } from "../../lib/sources/wsdump.mjs";
import { storyUnits } from "./bunte-steine.mjs";
import { errataFor } from "./die-elixiere-des-teufels.mjs";

// ── Shared: prose from de.wikisource's dump ──────────────────────────────────────────────────────────────────────
// Ein Hungerkünstler, Traumnovelle and Fräulein Else read theirs with these too.

/**
 * The work's pages of de.wikisource at the revisions the module pins (`pages`: [{ title, revid }]), each with the Seite:
 * pages it transcludes put in place (expandWork in scripts/lib/sources/wsdump.mjs), every one of them validated
 * (quality 4) or blank: their wikitexts, in order. Throws unless the [title, revid] pairs of the pages read and of every
 * page they transclude have the SHA-256 `sha256`, so that a cache refreshed from a later dump cannot change the text
 * quietly.
 */
export async function wsTexts(pages, { sha256, what }) {
  const read = [];
  for (const page of pages) read.push(await expandWork(page.title, { revid: page.revid, minQuality: 4 }));
  pinned(read.flatMap((work) => work.revisions), sha256, `${what}: the revisions of its pages and of the pages they transclude`);
  return read.map((work) => work.wikitext);
}

/** U+E060 (private use): opens a line the page sets in the middle (a heading, a title page's line), while it is read. */
const CENTRED = "\uE060";
const centred = (text) => `\n\n${CENTRED}${text}\n\n`;
const param = (t, k) => t.positional[k] ?? t.named[String(k + 1)] ?? "";

/**
 * The text of a page between the markers `from` and `to` (each found once) as blocks, in order: { kind: "centred",
 * text } for a line the page sets in the middle (a heading, a title, the "Ende" under a story), { kind: "break" } for a
 * printed rule, { kind: "p", text } for a paragraph, its lines joined by a space. Wikisource's own notes (<ref>), each
 * giving the scan's reading of a word the transcription corrects ("Vorlage: das"), go, the correction staying, as
 * errata do: `notes` lists them, in order, as read, and each must be found. Its comments go too (a "sic!" over a
 * printed slip kept as printed), and so do the italics and bold it sets for the print's (the narrator's words against
 * the others' in Fräulein Else), the letter-spacing, the size and the Antiqua (cleanDeWikitext).
 */
export function wsBlocks(wikitext, { from, to, notes = [], what }) {
  const start = wikitext.indexOf(from);
  const end = wikitext.indexOf(to, start + from.length);
  if (start < 0 || end < 0 || wikitext.indexOf(from, start + 1) >= 0 || wikitext.indexOf(to, end + 1) >= 0) throw new Error(`${what}: "${from}" … "${to}" is not one stretch of the page`);
  if (/[\uE060]/.test(wikitext)) throw new Error(`${what}: the page has U+E060`);
  const found = [];
  const text = wikitext
    .slice(start + from.length, end)
    .replace(/<ref\b[^>]*>([\s\S]*?)<\/ref\s*>/gi, (_, note) => (found.push(note.replace(/'{2,}/g, "").replace(/\s+/g, " ").trim()), ""))
    .replace(/<div\b[^>]*text-align:\s*center[^>]*>([\s\S]*?)<\/div>/gi, (_, inner) => centred(inner));
  if (JSON.stringify(found) !== JSON.stringify(notes)) throw new Error(`${what}: Wikisource's notes read ${JSON.stringify(found)}, not ${JSON.stringify(notes)}`);
  const cleaned = cleanDeWikitext(text, {
    templates: {
      center: (t) => centred(param(t, 0)),
      linecentersize: (t) => centred(param(t, 2)),
      fertig: () => "",
    },
  });
  const out = [];
  for (const raw of cleaned.split(/\n[ \t]*\n/)) {
    const block = raw.replace(/\s+/g, " ").trim();
    if (!block) continue;
    if (block === WS_BREAK) out.push({ kind: "break" });
    else if (block.startsWith(CENTRED)) {
      if (block.indexOf(CENTRED, 1) >= 0) throw new Error(`${what}: two centred lines in one block: "${block}"`);
      out.push({ kind: "centred", text: block.slice(1).trim() });
    } else if (block.includes(CENTRED) || block.includes(WS_BREAK)) throw new Error(`${what}: a centred line or a rule inside a paragraph: "${block.slice(0, 80)}"`);
    else out.push({ kind: "p", text: block });
  }
  return out;
}

/**
 * The print's typography where the transcription keys it otherwise, counted by kind in `counts`:
 *   - a dash: Wikisource's rules key the print's dash as an en dash whatever its length, and some pages key it as a
 *     hyphen between spaces (or at a paragraph's end, before a closing mark or a stop, or doubled: "- -") or as an em
 *     dash; each is the print's dash, `dash` ("–" in a print that sets an en dash, "—" in one that sets an em dash),
 *     the hyphens counted as `hyphens` and the other dashes changed as `dashes`; a dash between two figures (13.–17.
 *     Juli) is left as it is;
 *   - a straight double quotation mark: the print's „ before a word, its “ after one;
 *   - a straight apostrophe: the print's curved one.
 */
export function typography(text, counts, dash = "–") {
  const count = (key) => () => {
    counts[key] = (counts[key] ?? 0) + 1;
  };
  const hyphens = count("hyphens");
  const dashes = count("dashes");
  const straight = count("straight");
  const apostrophes = count("apostrophes");
  return text
    .replace(/(?<=^|\s)-(?=\s|$|[,;.:!?“‘])/g, () => (hyphens(), dash))
    .replace(/(?<![\d.])[–—]|[–—](?!\d)/g, (mark) => (mark === dash ? mark : (dashes(), dash)))
    .replace(/(?<=\S)"/g, () => (straight(), "“"))
    .replace(/"(?=\S)/g, () => (straight(), "„"))
    .replace(/'/g, () => (apostrophes(), "’"));
}

/**
 * A reading of the work's text: `read(text)` gives a paragraph with its errata made (errataFor in
 * die-elixiere-des-teufels.mjs) and its typography set (typography, with the print's `dash`); `check()` throws unless
 * each erratum was made as often as it says and each typographic change as often as `expected` says ({ hyphens,
 * dashes, straight, apostrophes }, each none if not given).
 */
export function reading({ errata = [], expected = {}, dash = "–", what }) {
  const made = errataFor(errata, what);
  const counts = {};
  return {
    read: (text) => made.apply(typography(text, counts, dash)),
    check: () => {
      made.check();
      const keys = [...new Set([...Object.keys(counts), ...Object.keys(expected)])];
      if (keys.some((key) => (counts[key] ?? 0) !== (expected[key] ?? 0))) throw new Error(`${what}: typography made ${JSON.stringify(counts)}, not ${JSON.stringify(expected)}`);
    },
  };
}

/**
 * Blocks (wsBlocks) as scenes for groupBlocks (scripts/lib/sources/prose-verse.mjs), parted at each printed rule and
 * before each paragraph `breaks` names by its opening words (where the print leaves a blank line between two scenes,
 * which the transcription does not mark): each paragraph a block of running prose after the one before it. Throws
 * unless each of `breaks` is found exactly once.
 */
export function scenesOfBlocks(blocks, read, { what, breaks = [] }) {
  const found = breaks.map(() => 0);
  const scenes = [[]];
  for (const block of blocks) {
    const k = block.kind === "p" ? breaks.findIndex((opening) => block.text.startsWith(opening)) : -1;
    if (block.kind === "break" || k >= 0) {
      if (!scenes.at(-1).length) throw new Error(`${what}: a scene break with nothing before it`);
      if (k >= 0) found[k] += 1;
      scenes.push([]);
      if (block.kind === "break") continue;
    }
    if (block.kind !== "p") throw new Error(`${what}: a ${block.kind} block in the text: "${block.text}"`);
    scenes.at(-1).push(proseBlock(read(block.text), " "));
  }
  if (!scenes.at(-1).length) throw new Error(`${what}: a scene break with nothing after it`);
  found.forEach((n, i) => {
    if (n !== 1) throw new Error(`${what}: "${breaks[i]}" found ${n} times, not once`);
  });
  return scenes;
}

/**
 * storyUnits (bunte-steine.mjs) for a text that quotes in the print's single marks ‚…‘ on their own, not only inside
 * „…“ (the letter Else reads in pieces between her thoughts, a telegram, a speech remembered), so that a passage cut
 * inside such a quotation closes it and the next reopens it, as at „…“: the marks are set as the guillemets » « while the
 * text is grouped, which storyUnits follows as a quotation of their own, and set back after, those grouping adds among
 * them. Throws if the text has guillemets of its own.
 */
export function singleQuoteUnits(scenes, helpers, options) {
  const encode = (text) => text.replaceAll("‚", "»").replaceAll("‘", "«");
  const decode = (text) => text.replaceAll("»", "‚").replaceAll("«", "‘");
  if (scenes.some((scene) => scene.some((block) => /[»«]/.test(block.text)))) throw new Error(`${options.what}: a text with guillemets of its own`);
  const encoded = scenes.map((scene) => scene.map((block) => ({ ...block, text: encode(block.text) })));
  return storyUnits(encoded, helpers, options).map((unit) => ({
    ...unit,
    text: decode(unit.text),
    ...(unit.opens ? { opens: decode(unit.opens) } : {}),
    ...(unit.closes ? { closes: decode(unit.closes) } : {}),
  }));
}

// ── Das Schloß ───────────────────────────────────────────────────────────────────────────────────────────────────

const ID = "das-schloss";

/** The work's page, at the revision the dump holds: its contents list the chapters' pages. */
export const MAIN = { title: "Das Schloß", revid: 4424322 };
const ORDINALS = ["erste", "zweite", "dritte", "vierte", "fünfte", "sechste", "siebente", "achte", "neunte", "zehnte", "elfte", "zwölfte", "dreizehnte", "vierzehnte", "fünfzehnte", "sechzehnte", "siebzehnte", "achtzehnte"];
/** The text's cell on a chapter's page, and where Wikisource's notes on it start (after the text, where it has any). */
const CELL = 'padding-right:10px;" |\n';
const TABLE_END = "\n|}";
const NOTES_HEADING = "\n=== Anmerkungen (Wikisource) ===";
/**
 * The chapters' pages, at the revisions the dump holds; the notes Wikisource sets on each, as read: the scan's reading
 * of a word its transcription corrects as a misprint ("Vorlage: das", where the sense needs "des"); and where the text
 * ends on the page: at the end of its table, or at the heading of the notes under it.
 */
export const CHAPTERS = [
  [665223],
  [671264],
  [671259],
  [671263],
  [671260],
  [1242930, ["Vorlage: mas"]],
  [671262],
  [807711],
  [807716],
  [807720],
  [807714],
  [807721],
  [825613],
  [807719, ["Vorlage: fortgegangan"], NOTES_HEADING],
  [807715, ["Vorlage: das"], NOTES_HEADING],
  [807717],
  [807718],
  [807712],
].map(([revid, notes = [], to = TABLE_END], k) => ({ title: `Das Schloß/Das ${ORDINALS[k]} Kapitel`, revid, notes, to }));
/**
 * The share of passages that may end inside a sentence (check-book's --cut-limit, the corpus tests' limit for this
 * work): Kafka's periods longer than a card, with no ; or : to cut them at, cut at a comma: 15 of 1,717 (0.87%).
 */
export const CUT_LIMIT = 0.01;
/** The digest of the [title, revid] pairs of the work's page, the chapters' pages and every Seite: page they transclude. */
export const REVISIONS = "e26996e87a048defd55dc428c8dcb41ca924e5fe126b2d356b916d043e5a4aad";
/** Kafka's own headings in the fifteenth chapter (the Olga episode), as the print sets them in capitals, and as labels. */
export const HEADINGS = { "AMALIAS GEHEIMNIS": "Amalias Geheimnis", "AMALIAS STRAFE": "Amalias Strafe", BITTGÄNGE: "Bittgänge", "OLGAS PLÄNE": "Olgas Pläne" };
/** The print's typography where the transcription keys it otherwise (see typography). */
const EXPECTED = { hyphens: 281, dashes: 2, straight: 21 };
/**
 * Errata, [as transcribed, as printed, how many times (1 if not given)], each read on the scan: where the transcription
 * keys the print's marks otherwise than the print sets them, and where its words depart from the print's.
 */
export const ERRATA = [
  // The print's dash, keyed as a hyphen against the word before it (pp. 71, 181).
  ["„und selbst jetzt-.“", "„und selbst jetzt –.“"],
  ["wirklich bei Bar-“.", "wirklich bei Bar–“."],
  // The print's ‚…‘ keyed as a comma and an apostrophe (p. 166).
  ["Nennen Sie ihn ,er’ oder", "Nennen Sie ihn ‚er‘ oder"],
  // The full stop after "K." left out (pp. 166, 218, 474), and once the comma put in its place.
  ["„Gern,“ sagte K, „aber", "„Gern,“ sagte K., „aber"],
  ["„Nun sehen Sie, Frau Wirtin,“ sagte K, „nicht", "„Nun sehen Sie, Frau Wirtin,“ sagte K., „nicht"],
  ["Hinsicht“, sagte K, „Aus den Gelüsten", "Hinsicht“, sagte K. „Aus den Gelüsten"],
  // The print's "z. B." keyed without its space (pp. 48, 92, 95), as it is keyed everywhere else.
  ["z.B.", "z. B.", 3],
  // Where the transcription has another word than the print, or another form of it, a word more or less, or the words
  // in another order, as a later edition has them (most in the first six chapters, pp. 3–154), and two slips of its own
  // ("Bück", "Amaha"): found by an OCR witness, each read on the scan.
  ["schob die Decke von sich, als wolle er aufstehen.", "schob die Decke von sich, als wolle er aufstehn."],
  ["fragte K., „Der Graf?“", "fragte K., „der Graf?“"],
  ["die erste sich öffnende Türe während", "die erste sich öffnende Tür während"],
  ["mit warmem Wasser das ganze Gesicht", "mit warmen Wasser das ganze Gesicht"],
  ["an der Schulter des Alten neben ihm.", "an der Schulter des Alten neben ihn."],
  ["auch der körperlich Größte im Zimmer", "auch der körperlich größte im Zimmer"],
  ["zu danken habt Ihr aber niemandem.", "zu danken habt Ihr aber niemanden."],
  ["es zeigten sich in diesem Dorf also doch", "es zeigten sich in dem Dorf also doch"],
  ["zu der langsamen Fahrt und dem jämmerlichen", "zu der langsamen Fahrt mit dem jämmerlichen"],
  ["zu seinem eigenen Erstaunen", "zu seinem eigenem Erstaunen"],
  ["der Bauer lief denn auch ohne Salzfaß weg", "der Bauer lief denn auch ohne das Salzfaß weg"],
  ["oder später so gesehen?", "oder später so gesehn?"],
  ["Da blieb Barnabas stehen.", "Da blieb Barnabas stehn."],
  ["der ihm näher war als alle", "der ihm mehr war als alle"],
  ["in ihre Familien führten", "in ihre Familie führten"],
  ["die andere in die Hüfte", "die andere in der Hüfte"],
  ["wo sie deutlich auftraten", "wo sie so deutlich auftraten"],
  ["wollte auf sie zugehen, aber", "wollte auf sie zugehn, aber"],
  ["Was wollt ihr hier?“, schrie K.", "Was wollt Ihr hier“, schrie K."],
  ["Ich glaube dich zu verstehen“, sagte sie", "Ich glaube dich zu verstehn“, sagte sie"],
  ["einer den anderen zum Ernst", "einer den andern zum Ernst"],
  ["Warum bin ich gerade dazu auserkoren", "Warum bin gerade ich dazu auserkoren"],
  ["die man dem gerne zusprechen", "die man dem gern zusprechen"],
  ["weil Frieda mit ihrem kindlich", "weil Frieda in ihrem kindlich"],
  ["Diese Folgen aber treffen doch im", "Diese Folgen treffen aber doch im"],
  ["eine Abteilung dieses angeordnet", "eine Abteilung dieses anordnet"],
  ["schüttelte lächelnd den Kopf", "schüttelte lachend den Kopf"],
  ["Nicht gefunden?“ rief der Vorsteher", "Nicht gefunden?“ sagte der Vorsteher"],
  ["am gleichen Tag noch erledigt", "am gleichen Tage noch erledigt"],
  ["im Eifer des Erzählens zu weit", "im Eifer der Erzählung zu weit"],
  ["Sie sehen ja, wie ich", "Sie sehn ja, wie ich"],
  ["phantastisch, er ist ein Schwager", "phantastisch, es ist ein Schwager"],
  ["in diesem Falle nicht zuständig", "in diesem Fall nicht zuständig"],
  ["Daß ich fest entschlossen bin", "Daß ich fast entschlossen bin"],
  ["funktioniert das Telefon offenbar", "funktioniert das Telephon offenbar"],
  ["Was Sie dann aber vom Herlocken", "Was Sie dann aber von Herlocken"],
  ["So bleibt dann das Ergebnis", "So bleibt denn als Ergebnis"],
  ["auf den Bettrand, „ihr andern geht aber fort.“", "auf den Bettrand, „ihr andern aber geht fort.“"],
  ["hatte keine Tür, und so befahl", "hatte keine Türe und so befahl"],
  ["einen Bück auf die Papiere", "einen Blick auf die Papiere"],
  ["daß Amaha hätte Sortini", "daß Amalia hätte Sortini"],
];

/**
 * The novel as sections [{ label, blocks }]: each chapter one section, labelled by its number, since the print heads
 * none (a chapter opens a new page, under a rule), and the fifteenth parted at Kafka's four headings
 * ("15, Amalias Geheimnis"). Throws unless the work's page lists the chapters' pages in order.
 */
export function chapters(wikitexts) {
  const [main, ...pages] = wikitexts;
  const listed = [...main.matchAll(/^: \[\[(Das Schloß\/[^|\]]+)/gm)].map(([, title]) => title);
  if (JSON.stringify(listed) !== JSON.stringify(CHAPTERS.map((chapter) => chapter.title))) throw new Error(`${ID}: the contents list ${JSON.stringify(listed)}`);
  const out = [];
  pages.forEach((wikitext, k) => {
    const chapter = CHAPTERS[k];
    const blocks = wsBlocks(wikitext, { from: CELL, to: chapter.to, notes: chapter.notes, what: `${ID}: ${chapter.title}` });
    let section = { label: String(k + 1), blocks: [] };
    out.push(section);
    for (const block of blocks) {
      if (block.kind !== "centred") {
        section.blocks.push(block);
        continue;
      }
      const heading = HEADINGS[block.text];
      if (!heading || k !== 14) throw new Error(`${ID}: a heading "${block.text}" in ${chapter.title}`);
      section = { label: `${k + 1}, ${heading}`, blocks: [] };
      out.push(section);
    }
  });
  if (out.length !== CHAPTERS.length + Object.keys(HEADINGS).length) throw new Error(`${ID}: ${out.length} sections`);
  return out;
}

/** The work's units: each section grouped by storyUnits (bunte-steine.mjs). */
export function workUnits(wikitexts, helpers) {
  const text = reading({ errata: ERRATA, expected: EXPECTED, what: ID });
  const sections = chapters(wikitexts).map(({ label, blocks }) => ({ label, scenes: scenesOfBlocks(blocks, text.read, { what: `${ID}: ${label}` }) }));
  text.check();
  return sections.flatMap(({ label, scenes }) => storyUnits(scenes, helpers, { section: label, what: ID }));
}

export default {
  id: ID,
  title: "Das Schloß",
  englishTitle: "The Castle",
  language: "de",
  author: "Franz Kafka",
  category: "novels",
  yearLabel: "1926",
  description:
    "Der Landvermesser K. kommt in ein verschneites Dorf unter dem Schloss des Grafen Westwest, das ihn gerufen haben soll, und sucht vergeblich zu den Herren des Schlosses vorzudringen und im Dorf Fuß zu fassen, während er mit der Schankmagd Frieda zusammenlebt und die Geschichte der geächteten Familie des Boten Barnabas erfährt.",
  books: [
    {
      title: "Das Schloß",
      load: () => wsTexts([MAIN, ...CHAPTERS], { sha256: REVISIONS, what: ID }),
      units: (wikitexts, helpers) => {
        const units = workUnits(wikitexts, helpers);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

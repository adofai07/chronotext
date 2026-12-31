// Lichtenstein, Wilhelm Hauff (1802–1827): "Lichtenstein. Romantische Sage aus der württembergischen Geschichte", in
// three parts, Stuttgart: Franckh, 1826, the only edition in Hauff's lifetime.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text "Lichtenstein" (textgrid:pkft.0, in
// the edition textgrid:pkfv.0), fetched once from TextGrid's public tgcrud endpoint and pinned by SHA-256
// (scripts/works/de/_textgrid.mjs). Its header names the printing it was keyed from: Wilhelm Hauff, Sämtliche Werke in
// drei Bänden, "Nach den Originaldrucken und Handschriften. Textredaktion und Anmerkungen Sibylle von Steinsdorff",
// München: Winkler, 1970, an edition of the author's text published before 2002, which the German works may take
// (editionCheck): its right as a scholarly edition ran out at the end of 1995, and the US does not protect editing that
// is not original. Its markup is CC BY 3.0 DE, credited (`credit`); the text itself is in the public domain.
//
// Edition: no proofread transcription of the print of 1826 exists (Project Gutenberg's are Weichert's popular edition
// "in neuester Rechtschreibung", which cuts passages and modernises Hauff's forms, and a text from Projekt
// Gutenberg-DE; de.wikisource's is Mendheim's edition of 1891–1909, which follows a later text and cuts passages the
// first print has), and the print is set in Fraktur, which the corpus does not read by OCR. Winkler's edition gives the
// text of the first print, the spelling modernised ("Teil", "jetzt", "sei", "Württemberger") and Hauff's forms kept
// ("eilfmal", "Teutschland", "stund", "Dinte", "Lunden", "zu Ruhe"). The keyed text was measured against the print of
// 1826 (Google's scans of its second and third parts, archive.org bub_gb_exQtAAAAYAAJ and bub_gb_UBQtAAAAYAAJ; no
// open scan of the first part was found): twelve pages read word by word and mark by mark (part 2, pp. 8, 39, 89,
// 149, 209; part 3, pp. 29, 36, 37, 38, 99, 127, 239; about 2,100 words), the spelling folded away. Besides the
// spelling, the edition sets a comma after a dash rather than before it, quotes words the print letter-spaces as speech
// in ›…‹, supplies a quotation mark the print leaves out, sets a colon for a semicolon before a quotation and a question
// mark after a question the print ends with a full stop; the keying departs from the print in two places there (a
// word, "freien" for "freier", and a comma it leaves out), about one in 1,000, under the corpus's bar of two. The text
// was then collated word by word with Mendheim's and with Weichert's (Project Gutenberg #60873), and the places where
// the keyed text makes no word or no sense were put right (ERRATA): words the keying splits where a line of the edition
// broke them ("die ser", "Men schen"), letters it mistakes ("Laufhahn", "Oberhaupt wäre es gut", "Waden" for
// "Waffen"), and a motto it runs into one line. Those in the second and third parts were read on the scans where the
// page was found, which also turned up a word the keying adds ("seine schöne junge Frau", p. 94) and a comma ("kommt
// der Mann, vor das Schloß", p. 104); those in the first part, which no open scan of 1826 has, are only words the
// keying makes into no word or no sense where both later editions have the word, three of them read in Hauff's
// Sämmtliche Werke of 1840 too (archive.org 11720464bsb: "wollt", "reime", "Landammänner"). A dash the keying sets as
// a hyphen glued to the word before it ("ins Leben tritt- verschwindet") is put right as the print of 1826 sets it
// (part 3, p. 248: "tritt, — verschwindet"), in the edition's dash. Where the two later editions agree against the
// keyed text and the print of 1826 sides with the keyed text ("Fildern", "Landeskindern", "Lunden", "garrten", the
// passage of the third part, p. 127, which both cut), the keyed text stands, and so does every reading the scans could
// not settle.
//
// Cleaning: Directmedia's additions go (the "Erstdruck" line, its page numbers, milestones and anchors), and so do
// Hauff's own notes, which the print sets at the end of each part, as every work leaves out footnotes. The keyed text's
// marks are the edition's: its »…« and ›…‹, its spaced dash (–); its straight apostrophe is set curved (’) and its three
// dots as the ellipsis (…).
//
// Left out: the title page, the edition's notes and afterword (not in the keyed text), and Hauff's notes.
//
// Sections: the three parts and their chapters, as the edition heads them ("Erster Teil, Einleitung", "Erster Teil,
// I" … "Dritter Teil, XI"). Each chapter opens with the motto Hauff set over it (lines of Uhland, Schiller, Schwab …,
// with their author's name), kept as printed: the verse lines each on a line of its own, the name on a line of its own
// after them.
//
// Passages: grouped chapter by chapter with guillemetUnits (der-untertan.mjs: groupBlocks, which cuts a sentence longer
// than a card at its clauses, joins a fragment too short for a passage to a neighbour, closes and reopens a »…« a
// passage cuts, a ›…‹ inside one too, and reads every passage back against the text, so that nothing is left out). The
// chapters have no scene breaks.
//
// The reader of Directmedia's Hauff below (hauffBlocks, hauffTypography, MOTTO) is shared with maerchen-almanach.mjs.

import { sections } from "./_dta.mjs";
import { editionCheck, textgridData, textgridDocument } from "./_textgrid.mjs";
import { errataFor, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { guillemetUnits } from "./der-untertan.mjs";
import { GLUE, unglue } from "./die-waffen-nieder.mjs";

const ID = "lichtenstein";

/** The keyed text in the TextGrid Repository, the SHA-256 of its TEI as served, and the edition it belongs to. */
export const TEXTGRID = { uri: "textgrid:pkft.0", sha256: "391343e223b9d6c31fb225a160742b8828f063323a834e52e3ea8c967f2b0473", edition: "textgrid:pkfv.0" };

/** The printing Directmedia keyed Hauff from, as the header names it, and its year. */
export const WINKLER = { title: "Wilhelm Hauff: Sämtliche Werke in drei Bänden. Nach den Originaldrucken und Handschriften. Textredaktion und Anmerkungen Sibylle von Steinsdorff, München: Winkler, 1970.", year: 1970 };

/** The parts, as the edition titles them, and the chapters each holds, as it heads them. */
export const PARTS = [
  { title: "Erster Teil", chapters: ["Einleitung", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV"] },
  { title: "Zweiter Teil", chapters: ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"] },
  { title: "Dritter Teil", chapters: ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"] },
];

// ── Shared: Hauff in Directmedia's keying of the Winkler edition ─────────────────────────────────────────────────

/** Mottos: the small type the keyed text sets a chapter's motto in, between its heading marks. */
export const MOTTO = /<milestone unit="head_start"\/>([\s\S]*?)<milestone unit="head_end"\/>/g;

/** A TEI fragment's text, its tags gone and its blanks collapsed (for a motto's lines). */
const plainText = (xml) => xml.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

/**
 * The mottos of a TEI file, one per text division in order: the lines of the small type between a division's first
 * pair of heading marks (`lines`), and the author's name in the second (`by`), or null for a division with none.
 * Throws when a division has heading marks other than these two pairs.
 */
export function mottos(tei, what) {
  return tei
    .split(/<div type="text"/)
    .slice(1)
    .map((division) => {
      const pairs = [...division.matchAll(MOTTO)].map(([, inner]) => [...inner.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(([, p]) => plainText(p)));
      if (!pairs.length) return null;
      if (pairs.length !== 2 || pairs[1].length !== 1 || !pairs[0].length) throw new Error(`${what}: a motto of ${JSON.stringify(pairs)}`);
      return { lines: pairs[0], by: pairs[1][0] };
    });
}

/**
 * The keyed text's marks as the corpus sets them, each change counted in `counts`: the straight apostrophe as the
 * curved one, three dots as the ellipsis. Its guillemets and its spaced dash are the edition's and stay.
 */
export function hauffTypography(text, counts) {
  const count = (key) => {
    counts[key] = (counts[key] ?? 0) + 1;
  };
  return text.replace(/'/g, () => (count("apostrophes"), "’")).replace(/\.\.\./g, () => (count("dots"), "…"));
}

/**
 * One text division's blocks as scenes for guillemetUnits: its motto (if `motto`) as verse, its lines and the
 * author's name under them each on a line of its own (an erratum may part a line the keying ran together, with "\n"),
 * the name glued to the last line (GLUE, die-waffen-nieder.mjs) so that no passage parts it from the motto, a line
 * break again after grouping (unglue); then its paragraphs (prose) and stanzas (verse), each read through `read`
 * (errata and typography). Throws on any other kind of block, and unless the division opens with its motto's lines as keyed.
 */
export function hauffBlocks(blocks, motto, read, what) {
  let k = 0;
  const lead = [];
  if (motto) {
    for (const line of [...motto.lines, motto.by]) {
      const block = blocks[k++];
      if (block?.kind !== "p" || block.text !== line) throw new Error(`${what}: the motto line "${line}" is "${block?.text}"`);
    }
    const lines = motto.lines.flatMap((line) => read(line).split("\n"));
    lead.push({ kind: "motto", lines: [...lines.slice(0, -1), lines.at(-1) + GLUE + read(motto.by)] });
  }
  const rest = blocks.slice(k);
  for (const block of rest) if (block.kind !== "p" && block.kind !== "lg") throw new Error(`${what}: a ${block.kind} block`);
  return scenesOf(
    [...lead, ...rest],
    (block) => {
      if (block.kind === "motto") return { lines: block.lines };
      if (block.kind === "lg") return { lines: block.lines.map(read) };
      return { text: read(block.text) };
    },
    what,
  );
}

/** A keyed text's runs of blocks, after checking its printing is the Winkler edition and may be the source. */
export function keyedRuns(tei, what) {
  const doc = textgridDocument(tei);
  const check = editionCheck(doc.edition);
  if (!check.passes || doc.edition.year !== WINKLER.year || doc.edition.title !== WINKLER.title) throw new Error(`${what}: the keyed text's printing is ${JSON.stringify(doc.edition)}`);
  return [doc.front, doc.body, doc.back].flat().filter(Boolean).flatMap((div) => sections(div));
}

// ── Lichtenstein ─────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Errata, [as keyed, as the print of 1826 reads (in the edition's spelling), how many times (1 if not given)]: where
 * the keyed text departs from the print (see the header). Page numbers are the print's, for those read on its scans;
 * the others are words the keying makes into no word or no sense, where Mendheim's and Weichert's editions have the
 * word.
 */
export const ERRATA = [
  // Words the keying splits, where a line of the edition broke them.
  ["wer ist die ser in der hellblauen", "wer ist dieser in der hellblauen"],
  ["schon da mals der Schönheit", "schon damals der Schönheit"],
  ["immer wie der aus der Sänfte", "immer wieder aus der Sänfte"],
  ["gehörig nachzu kommen", "gehörig nachzukommen"],
  ["blank zu ma chen", "blank zu machen"],
  ["der auch so gleich begann", "der auch sogleich begann"],
  ["er hatte sei nen Kopf", "er hatte seinen Kopf"],
  ["Menge Men schen aus allen", "Menge Menschen aus allen"],
  ["nach den Fen stern des Lichtenstein", "nach den Fenstern des Lichtenstein"],
  ["wie eine große Nußschale an zusehen", "wie eine große Nußschale anzusehen"],
  ["auch der Spielmann ein stimmte", "auch der Spielmann einstimmte"],
  ["ein frei es Wort", "ein freies Wort"],
  ["bis hin auf gegen Tübingen", "bis hinauf gegen Tübingen"],
  ["wie Er so krank gwe send", "wie Er so krank gwesend"],
  ["Kränkung er stickte ihre Stimme", "Kränkung erstickte ihre Stimme"],
  ["auf den er sten Aufruf", "auf den ersten Aufruf"],
  ["der Entscheidung entge gen", "der Entscheidung entgegen"],
  ["sollen vor wärts und nicht", "sollen vorwärts und nicht"],
  // Erster Teil: words keyed as no word, or as another.
  ["diese Laufhahn", "diese Laufbahn"],
  ["»Oberhaupt wäre es gut", "»Überhaupt wäre es gut"],
  ["Überrasche blieb Georg", "Überrascht blieb Georg"],
  ["wie räume ich das zusammen", "wie reime ich das zusammen"],
  ["nach der Versperglock im März", "nach der Vesperglock im März"],
  ["Räte und Landamtmänner", "Räte und Landammänner"],
  ["was wolle Ihr denn", "was wollt Ihr denn"],
  ["diese Stelle begleitet bei jedem Tanze", "diese Stelle bekleidet bei jedem Tanze"],
  ["Nun, um wieder auch den Riesen zu kommen", "Nun, um wieder auf den Riesen zu kommen"],
  // Zweiter Teil.
  ["eine Viertelstunde hinwarfst an einem Markstein", "eine Viertelstunde hinwärts an einem Markstein"], // p. 48
  // The motto of the fifth chapter, which the keying runs into one line (p. 94).
  [
    "Durch diese hohle Gasse muß er kommen, es führt kein andrer Weg nach Küßnacht – Hier Vollend ich's – die Gelegenheit ist günstig.",
    "Durch diese hohle Gasse muß er kommen,\nEs führt kein andrer Weg nach Küßnacht.\nHier vollend ich's – die Gelegenheit ist günstig.",
  ],
  ["seine schöne junge Frau nur für sich", "seine schöne Frau nur für sich"], // p. 94
  ["kommt der Mann, vor das Schloß", "kommt der Mann vor das Schloß"], // p. 104
  ["sein Roß mit hinauffahren in die Stube", "sein Roß mit hinaufführen in die Stube"], // p. 152
  ["wie aus einem Traum erwach, sich ansahen", "wie aus einem Traum erwacht, sich ansahen"], // p. 168
  ["Georg schöpfte wieder freien Atem", "Georg schöpfte wieder freier Atem"], // p. 209
  // Dritter Teil.
  ["Landsknechte und glaubte fest man werde", "Landsknechte und glaubte fest, man werde"], // p. 37
  ["rief er mir lauter Stimme", "rief er mit lauter Stimme"],
  ["der Herzog selbst ist enflohen", "der Herzog selbst ist entflohen"],
  ["Do sieztt se jo", "Do sietzt se jo"],
  ["am langen Zopfhand", "am langen Zopfband"],
  ["unter die Waden riefen", "unter die Waffen riefen"],
  ["nicht Rechenschafe zu fordern", "nicht Rechenschaft zu fordern"],
  ["als fünzig Reiter", "als fünfzig Reiter"],
  ["ins Leben tritt- verschwindet", "ins Leben tritt, – verschwindet"], // p. 248
];

/** How often hauffTypography sets each mark in the novel. */
const EXPECTED = { apostrophes: 206, dots: 4 };

/** The chapters as sections [{ label, scenes }] for guillemetUnits. */
export function chapters(tei) {
  const runs = keyedRuns(tei, ID);
  const heads = PARTS.flatMap((part) => part.chapters.map((chapter) => ({ part: part.title, chapter })));
  if (JSON.stringify(runs.map((run) => run.path)) !== JSON.stringify(heads.map(({ chapter }) => [chapter]))) {
    throw new Error(`${ID}: the chapters are ${JSON.stringify(runs.map((run) => run.path))}`);
  }
  const all = mottos(tei, ID);
  if (all.length !== runs.length || all.some((motto) => !motto)) throw new Error(`${ID}: ${all.filter(Boolean).length} mottos for ${runs.length} chapters`);
  const made = errataFor(ERRATA, ID);
  const counts = {};
  const read = (text) => hauffTypography(made.apply(text), counts);
  const out = runs.map((run, i) => ({ label: `${heads[i].part}, ${heads[i].chapter}`, scenes: hauffBlocks(run.blocks, all[i], read, `${ID}: ${heads[i].part}, ${heads[i].chapter}`) }));
  made.check();
  if (JSON.stringify(counts) !== JSON.stringify(EXPECTED)) throw new Error(`${ID}: the marks set were ${JSON.stringify(counts)}, not ${JSON.stringify(EXPECTED)}`);
  return out;
}

/** The novel's units: each chapter grouped by guillemetUnits (der-untertan.mjs). */
export const workUnits = (tei, helpers) => unglue(guillemetUnits(chapters(tei), helpers, { what: ID }));

/**
 * The share of the passages that may open in lower case: Hauff's long periods, cut at their clauses after a ; or : (or
 * a comma where neither serves), open the next passage on the clause: 10 of the 2,727 as cut (0.37%).
 */
export const START_LIMIT = 0.004;

export default {
  id: ID,
  title: "Lichtenstein",
  englishTitle: "Lichtenstein",
  language: "de",
  author: "Wilhelm Hauff",
  category: "novels",
  yearLabel: "1826",
  description:
    "Im Frühjahr 1519 verlässt der junge Georg von Sturmfeder das Heer des Schwäbischen Bundes, das den Herzog Ulrich aus Württemberg vertrieben hat, und schlägt sich aus Liebe zu Marie, der Tochter des Ritters von Lichtenstein, auf die Seite des geächteten Herzogs, der sich in einer Höhle der Alb verbirgt, um sein Land zurückzugewinnen.",
  credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:pkft.0" },
  books: [
    {
      title: "Lichtenstein",
      load: () => textgridData(TEXTGRID.uri, { sha256: TEXTGRID.sha256 }),
      units: (tei, helpers) => {
        const units = workUnits(tei, helpers);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

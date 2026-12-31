// Nußknacker und Mausekönig, E. T. A. Hoffmann (1776–1822): the Kindermärchen, first printed in Kinder-Mährchen von C.
// W. Contessa, F. Baron de la Motte Fouqué und E. T. A. Hoffmann, Berlin: Realschulbuchhandlung, 1816, and taken by
// Hoffmann into the first volume of Die Serapions-Brüder (Berlin: Reimer, 1819), which gives his final text; the tale
// only, without the Serapion brothers' talk around it.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text "Nußknacker und Mausekönig"
// (textgrid:q5rm.0), fetched once from TextGrid's public tgcrud endpoint and pinned by SHA-256 (_textgrid.mjs). Its
// header names the printing it was keyed from: E. T. A. Hoffmann, Poetische Werke in sechs Bänden, Band 3, Berlin:
// Aufbau, 1963, the Serapions-Brüder text in modernised spelling, an edition of the author's text published before
// 2002, which the German works may take (editionCheck); its markup is CC BY 3.0 DE, credited (`credit`), the text
// itself in the public domain. Edition: no proofread transcription of an old printing of the tale exists
// (de.wikisource, the DTA and Gutenberg have none), and its old printings are in Fraktur, which the German works do not
// read by OCR.
//
// Measured against the scan: the keyed text was collated word by word with two OCR readings of the Bayerische
// Staatsbibliothek's copy of the 1819 volume (the Internet Archive's, archive.org 10924906bsb, and the MDZ's own,
// bsb10924906), the 1963 edition's modern spelling folded away, and every place where both readings agreed with each
// other and not with it was read on the page images. The keyed text departs from the 1819 print in about 20 words in
// 20,500, about 1 in 1,000, within the corpus's bar of 2. Kept, as the 1963 edition prints its text: case endings and
// tenses set as grammar has them where the print has a slip ("mit gedehntem Ton", "mit krummem Schnabel", "auf einen
// Fuß", "erinnerte", "wickelte", "zur Nachtzeit"), and the godfather named "Christian Elias" throughout, where the
// print once calls him "Johann Elias". Put right (ERRATA), each read on the scan: the words the keyed text has
// otherwise than the print, Hoffmann's final text ("konnten … nicht geraten" for "fanden … nichts geraten, als"; "das"
// for "es", "Mauseloch" for "Mauerloch", an added "noch"), and its slips: "Mäusekörper" for the Mouse King's one
// "Mausekörper", "Entzaubrung" for "Entzauberung", which it spells so elsewhere, and two words the 1963 printing broke
// at a line's end, which it parts with a blank ("zu den ken", "mit den an dern"). The 1963 printing itself is not open
// to scripts, so the keyed text's marks could not be read against it.
//
// Cleaning: Directmedia's additions go (_textgrid.mjs: the "Erstdruck" line, page numbers, anchors). The edition's
// spelling and punctuation stay ("Medizinalrat", "einemmal", "Pate Droßelmeier"), and so do its marks as keyed, »…« for
// a speech and ›…‹ for one inside it (keyedTypography below): the apostrophe, keyed straight, is the curved one
// (`apostrophes`); the dash, which Directmedia keys as an en dash in every text it keys, the long dash of Hoffmann's
// prints (`dashes`); and a hyphen that shortens a compound before "und", keyed against it ("Auf-und Zuschnappen"), gets
// its space (`hyphens`).
//
// Left out: the title over the tale, and the sentence after it that the keyed text sets as its last paragraph, "Das war
// das Märchen vom Nußknacker und Mausekönig.", which in the Serapions-Brüder is the frame's, the narrator's before the
// brothers' talk goes on.
//
// Sections: the tale's fourteen chapters, labelled with their headings as printed ("Der Weihnachtsabend" … "Das Märchen
// von der harten Nuß", "Fortsetzung des Märchens von der harten Nuß", "Beschluß des Märchens von der harten Nuß" …
// "Beschluß"). The tale has no scene breaks of its own.
//
// Passages: each chapter grouped with keyedUnits below (groupBlocks, which cuts a sentence longer than a card at its
// clauses, joins a fragment too short for a passage to a neighbour, closes and reopens a quotation a passage cuts, a
// ›…‹ inside one too, and reads every passage back against the text, so that nothing is left out).
//
// The reader of these keyed texts below (keyedRuns, keyedTypography, keyedScenes, keyedUnits) is shared with
// das-fraeulein-von-scuderi and lebens-ansichten-des-katers-murr.

import { quotesUnpaired } from "../../lib/corpus-rules.mjs";
import { groupBlocks, proseBlock, verseBlock } from "../../lib/sources/prose-verse.mjs";
import { sections } from "./_dta.mjs";
import { editionCheck, textgridData, textgridDocument } from "./_textgrid.mjs";
import { errataFor } from "./die-elixiere-des-teufels.mjs";

// ── Shared: Hoffmann's works keyed from the Aufbau edition of 1963 ─────────────────────────────────────────────────
// Das Fräulein von Scuderi and the Lebens-Ansichten des Katers Murr read theirs with these too.

/** The printing the keyed texts name: Poetische Werke in sechs Bänden, Berlin: Aufbau, 1963. */
export const AUFBAU = /^E\.T\.A\. Hoffmann: Poetische Werke in sechs Bänden, Band \d, Berlin: Aufbau, 1963\.$/;

/**
 * A keyed text's runs of blocks under their headings (sections in _dta.mjs), from its front, body and back, after
 * Directmedia's additions are gone (textgridDocument), each with `part` ("front", "body" or "back"). Throws unless the
 * header names the Aufbau printing of 1963 and editionCheck passes it.
 */
export function keyedRuns(tei, what) {
  const doc = textgridDocument(tei);
  if (!AUFBAU.test(doc.edition.title) || doc.edition.year !== 1963 || !editionCheck(doc.edition).passes) {
    throw new Error(`${what}: the keyed text's printing is ${JSON.stringify(doc.edition)}`);
  }
  return ["front", "body", "back"].flatMap((part) => sections(doc[part]).map((run) => ({ ...run, part })));
}

/**
 * The keyed text's typography set as the German works set it, each change counted in `counts`: the apostrophe, keyed
 * straight, is the curved one (`apostrophes`); the dash, which Directmedia keys as an en dash for every dash of every
 * text it keys, is the long dash of Hoffmann's prints (read on their scans: "ein weinerliches Ach! aus. — «Nun nun",
 * Fantasiestücke 1819, p. 93), as the German works set it (`dashes`), but between two figures; a hyphen keyed against
 * "und" or "oder" where it shortens a compound ("Auf-und Zuschnappen", "Vor-oder Mittelgrund") gets its space
 * (`hyphens`).
 */
export function keyedTypography(text, counts) {
  const count = (key) => {
    counts[key] = (counts[key] ?? 0) + 1;
  };
  return text
    .replace(/'/g, () => (count("apostrophes"), "’"))
    .replace(/–/g, (dash, at, all) => (/\d/.test(all[at - 1] ?? "") && /\d/.test(all[at + 1] ?? "") ? dash : (count("dashes"), "—")))
    .replace(/(?<=\p{L})-(?=(?:und|oder) )/gu, () => (count("hyphens"), "- "));
}

/**
 * Blocks of a keyed text as scenes for groupBlocks (scripts/lib/sources/prose-verse.mjs): a paragraph a block of
 * running prose after the one before it, on a line of its own after verse; a stanza a block of verse lines, on a line
 * of its own after prose and after a blank line after another stanza. `read` gives a paragraph's or a line's reading;
 * a paragraph `breaks` names by its opening words (where a scene ends) opens a scene of its own. Throws on a block of
 * another kind and unless each of `breaks` is found once.
 */
export function keyedScenes(blocks, read, { what, breaks = [] }) {
  const found = breaks.map(() => 0);
  const scenes = [[]];
  let previous = null;
  for (const block of blocks) {
    if (block.kind === "p") {
      const k = breaks.findIndex((opening) => block.text.startsWith(opening));
      if (k >= 0) {
        found[k] += 1;
        if (scenes.at(-1).length) scenes.push([]);
        previous = null;
      }
      const text = read(block.text).replace(/\s+/g, " ").trim();
      if (!text) throw new Error(`${what}: an empty paragraph`);
      scenes.at(-1).push(proseBlock(text, previous === "verse" ? "\n" : " "));
      previous = "prose";
    } else if (block.kind === "lg") {
      const lines = block.lines.map((line) => read(line).replace(/\s+/g, " ").trim()).filter(Boolean);
      if (!lines.length) throw new Error(`${what}: an empty stanza`);
      scenes.at(-1).push(verseBlock(lines, previous === "verse" ? "\n\n" : "\n"));
      previous = "verse";
    } else throw new Error(`${what}: a ${block.kind} block: ${JSON.stringify(block).slice(0, 80)}`);
  }
  found.forEach((n, i) => {
    if (n !== 1) throw new Error(`${what}: the scene break before "${breaks[i]}" found ${n} times, not once`);
  });
  return scenes.filter((scene) => scene.length);
}

/**
 * The marks a quotation inside a »…« quotation (›…‹) is set in while a scene is grouped: „…“, which no keyed text of
 * these has, an inner style groupBlocks closes and reopens where a passage cuts one, and whose closing mark German's
 * sentence rule takes as a sentence's end ("…gestorben!‹ – Schnell öffnete ich…"), as it takes ‹.
 */
const INNER = { "›": "„", "‹": "“" };
const INNER_BACK = { "„": "›", "“": "‹" };

/**
 * Sections [{ label, scenes }] (keyedScenes) of a text that quotes in »…«, with ›…‹ inside, as units { section, text,
 * joinBefore?, opens?, closes?, breakBefore? }: each scene grouped apart with groupBlocks, which cuts a sentence longer
 * than a card at its clauses (after a comma where no ; or : will do), joins a fragment too short for a passage to a
 * neighbour, closes and reopens a quotation a passage cuts (a ›…‹ inside one too, set in INNER's marks while grouped),
 * reads every passage back against the text and throws if anything would be left out; the first unit of each scene
 * after the first opens after a hard break (`breakBefore`), which no merge crosses. Every passage keeps its
 * guillemets paired, the single ones too. der-untertan.mjs's guillemetUnits does the same with marks German's sentence
 * rule does not take as closing one, which would run a sentence on past a closing ‹.
 */
export function keyedUnits(sections, helpers, { what }) {
  return sections.flatMap(({ label, scenes }) =>
    scenes.flatMap((scene, k) => {
      const where = `${what}: ${label}`;
      const blocks = scene.map((block) => {
        if (/[„“”]/.test(block.text)) throw new Error(`${where}: a text with „ “ or ”: "${block.text.slice(0, 60)}"`);
        return { ...block, text: block.text.replace(/[›‹]/g, (mark) => INNER[mark]) };
      });
      const back = (text) => text.replace(/[„“]/g, (mark) => INNER_BACK[mark]);
      const units = groupBlocks(blocks, helpers, { what: where, quoteStyle: "reversed", inner: ["low"], commas: true, fragments: "before" });
      return units.map((unit, i) => {
        const text = back(unit.text);
        if (quotesUnpaired(text, "de") || (text.match(/›/g) ?? []).length !== (text.match(/‹/g) ?? []).length) {
          throw new Error(`${where}: a passage with its quotation marks unpaired: "${text.slice(0, 80)}"`);
        }
        return {
          section: label,
          ...unit,
          text,
          ...(unit.opens ? { opens: back(unit.opens) } : {}),
          ...(unit.closes ? { closes: back(unit.closes) } : {}),
          ...(k > 0 && i === 0 ? { breakBefore: true } : {}),
        };
      });
    }),
  );
}

// ── Nußknacker und Mausekönig ────────────────────────────────────────────────────────────────────────────────────

const ID = "nussknacker-und-mausekoenig";

/** The keyed text in the TextGrid Repository, and the SHA-256 of its TEI as served. */
export const TEXTGRID = { uri: "textgrid:q5rm.0", sha256: "6571a7a7d4c4955c8df072b33f6813c01f0eecd4682aad7fbf44c9a41fedf433" };

/** The title over the tale, which the keyed text sets as the first chapter's first heading. */
export const TITLE = "Nußknacker und Mausekönig";

/** The fourteen chapters, as the keyed text heads them. */
export const LABELS = [
  "Der Weihnachtsabend",
  "Die Gaben",
  "Der Schützling",
  "Wunderdinge",
  "Die Schlacht",
  "Die Krankheit",
  "Das Märchen von der harten Nuß",
  "Fortsetzung des Märchens von der harten Nuß",
  "Beschluß des Märchens von der harten Nuß",
  "Onkel und Neffe",
  "Der Sieg",
  "Das Puppenreich",
  "Die Hauptstadt",
  "Beschluß",
];

/** The frame's sentence after the tale, which the keyed text sets as its last paragraph (see the header). */
export const FRAME = "Das war das Märchen vom Nußknacker und Mausekönig.";

/** Errata, [as keyed, as the 1819 print has it], each read on the page images (bsb10924906; the print's pages). */
export const ERRATA = [
  // Words the keyed text parts with a blank, where the 1963 printing broke them at a line's end.
  ["gar nicht mehr zu den ken.", "gar nicht mehr zu denken."], // p. 470
  ["mit den an dern herumspazieren", "mit den andern herumspazieren"], // p. 476
  // Words the keyed text has otherwise than the print.
  ["hab' ich ja doch noch manches zu besorgen", "hab' ich ja doch manches zu besorgen"], // p. 488
  ["Bald arbeitete sich auch der Mäusekörper", "Bald arbeitete sich auch der Mausekörper"], // p. 495
  ["Seit der Zeit konnten die Wärterinnen nicht geraten, ihr Nüsse zu bringen.", "Seit der Zeit fanden die Wärterinnen nichts geraten, als ihr Nüsse zu bringen."], // p. 531
  ["vertrauend, die Entzaubrung der Prinzessin", "vertrauend, die Entzauberung der Prinzessin"], // p. 543
  ["so wird er selbst wissen, wie wehe das tut", "so wird er selbst wissen, wie wehe es tut"], // p. 549
  ["sprang dann schnell wieder fort durch das Mauseloch.", "sprang dann schnell wieder fort durch das Mauerloch."], // p. 555
];

/** The keyed text's typography set as the German works set it (keyedTypography), as often as the text has each. */
const EXPECTED = { apostrophes: 55, dashes: 324, hyphens: 2 };

/** The tale's chapters as sections [{ label, scenes }] (keyedScenes), its errata and typography made. */
export function chapters(tei) {
  const runs = keyedRuns(tei, ID);
  const made = errataFor(ERRATA, ID);
  const counts = {};
  const read = (text) => keyedTypography(made.apply(text), counts);
  const paths = runs.map((run) => run.path.join(" / "));
  if (JSON.stringify(paths) !== JSON.stringify([`${TITLE} ${LABELS[0]}`, ...LABELS.slice(1)]) || runs.some((run) => run.part !== "body")) {
    throw new Error(`${ID}: the keyed text reads ${JSON.stringify(paths)}`);
  }
  const last = runs.at(-1).blocks;
  if (last.at(-1)?.text !== FRAME) throw new Error(`${ID}: the tale does not end with the frame's sentence`);
  const out = runs.map((run, i) => ({ label: LABELS[i], scenes: keyedScenes(i === runs.length - 1 ? run.blocks.slice(0, -1) : run.blocks, read, { what: `${ID}: ${LABELS[i]}` }) }));
  made.check();
  for (const key of new Set([...Object.keys(counts), ...Object.keys(EXPECTED)])) {
    if ((counts[key] ?? 0) !== (EXPECTED[key] ?? 0)) throw new Error(`${ID}: typography "${key}" set ${counts[key] ?? 0} times, not ${EXPECTED[key] ?? 0}`);
  }
  return out;
}

export default {
  id: ID,
  title: "Nußknacker und Mausekönig",
  englishTitle: "The Nutcracker and the Mouse King",
  language: "de",
  author: "E. T. A. Hoffmann",
  category: "fairy-tales-kids",
  yearLabel: "1816",
  description:
    "Am Weihnachtsabend schließt die kleine Marie Stahlbaum den hässlichen Nussknacker ins Herz, sieht ihn um Mitternacht mit den Spielsachen gegen das Heer des siebenköpfigen Mausekönigs kämpfen, hört von Pate Droßelmeier das Märchen von der harten Nuß und folgt ihm, als er siegt, in das Puppenreich.",
  credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:q5rm.0" },
  books: [
    {
      title: "Nußknacker und Mausekönig",
      load: () => textgridData(TEXTGRID.uri, { sha256: TEXTGRID.sha256 }),
      units: (tei, helpers) => {
        const units = keyedUnits(chapters(tei), helpers, { what: ID });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

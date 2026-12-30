// Heinrich von Ofterdingen, Novalis (Friedrich von Hardenberg, 1772–1801): the novel he left unfinished, in its
// first edition, published after his death by Ludwig Tieck and Friedrich Schlegel (Berlin: Buchhandlung der
// Realschule, 1802).
//
// Source: the Deutsches Textarchiv's transcription novalis_ofterdingen_1802, read by OCR and then checked by native
// speakers against the page images by the DTA's guidelines, read with scripts/works/de/_dta.mjs from its core
// corpus's Belletristik ZIP of 10 February 2026, which that helper pins by SHA-256; the TEI file's own digest is pinned
// here too (TEI_SHA256). The printing is the SBB-PK's copy (19 ZZ 7137-1/2), in Fraktur. Licence: the DTA's XML is
// CC BY-SA 4.0 and the text itself is in the public domain (Novalis died in 1801), so the DTA is credited (`credit`).
// TextGrid's text is a later critical edition and is not used.
//
// Edition: the first edition, the one that made the novel known.
//
// Cleaning: _dta.mjs's spelling rule (ſ becomes s, a word broken at a line's end is joined, in verse too), a "ck" the
// print breaks at a line's end as "k-k" spelt as it spells it within a line ("Bek-" / "ken": "Becken"; ckAtBreaks in
// _line-breaks.mjs); the print's spelling and punctuation stay ("seyn", "Kayser", "Mährchen", "verlohren").
// Straight apostrophes become ’.
//
// Corrections, each read on the DTA's page image: the letters the DTA leaves out where its copy is damaged ("eine
// un[n]ennbare Ängstlichkeit", p. 82; "Ruhebedürftige[n]", p. 121; "[s]chien", p. 232; "der l[an]ge Traum", p. 338),
// and a line break it keys as text there (TEI_FIXES); and the print's misprints that make no word (ERRATA): a syllable
// set twice across a line's end ("Angele-legenheiten", "gewe-wesen"), a letter set the wrong way up ("meyuten", and
// "nnd" for "und" twice, pp. 102 and 271), one too many ("mannnichfachen"), Ginnistan's name misspelt once
// ("Gimnistan"), and a hyphen at a line's end where "hät" and "mich" part ("Ich hät-mich"). The DTA's own corrections
// of the print are taken ("Entführung", "bekannt", "Erscheinung").
//
// Left out: the title pages and the running heads, and, after the printed rule that follows the last words Novalis
// wrote of the second part ("…die Kosten seiner bequemen und genußreichen Lebensart hinreichend bestreiten zu
// können."), Tieck's report on the plan of the rest ("Weiter ist der Verfasser nicht in Ausarbeitung dieses zweiten
// Theils gekommen …", signed "L. T."), which is his, not Novalis's: with it go the poems of Novalis's it quotes in its
// account ("Wenn nicht mehr Zahlen und Figuren", "Lobt doch unsre stillen Feste" and the opening of "Die Vermählung
// der Jahreszeiten"). The novel has no footnotes.
//
// Sections: the Zueignung, the poem to the beloved before the first part ("Zueignung"); the first part's nine chapters,
// as the print heads them ("Erster Theil, Erstes Kapitel", "Erster Theil, Zweytes Kapitel" …); and the second part,
// its opening poem ("Zweiter Theil, Astralis") and the chapter that breaks off ("Zweiter Theil, Das Kloster, oder der
// Vorhof"). The printed rule between the Zueignung's sonnet and its stanzas is a scene break: no passage runs across
// it, and the passage after it opens after a hard break (`breakBefore`), which no merge crosses (reviewable in
// scripts/lib/review.mjs).
//
// Passages: groupBlocks (scripts/lib/sources/prose-verse.mjs) per scene, with the reader shared from
// der-geisterseher.mjs: the songs and poems keep their lines, a stanza after another a blank line, and a passage of
// verse ends only where a line does; prose is grouped as groupProse groups it, a sentence longer than a card cut at its
// clauses (one passage ends on a comma), a fragment too short for a passage joined to a neighbour, and every passage is
// read back against the text, so that nothing is left out, repeated or changed. Ten passages drawn at random were read
// against the page images and found as printed.

import { pinned } from "../../lib/sources/pin.mjs";
import { dtaTei, sections } from "./_dta.mjs";
import { curlyApostrophes, errataFor, fixTei, readTei, scenesOf, sectionUnits } from "./der-geisterseher.mjs";

const ID = "heinrich-von-ofterdingen";
export const DTA_DIR = "novalis_ofterdingen_1802";
export const TEI_SHA256 = "ff9e6cebcd37109da3892a75f76dd4fdc02fe687050fc90cd32dbca911703d79";

/**
 * Made in the TEI file before it is read, [as the file has it, as read, how many times]: the letters the DTA leaves out
 * where its copy is damaged, each read on the page image (pp. 82, 121, 232, 338), and a line break it keys as text.
 */
export const TEI_FIXES = [
  ["eine u<gap unit=\"chars\" quantity=\"2\"/>ennbare", "eine unnennbare"],
  ["Ruhebedürftige<gap unit=\"chars\" quantity=\"1\"/>,", "Ruhebedürftigen,"],
  ["<gap unit=\"chars\" quantity=\"1\"/>chien ihm etwas", "ſchien ihm etwas"],
  ["der l<gap unit=\"chars\" quantity=\"2\"/>ge Traum der Schmer¬lb/&gt;", "der lange Traum der Schmer¬<lb/>"],
];
/**
 * Errata, each read on the page image, [as read, as set here, how many times]: the print's misprints that make no
 * word, a syllable set twice across a line's end, a letter set the wrong way up or one too many, a name misspelt once,
 * and a hyphen at a line's end where two words part.
 */
export const ERRATA = [
  ["Angelelegenheiten", "Angelegenheiten"],
  ["gewewesen", "gewesen"],
  ["mannnichfachen", "mannichfachen"],
  ["meyuten", "meynten"],
  ["Kind nnd reichte", "Kind und reichte"],
  ["Eis- nnd Schnee", "Eis- und Schnee"],
  ["Gimnistan", "Ginnistan"],
  ["Ich hätmich", "Ich hät mich"],
];

/** The headings as the sections cite them (see the header); null for the part Novalis did not write. */
export function sectionLabel(path) {
  const [title, part, chapter, piece] = path;
  if (title !== "Heinrich von Ofterdingen.") throw new Error(`${ID}: a division "${path.join(" / ")}"`);
  if (part === "Erster Theil. Die Erwartung.") {
    if (piece !== undefined) throw new Error(`${ID}: a division "${path.join(" / ")}"`);
    if (chapter === "Zueignung.") return "Zueignung";
    if (/^\S+ Kapitel\.$/.test(chapter ?? "")) return `Erster Theil, ${chapter.replace(/\.$/, "")}`;
    if (chapter === undefined) return undefined;
  }
  if (part === "Zweiter Theil. Die Erfüllung.") {
    if (chapter === "Das Kloster, oder der Vorhof.") {
      if (piece === "Astralis.") return "Zweiter Theil, Astralis";
      if (piece === undefined) return "Zweiter Theil, Das Kloster, oder der Vorhof";
    }
    if (chapter === undefined) return undefined;
    // Tieck's report on the rest of the second part, after the last words Novalis wrote.
    if (chapter === "Die Vermählung der Jahreszeiten.") return null;
  }
  if (part === undefined) return undefined;
  throw new Error(`${ID}: a division "${path.join(" / ")}"`);
}

/** The opening words of Tieck's report, which follows Novalis's text after a printed rule. */
const REPORT = /^Weiter ist der Verfasser nicht in Ausarbeitung dieses zweiten Theils gekommen\./;

/** The novel as sections [{ label, scenes }] in reading order (see the header). */
export function readNovel(xml, { errata = ERRATA } = {}) {
  const doc = readTei(fixTei(xml, TEI_FIXES, ID));
  const fixes = errataFor(errata, ID);
  const out = [];
  let report = false;
  for (const run of sections(doc.body)) {
    const label = sectionLabel(run.path);
    // Runs between the headings (the rule under the title) hold nothing; the report and what follows it are left out.
    if (label === undefined || label === null) {
      if (label === undefined && run.blocks.some((block) => block.kind !== "break")) throw new Error(`${ID}: text under "${run.path.join(" / ")}"`);
      if (label === null) report = true;
      continue;
    }
    const blocks = [];
    for (const block of run.blocks) {
      if (block.kind === "p" && REPORT.test(block.text)) report = true;
      if (!report) blocks.push(block);
    }
    const read = (block) => {
      if (block.kind === "lg") return { lines: block.lines.map((line) => curlyApostrophes(fixes.apply(line))) };
      if (block.kind !== "p") throw new Error(`${ID}: a ${block.kind} block in ${label}`);
      return { text: curlyApostrophes(fixes.apply(block.text)) };
    };
    if (out.at(-1)?.label === label) throw new Error(`${ID}: ${label} twice`);
    out.push({ label, scenes: scenesOf(blocks, read, `${ID}: ${label}`) });
  }
  if (!report) throw new Error(`${ID}: Tieck's report was not found`);
  fixes.check();
  return out;
}

export default {
  id: ID,
  title: "Heinrich von Ofterdingen",
  englishTitle: "Henry von Ofterdingen",
  language: "de",
  author: "Novalis",
  category: "novels",
  yearLabel: "1802",
  description: "Von Heinrichs Traum von der blauen Blume über die Reise mit der Mutter nach Augsburg, die Lieder des Bergmanns und Klingsohrs Märchen bis zum Pilger Heinrich beim Arzt Sylvester, wo der zweite Teil abbricht, der Roman ohne Tiecks Bericht über das Fehlende.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DTA_DIR}` },
  books: [
    {
      title: "Heinrich von Ofterdingen",
      load: async () => pinned(await dtaTei("kernBelletristik", DTA_DIR), TEI_SHA256, `${ID}: ${DTA_DIR}`),
      units: (xml, helpers) => {
        const units = readNovel(xml).flatMap(({ label, scenes }) => sectionUnits(scenes, helpers, { section: label, what: ID }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

// Der Nachsommer, Adalbert Stifter (1805–1868): "Der Nachsommer. Eine Erzählung", Pesth: Gustav Heckenast, 1857, in
// three volumes, the novel's first edition and the only one in Stifter's lifetime; its three books are the three
// volumes, "Erster Band", "Zweiter Band" and "Dritter Band", as their title pages name them.
//
// Source: the Deutsches Textarchiv's TEI files stifter_nachsommer01_1857, stifter_nachsommer02_1857 and
// stifter_nachsommer03_1857 (copy: SBB-PK, 305032-1 to -3), read from its core-corpus Belletristik ZIP of 10 February
// 2026, which scripts/works/de/_dta.mjs pins by SHA-256, each file pinned besides (VOLUMES). The DTA read them by OCR
// and had native speakers correct them against the print under its transcription rules; its XML is CC BY-SA 4.0,
// credited (`credit`). Edition: Stifter's text as he saw it through the press; Gutenberg's #8126 comes from Projekt
// Gutenberg-DE with no edition named, and is not used.
//
// Cleaning, by the DTA reader of bunte-steine.mjs: _dta.mjs's spelling rule (ſ becomes s, a word broken at a line's end
// joined); the print's spelling and punctuation stay, Stifter's own among them ("Siz", "jezt", "Blik", "Mittheilung",
// "both", the series without commas: "Mein Vater meine Mutter meine Schwester sind gestorben"); the DTA's corrections
// of misprints are taken ("dieser", "ganz", "obwohl", "Glieder"). Typography (typography in bunte-steine.mjs): the
// space the print sets before a semicolon or a question mark goes (four times); a comma the transcription keys as a low
// single quotation mark (‚) is a comma (three times); the closing marks it keys as straight ones on two pages of the
// first volume are the print's “ (five); a dash set against the word after it gets its space ("Alizgründen — dann").
// Fixes in the TEI (VOLUMES' `fixes`), each read on the DTA's page images: two paragraphs the transcription ends where
// the print goes on (the third volume, pp. 215–216 and p. 421: a page that opens on a line not indented, a line that
// runs on from "aufgetreten ist,"). Errata (VOLUMES' `errata`), each read on the page images: a damaged comma the
// transcription keys as „ (p. 42); the quotation marks the print leaves out or sets the wrong way round where a speech
// stops for "sagte der Mann" or the like and goes on (first volume, pp. 66–67, 68, 73, 188–189 and 193; third volume,
// p. 17), without which grouping would read the narrative as speech or the speech as narrative; and the doubled mark it
// sets damaged on p. 344 of the third volume, which the transcription keys as „‚. Kept as printed: in the third volume
// Risach tells the story of his youth ("Der Rückblick") as a speech that reopens its „ at each paragraph, the speeches
// inside it in doubled marks („„…““); where a paragraph opens or ends with such a speech, the print leaves out the
// narration's own mark beside the doubled one ("„„Mein theurer, theurer Gustav,““ antwortete sie.“"). A passage that
// ends inside the narration closes it, and one that starts inside it reopens it, as at any cut (groupProse), so that
// every passage keeps its marks paired: where the print leaves the narration's mark out beside a doubled one, a passage
// that starts or ends there opens or closes with three marks („„„, “““), the one added recorded as the passage's
// `opens` or `closes` (a merge drops it again where its neighbour mirrors it, and none joins a passage that reopens
// what the one before it did not close). In ten passages two such paragraphs meet inside the passage (a short one
// joined to its neighbour, or a passage that runs on into the next), and grouping sets the narration's mark between
// them the same way: the only marks a passage adds that are not at its ends.
//
// Line breaks (scripts/works/de/_line-breaks.mjs): a word broken at a line's end before "noch" or "wie" that is one
// word is read as one ("den-" / "noch": "dennoch"; wordsAtBreaks).
//
// Left out: the title pages, the line that ends each volume ("Ende des ersten Bandes.", "Ende.") and the printer's line
// after it.
//
// Sections: the chapters, as the print heads them, each volume's numbered from 1 ("1. Die Häuslichkeit", "4. Der
// Rückblick"). The print sets a rule after each chapter and none inside one.
//
// Passages: each chapter grouped by storyUnits (bunte-steine.mjs), which groups with sectionUnits
// (die-elixiere-des-teufels.mjs: groupBlocks, which cuts a sentence longer than a card at its clauses, joins a fragment
// too short for a passage to a neighbour, and reads every passage back against the text, so that nothing is left out).

import { dtaTei, sections } from "./_dta.mjs";
import { BREAK, headingLabel, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { dtaText, storyUnits } from "./bunte-steine.mjs";

const ID = "der-nachsommer";

/**
 * The three volumes: their books' titles, their TEI files and digests (pinned besides the ZIP's), the fixes made in
 * the TEI, the errata made in the text as read, the typographic changes expected (typography in bunte-steine.mjs), and
 * their chapters' headings.
 */
export const VOLUMES = [
  {
    title: "Erster Band",
    dirName: "stifter_nachsommer01_1857",
    sha256: "7dada7a2aa4f296c21318becb4e42273130c7a8cb153c09e146d246212e79e6d",
    fixes: [],
    errata: [
      // A comma the print sets damaged, which the transcription keys as „ (p. 42).
      ["Abwesenheiten„ da ich", "Abwesenheiten, da ich"],
      // Quotation marks the print leaves out or sets the wrong way round (pp. 66–67, 68, 73, 188–189, 193).
      ["daß es kommt, entgegnete ich", "daß es kommt,“ entgegnete ich"],
      ["antwortete der Mann,“ und ich muß", "antwortete der Mann, „und ich muß"],
      ["ruhen wollt, „sagte der „Mann, ich werde", "ruhen wollt,“ sagte der Mann, „ich werde"],
      ["antwortete ich. Ich habe die Ebene", "antwortete ich. „Ich habe die Ebene"],
      ["das ganze Land ist reizend, erwiederte er", "das ganze Land ist reizend,“ erwiederte er"],
    ],
    expected: { spaces: 3, commas: 1, straight: 5, dashes: 1 },
    end: "Ende des ersten Bandes.",
    chapters: ["1. Die Häuslichkeit", "2. Der Wanderer", "3. Die Einkehr", "4. Die Beherbergung", "5. Der Abschied", "6. Der Besuch", "7. Die Begegnung"],
  },
  {
    title: "Zweiter Band",
    dirName: "stifter_nachsommer02_1857",
    sha256: "257cfe233e0e258d2ba4d20c78449a391a038047d9bf3472e967157d60a1407d",
    fixes: [],
    errata: [],
    expected: { commas: 1 },
    end: "Ende des zweiten Bandes.",
    chapters: ["1. Die Erweiterung", "2. Die Annäherung", "3. Der Einblick", "4. Das Fest", "5. Der Bund"],
  },
  {
    title: "Dritter Band",
    dirName: "stifter_nachsommer03_1857",
    sha256: "10e5b7330b4cc3acb3380ab9297b2df01f9b507fdb6ebbd1cab8126e26a5dd0c",
    fixes: [
      // Paragraphs the transcription ends where the print goes on: a page that opens on a line not indented (p. 216),
      // and a line that runs on from the one before (p. 421).
      ["richtige Beantwortung zu geben im Stande wäre.</p><lb/>\n<pb n=\"216\" facs=\"#f0230\"/>\n<p>Auch liegt", "richtige Beantwortung zu geben im Stande wäre.<lb/>\n<pb n=\"216\" facs=\"#f0230\"/>\nAuch liegt"],
      ["Nebenbuhler aufgetreten iſt,</p><lb/>\n<p>ſo wäre es nicht", "Nebenbuhler aufgetreten iſt,<lb/>\nſo wäre es nicht"],
    ],
    errata: [
      // The opening mark the print leaves out where Heinrich's answer goes on (p. 17), and the doubled mark it sets
      // damaged, keyed „‚ (p. 344).
      ["entgegnete ich, die Fenster meiner Wohnung", "entgegnete ich, „die Fenster meiner Wohnung"],
      ["fragte: „‚Hast du", "fragte: „„Hast du"],
    ],
    expected: { spaces: 1, commas: 1 },
    end: "Ende.",
    chapters: ["1. Die Entfaltung", "2. Das Vertrauen", "3. Die Mittheilung", "4. Der Rückblick", "5. Der Abschluß"],
  },
];

/**
 * One volume's chapters, [{ label, scenes }] in reading order, each one scene of paragraphs. The line that ends the
 * volume, after the rule under its last chapter ("Ende des ersten Bandes.", "Ende."), is left out.
 */
export function readVolume(xml, volume) {
  const what = `${ID}: ${volume.dirName}`;
  const text = dtaText(xml, { what, sha256: volume.sha256, fixes: volume.fixes, errata: volume.errata, expected: volume.expected });
  const out = [];
  let ends = 0;
  const runs = sections(text.doc.body);
  const lastRun = runs.at(-1);
  for (const run of runs) {
    const [heading, deeper] = run.path;
    if (!heading || deeper) throw new Error(`${what}: text under ${JSON.stringify(run.path)}`);
    const label = headingLabel(heading);
    const scenes = scenesOf(
      run.blocks,
      (block) => {
        if (block.kind === "break") return BREAK;
        if (block.kind === "p" && block.text === volume.end && run === lastRun) {
          ends++;
          return null;
        }
        if (block.kind === "p" && !block.within?.length) return { text: text.read(block.text) };
        throw new Error(`${what}: a ${block.kind} block in ${label}`);
      },
      `${what}: ${label}`,
    );
    // A rule falls only at a chapter's end.
    if (scenes.length !== 1) throw new Error(`${what}: ${label} has ${scenes.length} scenes`);
    out.push({ label, scenes });
  }
  text.check();
  if (ends !== 1) throw new Error(`${what}: "${volume.end}" found ${ends} times at the volume's end, not once`);
  if (out.map((c) => c.label).join("|") !== volume.chapters.join("|")) throw new Error(`${what}: the chapters are ${out.map((c) => c.label).join(", ")}`);
  return out;
}

/** One volume's units: each chapter's scene grouped (storyUnits). */
function volumeUnits(xml, volume, helpers) {
  return readVolume(xml, volume).flatMap(({ label, scenes }) => storyUnits(scenes, helpers, { section: label, what: ID }));
}

export default {
  id: ID,
  title: "Der Nachsommer",
  englishTitle: "Indian Summer",
  language: "de",
  author: "Adalbert Stifter",
  category: "novels",
  yearLabel: "1857",
  description: "Der junge Wiener Kaufmannssohn Heinrich Drendorf sucht vor einem Gewitter Zuflucht im Rosenhaus des Freiherrn von Risach, bildet sich dort Sommer um Sommer an Natur und Kunst, verlobt sich mit Natalie und erfährt Risachs Geschichte seiner Jugendliebe zu ihrer Mutter Mathilde, deren Nachsommer die beiden nun leben.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${VOLUMES[0].dirName}` },
  books: VOLUMES.map((volume) => ({
    title: volume.title,
    load: () => dtaTei("kernBelletristik", volume.dirName),
    units: (xml, helpers) => volumeUnits(xml, volume, helpers),
  })),
};

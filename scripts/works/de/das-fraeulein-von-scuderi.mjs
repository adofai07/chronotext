// Das Fräulein von Scuderi, E. T. A. Hoffmann (1776–1822): "Das Fräulein von Scuderi. Erzählung aus dem Zeitalter
// Ludwig des Vierzehnten", first printed in the Taschenbuch für das Jahr 1820 (Frankfurt am Main: Wilmans, 1819) and
// taken by Hoffmann into the third volume of Die Serapions-Brüder (Berlin: Reimer, 1820), which gives his final text;
// the tale only, without the Serapion brothers' talk around it.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text "Das Fräulein von Scuderi"
// (textgrid:q5r4.0), fetched once from TextGrid's public tgcrud endpoint and pinned by SHA-256 (_textgrid.mjs). Its
// header names the printing it was keyed from: E. T. A. Hoffmann, Poetische Werke in sechs Bänden, Band 4, Berlin:
// Aufbau, 1963, the Serapions-Brüder text in modernised spelling, an edition of the author's text published before
// 2002, which the German works may take (editionCheck); its markup is CC BY 3.0 DE, credited (`credit`), the text
// itself in the public domain. Edition: no proofread transcription of an old printing of the Serapions-Brüder text
// exists (the DTA's hoffmann_scuderi_1910 is the Deutscher Novellenschatz's, Heyse's and Kurz's edited text of 1871,
// and is not used), and its old printings are in Fraktur, which the German works do not read by OCR.
//
// Measured against the scan: the keyed text was collated word by word with the Internet Archive's OCR of the Bayerische
// Staatsbibliothek's copy of the 1820 volume (archive.org 10924908bsb, MDZ bsb10924908), the 1963 edition's modern
// spelling folded away, with the Novellenschatz text as a third reading, and every place where the OCR read otherwise
// than the keyed text and the Novellenschatz agreed with the OCR was read on the page images. The keyed text departs
// from the 1820 print in 10 words in about 24,600, about 0.4 in 1,000, each a keying slip, put right (ERRATA):
// "reihend" for "reibend", "geltend" for "gellend" (twice), "schneidensten", "freveliger" for "frevelicher", "Er ging"
// for "Es ging", "die Adern" for "alle Adern", an added "so", a dropped "ihnen", and "Mör der", a word the 1963
// printing broke at a line's end, parted with a blank. Its modern spelling is the 1963 edition's ("Geheimnis", "Hilfe",
// "todbleich", "währenddessen"), and stays. The 1963 printing itself is not open to scripts, so the keyed text's marks
// could not be read against it.
//
// Cleaning: as in nussknacker-und-mausekoenig.mjs (keyedTypography): Directmedia's additions go; the edition's
// spelling, punctuation and marks stay as keyed (»…«, ›…‹); the apostrophe, keyed straight, is the curved one, and the
// dash the long dash of Hoffmann's prints.
//
// Left out: the frame of the Serapions-Brüder before and after the tale (the brothers' talk, "Sylvester las:"), which
// the keyed text holds with it, the title, and the subtitle under it ("Erzählung aus dem Zeitalter Ludwig des
// Vierzehnten"), which the keyed text sets as the tale's first paragraph.
//
// Sections: the tale has no parts of its own, so its passages are cited by the stage of the story they fall in, the
// passages divided into five equal runs: Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (TALE_STAGES.de in
// scripts/lib/corpus-rules.mjs). The two lines of French verse the jewel thieves send, "Un amant, qui craint les
// voleurs, / n'est point digne d'amour", are verse each time they are quoted.
//
// Passages: grouped with keyedUnits (nussknacker-und-mausekoenig.mjs: groupBlocks, which cuts a sentence longer than a
// card at its clauses, joins a fragment too short for a passage to a neighbour, closes and reopens a quotation a
// passage cuts, a ›…‹ inside one too, and reads every passage back against the text, so that nothing is left out).

import { textgridData } from "./_textgrid.mjs";
import { errataFor } from "./die-elixiere-des-teufels.mjs";
import { byStage } from "./der-untertan.mjs";
import { keyedRuns, keyedScenes, keyedTypography, keyedUnits } from "./nussknacker-und-mausekoenig.mjs";

const ID = "das-fraeulein-von-scuderi";

/** The keyed text in the TextGrid Repository, and the SHA-256 of its TEI as served. */
export const TEXTGRID = { uri: "textgrid:q5r4.0", sha256: "3799928db72783edcbbb0c0bdf939146dcf341280cea72cedbbe810971ac2721" };

/** The heading over the tale and the subtitle the keyed text sets as its first paragraph. */
export const TITLE = "Das Fräulein von Scuderi";
export const SUBTITLE = "Erzählung aus dem Zeitalter Ludwig des Vierzehnten";
/**
 * The frame's talk after the tale, which the keyed text runs on in the tale's division: from its first paragraph, the
 * brothers' praise of Sylvester's tale, to "Theodor las:", 12 paragraphs.
 */
export const FRAME_AFTER = { opening: "Sylvesters Erzählung erhielt den vollen Beifall der Freunde.", paragraphs: 12 };

/** Errata, [as keyed, as the 1820 print has it], each read on the page images (bsb10924908; the print's pages). */
export const ERRATA = [
  ["sich die Stirne reihend wie einer", "sich die Stirne reibend wie einer"], // p. 355
  ["Meister René, wär' ich so schön wie die Marquise", "Meister René, wär' ich schön wie die Marquise"], // p. 378
  ["des entsetzlichsten, schneidensten Todesschmerzes", "des entsetzlichsten, schneidendsten Todesschmerzes"], // p. 389
  ["sicheres Merkmal freveliger Bosheit", "sicheres Merkmal frevelicher Bosheit"], // p. 407
  ["Mit diesem geltenden Ausruf", "Mit diesem gellenden Ausruf"], // p. 408
  ["Ihr geltendes Hilfsgeschrei", "Ihr gellendes Hilfsgeschrei"], // p. 437
  ["Ich hinter ihm her. Er ging nach der", "Ich hinter ihm her. Es ging nach der"], // p. 450
  ["Olivier als Mör der seines Meisters", "Olivier als Mörder seines Meisters"], // p. 393
  ["das siedende Blut durch die Adern.", "das siedende Blut durch alle Adern."], // p. 471
  ["Erstaunen das geraubte Geschmeide", "Erstaunen das ihnen geraubte Geschmeide"], // p. 480
];

/** The keyed text's typography set as the German works set it (keyedTypography), as often as the text has each. */
const EXPECTED = { apostrophes: 92, dashes: 301 };

/** The tale as one section [{ label, scenes }] (keyedScenes), its errata and typography made. */
export function tale(tei) {
  const runs = keyedRuns(tei, ID);
  const body = runs.filter((run) => run.part === "body");
  if (body.length !== 1 || JSON.stringify(body[0].path) !== JSON.stringify([TITLE])) throw new Error(`${ID}: the tale reads ${JSON.stringify(body.map((run) => run.path))}`);
  const [subtitle, ...rest] = body[0].blocks;
  if (subtitle?.text !== SUBTITLE) throw new Error(`${ID}: the tale opens with "${subtitle?.text}"`);
  const end = rest.findIndex((block) => block.text?.startsWith(FRAME_AFTER.opening));
  if (end < 0 || rest.length - end !== FRAME_AFTER.paragraphs || rest.at(-1).text !== "Theodor las:") throw new Error(`${ID}: the frame after the tale is not where it should be`);
  const blocks = rest.slice(0, end);
  const made = errataFor(ERRATA, ID);
  const counts = {};
  const scenes = keyedScenes(blocks, (text) => keyedTypography(made.apply(text), counts), { what: ID });
  made.check();
  for (const key of new Set([...Object.keys(counts), ...Object.keys(EXPECTED)])) {
    if ((counts[key] ?? 0) !== (EXPECTED[key] ?? 0)) throw new Error(`${ID}: typography "${key}" set ${counts[key] ?? 0} times, not ${EXPECTED[key] ?? 0}`);
  }
  return [{ label: TITLE, scenes }];
}

export default {
  id: ID,
  title: "Das Fräulein von Scuderi",
  englishTitle: "Mademoiselle de Scudéri",
  language: "de",
  author: "E. T. A. Hoffmann",
  category: "novels",
  yearLabel: "1819",
  description:
    "Im Paris Ludwigs XIV. versetzt eine Mordserie an nächtlichen Kavalieren die Stadt in Schrecken, und die alte Dichterin Magdaleine von Scuderi kämpft für den Gesellen Olivier Brusson, der seinen Meister ermordet haben soll, bis sie erfährt, dass der berühmte Goldschmied René Cardillac selbst seine Kunden um ihres Schmucks willen tötete.",
  credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:q5r4.0" },
  books: [
    {
      title: "Das Fräulein von Scuderi",
      load: () => textgridData(TEXTGRID.uri, { sha256: TEXTGRID.sha256 }),
      units: (tei, helpers) => {
        const units = byStage(keyedUnits(tale(tei), helpers, { what: ID }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

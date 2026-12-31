// Prinz Friedrich von Homburg, Heinrich von Kleist (1777–1811): "Prinz Friedrich von Homburg. Ein Schauspiel", the
// play Kleist finished in 1810–11 and never saw printed, with his dedication to Princess Wilhelm of Prussia; Ludwig
// Tieck first printed it in Heinrich von Kleists hinterlassene Schriften (Berlin: Reimer, 1821), with changes of his
// own, and the editions since Erich Schmidt's (Kleists Werke, Leipzig: Bibliographisches Institut, c. 1905) give the
// text of the copy of Kleist's manuscript, corrected in his hand, kept at Heidelberg.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text "Prinz Friedrich von Homburg"
// (textgrid:r10b.0), fetched once from TextGrid's public tgcrud endpoint and pinned by SHA-256 (_textgrid.mjs). Its
// header names the printing it was keyed from: Heinrich von Kleist, Werke und Briefe in vier Bänden, edited by
// Siegfried Streller with Peter Goldammer, Wolfgang Barthel, Anita Golz and Rudolf Loch, Band 2, Berlin and Weimar:
// Aufbau, 1978, the manuscript's text in modernised spelling (it reads "mitleidsvoll" where Tieck printed
// "mitleidslos", and has the dedication, which Tieck left out). Edition: no transcription of an old printing exists
// (Tieck's and Schmidt's are in Fraktur, which the German works do not read by OCR), and the 1978 edition prints the
// author's text and was published before 2002, so that its editors' right under § 70 UrhG has run out, which the German
// works may take (editionCheck); its markup is CC BY 3.0 DE, credited (`credit`), the text itself in the public domain.
//
// Measured against the scans: the keyed text's speeches were collated word by word and mark by mark with Gutenberg's
// #6723 (Projekt Gutenberg-DE's text, which names no edition and is used only as a witness: keyed apart from this one,
// it follows the same modern reading of the manuscript), and every place where the two differ was read against the
// MDZ's OCR of Tieck's first edition (Bayerische Staatsbibliothek, bsb11260680) and on its page images, and where
// Tieck's text and the manuscript's could part, on the page images of Schmidt's edition (archive.org
// werkeklei03kleiuoft, the University of Toronto's copy), which gives the manuscript's text. The keyed text departs
// from the prints in 40 places in about 13,800 words of speech, about 2.9 in 1,000, each put right: 38 errata (ERRATA):
// misread words ("Schwadroner" for "Schwadronen", "drückt" for "drück", "durchbrechen" for "durchbrochen",
// "Rechfertigst", "Gesetzt" for "Gesetz", "Den" for "Der", "rechte" for "rechter"), a word repeated from the line
// before ("Von Gustav Karl Hand den Frieden"), a word dropped ("frag, als wär’s"), and the prints' commas, semicolons,
// colons, marks of exclamation and dashes keyed otherwise, added or dropped; a speech run on in the one before it
// (SPLITS); and a scene's setting keyed as a line of a speech (DROPPED). Three more errata set the one quotation the
// keyed text marks with straight marks as „…“. Eight of Schmidt's pages drawn at random (pp. 45, 67, 69, 88, 89, 95,
// 99, 108; about 1,100 words) read word by word and mark by mark showed no other departure of the keyed text from the
// text the Gutenberg witness gives. They show, besides, about ten places where the modern reading of the manuscript
// that both follow punctuates otherwise than Schmidt ("Helft Freunde, helft!", Schmidt "Helft, Freunde, helft!";
// "Kottwitz, und sein Gefolg; sie sollen kommen!", Schmidt "Gefolg’ — sie"), about half of them as Tieck does: the 1978
// edition's readings, which stay. Read as the 1978 edition gives them, and kept too: its modern spelling ("Reuterei",
// "Corps", "Ordre", "Truchß", "Euer" for "Eu’r"), the elisions without their apostrophe ("So hört ich"), "Oh!" for the
// manuscript's "O!", and its speaker headings.
//
// Cleaning: Directmedia's additions go (the "Entstanden …" note, the page numbers). The edition's spelling and
// punctuation stay; its marks are set as the prints set them, »…« as „…“, the dash as the long dash, the apostrophe as
// the curved one (printedMarks in michael-kohlhaas.mjs).
//
// Kept: Kleist's dedication, "Ihrer Königlichen Hoheit der Prinzessin Amalie Marie Anne …" and its eight lines of
// verse, as a section of its own before the play ("Widmung"), on its lines; the keyed text and the Gutenberg text,
// keyed apart, agree in every word and mark of it. Left out: the title, the list of characters, and, as in the other
// plays of the catalog, the stage directions: the settings of the acts and scenes, which the keyed text leaves out for
// every act and sets for one scene inside the speech before it ("Szene: Zimmer in einem Dorf."), those set between
// speeches, after a speaker's heading and inside a speech, and the headings with nothing but a direction under them.
//
// Speakers: in capitals, as the cards read them and as the keyed text heads the speeches ("DER PRINZ VON HOMBURG", "DER
// KURFÜRST", "GRAF TRUCHSS"), without the full stop after the name. One speech the keyed text runs on in the speech
// before it, the prince's at the end of the second act's eighth scene ("Ich habe so / Dir einen Wunsch noch schüchtern
// zu vertraun"), has its heading again (SPLITS).
//
// Passages: as in Penthesilea (playUnits in penthesilea.mjs): each line of the blank verse keeps its line, grouped by
// groupPlayLines, each speech opening with its speaker's name, the seams between speeches recorded. The dedication is
// two passages, the address and the poem.
//
// Sections: the dedication ("Widmung"), then the scenes as the manuscript heads them, the act and the scene joined
// ("Erster Akt, Erster Auftritt" … "Fünfter Akt, Eilfter Auftritt"). The first act's second scene, the prince alone and
// silent, has no passage.
//
// Year: "1821 / 1978", the first publication's year and the edition's, as for a text first published after its
// author's death and given in an editor's later edition (Leonce und Lena, "1850 / 1879").

import { keyedPlay, playUnits, printedScenes } from "./penthesilea.mjs";
import { textgridData } from "./_textgrid.mjs";

const ID = "prinz-friedrich-von-homburg";

/** The keyed text in the TextGrid Repository, and the SHA-256 of its TEI as served. */
export const TEXTGRID = { uri: "textgrid:r10b.0", sha256: "4b758899dce218b3ed2e0c5562fad8fe83424bcdebd4eb3f853a8a5c3aeefc53" };

const ORDINALS = ["Erster", "Zweiter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebenter", "Achter", "Neunter", "Zehnter", "Eilfter"];
/** The five acts and the number of scenes in each. */
export const ACTS = [6, 10, 5, 4, 11].map((scenes, k) => ({ label: `${ORDINALS[k]} Akt`, scenes }));
/** The scenes' labels, the act's and the scene's headings joined. */
export const SCENES = ACTS.flatMap(({ label, scenes }) => ORDINALS.slice(0, scenes).map((n) => `${label}, ${n} Auftritt`));
/** The dedication's section. */
export const DEDICATION = "Widmung";
/** The dedication's lines as keyed: the address and the poem. */
export const ADDRESS_LINES = 6;
export const POEM_LINES = 8;

/** A scene's setting the keyed text sets as a line of the speech before it (the second act's third scene). */
export const DROPPED = ["Szene: Zimmer in einem Dorf."];
/** The heading and direction of a speech the keyed text runs on in the Kurfürstin's before it, as its speaker. */
export const SPLITS = {
  "DER PRINZ VON HOMBURG legt den Brief zusammen und übergibt ihn dem Wachtmeister; indem er sich wieder zur Kurfürstin wendet, und den Arm sanft um Nataliens Leib legt:":
    "DER PRINZ VON HOMBURG",
};
/**
 * The headings with nothing but a direction under them, which go with it ("scene: speaker"): the prince, alone after
 * the court has left him, looking up at the door before Hohenzollern finds him.
 */
export const SILENT = ["Erster Akt, Zweiter Auftritt: DER PRINZ VON HOMBURG"];
/** The keyed text's marks set as the prints set them (printedMarks), as often as the speeches have each. */
const EXPECTED = { quotes: 18, dashes: 295, apostrophes: 170 };

/**
 * Errata, [as keyed (with the prints' marks), as Tieck's and Schmidt's prints have it], each read on their page images;
 * page numbers are Schmidt's.
 */
export const ERRATA = [
  // Misread, repeated and dropped words.
  ["Die Chefs nun sämtlicher Schwadroner,", "Die Chefs nun sämtlicher Schwadronen,"], // p. 21
  ["Auf Gottes rechte Seit hinüberwirft?", "Auf Gottes rechter Seit hinüberwirft?"], // p. 77
  ["Kauf ihn mit Gold und Silber dir, drückt ihn", "Kauf ihn mit Gold und Silber dir, drück ihn"], // p. 87
  ["die Schranke jugendlich durchbrechen,", "die Schranke jugendlich durchbrochen,"], // p. 90
  ["Spring doch herab und frag, wär’s für dich,", "Spring doch herab und frag, als wär’s für dich,"], // p. 107
  ["Rechfertigst ihn,", "Rechtfertigst ihn,"], // p. 111
  ["Von Gustav Karl Hand den Frieden nicht!", "Von Gustav Karl den Frieden nicht!"], // p. 121
  ["dem Gesetzt verfiel,", "dem Gesetz verfiel,"], // p. 121
  ["Den Prinz von Homburg", "Der Prinz von Homburg"], // p. 123
  // The prints' marks, keyed otherwise, added or dropped.
  ["Zwölf ist’s, und eh die Schlacht beginnt", "Zwölf ist’s; und eh die Schlacht beginnt"], // p. 33
  ["Stellt, auf der Ebne sich,", "Stellt auf der Ebne sich,"], // p. 37
  ["Euren Arm ihr Lieben!", "Euren Arm, ihr Lieben!"], // p. 40
  ["Zur Andacht eben ein; da trieb mich’s an,", "Zur Andacht eben ein, da trieb mich’s an,"], // p. 47
  ["Im Tal schlagfertig mit der Reuterei,", "Im Tal, schlagfertig mit der Reuterei,"], // p. 47
  ["den Freunden winkend, rudert’ er,", "den Freunden winkend, rudert’ er"], // p. 62
  ["dieses Schimmels Glanz\n", "dieses Schimmels Glanz,\n"], // p. 62
  ["Nun, des Arrestes bin ich wieder los?", "— Nun, des Arrestes bin ich wieder los?"], // p. 71
  ["Ward beschloßnermaßen,", "Ward, beschloßnermaßen,"], // p. 71
  ["wenn ich zweifle,\n", "wenn ich zweifle.\n"], // p. 78
  ["rat ich ins Stift der Jungfraun,", "rat ich, ins Stift der Jungfraun,"], // p. 87
  ["der Dämmrung kam geschlichen:", "der Dämmrung, kam geschlichen:"], // p. 93
  ["Freimütig wie Ihr seht,", "Freimütig, wie Ihr seht,"], // p. 96
  ["Die hier bei dieser Stadt, im Lager stehn.", "Die hier, bei dieser Stadt, im Lager stehn."], // p. 97
  ["„Homburg, gegeben, Fehrbellin, am zwölften —“", "„Homburg; gegeben, Fehrbellin, am zwölften —“;"], // p. 101
  ["der Herr befiehlt’s,\n", "der Herr befiehlt’s;\n"], // p. 102
  ["auf märk’sche Weise fassen.", "auf märk’sche Weise fassen:"], // p. 106
  ["Ruhig, ruhig!\n", "Ruhig, ruhig! —\n"], // p. 106
  ["Prinz Friedrich, Hessen-Homburg.“", "Prinz Friedrich Hessen-Homburg.“"], // p. 110
  ["in den Schluchten\n", "in den Schluchten,\n"], // p. 111
  ["Auf dich, mein Kurfürst, ja; ich Hohenzollern!", "Auf dich, mein Kurfürst; ja; ich, Hohenzollern!"], // p. 114
  ["das lernt ich bald erkennen.", "das lernt ich bald erkennen;"], // p. 115
  ["— durchkreuzt in seinem Dichten,", "— durchkreuzt, in seinem Dichten,"], // p. 116
  ["Er will den Tod. —?", "Er will den Tod —?"], // p. 119
  ["Mein Gebieter! Hör uns?", "Mein Gebieter! Hör uns!"], // p. 119
  ["Und, in der Abschiedsstunde,", "Und in der Abschiedsstunde,"], // p. 121
  ["Was auch, bedarf es dieses Opfers noch,", "Was auch bedarf es dieses Opfers noch,"], // p. 121
  ["des Kriegs mir abgerungen,\n", "des Kriegs mir abgerungen;\n"], // p. 121
  ["Spürst du es nicht?", "— Spürst du es nicht?"], // p. 125
  // The quotation inside Kottwitz's speech, which the keyed text alone marks with straight marks.
  ["\"Kottwitz, du hast den Kopf verwirkt!\" so sagt ich:", "„Kottwitz, du hast den Kopf verwirkt!“ so sagt ich:"], // p. 113
  ["\"Das wußt ich Herr;", "„Das wußt ich Herr;"], // p. 113
  ["was nicht dein gehörte!\"", "was nicht dein gehörte!“"], // p. 113
];

/**
 * The dedication as two passages, the address and the poem, each on its lines: the keyed text's first run, before the
 * list of characters, checked to be its 14 lines.
 */
export function dedicationUnits(front) {
  const [run] = front;
  if (!run || run.blocks.some((block) => block.kind !== "p")) throw new Error(`${ID}: the dedication is not the first run`);
  const lines = run.blocks.map((block) => block.text.replace(/\s+/g, " ").trim());
  if (lines.length !== ADDRESS_LINES + POEM_LINES || lines[0] !== "Ihrer Königlichen Hoheit" || !lines.at(-1).endsWith("so krönen sie ihn alle.")) {
    throw new Error(`${ID}: the dedication reads ${JSON.stringify(lines)}`);
  }
  return [lines.slice(0, ADDRESS_LINES), lines.slice(ADDRESS_LINES)].map((part) => ({ section: DEDICATION, text: part.join("\n") }));
}

export default {
  id: ID,
  title: "Prinz Friedrich von Homburg",
  englishTitle: "The Prince of Homburg",
  language: "de",
  author: "Heinrich von Kleist",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1821 / 1978",
  description:
    "Der Prinz von Homburg, der vor der Schlacht bei Fehrbellin träumend den Befehl überhört und gegen die Ordre des Kurfürsten angreift, wird trotz des Sieges zum Tode verurteilt, verzweifelt vor dem offenen Grab und erkennt das Urteil zuletzt selbst als gerecht an, worauf ihn der Kurfürst begnadigt, das Schauspiel in seinen fünf Akten.",
  // Lines of verse stay on their own lines when passages are joined.
  joiner: "\n",
  credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:r10b.0" },
  books: [
    {
      title: "Prinz Friedrich von Homburg",
      load: () => textgridData(TEXTGRID.uri, { sha256: TEXTGRID.sha256 }),
      units: (tei, helpers) => {
        const { front, scenes, silent } = keyedPlay(tei, { what: ID, labels: SCENES, heading: (label) => label.split(", ")[1], dropped: DROPPED, splits: SPLITS });
        if (JSON.stringify(silent) !== JSON.stringify(SILENT)) throw new Error(`${ID}: the headings with no line under them are ${JSON.stringify(silent)}`);
        const units = [...dedicationUnits(front), ...playUnits(printedScenes(scenes, { what: ID, errata: ERRATA, expected: EXPECTED }), helpers, ID)];
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

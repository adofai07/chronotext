// Der arme Spielmann, Franz Grillparzer (1791–1872): the story, written 1831–1842 and printed once in Grillparzer's
// lifetime, in the almanac "Iris. Deutscher Almanach für 1848", edited by Johann Graf Majláth (Pest: Heckenast, 1847),
// in the text of Grillparzer's Sämtliche Werke, edited by Peter Frank and Karl Pörnbacher (München: Hanser, 1960–1965).
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text "Der arme Spielmann" (textgrid:nq0f.0,
// in the edition textgrid:nq0d.0), fetched once from TextGrid's public tgcrud endpoint and pinned by SHA-256
// (scripts/works/de/_textgrid.mjs). Its header names the printing it was keyed from, the Hanser edition, an edition of
// the author's text published before 2002, which the German works may take (editionCheck); its markup is CC BY 3.0 DE,
// credited (`credit`), the text itself in the public domain. Edition: the Iris print is in Fraktur, and no proofread
// transcription of it exists (Gutenberg's #8961 comes from Projekt Gutenberg-DE, the Deutsches Textarchiv's from Heyse's
// Novellenschatz, which edits its texts), so the modern printing is the source. The Hanser edition prints the story in
// the spelling and much of the punctuation of its day ("teilt", "Toren", "zuschanden", "imstande", "alles" for the
// print's "Alles"), and reads in places otherwise than the Iris print ("meinem Studium" for "meinen Studien", "ins
// Militär einzutreten" for "zu treten", "Ah, Sie sinds" for "Oh"); all that is the edition's, and stays.
//
// Measurement: the keyed text was collated word by word with two other readings, the Bayerische Staatsbibliothek's OCR
// of its copy of the Iris (digitale-sammlungen.de bsb10924956, pp. 1–52) and the Deutsches Textarchiv's transcription
// of the story in the Novellenschatz (grillparzer_spielmann_1910), both used only to find places; wherever both read
// otherwise than the keyed text, the place was judged and read on the Iris's page images. The keyed text was made by
// OCR and corrected, and keeps slips its readers missed: words broken by a space ("her abspielte", "faden scheinigen",
// "Zim mer", "Schub lade"), letters misread ("Verwundrug", "fahr" for "fuhr", "nur" for "mir" twice, "tritt" for
// "mit"), letters lost ("Ohrfolter", "plötzlich" for "plötzliche"), a dash lost, and the marks that end a sentence lost
// or keyed as a comma before the next one's capital ("fuhr er fort Der Herr Hofrat", "nach der Kunst, Ich erklärte").
// Each is put right (ERRATA), in the edition's spelling: 36 errata, about two and a half in a thousand words. Ten
// passages drawn at random (about 1,100 words) and read against the Iris's page images found five of these slips; after
// the errata a second look at the Iris's pages for every place where it ends a sentence and the keyed text does not
// found no more.
//
// Cleaning (keyedTypography in siebenkaes.mjs): the keyed text's en dash as the long dash (—) the Iris sets; the
// edition's guillemets (»…«) stay, as printed.
//
// Left out: the author's name, the title and the word "Erzählung" over the story, which the keyed text gives as headings;
// Directmedia's line on the story's writing and first printing ("Entstanden 1831 und 1842, Erstdruck …").
//
// Sections: the story has no parts of its own (the Iris prints it without a break), so its passages are cited by the
// stage of the story they fall in, the passages divided into five equal runs: Anfang, Erster Teil, Mitte, Letzter Teil,
// Schluss (TALE_STAGES.de in scripts/lib/corpus-rules.mjs).
//
// Passages: grouped by keyedUnits (siebenkaes.mjs), which groups as guillemetUnits (der-untertan.mjs) does: groupBlocks
// cuts a sentence longer than a card at its clauses, joins a fragment too short for a passage to a neighbour, closes
// and reopens a quotation a passage cuts, and reads every passage back against the text, so that nothing is left out.

import { taleStagesFor } from "../../lib/corpus-rules.mjs";
import { sections } from "./_dta.mjs";
import { textgridData } from "./_textgrid.mjs";
import { errataFor, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { BLANK, checkCounts, keyedDocument, keyedTypography, keyedUnits } from "./siebenkaes.mjs";

const ID = "der-arme-spielmann";

/** The keyed text in the TextGrid Repository, and the SHA-256 of its TEI as served. */
export const TEXTGRID = { uri: "textgrid:nq0f.0", sha256: "95e1d3e1599bc2dec6eb53c2161bdd6ee28721dc0007ce50699c7e1b24b86613" };

/** The headings the keyed text sets over the story, as its divisions read them: the author's name and the title, and the subtitle. */
export const HEADINGS = ["Franz Grillparzer Der arme Spielmann", "Erzählung"];

/**
 * Errata, [as keyed, as the edition reads, how many times (1 if not given)]: the keyed text's slips (see the header),
 * each found by the collation and read on the Iris's page images (pages of the Iris).
 */
export const ERRATA = [
  // Words broken by a space.
  ["seiner verbildeten Brust her abspielte", "seiner verbildeten Brust herabspielte"], // p. 5
  ["in einem faden scheinigen, aber", "in einem fadenscheinigen, aber"], // p. 5
  ["die Terz markiert, wieder holt.", "die Terz markiert, wiederholt."], // p. 12
  ["und so ging alles vor trefflich.", "und so ging alles vortrefflich."], // p. 18
  ["bereits in sein Zim mer zurückgegangen", "bereits in sein Zimmer zurückgegangen"], // p. 27
  ["Dann ging ich hin aus, zog", "Dann ging ich hinaus, zog"], // p. 25
  ["unter ihren Waren herum musternd,", "unter ihren Waren herummusternd,"], // p. 25
  ["drückte sie langsam die Schub lade zu", "drückte sie langsam die Schublade zu"], // p. 44
  // Letters misread or lost.
  ["die Schmerzen seiner Verwundrug dem", "die Schmerzen seiner Verwundung dem"], // p. 5
  ["Endlich, wie wenn in dieser Welt", "Endlich, wie denn in dieser Welt"], // p. 3
  ["Was der Musik, tritt Ausnahme jenes Liedes", "Was der Musik, mit Ausnahme jenes Liedes"], // p. 22
  ["einförmig genug sein«, fahr ich fort;", "einförmig genug sein«, fuhr ich fort;"], // p. 16
  ["klagten über Ohrfolter und", "klagten über Ohrenfolter und"], // p. 18
  ["aber noch keine so plötzlich, als bei", "aber noch keine so plötzliche, als bei"], // p. 30
  ["Gott hatte nur zwei linke Hände", "Gott hatte mir zwei linke Hände"], // p. 36
  ["den Rücken nur zugekehrt", "den Rücken mir zugekehrt"], // p. 37
  ["an allem ihrigen verzweifelnd", "an allem übrigen verzweifelnd"], // p. 46
  ["es waren auswendig zusagende Verse", "es waren auswendig zu sagende Verse"], // p. 18
  ["Ich sagte daß ich die Geige spiele", "Ich sagte, daß ich die Geige spiele"], // p. 30
  // Marks lost, or keyed as a comma, where a sentence ends.
  ["in den Nachbars-Hof hinausging Anfangs aß ich", "in den Nachbars-Hof hinausging. Anfangs aß ich"], // p. 20
  ["und aus dem Innern wieder heraus Die Luft", "und aus dem Innern wieder heraus. Die Luft"], // p. 21
  ["daß das harte Wort sie gereute Werte Jungfer", "daß das harte Wort sie gereute. Werte Jungfer"], // p. 26
  ["verkauft. Das Lied, entgegnete ich.", "verkauft. Das Lied? entgegnete ich."], // p. 26
  ["haben denn Sies erlernt, werte Jungfer, – Ich hörte", "haben denn Sies erlernt, werte Jungfer? – Ich hörte"], // p. 26
  ["Ein Herr aus der Kanzlei, rief er,", "Ein Herr aus der Kanzlei? rief er,"], // p. 30
  ["Hohe Ehre, fuhr er fort Der Herr Hofrat", "Hohe Ehre, fuhr er fort. Der Herr Hofrat"], // p. 30
  ["nach Noten, nach der Kunst, Ich erklärte", "nach Noten, nach der Kunst? Ich erklärte"], // p. 30
  ["den ich ihm gemacht nicht mehr danken", "den ich ihm gemacht; nicht mehr danken"], // p. 33
  ["mehr begütigt denken, Der nächste Besuch", "mehr begütigt denken? Der nächste Besuch"], // p. 38
  ["Aber sie war gut Demütig und still", "Aber sie war gut. Demütig und still"], // p. 39
  ["um Ihr Fortkommen zu haben, Ich erwähnte", "um Ihr Fortkommen zu haben? Ich erwähnte"], // p. 39
  ["wo wollen Sie hin, fragte Sie.", "wo wollen Sie hin? fragte sie."], // p. 41
  ["schrie sie auf Ich gab den Betrag", "schrie sie auf. – Ich gab den Betrag"], // p. 41
  ["Sie haben doch einen Schein darüber, – Ich hatte", "Sie haben doch einen Schein darüber? – Ich hatte"], // p. 41
  ["Hab ichs nicht immer gesagt, Aber das war", "Hab ichs nicht immer gesagt? Aber das war"], // p. 42
  ["zu Gast geladen war die Mutter lebte", "zu Gast geladen war – die Mutter lebte"], // p. 20
];

/** The typographic changes keyedTypography makes over the story. */
export const EXPECTED = { long: 151 };

export const STAGES = taleStagesFor("de");

/** The story's paragraphs as read: the keyed text's, after its headings, with the errata made and the typography set. */
export function readSpielmann(tei, { made, counts }) {
  const doc = keyedDocument(tei, { what: ID, year: 1965 });
  const runs = [doc.front, doc.body, doc.back].flat().filter(Boolean).flatMap((div) => sections(div));
  if (runs.length !== 1 || JSON.stringify(runs[0].path) !== JSON.stringify(HEADINGS)) throw new Error(`${ID}: the keyed text reads ${JSON.stringify(runs.map((run) => run.path))}`);
  return runs[0].blocks.map((block) => {
    if (block.kind !== "p" || !block.text || block.text === BLANK) throw new Error(`${ID}: a ${block.kind} block in the story`);
    return { text: keyedTypography(made.apply(block.text.replace(/\s+/g, " ").trim()), counts) };
  });
}

/** The story's units, cited by the stage of the story they fall in (see the header). */
export function storyUnits(tei, helpers) {
  const made = errataFor(ERRATA, ID);
  const counts = {};
  const paragraphs = readSpielmann(tei, { made, counts });
  made.check();
  checkCounts(counts, EXPECTED, ID);
  const units = keyedUnits([{ label: ID, scenes: scenesOf(paragraphs, (paragraph) => paragraph, ID) }], helpers, { what: ID });
  return units.map((unit, i) => ({ ...unit, section: STAGES[Math.floor((i * STAGES.length) / units.length)] }));
}

export default {
  id: ID,
  title: "Der arme Spielmann",
  englishTitle: "The Poor Musician (The Poor Fiddler)",
  language: "de",
  author: "Franz Grillparzer",
  category: "novels",
  yearLabel: "1847",
  description:
    "Ein Erzähler trifft beim Wiener Volksfest in der Brigittenau den alten Geiger Jakob, den verstoßenen Sohn eines Hofrats, der ihm von seinem Scheitern und seiner Liebe zur Greißlerstochter Barbara erzählt und später bei der Überschwemmung der Leopoldstadt stirbt, nachdem er anderen das Leben gerettet hat.",
  credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:nq0f.0" },
  books: [
    {
      title: "Der arme Spielmann",
      load: () => textgridData(TEXTGRID.uri, { sha256: TEXTGRID.sha256 }),
      units: (tei, helpers) => {
        const units = storyUnits(tei, helpers);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

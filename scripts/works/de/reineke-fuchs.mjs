// Reineke Fuchs, Johann Wolfgang von Goethe (1749–1832): the beast epic in twelve cantos of hexameters, first printed
// as "Reinecke Fuchs. In zwölf Gesängen" in the second volume of Goethe's Neue Schriften (Berlin: Unger, 1794), and
// revised for his final edition (Werke, Vollständige Ausgabe letzter Hand, Band 40, Stuttgart und Tübingen: Cotta,
// 1830), in the text the Berliner Ausgabe prints.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text "Reineke Fuchs" (textgrid:11h5b.0),
// fetched once from TextGrid's public tgcrud endpoint and pinned by SHA-256 (scripts/works/de/_textgrid.mjs). Its
// header names the printing it was keyed from: Johann Wolfgang von Goethe, Berliner Ausgabe, herausgegeben von
// Siegfried Seidel, Poetische Werke, Berlin: Aufbau, 1960 ff., an edition of the author's text published before 2002,
// which the German works may take (editionCheck); its markup is CC BY 3.0 DE, credited (`credit`), the text itself in
// the public domain.
//
// Edition, and why: the first edition is the famous text, but the one transcription of it (the Deutsches Textarchiv's
// goethe_reineke_1794) departs from that print too often to be shipped as it stands (about 33 places in 1,000 words on the
// pages read against its own facsimile), and every old printing of the poem is in Fraktur, so the modern printing is
// the source. The Berliner Ausgabe prints the text of the Ausgabe letzter Hand ("Untereinander sprachen sie froh",
// where 1794 has "Und sie sagten untereinander"), in the spelling of its day ("Reineke", "seid", "Feier"), and sets
// the speeches in guillemets (»…«, a speech quoted in one ›…‹), as the old printings do not; that is the edition's,
// and stays.
//
// Measurement: the keyed text was collated word by word, and mark by mark, with three other readings, used only to
// find the places where they differ: Gutenberg's #2228 (a keying of a modern edition, from Projekt Gutenberg-DE), the
// Deutsches Textarchiv's transcription of the 1794 print, and the MDZ's OCR of the Ausgabe letzter Hand (Band 40,
// 1830; digitale-sammlungen.de bsb11090558). Every place where the keyed text read otherwise than the old printings
// was read in them; the keyed text's slips found so are put right (ERRATA), in the edition's spelling, 17 places in
// about 41,600 words (0.4 in 1,000): letters misread ("Endlid", "fahrt" for "führt", "seh" for "sah", "Fußen" for
// "Füßen", "Werkel" for "Werke!"), a word broken or run together ("immerge gessen", "sagt'er"), a syllable too many
// for the hexameter ("der andere Nimmersatt"), and a comma set in between a word and its subject ("wie, Reineke").
// The edition's own readings stay ("ehemals", as 1794 has it; "Oh!" where the old printings set "O!"), and so does
// its punctuation, which is its day's (no comma before "und" where the old printings set one). A page read whole
// against the page image of the 1830 print after the errata (Band 40, p. 9) showed no departure but the edition's
// spelling and punctuation.
//
// Cleaning (keyedTypography, wilhelm-meisters-wanderjahre.mjs): the keyed text's straight apostrophe as the curved
// one (’), and its dash, keyed as an en dash, as the long dash (—) the old printings set, as the German works set it.
//
// Left out: the title and the half-title ("In zwölf Gesängen"); the cantos' headings label the sections instead.
//
// Verse paragraphs: the keyed text's, but for eleven that begin inside a sentence (a paragraph ending "sie sahen die
// Schwänzchen", the next beginning "Hängen vom Rücken herab"), where the 1830 print indents no line (each read in the
// MDZ's OCR by where its lines start): each is joined to the one before (JOINED_PARAGRAPHS). A paragraph that begins
// after a colon, with a speech, stays apart, as the 1830 print indents those.
//
// Passages: each hexameter keeps its line, and the verse paragraphs are set apart as the edition sets them ("\n\n").
// guillemetUnits (der-untertan.mjs) groups each canto with groupBlocks (scripts/lib/sources/prose-verse.mjs, bound to
// German), a passage of a few lines ending where a sentence ends at the end of a line (no sentence ends inside a line
// there), a sentence longer than a card cut at the end of a line, after a ; or : where one will do, else after a
// comma; a speech a passage cuts is closed with « at its end and opened again with » in the next, a ›…‹ inside it too;
// every passage is read back against the verse, so nothing is left out, repeated or changed.
//
// Sections: the twelve cantos, labelled as the edition heads them: "Erster Gesang" to "Zwölfter Gesang" ("Eilfter
// Gesang" as printed).

import { verseBlock } from "../../lib/sources/prose-verse.mjs";
import { sections } from "./_dta.mjs";
import { editionCheck, textgridData, textgridDocument } from "./_textgrid.mjs";
import { guillemetUnits } from "./der-untertan.mjs";
import { errataFor } from "./die-elixiere-des-teufels.mjs";
import { checkCounts, keyedTypography } from "./wilhelm-meisters-wanderjahre.mjs";

const ID = "reineke-fuchs";

/** The keyed text in the TextGrid Repository, and the SHA-256 of its TEI as served. */
export const TEXTGRID = { uri: "textgrid:11h5b.0", sha256: "fa8dfb76b1f87747236c90f5003db1c53dfdd126664ba155a410e274ac112546" };

/** The cantos as the edition heads them. */
export const CANTOS = ["Erster", "Zweiter", "Dritter", "Vierter", "Fünfter", "Sechster", "Siebenter", "Achter", "Neunter", "Zehnter", "Eilfter", "Zwölfter"].map((n) => `${n} Gesang`);

/**
 * Errata, [as keyed, as printed, how many times (1 if not given)], where the 1794 print (the DTA's transcription) and
 * the Ausgabe letzter Hand of 1830 (the MDZ's OCR, and its page image where that was in doubt) agree against the keyed
 * text, in the edition's spelling (see the header).
 */
export const ERRATA = [
  // Letters misread.
  ["Endlid, rief er ihn an", "Endlich, rief er ihn an"],
  ["Hinzen fahrt ich nach Mäusen", "Hinzen führt ich nach Mäusen"],
  ["Solche Buße legt ich Euch auf", "Solche Buße leg' ich Euch auf"],
  ["und Euer Rat ist vergebens", "und aller Rat ist vergebens"],
  ["ihr könnt es mir Ehren", "ihr könnt es mit Ehren"],
  ["da sahn wir von weiten", "da sahn wir von weitem"],
  ["vergebet mir nun die sündigen Werkel", "vergebet mir nun die sündigen Werke!"],
  ["Wo sie erschien, seh jeder auf sie", "Wo sie erschien, sah jeder auf sie"],
  ["Fische verzehrt, es schmerzt' Euch der Leib", "Fische verzehrt, es schmerz' Euch der Leib"],
  ["Und von den Fußen und lachten darob", "Und von den Füßen und lachten darob"],
  // A syllable too many for the hexameter, which both old printings lack.
  ["Eitelbauch hieß der eine, der andere Nimmersatt", "Eitelbauch hieß der eine, der andre Nimmersatt"],
  // A word broken, or two run together.
  ["erst heute geschlachtet; das sagt'er", "erst heute geschlachtet; das sagt' er"],
  ["ich habe sie immerge gessen", "ich habe sie immer gegessen"],
  ["Reineke nun die Burg des Königs erblick te", "Reineke nun die Burg des Königs erblickte"],
  ["und so besteht es zu Rech te", "und so besteht es zu Rechte"],
  ["Ich will es er fahren", "Ich will es erfahren"],
  // A comma the keying sets in between a word and its subject.
  ["sollen erfahren, wie, Reineke schändlich gelogen", "sollen erfahren, wie Reineke schändlich gelogen"],
];

/** How often keyedTypography (wilhelm-meisters-wanderjahre.mjs) sets each mark in the poem (see the header). */
export const TYPOGRAPHY = { apostrophes: 307, dashes: 17 };

/** A verse paragraph's last line that ends a sentence, or opens a speech with a colon: a paragraph may end there. */
const PARAGRAPH_END = /[.!?…:][«‹»›]*$/u;
/** How many of the keyed text's verse paragraphs begin inside a sentence, and are joined to the one before (see the header). */
export const JOINED_PARAGRAPHS = 11;

/** The poem's cantos from the TEI: [{ label, stanzas: [lines] }], each verse paragraph its lines. */
export function poemCantos(tei) {
  const doc = textgridDocument(tei);
  const check = editionCheck(doc.edition);
  if (!check.passes || !/Berliner Ausgabe/.test(doc.edition.title)) throw new Error(`${ID}: the keyed text's printing is ${JSON.stringify(doc.edition)}`);
  const errata = errataFor(ERRATA, ID);
  const counts = {};
  const cantos = [];
  let joined = 0;
  for (const section of sections(doc.body)) {
    const label = section.path.at(-1)?.replace(/\.$/, "");
    if (!CANTOS.includes(label)) throw new Error(`${ID}: a section headed "${section.path.join(" | ")}"`);
    if (cantos.at(-1)?.label !== label) cantos.push({ label, stanzas: [] });
    for (const block of section.blocks) {
      if (block.kind !== "lg") throw new Error(`${ID}: a ${block.kind} block in ${label}`);
      // Each erratum is made in the line that holds it, before the apostrophe is curved.
      const lines = block.lines.map((line) => keyedTypography(errata.apply(line.trim()), counts));
      // A verse paragraph that begins inside a sentence carries on the one before it, as the old printings set it.
      const before = cantos.at(-1).stanzas.at(-1);
      if (before && !PARAGRAPH_END.test(before.at(-1))) {
        before.push(...lines);
        joined += 1;
      } else cantos.at(-1).stanzas.push(lines);
    }
  }
  if (joined !== JOINED_PARAGRAPHS) throw new Error(`${ID}: ${joined} verse paragraphs joined to the one before, not ${JOINED_PARAGRAPHS}`);
  errata.check();
  checkCounts(counts, TYPOGRAPHY, ID);
  if (cantos.map((canto) => canto.label).join() !== CANTOS.join()) throw new Error(`${ID}: the cantos are ${cantos.map((c) => c.label).join(", ")}`);
  for (const canto of cantos) {
    if (!canto.stanzas.length || canto.stanzas.some((lines) => !lines.length || lines.some((line) => !line))) throw new Error(`${ID}: ${canto.label} has an empty line or paragraph`);
  }
  return cantos;
}

export default {
  id: ID,
  title: "Reineke Fuchs",
  englishTitle: "Reynard the Fox",
  language: "de",
  author: "Johann Wolfgang von Goethe",
  category: "plays-epics",
  yearLabel: "1794",
  description: "Vom Pfingsthof des Königs Nobel, vor dem alle Tiere über den Fuchs klagen, bis zu Reineke als Kanzler des Reichs, das Tierepos in zwölf Gesängen und Hexametern.",
  credit: { text: "TextGrid Repository", url: `https://textgridrep.org/${TEXTGRID.uri}` },
  // A merged passage keeps its hexameters on their own lines.
  joiner: "\n",
  books: [
    {
      title: "Reineke Fuchs",
      load: () => textgridData(TEXTGRID.uri, { sha256: TEXTGRID.sha256 }),
      units: (tei, helpers) =>
        guillemetUnits(
          poemCantos(tei).map((canto) => ({ label: canto.label, scenes: [canto.stanzas.map((lines, i) => verseBlock(lines, i === 0 ? "\n" : "\n\n"))] })),
          helpers,
          { what: ID },
        ),
    },
  ],
};

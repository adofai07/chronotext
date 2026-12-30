// Karl May (1842–1912), the first two volumes of the Orient cycle, as Friedrich Ernst Fehsenfeld first published them
// in book form in 1892 ("Carl May's gesammelte Reiseromane", Freiburg i. B.; printed by the Hoffmann'sche
// Buchdruckerei, Stuttgart): Band I, "Durch Wüste und Harem", the title it bore until the fourth printing of 1895
// renamed it "Durch die Wüste", and Band II, "Durchs wilde Kurdistan". The two books are one journey: the second begins
// where the first ends, at the Dschesidi's feast. The story ran first as a serial in the Deutscher Hausschatz
// (1881–1888); the book is the text readers know. The cycle's other four volumes (Von Bagdad nach Stambul, In den
// Schluchten des Balkan, Durch das Land der Skipetaren, Der Schut) are left out: their 1892 print is in Fraktur, which
// the corpus does not read by OCR, and no transcription of it has been proofread.
//
// Sources: Project Gutenberg #29336, "Durch Wüste und Harem" (released 6 July 2009, updated 5 January 2021), and
// #76382, "Durchs wilde Kurdistan" (released 25 June 2025, updated 15 February 2026), both produced by Markus Brenner
// and the Online Distributed Proofreading Team from the Karl-May-Gesellschaft's scans of the 1892 volumes, read from
// the files the build's fetchText caches as .cache/gutenberg/<id>.txt (from the mirror gutenberg.pglaf.org) and pinned
// by their SHA-256 (VOLUMES; gutenbergText in scripts/lib/sources/gutenberg.mjs). The first transcription's note dates
// its print to 1882, a slip for 1892.
//
// Checks: the second transcription was compared letter by letter with the Deutsches Textarchiv's double-keyed
// transcription of the same print (may_kurdistan_1892, in its core-corpus Belletristik ZIP of 10 February 2026). The
// two differ in their letters at 82 places in about 150,000 words; 48 of them were read on the Gesellschaft's scan, and
// at 29 the Gutenberg text departs from the print (words misread, "Anadoli" six times for the print's "Anatoli", two
// words left out with a speech's marks, a word added), which are mended (KURDISTAN_ERRATA), while at 19 the DTA's does
// or the transcription mends a misprint. The 34 left unread bound what remains at under 0.25 in 1,000 words. The first
// transcription was read on four pages of the scan (pp. 50, 200, 350, 550; about 1,100 words): it departs from the
// print nowhere but where its list says, and in its capitals (below).
//
// Corrections: the first transcription mends the print's misprints by the Hausschatz serial and lists them ("uud",
// "nnabweisbarer", "Gaffa" for "Gafsa", quotation marks the print leaves out …): those corrections are taken, as errata
// are, and so is one slip of its own mended on the scan (p. 468). The same list marks 43 places where it made the
// spelling of a name or word consistent rather than mend a misprint ("[normalized]": "Scheitan" to "Scheïtan",
// "Hamdullillah" to "Hamdulillah", "Muhammed" to "Mohammed" …): there the print's spelling is restored (NORMALIZED),
// each place found by the page the list gives. It sets the print's capitals Ae, Oe and Ue as Ä, Ö and Ü, as its note
// says; the print has no capital with an umlaut ("Aegyptens", p. 9), and its capitals are restored. It also sets a
// quotation inside a speech that the print marks with doubled marks („„…““, p. 7) in single ones; the print's marks are
// restored, as the transcription keeps them on p. 630. The second transcription mends obvious misprints silently and
// lists two ("haussuchen", "die sind"), which are taken.
//
// Typography: the transcriptions of the Distributed Proofreaders set the print's quotation marks „…“ as »…«, as their
// German guidelines then asked, and its single marks ‚…‘ as straight marks (Band I), or as >…< and ›…‹ (Band II). The
// print's own are „…“ and ‚…‘ (read on the Gesellschaft's scans, Band I pp. 7, 9 and 101, Band II p. 10, and in the
// DTA's text of Band II), so they are set back (printMarks and straightSingles in der-golem.mjs); the apostrophe is the
// curved one (’). Gutenberg's "--" is the print's dash (—). The underscores and tildes the transcriptions set around
// letter-spaced words and the hashes and plus signs around words in Antiqua go. The print's spelling and punctuation
// stay ("Thal", "giebt", "Sihdi", "Ueberall").
//
// Left out: the title pages and tables of contents; the publisher's preface to Band I ("Vorwort", signed "Der
// Herausgeber und Verleger"), which is not May's; May's footnotes (216 in Band I, set under the paragraphs that call
// them, and 162 in Band II, which the transcription gathers at the end), which translate his Arabic, Turkish and
// Kurdish words, with their calls; the printer's line at the end of Band I; and the transcriptions' notes and lists of
// corrections. Nothing of the novels' text is left out.
//
// Sections: each volume's chapters, labelled with their ordinal and their title, as the print heads them ("Erstes
// Kapitel, Ein Todesritt"); the books are the volumes, titled as their title pages are. The verses Band I quotes (the
// soldiers' song in Arabic and in German, a line of Fischart's, verses of Hafis …) are verse, each line on a line of
// its own. The print sets no scene breaks.
//
// Passages: each chapter grouped with printUnits (der-golem.mjs: groupBlocks, which cuts a sentence longer than a card
// at its clauses, after a comma where no ; or : will do, joins a fragment too short for a passage to a neighbour,
// closes and reopens a quotation a passage cuts, a ‚…‘ or a „…“ inside one too, and reads every passage back against
// the text, so that nothing is left out).

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { printMarks, printUnits, readPrint } from "./der-golem.mjs";

const ID = "orientzyklus";

const ORDINALS = ["Erstes", "Zweites", "Drittes", "Viertes", "Fünftes", "Sechstes", "Siebentes", "Achtes", "Neuntes", "Zehntes", "Elftes", "Zwölftes"];

/**
 * The print's spelling where the first transcription made it consistent ("[normalized]" in its list), [as
 * transcribed, as printed]: each at the page the list gives, found by the words around it (see the header).
 */
export const NORMALIZED = [
  ["nach dem Dra el Haua heruntergestiegen", "nach dem Dra el Hauna heruntergestiegen"], // p. 1
  ["»Zwei Pferde und ein Dschemmel!", "»Zwei Pferde und ein Djemmel!"], // p. 11
  ["Kein Arzt, kein Fakir", "Kein Arzt, kein Fakhir"], // p. 92
  ["in das Selamlük des Hauses", "in das Selamlück des Hauses"], // p. 94
  ["»Hamdulillah, Preis sei Gott, Effendi!", "»Hamdullillah, Preis sei Gott, Effendi!"], // p. 142
  ["einen armen Scheik", "einen armen Scheikh"], // p. 164
  ["an das Rekognoscieren", "an das Recognoscieren"], // p. 167
  ["»Hamdulillah, Preis sei Gott, der mich", "»Hamdullillah, Preis sei Gott, der mich"], // p. 213
  ["»Hamdulillah, Gott sei Dank!", "»Hamdullillah, Gott sei Dank!"], // p. 222
  ["oder nach Basra und Bagdad", "oder nach Bassra und Bagdad"], // p. 227
  ["sattle dort die drei Hedjihn", "sattle dort die drei Hedschihn"], // p. 249
  ["weder meinen Haïk, noch", "weder meinen Haik, noch"], // p. 277
  ["Das ist ja der Scheïtan", "Das ist ja der Scheitan"], // p. 278
  ["es ist der Scheïtan!", "es ist der Scheitan!"], // p. 279
  ["du hast den Scheïtan bezwungen", "du hast den Scheitan bezwungen"], // p. 279
  ["daß sie den Scheïtan gefangen hält", "daß sie den Scheitan gefangen hält"], // p. 280
  ["weil der Scheïtan doch lebendig war", "weil der Scheitan doch lebendig war"], // p. 284
  ["Der gefangene Scheïtan war", "Der gefangene Scheitan war"], // p. 284
  ["Fowling-bull holen", "Fowlingbull holen"], // p. 320
  ["hingegangen wegen Fowling-bull", "hingegangen wegen Fowlingbull"], // p. 324
  ["»Hamdulillah! Preis sei Allah", "»Hamdullillah! Preis sei Allah"], // p. 364
  ["er gehört Mohammed Emin", "er gehört Muhammed Emin"], // p. 384
  ["Alabeïde und Abu Mohammed zu spät", "Alabeïde und Abu Muhammed zu spät"], // p. 398
  ["der Abu Mohammed gesagt", "der Abu Muhammed gesagt"], // p. 401
  ["Mann ist Eslah el Mahem", "Mann ist Esla el Mahem"], // p. 435
  ["Du siehst, Eslah el Mahem", "Du siehst, Esla el Mahem"], // p. 441
  ["Mit ihren Scheiks! Hamdulillah!", "Mit ihren Scheiks! Hamdullilah!"], // p. 447
  ["nach Bagdad, Basra, Kerkuk", "nach Bagdad, Baßra, Kerkuk"], // p. 458
  ["Ufer lag Kalaat el Dschebbar", "Ufer lag Kalaat el Dschebber"], // p. 460
  ["Nicht nach dem Scheïtan", "Nicht nach dem Scheitan"], // p. 486
  ["mit dem alten Geisfuße", "mit dem alten Geißfuße"], // p. 518
  ["des Thales von Scheik Adi", "des Thales von Scheikh Adi"], // p. 529
  ["ein Merd-es-Scheïtan, ein Mann des Teufels", "ein Merd-esch-Scheïtan, ein Mann des Teufels"], // p. 536
  ["nach Amadijah geschickt hatte", "nach Amadija geschickt hatte"], // p. 539
  ["Khorsabad, Dscherraijah und Baadri", "Khorsabad, Dscheraijah und Baadri"], // p. 542
  ["nach Rabban Hormuzd führt", "nach Raban Hormuzd führt"], // p. 542
  ["Ihr wollt zu Amad el Ghandur", "Ihr wollt zu Amad al Ghandur"], // p. 559
  ["vierten Infanterieregimente", "vierten Infanterie-Regimente"], // p. 560
  ["zweite Infanterieregiment", "zweite Infanterie-Regiment"], // p. 561
  ["versuchen, Amad el Ghandur zu finden", "versuchen, Amad al Ghandur zu finden"], // p. 570
  ["Er befand sich im Selamlük", "Er befand sich im Selamlik"], // p. 605
  ["Ich kehrte in das Selamlük zurück", "Ich kehrte in das Selamlik zurück"], // p. 606
  ["Bis Dscherraijah stehen Posten", "Bis Dscherajah stehen Posten"], // p. 610
];

/**
 * The quotation inside a speech that the print sets in doubled marks (p. 7), which the first transcription sets in
 * single straight ones (see the header).
 */
const DOUBLED = [
  ["sagt: 'Des Weibes Stimme", "sagt: »»Des Weibes Stimme"],
  ["die Zunge der Natter.' Hast", "die Zunge der Natter.«« Hast"],
];

/** A slip of the first transcription, read on the scan: a speech it closes with » (p. 468). */
const WUESTE_ERRATA = [["ist entkommen.»", "ist entkommen.«"]];

/**
 * The straight marks of the first transcription that stand for the apostrophe where straightSingles would read them
 * as quotation marks: in an Arabic prayer and a Kurdish saying May transcribes, before a word (p. 7, p. 575).
 */
const APOSTROPHES = [
  ["Ja abana 'Iledsi, fi 's -- semavati, jata -- haddeso 'smoka?", "Ja abana ’Iledsi, fi ’s -- semavati, jata -- haddeso ’smoka?"],
  ["lasime thabe 'i mesinan", "lasime thabe ’i mesinan"],
];

/**
 * Errata to the second transcription, [as transcribed, as printed], each read on the Karl-May-Gesellschaft's scan of
 * the print where the transcription and the DTA's text of the same print differ (see the header): words it misreads
 * or leaves out, a word it adds (p. 133), and a stray asterisk before a speech (p. 168).
 */
export const KURDISTAN_ERRATA = [
  ["gegen die Verführung dieses Vogels", "gegen die Vorführung dieses Vogels"], // p. 13
  ["Sie meinen, daß ein Kopf", "Sie meinen, daß sein Kopf"], // p. 15
  ["Erlaube, daß wir dir fünfzigtausend", "Erlaube, daß wir die fünfzigtausend"], // p. 32
  ["»Mein Diener hat euch eingeladen.", "»Mein Diener hat euch eingelassen."], // p. 59
  ["jedes endgültige Übereinkommen", "jedes endgültige Uebereinkommen"], // p. 76
  ["Hefi aus Baazoni", "Hesi aus Baazoni", 2], // p. 82
  ["»Sie sieht rot aus und hat", "»Sie sieht rot und hat"], // p. 133
  ["»Buluk Emin, gehe hin", "»Buluk Emini, gehe hin"], // p. 154
  ["*»Emir, der Kuran sagt:", "»Emir, der Kuran sagt:"], // p. 168
  ["da ein Medah[73] eingeladen wurde", "da ein Medah[73] eingelassen wurde"], // p. 227
  ["Ich dürste danach", "Ich dürfte danach"], // p. 235
  ["und der --« dich ihm beschreiben. ›Er ist's!‹", "und der Mutesselim mußte dich ihm beschreiben. »Er ist's!«"], // p. 273
  ["»Vom Anadoli Kasi Askeri?«", "»Vom Anatoli Kasi Askeri?«"], // p. 285
  ["das Siegel des Anadoli Kasi", "das Siegel des Anatoli Kasi"], // p. 289
  ["Der Araber. Der Anadoli", "Der Araber. Der Anatoli"], // p. 289
  ["unbemerkt den Gefängnisschlüssel", "unbemerkt den Gefängnißschlüssel"], // p. 293
  ["beruhigen. Der Anadoli", "beruhigen. Der Anatoli"], // p. 297
  ["was ich dem Anadoli", "was ich dem Anatoli"], // p. 353
  ["Bericht an den Anadoli", "Bericht an den Anatoli"], // p. 356
  ["Und die, die sind nicht gut!", "Und die, die ist nicht gut!"], // p. 366
  ["der räuberischen Streitereien", "der räuberischen Streifereien"], // p. 376
  ["Als augenblickliche Betätigung", "Als augenblickliche Bestätigung"], // p. 407
  ["Ich gab ihm einen ausführliche Bericht", "Ich gab ihm einen ausführlichen Bericht"], // p. 428
  ["drei aus Lehm ausgeführt", "drei aus Lehm aufgeführt"], // p. 466
  ["die aus Leff[155] gearbeitete Stricke", "die aus Leff[155] gearbeiteten Stricke"], // p. 608
  ["Ich bin kein Türke", "Ich bin ein Türke"], // p. 618
  ["selbst dem gründlichen Garderobekenner", "selbst dem gründlichsten Garderobekenner"], // p. 625
  ["keine Zeit.« Er schritt hinaus", "keine Zeit.« Es schritt hinaus"], // p. 627
];

/**
 * The print's capitals Ae, Oe and Ue, which the first transcription sets as Ä, Ö and Ü (its note says so): the print
 * has no capital with an umlaut ("Aegyptens", p. 9), as the second transcription and the DTA's text of Band II keep it.
 */
const printUmlauts = (text) => text.replace(/[ÄÖÜ]/g, (capital) => ({ Ä: "Ae", Ö: "Oe", Ü: "Ue" })[capital]);

/** The two volumes: their Gutenberg files, pins, chapters and how each transcription is read. */
export const VOLUMES = [
  {
    title: "Durch Wüste und Harem",
    gutenberg: 29336,
    sha256: "0e78e190da76996f75b62c3b1b78fc1308a59327c9218644bd8dedca32f988ba",
    titles: ["Ein Todesritt", "Vor Gericht", "Im Harem", "Eine Entführung", "Abu-Seïf", "Wieder frei", "In Mekka", "Am Tigris", "Auf Kundschaft", "Der Sieg", "Bei den Teufelsanbetern", "Das große Fest"],
    // Marks the print sets that grouping cannot pair, which stay as printed, not tracked (printUnits' `untracked`): the
    // two lines of a soldiers' song quoted inside a speech in "Eine Entführung", each opened with „ as old prints quote
    // verse line by line, the speech closed with the song's last mark; and the paragraph that ends the Kurd's tale in
    // "Das große Fest", whose paragraphs the print never reopens, which closes the tale's doubled marks.
    untracked: ["„Ich glaub’, es ist — — —“", "so lange die Erde steht.““"],
    spec: {
      start: "Erstes Kapitel.",
      end: "Druck der Hoffmann'schen Buchdruckerei in Stuttgart.",
      // May's footnotes, each a block of its own under the paragraph that calls it.
      notes: /^\[\d+\] /,
      anchors: /\[\d+\]/g,
      marks: "_#",
      errata: [...NORMALIZED, ...DOUBLED, ...APOSTROPHES, ...WUESTE_ERRATA],
      typography: (text) => printUmlauts(printMarks(text, { singles: "'" })),
    },
  },
  {
    title: "Durchs wilde Kurdistan",
    gutenberg: 76382,
    sha256: "ba7fdf4d4d8f75e7d2ff97e995595cc6eec33af3dbd75acca95574ffbd11b078",
    titles: ["Der Opfertod des Heiligen", "Dojan", "In der Festung", "Aus der Festung", "Unter Bluträchern", "Bären- und Menschenjagd", "Der Geist der Höhle"],
    untracked: [],
    spec: {
      start: "Erstes Kapitel.",
      // May's footnotes, which the transcription gathers after the text.
      end: "Fußnoten:",
      anchors: /\[\d+\]/g,
      marks: "+~",
      errata: KURDISTAN_ERRATA,
      typography: (text) => printMarks(text, { singles: "><›‹" }),
    },
  },
];

/** A volume's chapter labels: "Erstes Kapitel, Ein Todesritt" … */
export const labelsOf = (volume) => volume.titles.map((title, i) => `${ORDINALS[i]} Kapitel, ${title}`);

/** Volume `v` (0 or 1) as sections [{ label, scenes }] (readPrint). */
export function readVolume(text, v) {
  const volume = VOLUMES[v];
  const labels = labelsOf(volume);
  return readPrint(text, {
    what: `${ID} (${volume.title})`,
    headings: volume.titles.map((title, i) => ({ lines: [`${ORDINALS[i]} Kapitel.`, `${title}.`], label: labels[i] })),
    ...volume.spec,
  });
}

export default {
  id: ID,
  title: "Durch die Wüste und Durchs wilde Kurdistan",
  englishTitle: "In the Desert and Through Wild Kurdistan (The Orient Cycle, I–II)",
  language: "de",
  author: "Karl May",
  category: "novels",
  yearLabel: "1892",
  description:
    "Die ersten zwei Bände von Karl Mays Orientzyklus, „Durch Wüste und Harem“ und „Durchs wilde Kurdistan“: der Ich-Erzähler Kara Ben Nemsi reitet mit seinem Diener Hadschi Halef Omar durch die Sahara, Ägypten und Arabien zu den Haddedihn am Tigris und zieht mit ihnen und den Dschesidi in die Berge Kurdistans.",
  books: VOLUMES.map((volume, v) => ({
    title: volume.title,
    load: (helpers) => gutenbergText(helpers, volume.gutenberg, volume.sha256),
    units: (text, helpers) => printUnits(readVolume(text, v), helpers, `${ID} (${volume.title})`, { untracked: volume.untracked }),
  })),
};

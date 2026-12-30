// Der Zauberberg, Thomas Mann (1875–1955): the novel in its first edition, Berlin: S. Fischer, 1924 ("Erste bis zehnte
// Auflage", in two volumes, in the series of his Gesammelte Werke), out in November 1924.
//
// Source: Project Gutenberg #65661 (Erster Band) and #65662 (Zweiter Band), both released 21 June 2021, produced by
// Jens Sadowski and the Online Distributed Proofreading Team from the page images of that edition, the files the build
// fetches from Gutenberg's mirror (cache/epub/<id>/pg<id>.txt) and caches as .cache/gutenberg/65661.txt and 65662.txt,
// each pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). Edition: the first edition is the
// text people know, and Mann's later changes to it are few; it is the only proofread transcription of an old printing
// of the novel. The transcribers mended obvious misprints silently, made the spelling of the names that recur the same
// throughout, and list their other changes, some made with the help of later printings, at the end of each volume
// (each place as printed and as changed). Mann died in 1955: the novel is public domain in Germany from 2026, and in
// the US, published in 1924.
//
// Cleaning, typography only (`printed` in buddenbrooks.mjs, the reader shared with Mann's other works): the
// transcribers' marks for the print's italics (_…_) go. The quotation marks („…“, ‚…‘ inside them, and the »…«
// Clawdia's French sets inside a quotation), the dash (–, set between spaces) and the apostrophe (’) are kept as keyed.
//
// Left out: the title pages of both volumes, the closing "Finis operis", the note on the copies printed on rag paper,
// the printer's lines, and the transcribers' notes and lists. Mann's own "Vorsatz", which opens the novel, is kept.
//
// Books and sections: the two volumes, as printed ("Erster Band": the Vorsatz and the first five chapters; "Zweiter
// Band": the sixth and seventh), each section a chapter's part under its title, cited "Erstes Kapitel, Ankunft"; the
// Vorsatz is a section of its own. The print parts the scenes of three parts ("Er versucht sich in französischer
// Konversation", "Operationes spirituales", "Der Donnerschlag") with a row of asterisks: each is a scene break, and the
// passage after it opens after a hard break (`breakBefore`), which no merge crosses. The verse quoted in the text (the
// songs Hans Castorp sings, the lines of Faust at the Walpurgisnacht, the arias of the gramophone records, the
// Lindenbaum) is set on its lines, as printed (`setApart` of VOLUMES), and so is the title of the Polish protocol
// ("Protokoll"); the three numbered points of the Polish declaration the print sets apart are prose.
//
// Passages: each part grouped scene by scene with mannUnits (buddenbrooks.mjs: groupBlocks, which cuts a sentence
// longer than a card at its clauses, after a comma where no ; or : will do, joins a fragment too short for a passage to
// a neighbour, closes and reopens a quotation a passage cuts, and reads every passage back against the text, so that
// nothing is left out). The dash Mann sets after a comma (", – nicht um seinetwillen"), some 1,400 times, is a pause
// and sets no aside apart (PAUSE in buddenbrooks.mjs), so a period longer than a card may be cut between two of them;
// his longest periods, with no ; or : outside an aside, are cut at a comma (CUT_LIMIT). The print opens each paragraph
// of the Polish declaration's points with ‚ again and closes the quotation only after the last (SINGLES): their single
// marks are left as printed, untracked.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { mannUnits, readGutenberg } from "./buddenbrooks.mjs";
import { ORDINALS } from "./effi-briest.mjs";

const ID = "der-zauberberg";

/** A chapter's heading, "Erstes Kapitel" … "Siebentes Kapitel". */
const chapter = (n) => `${ORDINALS[n - 1]} Kapitel`;

/**
 * The headings of a volume's sections, in order: a chapter's number and the title of its first part, then the titles
 * of the parts, as printed (two lines for one title); a part's label is its chapter's heading and its title.
 */
function headings(chapters, book) {
  return chapters.flatMap(([n, titles]) =>
    titles.map((title, i) => {
      const lines = Array.isArray(title) ? title : [title];
      const label = lines.join(" ").replaceAll("_", "");
      return { lines: i === 0 && n ? [chapter(n), ...lines] : lines, label: n ? `${chapter(n)}, ${label}` : label, book };
    }),
  );
}

/** The volumes: their Gutenberg files, pins, sections, scene breaks, ends and the blocks they set apart. */
export const VOLUMES = [
  {
    title: "Erster Band",
    gutenberg: 65661,
    sha256: "744006eb20ad2119672f1935fd550e59c273a070a0fb521723d0edf0553b341f",
    headings: headings(
      [
        [0, ["Vorsatz"]],
        [1, ["Ankunft", "Nr. 34", "Im Restaurant"]],
        [2, ["Von der Taufschale und vom Großvater in zwiefacher Gestalt", "Bei Tienappels. Und von Hans Castorps sittlichem Befinden"]],
        [3, ["Ehrbare Verfinsterung", "Frühstück", "Neckerei. Viatikum. Unterbrochene Heiterkeit", "Satana", "Gedankenschärfe", "Ein Wort zuviel", "Natürlich, ein Frauenzimmer!", "Herr Albin", "Satana macht ehrrührige Vorschläge"]],
        [
          4,
          [
            "Notwendiger Einkauf",
            "Exkurs über den Zeitsinn",
            "Er versucht sich in französischer Konversation",
            "Politisch verdächtig!",
            "Hippe",
            "Analyse",
            "Zweifel und Erwägungen",
            "Tischgespräche",
            ["Aufsteigende Angst. Von den beiden Großvätern und der Kahnfahrt", "im Zwielicht"],
            "Das Thermometer",
          ],
        ],
        [5, ["Ewigkeitssuppe und plötzliche Klarheit", "„Mein Gott, ich sehe!“", "Freiheit", "Launen des Merkur", "Enzyklopädie", "Humaniora", "Forschungen", "Totentanz", "Walpurgisnacht"]],
      ],
      "Erster Band",
    ),
    end: "Druck vom Bibliographischen Institut in Leipzig",
    breaks: 1,
    setApart: new Map([
      ["„Die Barden sollen Lieb und Wein,", "verse"],
      ["„Wie berührt mich wundersam", "verse"],
      ["„Das von deiner Lippe kam", "verse"],
      ["„Ich trage meine Minne", "verse"],
      ["„Da sieh nur, welche bunten Flammen!", "verse"],
      ["„Allein bedenkt! Der Berg ist heute zaubertoll,", "verse"],
      ["„Gesellschaft, wie man wünschen kann.", "verse"],
      ["„Die alte Baubo kommt allein“,", "verse"],
    ]),
  },
  {
    title: "Zweiter Band",
    gutenberg: 65662,
    sha256: "4502ef1693d68e9bc960674f008a8fafca00b5b10f4b3666dfe95e2322ad48e7",
    headings: headings(
      [
        [6, ["Veränderungen", "Noch jemand", "Vom Gottesstaat und von übler Erlösung", "Jähzorn. Und noch etwas ganz Peinliches", "Abgewiesener Angriff", "_Operationes spirituales_", "Schnee", "Als Soldat und brav"]],
        [
          7,
          [
            "Strandspaziergang",
            "Mynheer Peeperkorn",
            "_Vingt et un_",
            "Mynheer Peeperkorn (Des Weiteren)",
            "Mynheer Peeperkorn (Schluß)",
            "Der große Stumpfsinn",
            "Fülle des Wohllauts",
            "Fragwürdigstes",
            "Die große Gereiztheit",
            "Der Donnerschlag",
          ],
        ],
      ],
      "Zweiter Band",
    ),
    end: "_FINIS OPERIS_",
    breaks: 2,
    setApart: new Map([
      ["„O folg uns in felsige Klüfte,", "verse"],
      ["„Offen die Welt – nicht Sorgen drücken;", "verse"],
      ["„Da ich nun verlassen soll", "verse"],
      ["„O Herr des Himmels, hör mein Flehn,", "verse"],
      ["„Und ruft mich Gott zu Himmelshöhn,", "verse"],
      ["‚1. Unter Zugrundelegung des von einer Partei abgefaßten Protokolls", "prose"],
      ["‚2. ziehen die Unterzeichneten die aus Obigem sich ergebenden", "prose"],
      ["‚3. Dieselben erachten für ihre Person als unzulässig, gegen einen", "prose"],
      ["„Protokoll", "lines"],
      ["„Ich schnitt in seine Rinde", "verse"],
      ["„Und sei–ne Zweige rau–uschten,", "verse"],
    ]),
  },
];

/**
 * The paragraphs whose single quotation marks stay untracked (mannUnits' `singles`): the Polish declaration's first two
 * points, which open the quotation of the points with ‚ again and close it only after the third.
 */
export const SINGLES = ["‚1. Unter Zugrundelegung", "‚2. ziehen die Unterzeichneten"];

/**
 * The share of the passages as cut that may end inside a sentence (the corpus tests' limit for this work): Mann's
 * periods longer than a card with no ; or : outside an aside are cut at a comma, 55 of the 6,949 passages (0.79%).
 */
export const CUT_LIMIT = 0.0085;
/**
 * The share of the passages as cut that may open in lower case: the clause after such a cut, or after the semicolon or
 * colon a longer period is cut at, goes on in lower case, as does the prose after a verse quoted inside a sentence
 * ("sang sie anfangs leise…"): 105 of the 6,949 (1.51%).
 */
export const START_LIMIT = 0.016;

/** One volume as sections [{ label, book, scenes }] (readGutenberg), from its Gutenberg file's text. */
export const readVolume = (text, volume) =>
  readGutenberg(text, { what: `${ID}: ${volume.title}`, headings: volume.headings, end: volume.end, setApart: volume.setApart, breaks: volume.breaks });

export default {
  id: ID,
  title: "Der Zauberberg",
  englishTitle: "The Magic Mountain",
  language: "de",
  author: "Thomas Mann",
  category: "novels",
  yearLabel: "1924",
  description:
    "Der junge Hamburger Hans Castorp besucht seinen Vetter Joachim in einem Lungensanatorium bei Davos, bleibt sieben Jahre, verliebt sich in Clawdia Chauchat, lauscht den Streitgesprächen Settembrinis und Naphtas und kehrt erst mit dem Ausbruch des Weltkriegs ins Flachland zurück.",
  books: VOLUMES.map((volume) => ({
    title: volume.title,
    load: (helpers) => gutenbergText(helpers, volume.gutenberg, volume.sha256),
    units: (text, helpers) => {
      const units = mannUnits(readVolume(text, volume), helpers, { what: `${ID}: ${volume.title}`, style: "low", singles: volume.gutenberg === 65662 ? SINGLES : [] });
      console.log(`${ID}: ${volume.title}: ${units.length} passages`);
      return units;
    },
  })),
};

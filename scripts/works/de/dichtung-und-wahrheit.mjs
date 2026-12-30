// Aus meinem Leben. Dichtung und Wahrheit, Johann Wolfgang von Goethe (1749–1832): the three parts Goethe published
// himself, books 1 to 15, in their first editions (Tübingen: Cotta, 1811, 1812 and 1814).
//
// Source: the Deutsches Textarchiv's TEI files goethe_leben01_1811, goethe_leben02_1812 and goethe_leben03_1814 (copy:
// Berlin ZLB), read by OCR and corrected by native speakers to the DTA's rules, from its core-corpus Belletristik ZIP
// of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256; each file is pinned besides (PARTS). The XML is
// CC BY-SA 4.0, credited (`credit`); the text itself is in the public domain.
// Edition: the first editions, Goethe's own printings of the three parts (the Ausgabe letzter Hand of 1829 differs
// little). The fourth part (books 16 to 20), which appeared after his death (Cotta, 1833), is left out: its only
// printing of his time is in Fraktur, with no transcription of it, and the corpus reads no Fraktur by OCR; the
// description says the work ends with the third part.
//
// Cleaning: read as die-leiden-des-jungen-werthers.mjs reads Goethe's prose from the DTA (readDta, sectionsOf): the
// German works' spelling rule (ſ becomes s, the small e over a vowel ä, ö or ü, a word broken at a line's end joined),
// the DTA's corrections taken (`<corr>` over `<sic>`); the print's spelling and punctuation stay ("seyn", "Eilftes",
// "Theil", "Mährchen"). The apostrophe is the curved one throughout, and no space stands before a colon, semicolon,
// question or exclamation mark (germanSpacing: "Leidenschaft :" in the print); the hyphen of a compound, which the print
// sets with a space on each side ("Sanct - Gallen - Thor", "Territorial - und"), or the transcription keys as an en dash
// ("Johannis– und"), is a hyphen, set against its words. The rhymes of the dialogue in the
// fifteenth book, which the transcription keys as paragraphs, keep their lines (PARTS' `verse`), and the speakers'
// names centred over them ("A.", "B.") are lines of their own. Where the reading of a line's end or a page's break goes
// wrong, the TEI file is put right before it is read (PARTS' fixes): the half of a word broken at a line's end that the
// transcription leaves out ("Prü-fungen"), a hyphen it leaves out ("lin-ken"), and a paragraph it closes at a page
// break inside a word ("ar-beitete"). Errata (ERRATA), each read on the DTA's page images: the print's slips ("Anlange",
// "Mondschien", "Verganggenheit", "Verhälnissen", "Bewußseyn", "unserr", "physichen") and the transcription's, letters
// Fraktur sets alike read as the other (k and t: "Wert" for "Werk"; l and i: "Veriangen", "hieit", "fieißig",
// "Corneilie’s", "unbegreifiiche"; f and long s: "Profe", "Gesäß", "füßen", "Standhastigkeit"; n and u, r and v, e
// and c: "ersteru", "ror", "Lueifer"), and letters left out or added ("au sie", "freundlch", "Auam", "sckicken"); commas keyed as the low single quotation
// mark they look like, a quotation the print closes with a single mark (“ for ’), and a closing mark keyed straight. The
// words that a reading of Fraktur might confuse were found by swapping the letters it sets alike, and by the words one
// letter from a common one, against a word list of the DTA's other eighteenth- and nineteenth-century novels, and each
// was read on the scan.
//
// Line breaks (scripts/works/de/_line-breaks.mjs): a "ck" the print breaks at a line's end as "k-k" is spelt as it
// spells it within a line ("wak-" / "kere": "wackere"; ckAtBreaks), and a word broken there before "noch" or "wie" that
// is one word is read as one ("den-" / "noch": "dennoch"; wordsAtBreaks).
//
// The mottos Goethe set on the title pages of the three parts open them, each a line of its own before the first
// paragraph of its part: the first part's Greek as the title page prints it, with its accents and breathings, which
// the transcription leaves out ("Ὁ μὴ δαρεὶς ἄνθρωπος οὐ παιδεύεται.", read on the scan); the second's "Was man in der
// Jugend wünscht, hat man im Alter die Fülle."; the third's "Es ist dafür gesorgt, daß die Bäume nicht in den Himmel
// wachsen." Left out: the rest of the title pages. The DTA's copy of the first part lacks two pages, the first book's
// half-title and its blank back (a gap the transcription records); no text is lost with them. The work has no notes or
// apparatus, and nothing of its text is left out.
//
// Sections: Goethe's preface, which the print sets without a heading, opening with the words "Als Vorwort" ("Vorwort");
// then the fifteen books as the print heads them, with their parts, "Erster Theil, Erstes Buch" to "Dritter Theil,
// Funfzehntes Buch". The fairy tale Goethe tells in the second book is set under its heading ("Der neue Paris,
// Knabenmährchen."), a line of its own after a break, and the book goes on after it.
//
// Passages: each book grouped scene by scene with groupBlocks, as Werther's letters are (sectionUnits): long sentences
// cut at their clauses, verse kept in its lines, nothing left out, repeated or changed, a heading or a motto joined to
// the text after it. A scene ends at a printed rule between two paragraphs, which the DTA marks, and before the tale's
// heading; the passage after a break opens after a hard break (`breakBefore`), which no merge crosses. This print sets
// a blank line between every two paragraphs, and measuring the gaps between the lines of every page image found no
// wider space that would mark a scene the DTA does not record.

import { dtaTei, normalizeDta, sections } from "./_dta.mjs";
import { curlyApostrophes, errataFor, germanSpacing, label, readDta, scenesOf, sectionUnits, sectionsOf } from "./die-leiden-des-jungen-werthers.mjs";

const ID = "dichtung-und-wahrheit";

/** The Greek motto of the first part as its title page prints it, accents and breathings (see the header). */
const GREEK_MOTTO = "Ὁ μὴ δαρεὶς ἄνθρωπος οὐ παιδεύεται.";

/** The three parts: their TEI files and digests, and the fixes each needs in its TEI file (see the header). */
export const PARTS = [
  {
    title: "Erster Theil",
    dirName: "goethe_leben01_1811",
    sha256: "14f233dbe837af3760ee1f9c3dd3461102e8b7a44b289bf657c58bd5f5f3ccaf",
    // The two pages the DTA's copy lacks are the first book's half-title and its blank back.
    gaps: 1,
    fixes: [
      ["Ὁ μη δαρεις ανϑρωπος ου παιδευεται.", GREEK_MOTTO],
      // A word broken at a line's end whose hyphen the transcription leaves out ("lin-ken", p. 294).
      ["zur lin<lb/>\nken Seite", "zur lin¬<lb/>\nken Seite"],
    ],
  },
  {
    title: "Zweyter Theil",
    dirName: "goethe_leben02_1812",
    sha256: "3728026b10ae7f8e1564a37294f523cf7fac81ab66cc39669f96cce14a0922e1",
    // The first half of a word broken at a line's end, which the transcription leaves out ("Prü-fungen", p. 192).
    fixes: [["den ſeltſamſten<lb/>\nfungen durch", "den ſeltſamſten Pruͤ¬<lb/>\nfungen durch"]],
  },
  {
    title: "Dritter Theil",
    dirName: "goethe_leben03_1814",
    sha256: "5e653571064590dcf219ae1fa6da524d752a98045c0b84cf4149b8ffb5729380",
    // A paragraph the transcription closes at a page break, inside the word "arbeitete".
    fixes: [["verknuͤpfte, ar¬<lb/>\n</p> <p>\n<pb n=\"243\"", "verknuͤpfte, ar¬<lb/>\n<pb n=\"243\""]],
    // The rhymes of the dialogue in the fifteenth book, which the DTA keys as paragraphs.
    verse: ["So wie ich bin", "Was willst du dich", "Willst du die Noth", "Wenn der Redner", "Hat einer Knechtschaft", "Wer sich in Fürsten", "Wenn dir der Waizen", "Und blüht der Waizen", "Wer ganz will", "Du willst dem Herrscher"],
  },
];

/** The speakers' names the print centres over the dialogue's rhymes, each a line of its own. */
const LINES = new Set(["A.", "B."]);
/** The words the first book opens with: before them, Goethe's preface, which the print sets without a heading. */
const FIRST_BOOK = "Am 28. August 1749";

/** Errata, [as read, as printed or meant, how many times], each read on the DTA's page images (see the header). */
export const ERRATA = [
  // The print's slips: a letter doubled, dropped or misplaced.
  ["große Anlange zum", "große Anlage zum"],
  ["im Mondschien", "im Mondschein"],
  ["die Verganggenheit", "die Vergangenheit"],
  ["irdischen Verhälnissen", "irdischen Verhältnissen"],
  ["vollkommenes Bewußseyn", "vollkommenes Bewußtseyn"],
  ["Schutz unserr Clienten", "Schutz unsrer Clienten"],
  ["in physichen und", "in physischen und"],
  // The transcription's: letters Fraktur sets alike (f and long s, k and t, l and i, n and u, r and v …) read as the
  // other, and a letter left out or added.
  ["guten Jahrezeit", "guten Jahrszeit"],
  ["Stachelbeer-Büssche", "Stachelbeer-Büsche"],
  ["in’s Weite und Breile", "in’s Weite und Breite"],
  ["Corneilie’s", "Corneille’s"],
  ["diese Feyerlichkelt", "diese Feyerlichkeit"],
  ["mit Lueifer", "mit Lucifer"],
  ["Logik noch Metaphysit", "Logik noch Metaphysik"],
  ["fliegende Nöthe", "fliegende Röthe"],
  ["diese Profe in", "diese Prose in"],
  ["große Standhastigkeit", "große Standhaftigkeit"],
  ["des Stvls", "des Styls"],
  ["das Veriangen", "das Verlangen"],
  ["Wünsche und Versätze", "Wünsche und Vorsätze"],
  ["jenem Wert besondere", "jenem Werk besondere"],
  ["mein Wert gewesen", "mein Werk gewesen"],
  ["große Wert einzusehen", "große Werk einzusehen"],
  ["mein Wert wie ein", "mein Werk wie ein"],
  ["an dem Werte sehr", "an dem Werke sehr"],
  ["bedeutendsten Werte des", "bedeutendsten Werke des"],
  ["eines solchen Werts", "eines solchen Werks"],
  ["über wertmäßige", "über werkmäßige"],
  ["so lange Zelt als", "so lange Zeit als"],
  ["Schüsseln alie", "Schüsseln alle"],
  ["wirkte nichts au sie", "wirkte nichts auf sie"],
  ["Bedeutende aufsuchem", "Bedeutende aufsuchen"],
  ["ein behagticher", "ein behaglicher"],
  ["Hause dei innern", "Hause die innern"],
  ["des ersteru", "des erstern"],
  ["Rheingegenden fieißig", "Rheingegenden fleißig"],
  ["Strafpredigt hieit", "Strafpredigt hielt"],
  ["was ror und nach", "was vor und nach"],
  ["eine unbegreifiiche", "eine unbegreifliche"],
  ["Schriftstellerey zu verleiben", "Schriftstellerey zu verleiden"],
  ["Wasser im Gesäß", "Wasser im Gefäß"],
  ["die füßen Einzelnheiten", "die süßen Einzelnheiten"],
  ["gut zu sckicken", "gut zu schicken"],
  ["leidenschaftliches Verhälniß", "leidenschaftliches Verhältniß"],
  ["blauen Auam", "blauen Augen"],
  ["auf Krankkeit", "auf Krankheit"],
  ["jene sämmlichen", "jene sämmtlichen"],
  ["folgenden Ursechen", "folgenden Ursachen"],
  ["mich freundlch", "mich freundlich"],
  ["Art, daben aber", "Art, dabey aber"],
  ["mehr ebzuwalten", "mehr obzuwalten"],
  ["sie uneröffnett", "sie uneröffnet"],
  ["so heißhunrgig", "so heißhungrig"],
  ["nicht hundertsältige", "nicht hundertfältige"],
  ["waren lobenswert.", "waren lobenswerth."],
  // Quotation marks: a comma keyed as the low single mark it looks like; a quotation the print opens with „ and closes
  // with a single mark; and a closing mark keyed straight.
  ["vorgelassen wurden‚ da", "vorgelassen wurden, da"],
  ["wenige nur‚ Ihr wißt", "wenige nur, Ihr wißt"],
  ["liebe Kinder!‘ Er befahl", "liebe Kinder!“ Er befahl"],
  ["ist verwerflich.\" Eine", "ist verwerflich.“ Eine"],
];

/** A part's motto, from its title page: the lines of its epigraph as one. */
function motto(xml, what) {
  const found = [...xml.matchAll(/<epigraph>\s*<quote>([\s\S]*?)<\/quote>/g)];
  if (found.length !== 1) throw new Error(`${what}: ${found.length} mottos on the title page`);
  return normalizeDta(found[0][1].replace(/<lb\/>/g, " ").replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
}

/** The work's text as sections [{ label, paragraphs }] in reading order (see the header). */
export function dichtungUndWahrheit(xmls, { errata = ERRATA } = {}) {
  const fixes = errataFor(errata, ID);
  const read = (text) => fixes.apply(germanSpacing(curlyApostrophes(text)));
  const runs = PARTS.flatMap((part, p) => {
    const what = `${ID}: ${part.dirName}`;
    const doc = readDta(xmls[p], { what, sha256: part.sha256, fixes: part.fixes, verse: part.verse, gaps: part.gaps, ck: true });
    const fixed = xmls[p].split(part.fixes[0]?.[0] ?? "\u0000").join(part.fixes[0]?.[1] ?? "\u0000");
    const parts = sections(doc.body).flatMap((run) => {
      if (run.path.length || p !== 0) return [{ ...run, part }];
      // The preface and the first book, which the print parts by the first book's half-title (see the header).
      const at = run.blocks.findIndex((block) => block.text?.startsWith(FIRST_BOOK));
      if (at < 0) throw new Error(`${what}: no "${FIRST_BOOK}"`);
      return [
        { ...run, part, blocks: run.blocks.slice(0, at), preface: true },
        { ...run, part, blocks: run.blocks.slice(at), path: ["Erstes Buch."] },
      ];
    });
    parts[0].motto = motto(fixed, what);
    return parts;
  });
  const labelOf = (run) => {
    if (run.preface) return { label: "Vorwort", heads: run.motto ? [run.motto] : [] };
    const [book, ...heads] = run.path;
    if (!book) return null;
    if (!/^\S+ Buch\.$/.test(book)) throw new Error(`${ID}: a division "${book}" outside the books`);
    return { label: `${run.part.title}, ${label(book)}`, heads: run.motto ? [run.motto, ...heads] : heads };
  };
  const out = sectionsOf(runs, { what: ID, labelOf, read, lines: LINES });
  fixes.check();
  return out;
}

export default {
  id: ID,
  title: "Aus meinem Leben. Dichtung und Wahrheit",
  englishTitle: "From My Life: Poetry and Truth",
  language: "de",
  author: "Johann Wolfgang von Goethe",
  category: "memoirs-letters",
  yearLabel: "1811–1814",
  description: "Goethe erzählt sein Leben von der Geburt in Frankfurt 1749 über die Kaiserkrönung, das Studium in Leipzig und Straßburg, Friederike in Sesenheim und den Sommer in Wetzlar bis zu Götz und Werther, in den drei Teilen, die er selbst herausgab, ohne den nachgelassenen vierten.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${PARTS[0].dirName}` },
  books: [
    {
      title: "Aus meinem Leben. Dichtung und Wahrheit",
      load: () => Promise.all(PARTS.map((part) => dtaTei("kernBelletristik", part.dirName))),
      units: (xmls, helpers) => {
        const units = dichtungUndWahrheit(xmls).flatMap(({ label: section, paragraphs }) =>
          sectionUnits(scenesOf(paragraphs, `${ID}: ${section}`), helpers, { section, what: ID, quoteStyle: "low" }),
        );
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

// Wanderungen durch die Mark Brandenburg, Theodor Fontane (1819–1898): the travel sketches of the Mark, published by
// Wilhelm Hertz, Berlin, in four volumes from 1862 to 1882 (a fifth, "Fünf Schlösser", followed in 1889), in the first
// editions of the four volumes: [Erster Theil] (Die Grafschaft Ruppin. Der Barnim. Der Teltow), 1862; Zweiter Theil,
// Das Oderland. Barnim. Lebus, 1863; Dritter Theil, Ost-Havelland. Die Landschaft um Spandau, Potsdam, Brandenburg,
// 1873; Vierter Theil, Spreeland. Beeskow-Storkow und Barnim-Teltow, 1882.
//
// Source: the Deutsches Textarchiv's TEI files fontane_brandenburg01_1862, fontane_brandenburg02_1863,
// fontane_brandenburg03_1873 and fontane_brandenburg04_1882 (copies: SBB-PK, Tc 2420), read from its core-corpus
// Belletristik ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256, each file pinned besides
// (VOLUMES). The DTA had them keyed twice and compared the two keyings; its XML is CC BY-SA 4.0, credited (`credit`).
//
// Edition, and why: the final text of the four volumes is the "Wohlfeile Ausgabe" of 1892, which Fontane rearranged and
// revised. Its only keyed text is TextGrid's (textgrid:n152.0), Directmedia's keying of the Nymphenburger edition
// (Sämtliche Werke, Bd. 9 ff., München 1959–1975), whose year the rule for a modern printing of the author's text
// allows, but which is not complete, as such a source must be: its conversion kept the text of the lowest divisions
// alone, so that every chapter that has sub-chapters lost what the print sets before the first of them (all 88 such
// divisions are empty in its TEI). Read against Gutenberg's #47311 (the Wohlfeile Ausgabe's third volume, Cotta 1920),
// the third volume alone lacks about 7,500 words so (the openings of Kloster Chorin, Der Brieselang, Schloß
// Oranienburg, Fahrland, Die Fahrlander Chronik, Paretz, Caput, Die Werderschen), and the first, read against the 1892
// print, the opening of Garz; its words depart from the 1892 print besides ("im Gegensatz" for "im Gegensatze", "um's
// Jahr 1870" for "um's Jahr 70"). The 1892 printing and its reprints are in Fraktur, which no work here reads by OCR,
// so the work is the first editions of the four volumes, which the DTA transcribed; they are Fontane's own text as he
// first published it. "Fünf Schlösser" (1889) is not in this work: the DTA has no transcription of it and its prints
// are in Fraktur too; TextGrid's keying of it, from the same conversion and in the modern printing's spelling, is not
// set beside first editions.
//
// Each chapter once: the fourth volume, Fontane's preface says, takes up older chapters "einer eingehenden Umarbeitung
// unterzogen": eleven of the first volume (Buch, Blumberg, Werneuchen, Schloß Coepenick, Die Müggelsberge, Der
// Müggelsee, Klein-Machenow, Geist von Beeren, Löwenbruch, Schloß Beuthen, Saalow), four of the second (Königs-
// Wusterhausen, Teupitz, Mittenwalde, Kienbaum) and four of the third (Saarmund und die Nutheburgen, Blankensee,
// Trebbin, Friedrichsfelde with Woltersdorf). Printed twice, they would put two versions of one passage in a round; so
// they are left out of the earlier volumes (VOLUMES' `left`) and read in the fourth, the later version, nearer
// Fontane's final text. Each pair was found by the text the two share.
//
// The transcription, measured: eight pages drawn at random from the four volumes (about 2,200 words) read against the
// DTA's page images, word by word, mark by mark, showed no departure from the print. Errata (VOLUMES' `errata`, 78
// places): 69 slips that make no word, found by swapping the letters Fraktur sets alike against a word list of the
// DTA's core corpus and by the words no other text of it has, each read in its context, as a whole word, and about
// thirty on the page images; some are the transcription's ("zn halten", "zu halteu", "Muhen" for the print's "Mühen",
// "Schlußbäuden", "entlätzt"), many the print's own, which the DTA keys as printed ("totzdem", "entrellte", "theis",
// "Kamf", "Reisegefährter", "der Kirche ngüter", "schwerlich Gocken"); either way the word the print means. A form the
// print spells its own way stays ("charakterischen", "geradlienig", "sympatisch", "parâitre" in Frederick's French, the
// epitaph's "ubwunden"). Quotation marks the print leaves out (the close of Poellnitz's account before "so fährt unsere
// Quelle fort", the opening of the inscription on Prince August Wilhelm's urn, the close of the inscription on
// Schmidt's cross), the broken mark it sets before "Gedichte", the quotation it opens in roman type and closes in
// Fraktur ("»Pardonnez, mon cher Katte! …“", opened as German opens it), and Winterfeldt's words, which it nests in „
// inside Schwerin's „ and closes with one mark for both (set as ‚…‘, as German nests a quotation), each read on the
// page image; a word the print breaks at a line's end without its hyphen ("Klein und be deutungslos", vol. 4, p. 100);
// and the short dash at the end of a line of verse (below). Fixes in the TEI (VOLUMES' `fixes`), each read
// on the page images: four headings the transcription misreads ("Meissagung", "Beloedère", "Kurfürst in", "Rhetra
// Arkona"); the gaps it leaves where the print sets the Thaler sign (as "Thlr.", the abbreviation the print writes in
// its text) or where a page is torn ("ragten", "überall"); the Greek capital the print draws in the text with its
// points lettered ("eines griechischen Ω", without the letters, which belong to the drawing); the "oder" of a double
// title, which the transcription keys as a paragraph; and the asterism between the two verses over Blumberg, which it
// keys as a rule.
//
// Cleaning, by the DTA reader (_dta.mjs) and the reader of gedanken-und-erinnerungen.mjs (textReader): ſ becomes s, the
// small e over a vowel ä, ö or ü, a word broken at a line's end is joined; the print's spelling and punctuation stay
// ("Heimath", "Thurm", "Coepenick", "giebt", "See’s"), and so do the verse, letters, documents and inscriptions Fontane
// quotes, in German, Low German, French and Latin, as he gives them. The low single quotation mark the transcription
// keys as a comma is the mark again; the print's apostrophe is the curved one; a space the transcription keys before a
// stop goes. The notes go before the text is read (withoutNotes, which takes a note holding a note out whole): the
// footnotes and the notes each volume gathers at its end ("Anmerkungen"), Fontane's own, as the notes of every work
// are. The print's roman guillemets round the French and Latin words it quotes stay (»Condé aux lignes de Fribourg;«),
// and its short dash at a line's end, which the transcription keys as a figure dash, is the short dash.
//
// Left out: the title pages, the imprints, the tables of contents, the notes, the two sketches of the Oder's course in
// the second volume and the plan of the positions at Großbeeren in the fourth, and the chapters the fourth volume
// prints again (above).
//
// Books and sections: the four volumes are the books, by the titles of their title pages (the first, which has none, by
// its three parts). Each chapter is cited by its heading, as printed, and each part of it under a heading of its own by
// that heading after the chapter's, joined with a comma ("Neu-Ruppin, 2. Die Grafen von Ruppin"; "Kloster Lehnin, 2.
// Die Aebte von Lehnin, Abt Arnold. (Etwa von 1456—1467.)"), without the headings of the parts a volume groups its
// chapters under (VOLUMES' `parts`: the first volume's Grafschaft Ruppin, Barnim and Teltow, the fourth's eight); a
// heading the DTA supplies from the table of contents, in brackets, is the label without them. The prefaces of the
// first and fourth volumes ("Vorwort"), the poem the third opens with ("Havelland") and the fourth's "Schlußwort" are
// sections of their own. The print sets a rule after each chapter and, inside one, between the parts it does not head:
// a scene break, and the passage after it opens after a hard break (`breakBefore`), which no merge crosses.
//
// Mottoes and verse: the mottoes over the chapters keep their lines, the author's name under the last, never parted
// from it; a run that holds a motto alone goes with the part it heads. A line the print sets over two in its narrow
// measure is one again (verseLines: a line that opens in lower case carries on the line before, but those LINES names,
// and those TURNOVERS names that open with a capital), and a word broken at a line's end in verse is one word. Lists
// keep their items on lines of their own, and so do the paragraphs the print sets apart (right, centred or indented:
// signatures, captions, the "Th. F." under the prefaces) and the datelines the transcription keys as paragraphs
// (VOLUMES' `datelines`); a letter's close is kept on one card with the signature under it (keepTogether).
//
// Passages: each section grouped by chapterUnits (gedanken-und-erinnerungen.mjs), which groups with sectionUnits
// (die-elixiere-des-teufels.mjs: groupBlocks, which cuts a sentence longer than a card at its clauses, after a comma
// where no ; or : will do, keeps a line of verse whole, joins a fragment too short for a passage to a neighbour, closes
// and reopens a quotation a passage cuts, and reads every passage back against the text, so that nothing is left out).
// Eight of 10,732 passages end inside a period cut at a comma. The abbreviations the text uses end no sentence
// (ABBREVIATIONS); no passage ends on one.

import { pinned } from "../../lib/sources/pin.mjs";
import { dtaTei, sections, teiDocument } from "./_dta.mjs";
import { wordsAtBreaks } from "./_line-breaks.mjs";
import { BREAK, fixTei, headingLabel, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { chapterUnits, keepTogether, textReader } from "./gedanken-und-erinnerungen.mjs";

const ID = "wanderungen-durch-die-mark-brandenburg";

/**
 * The four volumes: their books' titles, their TEI files and digests (pinned besides the ZIP's), the fixes made in the
 * TEI, the errata made in the text as read, the typographic changes expected (textReader), the spaces and stops a note
 * taken out leaves (withoutNotes), how many mottoes (mottoes) and paragraphs set apart (setApart) each holds, how many
 * verse lines and words are joined (verseLines), the headings of the parts each volume groups its chapters under, which
 * the labels leave out, the chapters left out because the fourth volume prints them again, revised (see the header),
 * and the datelines set on lines of their own.
 */
export const VOLUMES = [
  {
    title: "Die Grafschaft Ruppin. Der Barnim. Der Teltow",
    dirName: "fontane_brandenburg01_1862",
    sha256: "21f6c79e1ca5cc1ca03e1570f93d9d8e2018fbf8802bb73628128e2b9106a737",
    fixes: [
      // The chapter's double title, "Zwischen Boberow-Wald und Huvenow-See oder Der Rheinsberger Hof von 1786 — 1802"
      // (p. 111), whose "oder" the transcription keys as a paragraph between the two headings: part of the heading.
      ['Huvenow-See</hi>           </head>           <lb/>\n<p>             <hi rendition="#c">oder</hi>           </p>', 'Huvenow-See</hi> oder</head>'],
      // The print's Thaler sign (pp. 60, 79), which the transcription leaves as a gap: the abbreviation the print
      // writes for the coin in its text ("100 Thlr."), each read on the page image.
      ['nur 300 <gap unit="chars" quantity="1"/>;', "nur 300 Thlr.;"],
      ['auf 195 <gap unit="chars" quantity="1"/> 22', "auf 195 Thlr. 22"],
      ['mit 195 <gap unit="chars" quantity="1"/> war', "mit 195 Thlr. war"],
    ],
    errata: [
      // The quotation the print opens with the roman guillemet before the French words and closes in Fraktur (p. 336),
      // opened as German opens it, so that its marks pair.
      ["»Pardonnez, mon cher Katte!", "„Pardonnez, mon cher Katte!"],
      // Quotation marks the print leaves out, each read on the page image: the close of the first quotation from
      // Poellnitz, which Fontane's comment follows before "so fährt unsere Quelle fort" (p. 221), and the opening mark
      // of the inscription on the urn (p. 229).
      ["Herzog von Mecklenburg-Schwerin (Friedrich Wilhelm). Diese", "Herzog von Mecklenburg-Schwerin (Friedrich Wilhelm).“ Diese"],
      ["und darunter: August Gullielm,", "und darunter: „August Gullielm,"],
      // Winterfeldt's words inside Schwerin's account, which the print sets in „ inside „ and closes with one mark for
      // both before "so fährt Graf Schwerin fort" (p. 227): set as German sets a quotation inside another, ‚…‘.
      ["mußte er sagen: „Sie hätten Alle verdient", "mußte er sagen: ‚Sie hätten Alle verdient"],
      ["auch den Bruder nicht vergesse.“", "auch den Bruder nicht vergesse.‘“"],
      // Slips that make no word, the transcription's or the print's, each read in its context and the doubtful ones on
      // the page images (see the header).
      ["zn halten", "zu halten"],
      ["ungewöhulich", "ungewöhnlich"],
      ["Geure-Maler", "Genre-Maler"],
      ["entrellte", "entrollte"],
      ["Fredersdorff elber", "Fredersdorff selber"],
      ["übverwiegend", "überwiegend"],
      ["Reisegefährter", "Reisegefährte"],
      ["Einrichrichtungen", "Einrichtungen"],
      ["Kriegslaäufte", "Kriegsläufte"],
      ["Altvodern", "Altvordern"],
    ],
    expected: {},
    notes: { spaces: 2 },
    mottoes: 15,
    apart: 18,
    joined: { lines: 8 },
    parts: ["Die Grafschaft Ruppin.", "Der Barnim.", "Der Teltow."],
    left: ["Buch", "Blumberg", "Werneuchen", "Schloß Coepenick", "Die Müggelsberge", "Der Müggelsee", "Klein-Machenow oder Machenow auf dem Sande", "Geist von Beeren", "Löwenbruch", "Schloß Beuthen", "Saalow. (Ein Capitel vom alten Schadow.)"],
    datelines: [],
  },
  {
    title: "Das Oderland. Barnim. Lebus",
    dirName: "fontane_brandenburg02_1863",
    sha256: "b65caf3f4a9bbc6275aaf6fb88fee328aa24d2d1742bd3595cdeb6bc93a38f09",
    fixes: [
      // The Greek capital the print sets in the text as a small drawing with its points lettered (p. 267), which the
      // transcription keys as a formula: the letter, without the letters of the drawing.
      ["griechiſchen <formula/>.", "griechiſchen Ω."],
      // The print's Thaler sign (p. 432), left as a gap: the abbreviation, its stop the sentence's.
      ['lautete: 6000 <gap unit="chars" quantity="1"/>.', "lautete: 6000 Thlr."],
    ],
    errata: [
      // Slips that make no word, the transcription's or the print's (see the header).
      ["zn schildern", "zu schildern"],
      ["einer nenen Nische", "einer neuen Nische"],
      ["Mitschüleru", "Mitschülern"],
      ["die untren Räume", "die untern Räume"],
      ["und Strohdoch", "und Strohdach"],
      ["Das vorligende", "Das vorliegende"],
      ["die östereichische", "die österreichische"],
      ["istehender", "stehender"],
      ["schwerlich Gocken", "schwerlich Glocken"],
      ["Leibmedieus", "Leibmedicus"],
    ],
    expected: {},
    notes: { spaces: 5 },
    mottoes: 33,
    apart: 31,
    joined: { lines: 29, words: 11 },
    parts: [],
    left: ["Königs-Wusterhausen", "Teupitz", "Mittenwalde", "Kienbaum"],
    datelines: ["Cölln a. d. Spree, den 17. Juni 1690."],
  },
  {
    title: "Ost-Havelland. Die Landschaft um Spandau, Potsdam, Brandenburg",
    dirName: "fontane_brandenburg03_1873",
    sha256: "e99d4c34f6e091ea3c27c76538e99de94a91dfa5157e8487eea67e19d8a4352c",
    fixes: [
      // Headings the transcription misreads, each read on the page image: "Rhetra. Arkona." (p. 25), "Die Lehninsche
      // Weissagung" (p. 110), "Das Belvedère" (p. 137) and "Kurfürstin Dorothea", letter-spaced in the print (p. 177).
      ['<hi rendition="#g">Rhetra Arkona.', '<hi rendition="#g">Rhetra. Arkona.'],
      ["Die Lehninſche Meiſſagung.", "Die Lehninſche Weiſſagung."],
      ['Das Beloed<hi rendition="#aq">è</hi>re', 'Das Belved<hi rendition="#aq">è</hi>re'],
      ["Kurfürſt in Dorothea", "Kurfürſtin Dorothea"],
      // Letters the page lost where it is torn (p. 207) or worn (p. 208), which the transcription leaves as gaps, read
      // on the page image: "ragten", "überall".
      ['Kreuze <gap unit="chars" quantity="1"/>agte<gap unit="chars" quantity="1"/>', "Kreuze ragten"],
      ['üb<gap unit="chars" quantity="2"/>all', "überall"],
    ],
    errata: [
      // Slips that make no word, the transcription's or the print's (see the header).
      ["Her zn diesem", "Her zu diesem"],
      ["ausfindig zn machen", "ausfindig zu machen"],
      ["änßeren", "äußeren"],
      ["unbestreibar", "unbestreitbar"],
      ["hineingenrathen", "hineingerathen"],
      ["diabo lische", "diabolische"],
      ["annährend", "annähernd"],
      ["Patriotimus", "Patriotismus"],
      ["den Aschied", "den Abschied"],
      ["Etagent hurms", "Etagenthurms"],
      // The print's short dash at the end of a line of verse (p. 318), which the transcription keys as a figure dash.
      ["durch die Gassen, ‒", "durch die Gassen, –"],
    ],
    expected: {},
    notes: { spaces: 1 },
    mottoes: 40,
    apart: 30,
    joined: { lines: 15, words: 5 },
    parts: [],
    left: ["Saarmund und die Nutheburgen", "Blankensee", "Trebbin", "Friedrichsfelde"],
    datelines: [],
  },
  {
    title: "Spreeland. Beeskow-Storkow und Barnim-Teltow",
    dirName: "fontane_brandenburg04_1882",
    sha256: "1831619617116cd3e676f752b0363d476460e14c3097ed254e73bfafe396fbf5",
    fixes: [
      // The asterism between the two verses over Blumberg, Fontane's and Canitz's (p. 189), which the transcription
      // keys as a rule: no scene break, but a stanza break between the two.
      ['</l></lg><lb/>\n<milestone rendition="#hr" unit="section"/> <lg><l><hi rendition="#et">Zu <hi rendition="#g">Blumberg</hi>', '</l></lg><lb/>\n<lg><l><hi rendition="#et">Zu <hi rendition="#g">Blumberg</hi>'],
    ],
    errata: [
      // The print's broken opening mark, a single low mark before "Gedichte" (p. 226), which the transcription keys as
      // a comma; and the close of the inscription on the front of Schmidt's cross, which the print leaves out before
      // "Rückseite" (p. 220). Each read on the page image.
      [",Gedichte,“ zweiter Band", "„Gedichte,“ zweiter Band"],
      ["gest. den 26. April 1838. Rückseite:", "gest. den 26. April 1838.“ Rückseite:"],
      // Slips that make no word, the transcription's or the print's (see the header).
      ["aus bem 15.", "aus dem 15."],
      ["zn entnehmen", "zu entnehmen"],
      ["wir hinanf mußten", "wir hinauf mußten"],
      ["zngleich", "zugleich"],
      ["zu halteu", "zu halten"],
      ["immer ueu erworben", "immer neu erworben"],
      ["zu treteu", "zu treten"],
      ["existireu", "existiren"],
      ["Zürückhaltung", "Zurückhaltung"],
      ["Ofsiziers", "Offiziers"],
      ["organisireu", "organisiren"],
      ["Vorahuung", "Vorahnung"],
      ["vätertichen", "väterlichen"],
      ["angekündigte Flinke", "angekündigte Flinte"],
      ["gestorbrn", "gestorben"],
      ["unverheiratyet", "unverheirathet"],
      ["hevorragenden", "hervorragenden"],
      ["totzdem", "trotzdem"],
      ["fortdanerte", "fortdauerte"],
      ["eingenthümlichen", "eigenthümlichen"],
      ["halbwissenchaftliche", "halbwissenschaftliche"],
      ["der Kirche ngüter", "der Kirchengüter"],
      ["Glück und empfig es", "Glück und empfing es"],
      ["gegen dieel be.", "gegen dieselbe."],
      ["Lippe entlätzt", "Lippe entläßt"],
      ["zusammengefugt", "zusammengefügt"],
      ["theis liegen", "theils liegen"],
      ["mittleidslos", "mitleidslos"],
      ["Schlabrendarf", "Schlabrendorf"],
      ["die Muhen und", "die Mühen und"],
      ["Rechtchaffenen", "Rechtschaffenen"],
      ["Spazierngang", "Spaziergang"],
      ["gut-Hollländisch", "gut-Holländisch"],
      ["Schängellinien", "Schlängellinien"],
      ["Geltendmachtung", "Geltendmachung"],
      ["Wilhemsplatze", "Wilhelmsplatze"],
      ["Schlußbäuden", "Schlußbänden"],
      ["Ein erbitterter Kamf", "Ein erbitterter Kampf"],
      ["Zerrenthiu", "Zerrenthin"],
      // A word the print breaks at a line's end without its hyphen (p. 100), read on the page image.
      ["Klein und be deutungslos", "Klein und bedeutungslos"],
    ],
    expected: {},
    notes: { spaces: 1 },
    mottoes: 21,
    apart: 51,
    joined: { lines: 2 },
    parts: ["In den Spreewald.", "Zwischen Spreewald und wendischer Spree.", "Die wendische Spree.", "An der Spree.", "Rechts der Spree.", "Links der Spree.", "Groeben und Siethen.", "An der Nuthe."],
    left: [],
    datelines: ["Berlin, 15. November 1881.", "Berlin, 14. November 1881."],
  },
];

// ── Reading the TEI ───────────────────────────────────────────────────────────────────────────────────────────────

/** U+E0E0 (private use): where a note stood, while what its call leaves behind is put right (withoutNotes). */
const NOTE = "\uE0E0";

/**
 * The TEI without its notes, taken out before the text is read, so that a note holding paragraphs of its own does not
 * part the paragraph it is called in. A note may hold another (a footnote with a note of its own), so each outermost
 * note goes whole. What its call leaves behind is put right, counted in `counts`: the space before or after a call
 * between a word and the stop after it (`spaces`), and the stop after a call that follows a stop of its own (`stops`).
 */
export function withoutNotes(xml, counts) {
  let out = "";
  let at = 0;
  let depth = 0;
  let start = 0;
  for (const m of xml.matchAll(/<note\b[^>]*>|<\/note>/g)) {
    if (m[0] === "</note>") {
      depth--;
      if (depth < 0) throw new Error(`${ID}: a </note> with no note open`);
      if (depth === 0) {
        out += xml.slice(at, start) + NOTE;
        at = m.index + m[0].length;
      }
    } else if (depth++ === 0) start = m.index;
  }
  if (depth) throw new Error(`${ID}: a note left open`);
  out += xml.slice(at);
  return out
    .replace(new RegExp(`(?<=\\.)${NOTE}\\.(?!\\.)`, "g"), () => (counts.stops++, ""))
    .replace(new RegExp(`(\\s*)${NOTE}(\\s*)(?=[.,;:!?)])`, "g"), (_, before, after) => ((before || after) && counts.spaces++, ""))
    .replaceAll(NOTE, "");
}

/**
 * Each motto (`<cit>`: a quotation and, under it, the name of its author) as an `<epigraph>` and a `<byline>`, blocks
 * teiDocument reads by their tags, so that the module can set the author's name under the motto's last line; returns
 * the TEI and how many it set.
 */
export function mottoes(xml) {
  let count = 0;
  const out = xml.replace(/<cit\b[^>]*>([\s\S]*?)<\/cit>/g, (_, inner) => {
    count++;
    const bibl = /<bibl\b[^>]*>([\s\S]*?)<\/bibl>/.exec(inner);
    const quote = bibl ? inner.slice(0, bibl.index) + inner.slice(bibl.index + bibl[0].length) : inner;
    return `<epigraph>${quote}</epigraph>${bibl ? `<byline>${bibl[1]}</byline>` : ""}`;
  });
  // The name under verse the print sets as a motto without marking it one (a <bibl> outside a <cit>).
  return { xml: out.replace(/<bibl\b[^>]*>([\s\S]*?)<\/bibl>/g, (_, name) => (count++, `<byline>${name}</byline>`)), count };
}

/**
 * The paragraphs the print sets apart, whole: right-aligned, centred or indented (a signature, a date, a caption, a
 * subtitle), as `<signed>`, a block teiDocument reads by its tag, for the module to set on a line of its own; returns
 * the TEI and how many it set.
 */
export function setApart(xml) {
  let count = 0;
  const out = xml.replace(/<p>((?:(?!<\/?p\b)[\s\S])*)<\/p>/g, (whole, inner) => {
    const bare = inner.replace(/<lb\/>|<pb\b[^>]*\/>|<fw\b[\s\S]*?<\/fw>/g, "").trim();
    if (!/^<hi rendition="#(?:right|c|et)">[\s\S]*<\/hi>$/.test(bare)) return whole;
    // One <hi> around the whole paragraph, not two side by side.
    const m = /^<hi rendition="#(?:right|c|et)">([\s\S]*)<\/hi>$/.exec(bare);
    let depth = 0;
    for (const tag of m[1].matchAll(/<(\/?)hi\b/g)) {
      depth += tag[1] ? -1 : 1;
      if (depth < 0) return whole;
    }
    count++;
    return `<signed>${inner}</signed>`;
  });
  return { xml: out, count };
}

/** The lines of a motto keep their line breaks; elsewhere a line's end is a space. */
const keptLines = (node, ancestors) => ([node, ...ancestors].some((element) => element.name === "epigraph") ? "keep" : "space");

/**
 * A volume's TEI as read: pinned, its `fixes` made, its notes left out (withoutNotes, the spaces and stops checked
 * against `notes`), a word a line's end breaks before "noch" or "wie" read as one (wordsAtBreaks), its mottoes and its
 * lines set apart marked (mottoes, setApart, each counted), each printed rule a `break` block.
 */
export function readTei(xml, volume) {
  const what = `${ID}: ${volume.dirName}`;
  pinned(xml, volume.sha256, what);
  const counts = { spaces: 0, stops: 0 };
  const noted = withoutNotes(fixTei(xml, volume.fixes, what), counts);
  for (const key of ["spaces", "stops"]) {
    if (counts[key] !== (volume.notes[key] ?? 0)) throw new Error(`${what}: ${counts[key]} ${key} by a note taken out, not ${volume.notes[key] ?? 0}`);
  }
  const cited = mottoes(wordsAtBreaks(noted));
  if (cited.count !== volume.mottoes) throw new Error(`${what}: ${cited.count} mottoes, not ${volume.mottoes}`);
  const apart = setApart(cited.xml);
  if (apart.count !== volume.apart) throw new Error(`${what}: ${apart.count} paragraphs set apart, not ${volume.apart}`);
  return teiDocument(apart.xml, { milestones: "break", lineBreaks: keptLines });
}

// ── Verse and mottoes ─────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Lines of verse as the print means them: a word broken at a line's end ("erschei-" / "nen sehn,") is one word again,
 * and a line that opens in lower case carries on the line before, which the print sets over two in its narrow measure
 * ("Das war ein rasches Reiten vom Rhein bis" / "an den Rhin,"), but for the lines `keep` names by their start (a
 * line of an inscription, a name after "v."), and the lines `turnovers` names (a turnover that opens with a capital,
 * "Fehrbellin."); `counts` counts the words joined (`words`) and the lines (`lines`).
 */
export function verseLines(lines, { keep = [], turnovers = [], counts }) {
  const out = [];
  for (const raw of lines) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    const previous = out.at(-1);
    if (previous !== undefined && /\p{L}-$/u.test(previous) && /^\p{Ll}/u.test(line)) {
      out[out.length - 1] = previous.slice(0, -1) + line;
      counts.words = (counts.words ?? 0) + 1;
    } else if (previous !== undefined && ((/^\p{Ll}/u.test(line) && !keep.some((start) => line.startsWith(start))) || turnovers.includes(line))) {
      out[out.length - 1] = `${previous} ${line}`;
      counts.lines = (counts.lines ?? 0) + 1;
    } else out.push(line);
  }
  return out;
}

/**
 * The lines that open in lower case and are lines of their own, by their start: the lines of an inscription the print
 * sets as it stands on the stone (the epitaph of Prince Henry's obelisk at Rheinsberg, Gundling's at Bornstädt), the
 * verse a sentence of the text runs into (Falkenberg), and a line of an epitaph that opens with "v." (Blankensee).
 */
export const LINES = ["que le vulgaire appelle", "gloire et grandeur,", "mais dont le sage", "welcher von Allen", "wegen seiner", "wegen seines", "die goldnen Sterne zogen.", "v. Schlabrendorff"];

/**
 * The lines that open with a capital and still carry on the line before, which the print sets over two and indents
 * (each read on the page images): a motto's (Oranienburg, Fehrbellin), Frederick's verse letter to Voltaire in both
 * its columns, French and German (Steinhöfel), a line of the prophecy of Lehnin, of a motto at the Pfaueninsel, and of
 * Gundling's epitaph, which the print sets as a paragraph there. Each is the line whole, as keyed.
 */
export const TURNOVERS = ["Treppen", "Schleppen,", "Fehrbellin.", "Freund,", "Schmeichlers", "Newton", "Maron.", "Licht.", "Vieh,", "Geselle!", "Hof-, Kammer-Rath, Präsident der K. Societät der Wissen-"];

/**
 * U+E0A1 (private use): where a motto's last line and the name of its author under it meet while the text is grouped,
 * in place of the line break, so that no passage parts the two; each is a line break again once grouped.
 */
const AUTHOR = "\uE0A1";

/** A unit with each AUTHOR a line break again. */
const authorLines = (unit) => ({ ...unit, text: unit.text.replaceAll(` ${AUTHOR}`, "\n") });

/**
 * The print's guillemets, which it sets round the French and Latin words it quotes in roman type ("»Condé aux lignes
 * de Fribourg;«", the inscription "»Tranquillitati«"), as U+E0B2 and U+E0B3 (private use) while the text is grouped:
 * sectionUnits sets a quotation inside another in » « while it groups, and these, each a few words in one sentence,
 * need no tracking. Each is set back after grouping (unmasked).
 */
const MASK = { "»": "\uE0B2", "«": "\uE0B3" };
const UNMASK = { "\uE0B2": "»", "\uE0B3": "«" };
const masked = (text) => text.replace(/[»«]/g, (mark) => MASK[mark]);
const unmasked = (text) => text.replace(/[\uE0B2\uE0B3]/g, (mark) => UNMASK[mark]);
const maskReading = (reading) => (reading === BREAK ? reading : { ...reading, ...(reading.text !== undefined ? { text: masked(reading.text) } : {}), ...(reading.lines ? { lines: reading.lines.map(masked) } : {}) });
const unmaskUnit = (unit) => ({ ...unit, text: unmasked(unit.text), ...(unit.opens ? { opens: unmasked(unit.opens) } : {}), ...(unit.closes ? { closes: unmasked(unit.closes) } : {}) });

// ── Sections ──────────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * A heading as a label: without its final full stop (headingLabel), but a numeral's, which is an ordinal ("6.", the
 * sixth part of Neu-Ruppin), and without the brackets the DTA sets round a heading it supplies from the table of
 * contents.
 */
const label = (heading) => {
  const bare = heading.replace(/^\[(.*)\]$/s, "$1");
  return /^\d+\.$/.test(bare) ? bare : headingLabel(bare);
};

/**
 * A volume's sections [{ label, readings }] in reading order: its preface (or the poem the third volume opens with),
 * each chapter, and each part of a chapter under a heading of its own, with their paragraphs, verse, mottoes, lists and
 * lines set apart, its `datelines` on lines of their own, and the printed rules (BREAK), as scenesOf reads them. A run
 * that holds a motto alone goes with the run after it, which the motto heads. The notes at the volume's end
 * ("Anmerkungen"), the tables of contents, the imprints and the chapters `left` are left out.
 */
export function readVolume(xml, volume, joinedCounts = {}) {
  const datelines = new Map();
  const what = `${ID}: ${volume.dirName}`;
  const doc = readTei(xml, volume);
  const text = textReader({ what, errata: volume.errata, expected: volume.expected });
  const parts = new Set(volume.parts);
  const left = new Map(volume.left.map((chapter) => [chapter, 0]));
  const out = [];
  let carried = [];
  const read = (where) => (block) => {
    if (block.kind === "break") return BREAK;
    const within = block.within?.join("/") ?? "";
    if (within === "epigraph" && (block.kind === "p" || block.kind === "lg")) {
      const raw = block.kind === "lg" ? block.lines : block.text.split("\n");
      return { lines: verseLines(raw.map(text.read), { keep: LINES, turnovers: TURNOVERS, counts: joinedCounts }), motto: true };
    }
    if (block.kind === "p" && block.tag === "byline" && !within) return { author: text.read(block.text) };
    if (block.kind === "p" && block.tag === "signed" && !within) return { text: text.read(block.text), line: true };
    if (block.kind === "p" && block.tag === "item" && /^list(?:\/list)?$/.test(within)) return { text: text.read(block.text), line: true };
    if (block.kind === "p" && block.tag === "p" && within === "list/list/trailer") return { text: text.read(block.text), line: true };
    if (block.kind === "p" && (block.tag === "p" || !block.tag) && !within) {
      const read = text.read(block.text);
      if (volume.datelines.includes(read)) {
        datelines.set(read, (datelines.get(read) ?? 0) + 1);
        return { text: read, line: true };
      }
      return { text: read };
    }
    if (block.kind === "lg" && !within) return { lines: verseLines(block.lines.map(text.read), { keep: LINES, turnovers: TURNOVERS, counts: joinedCounts }) };
    throw new Error(`${what}: a ${block.kind} block (${block.tag ?? ""} in ${within || "-"}) in ${where}: ${JSON.stringify(block).slice(0, 200)}`);
  };
  const runs = [doc.front, doc.body, doc.back].flat().filter(Boolean).flatMap((div) => sections(div));
  for (const run of runs) {
    if (run.blocks.every((block) => block.kind === "break")) continue;
    if (["contents", "imprint", "advertisement"].includes(run.type)) continue;
    const path = run.path.map((heading) => heading.replace(/\s+/g, " ").trim());
    if (path[0] === "Anmerkungen.") continue;
    const levels = parts.has(path[0]) ? path.slice(1) : path;
    if (!levels.length) throw new Error(`${what}: text under ${JSON.stringify(run.path)} alone`);
    const chapter = label(levels[0]);
    if (left.has(chapter)) {
      left.set(chapter, left.get(chapter) + 1);
      continue;
    }
    const where = levels.map(label).reduce((acc, part) => (acc ? (acc.endsWith(" oder") ? `${acc} ${part}` : `${acc}, ${part}`) : part), "");
    const readings = withAuthors(run.blocks.map(read(where)), what);
    if (readings.every((reading) => reading === BREAK || reading.motto)) {
      carried.push(...readings);
      continue;
    }
    out.push({ label: where, readings: [...carried, ...readings] });
    carried = [];
  }
  if (carried.length) throw new Error(`${what}: a motto with nothing after it`);
  text.check();
  for (const [chapter, n] of left) if (n < 1) throw new Error(`${what}: the chapter left out "${chapter}" was not found`);
  for (const line of volume.datelines) if (datelines.get(line) !== 1) throw new Error(`${what}: the dateline "${line}" found ${datelines.get(line) ?? 0} times, not once`);
  return out;
}

/**
 * Each motto ({ lines, motto }) and the name of its author under it ({ author }) as one block of lines, the name joined
 * to the last line by AUTHOR, so that no passage parts the two; a motto without an author (Fontane's own verse) stays
 * as it is.
 */
function withAuthors(readings, what) {
  const out = [];
  for (const reading of readings) {
    if (reading !== BREAK && reading.author !== undefined) {
      const motto = out.at(-1);
      if (!motto?.lines) throw new Error(`${what}: a motto's author with no verse before it: "${reading.author}"`);
      out[out.length - 1] = { lines: [...motto.lines.slice(0, -1), `${motto.lines.at(-1)} ${AUTHOR}${reading.author}`], motto: true };
    } else out.push(reading);
  }
  return out;
}

/**
 * Words the print shortens with a full stop that ends no sentence before a capital or a figure, besides those every
 * German work knows: "Geh." (Geheimer: "dem Geh. Kriegsrath"), "Th." (Theodor: "Th. Storm", the preface's "Th. F."),
 * "Königl.", "Churf." (Churfürstlich), "Joh." and "Geo." (Johann Georg), "resp.", "vergl.", "pag.", "gestorb." and
 * "Feb.", and those of the Latin inscriptions ("Ao. Dni. 1565", "Mens. Jun.", "Ann. 1722", "princip. Auriac.").
 */
export const ABBREVIATIONS = new Set(["geh", "th", "königl", "churf", "joh", "geo", "resp", "vergl", "pag", "gestorb", "feb", "ao", "dni", "mens", "ann", "princip"]);

export default {
  id: ID,
  title: "Wanderungen durch die Mark Brandenburg",
  englishTitle: "Walks through the March of Brandenburg",
  language: "de",
  author: "Theodor Fontane",
  category: "memoirs-letters",
  yearLabel: "1862–1882",
  description:
    "Fontane wandert, fährt und rudert durch die Grafschaft Ruppin, das Oderland, das Havelland und das Spreeland und erzählt bei Schlössern, Dorfkirchen, Gutshäusern und Seen von den Geschlechtern, Soldaten, Pfarrern und Sonderlingen, die in der Mark gelebt haben.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${VOLUMES[0].dirName}` },
  books: VOLUMES.map((volume) => ({
    title: volume.title,
    load: () => dtaTei("kernBelletristik", volume.dirName),
    units: (xml, helpers) => {
      const joined = {};
      const units = readVolume(xml, volume, joined).flatMap(({ label: section, readings }) => {
        const where = `${ID}: ${section}`;
        const scenes = scenesOf(keepTogether(readings, helpers.splitSentences, where).map(maskReading), (reading) => reading, where);
        return chapterUnits(scenes, helpers, { section, what: ID, sentences: { abbreviations: ABBREVIATIONS } }).map(authorLines).map(unmaskUnit);
      });
      for (const key of new Set([...Object.keys(joined), ...Object.keys(volume.joined)])) {
        if ((joined[key] ?? 0) !== (volume.joined[key] ?? 0)) throw new Error(`${ID}: ${volume.title}: verse ${key} joined ${joined[key] ?? 0} times, not ${volume.joined[key] ?? 0}`);
      }
      console.log(`${ID}: ${volume.title}, ${units.length} passages`);
      return units;
    },
  })),
};

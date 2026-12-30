// Reise um die Welt, Georg Forster (1754–1794): "Johann Reinhold Forster's […] Reise um die Welt während den Jahren
// 1772 bis 1775 in dem von Seiner itztregierenden Großbrittannischen Majestät auf Entdeckungen ausgeschickten und durch
// den Capitain Cook geführten Schiffe the Resolution unternommen. Beschrieben und herausgegeben von dessen Sohn und
// Reisegefährten George Forster", Berlin: Haude und Spener, 1778 and 1780, in two volumes: the account of Cook's second
// voyage, which Forster made with his father, in the German version he made himself from his English "A Voyage Round
// the World" (London, 1777), "vom Verfasser selbst aus dem Englischen übersetzt, mit dem Wesentlichsten aus des
// Capitain Cooks Tagebüchern und andern Zusätzen für den deutschen Leser vermehrt", its first edition.
//
// Source: the Deutsches Textarchiv's TEI files forster_reise01_1778 and forster_reise02_1780 (copy: SBB-PK, 4 Pt 1275),
// read from its core-corpus Wissenschaft ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256, each
// file pinned besides (VOLUMES). The DTA keyed them twice and compared the two keyings; its XML is CC BY-SA 4.0,
// credited (`credit`). Edition: the first edition of Forster's German text, the only one in his lifetime and the only
// transcription; the text is in Fraktur, and no other printing has been transcribed.
//
// Cleaning, by the reader of gedanken-und-erinnerungen.mjs (readVolume, textReader): _dta.mjs's spelling rule (ſ
// becomes s, the small e over a vowel ä, ö or ü, a word broken at a line's end joined); the print's spelling and
// punctuation stay ("Eyland", "Capitain", "Schif", "seyn", "zween", "Angrifs", "folgre ich", "Corpers"), and so do the
// verses and sentences Forster quotes in Latin, Greek, English, French and Italian, as he gives them. The notes go
// before the text is read (withoutNotes). The DTA's corrections of misprints are taken (its <corr> over its <sic>), the
// second volume's own list of misprints among them ("Anzeige einiger Druckfehler"), which the DTA makes where it says,
// but for one it reads the wrong way round (VOLUMES' `fixes`) and one it does not make (VOLUMES' `errata`). Errata
// (VOLUMES' `errata`, 169 places): the print's turned letters and slips that make no word ("Hofuung", "Lientenant",
// "nnd") and the transcription's misreadings of the letters Fraktur sets alike (ſ and f: "Eifen", "fich"; V and B:
// "Berdeck"; n and u: "Landslente"), found by swapping those letters against a word list of the DTA's core corpus and
// each read in its context, a sample of them on the DTA's page images, which settled the doubtful ones ("Corpers",
// "östwärts" and "folgre" stay as printed; "Beyspiel ißt" is the print's "itzt"); the print's short dashes and a
// hyphen, which the transcription keys as figure dashes (‒); two words the print sets twice across a page turn
// ("aller Orten" / "Orten viel", vol. 1, pp. 82–83; "und" / "und bey", vol. 2, pp. 18–19); and the parenthesis the
// print closes with a note's call ("(Inocarpus *) bestand"), which goes with the note.
//
// Quotation marks (forsterQuotes): the print marks a quotation in the old way, with its opening mark at the start of
// every line it runs over, and sets “ or „ to open one and ”, “ or „ to close it, as the type came to hand; Forster
// marks the passages he takes from Cook's journal with a dash and a mark ("— “… —“", his preface says). The marks are
// set as German sets them now: the mark repeated at a line's start goes, as the DTA's reader takes out those of later
// prints; an opening mark is „, a closing one “, a quotation inside another the same; a mark before a letter, a figure
// or a dash opens, any other closes. Fixes in the TEI (VOLUMES' `fixes`), each read on the page images: two closing
// marks the print leaves out where a quotation ends inside a paragraph, and one it sets after a note's call, with a
// space, before the narrative goes on. The mark the preface shows as Cook's sign ("mit folgendem Zeichen —“") and the
// one after the translation of Cook's inscription at Huaheine, which the print never opens, stay as printed, unpaired
// (ORPHANS).
//
// Left out: the title pages and the half-titles; the note to the binder ("An den Buchbinder"), the second volume's list
// of misprints (made) and the tables of contents at the end; the years and months the print sets in the margin; and
// every footnote, Forster's own among them, as the notes of every work are.
//
// Books and sections: the two volumes are the books, "Erster Band" and "Zweeter Band", as their title pages name them.
// The first opens with the dedication to Frederick II, which the print sets without a heading ("Widmung" here), its
// address, salutation and close on their lines, the preface ("Vorrede") and the introduction ("Einleitung"). Each
// chapter is cited by its heading and the summary under it, as printed, without the final full stop ("Erstes
// Hauptstück, Abreise — Fahrt von Plymouth nach Madera — Beschreibung dieser Insel"; the first chapter of the second
// volume sets its summary apart, under the heading). The print sets a rule under each chapter's heading and after the
// chapter, and none inside one. The mottoes Forster sets at the head of a chapter and in it (Horace, Virgil,
// Shakespeare, Pope …) keep their lines (mottoes: the prose ones of Sallust, Pliny and Milton are one line each), with
// the author's name the print sets under each on the last line, never parted from it (withAuthors); so do the songs.
//
// Passages: each section grouped by chapterUnits (gedanken-und-erinnerungen.mjs), which groups with sectionUnits
// (die-elixiere-des-teufels.mjs: groupBlocks, which cuts a sentence longer than a card at its clauses, after a comma
// where no ; or : will do, keeps a line of verse whole, joins a fragment too short for a passage to a neighbour, and
// reads every passage back against the text, so that nothing is left out). "Gr.", "Min.", "Sec.", "Jul.", "pag.",
// "Fig.", "heil.", "Cap." and "Capt." end no sentence (ABBREVIATIONS), nor do the full stops of the Linnaean "Alca
// Alle. Linn." and of the plates' ordinals, "auf der XII. Kupfertafel" (VOLUMES' `keep`).

import { dtaTei, sections } from "./_dta.mjs";
import { BREAK, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { keptOnce } from "./die-waffen-nieder.mjs";
import { chapterUnits, keepTogether, readVolume, textReader } from "./gedanken-und-erinnerungen.mjs";

const ID = "reise-um-die-welt";

/**
 * The closing marks the print sets with no quotation open, kept as printed (forsterQuotes' `keep`, chapterUnits'
 * `orphans`): the mark the preface shows as Cook's sign, and the one after the translation of the inscription Cook
 * left at Huaheine (p. 284), which the print never opens.
 */
export const ORPHANS = ["Zeichen —“", "Huaheine.“"];

/**
 * The two volumes: their books' titles, their TEI files and digests (pinned besides the ZIP's), the fixes made in the
 * TEI, the errata made in the text as read, the typographic changes expected (textReader), the spaces and stops
 * withoutNotes takes out, the quotation marks forsterQuotes sets, the closing marks it keeps unpaired (ORPHANS), how many
 * mottoes mottoes parts, and how many chapters each holds.
 */
export const VOLUMES = [
  {
    title: "Erster Band",
    dirName: "forster_reise01_1778",
    sha256: "dda2cc2d0e2d79370e73056aab80de5e42fb758d7a8e7d12e506868e0a5bf08a",
    fixes: [
      // The Horace that closes the introduction, which the transcription keys as a paragraph: a motto, as the others.
      ["<p><quote>", "<cit><quote>"],
      ["</quote></p>", "</quote></cit>"],
      // Closing marks the print leaves out where a quotation ends before the narrative or another quotation goes on in
      // the same paragraph (pp. 249, 360), without which the quotation would run on to the paragraph's end.
      ["Mu\u0364tterchen da? Das hieß", "Mu\u0364tterchen da?“ Das hieß"],
      ["vera\u0364ndert haben. — “Wir", "vera\u0364ndert haben.“ — “Wir"],
    ],
    errata: [
      // The print's turned letters and slips that make no word, and the transcription's misreadings of the letters
      // Fraktur sets alike (ſ and f, V and B, n and u, e and c, r and t, a and ä), found by swapping those letters against
      // a word list of the DTA's core corpus, each read in its context and a sample on the page images (see the header).
      // The short dashes the print sets for the words a quotation leaves out (p. 163), which the transcription keys as
      // figure dashes, and its hyphen in "Bashee-Inseln" (p. 180), keyed so too.
      ["\u2012 \u2012 \u2012 Vnde", "– – – Vnde"],
      ["Bashee\u2012Inseln", "Bashee-Inseln"],
      ["Berdeck", "Verdeck"],
      ["Berwirrung", "Verwirrung"],
      ["Braudung", "Brandung"],
      ["Charaeter", "Character"],
      ["Dieust", "Dienst"],
      ["Eifen", "Eisen"],
      ["Gebändes", "Gebäudes"],
      ["Gefichts", "Gesichts"],
      ["Gonverneurs", "Gouverneurs"],
      ["Hofuung", "Hofnung"],
      ["Häufer", "Häuser"],
      ["Infeln", "Inseln"],
      ["Junins", "Junius"],
      ["Jusul", "Insul"],
      ["Lientenant", "Lieutenant", 2],
      ["Matrofen", "Matrosen"],
      ["Mutze", "Mütze"],
      ["Natlonal", "National"],
      ["Obersläche", "Oberfläche"],
      ["Oetober", "October"],
      ["Rachmittags", "Nachmittags"],
      ["Rückkunst", "Rückkunft"],
      ["Zurückkunst", "Zurückkunft", 3],
      ["Stauben", "Stauden"],
      ["Todessälle", "Todesfälle"],
      ["Urfach", "Ursach"],
      ["Wasserstanb", "Wasserstaub"],
      ["anffallend", "auffallend"],
      ["angetrossen", "angetroffen"],
      ["beschästigt", "beschäftigt"],
      ["dieute", "diente"],
      ["eivilisirten", "civilisirten"],
      ["erkaust", "erkauft"],
      ["geränmigen", "geräumigen"],
      ["geschlissen", "geschliffen"],
      ["großten", "größten"],
      ["inuerhalb", "innerhalb"],
      ["liesfen", "liessen"],
      ["punetirt", "punctirt"],
      ["ruste", "rufte"],
      ["Hütte sabe", "Hütte sahe"],
      ["sanden", "fanden"],
      ["sudlichen", "südlichen", 2],
      ["thearralische", "theatralische"],
      ["ungesaumt", "ungesäumt"],
      ["verguügt", "vergnügt"],
      ["viersüßigen", "vierfüßigen"],
      ["einzige, worau", "einzige, woran"],
      ["zugerichter", "zugerichtet"],
      ["äußer sten", "äußersten"],
      ["Ankunst", "Ankunft"],
      ["Krant", "Kraut"],
      ["fehen", "sehen"],
      ["Reichthum fey", "Reichthum sey"],
      ["dadurch fich", "dadurch sich"],
      ["hät ten", "hätten"],
      ["Beyspiel ißt", "Beyspiel itzt"],
      ["waten", "waren"],
      // A word the print sets twice across a page turn, at the foot of p. 82 and the head of p. 83.
      ["aller Orten Orten viel", "aller Orten viel"],
    ],
    expected: {},
    notes: { spaces: 9 },
    quotes: { opened: 51, closed: 47, repeated: 16 },
    orphans: ORPHANS,
    mottoes: 26,
    // The Linnaean name in a parenthesis ("Alca Alle. Linn.", p. 83), whose full stops end no sentence.
    keep: [["(Alca Alle.", "Linn.)"]],
    chapters: 14,
  },
  {
    title: "Zweeter Band",
    dirName: "forster_reise02_1780",
    sha256: "4bb69f37fc32b833880eb2e275ab8ab701105b4f380e2fc751a58d2124570862",
    fixes: [
      // The closing mark the print sets after a footnote's call, with a space after the call (p. 64), set against the
      // stop it closes after, so that it is read as the closing mark it is ("bin abzugehen.*) „Hierauf fieng er an").
      ["geſtellet.</note> „Hier-<lb/>", "geſtellet.</note>„ Hier-<lb/>"],
      // The print's list of misprints (p. 412) reads "statt Seegeflügel, liessen sich, lies: Seegeflügel; sie liessen
      // sich"; the transcription gives the print's reading as the correction and the list's as the misprint.
      ["<choice><sic>Seegeflu\u0364gel; ſie lieſſen</sic><corr>Seegeflu\u0364gel, ließen</corr></choice>", "Seegeflu\u0364gel; ſie ließen"],
    ],
    errata: [
      // The print's turned letters and slips that make no word, and the transcription's misreadings of the letters
      // Fraktur sets alike (ſ and f, V and B, n and u, e and c, r and t, a and ä), found by swapping those letters against
      // a word list of the DTA's core corpus, each read in its context and a sample on the page images (see the header).
      ["Abreife", "Abreise"],
      ["Answurf", "Auswurf"],
      ["Ausschweisung", "Ausschweifung"],
      ["Austalten", "Anstalten"],
      ["Aüfenthalt", "Aufenthalt"],
      ["Bermuthlich", "Vermuthlich"],
      ["Beränderung", "Veränderung"],
      ["Borrath", "Vorrath"],
      ["Borzug", "Vorzug"],
      ["Bänme", "Bäume"],
      ["Böfes", "Böses"],
      ["Civilifation", "Civilisation"],
      ["Gehüsche", "Gebüsche"],
      ["Genanigkeit", "Genauigkeit"],
      ["Grundfätze", "Grundsätze"],
      ["Hänser", "Häuser"],
      ["Kenlen", "Keulen"],
      ["Knotpel", "Knorpel"],
      ["feine Landslente", "feine Landsleute"],
      ["ihre Landslente", "ihre Landsleute"],
      ["Landslenten", "Landsleuten"],
      ["Laudleute", "Landleute"],
      ["Lientenant", "Lieutenant"],
      ["Lieutenaut", "Lieutenant"],
      ["Lift", "List"],
      ["Meetes", "Meeres"],
      ["die Oesnung", "die Oefnung"],
      ["Oesnungen", "Oefnungen"],
      ["Rückkunst", "Rückkunft"],
      ["Zurückkunst", "Zurückkunft", 2],
      ["Schaaleu", "Schaalen"],
      ["Stäubehen", "Stäubchen"],
      ["Thiereu", "Thieren"],
      ["Unterschieb", "Unterschied"],
      ["Vereitung", "Bereitung"],
      ["Waides", "Waldes"],
      ["Zurücktunft", "Zurückkunft"],
      ["allerfeits", "allerseits"],
      ["angenscheinlich", "augenscheinlich"],
      ["aufieng", "anfieng"],
      ["aufänglich", "anfänglich"],
      ["aurechnen", "anrechnen"],
      ["aussündig", "ausfündig"],
      ["banen", "bauen"],
      ["beschweten", "beschweren"],
      ["beydeu", "beyden"],
      ["bezengten", "bezeugten"],
      ["bäld", "bald"],
      ["davou", "davon"],
      ["fuchen", "suchen"],
      ["fuchten", "suchten"],
      ["geringfte", "geringste"],
      ["gewöhnliehe", "gewöhnliche"],
      ["gieugen", "giengen"],
      ["glänzeud", "glänzend"],
      ["golb", "gelb"],
      ["hestigsten", "heftigsten"],
      ["iunerhalb", "innerhalb"],
      ["lantete", "lautete"],
      ["längft", "längst"],
      ["mehreften", "mehresten"],
      ["mehreutheils", "mehrentheils"],
      ["nenem", "neuem"],
      ["oftwärts", "ostwärts"],
      ["ohnetachtet", "ohnerachtet"],
      ["ranchenden", "rauchenden"],
      ["sanden", "fanden", 2],
      ["siengen", "fiengen"],
      ["unfrer", "unsrer"],
      ["unfrigen", "unsrigen"],
      ["unster", "unsrer"],
      ["verkaust", "verkauft"],
      ["versertigte", "verfertigte"],
      ["vorgestollt", "vorgestellt"],
      ["vorhergebenden", "vorhergehenden"],
      ["vorhet", "vorher"],
      ["wareu", "waren"],
      ["wenigftens", "wenigstens"],
      ["wöhl", "wohl"],
      ["zeichuete", "zeichnete"],
      ["äusserften", "äussersten"],
      ["Frende", "Freude"],
      ["Gebände", "Gebäude"],
      ["Laude", "Lande"],
      ["Vogen", "Bogen"],
      ["angenblicklich", "augenblicklich", 2],
      ["Fleisch erwas", "Fleisch etwas"],
      ["fahe", "sahe"],
      ["fich", "sich"],
      ["folchen", "solchen"],
      ["hald", "bald"],
      ["häben", "haben"],
      ["lebhast", "lebhaft"],
      ["neunen", "nennen"],
      ["sandig, nnd", "sandig, und"],
      ["Hügeln ven", "Hügeln von"],
      ["vollig", "völlig"],
      ["weiter zn", "weiter zu"],
      // The print's list of misprints (p. 397: "statt würklichen, lies: würklichem"), which the transcription does not make.
      ["aus würklichen Mangel", "aus würklichem Mangel"],
      // A word the print sets twice across a page turn, at the foot of p. 18 and the head of p. 19.
      ["besetzt, und und bey", "besetzt, und bey"],
      // The parenthesis the print closes with the call of the note after its word ("(Inocarpus *) bestand", p. 17), which
      // goes with the note.
      ["(Inocarpus bestand", "(Inocarpus) bestand"],
    ],
    expected: {},
    notes: { spaces: 40 },
    quotes: { opened: 15, closed: 14, repeated: 49 },
    orphans: [],
    mottoes: 19,
    // The plates the print numbers with an ordinal ("auf der XII. Kupfertafel", pp. 304, 322, 332), whose full stops end
    // no sentence.
    keep: [
      ["der XI.", "Kupfertafel"],
      ["der XII.", "Kupfertafel", 2],
    ],
    chapters: 12,
  },
];

/** The chapters' ordinals as the print heads them, "Erstes" to "Vierzehntes". */
export const ORDINALS = ["Erstes", "Zweytes", "Drittes", "Viertes", "Fünftes", "Sechstes", "Siebentes", "Achtes", "Neuntes", "Zehntes", "Eilftes", "Zwölftes", "Dreyzehntes", "Vierzehntes"];

// ── Quotation marks ───────────────────────────────────────────────────────────────────────────────────────────────

/** The marks the print quotes with, in any role. */
const MARKS = new Set(["„", "“", "”", "‟"]);
/** The elements a quotation is read in: one opens outside any quotation, as groupProse reads a paragraph. */
const BLOCKS = /^<(?:p|item|head|quote|cit|l|closer|salute|signed|argument|bibl)\b/;
/** What opens a quotation after its mark: a letter, a figure, a dash, a bracket or an opening single mark. */
const OPENS = /[\p{L}\p{N}—(‚]/u;

/**
 * The print's quotation marks as German sets them (see the header): walks the TEI's text, outside its tags and running
 * heads, block by block; a mark whose next character (past tags) opens a word, a figure or a dash opens a quotation,
 * any other (a blank, a line's end, a stop) closes one. An opening mark at the start of a printed line, while a quotation the block opened
 * is open, is the print repeating it and goes (`repeated`); any other opens one (`opened`), a quotation inside another
 * where one is open, and is set as „; a closing mark closes the innermost (`closed`) and is set as “. `keep` lists the
 * marks that stay as printed, each by the text before it and the mark ("Zeichen —“"). Throws where a closing mark has
 * no quotation to close.
 */
export function forsterQuotes(xml, { what, keep = [] }) {
  const counts = { opened: 0, closed: 0, repeated: 0 };
  const kept = keep.map(() => 0);
  let out = "";
  let depth = 0;
  let lineStart = true;
  let text = "";
  for (let i = 0; i < xml.length; ) {
    if (xml[i] === "<") {
      const end = xml.indexOf(">", i);
      const tag = xml.slice(i, end + 1);
      if (/^<fw\b/.test(tag)) {
        const close = xml.indexOf("</fw>", i);
        out += xml.slice(i, close + 5);
        i = close + 5;
        continue;
      }
      if (BLOCKS.test(tag)) {
        depth = 0;
        lineStart = true;
        text = "";
      } else if (tag === "<lb/>") lineStart = true;
      out += tag;
      i = end + 1;
      continue;
    }
    const ch = xml[i];
    if (MARKS.has(ch)) {
      const k = keep.findIndex((snippet) => (text + ch).endsWith(snippet));
      if (k >= 0) {
        kept[k]++;
        out += ch;
      } else {
        // The next character, past tags (a blank or a line's end after the mark closes).
        let j = i + 1;
        while (xml[j] === "<") j = xml.indexOf(">", j) + 1;
        if (OPENS.test(xml[j] ?? "")) {
          if (depth > 0 && lineStart) counts.repeated++;
          else {
            depth++;
            counts.opened++;
            out += "„";
          }
        } else {
          if (depth === 0) throw new Error(`${what}: a closing mark with no quotation open: "${(text + ch).slice(-60)}"`);
          depth--;
          counts.closed++;
          out += "“";
        }
      }
      text += ch;
      i++;
      continue;
    }
    if (!/\s/.test(ch)) lineStart = false;
    text += ch;
    out += ch;
    i++;
  }
  kept.forEach((n, k) => {
    if (n !== 1) throw new Error(`${what}: the mark kept after "${keep[k]}" found ${n} times, not once`);
  });
  return { xml: out, counts };
}

// ── Reise um die Welt ─────────────────────────────────────────────────────────────────────────────────────────────


/**
 * Each motto (`<cit>`) parted in two, the quotation as an `<epigraph>` and the name of its author under it (`<bibl>`)
 * as a `<signed>`, blocks teiDocument reads by their tags (the print has neither), so that a motto the transcription
 * keys inside a paragraph parts it, as the print sets it apart, and the module can tell the two apart and set the name
 * on the motto's last line (withAuthors); returns the TEI and how many were parted.
 */
export function mottoes(xml) {
  let count = 0;
  const out = xml.replace(/<cit\b[^>]*>([\s\S]*?)<\/cit>/g, (whole, inner) => {
    const bibl = /<bibl\b[\s\S]*?<\/bibl>/.exec(inner);
    if (!bibl) return whole;
    count++;
    return `<epigraph>${inner.slice(0, bibl.index)}${inner.slice(bibl.index + bibl[0].length)}</epigraph><signed>${bibl[0]}</signed>`;
  });
  return { xml: out, count };
}

/**
 * The mottoes in prose (Sallust, Pliny, and the Milton the print sets as prose), each by its first words: their lines
 * are the print's, and they are read as one line each, as a paragraph is; the others are verse.
 */
const PROSE_MOTTOES = ["Ubi animus ex multis", "Turrigeros elephantorum", "Dark and wild, beat", "Pars mundi damnata"];

/**
 * U+E0A0 (private use): where a motto's last line and the name of its author under it meet while the text is grouped,
 * in place of the line break, so that no sentence ends there and no passage parts the two (a passage would end on the
 * motto's full stop and open on "Hor."); each is a line break again once grouped (authorLines).
 */
const AUTHOR = "\uE0A0";

/** A unit with each AUTHOR a line break again. */
const authorLines = (unit) => ({ ...unit, text: unit.text.replaceAll(` ${AUTHOR}`, "\n") });

/**
 * Each motto's quotation (readings { lines, motto }) and the name of its author under it ({ author }) as one block of
 * lines, the name joined to the last line by AUTHOR, so that no passage parts the two.
 */
export function withAuthors(readings) {
  const out = [];
  for (const reading of readings) {
    if (reading === BREAK || reading.author === undefined) out.push(reading);
    else if (out.at(-1)?.motto) {
      const { lines } = out.pop();
      out.push({ lines: [...lines.slice(0, -1), `${lines.at(-1)} ${AUTHOR}${reading.author}`] });
    }
    else throw new Error(`a motto's author with no motto before it: "${reading.author}"`);
  }
  return out.map((reading) => {
    if (reading === BREAK || !reading.motto) return reading;
    const { motto, ...rest } = reading;
    return rest;
  });
}

/** The lines of a quotation, a motto or a letter's close stay lines (teiDocument's `lineBreaks`); elsewhere a line's end is a space. */
const keptLines = (node, ancestors) => ([node, ...ancestors].some((element) => ["cit", "epigraph", "quote", "closer"].includes(element.name)) ? "keep" : "space");

/** The lines the preface ends with, its place and date and its signature, each set on a line of its own. */
const LINES = new Set(["London, den 24sten März 1777.", "Georg Forster."]);

/** The headings left out: the half-titles. */
const HALF_TITLE = /^Dr\. Johann Reinhold Forster’s und seines Sohnes Georg Forster’s Reise um die Welt/;

/**
 * A volume's sections [{ label, readings }] in reading order, as scenesOf reads them: the dedication, the preface and
 * the introduction (in the first) and each chapter, labelled with its heading and its summary, with its paragraphs,
 * mottoes and verse.
 */
export function readForster(xml, volume) {
  const what = `${ID}: ${volume.dirName}`;
  const quotes = (tei) => {
    const quoted = forsterQuotes(tei, { what, keep: volume.orphans });
    for (const key of Object.keys(quoted.counts)) {
      if (quoted.counts[key] !== volume.quotes[key]) throw new Error(`${what}: quotation marks ${key} ${quoted.counts[key]} times, not ${volume.quotes[key]}`);
    }
    const parted = mottoes(quoted.xml);
    if (parted.count !== volume.mottoes) throw new Error(`${what}: ${parted.count} mottoes, not ${volume.mottoes}`);
    return parted.xml;
  };
  const doc = readVolume(xml, { what, sha256: volume.sha256, fixes: volume.fixes, notes: volume.notes, transform: quotes, lineBreaks: keptLines });
  const text = textReader({ what, errata: volume.errata, expected: volume.expected });
  const out = [];
  const reading = (label) => (block) => {
    if (block.kind === "break") return BREAK;
    // A paragraph, the dedication's address and salutation, the preface's date and signature (LINES).
    if (block.kind === "p" && !["item", "signed"].includes(block.tag) && (!block.within?.length || block.within.join() === "opener")) {
      const lines = block.text.split("\n").map(text.read);
      if (lines.length > 1) return { lines };
      return LINES.has(lines[0]) || block.within?.length ? { text: lines[0], line: true } : { text: lines[0] };
    }
    if (block.kind === "p" && ["cit", "epigraph"].includes(block.within?.join())) {
      const lines = block.text.split("\n").map(text.read);
      return { lines: lines.length > 1 && !PROSE_MOTTOES.some((start) => lines[0].startsWith(start)) ? lines : [lines.join(" ")], motto: true };
    }
    if (block.kind === "p" && block.tag === "signed" && !block.within?.length) return { author: text.read(block.text.replace(/\s+/g, " ")) };
    if (block.kind === "p" && block.within?.join() === "closer") return { lines: block.text.split("\n").map(text.read) };
    if (block.kind === "lg" && !block.within?.length) return { lines: block.lines.map(text.read) };
    throw new Error(`${what}: a ${block.kind} block (${block.tag ?? ""} in ${block.within ?? "-"}) in ${label}`);
  };
  for (const run of sections(doc.front)) {
    if (run.blocks.every((block) => block.kind === "break") || ["corrigenda", "imprint"].includes(run.type)) continue;
    const label = run.type === "dedication" ? "Widmung" : run.path.join() === "Vorrede." ? "Vorrede" : null;
    if (!label) throw new Error(`${what}: front matter under ${JSON.stringify(run.path)} (${run.type})`);
    const readings = withAuthors(run.blocks.map(reading(label)));
    if (out.at(-1)?.label === label) out.at(-1).readings.push(...readings);
    else out.push({ label, readings });
  }
  for (const run of sections(doc.body)) {
    if (run.blocks.every((block) => block.kind === "break") || HALF_TITLE.test(run.path[0] ?? "")) continue;
    if (run.path.join() === "Einleitung.") {
      out.push({ label: "Einleitung", readings: withAuthors(run.blocks.map(reading("Einleitung"))) });
      continue;
    }
    const heading = run.path.length === 1 ? /^(\S+) Hauptstück\.(?: (.+?))?\.?$/.exec(run.path[0].replace(/\s+/g, " ")) : null;
    if (!heading) throw new Error(`${what}: text under ${JSON.stringify(run.path)}`);
    let blocks = run.blocks;
    let summary = heading[2];
    if (!summary && blocks[0]?.within?.join() === "argument") {
      summary = text.read(blocks[0].text).replace(/\.$/, "");
      blocks = blocks.slice(1);
    }
    if (!summary) throw new Error(`${what}: ${heading[1]} Hauptstück has no summary`);
    const label = `${heading[1]} Hauptstück, ${text.read(summary)}`;
    out.push({ label, chapter: heading[1], readings: withAuthors(blocks.map(reading(label))) });
  }
  for (const run of sections(doc.back)) {
    if (run.type === "contents" || run.blocks.every((block) => block.kind === "break")) continue;
    throw new Error(`${what}: back matter under ${JSON.stringify(run.path)} (${run.type})`);
  }
  text.check();
  const chapters = out.filter((section) => section.chapter).map((section) => section.chapter);
  if (chapters.join("|") !== ORDINALS.slice(0, volume.chapters).join("|")) throw new Error(`${what}: the chapters are ${chapters.join(", ")}`);
  return out;
}

/**
 * Words the print shortens with a full stop that ends no sentence before a capital or a figure: "Gr." (Grad: "zwischen 40
 * und 50 Gr. S. Breite"), "Min." and "Sec." ("20 Grade 17 Min. 39 Sec. südlicher Breite"), "Jul.", "pag.", "Fig."
 * ("Kupfertafel (pag. 13. Fig. 5.)"), "heil." ("Land des heil. Geistes"), "Cap." and "Capt." (Capitain Cook; at the
 * Cape, "am Cap.", the sentence it ends then stays one with the next, as a card holds them).
 */
export const ABBREVIATIONS = new Set(["gr", "min", "sec", "jul", "pag", "fig", "heil", "cap", "capt"]);

export default {
  id: ID,
  title: "Reise um die Welt",
  englishTitle: "A Voyage Round the World",
  language: "de",
  author: "Georg Forster",
  category: "memoirs-letters",
  yearLabel: "1778–1780",
  description:
    "Forster beschreibt Cooks zweite Weltumsegelung auf der Resolution, die er von 1772 bis 1775 mit seinem Vater mitmachte, vom Kap ins südliche Eismeer, nach Neuseeland, Tahiti, zur Osterinsel, zu den Neuen Hebriden und nach Neukaledonien und um Kap Hoorn zurück nach England.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${VOLUMES[0].dirName}` },
  books: VOLUMES.map((volume) => ({
    title: volume.title,
    load: () => dtaTei("kernWissenschaft", volume.dirName),
    units: (xml, helpers) => {
      const used = [];
      const kept = [];
      const units = readForster(xml, volume).flatMap(({ label, readings }) => {
        const where = `${ID}: ${label}`;
        const scenes = scenesOf(keepTogether(readings, helpers.splitSentences, where), (reading) => reading, where);
        return chapterUnits(scenes, helpers, { section: label, what: ID, orphans: volume.orphans, used, keep: volume.keep, kept, sentences: { abbreviations: ABBREVIATIONS } }).map(authorLines);
      });
      keptOnce(volume.keep, kept, `${ID}: ${volume.title}`);
      volume.orphans.forEach((snippet, i) => {
        if (used[i] !== 1) throw new Error(`${ID}: the unpaired mark "${snippet}" found ${used[i] ?? 0} times, not once`);
      });
      console.log(`${ID}: ${volume.title}, ${units.length} passages`);
      return units;
    },
  })),
};

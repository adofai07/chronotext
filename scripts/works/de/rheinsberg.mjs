// Rheinsberg. Ein Bilderbuch für Verliebte, Kurt Tucholsky (1890–1935): the story of Wolfgang and Claire's three days
// in Rheinsberg, first printed as a book by Axel Juncker, Berlin [1912], with pictures by Kurt Szafranski; the text of
// that first edition.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text "Rheinsberg" (textgrid:wm4b.0),
// fetched once from TextGrid's public tgcrud endpoint and pinned by SHA-256 (_textgrid.mjs). Its header names the
// printing it was keyed from: Kurt Tucholsky, Gesammelte Werke in zehn Bänden, herausgegeben von Mary Gerold-Tucholsky
// und Fritz J. Raddatz, Reinbek bei Hamburg: Rowohlt, 1975, an edition of the author's text published before 2002,
// which the German works may take (editionCheck); its markup is CC BY 3.0 DE, credited (`credit`), the text itself in
// the public domain (Tucholsky died in 1935; the book was published in 1912). Edition: no transcription of an old
// printing exists (not on Wikisource, Gutenberg or in the DTA), and the 1912 print is set in Fraktur, which the German
// works do not read by OCR; the Rowohlt text is the only keyed one usable (Kolimo's copy on TextGrid, textgrid:4k7zn.0,
// is Projekt Gutenberg-DE's text, which the German works do not take).
//
// Measured against the scan: the keyed text was read word by word and mark by mark against every page of the first
// edition, the University of California's copy (HathiTrust uc1.$b477887) as the Internet Archive holds it
// (archive.org RheinsbergEinBilderbuchFueRVerliebteKurtTucholsky, 600 ppi): Axel Juncker Verlag, Berlin, 110 pages.
// Read so, the 1975 text departs from the 1912 print about 80 times in its 9,000 words, about 9 in 1,000: words the
// edition changes or the keying misreads ("schnob" for "schob", "gefaßten" for "geführten", "Hinwand" for "Einwand",
// "Flau Schwester", "Weilchen" for "Wellchen", "Kennst … könnt" for "Konnst … konnt", "auf Tisch" for "auf den Tisch",
// "kein Hehl" for "keinen Hehl", the motto's "streckt" for "streckte", Kerr's name written out), spellings modernised
// ("Coupé" for "Kupee", "piekfein", "zueinander", "überallhin", "Telefon", "fotografieren"; "Überhaupt", "Übel",
// "Überall" and "Übereinkunft", which the print sets with Ue), the apostrophes of Claire's speech dropped ("dus", "machts"
// for "du's", "macht's"), the commas the print sets inside a quotation before "sagte" moved outside it ("»Ih«, sagte"
// for „Ih,“ sagte), full stops, commas and dashes set otherwise, and the title of the film „MORITZ LERNT KOCHEN“ set in
// lower case. Each is put right (ERRATA, PARAGRAPH_BREAKS, and the film titles below), so that the text is the 1912
// print's. The text so made was then read a second time against every page, which found one more departure ("Bitte,
// bitte!" for „Bitte, Bitte!“, p. 88); ten passages drawn at random and read against the pages after that showed none.
// Three misprints of the print are read as the keyed text corrects them: "C'est pourqoi" (p. 50), "wirft ihn in dem
// Topf" (p. 74) and "Die Studentin Aachener" (p. 99, Aachner everywhere else).
//
// Cleaning (printed): the keyed text's marks set as the print sets them: its »…« as „…“; its ›…‹ as the print's „…“
// (a word or a title quoted: „Segelschweine“, „Partien“), but for the two quotations inside a speech, which the print
// sets as ‚…‘ (ERRATA); its en dash as the print's long dash; its spaced dots, which the print sets as three or four
// dots close to the word, as the ellipsis (…); its straight apostrophe as the curved one. Directmedia's line under the
// text ("· Kurt Tucholsky … Charlottenbg. 1912.") goes; the print signs nothing there.
//
// Kept, as the first lines of the first passage: the dedication ("Unsern lieben Frauen / M. W. / K. F. / C. P.") and
// the two mottos with their authors' names on lines of their own, Alfred Kerr's (signed "Kerr", as printed) and Heinrich
// Mann's. Left out: the title and the half-title, Szafranski's pictures and their captions, the pointing hand the print
// sets before the first film's title, and the prefaces Tucholsky wrote for later printings (1921, 1931), which are not
// part of the book of 1912.
//
// Paragraphs: the keyed text's, which the print's indents were read against; the print starts two more, after "Er
// hörte gerade:" and after „Schluß. Wir essen!“ (PARAGRAPH_BREAKS). The films' titles, which the print centres in roman
// capitals: the first ("NATUR! MALERISCHE FLUSS-" / "FAHRT DURCH DIE BRETAGNE." / "KOLORIERT.") as one paragraph, the
// word broken over two lines joined (FIRST_FILM); the second, „MORITZ LERNT KOCHEN“, inside the sentence that names it,
// where the keyed text sets it in lower case (ERRATA); the third and its cast on three lines of their own, the title
// without a stop (THIRD_FILM). The two lines of verse Claire quotes keep their lines.
//
// Sections: the story has no parts of its own and is short (about 9,000 words), so it is a short tale, its passages
// cited by the stage of the story they fall in, divided into five equal runs: Anfang, Erster Teil, Mitte, Letzter Teil,
// Schluss (TALE_STAGES.de in scripts/lib/corpus-rules.mjs). The print leaves a blank line between two scenes six times
// (SCENE_BREAKS: before "Das Schloß!", "In der Nacht", "Sie gingen durch die Straßen", "Nach dem Essen", "Nachmittags"
// and "Und kehrten zurück"), each read on the scan as a gap of two lines; the passage after each opens after a hard
// break (`breakBefore`), which no merge crosses. The keyed text marks eight more breaks, which are not taken: the 1912
// print runs on at seven of them, and the eighth falls at the top of a page (p. 19, "Da war der Marktplatz"), where the
// scan cannot show one; the print's break before "In der Nacht" is not in the keyed text.
//
// Passages: grouped by storyUnits (bunte-steine.mjs), which groups with sectionUnits (die-elixiere-des-teufels.mjs:
// groupBlocks, which cuts a sentence longer than a card at its clauses, joins a fragment too short for a passage to a
// neighbour, closes and reopens a quotation a passage cuts, and reads every passage back against the text, so that
// nothing is left out). The dedication and the mottos are one with the first sentence of the story (their lines held
// together, GLUE and KEEP in die-waffen-nieder.mjs), since the mottos end on their authors' names. The abbreviations
// of "stud. med. Aachner" end no sentence (ABBREVIATIONS).

import { taleStagesFor } from "../../lib/corpus-rules.mjs";
import { proseBlock, verseBlock } from "../../lib/sources/prose-verse.mjs";
import { sections } from "./_dta.mjs";
import { editionCheck, textgridData, textgridDocument } from "./_textgrid.mjs";
import { storyUnits } from "./bunte-steine.mjs";
import { withAbbreviations } from "./der-untertan.mjs";
import { errataFor } from "./die-elixiere-des-teufels.mjs";
import { GLUE, KEEP, unglue } from "./die-waffen-nieder.mjs";

const ID = "rheinsberg";

/** The keyed text in the TextGrid Repository, and the SHA-256 of its TEI as served. */
export const TEXTGRID = { uri: "textgrid:wm4b.0", sha256: "ef965a010fd734e19be9189aaede27bc555849aad340c1829f9f8e767cc19056" };
/** The headings the keyed text sets over the story: the title and the subtitle. */
export const HEADING = "Rheinsberg ein Bilderbuch für Verliebte";
/** The dedication and the two mottos, as keyed (before the errata): blocks of the keyed text before the story. */
export const FRONT = [
  "Unsern lieben Frauen",
  "M. W.",
  "K. F.",
  "C. P.",
  ". . . das beginnt nach der Liebeserfüllung; nicht vorher. Da entfalten die Seelen ihre volle Stärke, nicht vorher. Da geht der Kampf in voller Rüstung, nicht vorher. Da stehen die Charaktere auf gleichem Feld, nicht vorher. Da sind die Schranken zwischen zwei Menschen dahin, da erst, nicht vorher.",
  "Alfred Kerr",
  "Müde und bekränzt streckt sich der Sommer ins Gras.",
  "Heinrich Mann",
];
/** Directmedia's line under the text, left out. */
export const BYLINE = "· Kurt Tucholsky Rheinsberg. Ein Bilderbuch für Verliebte, Charlottenbg. 1912.";
/** The lines of verse Claire quotes (p. 67), as keyed. */
export const VERSE = ["»Und einen Ochsen, ganz bepackt,", "Mit Fleischextrakt . . . «"];
/** The first film's title (p. 72): the keyed text's three centred lines, and the paragraph the print sets. */
export const FIRST_FILM = { keyed: ["NATUR! MALERISCHE FLUSS-", "FAHRT DURCH DIE BRETAGNE.", "KOLORIERT."], printed: "NATUR! MALERISCHE FLUSSFAHRT DURCH DIE BRETAGNE. KOLORIERT." };
/** The third film's title and cast (p. 75): the keyed text's three paragraphs, and the lines the print sets. */
export const THIRD_FILM = {
  keyed: ["›Das rettende Lichtsignal‹.", "In der Titelrolle Herr Violo.", "Von der Greizer Hofoper."],
  printed: ["DAS RETTENDE LICHTSIGNAL", "In der Titelrolle Herr Violo.", "Von der Greizer Hofoper."],
};
/** The openings of the paragraphs after the print's six blank lines between scenes (see the header), as keyed. */
export const SCENE_BREAKS = [
  "Das Schloß! – Das Schloß mußte besichtigt werden.",
  "In der Nacht wachte er auf.",
  "Sie gingen durch die Straßen der Stadt.",
  "Nach dem Essen mußte die Claire schlafen gelegt werden.",
  "Nachmittags lagen sie im Boot.",
  "Und kehrten zurück und packten ein,",
];
/** Where the print starts a paragraph that the keyed text runs on: [the words before, the words after], as keyed. */
export const PARAGRAPH_BREAKS = [
  ["Er hörte gerade:", "»So – also ein kräftiger Menschenschlag ist hier, wie?«"], // p. 36
  ["»Schluß. Wir essen!«", "Es gab ›schöne Sachens‹"], // p. 88
];
/** Abbreviations the story uses that German's own list lacks ("stud. med. Aachner"): no sentence ends after them. */
export const ABBREVIATIONS = new Set(["stud", "med"]);

/**
 * Errata, [as keyed, as the 1912 print has it], each read on the page images of the scan (the print's pages), written
 * with the keyed text's marks, which `printed` then sets as the print's; the two quotations inside a speech that the
 * print sets in single marks are written with them.
 */
export const ERRATA = [
  // The mottos (p. 3).
  ["Alfred Kerr", "Kerr"],
  ["Müde und bekränzt streckt sich", "Müde und bekränzt streckte sich"],
  // Words the 1975 text has otherwise.
  ["Das Maschinchen schnob und", "Das Maschinchen schob und"], // p. 7
  ["Das Coupé war erfüllt", "Das Kupee war erfüllt"], // p. 9
  ["einem kräftig gefaßten Schlag", "einem kräftig geführten Schlag"], // p. 10
  ["»Nu kommen Sie man hier", "»Nu kommen sie man hier"], // p. 24
  ["in rechtem Winkel zueinander", "in rechtem Winkel zu einander"], // p. 25
  ["Bei uns war es piekfein.", "Bei uns war es pikfein."], // p. 26
  ["den geehrten Besuchern überallhin mit", "den geehrten Besuchern überall hin mit"], // p. 26
  ["Paß Er nur auf. Er Liederjan.", "Paß Er nur auf, Er Liederjahn."], // p. 44
  ["bei dem Hinwand, man kenne dies", "bei dem Einwand, man kenne dies"], // p. 46
  ["»Nun, auch die Flau Schwester", "»Nun, auch die Frau Schwester"], // p. 47
  ["»Ich möchts dir nu nehmen", "»Ich möcht dir nu nehmen"], // p. 48
  ["und aus ihren Gefühlen auch dem Dienstmädchen gegenüber kein Hehl", "und ihren Gefühlen auch dem Dienstmädchen gegenüber keinen Hehl"], // p. 52
  ["eine Weile sprachen sie nicht. Sie aß", "eine Weile sprachen sie nichts. Sie aß"], // p. 53
  ["die Hände fest auf Tisch gedrückt", "die Hände fest auf den Tisch gedrückt"], // p. 57
  ["Kennst deinem Freund gesagt haben, er könnt bei mir", "Konnst deinem Freund gesagt haben, er konnt bei mir"], // p. 59
  ["der See in kleinen Weilchen an", "der See in kleinen Wellchen an"], // p. 62
  ["hatte z.B. Herr Krummhaar", "hatte z. B. Herr Krummhaar"], // p. 66
  ["den nunmehr folgenden Film: ›Moritz lernt kochen‹ in", "den nunmehr folgenden Film: »MORITZ LERNT KOCHEN« in"], // p. 74
  ["Die Gräser glänzten im Licht", "Die Gräser erglänzten im Licht"], // p. 82
  ["wallte er dorthin?", "wollte er dorthin?"], // p. 82
  ["ich fand, du kennst mir doch", "ich fand, du konnst mir doch"], // p. 88
  ["tje? – Bitte, bitte!", "tje? – Bitte, Bitte!"], // p. 88
  ["wir wollen fotografieren!", "wir wollen photographieren!"], // p. 91
  ["»Du sagst ja, ich soll.", "»Da sagst ja, ich soll."], // p. 94
  ["den Regen z.B. noch", "den Regen z. B. noch"], // p. 101
  ["die Hand auf den Bootsrand:", "die Hand auf den Bootrand:"], // p. 103
  ["voraussetzungsloses Dasein", "voraussetzungsloses Da-sein"], // p. 104
  ["sehnsüchtige Telefongespräche", "sehnsüchtige Telephongespräche"], // p. 110
  // The capital Ü the print sets as Ue in these words (it sets "Überraschendes", p. 23).
  ["Überhaupt mußt du", "Ueberhaupt mußt du"], // p. 41
  ["Überhaupt das Frauenstudium", "Ueberhaupt das Frauenstudium"], // p. 63
  ["das Übel schon beheben", "das Uebel schon beheben"], // p. 64
  ["Überall blieb sie stehen", "Ueberall blieb sie stehen"], // p. 67
  ["stillen Übereinkunft", "stillen Uebereinkunft"], // p. 75
  // The apostrophes of Claire's and the others' speech.
  ["mein Papa und mein Mama", "mein Papa und mein' Mama"], // p. 8
  ["Sonne reit über das Land?", "Sonne reit' über das Land?"], // p. 10
  ["alles vergess – psch", "alles vergess' – psch"], // p. 16
  ["so gehts. Hat es", "so geht's. Hat es"], // p. 47
  ["ich sage dir ja, ziehs an!", "ich sage dir ja, zieh's an!"], // p. 51
  ["wenn dus mir sagst, machts mir gar keinen Spaß. Du mußt sagen: Ziehs nich an", "wenn du's mir sagst, macht's mir gar keinen Spaß. Du mußt sagen: Zieh's nich an"], // p. 52
  ["blaues Band hatt ich gestern", "blaues Band hatt' ich gestern"], // p. 58
  ["Zeig mal die Zunge", "Zeig' mal die Zunge"], // p. 62
  ["Ich möcht doch soo gern", "Ich möcht' doch soo gern"], // p. 65
  ["»ich möcht einmal in das Wasser", "»ich möcht' einmal in das Wasser"], // p. 65
  ["»Was isn diss?«", "»Was is'n diss?«"], // p. 87
  ["ich sag dirs auch", "ich sag dir's auch"], // p. 89
  ["»Ich wills nicht wissen.«", "»Ich will's nicht wissen.«"], // p. 89
  ["wenn dus mir sagtest, gefiels mir hier besser", "wenn du's mir sagtest, gefiel's mir hier besser"], // p. 94
  ["ich wills gar nicht wissen", "ich will's gar nicht wissen"], // p. 94
  // Commas the print sets inside a quotation before "sagte" and the like.
  ["»Ih«, sagte Herr Adler", "»Ih,« sagte Herr Adler"], // p. 25
  ["»Hoho«, sagte eine überlaute", "»Hoho,« sagte eine überlaute"], // p. 42
  ["»Wie merkwürdig«, sagte Wolfgang", "»Wie merkwürdig,« sagte Wolfgang"], // p. 42
  ["»Ja«, sagte die eine", "»Ja,« sagte die eine"], // p. 60
  ["»Wolfgang«, sagte die Claire träumerisch", "»Wolfgang,« sagte die Claire träumerisch"], // p. 65
  ["was da in is«, und dachte", "was da in is,« und dachte"], // p. 95
  // The two quotations inside a speech, in single marks (pp. 54, 90).
  [
    "zu sprechen ›Stoße nicht in das Horn des Leichtsinns, mein Kind, und witzele nicht über so schwerwiegende Dinge!‹",
    "zu sprechen. ‚Stoße nicht in das Horn des Leichtsinns, mein Kind, und witzele nicht über so schwerwiegende Dinge!‘",
  ],
  [
    "›Mein lieber Geheimrat‹, schrieb er, ›wir sind alt und können nicht mehr, wir wollen uns über die freuen, die noch können.‹«",
    "‚Mein lieber Geheimrat,‘ schrieb er, ‚wir sind alt und können nicht mehr, wir wollen uns über die freuen, die noch können‘.«",
  ],
  // Stops, commas, dashes and dots the print sets otherwise.
  ["von den schattigen Wegen, der stillen Fläche", "von den schattigen Wegen der stillen Fläche"], // p. 19
  ["an eine Bank, Stille . . .", "an eine Bank. Stille . . ."], // p. 20
  ["»Hm«", "»Hm.«"], // p. 21
  ["Wer ist heute sowie der Alte war? Sehen", "Wer ist heute so wie der Alte war? – Sehen"], // p. 22
  ["gehören könnten? . . . Ein Specht", "gehören könnten? . . . – Ein Specht"], // p. 22
  ["Kastellan in den Hof, Als er", "Kastellan in den Hof. Als er"], // p. 23
  ["mit beredtem Munde leitet . . . «", "mit beredtem Munde leitet« . . ."], // p. 26
  ["»Typisch, Das ist geradezu", "»Typisch. Das ist geradezu"], // p. 37
  ["braunen Flecken. Insekten, die", "braunen Flecken, Insekten, die"], // p. 40
  ["Schultern sich bewegen. Köpfe sich", "Schultern sich bewegen, Köpfe sich"], // p. 42
  ["die Alice gegangen", "die Alice, gegangen"], // p. 46
  ["sich oft anhöre, und wurde", "sich oft anhöre und wurde"], // p. 46
  ["Claire, alles – und doch", "Claire, alles, – und doch"], // p. 78
  ["nicht das Eigentliche, Entkleide", "nicht das Eigentliche. Entkleide"], // p. 80
  ["endlich – aufknackt – Banause!", "endlich – aufknackt? – Banause!"], // p. 82
  ["in dem Paket mit erhobener Stimme", "in dem Paket, mit erhobener Stimme"], // p. 87
  ["doch Nebendinge, Für sie", "doch Nebendinge. Für sie"], // p. 98
  ["das ist Glück Ein Seitenblick", "das ist Glück. Ein Seitenblick"], // p. 104
  ["bis zur Abfahrt,", "bis zur Abfahrt."], // p. 105
  ["Ein Dominantakkord erklang: ein Lauf", "Ein Dominantakkord erklang; ein Lauf"], // p. 108
];

export const STAGES = taleStagesFor("de");

/** The keyed text's marks set as the print sets them, by kind, as often as `printed` makes each (see the header). */
const EXPECTED = { quotes: 512, singles: 22, dashes: 142, dots: 157, apostrophes: 30 };

/**
 * The keyed text's marks as the print sets them (see the header), each change counted in `counts`: its guillemets as
 * „…“ (and the single ones left, a word or a title quoted, too), its en dash as the long dash, its spaced dots as the
 * ellipsis, set close to the word before it and to the mark after it, and its straight apostrophe as the curved one.
 */
export function printed(text, counts) {
  const count = (key) => {
    counts[key] = (counts[key] ?? 0) + 1;
  };
  return text
    .replace(/»/g, () => (count("quotes"), "„"))
    .replace(/«/g, () => (count("quotes"), "“"))
    .replace(/›/g, () => (count("singles"), "„"))
    .replace(/‹/g, () => (count("singles"), "“"))
    .replace(/–/g, () => (count("dashes"), "—"))
    .replace(/'/g, () => (count("apostrophes"), "’"))
    .replace(/(^|„ |— | )\. \. \.( ?)/g, (all, before, after) => {
      count("dots");
      if (before === "„ ") return "„…";
      return before === "— " ? `— …${after}` : `…${after}`;
    })
    .replace(/… (?=[“?!])/g, "…");
}

/**
 * The keyed text's blocks after its heading, checked: the dedication and the mottos (FRONT), then the story's
 * paragraphs, its verse and its films' titles, and Directmedia's line at the end, which goes.
 */
export function keyedBlocks(tei) {
  const doc = textgridDocument(tei);
  const check = editionCheck(doc.edition);
  if (!check.passes || doc.edition.year !== 1975) throw new Error(`${ID}: the keyed text's printing is ${JSON.stringify(doc.edition)}`);
  const runs = [doc.front, doc.body, doc.back].flat().filter(Boolean).flatMap((div) => sections(div));
  if (runs.length !== 1 || JSON.stringify(runs[0].path) !== JSON.stringify([HEADING])) throw new Error(`${ID}: the keyed text reads ${JSON.stringify(runs.map((run) => run.path))}`);
  const blocks = runs[0].blocks.map((block) => {
    if (block.kind === "p" && block.text) return { kind: "p", text: block.text };
    if (block.kind === "lg") return { kind: "lg", lines: block.lines };
    throw new Error(`${ID}: a ${block.kind} block in the text`);
  });
  const front = blocks.slice(0, FRONT.length).map((block) => block.text ?? block.lines.join("\n"));
  if (JSON.stringify(front) !== JSON.stringify(FRONT)) throw new Error(`${ID}: the text opens ${JSON.stringify(front)}`);
  const last = blocks.at(-1);
  if (last.text !== BYLINE) throw new Error(`${ID}: the text ends "${last.text ?? last.lines}"`);
  return { front, story: blocks.slice(FRONT.length, -1) };
}

/** The story's blocks with the print's two more paragraphs (PARAGRAPH_BREAKS), each found once. */
export function withParagraphBreaks(blocks) {
  const out = [...blocks];
  for (const [before, after] of PARAGRAPH_BREAKS) {
    const at = `${before} ${after}`;
    const found = out.flatMap((block, k) => (block.kind === "p" && block.text.includes(at) ? [k] : []));
    if (found.length !== 1 || out[found[0]].text.split(at).length !== 2) throw new Error(`${ID}: "${at}" is not found once`);
    const k = found[0];
    const cut = out[k].text.indexOf(at) + before.length;
    out.splice(k, 1, { kind: "p", text: out[k].text.slice(0, cut) }, { kind: "p", text: out[k].text.slice(cut + 1) });
  }
  return out;
}

/**
 * The story as scenes of blocks for storyUnits, parted at the print's blank lines (SCENE_BREAKS), with the errata and
 * the print's marks made (`read`): the dedication and the mottos, their lines held together (GLUE, KEEP), open the first
 * paragraph; the verse and the third film's title are verse, the prose after them on a line of its own.
 */
export function storyScenes(tei, read) {
  const { front, story } = keyedBlocks(tei);
  const blocks = withParagraphBreaks(story);
  const found = SCENE_BREAKS.map(() => 0);
  const scenes = [[]];
  let afterLines = false;
  let opening = front.map((line) => read(line).replaceAll(" ", KEEP)).join(GLUE) + GLUE;
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (block.kind === "lg") {
      if (JSON.stringify(block.lines) !== JSON.stringify(VERSE)) throw new Error(`${ID}: a stanza ${JSON.stringify(block.lines)}`);
      scenes.at(-1).push(verseBlock(block.lines.map(read)));
      afterLines = true;
      continue;
    }
    const k = SCENE_BREAKS.findIndex((start) => block.text.startsWith(start));
    if (k >= 0) {
      found[k] += 1;
      if (!scenes.at(-1).length) throw new Error(`${ID}: a scene break with nothing before it`);
      scenes.push([]);
    }
    if (block.text === FIRST_FILM.keyed[0]) {
      const keyed = blocks.slice(i, i + FIRST_FILM.keyed.length).map((b) => b.text);
      if (JSON.stringify(keyed) !== JSON.stringify(FIRST_FILM.keyed)) throw new Error(`${ID}: the first film's title reads ${JSON.stringify(keyed)}`);
      scenes.at(-1).push(proseBlock(read(FIRST_FILM.printed), afterLines ? "\n" : " "));
      afterLines = false;
      i += FIRST_FILM.keyed.length - 1;
      continue;
    }
    if (block.text === THIRD_FILM.keyed[0]) {
      const keyed = blocks.slice(i, i + THIRD_FILM.keyed.length).map((b) => b.text);
      if (JSON.stringify(keyed) !== JSON.stringify(THIRD_FILM.keyed)) throw new Error(`${ID}: the third film's title reads ${JSON.stringify(keyed)}`);
      scenes.at(-1).push(verseBlock(THIRD_FILM.printed.map(read)));
      afterLines = true;
      i += THIRD_FILM.keyed.length - 1;
      continue;
    }
    const text = (opening ?? "") + read(block.text);
    opening = null;
    scenes.at(-1).push(proseBlock(text, afterLines && scenes.at(-1).length ? "\n" : " "));
    afterLines = false;
  }
  found.forEach((n, k) => {
    if (n !== 1) throw new Error(`${ID}: the scene break before "${SCENE_BREAKS[k]}" found ${n} times, not once`);
  });
  return scenes;
}

/** The work's units: the story grouped by storyUnits (bunte-steine.mjs), cited by the stage of the story they fall in. */
export function workUnits(tei, helpers) {
  const made = errataFor(ERRATA, ID);
  const counts = {};
  const scenes = storyScenes(tei, (text) => printed(made.apply(text), counts));
  made.check();
  for (const key of new Set([...Object.keys(counts), ...Object.keys(EXPECTED)])) {
    if ((counts[key] ?? 0) !== (EXPECTED[key] ?? 0)) throw new Error(`${ID}: the marks set were ${JSON.stringify(counts)}, not ${JSON.stringify(EXPECTED)}`);
  }
  const units = unglue(storyUnits(scenes, withAbbreviations(helpers, ABBREVIATIONS), { section: ID, what: ID }));
  return units.map((unit, i) => ({ ...unit, section: STAGES[Math.floor((i * STAGES.length) / units.length)] }));
}

export default {
  id: ID,
  title: "Rheinsberg",
  englishTitle: "Rheinsberg: A Picture Book for Lovers",
  language: "de",
  author: "Kurt Tucholsky",
  category: "novels",
  yearLabel: "1912",
  description:
    "Der junge Wolfgang und die Medizinstudentin Claire, deren Eltern sie bei einer Freundin glauben, verbringen heimlich drei Spätsommertage im märkischen Rheinsberg, besichtigen das Schloss, rudern auf dem See und gehen ins Kino, und Claire spielt dabei unablässig Theater in ihrer eigenen, verdrehten Kindersprache.",
  credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:wm4b.0" },
  books: [
    {
      title: "Rheinsberg",
      load: () => textgridData(TEXTGRID.uri, { sha256: TEXTGRID.sha256 }),
      units: (tei, helpers) => {
        const units = workUnits(tei, helpers);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

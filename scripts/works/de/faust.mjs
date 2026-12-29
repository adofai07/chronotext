// Faust, Johann Wolfgang von Goethe (1749–1832): the tragedy's two parts, as two books. The first part in its first
// complete edition (Tübingen: Cotta, 1808), the second in its first printing, from Goethe's sealed manuscript after
// his death, as volume 41 of the Ausgabe letzter Hand (Stuttgart und Tübingen: Cotta, 1832). Its year gives both, as
// don-quijote gives its two parts': "1808 / 1832".
//
// Source: the Deutsches Textarchiv's TEI files, read from its bulk ZIPs of 10 February 2026, which
// scripts/works/de/_dta.mjs pins by SHA-256 (BOOKS):
//   - goethe_faust01_1808 (copy: SBB-PK, Yr 5046<a>), double-keyed from the 1808 print, in the core-corpus
//     Belletristik ZIP; its XML is CC BY-SA 4.0, credited (`credit`). Compared word by word, its marks and capitals
//     too, with Gutenberg's #21000 (Distributed Proofreaders' transcription of another copy of the 1808 print), the
//     two differ in the verse only at three marks ("bequemen,", "bringen?", "Faß es nur gleich"), where the DTA's
//     page images show its copy as it reads; Gutenberg's file is not used for the text.
//   - goethe_faust02_1832, the DTA's copy of de.wikisource's transcription of the 1832 print (pages proofread twice),
//     in the complete Belletristik ZIP, CC0. Compared with de.wikisource's revision 3790312 of the same text in the
//     Wikimedia dump of 1 December 2026, the two differ at seven words of the verse: at three the DTA takes the
//     correction of a misprint ("Apollen", "Flügelflatterschlagen", "Herrlichkeiten") and at a fourth ("Laßt die
//     reichen Körbe sehen") an emendation, its `<corr>` over the `<sic>` as for every DTA text; at the others the
//     print reads as the DTA does ("euch" and "Todtenreich gestoßen" on the Commons scans, "Rink" by de.wikisource's
//     own note on its correction to "Ring").
// Edition: the first part's 1808 print is the famous original (the Ausgabe letzter Hand of 1828 differs in detail);
// the second part's 1832 print is its only authorial text. Gutenberg's #2229 and #2230 are Projekt Gutenberg-DE's
// modern spellings and are not used.
//
// Cleaning: _dta.mjs applies the German works' spelling rule (ſ becomes s, the small e over a vowel ä, ö or ü, a
// word broken at a line's end joined); the prints' spelling and punctuation stay ("seyn", "Thür", "Studirzimmer"), and
// so do the letters the DTA supplies where its copies are damaged. The second part's transcription sets the print's
// dashes as en dashes, by de.wikisource's rule, and they are dashes again ("–" → "—"), as in the first part. The second
// part's print sets a verse line too long for its measure over two lines; its transcription marks the rest as
// indented, and it is joined to its line again ("Tret’ ich schwankend aus der Oede die im Schwindel" / "mich
// umgab,"), and so is a word it breaks between two lines it keys as lines of verse ("des drey-" / "köpfigen Hundes
// Rachen."). The first part's verse wraps nowhere, as Gutenberg's lines show. Goethe's references in the second part
// stay as the print sets them: Mephistopheles' to the Bible, each a line after his words ("(Ephes. 6. 12.)"), and the
// penitents' after their names (below).
//
// Left out: the title pages, the second part's table of contents and its "Finis." and printer's line, the scene
// headings (their labels instead), and the stage directions, as in the other plays of the catalog: the settings and
// cast lines under the headings, the entrances and exits, the directions after a speaker's name ("(allein).") and
// those set in a speech, among them one the DTA keys as a line of verse ("Er stellt das Kästchen in den Schrein und
// drückt das Schloß wieder zu.", set in small type in the print: STAGE_LINES).
//
// Speakers: the prints name them in full ("Mephistopheles.", "Chor der Engel.", "Ci-devant Genius der Zeit."), and
// each speech opens with its speaker's name as printed, in capitals, the "und" and commas of those who speak together
// kept ("FAUST, MEPHISTOPHELES, IRRLICHT"). A few are set as the cards read a name (SPEAKERS): the Choretides of the
// third act's second part, numbered after the name ("Choretide 1."), take the number before it ("1. CHORETIDE"); the
// heading "Mutter und Tochter." over the mother's speech leaves her name; "Philemon zu Baucis." loses its direction
// as every speaker does; and Euphorion's voice from below keeps the direction that makes his name ("EUPHORIONS (Stimme
// aus der Tiefe)."), as the penitents keep the references after theirs ("MAGNA PECCATRIX (St. Lucae VII, 36)."), the
// form in which the cards set a name apart from a direction after it. The speeches' who ids are not used: the DTA
// gives one id to different speakers ("Erster.", "Erste.", "Die Ersten.").
//
// Passages: the play is in verse, and each line keeps its line, a line shared between speakers on each speaker's own.
// groupPlayLines (scripts/lib/chunker.mjs, bound to German) groups the lines of a scene, two to six of a speech or a
// short exchange of several, each speech opening with its speaker's name, and keeps going to the end of the speaker's
// sentence; a „…“ quotation it cuts (the second part's) is closed and reopened after the next passage's first speaker's
// name. The first part quotes in “…”, opening each line of a quotation with “ again, so a passage that carries one
// on opens with the print's own mark; the „ groupPlayLines would set for each “ goes (withoutGermanReopen). The one
// scene in prose ("Trüber Tag. Feld.") is given as paragraphs, cut at their sentences into pieces about a line of the
// source long (PLAY_LINE_MAX, as the English plays' prose). The Zueignung, the poem before the play that no one
// speaks, is a passage for each of its four stanzas. A passage that carries on the speech the one before it ends with
// names its speaker again; it records that name, what parted the two and the marks the cut added (speechSeams,
// scripts/lib/repeats.mjs), so that a merge of the two reads as one speech. Nothing is left out.
//
// Sections: one for each scene, labelled with its heading as the print sets it, without its final full stop: in the
// first part "Zueignung", "Vorspiel auf dem Theater", "Prolog im Himmel" and the scenes of "Der Tragödie erster Theil"
// from "Nacht" to "Kerker", in the second the act and scene, "Erster Act, Anmuthige Gegend" to "Fünfter Act,
// Bergschluchten, Wald, Fels, Einöde". Two scenes of the second part have their setting set as a stage direction and
// no heading (UNHEADED: "Erster Act, Weitläufiger Saal", "Zweyter Act, Hochgewölbtes, enges, gothisches Zimmer"), and
// "Telchinen von Rhodus", set as a heading in the transcription, opens no scene: it names who come on in the
// Felsbuchten. A heading a part sets over several scenes is numbered among them in Roman figures, as editions cite the
// two "Studierzimmer" scenes, so that each label is its scene's alone: "Studirzimmer I" and "Studirzimmer II", "Straße
// I" and "II", "Nacht I" and "II".

import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { dtaTei, find, plain, sections, teiDocument } from "./_dta.mjs";

/** The two parts: their books' titles, their TEI files, ZIPs and digests (pinned besides the ZIPs'), and the scenes each holds. */
const BOOKS = [
  { title: "Der Tragödie erster Teil", zip: "kernBelletristik", dirName: "goethe_faust01_1808", sha256: "766af86d0bfe9f913642aeb9825ad42840d2b23d83436bbbaccd4619e75e454f", scenes: 28, englishQuotes: true },
  { title: "Der Tragödie zweiter Teil", zip: "komplettBelletristik", dirName: "goethe_faust02_1832", sha256: "6b20b3cd1c4a0522eb5aaa8907cf4c32c16d7c7da7fe3a24df19fbf7b86a4642", scenes: 25 },
];
/** The scene of the first part set in prose: its line breaks are the print's, and its speeches are paragraphs. */
const PROSE_SCENE = "Trüber Tag. Feld";
/** Stage directions the DTA keys as lines of verse, each found once (see the header). */
const STAGE_LINES = ["Er stellt das Kästchen in den Schrein und drückt das Schloß wieder zu."];
/** The names printed over a speech that are set otherwise (see the header). */
const SPEAKERS = {
  "Mutter und Tochter. Mutter": "MUTTER",
  "Philemon zu Baucis": "PHILEMON",
  Euphorions: "EUPHORIONS (Stimme aus der Tiefe)",
};
/** The scenes of the second part whose setting the print gives as a stage direction, by act: the label, and how the direction opens. */
const UNHEADED = {
  "Erster Act": "Weitläufiger Saal",
  "Zweyter Act": "Hochgewölbtes, enges, gothisches Zimmer",
};
/** A heading in the second part's transcription that opens no scene (see the header). */
const NOT_A_SCENE = "Telchinen von Rhodus";
const ROMAN = ["I", "II", "III", "IV", "V"];
/** Words after which a hyphen at a line's end stays, with its space: the second half of "Ein- und Ausgang". */
const SUSPENDED = /^(und|oder|bis|wie|als)(?![\p{L}])/u;
/** A part of a speech that is only a reference in parentheses, as the print sets one after a speaker's name ("(St. Joh. IV.)"). */
const REFERENCE = /^\([^()]*\)\.?$/;
/** U+E030 and U+E031 (private use): where a stage direction set in a line of speech opens and closes, while it is read. */
const STAGE_OPEN = "\uE030";
const STAGE_CLOSE = "\uE031";
/** U+E032 (private use): the start of a line the second part's transcription marks as indented, while it is read. */
const INDENT = "\uE032";

/**
 * The second part's TEI with each line it marks as indented (`<hi rendition="#et">`) marked with INDENT: a speech's
 * first line so set is a line shared with the speaker before, and any later one the rest of a line the print wraps.
 * A word broken at the wrap is left to _dta.mjs to join (the mark would keep its hyphen).
 */
function markIndents(xml) {
  return xml
    .replace(/([^\s])(\s*<lb\/>\s*)<hi rendition="#et">/g, (whole, before, gap) => (before === "-" || before === "¬" ? whole : `${before}${gap}<hi rendition="#et">${INDENT}`))
    .replace(/<p>(\s*)<hi rendition="#et">/g, `<p>$1<hi rendition="#et">${INDENT}`);
}

/** A line of speech without the directions set in it and the blanks they leave, its dashes the print's. */
const spoken = (line) =>
  line
    .replace(new RegExp(`${STAGE_OPEN}[^${STAGE_CLOSE}]*${STAGE_CLOSE}`, "g"), " ")
    .replace(/–/g, "—")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

/** A heading as a label: without its final full stop or comma. */
const label = (heading) => heading.replace(/[.,]$/, "").trim();

/** A speaker's name as each speech opens with it (see the header). */
function speakerName(printed) {
  const name = label(printed ?? "");
  if (!name) throw new Error(`faust: a speech with no speaker`);
  const numbered = /^Choretide (\d)$/.exec(name);
  if (numbered) return `${numbered[1]}. CHORETIDE`;
  // Each name in capitals, the "und" between those who speak together in lower case ("HELENA und FAUST").
  return SPEAKERS[name] ?? name.split(/( und )/).map((part) => (part === " und " ? part : part.toUpperCase())).join("");
}

/**
 * One speech's lines, in order, without its stage directions. Verse keeps its lines; the rest of a line the print
 * wraps (marked INDENT after a speech's first line) runs on after it. In the prose scene a paragraph is a line.
 */
function speechLines(parts, stageLines) {
  const lines = [];
  for (const part of parts) {
    if (part.kind === "stage") continue;
    const raw = part.kind === "lg" ? part.lines : part.text.split("\n");
    for (const piece of raw) {
      const wrapped = piece.startsWith(INDENT) && lines.length > 0;
      const line = spoken(piece.replaceAll(INDENT, ""));
      if (!line) continue;
      if (STAGE_LINES.includes(line)) {
        stageLines.push(line);
        continue;
      }
      const before = lines.at(-1);
      if (wrapped) lines[lines.length - 1] = `${before} ${line}`;
      // A word the print breaks between two lines of verse, keyed as two lines ("des drey-" / "köpfigen Hundes").
      else if (before !== undefined && /\p{L}-$/u.test(before) && /^\p{Ll}/u.test(line)) lines[lines.length - 1] = SUSPENDED.test(line) ? `${before} ${line}` : `${before.slice(0, -1)}${line}`;
      else lines.push(line);
    }
  }
  return lines;
}

/**
 * One part's scenes from its TEI: [{ label, prose, poem?, speeches: [{ speaker, lines }] }], `poem` the Zueignung's
 * stanzas.
 */
export function partScenes(xml, book) {
  pinned(xml, book.sha256, `faust: ${book.dirName}`);
  const second = book.dirName === BOOKS[1].dirName;
  /** The prose scene keeps no line breaks; everywhere else a line break ends a line of verse. */
  const lineBreaks = (node, ancestors) => (ancestors.some((a) => a.name === "div" && plain(find(a, "head") ?? { children: [] }).startsWith(PROSE_SCENE.split(".")[0])) ? "space" : "keep");
  const doc = teiDocument(second ? markIndents(xml) : xml, { lineBreaks, inlineStage: (text) => `${STAGE_OPEN}${text}${STAGE_CLOSE}` });
  if (doc.stats.strayHyphens !== 0) throw new Error(`faust: ${book.dirName} has ${doc.stats.strayHyphens} broken words left unjoined`);
  const scenes = [];
  const stageLines = [];
  for (const section of sections(doc.body)) {
    const heads = section.path.map(label);
    // The second part's imprint and "Finis.".
    if (second && !heads.length) continue;
    let name;
    if (!second) name = heads.at(-1);
    else if (heads.length === 2 && heads[1] !== NOT_A_SCENE) name = `${heads[0]}, ${heads[1]}`;
    else if (heads.length === 1) {
      const setting = section.blocks.find((block) => block.kind === "stage")?.text ?? "";
      if (!UNHEADED[heads[0]] || !setting.startsWith(UNHEADED[heads[0]])) throw new Error(`faust: ${heads[0]} has a scene with no heading: "${setting.slice(0, 60)}"`);
      name = `${heads[0]}, ${UNHEADED[heads[0]]}`;
    } else name = null;
    // A run of blocks under a heading that opens no scene goes on with the scene before it.
    let scene = name === null ? scenes.at(-1) : null;
    if (!scene) scenes.push((scene = { label: name, prose: name === PROSE_SCENE, speeches: [] }));
    for (const block of section.blocks) {
      if (block.kind === "stage" || block.kind === "cast") continue;
      if (block.kind === "lg" && scene.label === "Zueignung") {
        (scene.poem ??= []).push(block.lines.map(spoken));
        continue;
      }
      if (block.kind === "p" && second && /^Finis\.$/.test(block.text)) continue;
      if (block.kind !== "sp") throw new Error(`faust: a ${block.kind} outside a speech in ${scene.label}: "${(block.text ?? block.lines?.join(" / ") ?? "").slice(0, 60)}"`);
      const lines = speechLines(block.parts, stageLines);
      // A speech of stage directions alone ("Das Volk" gathering round; the trumpets of the Rittersaal).
      if (!lines.length) continue;
      let speaker = speakerName(block.speaker);
      // The penitents' references set after their names, which the cards read as a direction after a name.
      if (REFERENCE.test(lines[0])) speaker = `${speaker} ${lines.shift().replace(/\.$/, "")}`;
      scene.speeches.push({ speaker, lines });
    }
  }
  if (!second && stageLines.length !== STAGE_LINES.length) throw new Error(`faust: stage directions keyed as verse found ${stageLines.length} times, not ${STAGE_LINES.length}`);
  if (scenes.length !== book.scenes) throw new Error(`faust: ${book.title} has ${scenes.length} scenes, not ${book.scenes}`);
  for (const s of scenes) if (!s.speeches.length && !s.poem) throw new Error(`faust: ${s.label} has no speech`);
  // A heading set over several scenes is numbered among them, so that each scene's label is its own.
  const numbered = scenes.map((s) => {
    const alike = scenes.filter((other) => other.label === s.label);
    return alike.length > 1 ? `${s.label} ${ROMAN[alike.indexOf(s)]}` : s.label;
  });
  numbered.forEach((name, i) => (scenes[i].label = name));
  return scenes;
}

/**
 * The first part's print quotes in English marks, “…”, and opens each line of a quotation that runs over several
 * lines with “ again (Nacht: “Die Geisterwelt ist nicht verschlossen; / “Dein Sinn ist zu, dein Herz ist todt!). It
 * sets no „. groupPlayLines reads a German passage's “ as closing a „, and sets a „ after the speaker's name for each
 * (FAUST. „„„“Auf bade, Schüler, …): those marks are no part of the print, and go.
 */
function withoutGermanReopen(passages, scene) {
  if (scene.speeches.some((speech) => speech.lines.some((line) => line.includes("„")))) throw new Error(`faust: a „ in the first part's ${scene.label}`);
  return passages.map((passage) => passage.replaceAll("„", ""));
}

/** One part's units: each scene's speeches grouped, the Zueignung a passage for each stanza. */
function partUnits(xml, book, groupPlayLines) {
  return partScenes(xml, book).flatMap((scene) => {
    if (scene.poem) return scene.poem.map((lines, i) => ({ section: scene.label, text: lines.join("\n"), ...(i ? { joinBefore: "\n\n" } : {}) }));
    const options = scene.prose ? { proseWidth: PLAY_LINE_MAX } : {};
    const grouped = groupPlayLines(scene.speeches, options);
    const passages = book.englishQuotes ? withoutGermanReopen(grouped, scene) : grouped;
    const seams = speechSeams(passages, scene.speeches, { what: `faust: ${book.title}, ${scene.label}` });
    return passages.map((passage, i) => ({ section: scene.label, text: passage, ...seams[i] }));
  });
}

export default {
  id: "faust",
  title: "Faust",
  englishTitle: "Faust",
  language: "de",
  author: "Johann Wolfgang von Goethe",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1808 / 1832",
  description: "Von der Zueignung und der Wette im Himmel über Gretchen, die Walpurgisnacht, den Kaiserhof und Helena bis zum Chorus mysticus in den Bergschluchten, die Tragödie in ihren beiden Teilen.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${BOOKS[0].dirName}` },
  // Lines of verse stay on their own lines when passages are joined.
  joiner: "\n",
  books: BOOKS.map((book) => ({
    title: book.title,
    load: () => dtaTei(book.zip, book.dirName),
    units: (xml, { groupPlayLines }) => partUnits(xml, book, groupPlayLines),
  })),
};

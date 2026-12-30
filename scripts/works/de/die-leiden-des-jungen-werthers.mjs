// Die Leiden des jungen Werthers, Johann Wolfgang von Goethe (1749–1832): the novel in letters in its first edition
// (Leipzig: Weygand, 1774), in two parts.
//
// Source: the Deutsches Textarchiv's TEI files goethe_werther01_1774 and goethe_werther02_1774 (copy: HAB Wolfenbüttel,
// M: Lo 2113 (1–2)), double-keyed from the print, read from its core-corpus Belletristik ZIP of 10 February 2026, which
// scripts/works/de/_dta.mjs pins by SHA-256; each file is pinned besides (PARTS). The XML is CC BY-SA 4.0, credited
// (`credit`); the text itself is in the public domain.
// Edition: the 1774 original, not Goethe's revision of 1787 (his final text, which adds the peasant lad's story and
// reshapes Albert and the editor's report): the original is the famous one, the book of the Werther fever, and the text
// the period's translations were made from. Its print is in Fraktur, and the DTA's is the one proofread transcription
// of an old printing of either version.
//
// Cleaning: _dta.mjs applies the German works' spelling rule (ſ becomes s, the small e over a vowel ä, ö or ü, a word
// broken at a line's end joined) and takes the DTA's corrections (`<corr>` over `<sic>`: "und", "fünf", "gemacht");
// the print's spelling and punctuation stay ("seyn", "weis", "Glük", "Mädgen"). The DTA keys the Fraktur capital that
// serves for I and J always as J ("Jch", "Jhr", "Jdee"), and a J before a consonant is an I again (frakturI,
// scripts/works/de/_fraktur-i.mjs). The apostrophe is the curved one throughout, and no space stands before a colon,
// semicolon, question or exclamation mark (germanSpacing). The book's own errata (p. 224) are applied: "all der
// Würmgen", "schwer halten", "Vetter? sagt’ ich", "zu seyn? O!" (the print's question marks take the place of the comma
// and full stop it set there), "annehmen", "wahre warme", "Kein Und", "Salgar", "Hügeln"; "scheint" (p. 116) and
// "über" (p. 199) the DTA already reads so (ERRATA). Where a line's end is misread, the TEI file is put right before it
// is read (PARTS' fixes): a comma the print sets high at a line's end, keyed as a hyphen that would join two words
// ("Lächeln, unsere", "zuweilen, es", "weis, was"); the print's hyphen set like a comma, keyed as a comma ("Krankheit",
// "murmelte", "seinen"); and a hyphen the print's worn type left unprinted ("daher", "arbeite", "vorübergehende",
// "Thorheit"). The rest of ERRATA, each read on the DTA's page images, are the print's slips ("Lette" for "Lotte",
// "Wundersttreiche", "verdr ngt" where a letter's type is missing, "velleicht", "Schrit", "Mileidens", "Salgax",
// "Vegebung", "bulden", "Krast", "Tropsen", and "bedecktwar", run together) and the keyers' (letters Fraktur sets alike:
// "sür", "ost", "Teusels" and two dozen more for f and long s; "lieser" for "tiefer", "Begen" for "Bogen",
// "konnen" for "kennen", "Blur" for "Blut", "Beränderungen", "Wütische" for "Wünsche"). The words that a reading of
// Fraktur might confuse were found by swapping the letters it sets alike, and by the words one letter from a common
// one, against a word list of the DTA's other eighteenth- and nineteenth-century novels, and each was read on the scan.
//
// Line breaks (scripts/works/de/_line-breaks.mjs): a word broken at a line's end before "noch" or "wie" that is one
// word is read as one ("gleich-" / "wie", "den-" / "noch"; wordsAtBreaks); the print's "kk" (Augenblikke) stays, there
// as within its lines.
//
// Left out: the title pages, the fictional editor's five footnotes (the README's rule for every footnote, the author's
// own among them: "Der Leser wird sich keine Mühe geben, die hier genannten Orte zu suchen …") and the errata list,
// which is applied instead. Nothing of the letters or the editor's account is left out.
//
// Sections: the editor's preface, which the print sets without a heading ("Vorrede"); then each letter, labelled with
// its part and its date as printed ("Erster Theil, am 4. May. 1771", "Zweyter Theil, am 20. Okt. 1771"; a month the
// print abbreviates keeps its stop, "am 8. Aug."), the heading under the letter of 19 April ("Zur Nachricht.") a line of
// its own; and "Zweyter Theil, Der Herausgeber an den Leser", the editor's account of Werther's last days to the end of
// the novel, which sets in it the last letters with their dates ("am 20. Dec.", "nach eilfe.") and the songs of Ossian
// Werther reads to Lotte with their names ("Colma.", "Ryno.", "Alpin."), each a line of its own.
//
// Passages: each section is grouped scene by scene with groupBlocks (scripts/lib/sources/prose-verse.mjs), which groups
// as groupProse does after cutting each sentence longer than a card at its clauses (after a comma where no ; or : will
// do), joins a fragment too short for a passage to a neighbour and reads every passage back against the text, so that
// nothing is left out, repeated or changed. A line set apart is joined to the text after it, so that no passage ends
// on it. A scene ends at a printed rule between two paragraphs (the rules that part the editor's account from the
// letters set in it, which the DTA marks), before the name of each of Ossian's songs, and at a wider space the print
// leaves inside a letter, a pause in it, which the DTA does not record (SPACED: found by measuring the gaps between the
// lines of the page images, and each read on the scan); the passage after a break opens after a hard break
// (`breakBefore`), which no merge crosses.
//
// The reader of Goethe's prose from the DTA (readDta, sectionsOf, scenesOf, sectionUnits and the spelling fixes) is
// exported for the other works read alike: wilhelm-meisters-lehrjahre, die-wahlverwandtschaften and
// dichtung-und-wahrheit.

import { groupBlocks } from "../../lib/sources/prose-verse.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { dtaTei, normalizeDta, sections, teiDocument } from "./_dta.mjs";
import { frakturI } from "./_fraktur-i.mjs";
import { ckAtBreaks, wordsAtBreaks } from "./_line-breaks.mjs";

// ── Goethe's prose from the DTA ──────────────────────────────────────────────────────────────────────────────────
// Wilhelm Meisters Lehrjahre, Die Wahlverwandtschaften and Dichtung und Wahrheit read theirs with these too.

/**
 * U+E050 (private use): where a line set apart (a heading inside a chapter, a letter's date, the name over a song)
 * meets the text after it, while the text is grouped. It is no whitespace, so no sentence ends there and no passage
 * ends on the line; it becomes a line break after grouping.
 */
const LINE = "\uE050";
/** A scene break: a printed rule between two paragraphs of a section. */
export const BREAK = Symbol("break");

/**
 * Replacements made in a TEI file before it is read, [as the file has it, as read, how many times]: where the reading
 * of a line's end or a page's break goes wrong (a mark keyed as a hyphen, a paragraph closed inside a word), each read
 * on the page image. Throws unless each is found exactly that many times, so that a changed file is read again before
 * its fixes are.
 */
export function fixTei(xml, fixes, what) {
  let out = xml;
  for (const [from, to, times = 1] of fixes) {
    const found = out.split(from).length - 1;
    if (found !== times) throw new Error(`${what}: "${from}" is in the TEI file ${found} times, not ${times}`);
    out = out.replaceAll(from, to);
  }
  return out;
}

/**
 * Errata to the text as read, [as read, as printed or meant, how many times (1 if not given)]: `apply(text)` makes them
 * in one paragraph, line or heading, and `check()` throws unless each was made exactly that many times over the whole
 * work, so that none is lost when the source or the reading changes.
 */
export function errataFor(errata, what) {
  const made = errata.map(() => 0);
  return {
    apply: (text) =>
      errata.reduce((out, [from, to], i) => {
        const found = out.split(from).length - 1;
        made[i] += found;
        return found ? out.replaceAll(from, to) : out;
      }, text),
    check: () =>
      errata.forEach(([from, , times = 1], i) => {
        if (made[i] !== times) throw new Error(`${what}: the erratum "${from}" was made ${made[i]} times, not ${times}`);
      }),
  };
}

/**
 * The printed rules that are ornaments, not scene breaks: the one under a heading, and the one a print sets at the
 * head of each page (Werther's, before the running head's ornament), which the DTA keys after the page break.
 */
const ORNAMENTS = /(<pb\b[^>]*\/>(?:\s|<lb\/>)*|<\/head>(?:\s|<lb\/>)*)<milestone\b[^>]*\/>/g;

/**
 * A DTA file read as _dta.mjs reads it, after its fixes (fixTei), with each printed rule between two paragraphs a
 * scene break and the ornaments left out. `verse`: the opening words of the paragraphs the DTA keys as prose that the
 * print sets as verse, whose line breaks are kept; `sha256`: the file's digest; `gaps`: how many gaps the DTA marks
 * where its copy lacks pages, each the module's to account for; `ck`: the print spells "ck" within its lines, so that
 * its "k-k" at a line's end is "ck" too (ckAtBreaks in scripts/works/de/_line-breaks.mjs; not Werther, whose print
 * spells "kk"). The words a line's end breaks that are one ("den-" / "noch") are read as one (wordsAtBreaks).
 */
export function readDta(xml, { what, sha256, fixes = [], verse = [], gaps = 0, ck = false }) {
  pinned(xml, sha256, what);
  const fixed = wordsAtBreaks((ck ? ckAtBreaks : (text) => text)(fixTei(xml, fixes, what).replace(ORNAMENTS, "$1")));
  const found = new Set();
  const lineBreaks = (node) => {
    if (node.name !== "p") return "space";
    const text = normalizeDta(node.children.map((c) => (typeof c === "string" ? c : "")).join("")).replace(/\s+/g, " ").trim();
    const opening = verse.find((words) => text.startsWith(words));
    if (opening) found.add(opening);
    return opening ? "keep" : "space";
  };
  const doc = teiDocument(fixed, { milestones: "break", lineBreaks });
  for (const words of verse) if (!found.has(words)) throw new Error(`${what}: no paragraph of verse opens "${words}"`);
  if (doc.stats.strayHyphens) throw new Error(`${what}: ${doc.stats.strayHyphens} words broken across two blocks`);
  if (doc.stats.gaps !== gaps) throw new Error(`${what}: ${doc.stats.gaps} gaps in the transcription, not ${gaps}`);
  return doc;
}

/** The print's apostrophe, which the DTA keys straight in some files: the curved one (’), as the German works set it. */
export const curlyApostrophes = (text) => text.replace(/'/g, "’");

/**
 * German spacing: no space before a colon, semicolon, question or exclamation mark, where an older print sets one
 * and the DTA keys it ("Leidenschaft :"), nor around a compound's hyphen, which is a hyphen where the DTA keys an en dash.
 */
export const germanSpacing = (text) =>
  text
    .replace(/(?<=[\p{L}\p{N}’)])[ \u00A0\u2009\u202F]+(?=[:;!?])/gu, "")
    // The hyphen of a compound, which an older print sets with a space on each side ("Sanct - Gallen - Thor",
    // "Territorial - und Geleitsstreitigkeit"), and the DTA keys so.
    .replace(/(?<=\p{L}) -(?= (?:und|oder|bis)(?!\p{L}))/gu, "-")
    .replace(/(?<=\p{L}) - (?=\p{L})/gu, "-")
    // A compound's hyphen, which the transcription of some prints keys as an en dash ("National–Theaters", "Tanz– und
    // Fecht–Stunden").
    .replace(/(?<=\p{L})–(?=\p{L}| (?:und|oder|bis)(?!\p{L}))/gu, "-");

/**
 * A block of the DTA as a paragraph of the work: { kind, text }, "prose" (one line), "verse" (its lines joined by
 * "\n") or "line" (a line set apart, such as a heading inside a chapter or a letter's date, or a paragraph `lines`
 * names: the speakers' names the print centres over a dialogue), or BREAK. `read` puts the work's own spelling fixes on
 * each text (frakturI, the apostrophe …).
 */
export function paragraphOf(block, read, what, lines = new Set()) {
  if (block.kind === "break") return BREAK;
  if (block.kind === "lg") return { kind: "verse", text: block.lines.map((line) => read(line.trim())).join("\n") };
  if (block.kind === "head") return { kind: "line", text: read(block.text) };
  if (block.kind !== "p") throw new Error(`${what}: a ${block.kind} block`);
  const text = block.text.trim();
  if (text.includes("\n")) return { kind: "verse", text: text.split("\n").map((line) => read(line.trim())).filter(Boolean).join("\n") };
  return { kind: block.tag === "p" && !lines.has(text) ? "prose" : "line", text: read(text) };
}

/**
 * A section's paragraphs without the breaks that mark nothing: one at its start or end, and one after another.
 */
const trimBreaks = (paragraphs) => paragraphs.filter((p, i) => p !== BREAK || (i > 0 && paragraphs[i - 1] !== BREAK && paragraphs.slice(i + 1).some((q) => q !== BREAK) && paragraphs.slice(0, i).some((q) => q !== BREAK)));

/**
 * The DTA's runs of blocks (sections() of _dta.mjs, in reading order) as the work's sections [{ label, paragraphs }].
 * `labelOf(run)` gives where a run belongs: { label, heads, apart }, the section's label and the headings below it that
 * the print sets inside the section (a letter's or a diary's heading inside a chapter, a tale told in it), or null for
 * a run that is not the work's (it must hold nothing but rules). Runs with one label make one section; each of `heads`
 * becomes a line of its own where its run begins, after a break where text comes before it in the section, since the
 * print sets the piece apart (unless `apart` is false: a singer's name the transcription sets as a heading). `read` puts the work's spelling fixes on every text. `spaced` lists the opening words
 * of the paragraphs the print sets after a wider space than a paragraph's, a scene break the DTA does not record (see
 * the header): a break goes before each, and each must open exactly one paragraph.
 */
export function sectionsOf(runs, { what, labelOf, read, lines, spaced = [] }) {
  const found = spaced.map(() => 0);
  const out = [];
  let current = null;
  let heads = "";
  for (const run of runs) {
    const where = labelOf(run);
    if (!where) {
      const text = run.blocks.find((block) => block.kind !== "break");
      if (text) throw new Error(`${what}: text outside the work's sections: "${(text.text ?? text.lines?.join(" / ") ?? "").slice(0, 60)}"`);
      continue;
    }
    if (current?.label !== where.label) {
      if (out.some((section) => section.label === where.label)) throw new Error(`${what}: the section "${where.label}" twice`);
      out.push((current = { label: where.label, paragraphs: [] }));
      heads = "";
    }
    const key = where.heads.join("|");
    if (key && key !== heads) {
      if (where.apart !== false && current.paragraphs.some((p) => p !== BREAK)) current.paragraphs.push(BREAK);
      current.paragraphs.push(...where.heads.map((heading) => ({ kind: "line", text: read(heading.replace(/\s+/g, " ").trim()) })));
    }
    heads = key;
    for (const block of run.blocks) {
      const paragraph = paragraphOf(block, read, what, lines);
      const k = paragraph === BREAK ? -1 : spaced.findIndex((words) => paragraph.text.startsWith(words));
      if (k >= 0) {
        found[k] += 1;
        current.paragraphs.push(BREAK);
      }
      current.paragraphs.push(paragraph);
    }
  }
  spaced.forEach((words, k) => {
    if (found[k] !== 1) throw new Error(`${what}: ${found[k]} paragraphs open "${words}" after a wider space, not one`);
  });
  return out.map((section) => ({ ...section, paragraphs: trimBreaks(section.paragraphs) }));
}

/**
 * A section's paragraphs as its scenes, each a list of groupBlocks blocks ({ text, verse, before }, see
 * scripts/lib/sources/prose-verse.mjs): a scene ends at a BREAK; a line set apart is joined to the block after it
 * (LINE), or to the one before where it closes a scene, so that a passage never ends on it; a block of verse or a line
 * starts a line, a stanza after a stanza after a blank line, and the prose after them a line again.
 */
export function scenesOf(paragraphs, what) {
  const scenes = [[]];
  let pending = [];
  for (const paragraph of [...paragraphs, BREAK]) {
    const scene = scenes.at(-1);
    if (paragraph === BREAK || paragraph.kind === "line") {
      if (paragraph !== BREAK) {
        pending.push(paragraph.text);
        continue;
      }
      if (pending.length) {
        if (!scene.length) throw new Error(`${what}: a scene of headings alone: "${pending.join(" / ")}"`);
        scene.at(-1).text += LINE + pending.join(LINE);
        pending = [];
      }
      if (scene.length) scenes.push([]);
      continue;
    }
    const previous = scene.at(-1);
    const verse = paragraph.kind === "verse";
    const before = pending.length || verse || previous?.verse ? (verse && previous?.verse && !pending.length ? "\n\n" : "\n") : " ";
    const text = pending.length ? pending.join(LINE) + LINE + paragraph.text : paragraph.text;
    scene.push({ text, verse, before });
    pending = [];
  }
  return scenes.filter((scene) => scene.length);
}

/**
 * A section's scenes (scenesOf) as units { section, text, joinBefore?, opens?, closes?, breakBefore? }: each scene
 * grouped apart with groupBlocks, which cuts a sentence longer than a card at its clauses (after a comma where no ; or :
 * will do), joins a fragment too short for a passage to a neighbour, reads every passage back against the text and
 * throws if anything would be left out; the first unit of each scene after the first opens after a hard break
 * (`breakBefore`), which no merge crosses, and follows the text before it as its first block does (`joinBefore`).
 */
export function sectionUnits(scenes, helpers, { section, what, quoteStyle }) {
  return scenes.flatMap((scene, k) =>
    groupBlocks(scene, helpers, { what: `${what}: ${section}`, quoteStyle, commas: true, fragments: "before" }).map((unit, i) => ({
      section,
      ...unit,
      text: unit.text.replaceAll(LINE, "\n"),
      // A scene after a break follows the one before as its first block follows the text before it.
      ...(k > 0 && i === 0 ? { breakBefore: true, ...(scene[0].before !== " " ? { joinBefore: scene[0].before } : {}) } : {}),
    })),
  );
}

/** A heading as a section label: without its final full stop or comma, its blanks single. */
export const label = (heading) => heading.replace(/\s+/g, " ").trim().replace(/[.,]$/, "");

// ── Die Leiden des jungen Werthers ───────────────────────────────────────────────────────────────────────────────

const ID = "die-leiden-des-jungen-werthers";

/**
 * The two parts: their TEI files and digests, and the fixes each needs in its TEI file where a line's end is misread:
 * the print's hyphen, which it sets like a comma, keyed as a comma; a comma it sets high at a line's end keyed as a
 * hyphen, which would join two words into one; and a hyphen its worn type left unprinted (see the header).
 */
export const PARTS = [
  {
    title: "Erster Theil",
    dirName: "goethe_werther01_1774",
    sha256: "ed9238dafd2ed6d434ed4d80ffb2b317d2e97c4d03c2c8728cd7bc3d9f01b48f",
    fixes: [
      ["mit einem leichtfertigen Laͤcheln-<lb/>", "mit einem leichtfertigen Laͤcheln,<lb/>"],
      ["ſchaden zuweilen-<lb/>", "ſchaden zuweilen,<lb/>"],
      ["und weis-<lb/>", "und weis,<lb/>"],
      ["als eine Krank,<lb/>", "als eine Krank-<lb/>"],
      ["als das, als vor<lb/>", "als das, als vor-<lb/>"],
      ["Soll ich das Thor<lb/>", "Soll ich das Thor-<lb/>"],
    ],
  },
  {
    title: "Zweyter Theil",
    dirName: "goethe_werther02_1774",
    sha256: "8597298990e4f3dfe6a17add94960da86b3a8e46891618147a8d6170737ebbf7",
    fixes: [
      ["und mur,<lb/>", "und mur-<lb/>"],
      ["dich aus ſei,<lb/>", "dich aus ſei-<lb/>"],
      ["und dem’s da<lb/>", "und dem’s da-<lb/>"],
      ["Jch arbei<lb/>", "Jch arbei-<lb/>"],
    ],
  },
];

/**
 * Errata, [as read, as printed or meant, how many times], each read on the DTA's page images (see the header). The
 * first are the book's own (p. 224): "cheint" for "scheint" (p. 116) and "ürer" for "über" (p. 199) the DTA already
 * reads right.
 */
export const ERRATA = [
  // The book's errata.
  ["Gestalten, als der Würmgen", "Gestalten, all der Würmgen"],
  ["wird schwerer halten", "wird schwer halten"],
  ["Vetter, sagt’ ich, indem", "Vetter? sagt’ ich, indem"],
  ["verwandt zu seyn. O! sagte", "verwandt zu seyn? O! sagte"],
  ["von Lotten annahmen", "von Lotten annehmen"],
  ["So eine warme grosse Freude", "So eine wahre warme Freude"],
  ["Kein und, kein Bindwörtchen", "Kein Und, kein Bindwörtchen"],
  ["Salmar versprach", "Salgar versprach"],
  ["auf fernen Hügel.", "auf fernen Hügeln."],
  // The print's slips: a word misprinted, and a letter its type left out.
  ["Landes Wundersttreiche", "Landes Wunderstreiche"],
  ["den Homer verdr ngt.", "den Homer verdrängt."],
  ["sagte Lette, so", "sagte Lotte, so"],
  ["der bulden kann", "der dulden kann"],
  ["auch Krast genug", "auch Kraft genug"],
  ["mit Tropsen des", "mit Tropfen des"],
  ["als dus’ velleicht liesest", "als dus’ vielleicht liesest"],
  ["endlich bedecktwar!", "endlich bedeckt war!"],
  ["bitte um Vegebung,", "bitte um Vergebung,"],
  ["Schritt vor Schrit und", "Schritt vor Schritt und"],
  ["des süßten Mileidens.", "des süßten Mitleidens."],
  ["meinen Salgax erschlagen", "meinen Salgar erschlagen"],
  // The keyers' slips: letters Fraktur sets alike (ſ and f, b and h, n and u …) keyed as the other.
  ["der tiesen Nacht", "der tiefen Nacht"],
  ["Unternehmung schiehen;", "Unternehmung schieben;"],
  ["von einem Geschöpse,", "von einem Geschöpfe,"],
  ["dieser Hestigkeit", "dieser Heftigkeit"],
  ["zuschreiben känn.", "zuschreiben kann."],
  ["Wenn ich Blur sähe", "Wenn ich Blut sähe"],
  ["mein Herz konnen.", "mein Herz kennen."],
  ["Seinen Begen trug", "Seinen Bogen trug"],
  ["alle Beränderungen,", "alle Veränderungen,"],
  ["nicht lieser in den", "nicht tiefer in den"],
  ["einen Wek mirzubringen", "einen Wek mitzubringen"],
  ["vorsezte ich, es ist", "versezte ich, es ist"],
  ["der Mensch ist Menfch,", "der Mensch ist Mensch,"],
  ["das sür meine Seele", "das für meine Seele"],
  ["Ich fuche, antwortete", "Ich suche, antwortete"],
  ["nicht so ost zu sehn", "nicht so oft zu sehn"],
  ["ich so ost in meinem", "ich so oft in meinem"],
  ["Wesens zu sühlen,", "Wesens zu fühlen,"],
  ["Sie beschästigte sich", "Sie beschäftigte sich"],
  ["und sindest dich", "und findest dich"],
  ["der Welt läust doch", "der Welt läuft doch"],
  ["des Teusels werden", "des Teufels werden"],
  ["von funszehn Jahren", "von funfzehn Jahren"],
  ["einander insosern", "einander insofern"],
  ["Ich lause in den", "Ich laufe in den"],
  ["fieberhaften Zweiseln.", "fieberhaften Zweifeln."],
  ["so besreundet bin", "so befreundet bin"],
  ["der künstig drohenden", "der künftig drohenden"],
  ["gieng tieffinnig", "gieng tiefsinnig"],
  ["Entschluß besestiget,", "Entschluß befestiget,"],
  ["diesem Dintensaß;", "diesem Dintenfaß;"],
  ["schon öster vorgeworfen", "schon öfter vorgeworfen"],
  ["gelegt haft, der", "gelegt hast, der"],
  ["die elendesien erbärmlichsten", "die elendesten erbärmlichsten"],
  ["schweren Sommerlagswanderung", "schweren Sommertagswanderung"],
  ["mit Bauerhäufern", "mit Bauerhäusern"],
  ["keinen der Wütische", "keinen der Wünsche"],
  ["in einem Sästgen bey", "in einem Säftgen bey"],
  ["über Aelker und", "über Aekker und"],
];

/**
 * The paragraphs the print sets after a wider space inside a letter, a pause in it, by their opening words: found by
 * measuring the gaps between the lines of the page images (a gap at a paragraph's end a line wider than the usual
 * one), and each read on the scan (see the header).
 */
export const SPACED = [
  "Aber eine rechte gute Art Volks",
  "Die Sonne war noch eine Viertelstunde",
  "Wie ich jünger war, sagte sie",
  "Das volle warme Gefühl meines Herzens",
  "Bruder, nur die Erinnerung jener Stunden",
  "Es hat sich vor meiner Seele wie ein Vorhang",
  "Ach sie schläft ruhig",
  "Albert hatte mir versprochen",
  "Erst hast du zwischen den Castanienbäumen",
  "Ich hatte mich etwa eine halbe Stunde",
  "Lotte, sagt ich, indem ich ihr die Hand",
  "Und ob die lieben Abgeschiednen",
  "Lotte! rief ich aus, indem ich mich vor",
  "Und, darf ich’s sagen? Warum nicht",
  "Ein unerträglicher Mensch hat mich unterbrochen",
  "Das könnte man, sagte er mit einem kalten",
  "Er kam nach Hause, nahm seinem Burschen",
  "Montags früh, den ein und zwanzigsten",
  "Gegen fünfe kam er nach Hause",
  "Und es erscheint in seiner Kraft",
  "Er kam an’s Stadtthor",
];

/** The fictional editor's account of Werther's last days, which ends the novel: one section, its letters and songs within it. */
const EDITOR = "Der Herausgeber an den Leser.";
/** The label of the editor's preface, which the print sets without a heading. */
const PREFACE = "Vorrede";
/** A month the print abbreviates: a letter's date keeps the stop after it ("am 8. Aug."). */
const SHORT_MONTH = /\b(?:Jan|Febr|Aug|Sept|Okt|Nov|Dec|Dez)\.$/;
/** A letter's date as its section's label: as printed, without a final stop that ends no abbreviation. */
const dateLabel = (dateline) => (SHORT_MONTH.test(dateline.trim()) ? dateline.replace(/\s+/g, " ").trim() : label(dateline));

/** The novel's text as sections [{ label, paragraphs }] in reading order (see the header). */
export function werther(xmls, { errata = ERRATA } = {}) {
  const fixes = errataFor(errata, ID);
  const read = (text) => fixes.apply(germanSpacing(curlyApostrophes(frakturI(text))));
  const runs = [];
  for (const [p, part] of PARTS.entries()) {
    const what = `${ID}: ${part.dirName}`;
    const doc = readDta(xmls[p], { what, sha256: part.sha256, fixes: part.fixes });
    if (p === 0) runs.push(...sections(doc.front).map((run) => ({ ...run, part, preface: true })));
    runs.push(...sections(doc.body).map((run) => ({ ...run, part })));
  }
  // Each letter's date is its section's label, until the editor's account begins; everything after belongs to that.
  let letter = null;
  let editor = null;
  const labelled = runs.map((run) => {
    const text = run.blocks.some((block) => block.kind !== "break");
    if (run.preface) {
      if (text && run.type !== "preface") throw new Error(`${ID}: a ${run.type} before the letters`);
      return { ...run, where: text ? { label: PREFACE, heads: [] } : null };
    }
    if (run.path.includes(EDITOR) || editor) {
      editor ??= `${run.part.title}, ${label(EDITOR)}`;
      return { ...run, where: { label: editor, heads: run.path.filter((heading) => heading !== EDITOR) } };
    }
    if (run.type === "diaryEntry" && run.blocks[0]?.tag === "dateline") {
      letter = `${run.part.title}, ${dateLabel(run.blocks[0].text)}`;
      return { ...run, blocks: run.blocks.slice(1), where: { label: letter, heads: [] } };
    }
    // A heading under a letter's date ("Zur Nachricht."), and the rules between the letters.
    if (run.path.length === 1 && letter && text) return { ...run, where: { label: letter, heads: run.path } };
    return { ...run, where: null };
  });
  const out = sectionsOf(labelled, { what: ID, labelOf: (run) => run.where, read, spaced: SPACED });
  fixes.check();
  return out;
}

export default {
  id: ID,
  title: "Die Leiden des jungen Werthers",
  englishTitle: "The Sorrows of Young Werther",
  language: "de",
  author: "Johann Wolfgang von Goethe",
  category: "novels",
  yearLabel: "1774",
  description: "In Briefen an seinen Freund Wilhelm erzählt der junge Werther von Wahlheim, von seiner Liebe zu Lotte, die mit Albert verlobt ist, und von seinem Scheitern bei der Gesandtschaft, bis der Herausgeber von seinen letzten Tagen und seinem Tod berichtet.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${PARTS[0].dirName}` },
  books: [
    {
      title: "Die Leiden des jungen Werthers",
      load: () => Promise.all(PARTS.map((part) => dtaTei("kernBelletristik", part.dirName))),
      units: (xmls, helpers) => {
        const units = werther(xmls).flatMap(({ label: section, paragraphs }) =>
          sectionUnits(scenesOf(paragraphs, `${ID}: ${section}`), helpers, { section, what: ID, quoteStyle: "low" }),
        );
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

// Mozart auf der Reise nach Prag, Eduard Mörike (1804–1875): the novella of Mozart's day at Count Schinzberg's castle
// on his way to the first performance of Don Juan, first printed in Cotta's Morgenblatt für gebildete Leser (July and
// August 1855, Nos. 30–33), and as a book (Stuttgart and Augsburg: Cotta) in November 1855, dated 1856.
//
// Source: the Deutsches Textarchiv's TEI file moerike_mozart_1856 (copy: Staatsbibliothek zu Berlin, 19 ZZ 6772), read
// by OCR and corrected by native speakers to the DTA's rules, from its core-corpus Belletristik ZIP of 10 February
// 2026, which scripts/works/de/_dta.mjs pins by SHA-256; the file is pinned besides (TEI_SHA256). The XML is CC BY-SA
// 4.0, credited (`credit`); the text itself is in the public domain. Edition: the book of 1856, which Mörike revised
// from the Morgenblatt's text, the last he saw through the press; its print is in Fraktur, and the DTA's is the one
// proofread transcription of an old printing (Gutenberg's comes from Projekt Gutenberg-DE, and the DTA's other copy,
// moerike_mozart_1910, is a later anthology's).
//
// Cleaning: _dta.mjs applies the German works' spelling rule (ſ becomes s, a word broken at a line's end is joined) and
// leaves out the running heads, the signatures and Mörike's four footnotes (the German of the Italian song, Salieri's
// nickname, the portrait of Mozart, the count of the opera's numbers); the print's spelling and punctuation stay
// ("seyn", "Comödienwald", "allmählig"). The apostrophe is the curved one throughout. The book's own errata (its
// "Berichtigungen", p. [115]) are applied: "mit" for "in" (p. 45) and "Spitzen" for "Aeste" (p. 65). The transcription
// was collated word by word and mark by mark with the DTA's moerike_mozart_1910 (Globus, Berlin, 1910), an independent
// reading of a later printing of the same text, and every difference that was not that edition's spelling was read on
// the 1856 page images: the misreadings found (ERRATA) are letters Fraktur sets alike ("Neue" for "Reue", "Rumer" for
// "Numer", "feinigen", "steißigsten", "bervor", "Mar" and "Texis" for "Max" and "Texts", "Vertrags", "hatte" for
// "hätte", "weiden" for "werden", "u. f. f." for "u. s. f."), a lost ending and a lost word ("verheimliche",
// "Haupt-Spitzbub Italiene") and four marks. The print's own slips stay ("versetze er", "wegfiel. der"). The words that
// a reading of Fraktur might confuse were also looked for against a word list of the DTA's core corpus, and none was
// found wrong.
//
// Left out: the title pages and the imprint, the footnotes, the book's errata list (applied instead) and its closing
// rules. Kept: Mörike's dedication to his friends Louis Hetsch and Friedrich Ernst Kauffmann, set in its lines.
//
// Lines set as the print sets them: the dedication, Zerline's Italian song, the verses on the orange tree, the lines of
// Horace in Max's speech, the toast the count, Max and Mozart sing (one run of lines with the singers' names over them,
// which the transcription parts into stanzas: FIXES) and the Bohemian song that closes the novella. Each is a block of
// lines, a stanza after another after a blank line, and the prose after it starts a line.
//
// Sections: the novella has no parts of its own, so its passages are cited by the stage of the story they fall in, the
// passages divided into five equal runs: Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (TALE_STAGES.de in
// scripts/lib/corpus-rules.mjs). The dedication opens the first. It is grouped at the usual size all the same, which
// comes to more than the 250 passages of a full text.
//
// Passages: the text grouped scene by scene with groupBlocks (scripts/lib/sources/prose-verse.mjs), which groups as
// groupProse does after cutting each sentence longer than a card at its clauses (after a comma where no ; or : will
// do), joins a fragment too short for a passage to a neighbour and reads every passage back against the text, so that
// nothing is left out, repeated or changed. A scene ends at the dedication's end and at the printed rule before the
// last part (p. 110), and the passage after it opens after a hard break (`breakBefore`), which no merge crosses. A
// quotation a passage cuts is closed and reopened (`opens`, `closes`), and so is one inside another, which the print
// sets in the same „ “ (Mozart's words in his wife's tale); where a paragraph of such a tale opens with a speech inside
// it, the print sets one „ for the two, and a passage that opens there opens with the tale's own as well.
//
// The reader of DTA prose below (readDta, sectionsOf, scenesOf, sceneUnits, byStage and the spelling helpers) is
// exported for the other works read alike: flegeljahre, lenz and simplicissimus.

import { taleStagesFor } from "../../lib/corpus-rules.mjs";
import { groupBlocks } from "../../lib/sources/prose-verse.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { dtaTei, normalizeDta, plain, sections, teiDocument } from "./_dta.mjs";

// ── Prose from the DTA ───────────────────────────────────────────────────────────────────────────────────────────
// Flegeljahre, Lenz and Der Abentheurliche Simplicissimus read theirs with these too.

/** A scene break: a printed rule between two paragraphs, or a heading inside a section. */
export const BREAK = Symbol("break");
/**
 * U+E050 (private use): where a line set apart (a heading inside a section, a chapter's argument) meets the text after
 * it, or the text before it where it closes a scene, while the text is grouped. It is no whitespace, so no sentence
 * ends there and no passage ends on the line; it becomes a line break after grouping.
 */
const LINE = "\uE050";

/**
 * Replacements made in a TEI file before it is read, [as the file has it, as read, how many times (1 if not given)]:
 * where the reading of a line's end or a page's break goes wrong, or a gap the transcription leaves is filled, each
 * read on the page image. Throws unless each is found exactly that many times, so that a changed file is read again
 * before its fixes are.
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
 * A DTA file read as _dta.mjs reads it, after its fixes (fixTei), each printed rule a { kind: "break" } block.
 * `verse`: the opening words of the paragraphs the DTA keys as prose whose lines the print sets as lines (a
 * dedication's), kept with their line breaks; `sha256`: the file's digest; `gaps`: how many gaps the transcription
 * leaves after the fixes (an illegible letter, a line left out as insignificant), each the module's to account for;
 * `lineQuotes`: _dta.mjs's option, "drop" for a print that repeats a quotation's mark at the start of each of its
 * lines; `lines`: the elements whose line breaks are kept besides (a letter's closing lines, set as `signed`);
 * `transform`: what the module does to the whole file after its fixes (Flegeljahre's lines set apart); `ck`: the print
 * spells "ck" within its lines, so that its "k-k" at a line's end is "ck" too (teiDocument's `ck` in _dta.mjs). The
 * words a line's end breaks that are one ("den-" / "noch") are read as one (teiDocument's `joinWords`).
 */
export function readDta(xml, { what, sha256, fixes = [], verse = [], gaps = 0, lineQuotes = "keep", lines = [], transform = (t) => t, ck = false }) {
  pinned(xml, sha256, what);
  const fixed = transform(fixTei(xml, fixes, what));
  const found = new Set();
  const lineBreaks = (node) => {
    if (lines.includes(node.name)) return "keep";
    if (node.name !== "p") return "space";
    const text = normalizeDta(plain(node));
    const opening = verse.find((words) => text.startsWith(words));
    if (opening) found.add(opening);
    return opening ? "keep" : "space";
  };
  const doc = teiDocument(fixed, { milestones: "break", lineBreaks, lineQuotes, ck });
  for (const words of verse) if (!found.has(words)) throw new Error(`${what}: no paragraph set in lines opens "${words}"`);
  if (doc.stats.strayHyphens) throw new Error(`${what}: ${doc.stats.strayHyphens} words broken across two blocks`);
  if (doc.stats.gaps !== gaps) throw new Error(`${what}: ${doc.stats.gaps} gaps in the transcription, not ${gaps}`);
  return doc;
}

/** The print's apostrophe, which the DTA keys straight: the curved one (’), as the German works set it. */
export const curlyApostrophes = (text) => text.replace(/'/g, "’");

/**
 * A block of the DTA as a paragraph of the work: { kind, text }, "prose" (one line), "verse" (its lines joined by
 * "\n"), "line" (a line set apart that opens what follows: a heading inside a section, a chapter's argument, a title or
 * a salute, `dateline` …), "close" (a line set apart that closes what goes before it: a letter's signature, `signed`,
 * or what a `closer` holds) or
 * "item" (an item of a list, a line of its own), or BREAK. The lines a "line" or "close" keeps are joined by LINE.
 * `read` puts the work's own spelling fixes on each text.
 */
export function paragraphOf(block, read, what) {
  if (block.kind === "break") return BREAK;
  if (block.kind === "lg") return { kind: "verse", text: block.lines.map((line) => read(line.trim())).join("\n") };
  if (block.kind === "head") return { kind: "line", text: read(block.text) };
  if (block.kind !== "p") throw new Error(`${what}: a ${block.kind} block`);
  const lines = block.text.trim().split("\n").map((line) => read(line.trim())).filter(Boolean);
  if (block.tag === "signed" || block.within.includes("closer")) return { kind: "close", text: lines.join(LINE) };
  if (block.tag === "item") return { kind: "item", text: lines.join(" ") };
  if (block.tag !== "p" || block.within.includes("argument")) return { kind: "line", text: lines.join(LINE) };
  if (lines.length > 1) return { kind: "verse", text: lines.join("\n") };
  return { kind: "prose", text: lines[0] };
}

/** A section's paragraphs without the breaks that mark nothing: one at its start or end, and one after another. */
const trimBreaks = (paragraphs) =>
  paragraphs.filter((p, i) => p !== BREAK || (i > 0 && paragraphs[i - 1] !== BREAK && paragraphs.slice(i + 1).some((q) => q !== BREAK) && paragraphs.slice(0, i).some((q) => q !== BREAK)));

/**
 * The DTA's runs of blocks (sections() of _dta.mjs, in reading order) as the work's sections [{ label, paragraphs }].
 * `labelOf(run)` gives where a run belongs: { label, heads, blocks? }, the section's label, the headings below it that
 * the print sets inside the section (each becomes a line of its own where the first run under it begins, after a break
 * where text comes before it in the section), and the run's blocks where the module leaves some out; or null for a run
 * that is not the work's, which must hold nothing but rules. Runs with one label make one section. `read` puts the
 * work's spelling fixes on every text.
 */
export function sectionsOf(runs, { what, labelOf, read }) {
  const out = [];
  let current = null;
  let heads = [];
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
      heads = [];
    }
    // The headings this run opens: those below the ones it shares with the run before (a subdivision's heading under
    // its division's, which stands already).
    let shared = 0;
    while (shared < where.heads.length && shared < heads.length && where.heads[shared] === heads[shared]) shared++;
    const opened = where.heads.slice(shared);
    if (opened.length) {
      if (current.paragraphs.some((p) => p !== BREAK)) current.paragraphs.push(BREAK);
      current.paragraphs.push(...opened.map((heading) => ({ kind: "line", text: read(heading.replace(/\s+/g, " ").trim()) })));
    }
    heads = where.heads;
    for (const block of where.blocks ?? run.blocks) current.paragraphs.push(paragraphOf(block, read, what));
  }
  return out.map((section) => ({ ...section, paragraphs: trimBreaks(section.paragraphs) }));
}

/**
 * A section's paragraphs as its scenes, each a list of groupBlocks blocks ({ text, verse, before }, see
 * scripts/lib/sources/prose-verse.mjs): a scene ends at a BREAK; a line set apart is joined to the block after it
 * (LINE), or to the one before where it closes a scene, and a closing line to the block before it, so that a passage
 * never ends on a line that opens what follows nor opens on one that closes what goes before; a block of verse, a line
 * or an item of a list starts a line, a stanza after a stanza after a blank line, and the prose after them a line
 * again, as does the text after a closing line (a letter's signature).
 */
export function scenesOf(paragraphs, what) {
  const scenes = [[]];
  let pending = [];
  // Whether the scene's last block ends on a closing line.
  let closed = false;
  for (const paragraph of [...paragraphs, BREAK]) {
    const scene = scenes.at(-1);
    if (paragraph !== BREAK && paragraph.kind === "close" && scene.length) {
      scene.at(-1).text += LINE + [...pending, paragraph.text].join(LINE);
      pending = [];
      closed = true;
      continue;
    }
    if (paragraph === BREAK || paragraph.kind === "line" || paragraph.kind === "close") {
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
      closed = false;
      continue;
    }
    const previous = scene.at(-1);
    const verse = paragraph.kind === "verse";
    const item = paragraph.kind === "item";
    const before = pending.length || verse || item || closed || previous?.verse || previous?.item ? (verse && previous?.verse && !pending.length ? "\n\n" : "\n") : " ";
    const text = pending.length ? pending.join(LINE) + LINE + paragraph.text : paragraph.text;
    scene.push({ text, verse, item, before });
    pending = [];
    closed = false;
  }
  return scenes.filter((scene) => scene.length);
}

/**
 * Verse with the lines `lines` names ([line, how many times]: a singer's name set over the lines he sings) held to the
 * line after them (LINE), so that no passage ends on one; throws unless each stands so as often as it says.
 */
export function holdLines(paragraphs, lines, what) {
  const found = lines.map(() => 0);
  const out = paragraphs.map((paragraph) => {
    if (paragraph === BREAK || paragraph.kind !== "verse") return paragraph;
    const text = paragraph.text
      .split("\n")
      .map((line, i, all) => {
        const k = lines.findIndex(([name]) => name === line);
        if (k < 0 || i === all.length - 1) return `${line}\n`;
        found[k] += 1;
        return `${line}${LINE}`;
      })
      .join("")
      .replace(/\n$/, "");
    return { ...paragraph, text };
  });
  lines.forEach(([name, times], k) => {
    if (found[k] !== times) throw new Error(`${what}: the line "${name}" is held to the next ${found[k]} times, not ${times}`);
  });
  return out;
}

/** U+300C and U+300D, which no German text has: the marks of a quotation inside another while a scene is grouped. */
const [INNER_OPEN, INNER_CLOSE] = ["\u300C", "\u300D"];

/**
 * The prints quote inside a quotation with the same „ “ (Mozart's words inside his wife's tale, a line of Horace in
 * Max's speech), and groupProse follows one level of quotation only: where a passage cut a quotation inside another, it
 * would close and reopen the outer one alone. So while a scene is grouped, a quotation inside another is set in other
 * marks (INNER_OPEN, INNER_CLOSE), which groupBlocks closes and reopens as an inner style inside the marks groupProse
 * adds (`inner`), and innerMarks sets them back. A paragraph of prose opens outside any quotation, as groupProse reads
 * it (one that carries a speech on opens with its „ again), so its first „ is the outer one, and a closing mark with no
 * quotation open in it closes one it carries on, and stays; verse carries on the quotation open before it. Returns the
 * scene so marked and the print's closing marks of the inner quotations (“, ” or ‟), in order.
 */
function nestQuotes(scene, what) {
  const closers = [];
  let depth = 0;
  const marked = scene.map((block) => {
    if (block.text.includes(INNER_OPEN) || block.text.includes(INNER_CLOSE)) throw new Error(`${what}: a text with U+300C or U+300D: "${block.text.slice(0, 60)}"`);
    if (!block.verse) depth = 0;
    const text = block.text.replace(/[„“”‟]/g, (mark) => {
      if (mark === "„") return ++depth >= 2 ? INNER_OPEN : mark;
      if (depth === 0) return mark;
      if (depth-- >= 2) {
        closers.push(mark);
        return INNER_CLOSE;
      }
      return mark;
    });
    return { ...block, text };
  });
  return { marked, closers };
}

/**
 * Units grouped from nestQuotes' scene with the print's marks set back: in the text, each inner closing mark is the
 * print's (`closers`, in order); in the marks a cut added (`opens`, `closes`), the inner ones are „ and “.
 */
function innerMarks(units, closers, what) {
  const queue = [...closers];
  const added = (text) => text.replaceAll(INNER_OPEN, "„").replaceAll(INNER_CLOSE, "“");
  const out = units.map((unit) => {
    const [opens, closes] = [unit.opens ?? "", unit.closes ?? ""];
    const body = unit.text.slice(opens.length, unit.text.length - closes.length);
    const text = body.replaceAll(INNER_OPEN, "„").replace(new RegExp(INNER_CLOSE, "g"), () => queue.shift());
    return { ...unit, text: added(opens) + text + added(closes), ...(unit.opens !== undefined && { opens: added(opens) }), ...(unit.closes !== undefined && { closes: added(closes) }) };
  });
  if (queue.length || out.some((unit) => unit.text.includes("undefined"))) throw new Error(`${what}: the inner quotations' marks do not come back`);
  return out;
}

/**
 * Scenes (scenesOf) as units { text, joinBefore?, opens?, closes?, breakBefore? }: each scene grouped apart with
 * groupBlocks, which cuts a sentence longer than a card at its clauses (after a comma where no ; or : will do), joins a
 * fragment too short for a passage to a neighbour, reads every passage back against the text and throws if anything
 * would be left out; the first unit of each scene after the first opens after a hard break (`breakBefore`), which no
 * merge crosses. With the quotation style "low" („…“), a quotation inside another is closed and reopened where a
 * passage cuts it (nestQuotes). `prepare` and `restore` let a module hide a mark from grouping and give it back after
 * (the virgule of Simplicissimus); `restore(prepare(text))` must be the text. `sentences`: splitSentences' options,
 * as groupProse takes them (a module's `abbreviations`).
 */
export function sceneUnits(scenes, helpers, { what, quoteStyle, prepare = (t) => t, restore = (t) => t, sentences }) {
  return scenes.flatMap((scene, k) => {
    const prepared = scene.map((block) => ({ ...block, text: prepare(block.text) }));
    const { marked, closers } = quoteStyle === "low" ? nestQuotes(prepared, what) : { marked: prepared, closers: [] };
    const grouped = groupBlocks(marked, helpers, { what, quoteStyle, commas: true, fragments: "before", inner: quoteStyle === "low" ? ["corner"] : [], ...(sentences ? { sentences } : {}) });
    return innerMarks(grouped, closers, what).map((unit, i) => ({
      ...unit,
      text: restore(unit.text).replaceAll(LINE, "\n"),
      ...(unit.opens !== undefined && { opens: restore(unit.opens) }),
      ...(unit.closes !== undefined && { closes: restore(unit.closes) }),
      ...(k > 0 && i === 0 ? { breakBefore: true } : {}),
    }));
  });
}

/** Units cited by the stage of the story they fall in, the units divided into five equal runs (TALE_STAGES.de). */
export const STAGES = taleStagesFor("de");
export const byStage = (units) => units.map((unit, i) => ({ ...unit, section: STAGES[Math.floor((i * STAGES.length) / units.length)] }));

// ── Mozart auf der Reise nach Prag ───────────────────────────────────────────────────────────────────────────────

const ID = "mozart-auf-der-reise-nach-prag";
export const DIR_NAME = "moerike_mozart_1856";
const TEI_SHA256 = "307556323946bc6548429db1ac8dc3da130e86c07e829ec739b64ce51456bdf7";

/**
 * Fixes to the TEI file, [as the file has it, as read, how many times]: the toast the count, Max and Mozart sing
 * (pp. 70–71) is one run of lines in the print, the singers' names set over their lines with no space between them,
 * which the transcription parts into a stanza for each singer and a page.
 */
export const FIXES = [
  ['</lg> <lg n="2"> <l rendition="#c"><hi rendition="#b #g">Max</hi> (fortfahrend)', '<l rendition="#c"><hi rendition="#b #g">Max</hi> (fortfahrend)'],
  ['</lg> <lg n="3">     <l rendition="#c"><hi rendition="#b #g">Mozart</hi>', '<l rendition="#c"><hi rendition="#b #g">Mozart</hi>'],
  ['</lg> <lg n="4">     <l rendition="#c"><hi rendition="#b #g">Graf</hi>', '<l rendition="#c"><hi rendition="#b #g">Graf</hi>'],
  ['</lg>\n<pb n="71" facs="#f0083"/>\n<lg n="5"> ', '\n<pb n="71" facs="#f0083"/>\n'],
  ['</lg> <lg n="6">     <l rendition="#c"><hi rendition="#fr">Max</hi>.', '<l rendition="#c"><hi rendition="#fr">Max</hi>.'],
  ['</lg> <lg n="7">     <l rendition="#c"><hi rendition="#fr">Mozart</hi>.', '<l rendition="#c"><hi rendition="#fr">Mozart</hi>.'],
  ['</lg> <lg n="8">     <l rendition="#c"><hi rendition="#fr">Alle drei</hi>', '<l rendition="#c"><hi rendition="#fr">Alle drei</hi>'],
];

/**
 * Errata, [as read, as printed or meant, how many times (1 if not given)], each read on the DTA's page images (see the
 * header): the book's own two (its "Berichtigungen", p. [115]), then the transcription's misreadings.
 */
export const ERRATA = [
  // The book's errata: p. 45, line 9, "mit" for "in"; p. 65, line 9, "Spitzen" for "Aeste".
  ["die Ehre der Bekanntschaft in diesem", "die Ehre der Bekanntschaft mit diesem"],
  ["die klirrenden Aeste seines", "die klirrenden Spitzen seines"],
  // Letters Fraktur sets alike, read as the other: R and N, f and long s, b and h, x and r, e and o, a and ä.
  ["das Gefühl der Neue nicht", "das Gefühl der Reue nicht"],
  ["eine kleine leichte Rumer", "eine kleine leichte Numer"],
  ["den feinigen dem", "den seinigen dem"],
  ["der steißigsten Geiger", "der fleißigsten Geiger"],
  ["sein Blatt bervor", "sein Blatt hervor"],
  ["die Spitze abgebrochen und Mar mag", "die Spitze abgebrochen und Max mag"],
  ["den umgearbeiteten Rest seines Texis", "den umgearbeiteten Rest seines Texts"],
  ["Die Wirkung eines solchen Vertrags", "Die Wirkung eines solchen Vortrags"],
  ["für Eugenien hatte der Zufall", "für Eugenien hätte der Zufall"],
  ["Was weiden sie in Wien", "Was werden sie in Wien"],
  ["Ah la la u. f. f.", "Ah la la u. s. f."],
  // Letters and words the transcription lost.
  ["nicht zu verheimliche!", "nicht zu verheimlichen!"],
  ["Haupt-Spitzbub Italiene", "Haupt-Spitzbub von Italiene"],
  // Its marks.
  ["Noch der Teufel holt vorher.", "Noch der Teufel holt vorher,"],
  ["so wollen wir dem, Querkopf", "so wollen wir dem Querkopf"],
  ["rannte an ihm vorbei, er fragte", "rannte an ihm vorbei; er fragte"],
  ["seines Einkaufs doppelt:", "seines Einkaufs doppelt;"],
];

/** The dedication's first words: its lines are kept as the print sets them. */
const DEDICATION = "Seinen Freunden,";
/** The singers' names the print sets over their lines in the toast, each with how many times it stands there. */
const SINGERS = [
  ["Max (fortfahrend).", 1],
  ["Mozart.", 2],
  ["Graf.", 1],
  ["Max.", 1],
  ["Alle drei con forza.", 1],
];

/** The novella's text as one section's paragraphs: the dedication, a break, and the story (see the header). */
export function mozart(xml, { errata = ERRATA } = {}) {
  const fixes = errataFor(errata, ID);
  const read = (text) => fixes.apply(curlyApostrophes(text));
  const doc = readDta(xml, { what: `${ID}: ${DIR_NAME}`, sha256: TEI_SHA256, fixes: FIXES, verse: [DEDICATION] });
  // The front holds the imprint and the dedication; only the dedication is the work's.
  const dedication = sections(doc.front).filter((run) => run.type === "dedication");
  if (dedication.length !== 1) throw new Error(`${ID}: ${dedication.length} dedications`);
  const runs = [{ ...dedication[0], blocks: [...dedication[0].blocks, { kind: "break" }] }, ...sections(doc.body)];
  const [section] = sectionsOf(runs, { what: ID, read, labelOf: () => ({ label: ID, heads: [] }) });
  fixes.check();
  return holdLines(section.paragraphs, SINGERS, ID);
}

export default {
  id: ID,
  title: "Mozart auf der Reise nach Prag",
  englishTitle: "Mozart's Journey to Prague",
  language: "de",
  author: "Eduard Mörike",
  category: "novels",
  // The book's year, the year it came out, not the one on its title page (as Effi Briest's): the book was out by
  // 15 December 1855, when Mörike sent it to King Maximilian II of Bavaria (Eduard Mörikes Briefe, ed. Karl Fischer and
  // Rudolf Krauss, vol. 2, 1904, no. 182, p. 260), and is dated 1856.
  yearLabel: "1855",
  description: "Auf der Fahrt zur Aufführung des Don Juan in Prag pflückt Mozart im Schlossgarten des Grafen von Schinzberg eine Pomeranze, wird zur Verlobungsfeier von dessen Nichte Eugenie geladen, spielt aus seiner neuen Oper und weckt in Eugenie die Ahnung seines frühen Todes.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${DIR_NAME}` },
  books: [
    {
      title: "Mozart auf der Reise nach Prag",
      load: () => dtaTei("kernBelletristik", DIR_NAME),
      units: (xml, helpers) => {
        const units = byStage(sceneUnits(scenesOf(mozart(xml), ID), helpers, { what: ID, quoteStyle: "low" }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

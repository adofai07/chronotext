// Die Räuber, Friedrich Schiller (1759–1805): the Schauspiel as first printed, anonymously, "Frankfurt und Leipzig"
// [Stuttgart: Metzler], 1781.
//
// Source: the Deutsches Textarchiv's transcription schiller_raeuber_1781, keyed twice by native speakers, read with
// scripts/works/de/_dta.mjs from its core corpus's Belletristik ZIP of 10 February 2026, which that helper pins by
// SHA-256; the TEI file's own digest is pinned here too (TEI_SHA256). The printing is the SUB Göttingen's copy of the
// first edition (8 P DRAM III, 3110/z RARA), in Fraktur. Licence: the DTA's XML is CC BY-SA 4.0 and the text itself is
// in the public domain (Schiller died in 1805), so the DTA is credited (`credit`).
//
// Edition: the 1781 Schauspiel, the famous original, with Schiller's Vorrede. The Mannheim text of 1782 is a version
// for the stage, and the later "verbesserte" printings differ from the first only in detail.
//
// Spelling: as printed, the typography normalised by _dta.mjs (ſ becomes s, a word broken at a line's end is joined).
// The print's spelling stays ("izt", "Plaz", "weist", "seyn"). Fraktur prints I and J with one capital letter, which the
// transcription keys as J before a consonant ("Jch", "Jhr"): that J is the keying, not the spelling, and becomes I, as
// German writes it before a consonant (frakturI, scripts/works/de/_fraktur-i.mjs). The print opens a quotation with „ and
// closes it with a mark the DTA keys as ″, and repeats „ at the start of each line of one: settleQuotes makes the
// closing mark “ and drops the repeats (QUOTE_FIXES sets right the seven places where the print opens with the
// closing mark, closes with „ or never closes, as Amalia's two readings from Genesis do). Straight apostrophes
// become ’.
//
// Corrections: the copy is badly printed and worn, and the text was collated word by word with de.wikisource's
// transcription of another copy (the subpages of revision 4424307, every page validated), which comes from another
// setting of the 1781 text, with its own spelling ("gesehen" for "gesehn"); where the two differ the DTA's page images
// decide, and the 1781 spelling of the DTA's copy stays. ERRATA puts right, each change made as often as it says and
// nowhere else: the 106 places where the DTA could not read a letter in its copy and keyed "#" ("Klei#od"), filled as
// the scans and the other copy read them; the DTA's misreadings ("Man ist es aber" for the print's "Nun ist es aber",
// "Nachsirahl" for "Nachstrahl", "Rein" read as "Nein"); and the print's own slips that make no word or no sense,
// turned or wrong letters ("Angenblick", "Banren", "Todestanze" and "Kriegeslanze" for "Todeslanze" and
// "Kriegestanze"), and the full stop it drops after Roller's "versunken". The print's own forms and grammar stay
// ("die allzuenge Pallisaden", "um einem Bissen", "von den Gebet eines Sohns").
//
// Scope: the Vorrede (with its dateline and signature, "Der Herausgeber.") and the five acts, from Franz's "Aber ist
// euch auch wohl, Vater?" to Moor's "dem Mann kann geholfen werden.". Left out: the title page and its epigraph from
// Hippocrates, the list of characters with the line on place and time, the running heads and catchwords, and
// Schiller's one footnote, as every work leaves out footnotes. As in the English plays and most Spanish ones of the
// catalog, the stage directions go: those set between speeches, after a speaker's name and inside a speech
// ("ich will zu gelegnerer Zeit zu euch reden, halb vor sich. Diese Zeitung…" → "…reden, Diese Zeitung…"). A
// direction often carries the full stop of the words before it ("…wozu mir die Liebenswürdigkeit gebricht ab."): the
// stop stays with them (withoutDirections, endedBy). Franz's own aside "(nur umgekehrt.)" is dialogue and stays.
//
// Speakers: in capitals, as the cards read them, and as the print heads them ("Franz." → FRANZ; Karl, whom the print
// heads "Moor.", → MOOR). NAMES writes out the names it shortens with full stops, which the cards cannot take inside a
// name ("D. a. Moor." → DER ALTE MOOR, as the print writes it in full; "R. Moor." → RÄUBER MOOR), the two headings it
// misprints ("Cranz.", "Die Ränber."), the one "Hermann." among sixty "Herrmann.", and the joint heading "Schweizer.
// Roller." (SCHWEIZER, ROLLER). The DTA's speaker ids tell the shortened names apart (who, roles), but not Karl from
// his father, both MOOR there, so the names go by the headings. Two speeches open with no heading after the direction
// that names their speaker (UNNAMED), and the print heads one of Pastor Moser's speeches "Moor." in a scene Karl is not
// in (RELABEL).
//
// Passages: the play is prose, with songs in verse (Amalia's "Hektors Abschied", the robbers' song, Moor's "Brutus
// und Cäsar"), whose lines are kept. Each speech is one paragraph of the print, which groupPlayLines (scripts/lib/
// chunker.mjs, bound to German) cuts at its sentences and clauses into pieces about a line of the source long
// (PLAY_LINE_MAX, as the English plays' prose) and groups as it groups the lines of a scene, each speech opening with
// its speaker's name; a passage keeps going to the end of the speaker's sentence, up to sentenceMax 640 (672 scaled),
// so that most of the long periods of Franz and Spiegelberg end on a card. Nine passages still end mid-sentence (1.03%
// as cut, CUT_LIMIT): seven in sentences longer than a card, cut at a comma, and two speeches the print ends with no
// stop (Daniel's "…hielt euch Tod", Moor's "…komm mir zu Hülfe, Dieberey,"). The Vorrede is grouped as prose
// (groupCut). Nothing is left out.
//
// Sections: "Vorrede", then one for each scene, labelled with the act and the scene as the print heads them, in its
// spelling: "Erster Akt, Erste Scene" to "Fünfter Akt, Zweyte Scene". The print heads the fourth act's second scene
// "Dritte Scene." as it does the third: it is labelled "Vierter Akt, Zweyte Scene", as de.wikisource also corrects it.
//
// The play reader below (readDtaPlay, playUnits) is shared with Wilhelm Tell, Maria Stuart and Kabale und Liebe.

import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { groupCut } from "../../lib/sources/long-sentences.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { frakturI, frakturIScene } from "./_fraktur-i.mjs";
import { dtaTei, sections, teiDocument } from "./_dta.mjs";

// ── A play from the DTA (Wilhelm Tell, Maria Stuart and Kabale und Liebe read theirs with these too) ─────────────

/**
 * Marks put around a stage direction set inside a speech's text (the DTA's <stage> inside a <p> or a line), so that it
 * can be taken out: private-use characters, which no text has.
 */
const STAGE_OPEN = "\uE000";
const STAGE_CLOSE = "\uE001";
const INLINE_STAGE = /[ \t]*\uE000([^\uE000\uE001]*)\uE001[ \t]*/g;
/** Opens a paragraph that is a stanza (the DTA's <lg>): its lines stay lines in a play in prose, until taken apart. */
const VERSE = "\uE002";

/**
 * A paragraph (printed lines joined by "\n") with its inline directions taken out. A direction often stands where the
 * sentence before it ends: it carries that sentence's full stop ("…wozu mir die Liebenswürdigkeit gebricht ab.";
 * "Hier muß ich liegen bleiben wirft sich auf die Erde. Meine Seele…"), or, as Kabale und Liebe prints them, closes
 * a speech with no mark at all ("…ich muß für ihr Leben bürgen (im Begriff, ihr zu folgen)"). Where the words before
 * such a direction end with no mark of their own, they keep its closing mark when the paragraph goes on after it with a
 * capital ("…bleiben. Meine Seele…"), and its closing mark, or a full stop where it has none, when the paragraph ends
 * with it ("…gebricht."; "…bürgen."), so that the sentence still ends once the direction is out. A direction inside a
 * sentence ("denn spöttisch. des"; "und lachend ich") leaves the words around it as they are.
 */
export const withoutDirections = (text) =>
  text
    .replace(/([\p{L}\p{N}])(\s*\uE000([^\uE000\uE001]*)\uE001\s*)$/u, (_, last, direction, words) => `${last}${closingMark(words) ?? "."}${direction}`)
    .replace(/([\p{L}\p{N}])(\s*\uE000[^\uE000\uE001]*?([.!?])\)?\s*\uE001)(?=\s*[„»(—]?\p{Lu})/gu, "$1$3$2")
    .replace(INLINE_STAGE, " ")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .filter(Boolean)
    .join("\n");

/** A direction's closing mark: the . ! or ? it ends with, inside or before its closing parenthesis. */
const closingMark = (direction) => /[.!?](?=\)?\s*$)/.exec(direction.trim())?.[0];

/**
 * A paragraph that ends with no mark of its own before a stage direction set apart from it (`after`, the blocks or
 * parts after it): the direction's closing mark ends the paragraph, as withoutDirections does for a direction inside
 * a paragraph ("…gebricht" / "ab." → "…gebricht."), unless the next paragraph carries the sentence on in lower case;
 * where the direction has no mark, a full stop ends the paragraph only if the speech ends with the direction. Each
 * is counted in `stats.endedByDirection`.
 */
function endedBy(text, after, stats) {
  const stages = [];
  let next;
  for (next of after) {
    if (next.kind !== "stage") break;
    stages.push(next.text);
  }
  const words = next && next.kind !== "stage" && (next.kind === "p" || next.kind === "lg");
  const goesOn = words && /^[„»(—]?\p{Ll}/u.test((next.text ?? next.lines?.[0] ?? "").replace(/\uE000[^\uE001]*\uE001\s*/g, ""));
  // A direction with no mark of its own ends the words before it only where the speech ends with it.
  const mark = closingMark(stages.at(-1) ?? "") ?? (words ? null : ".");
  if (!text || !stages.length || !mark || goesOn || !/[\p{L}\p{N}#]$/u.test(text)) return text;
  stats.endedByDirection.push(`${text.slice(-40)} | ${stages.join(" ")}`);
  return `${text}${mark}`;
}

/** A speaker's name as the cards read it (SPEAKER_RE in src/components/SortableCard.tsx), checked for each. */
const NAME = /^(?:\d+\. )?\p{Lu}[\p{Lu}\p{M}ß’', -]*(?: und \p{Lu}[\p{Lu}\p{M}ß’', -]*)*(?:\p{Lu}|\p{M}|ß)$/u;

/** A name in capitals, an "und" between two names in lower case, as the cards take it ("WALTHER FÜRST und MEHRERE"). */
export const capitals = (label) => label.split(" und ").map((part) => part.toUpperCase()).join(" und ");

/**
 * A paragraph's quotation marks as the print sets them, made plain: a „ opens a quotation, and the print closes it with
 * “ (or ”, or the double prime ″ the DTA keys for the closing mark of Die Räuber, `closers`), or with „ itself where
 * `lowCloses` (Kabale und Liebe sets „ at both ends), each closing mark becoming “. Older prints repeat the opening
 * mark at the start of every line of a quotation: such a mark, at the start of a printed line inside an open quotation,
 * goes, and so does one opening a paragraph of a quotation the paragraph before left open. A blank inside the marks
 * goes too („ Den → „Den; geht „ → geht“). `state.open` carries an open quotation from one paragraph of a speech to the
 * next; a mark that closes nothing or opens a quotation inside one throws, for the module to settle (quoteFixes).
 */
export function settleQuotes(lines, { closers = "″", lowCloses = false } = {}, state = { open: false, repeats: 0 }) {
  const marks = new RegExp(`[„“”${closers}]`, "g");
  return lines.map((line) => {
    let text = line;
    if (state.open && /^„/.test(text)) {
      text = text.replace(/^„\s*/, "");
      state.repeats = (state.repeats ?? 0) + 1;
    }
    text = text.replace(marks, (mark, at, whole) => {
      const context = `"…${whole.slice(Math.max(0, at - 40), at + 20)}…"`;
      if (mark === "„" && !(state.open && lowCloses)) {
        if (state.open) throw new Error(`a „ inside a quotation already open: ${context}`);
        state.open = true;
        return mark;
      }
      if (!state.open) throw new Error(`a closing ${mark} with no quotation open: ${context}`);
      state.open = false;
      return "“";
    });
    return text.replace(/„\s+/g, "„").replace(/\s+“/g, "“");
  });
}

/** Replaces each [as found, as wanted, times = 1] in `texts`, each found exactly `times` times in all of them. */
function replaceCounted(texts, pairs, what) {
  for (const [from, , times = 1] of pairs) {
    const found = texts.reduce((sum, text) => sum + text.split(from).length - 1, 0);
    if (found !== times) throw new Error(`${what} "${from}" found ${found} times, not ${times}`);
  }
  return texts.map((text) => pairs.reduce((t, [from, to]) => t.replaceAll(from, to), text));
}

/**
 * A play's text from the DTA's TEI, the stage directions left out: [{ kind: "prose", label, paragraphs }] for a front
 * piece of prose (Die Räuber's Vorrede) and [{ kind: "play", label, speeches: [{ speaker, lines }] }] for each scene,
 * in reading order, with `stats`. Options:
 *   label(path, n) the section label for the nth run of blocks under a division's headings (path), or null to leave
 *                  it out (the cast list), or { prose: label } for a piece of prose
 *   verse          true: the lines of a speech's paragraphs are lines of verse, kept (the DTA keys a verse play's
 *                  lines as <lb/> in <p>); false: prose, each paragraph one line, but a stanza (<lg>, a song) keeps
 *                  its lines
 *   names          { printed label: NAME }, the speakers whose names are written out or put right; any other is set in
 *                  capitals as printed (capitals), its full stop gone
 *   unnamed        { scene label: NAME }, who speaks the paragraphs a scene sets outside any speech (a monologue whose
 *                  scene heading names its speaker) and the speeches the print opens with no name
 *   relabel        [{ scene, label, nth, name }]: the nth speech headed `label` in `scene` is `name`'s (a misprint)
 *   quotes         settleQuotes's options
 *   quoteFixes     [[as keyed, as corrected, times = 1]] for the marks the print sets wrong, made before settling
 *                  (a paragraph's printed lines joined by "\n", its inline directions out)
 *   openQuotes     what a speech whose quotation the print leaves open at its end holds (each such speech one)
 *   errata         [[as keyed, as corrected, times = 1]] for the words, made once the marks are settled (a prose
 *                  paragraph's lines joined by a space, a verse paragraph's by "\n")
 *   lineSplits     the words the print breaks at the end of a line of verse ("Gewalt-" / "Beginnen"), which the reading
 *                  joins as a word broken at a printed line's end, as joined ("Gewalt-Beginnen"): split again
 * Each list's entries are found exactly as often as given, or the read throws. Inline directions go with the blanks
 * around them; a paragraph that is all in parentheses after them is a direction keyed as text, and goes too
 * (`stats.parenthesized`). Straight apostrophes become ’ first, so the lists above write ’.
 */
export function readDtaPlay(xml, options) {
  const { label, verse, names = {}, unnamed = {}, relabel = [], quotes = {}, quoteFixes = [], openQuotes = [], errata = [], lineSplits = [] } = options;
  const doc = teiDocument(xml, { lineBreaks: "keep", lineQuotes: "keep", inlineStage: (text) => `${STAGE_OPEN}${text}${STAGE_CLOSE}` });
  const stats = { parenthesized: [], endedByDirection: [], repeats: 0, ...doc.stats };
  /** What the quotation marks do not settle, reported together. */
  const faults = [];

  // The blocks of each section, read once: the paragraphs (raw: printed lines joined by "\n", inline directions out).
  const raw = (text) => withoutDirections(text).replace(/'/g, "’");
  const parts = [];
  const seen = new Map();
  const runs = new Map();
  const relabelled = new Set();
  for (const division of [doc.front, doc.body]) {
    for (const section of sections(division)) {
      const pathKey = section.path.join("\u0000");
      runs.set(pathKey, (runs.get(pathKey) ?? 0) + 1);
      const sectionLabel = label(section.path, runs.get(pathKey));
      if (sectionLabel === null) continue;
      if (typeof sectionLabel === "object") {
        if (section.blocks.some((b) => b.kind !== "p")) throw new Error(`${sectionLabel.prose}: a block that is not a paragraph`);
        parts.push({ kind: "prose", label: sectionLabel.prose, speeches: [{ paragraphs: section.blocks.map((b) => raw(b.text)).filter(Boolean) }] });
        continue;
      }
      // A division's runs of blocks under one label (its own, around a subdivision's) make one scene.
      let scene = parts.at(-1)?.label === sectionLabel ? parts.at(-1) : null;
      if (!scene) {
        if (parts.some((part) => part.label === sectionLabel)) throw new Error(`two scenes labelled "${sectionLabel}"`);
        parts.push((scene = { kind: "play", label: sectionLabel, speeches: [] }));
      }
      for (const block of section.blocks) {
        if (block.kind === "stage" || block.kind === "head") continue;
        if (block.kind === "p") {
          const text = endedBy(raw(block.text), section.blocks.slice(section.blocks.indexOf(block) + 1), stats);
          if (!text) continue;
          const speaker = unnamed[sectionLabel];
          if (!speaker) throw new Error(`${sectionLabel}: a paragraph outside any speech, and no speaker for it: "${text.slice(0, 60)}"`);
          const last = scene.speeches.at(-1);
          if (last?.speaker === speaker && last.monologue) last.paragraphs.push(text);
          else scene.speeches.push({ speaker, paragraphs: [text], monologue: true });
          continue;
        }
        if (block.kind !== "sp") throw new Error(`${sectionLabel}: an unexpected ${block.kind} block`);
        const printed = (block.speaker ?? "").replace(/[\s.,:;]+$/, "").trim();
        const key = `${sectionLabel}\u0000${printed}`;
        seen.set(key, (seen.get(key) ?? 0) + 1);
        const fix = relabel.find((r) => r.scene === sectionLabel && r.label === printed && r.nth === seen.get(key));
        if (fix) relabelled.add(fix);
        const speaker = fix?.name ?? (printed ? names[printed] ?? capitals(printed) : unnamed[sectionLabel]);
        if (!speaker || !NAME.test(speaker)) throw new Error(`${sectionLabel}: no name the cards read for the speaker "${block.speaker}" (${speaker})`);
        const paragraphs = [];
        block.parts.forEach((part, i) => {
          if (part.kind === "stage") return;
          const text = raw(part.kind === "lg" ? part.lines.join("\n") : part.text);
          if (text) paragraphs.push(part.kind === "p" ? endedBy(text, block.parts.slice(i + 1), stats) : `${VERSE}${text}`);
        });
        if (paragraphs.length) scene.speeches.push({ speaker, paragraphs });
      }
    }
  }
  for (const r of relabel) if (!relabelled.has(r)) throw new Error(`relabel: no speech "${r.label}" no. ${r.nth} in ${r.scene}`);

  // The marks the print sets wrong, then the marks settled speech by speech, then the words.
  const speeches = parts.flatMap((part) => part.speeches);
  const fixed = replaceCounted(speeches.map((s) => s.paragraphs.join("\u0001")), quoteFixes, "quoteFix");
  const pendingOpen = new Set(openQuotes);
  speeches.forEach((speech, i) => {
    const state = { open: false, repeats: 0 };
    speech.paragraphs = fixed[i].split("\u0001").map((text) => {
      let lines = text.split("\n");
      try {
        lines = settleQuotes(lines.map((line) => line.replace(VERSE, "")), quotes, state);
      } catch (error) {
        faults.push(error.message);
        state.open = false;
      }
      // A stanza keeps its lines in a play in prose too (a song), marked as verse until the lines are taken apart.
      return verse || text.startsWith(VERSE) ? `${text.startsWith(VERSE) ? VERSE : ""}${lines.join("\n")}` : lines.join(" ");
    });
    stats.repeats += state.repeats;
    if (state.open) {
      const key = [...pendingOpen].find((needle) => speech.paragraphs.some((p) => p.includes(needle)));
      if (key) pendingOpen.delete(key);
      else faults.push(`a quotation left open at the end of the speech "${speech.paragraphs.join(" ").slice(0, 80)}…"`);
    }
  });
  if (faults.length) throw new Error(`quotation marks to settle:\n${faults.join("\n")}`);
  if (pendingOpen.size) throw new Error(`openQuotes: no speech holds "${[...pendingOpen][0]}" and leaves its quotation open`);
  const corrected = replaceCounted(replaceCounted(speeches.map((s) => s.paragraphs.join("\u0001")), errata, "erratum"), lineSplits.map((word) => [word, word.replace("-", "-\n")]), "line split");
  speeches.forEach((speech, i) => {
    speech.paragraphs = corrected[i].split("\u0001").filter((text) => {
      // A paragraph all in parentheses is a direction keyed as text.
      if (!/^\([^()]*\)$/.test(text.replace(VERSE, ""))) return true;
      stats.parenthesized.push(text);
      return false;
    });
  });
  return {
    // A run of blocks with no speech (an act's setting before its first scene) gives no section.
    parts: parts.filter((part) => part.kind === "prose" || part.speeches.some((speech) => speech.paragraphs.length)).map((part) =>
      part.kind === "prose"
        ? { kind: "prose", label: part.label, paragraphs: part.speeches[0].paragraphs }
        : {
            kind: "play",
            label: part.label,
            speeches: part.speeches
              .map(({ speaker, paragraphs }) => ({ speaker, lines: paragraphs.flatMap((p) => (verse || p.startsWith(VERSE) ? p.replace(VERSE, "").split("\n") : [p])) }))
              .filter((speech) => speech.lines.length),
          },
    ),
    stats,
  };
}

/**
 * A play's units: a piece of prose grouped as prose (groupCut, which cuts a sentence longer than a card at a clause),
 * each scene with groupPlayLines, each speech opening with its speaker's name, a paragraph of prose cut at its
 * sentences into pieces about a line of the source long (PLAY_LINE_MAX) and joined on the card with a space.
 */
export function playUnits(parts, helpers, playOptions = {}) {
  return parts.flatMap((part) =>
    part.kind === "prose"
      ? groupCut(part.paragraphs, helpers).map((text, i) => ({ section: part.label, text, ...(i ? { joinBefore: " " } : {}) }))
      : playPart(part, helpers, playOptions),
  );
}

/**
 * One scene's units, grouped with groupPlayLines, each with what it keeps for a later merge (speechSeams in
 * scripts/lib/repeats.mjs): the speaker's name a passage that carries on a speech repeats, what parted the two, and the
 * marks the cut added.
 */
function playPart(part, helpers, playOptions) {
  const passages = helpers.groupPlayLines(part.speeches, { proseWidth: PLAY_LINE_MAX, ...playOptions });
  const seams = speechSeams(passages, part.speeches, { what: part.label });
  return passages.map((text, i) => ({ section: part.label, text, ...seams[i] }));
}

/**
 * A part with each capital J before a consonant an I, as Fraktur's one letter for both is read (frakturI in
 * scripts/works/de/_fraktur-i.mjs): a piece of prose's label and paragraphs, a scene's label, speakers and lines.
 */
const frakturIPart = (part) =>
  part.kind === "prose" ? { ...part, label: frakturI(part.label), paragraphs: part.paragraphs.map((paragraph) => frakturI(paragraph)) } : frakturIScene(part);

// ── Die Räuber ───────────────────────────────────────────────────────────────

export const DTA_DIR = "schiller_raeuber_1781";
export const TEI_SHA256 = "30889e643a864e1925183b13fb15dfa167b24df52c17498325958bf6aed3b036";
/** The share of passages, as cut, that may end mid-sentence (see the header): 9 of 876. */
export const CUT_LIMIT = 0.011;

/**
 * The section label for a division's headings: "Erster Akt, Erste Scene", the Vorrede as prose, the cast list out. The
 * print heads the fourth act's second scene "Dritte Scene." as it does the third: it is labelled "Zweyte Scene".
 */
export function sectionLabel(path, nth) {
  // The front's epigraph (Hippocrates, in Latin) and the cast list.
  if (path.length === 0 || path[0] === "Personen") return null;
  if (path[0] === "Vorrede.") return { prose: "Vorrede" };
  if (path.length !== 2) throw new Error(`die-raeuber: a division "${path.join(" / ")}"`);
  const label = path.map((head) => head.replace(/\.$/, "")).join(", ");
  return label === "Vierter Akt, Dritte Scene" && nth === 1 ? "Vierter Akt, Zweyte Scene" : label;
}

/** The speakers whose names the print shortens, misprints or splits, written out (see the header). */
export const NAMES = {
  "D. a. Moor": "DER ALTE MOOR",
  "Der a. Moor": "DER ALTE MOOR",
  "R. Moor": "RÄUBER MOOR",
  "R. Räuber": "RÄUBER MOOR",
  "Cranz": "FRANZ",
  "Die Ränber": "DIE RÄUBER",
  "Hermann": "HERRMANN",
  "Schweizer. Roller": "SCHWEIZER, ROLLER",
};
/** The speeches the print opens with no name: Karl's first, after the direction naming him, and Franz's monologue. */
export const UNNAMED = { "Erster Akt, Zweyte Scene": "MOOR", "Zweyter Akt, Erste Scene": "FRANZ" };
/** The pastor's speech the print heads "Moor." in Franz's last scene, where Karl is not on stage. */
export const RELABEL = [{ scene: "Fünfter Akt, Erste Scene", label: "Moor", nth: 1, name: "MOSER" }];
/**
 * The quotation marks the print sets wrong (see the header): Amalia's two readings from Genesis open with the closing
 * mark and are never closed; a „ closes twice; Schweizer's quotation of Moor is never closed.
 */
export const QUOTE_FIXES = [
  ["″Da nahmen sie Josephs Rock,\n″und", "„Da nahmen sie Josephs Rock,\n„und"],
  ["ein reissend Thier hat Joseph zerrissen! —", "ein reissend Thier hat Joseph zerrissen! —″"],
  ["″Und Jacob zerris seine", "„Und Jacob zerris seine"],
  ["Jch werde mit Leid hinunterfahren —", "Jch werde mit Leid hinunterfahren —″"],
  ["Freuden„ — hahaha!", "Freuden″ — hahaha!"],
  ["„für Galgen und Rad?„", "„für Galgen und Rad?″"],
  ["so wahr\nich Moor heiße. —", "so wahr\nich Moor heiße.″ —"],
];
/**
 * The text's errata (see the header), as the DTA keys the words and as they stand: the letters the DTA could not read
 * in its copy ("#"), filled as the scans and de.wikisource's transcription read them; the DTA's misreadings, put right
 * by the scans; and the print's misprints that make no word or no sense (turned letters, letters swapped or left out).
 */
export const ERRATA = [
  ["Muth, de# was", "Muth, denn was"],
  ["U#d oben", "Und oben"],
  ["tansendarmige#", "tausendarmigen"],
  ["Symp#thie", "Sympathie"],
  ["und #der ganzen", "und der ganzen"],
  ["Au#fsaz", "Aussaz"],
  ["Siec#henhause", "Siechenhause"],
  ["den A#blick", "den Anblick"],
  ["tyranni#cher", "tyrannischer"],
  ["gesche#ide", "gescheide"],
  ["verra#nt", "verrannt"],
  ["mit #em", "mit dem"],
  ["ihn dafür i# die", "ihn dafür in die"],
  ["#ingehn", "hingehn"],
  ["selb# gegeben", "selbst gegeben"],
  ["Klei#od", "Kleinod"],
  ["Fluch # über", "Fluch über"],
  ["über #mich", "über mich"],
  ["Heiliger ih#", "Heiliger ihn"],
  ["Anscha#en", "Anschauen"],
  ["A#gesicht", "Angesicht"],
  ["del#ciöse", "deliciöse"],
  ["Stadt a# drey", "Stadt an drey"],
  ["Zah#", "Zahn"],
  ["kön#te", "könnte"],
  ["Bli#en", "Bliken"],
  ["schwimme#", "schwammen"],
  ["gleich de# verzauberten", "gleich dem verzauberten"],
  ["begehre#swerther", "begehrenswerther"],
  ["unser# Schläuchen", "unsern Schläuchen"],
  ["Bet#tler", "Bettler"],
  ["d#e böhmischen", "die böhmischen"],
  ["hinei#- springst", "hineinspringst"],
  ["A#ugenblike", "Augenblike"],
  ["entwe#der", "entweder"],
  ["Zurüstun#en", "Zurüstungen"],
  ["Ma# zeigte", "Man zeigte"],
  ["ihr de# Mann", "ihr den Mann"],
  ["#Gebieter", "Gebieter"],
  ["Frä#- lein", "Fräulein"],
  ["gar z# wohl", "gar zu wohl"],
  ["#immer unter", "nimmer unter"],
  ["alten Man#.", "alten Mann."],
  ["— #nd wir", "— und wir"],
  ["i# Herzen", "im Herzen"],
  ["A#gebetet", "Angebetet"],
  ["wie mei# Fräulein", "wie mein Fräulein"],
  ["#uß", "Kuß"],
  ["Sklav#", "Sklaven"],
  ["Leibeige#en", "Leibeigenen"],
  ["k#nnten", "könnten"],
  ["Pisol#schuß", "Pistolschuß"],
  ["Holla! De# Hauptmann", "Holla! Der Hauptmann"],
  ["Saltier# dich", "Salvier dich"],
  ["#aßius", "Kaßius"],
  ["#eine Zuflucht", "Meine Zuflucht"],
  ["Niebes#egten", "Niebesiegten"],
  ["Felsen#ang", "Felsenhang"],
  ["#fft", "Offt"],
  ["#chaudre", "Schaudre"],
  ["deine Flut#", "deine Flut!"],
  ["# ein Todesstoß", "O ein Todesstoß"],
  ["die Er#e", "die Erde"],
  ["ban#te", "bannte"],
  ["ste#n.", "stehn."],
  ["schwarzgew#r#tes", "schwarzgewürgtes"],
  ["Leichtglä#bigkeit", "Leichtgläubigkeit"],
  ["Was #erd ich", "Was werd ich"],
  ["auf mi#h", "auf mich"],
  ["Erlöser, de# ich", "Erlöser, den ich"],
  ["worüber di# Sünde", "worüber die Sünde"],
  ["A#onen", "Aeonen"],
  ["— # dieses Gewölbe", "— in dieses Gewölbe"],
  ["Dolch z# befehlen", "Dolch zu befehlen"],
  ["zerreis #h", "zerreis ich"],
  ["Hör# mich", "Höre mich"],
  ["Gebe#t", "Gebeut"],
  ["Lebensba#- sam", "Lebensbalsam"],
  ["euc# zu Bette", "euch zu Bette"],
  ["Nein# nein!", "Nein, nein!"],
  ["Entgegen ge#en", "Entgegen gehen"],
  ["Mun#es.", "Mundes."],
  ["Jch w#ll", "Jch will"],
  ["beste#hen", "bestechen"],
  ["#ud sprächet", "und sprächet"],
  ["werden nich# von", "werden nicht von"],
  ["der a#f diesen", "der auf diesen"],
  ["Bibelb#ch", "Bibelbuch"],
  ["T#ls Namen", "T—ls Namen"],
  ["Schlagt #nd!", "Schlagt tod!"],
  ["sei#e#", "seinem"],
  ["Sä#le", "Sääle"],
  ["was #liegt", "was liegt"],
  ["sag #ch", "sag ich"],
  ["soll# er", "soll er"],
  ["Wer s#eid", "Wer seid"],
  ["G#etreuen", "Getreuen"],
  ["getr#eu", "getreu"],
  ["Kne#cht", "Knecht"],
  ["ni#cht", "nicht"],
  ["super-#er", "superber"],
  ["Ne# verlassen", "Neu verlassen"],
  ["Sch#eide", "Schneide"],
  ["wäre n#r auch", "wäre mir auch"],
  ["ver#eimlichen", "verheimlichen"],
  ["mit mir geh#", "mit mir gehn"],
  ["nachschleuderte", "nachschlenderte"],
  ["kindiche", "kindische"],
  ["trockue", "trockne"],
  ["müßter,", "müßtet,"],
  ["Vorschnb", "Vorschub"],
  ["hervorgezanbert", "hervorgezaubert"],
  ["Jungferschafr", "Jungferschaft"],
  ["höchsteu", "höchsten"],
  ["Sataue", "Satane"],
  ["Frauzens", "Franzens"],
  ["Prauger", "Pranger"],
  ["mechanischeu", "mechanischen"],
  ["Erudte", "Erndte"],
  ["lansch", "lausch"],
  ["Schaner", "Schauer"],
  ["zappelu", "zappeln"],
  ["nnsere", "unsere"],
  ["Stnrm", "Sturm"],
  ["Geschichteu", "Geschichten"],
  ["verurtheilien", "verurtheilten"],
  ["Versöhnuug", "Versöhnung"],
  ["dauk dir", "dank dir"],
  ["Hoffnnngen", "Hoffnungen"],
  ["Tbätigkeit", "Thätigkeit"],
  ["Todestanze", "Todeslanze"],
  ["Kriegeslanze", "Kriegestanze"],
  ["Müter", "Mütter"],
  ["mitternächtiche", "mitternächtliche"],
  ["oder Ranb", "oder Raub"],
  ["sekptische", "skeptische"],
  ["mausrodt", "maustodt"],
  ["nicht nuter", "nicht unter"],
  ["greiut", "greint"],
  ["Man ist es aber", "Nun ist es aber"],
  ["vom I. May", "vom 1. May"],
  ["männlichen Muth", "männliche Muth"],
  ["Kartonches", "Kartouches"],
  ["Banren", "Bauren"],
  ["das Herz mache", "das Herz macht"],
  ["nackt and armselig", "nackt und armselig"],
  ["halteu", "halten"],
  ["kleinsten Um stand", "kleinsten Umstand"],
  ["uns anch", "uns auch"],
  ["— ans dieser", "— aus dieser"],
  ["und zaubert?", "und zaudert?"],
  ["nicht ans deiner", "nicht aus deiner"],
  ["Lanbe", "Laube"],
  ["Angenblick", "Augenblick"],
  ["wär eiue", "wär eine"],
  ["wohlthät ge", "wohlthätige"],
  ["Fnrientrupp", "Furientrupp"],
  ["Dn gefällst", "Du gefällst"],
  ["Hoffnung anf ihn", "Hoffnung auf ihn"],
  ["Zeitnng", "Zeitung"],
  ["Gurte mir", "Gürte mir"],
  ["leichter worden,", "leichter morden,"],
  ["Sanfmuth", "Sanftmuth"],
  ["— nnd haben", "— und haben"],
  ["hingestellt, dn meynst", "hingestellt, du meynst"],
  ["Sag dn mehr", "Sag du mehr"],
  ["sagen, dn richtest", "sagen, du richtest"],
  ["und dn weist", "und du weist"],
  ["nehmeu", "nehmen"],
  ["Wikelkiuder", "Wikelkinder"],
  ["über Lebeu", "über Leben"],
  ["ench halten", "euch halten"],
  ["Hinterhalt lauten", "Hinterhalt lauren"],
  ["Schwur ans der", "Schwur aus der"],
  ["ausgemustert ans den", "ausgemustert aus den"],
  ["ein. bildest", "einbildest"],
  ["versteht du", "verstehst du"],
  ["Welt eime", "Welt eine"],
  ["hinaustrete", "hinauftrete"],
  ["hierhergekommen", "hiehergekommen"],
  ["dnrch", "durch"],
  ["Sie mir fest", "Sieh mir fest"],
  ["jagen, nnd alte", "jagen, und alte"],
  ["himmlicher", "himmlischer"],
  ["Nachsirahl", "Nachstrahl"],
  ["Schicksals ans,", "Schicksals aus,"],
  ["verstikst", "verstrikst"],
  ["sind uur", "sind nur"],
  ["muß herans", "muß heraus"],
  ["Habe Dauk", "Habe Dank"],
  ["reissen, udd", "reissen, und"],
  ["eiuem", "einem"],
  ["ihrs nuu!", "ihrs nun!"],
  ["junger Manu,", "junger Mann,"],
  ["geh zn Grunde", "geh zu Grunde"],
  ["Nein bin ich", "Rein bin ich"],
  ["feindlich vou", "feindlich von"],
  ["dem anderu", "dem andern"],
  ["tiefer versunken", "tiefer versunken."],
];

export const OPTIONS = { label: sectionLabel, verse: false, names: NAMES, unnamed: UNNAMED, relabel: RELABEL, quotes: { closers: "″" }, quoteFixes: QUOTE_FIXES, errata: ERRATA };

export default {
  id: "die-raeuber",
  title: "Die Räuber",
  englishTitle: "The Robbers",
  language: "de",
  author: "Friedrich Schiller",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1781",
  description: "Von Franz’ falschem Brief an den alten Moor bis zu Karls Entschluss, sich selbst dem Gericht zu stellen, das Schauspiel in seinen fünf Akten, mit Schillers Vorrede.",
  // Lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  credit: { text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/schiller_raeuber_1781" },
  books: [
    {
      title: "Die Räuber",
      load: async () => pinned(await dtaTei("kernBelletristik", DTA_DIR), TEI_SHA256, `die-raeuber: ${DTA_DIR}`),
      units: (xml, helpers) => playUnits(readDtaPlay(xml, OPTIONS).parts.map(frakturIPart), helpers, { sentenceMax: 640 }),
    },
  ],
};

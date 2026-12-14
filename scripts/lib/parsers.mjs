// Structure parsers: prose (chapters/letters/books), the KJV Bible, and Shakespearean plays.
import { BIBLE_CANON } from "./canon.mjs";
import { cleanInline, stripBracketBlocks, stripGutenbergBoilerplate } from "./gutenberg.mjs";

const ROMAN = { I: 1, V: 5, X: 10, L: 50, C: 100 };

export function romanToInt(roman) {
  let total = 0;
  const s = roman.toUpperCase();
  for (let i = 0; i < s.length; i++) {
    const value = ROMAN[s[i]];
    const next = ROMAN[s[i + 1]] ?? 0;
    total += value < next ? -value : value;
  }
  return total;
}

const SMALL_WORDS = new Set(["a", "an", "the", "of", "in", "on", "at", "to", "and", "or", "for", "with", "by", "from"]);

/** "A SCANDAL IN BOHEMIA" → "A Scandal in Bohemia". */
export function titleCase(text) {
  return text
    .toLowerCase()
    .split(/(\s+|-)/)
    // Capitalise the first letter even behind punctuation: '"PLANES OPERATION"' → '"Planes Operation"'.
    .map((word, i) => (i > 0 && SMALL_WORDS.has(word) ? word : word.replace(/\p{L}/u, (c) => c.toUpperCase())))
    .join("");
}

/** True for paragraphs that are not playable prose: titles, dividers, captions, bare numerals. */
export function isJunkParagraph(text) {
  // ALL-CAPS titles, "* * *", "I." — but quoted capitals are text: a letter's signature
  // ("“JOHN SEWARD.”") or a shout ("“THOU HAST IT!”").
  if (!/[a-z]/.test(text) && !/^["“‘][^a-z]*\p{Lu}/u.test(text)) return true;
  // Chapter subtitles end without punctuation; a line ending in , ; : continues the text
  // (a letter's "Yours ever," or a tale's "…and cried,").
  if (text.length < 60 && !/[.!?…”’"'—),;:]$/.test(text)) return true;
  return false;
}

function prepareBody(raw, prepare) {
  const body = stripBracketBlocks(stripGutenbergBoilerplate(raw));
  return prepare ? prepare(body) : body;
}

/**
 * Parses chaptered prose. `config.headings` is a list of `{ re, label(match, state) }`; a label
 * function returns the new section label, or null to only update `state` (e.g. "PART II").
 * The body starts at `config.startAt` (with `startOccurrence`, negative = from the end) or else at
 * the first heading that is followed by prose rather than by more headings (skipping tables of
 * contents). Parsing stops at `config.endAt`. Optional: `prepare(body)` pre-processes the text,
 * `subtitles` drops a short title line directly after each heading, `initialState` seeds heading
 * state (e.g. the book a second volume continues), `dropIndented` drops blocks whose first line is
 * indented (editors' notes set in from the narrative), `keepParagraph` exempts matching paragraphs
 * from the junk filter, and `footnoteNumbers`, `stripBrackets` and `dropBracketed` are passed to
 * cleanInline.
 * Returns [{ label, paragraphs: string[] }].
 */
export function parseProse(raw, config) {
  const lines = prepareBody(raw, config.prepare).split("\n");
  const matchHeading = (line) => {
    for (const heading of config.headings) {
      const m = heading.re.exec(line);
      if (m) return { heading, m };
    }
    return null;
  };

  let startLine = -1;
  if (config.startAt) {
    const hits = lines.map((line, i) => (config.startAt.test(line) ? i : -1)).filter((i) => i >= 0);
    const occurrence = config.startOccurrence ?? 0;
    startLine = hits.at(occurrence) ?? -1;
  } else {
    for (let i = 0; i < lines.length && startLine < 0; i++) {
      if (!matchHeading(lines[i])) continue;
      // A real chapter heading is followed by prose before the next heading; a contents entry is not.
      let seen = 0;
      for (let j = i + 1; j < lines.length && seen < 3; j++) {
        const next = lines[j].trim();
        if (!next) continue;
        if (matchHeading(lines[j])) break;
        if (next.length > 50) {
          startLine = i;
          break;
        }
        seen++;
      }
    }
  }
  if (startLine < 0) throw new Error(`${config.id}: could not find the start of the text`);

  const state = { ...config.initialState };
  const sections = [];
  let current = config.initialLabel ? { label: config.initialLabel, paragraphs: [] } : null;
  let block = [];
  let blockIndented = false;
  let afterHeading = false;
  // `dropBracketRuns`: an editor's note may open with "[" and close several paragraphs later.
  let bracketDepth = 0;

  const closeBlock = () => {
    const raw = block.join(" ");
    // `subtitles: true` drops a short title line after a heading; "always" drops the first
    // paragraph whatever its length (editorial chapter summaries).
    const isSubtitle = afterHeading && (config.subtitles === "always" || (config.subtitles && raw.length <= 60));
    let inNote = false;
    if (config.dropBracketRuns && block.length) {
      // A note never swallows the text that resumes after it (e.g. the next numbered verse).
      if (config.noteEndsAt && config.noteEndsAt.test(raw)) bracketDepth = 0;
      // More "]" than "[" means the tail of a note whose opening bracket the source left out.
      const unopened = (raw.match(/\]/g) ?? []).length > (raw.match(/\[/g) ?? []).length;
      inNote = bracketDepth > 0 || raw.startsWith("[") || unopened;
      for (const ch of raw) bracketDepth = Math.max(0, bracketDepth + (ch === "[" ? 1 : ch === "]" ? -1 : 0));
    }
    const dropped = inNote || (config.dropParagraph && config.dropParagraph.test(raw)) || (config.dropIndented && blockIndented);
    if (block.length) afterHeading = false;
    if (block.length && current && !isSubtitle && !dropped) {
      const text = cleanInline(raw, config);
      const keep = config.keepParagraph && config.keepParagraph.test(text);
      if (text && (keep || !isJunkParagraph(text))) current.paragraphs.push(text);
    }
    block = [];
  };
  const closeSection = () => {
    closeBlock();
    if (current && current.paragraphs.length) sections.push(current);
  };

  for (let i = startLine; i < lines.length; i++) {
    const line = lines[i];
    if (config.endAt && config.endAt.test(line)) break;
    const hit = matchHeading(line);
    if (hit) {
      const label = hit.heading.label(hit.m, state);
      if (label) {
        closeSection();
        current = { label, paragraphs: [] };
        afterHeading = true;
        bracketDepth = 0;
      } else {
        closeBlock();
      }
      continue;
    }
    if (line.trim() === "") closeBlock();
    else {
      if (block.length === 0) blockIndented = /^\s{2,}\S/.test(line);
      block.push(line.trim());
    }
  }
  closeSection();
  return sections;
}

const MONTH_OR_DATE = /\b(1[0-9]{3}|Jan|Feb|March|April|May|June|July|Aug|Sept|Oct|Nov|Dec|Carnival|Easter|Whitsun)/;

/**
 * Parses numbered letters (Mozart, tr. Wallace): each letter starts with a line "N." followed by a
 * dateline ("Paris, July 3, 1778."). The dateline goes into the label — `Letter N · Paris, July 3,
 * 1778` — and never into the card text. Editorial narration between letters is set off by two or
 * more blank lines; such a part is dropped when it reads as editorial (section banners or third-
 * person narration about Mozart), and kept when it is clearly more of the letter.
 * Returns [{ label, paragraphs: string[] }].
 */
export function parseLetters(raw, { start = /^1\.$/m, end, footnoteNumbers = false } = {}) {
  let body = stripGutenbergBoilerplate(raw)
    // Cut footnotes leaving a single paragraph break, so they don't look like editorial gaps.
    .replace(/\n*\[Footnote:(?:[^[\]]|\[[^\]]*\])*\]\n*/g, "\n\n") // may nest one "[Vienna Patois]"
    .replace(/^\(Private\.\)\s*$/gm, "");
  body = stripBracketBlocks(body);
  const from = body.search(start);
  const to = end ? body.lastIndexOf(end) : -1;
  body = body.slice(from, to > from ? to : undefined);

  const editorial = /\b(Mozart|Wolfgang)'s\b|^(The|On the|Immediately|MOZART|[A-Z]+ PART)\b|\b(the father|the travellers|the trio|his son|his father)\b/;
  return body
    .split(/\n(?=\d+\.\n)/)
    .map((letter) => {
      const number = /^(\d+)\./.exec(letter)?.[1];
      const rest = letter.replace(/^\d+\.\n/, "").replace(/^\s+/, "");
      const parts = rest.split(/\n[ \t]*\n(?:[ \t]*\n)+/).map((p) => p.trim()).filter(Boolean);
      const kept = parts.filter((part, i) => i === 0 || !editorial.test(part));
      let blocks = kept.join("\n\n").split(/\n[ \t]*\n/).map((b) => b.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean);
      let label = `Letter ${number}`;
      const dateline = blocks[0] ?? "";
      if (dateline.length <= 70 && MONTH_OR_DATE.test(dateline) && !/[a-z]{3,}.*[.!?].+[a-z]/.test(dateline.replace(/\.$/, ""))) {
        label = `${label} · ${dateline.replace(/\.$/, "")}`;
        blocks = blocks.slice(1);
      }
      const paragraphs = blocks.map((b) => cleanInline(b, { footnoteNumbers })).filter((t) => t && !isJunkParagraph(t));
      return { label, paragraphs };
    })
    .filter((letter) => letter.paragraphs.length > 0);
}

/**
 * Parses the Gutenberg KJV (#10): every "C:V text" verse in canonical order. A new book begins at
 * each verse 1:1. Returns [{ name, number, chapters: Array<Array<{ verse, text }>> }] and verifies
 * the book and chapter counts against the canon.
 */
export function parseBible(raw) {
  const body = stripGutenbergBoilerplate(raw);
  const books = [];
  let book = null;
  let lastVerse = null;
  // Text before a block's first verse number continues the previous verse (the source sometimes
  // breaks a paragraph mid-verse), unless a new book starts next — then it was a title or heading.
  let pending = "";
  const blocks = body.split(/\n\s*\n/).map((block) => block.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean);
  for (const text of blocks) {
    const refs = [...text.matchAll(/(?:^|\s)(\d+):(\d+)\s/g)];
    const lead = (refs.length ? text.slice(0, refs[0].index) : text).trim();
    if (lead) pending = pending ? `${pending} ${lead}` : lead;
    if (refs.length === 0) continue;
    if (pending && lastVerse && !(refs[0][1] === "1" && refs[0][2] === "1")) lastVerse.text = `${lastVerse.text} ${cleanInline(pending)}`;
    pending = "";
    refs.forEach((ref, k) => {
      const chapter = Number(ref[1]);
      const verse = Number(ref[2]);
      const start = ref.index + ref[0].length;
      const end = k + 1 < refs.length ? refs[k + 1].index : text.length;
      const verseText = cleanInline(text.slice(start, end));
      if (chapter === 1 && verse === 1) {
        const canon = BIBLE_CANON[books.length];
        if (!canon) throw new Error("KJV: more than 66 books found");
        book = { name: canon.name, number: books.length + 1, chapters: [] };
        books.push(book);
      }
      if (!book) throw new Error("KJV: verse before Genesis 1:1");
      lastVerse = { verse, text: verseText };
      (book.chapters[chapter - 1] ??= []).push(lastVerse);
    });
  }
  if (books.length !== 66) throw new Error(`KJV: expected 66 books, found ${books.length}`);
  books.forEach((b, i) => {
    if (b.chapters.length !== BIBLE_CANON[i].chapters) {
      throw new Error(`KJV: ${b.name} has ${b.chapters.length} chapters, expected ${BIBLE_CANON[i].chapters}`);
    }
  });
  return books;
}

const ACT_RE = /^ACT ([IVX]+)\.?\s*$/;
const SCENE_RE = /^\s*SCENE ([IVX]+)\./;
const SPEAKER_RE = /^([A-Z][A-Z’' ]*[A-Z])\.\s*(.*)$/;
const DIRECTION_RE = /^(?:Enter|Exit|Exeunt|Re-enter|Flourish|Dies|Sennet|Alarum|Trumpets|Danish march|A march)\b/;

/**
 * Parses a Gutenberg Shakespeare play into scenes of speeches.
 * Returns [{ label: "Act I, Scene II", speeches: [{ speaker, lines }] }].
 */
export function parsePlay(raw, { startAt, prologueLabel = "Prologue", whole = false, footnoteNumbers = false } = {}) {
  const lines = prepareBody(raw).split("\n");
  // `whole`: a play without acts or scenes (Greek tragedy) is one continuous run of speeches.
  const start = whole
    ? 0
    : startAt
      ? lines.findIndex((l) => startAt.test(l.trim()))
      : lines.findIndex((l) => ACT_RE.test(l.trim()) && l.trim().startsWith("ACT I") && !l.trim().startsWith("ACT II"));
  if (start < 0) throw new Error("Play: could not find the start of the play");
  const scenes = [];
  let act = "I";
  // A play may open with a Prologue before Act I; a Chorus may open an act before its Scene I.
  let scene = whole ? { label: "Play", speeches: [] } : startAt ? { label: prologueLabel, speeches: [] } : null;
  if (scene) scenes.push(scene);
  let speech = null;

  const endSpeech = () => {
    if (speech && speech.lines.length && scene) scene.speeches.push(speech);
    speech = null;
  };

  for (let i = start; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();
    const actMatch = ACT_RE.exec(line);
    if (actMatch) {
      endSpeech();
      act = actMatch[1];
      scene = { label: `Act ${act}, Prologue`, speeches: [] };
      scenes.push(scene);
      continue;
    }
    const sceneMatch = SCENE_RE.exec(raw);
    if (sceneMatch) {
      endSpeech();
      scene = { label: `Act ${act}, Scene ${sceneMatch[1]}`, speeches: [] };
      scenes.push(scene);
      continue;
    }
    if (line === "") {
      endSpeech();
      continue;
    }
    const speakerMatch = speech === null ? SPEAKER_RE.exec(line) : null;
    if (speakerMatch) {
      speech = { speaker: speakerMatch[1], lines: [] };
      const rest = cleanInline(speakerMatch[2], { footnoteNumbers });
      if (rest) speech.lines.push(rest);
      continue;
    }
    if (!speech) continue; // stage directions and other unattributed blocks
    if (DIRECTION_RE.test(line)) continue;
    const text = cleanInline(line, { footnoteNumbers });
    if (text && /[A-Za-z]/.test(text)) speech.lines.push(text);
  }
  endSpeech();
  return scenes.filter((s) => s.speeches.length > 0);
}

/**
 * Parses a Bible in the JSON layout [{ name, chapters: [[verse text, …], …] }] (e.g. the Berean
 * Standard Bible). Verses listed in `omitted` are skipped when numbering, and conversion artifacts
 * are removed (quotation marks are resolved per chapter by `markVerseQuotes`): "[’’]" markers, brackets around supplied
 * words, and the Hebrew letter headings of Psalm 119's acrostic. Same output as parseBible.
 */
export function parseBibleJson(json, { omitted = {} } = {}) {
  if (json.length !== 66) throw new Error(`Bible JSON: expected 66 books, found ${json.length}`);
  return json.map((source, b) => {
    const name = BIBLE_CANON[b].name;
    if (source.chapters.length !== BIBLE_CANON[b].chapters) throw new Error(`Bible JSON: ${name} has ${source.chapters.length} chapters`);
    const chapters = source.chapters.map((texts, c) => {
      const skip = omitted[`${name} ${c + 1}`] ?? [];
      let verse = 0;
      return texts.map((text) => {
        do verse++;
        while (skip.includes(verse));
        return { verse, text: cleanBibleVerse(text) };
      });
    });
    return { name, number: b + 1, chapters };
  });
}

function cleanBibleVerse(text) {
  return text
    .replace(/\[’’\]/g, "")
    .replace(/\[([^\]]*)\]/g, "$1")
    .replace(/\s*[א-ת]\s+[A-Z]{2,}\b/g, "") // "ב BETH"
    .replace(/\s+/g, " ")
    .trim();
}

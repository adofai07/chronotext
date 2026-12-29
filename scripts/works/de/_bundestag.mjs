// The Bundestag's Plenarprotokolle (open data, one XML file per sitting) for the German work modules (a helper, not a
// work: the name starts with "_").
//
// The Bundestag publishes its stenographic reports of every sitting since 1949 as XML, a ZIP per electoral period
// (https://www.bundestag.de/resource/blob/<n>/ppNN.zip). Up to the 13th period each file is a header and one <TEXT>:
// the record as it was retro-digitised in 2011–12 from the printed reports, with the print's line breaks, page heads
// and the speaker's name repeated at the top of a page or column left in. The ZIPs are downloaded once to
// .cache/bundestag/ and pinned by SHA-256, and each sitting's file by its own (SESSIONS: the eight sittings of 1949–1991
// the German corpus takes; "Public domain" in the German conventions of scripts/works/README.md says why they ship).
// The Bundestag states that its Plenarprotokolle, as amtliche Werke, have no copyright (subject to § 62 UrhG's ban on
// changes and § 63's duty to name the source); § 48 UrhG frees speeches in public parliamentary proceedings besides.
// The modules keep the words as printed and credit the Bundestag (`credit`).
//
// Reading a sitting, as the Japanese Diet minutes are read (scripts/works/ja/anpo-1960.mjs):
//   - its spoken part only: from the sitting's opening ("Beginn: 10.00 Uhr", "Die Sitzung wird um … eröffnet") to the
//     closing "(Schluß der Sitzung: …)"; the table of contents before it and the Anlagen after it are left out;
//   - the page heads ("Deutscher Bundestag — 6. Wahlperiode — 183. Sitzung. Bonn, …", a tab and the page number) and
//     the running heads that repeat the current speaker's name at the top of a page or column ("(Dr. Schumacher)",
//     "Präsidentin Dr. Süssmuth") go; so do footnotes ("*) Siehe Anlage 11.") and their calls;
//   - every turn opens with its speaker as the record prints the label ("Präsident von Hassel", "Dr. h. c. Kiesinger
//     (CDU/CSU)", "Dr. Adenauer, Bundeskanzler"); a turn's text is its paragraphs, and each interjection or note on
//     the room ("(Beifall bei der SPD.)", "(Zuruf von der KPD: …)", "(Schluß der Sitzung: 18 Uhr 18 Minuten)") is a
//     paragraph of its own, kind "note", kept as the record prints it;
//   - the print's wrapped lines are joined: a line that does not end a sentence runs on into the next, a word broken
//     at a line's end ("Deutsch-" / "land") is joined when the next line opens in lower case, a hyphen before a capital
//     stays ("CDU/CSU-" / "Fraktion"), and so does one before und, oder … ("Freundschafts- und …").
// The OCR's misreadings (about 0.6 in 1,000, measured against the page images) are the module's to put right, by errata
// applied to the XML's text before it is read (applyErrata in scripts/works/ko/_ko-text.mjs), each checked on the page
// images: a label it misspelt ("Alterspräsident Labe"), a note's lost closing bracket (sessionTurns lists them), a label
// it ran into the line before (midLineLabels lists them). A label is told from a line of speech by its form (see
// speakerLabel); a module checks the turns' labels against the sitting's list of speakers.
//
//   BUNDESTAG_ZIPS, SESSIONS, sessionXml(id, options)   → a pinned sitting's XML, e.g. sessionXml("6/183")
//   parseProtocol(xml)        → { period, number, date, title, text }
//   spokenPart(text)          → the text from the opening to the closing note
//   sessionTurns(spoken)      → { opening, turns: [{ speaker, paragraphs: [{ kind, text }] }], dropped }
//   speakerLabel(line), joinWrapped(before, line), midLineLabels(spoken): the steps, for a module's checks

import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { downloadToFile, fileSha256, parseXml, plain, zipEntry } from "./_dta.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
/** The SHA-256 of a text as UTF-8, as the pins are written. */
const textSha256 = (text) => createHash("sha256").update(text).digest("hex");
export const BUNDESTAG_CACHE_DIR = resolve(ROOT, ".cache/bundestag");

/** The ZIPs of the periods the sittings are in, by period: URL, size and SHA-256. */
export const BUNDESTAG_ZIPS = {
  1: { url: "https://www.bundestag.de/resource/blob/487966/pp01.zip", file: "pp01.zip", bytes: 28334765, sha256: "1da472035f046b881c4681fab385e9e0aaae8704b697076c2086d4642e2b1aa3" },
  2: { url: "https://www.bundestag.de/resource/blob/487968/pp02.zip", file: "pp02.zip", bytes: 25037257, sha256: "c4a6a8de5b484d8b34f2ac0db582ecfe42043a0a4e32264bd8a0d04e262550f9" },
  6: { url: "https://www.bundestag.de/resource/blob/488220/pp06.zip", file: "pp06.zip", bytes: 20793286, sha256: "26b21b7a38df90dbd56c3164e588a7c3315924bf50517ad761c236c2ed13abf9" },
  11: { url: "https://www.bundestag.de/resource/blob/490384/pp11.zip", file: "pp11.zip", bytes: 34289253, sha256: "e90d1635c2a313c385c8d606ed885338a5e02d8bb7efd4ae7516bf8730377204" },
  12: { url: "https://www.bundestag.de/resource/blob/490376/pp12.zip", file: "pp12.zip", bytes: 40504247, sha256: "2e4318d4f511616228d34c5b4026290803269fe2d25095704d735630a79a9048" },
};

/** The eight sittings, by "period/number": the file in its period's ZIP, its date and the SHA-256 of its XML. */
export const SESSIONS = {
  "1/1": { file: "01001.xml", date: "07.09.1949", sha256: "20192abe43fe470663a7e1cabe6efe5abdd69a4db92e58f979e33c7653c3706b" },
  "1/5": { file: "01005.xml", date: "20.09.1949", sha256: "1977e80368679e9d00c545f0d4a4ffe248ae553a1c3cb8f301eb4fbc3b831f92" },
  "1/6": { file: "01006.xml", date: "21.09.1949", sha256: "1a23505cea4e0dd96b60f8fb2a2061a2b75d5bbde2b5005f3cfd28d6a9f6e6e0" },
  "2/132": { file: "02132.xml", date: "06.03.1956", sha256: "8f2a48a3e44f95a90d433905df074c4d51001511c324a344afcaa22b46355411" },
  "6/183": { file: "06183.xml", date: "27.04.1972", sha256: "e307404d397f56cf5ce9671cfa2c7bcdeb3432dfbb9d2b565118b7a8d2e3cee7" },
  "6/187": { file: "06187.xml", date: "17.05.1972", sha256: "5e0310636f2c5af5c02ddc2fa7c1dd992aec2f412927cb14abfb89e5c2eeab6b" },
  "11/228": { file: "11228.xml", date: "04.10.1990", sha256: "40e876e743a486ab30f6327c9602a4f35b3e9489986af2428a1b58fc2add5981" },
  "12/34": { file: "12034.xml", date: "20.06.1991", sha256: "0b3d46ee74deb1de0e3177ef383ceaa14517e3d6b3b082856f4e106bfe8ed427" },
};

const checked = new Set();

/**
 * One sitting's XML ("6/183"), from its period's ZIP: the ZIP is downloaded once to .cache/bundestag/ and checked by
 * size and SHA-256, and the sitting's file by its own SHA-256. Options: `cacheDir`, `fetchImpl`, `zips` and `sessions`
 * (tests give their own).
 */
export async function sessionXml(id, { cacheDir = BUNDESTAG_CACHE_DIR, fetchImpl, zips = BUNDESTAG_ZIPS, sessions = SESSIONS } = {}) {
  const session = sessions[id];
  if (!session) throw new Error(`Bundestag: no sitting ${id} (${Object.keys(sessions).join(", ")})`);
  const zip = zips[Number(id.split("/")[0])];
  const file = resolve(cacheDir, zip.file);
  if (!existsSync(file)) await downloadToFile(zip.url, file, { fetchImpl });
  if (!checked.has(file)) {
    const actual = fileSha256(file);
    if (actual !== zip.sha256) throw new Error(`Bundestag: ${zip.file} has SHA-256 ${actual}, expected ${zip.sha256}`);
    checked.add(file);
  }
  const data = zipEntry(file, session.file);
  if (!data) throw new Error(`Bundestag: ${zip.file} has no ${session.file}`);
  const xml = data.toString("utf8");
  const actual = textSha256(xml);
  if (actual !== session.sha256) throw new Error(`Bundestag ${id}: ${session.file} has SHA-256 ${actual}, expected ${session.sha256}`);
  return xml;
}

/** A sitting's XML → { period, number, date, title, text }, the text with its line breaks as the record has them. */
export function parseProtocol(xml) {
  const root = parseXml(xml);
  const field = (name) => {
    const node = root.children.find((c) => typeof c !== "string" && c.name === name);
    return node ? plain(node) : null;
  };
  const textNode = root.children.find((c) => typeof c !== "string" && c.name === "TEXT");
  if (!textNode) throw new Error("Bundestag: no <TEXT>");
  const [period, number] = (field("NR") ?? "").split("/").map(Number);
  return { period, number, date: field("DATUM"), title: field("TITEL"), text: textNode.children.join("").replace(/\r\n?/g, "\n") };
}

// ── The spoken part ──────────────────────────────────────────────────────────

/** Where the sitting opens: the record's "Beginn: …" line, or its "Die Sitzung wird um … eröffnet" (or eingeleitet). */
const OPENING = /^(?:Beginn:?\s*\d|Die Sitzung wird um .{0,60}?(?:eröffnet|eingeleitet|durch den))/m;
/** The closing note, which may run over two lines. */
const CLOSING = /\(Schlu(?:ß|ss) der Sitzung[^)]*\)/g;

/**
 * The spoken part of a sitting's text: from the line where it opens to the closing "(Schluß der Sitzung …)" note,
 * both included. Throws when either is missing, so that a table of contents or the Anlagen never pass for speech.
 */
export function spokenPart(text) {
  const open = OPENING.exec(text);
  if (!open) throw new Error("Bundestag: no opening line (\"Beginn:\" or \"Die Sitzung wird um …\")");
  let close = null;
  for (const m of text.matchAll(CLOSING)) if (m.index > open.index) close = m;
  if (!close) throw new Error("Bundestag: no \"(Schluß der Sitzung …)\" after the opening");
  return text.slice(open.index, close.index + close[0].length);
}

/**
 * A page head: "Deutscher Bundestag — 6. Wahlperiode — 183. Sitzung. Bonn, Donnerstag, den 27. April 1972", with the
 * page number before or after it (after a tab), the OCR's slips in it allowed ("Sitzurig", a dash lost). What follows
 * its year and page number on the same line is the running head the OCR ran into it ("… 1990 18067 Jahn (Marburg)").
 */
const PAGE_HEAD = /^(?:[\dIVXL]+\s+)?(?:\d\.\s*)?Deutscher Bundestag\b.{0,80}?\bSitz\w*\..{0,60}?\b(?:19|20)\d\d\b(?:\s+[\dIVXL]{1,6}\b)?\s*(.*)$/;
/** The longest note on the room the record sets over several lines; one running longer lost its closing bracket. */
const MAX_NOTE_LINES = 8;
/** A footnote line, or a footnote text the OCR ran into a line: "*) Siehe Anlage 11.", "**) Siehe 226. Sitzung, Seite 17891 C". */
const FOOTNOTE_TEXT = /\*{1,3}\)\s*(?:Siehe|Stehe)\s+(?:Anlage\s+\d+[a-z]?|\d+\.\s*Sitzung,\s*Seite\s+\d+\s*[A-D]?)\.?/g;
/** A footnote call in the text: "Umdruck 525*)", "Bericht *)". */
const FOOTNOTE_CALL = /\s?\*{1,3}\)/g;

/** Titles and particles that may stand in a name, besides capitalised words. */
const NAME_PARTICLE = /^(?:von|vom|zu|zur|van|de|der|den|di|h\.|c\.|hc\.|D\.|Dr\.|Prof\.|Frau|Freiherr|Graf|Prälat|Pater)$/;
/** A token of a name: a capitalised word, a title ("Dr.-Ing."), a particle; the OCR's stray quotation mark allowed. */
const isNameToken = (token) => NAME_PARTICLE.test(token) || /^['’]?\p{Lu}[\p{L}'’-]*\.?$/u.test(token) || /^\p{Lu}\p{L}*\.-\p{Lu}\p{L}*\.$/u.test(token);
/** The roles a label may open with: "Präsident von Hassel", "Vizepräsidentin Frau Renger", "Alterspräsident Löbe". */
const ROLE_FIRST = /^(?:Alters|Vize)?[Pp]räsident(?:in)?\s|^(?:Bundeskanzler(?:in)?|Bundesminister(?:in)?|Staatsminister(?:in)?|Ministerpräsident(?:in)?|Regierender Bürgermeister|Bürgermeister(?:in)?|Senator(?:in)?|Staatssekretär(?:in)?)\s/;
/**
 * A role after the name and a comma must open with an office, an adjective of the office's before it at most: "Dr.
 * Adenauer, Bundeskanzler", "Haar, Parlamentarischer Staatssekretär beim …", "Schütz, Regierender Bürgermeister von
 * Berlin", "Merten (SPD), Berichterstatter". An office word further on is a speech's ("Die Feststellung, die ich eben
 * traf, … was der Bundeskanzler sagte: …"), and so is an address ("Nun, verehrte Abgeordnete: Das ist …"), so a deputy
 * is no office here: the record labels a deputy by party, not by a role after a comma.
 */
const ROLE_AFTER_COMMA = /^\s*(?:(?:Parlamentarische|Regierende|Stellvertretende|Erste)[rn]?\s+)?\p{L}*?(?:kanzler|minister|sekretär|präsident|bürgermeister|senator|berichterstatt|schriftführer|beauftragt|chef|bevollmächtigt)/iu;
/** The most words a name before a comma and an office holds, besides titles and particles ("Dr. h. c. Kiesinger"). */
const MAX_NAME_WORDS = 4;
/** A party or a place in brackets after the name: "(CDU/CSU)", "(PDS/Linke Liste)", "(fraktionslos)", "(Düsseldorf)", "[Bremerhaven]". */
const GROUP = /^(?:\([^()]{1,60}\)|\[[^[\]]{1,40}\])$/;

/**
 * Splits a head at its first comma outside brackets: [before, after], or null when it has none. A name holds no
 * comma, and an office may hold several ("Logemann, Parlamentarischer Staatssekretär beim Bundesminister für
 * Ernährung, Landwirtschaft und Forsten").
 */
function firstTopComma(head) {
  let depth = 0;
  for (let i = 0; i < head.length; i++) {
    const c = head[i];
    if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (c === "," && depth === 0) return [head.slice(0, i), head.slice(i + 1)];
  }
  return null;
}

/** Bracketed groups at the end of a name, removed: { name, groups }. */
function trailingGroups(text) {
  const groups = [];
  let rest = text.trim().replace(/,\s*$/, "");
  for (let g; (g = /\s*,?\s*(\([^()]{1,60}\)|\[[^[\]]{1,40}\])$/.exec(rest)); ) {
    groups.unshift(g[1]);
    rest = rest.slice(0, g.index);
  }
  return { name: rest.trim(), groups };
}

/** The party in brackets: capitals (with the parties' own words: "PDS/Linke Liste", "Bündnis 90/GRÜNE") or "fraktionslos". */
const PARTY = /^\((?:[A-ZÄÖÜ][A-ZÄÖÜa-zäöü0-9]*(?:\s*[ /-]\s*[A-Za-zÄÖÜäöü0-9]+)*|fraktionslos)\)$/;

/**
 * The speaker label a line opens with, as the record prints it, or null: { label (without the colon), name (the
 * name part, for matching running heads), surname, rest (the text after the colon) }. A label is a name (capitalised
 * words, titles, particles) before a colon that opens with an office ("Präsident von Hassel", "Vizepräsidentin Frau
 * Renger"), or ends with a comma and an office ("Dr. Schiller, Bundesminister für Wirtschaft und Finanzen", "Frau Dr.
 * Schwarzhaupt (CDU/CSU), Berichterstatterin"), or with its party in brackets, a place before it ("Dr. Schröder
 * (Düsseldorf) (CDU/CSU)"); the record's note on the applause that greeted a speaker ("(mit Beifall begrüßt)") may
 * follow it.
 */
export function speakerLabel(line) {
  const m = /^([^:!?]{2,240}?)\s?:(?:\s+|$)([\s\S]*)$/.exec(line);
  if (!m) return null;
  let head = m[1].trim().replace(/\s*\([^()]*begrüßt\)$/, "").trim();
  let office = false;
  if (ROLE_FIRST.test(head)) {
    office = true;
    head = head.replace(ROLE_FIRST, "");
  } else {
    const split = firstTopComma(head);
    if (split && ROLE_AFTER_COMMA.test(split[1]) && !/[.!?](\s|$)/.test(split[1].replace(/\b(?:Dr|Prof|St)\./g, ""))) {
      office = true;
      head = split[0];
      const words = trailingGroups(head).name.split(/\s+/).filter((t) => t && !NAME_PARTICLE.test(t));
      if (words.length > MAX_NAME_WORDS) return null;
    }
  }
  const { name, groups } = trailingGroups(head);
  if (!office && !(groups.length && PARTY.test(groups.at(-1)))) return null;
  const tokens = name.split(/\s+/).filter(Boolean);
  if (!tokens.length || tokens.length > 8 || !tokens.every(isNameToken)) return null;
  const surname = [...tokens].reverse().find((t) => !NAME_PARTICLE.test(t) && /\p{Lu}\p{L}/u.test(t))?.replace(/^['’]/, "") ?? null;
  if (!surname) return null;
  return { label: m[1].trim(), name, surname, rest: m[2] };
}

/**
 * A running head: the current speaker's name alone on a line (in brackets in the first periods), with no sentence
 * mark. A bare one is taken only after a page head or a blank line; one in brackets anywhere, since a note on the
 * room never reads as the speaker's own name.
 */
function isRunningHead(line, speaker, afterBreak) {
  if (!speaker?.surname) return false;
  const bracketed = /^\(.*\)$/.test(line);
  if (!bracketed && !afterBreak) return false;
  const inner = line.replace(/^\((.*)\)$/, "$1").trim();
  if (inner.length > 90 || /[.!?:;,]$/.test(inner) || /[!?:;]/.test(inner)) return false;
  const tokens = inner.replace(/\s*(?:\([^()]*\)|\[[^[\]]*\])/g, "").split(/\s+/).filter(Boolean);
  return tokens.includes(speaker.surname) && tokens.every((t) => isNameToken(t) || ROLE_FIRST.test(`${t} `));
}

/** Words after which a hyphen at a line's end stays, with its space: the second half of "Freundschafts- und …". */
const SUSPENDED = /^(?:und|oder|bis|sowie|wie|noch|bzw\.?|resp\.?|als)\b/;
/** Abbreviations after which a line's final full stop ends no sentence. */
const ABBREVIATION_END = /(?:\b(?:Dr|Prof|Abs|Art|Nr|St|Abg|Hr|Fr|Frl|vgl|bzw|ca|Ziff|lit|Bd|Kap)|\b\p{Lu}|\bz\. ?B|\bd\. ?h|\bu\. ?a)\.$/u;

/** A line shorter than this that ends with no mark is a line of its own (an agenda item, "Berichterstatter: …"). */
const SHORT_LINE = 50;

/**
 * Joins a line to the paragraph before it, as the print wrapped it: see the header. Returns the joined text, or null
 * when the line starts a new paragraph: the one before ended a sentence, or its last line was short and ended with no
 * mark (`lastLine`, an agenda item read out), and this one opens as a new one does.
 */
export function joinWrapped(before, line, lastLine = before) {
  if (/\p{L}-$/u.test(before)) {
    if (SUSPENDED.test(line)) return `${before} ${line}`;
    return /^\p{Ll}/u.test(line) ? before.slice(0, -1) + line : before + line;
  }
  if (/\/$/.test(before)) return before + line.replace(/^\s+/, "");
  const marked = /[.!?:;…"“”»«)\]—–]$/.test(before);
  const ends = marked && !ABBREVIATION_END.test(before);
  if (ends && /^[\p{Lu}\d„“"»«(—–-]/u.test(line)) return null;
  if (!marked && lastLine.length < SHORT_LINE && /^[\p{Lu}\d„“"»«]/u.test(line)) return null;
  return `${before} ${line}`;
}

/** Joins the lines of a note: a word broken at a line's end is joined as in the text, and a wrap after a "/" closes up. */
function joinNoteLine(before, line) {
  if (/\p{L}-$/u.test(before) && !SUSPENDED.test(line)) return /^\p{Ll}/u.test(line) ? before.slice(0, -1) + line : before + line;
  return /\/$/.test(before) ? before + line : `${before} ${line}`;
}

/**
 * A sitting's spoken part as turns: { opening, turns, dropped }. `opening` is the paragraphs before the first
 * speaker ("Beginn: 10.00 Uhr", or the line that the sitting opened with music); each turn is { speaker (its label as
 * printed), name, paragraphs: [{ kind: "speech" | "note", text }] }; `dropped` lists what was left out, as { kind:
 * "page-head" | "running-head" | "footnote", text }, for the module to check. A turn's first paragraph is the text
 * after its label. Throws, listing them all, on notes whose closing bracket the OCR lost (a note running over more
 * than MAX_NOTE_LINES lines), which the module puts right with errata.
 */
export function sessionTurns(spoken) {
  const opening = [];
  const turns = [];
  const dropped = [];
  const unclosed = [];
  let speaker = null;
  let afterBreak = false;
  let note = null;
  let lastLine = "";
  const paragraphs = () => (turns.length ? turns.at(-1).paragraphs : opening);
  const addSpeech = (raw) => {
    const text = raw.replace(FOOTNOTE_TEXT, (m) => (dropped.push({ kind: "footnote", text: m.trim() }), " ")).replace(FOOTNOTE_CALL, "").replace(/\s+/g, " ").trim();
    if (!text) return;
    const list = paragraphs();
    const last = list.at(-1);
    const previous = lastLine;
    lastLine = text;
    if (last?.kind === "speech") {
      const joined = joinWrapped(last.text, text, previous);
      if (joined !== null) {
        last.text = joined;
        return;
      }
    }
    list.push({ kind: "speech", text });
  };
  /** Feeds a line of a note, tracking its brackets; returns what follows the note's closing bracket on the line, or null. */
  const feedNote = (text) => {
    for (let i = 0; i < text.length; i++) {
      if (text[i] === "(") note.depth++;
      else if (text[i] === ")" && --note.depth === 0) {
        note.text = note.text ? joinNoteLine(note.text, text.slice(0, i + 1)) : text.slice(0, i + 1);
        paragraphs().push({ kind: "note", text: note.text.replace(/\s+/g, " ").trim() });
        note = null;
        return text.slice(i + 1).trim();
      }
    }
    note.text = note.text ? joinNoteLine(note.text, text) : text;
    note.lines++;
    return null;
  };
  const lines = spoken.split("\n").map((l) => l.replace(/\t/g, " ").replace(/\s+/g, " ").trim());
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    if (!line) {
      afterBreak = true;
      continue;
    }
    if (note) {
      const after = feedNote(line);
      if (after) addSpeech(after);
      else if (after === null && note.lines >= MAX_NOTE_LINES) {
        // Its closing bracket is lost: report it, take its first line as the note, and read on after that line.
        unclosed.push(lines[note.start]);
        paragraphs().push({ kind: "note", text: lines[note.start] });
        i = note.start;
        note = null;
      }
      continue;
    }
    const head = PAGE_HEAD.exec(line);
    if (head) {
      const rest = head[1].trim();
      dropped.push({ kind: "page-head", text: rest ? line.slice(0, line.length - head[1].length).trim() : line });
      afterBreak = true;
      if (!rest) continue;
      line = rest;
    }
    if (/^\*{1,3}\)/.test(line)) {
      const rest = line.replace(FOOTNOTE_TEXT, "").trim();
      if (rest && rest !== line && !/^\*{1,3}\)/.test(rest)) {
        dropped.push({ kind: "footnote", text: line.slice(0, line.length - rest.length).trim() });
        addSpeech(rest);
      } else dropped.push({ kind: "footnote", text: line });
      continue;
    }
    if (isRunningHead(line, speaker, afterBreak)) {
      dropped.push({ kind: "running-head", text: line });
      continue;
    }
    afterBreak = false;
    // A place in brackets after a name the line before ends on is that name's ("Abgeordneter Hörmann" / "(Freiburg)").
    const last = paragraphs().at(-1);
    if (/^\(\p{Lu}[\p{L}.-]*(?: \p{Lu}[\p{L}.-]*)?\)$/u.test(line) && last?.kind === "speech" && /(?:^|\s)\p{Lu}[\p{L}-]+$/u.test(last.text)) {
      addSpeech(line);
      continue;
    }
    // A line in brackets is a note on the room, but "(1) …" opening a quoted provision is text.
    if (line.startsWith("(") && !/^\(\w{1,3}\)\s/.test(line)) {
      note = { text: "", depth: 0, lines: 0, start: i };
      const after = feedNote(line);
      if (after) addSpeech(after);
      continue;
    }
    const label = speakerLabel(line);
    if (label) {
      speaker = label;
      turns.push({ speaker: label.label, name: label.name, paragraphs: [] });
      if (label.rest.trim()) addSpeech(label.rest);
      continue;
    }
    addSpeech(line);
  }
  if (note) unclosed.push(lines[note.start]);
  if (unclosed.length) throw new Error(`Bundestag: ${unclosed.length} note(s) whose closing bracket is lost (put it back with an erratum): ${unclosed.map((l) => JSON.stringify(l.slice(0, 70))).join("; ")}`);
  return { opening, turns, dropped };
}

/**
 * Speaker labels the OCR ran into the line before ("Ich nehme die Wahl an. Präsident Dr. Köhler: Danke schön!"), which
 * sessionTurns cannot see, as [{ line, label }], for the module to break with an erratum (a line break before the
 * label, which changes no word).
 */
export function midLineLabels(spoken) {
  const found = [];
  for (const line of spoken.split("\n")) {
    // Not inside the line's own label ("Dr. h. c. Kiesinger (CDU/CSU)"), nor after an abbreviation's full stop.
    const own = speakerLabel(line)?.label.length ?? 0;
    for (const m of line.matchAll(/[.!?]\s+(?=\S)/g)) {
      if (m.index < own || ABBREVIATION_END.test(line.slice(0, m.index + 1)) || /\b(?:h|c|hc)\.$/.test(line.slice(0, m.index + 1))) continue;
      const label = speakerLabel(line.slice(m.index + m[0].length));
      if (label) found.push({ line, label: label.label });
    }
  }
  return found;
}

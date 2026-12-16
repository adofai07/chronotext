// Parsers for the non-novel sources: the Book of Mormon, the State of the Union addresses, the
// Apollo 11 air-to-ground transcript, Python Enhancement Proposals and Supreme Court opinions.
import { MORMON_CANON } from "./canon.mjs";
import { splitSentences } from "./chunker.mjs";
import { cleanInline, stripBracketBlocks, stripGutenbergBoilerplate } from "./gutenberg.mjs";
import { decodeEntities } from "./html.mjs";
import { isJunkParagraph, titleCase } from "./parsers.mjs";

const blocksOf = (text) => text.split(/\n\s*\n/).map((b) => b.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean);

/**
 * The Book of Mormon (Gutenberg #17): "C:V text" verses (4 Nephi's are "4 Nephi 1:1 …") under
 * book headings. Book and chapter summaries before the verses are left out. Same output as
 * parseBible, verified against the chapter counts of MORMON_CANON.
 */
export function parseBookOfMormon(raw) {
  const blocks = blocksOf(stripGutenbergBoilerplate(raw));
  // The body starts at the second "THE FIRST BOOK OF NEPHI" (the first is in the contents).
  const start = blocks.map((b, i) => (b.startsWith(MORMON_CANON[0].heading) ? i : -1)).filter((i) => i >= 0)[1];
  if (start === undefined) throw new Error("Book of Mormon: could not find 1 Nephi");
  const books = [];
  let book = null;
  let lastVerse = null;
  for (const text of blocks.slice(start)) {
    const next = MORMON_CANON[books.length];
    if (next && text.length < 80 && text.startsWith(next.heading)) {
      book = { name: next.name, number: books.length + 1, chapters: [] };
      books.push(book);
      lastVerse = null;
      continue;
    }
    const refs = [...text.matchAll(/(?:^|\s)(?:4 Nephi )?(\d+):(\d+)\s/g)];
    if (!refs.length || refs[0].index !== 0) {
      // A block inside a chapter without a verse number continues the verse before it.
      if (lastVerse && !/ Chapter \d+$/.test(text) && /[a-z]/.test(text)) lastVerse.text += ` ${cleanInline(text)}`;
      if (/ Chapter \d+$/.test(text)) lastVerse = null;
      continue;
    }
    refs.forEach((ref, k) => {
      const end = k + 1 < refs.length ? refs[k + 1].index : text.length;
      lastVerse = { verse: Number(ref[2]), text: cleanInline(text.slice(ref.index + ref[0].length, end)) };
      (book.chapters[Number(ref[1]) - 1] ??= []).push(lastVerse);
    });
  }
  if (books.length !== MORMON_CANON.length) throw new Error(`Book of Mormon: expected 15 books, found ${books.length}`);
  books.forEach((b, i) => {
    if (b.chapters.length !== MORMON_CANON[i].chapters || b.chapters.some((c) => !c?.length)) {
      throw new Error(`Book of Mormon: ${b.name} has ${b.chapters.length} chapters, expected ${MORMON_CANON[i].chapters}`);
    }
  });
  return books;
}

// The source names some presidents two ways.
const PRESIDENT_NAMES = {
  "Martin van Buren": "Martin Van Buren",
  "George Herbert Walker Bush": "George H. W. Bush",
  "George H.W. Bush": "George H. W. Bush",
  "William J. Clinton": "Bill Clinton",
};

/**
 * State of the Union Addresses (Gutenberg #5050): addresses separated by "***", each headed
 * "State of the Union Address / President / Date". A president returning after a gap (Cleveland)
 * gets a second book. Returns [{ president, date, paragraphs }].
 */
export function parseStateOfTheUnion(raw) {
  const parts = stripBracketBlocks(stripGutenbergBoilerplate(raw)).split(/^\*{3}\s*$/m).slice(1);
  const seen = new Set();
  let last = null;
  return parts.map((part) => {
    const [heading, ...rest] = part.trim().split(/\n\s*\n/);
    const [kind, name, date] = heading.split("\n").map((l) => l.trim());
    if (kind !== "State of the Union Address" || !name || !date) throw new Error(`State of the Union: unexpected heading "${heading.slice(0, 80)}"`);
    const plain = name.replace(/^by /, "");
    let president = PRESIDENT_NAMES[plain] ?? plain;
    if (president !== last && seen.has(president)) president = `${president} (second term)`;
    seen.add(president);
    last = president.replace(/ \(second term\)$/, "");
    const paragraphs = blocksOf(rest.join("\n\n"))
      // One address opens its single quotes with a backtick (`goodness’).
      .map((p) => cleanInline(p).replace(/`(?=\p{L})/gu, "‘"))
      .filter((p) => p && !isJunkParagraph(p));
    return { president, date, paragraphs };
  });
}

/** Mission roles in the transcript, by the names players know. */
const APOLLO_SPEAKERS = {
  CDR: "ARMSTRONG",
  LMP: "ALDRIN",
  CMP: "COLLINS",
  CC: "CAPCOM",
  CT: "COMM TECH",
  SC: "SPACECRAFT",
  MS: "MOBILE STATION",
  MSFN: "MSFN",
  HORNET: "HORNET",
  "SWIM 1": "SWIMMER",
  "PRESIDENT NIXON": "PRESIDENT NIXON",
};

/** A long transmission (a read-out PAD) as lines of whole sentences up to `max` characters. */
function packSentences(text, max) {
  if (text.length <= max) return [text];
  const lines = [];
  for (const sentence of splitSentences(text)) {
    if (lines.length && lines.at(-1).length + 1 + sentence.length <= max) lines[lines.length - 1] += ` ${sentence}`;
    else lines.push(sentence);
  }
  return lines;
}

/**
 * A Spacelog transcript (github.com/Spacelog): "[DD:HH:MM:SS]" entries of "SPEAKER: text" plus
 * "_page"/"_tape" metadata lines. Entries are grouped into sections by mission phase and mission
 * day; `phases` is a list of [first GET "DD:HH:MM:SS", title]. Returns
 * [{ label, speeches: [{ speaker, lines }] }] for the play chunker.
 */
export function parseSpacelog(raw, { phases }) {
  const sections = [];
  for (const entry of raw.replace(/\r\n?/g, "\n").split(/\n(?=\[\d\d:\d\d:\d\d:\d\d\]\n)/)) {
    const time = /^\[(\d\d):(\d\d):(\d\d):(\d\d)\]/.exec(entry);
    if (!time) continue;
    const lines = entry.split("\n").slice(1).filter((l) => !l.startsWith("_"));
    // "CDR: …", or with the spacecraft's call sign on the Moon: "CDR (TRANQ): …".
    const speech = /^([A-Z][A-Z0-9 ]*?)(?: \([A-Z ]+\))?:\s*([\s\S]*)$/.exec(lines.join("\n").trim());
    if (!speech) continue;
    const text = speech[2]
      .replace(/\[glossary:([^\]|]+)(?:\|[^\]]*)?\]/g, "$1")
      .replace(/\[time:[^\]|]*\|([^\]]*)\]/g, "$1")
      .replace(/<[^>]+>/g, "") // O<sub>2</sub>
      .replace(/\*{3}/g, "...") // NASA's mark for a garbled word
      .replace(/\s+/g, " ")
      // The transcript marks a break-off or pause with " - -" (or " -"): a dash.
      .replace(/\s-(?:\s-)*(?=\s|$)/g, " —")
      .trim();
    // "..." (unintelligible) and "(Unidentifiable Noise)" are not speech.
    if (!/[A-Za-z]/.test(text) || /^\([^)]*\)$/.test(text)) continue;
    const get = time.slice(1, 5).join(":");
    const phase = phases.filter(([from]) => from <= get).at(-1)[1];
    const label = `Day ${Number(time[1]) + 1} · ${phase}`;
    if (sections.at(-1)?.label !== label) sections.push({ label, speeches: [] });
    sections.at(-1).speeches.push({ speaker: APOLLO_SPEAKERS[speech[1]] ?? speech[1].replace(/\d/g, "").trim(), lines: packSentences(text, 280) });
  }
  return sections;
}

// ── Python Enhancement Proposals (reStructuredText) ───────────────────────────
const ADMONITIONS = /^\.\. (note|warning|important|tip|attention|caution|hint|seealso|epigraph|highlights|pull-quote)::\s*(.*)$/;
const PEP_DROP_SECTIONS = /^(Copyright|References|Footnotes|Links|Reference Implementation|Implementation|Sample Implementation|Change ?log|Version History|Release Schedule|Release Manager and Crew|Features for .*|Open Issues|Appendix.*)$/i;

// Roles whose text is prose or a link; any other role (:func:, :class:, :c:macro:, …) names code.
const PROSE_ROLES = /^:(ref|doc|term|abbr|emphasis|strong|sup|sub|sup|title-reference|pep-reference|rfc-reference|download|numref|guilabel|menuselection|dfn|PEP|RFC):$/;
// Code written without markup: dunders, calls ("len()", "os.path.join()"), snake_case names and
// dotted names ("sys.modules", "typing.Any"), unless part of a URL, path or domain.
const BARE_CODE = /(?<![\w.`/\\@-])(?:__\w+__(?:\(\))?|[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*\(\)|[a-z][a-z0-9]*(?:_[a-z0-9]+)+(?:\.[A-Za-z_]\w*)*|_?[a-z]\w+(?:\.[A-Za-z_]\w*)+)(?![\w`/\\@-]|\.\w)/g; // not "e.g"
// Release numbers with a pre-release or dev suffix ("3.13.0a3", "2.0.post1"; not "Python 3.13"),
// and comparisons ('"a" == alpha').
const BARE_VERSION = /(?<![\w.`/-])\d+(?:\.\d+)+(?:(?:a|b|rc)\d+|\.(?:dev|post)\d+)(?![\w`]|\.\w)/g;
const OPERAND = String.raw`("[^"\n]{1,20}"|'[^'\n]{1,20}'|\w+(?:\.\w+)*(?:\(\))?)`;
const BARE_COMPARISON = new RegExp(String.raw`(?<![\w"'\`.\u0000])${OPERAND}( ?)(==|!=)( ?)${OPERAND}(?![\w"'\`\u0000])`, "g");
const CHAIN_OPERAND = String.raw`(?:\u0000\d+\u0000|[\w.*]+(?:\(\))?)`;
const LITERAL_CHAIN = new RegExp(String.raw`(?<![\w.*\u0000])${CHAIN_OPERAND}(?: ?(?:<=|>=|==|!=|<|>) ?${CHAIN_OPERAND})+(?![\w\u0000])`, "g");
/** Words that make "the == and != operators" prose about an operator, not a comparison. */
const PROSE_OPERAND = /^(the|a|an|and|or|nor|not|is|are|that|this|first|of|to|in|on|with|for|as|if|but|than|then|when|where|which|while)$/i;
const DOMAIN = /\.(org|com|net|io|edu|gov|int|uk|de|fr|jp|html?|txt|rst|pdf|png|svg|py|pyc|pyw|pyi|pyd|so|dll|exe|toml|cfg|ini|json|yaml|yml|md|zip|whl|tar|gz|c|h)$/;

/**
 * Inline reStructuredText markup → plain text. With `code`, a ``literal``, a code role and
 * `default-role text` become `code spans` (one containing a backtick stays plain), and so does
 * code written without markup (`BARE_CODE`).
 */
function pepInline(text, { code = false } = {}) {
  const literals = [];
  const hold = (literal) => `\u0000${literals.push(literal) - 1}\u0000`;
  const asCode = (literal, plain = literal) => (code ? hold(literal) : plain);
  let out = text
    // First, so a literal ``:alt:`` is not read as a role; restored at the end, untouched.
    .replace(/``([^`]+)``/g, (_, literal) => hold(literal))
    // :Field name: body (a field after an unpunctuated one ends the earlier one with a full stop)
    .replace(/(?<=[^\s.!?:;,])(\s+):([A-Z][\w ]*\w):(?=\s)/g, ".$1$2:")
    .replace(/(^|\s):([A-Z][\w ]*\w):(?=\s)/g, "$1$2:")
    .replace(/:pep:`([^`<]*?)\s*<(\d+)[^>]*>`/g, "$1") // :pep:`style guide <7>`
    .replace(/:pep:`(\d+)(#[^`]*)?`/g, (_, n) => `PEP ${Number(n)}`)
    .replace(/:rfc:`(\d+)`/g, "RFC $1")
    // :func:`len`, :ref:`text <label>`
    .replace(/(:[\w.:+-]+:)`~?([^`<]*?)\s*(<[^>]*>)?`/g, (_, role, name) => {
      const prose = PROSE_ROLES.test(role) || !/:(\w+:)?\w+:$/.test(role) || /\s\S+\s/.test(name.trim());
      return prose || !name.trim() ? name : asCode(name.trim(), name);
    })
    .replace(/`([^`<]+?)\s*<[^>]+>`__?/g, "$1") // `text <url>`_
    .replace(/`([^`]+)`_{1,2}/g, "$1") // `link`_
    .replace(/`([^`]+)`/g, (_, name) => asCode(name)); // `default role`
  if (code) {
    const quoted = (s) => /^["']/.test(s);
    const word = (s) => /^[a-z]{2,}$/.test(s);
    const comparison = (whole, left, before, op, after, right) => {
      if (PROSE_OPERAND.test(left) || PROSE_OPERAND.test(right)) return `${left}${before}${hold(op)}${after}${right}`;
      // '"rc" == release candidate': the quoted value and the operator are code, the meaning is prose.
      if (quoted(left) && word(right)) return `${hold(left)}${before}${hold(op)}${after}${right}`;
      if (word(left) && quoted(right)) return `${left}${before}${hold(op)}${after}${hold(right)}`;
      return hold(whole);
    };
    // "``2**16`` <= i <= TOPCHAR": a comparison chain around a literal is one code span.
    out = out.replace(LITERAL_CHAIN, (chain) => {
      const operands = chain.split(/ ?(?:<=|>=|==|!=|<|>) ?/);
      if (!operands.some((o) => o.startsWith("\u0000")) || operands.some((o) => PROSE_OPERAND.test(o))) return chain;
      return hold(chain.replace(/ ?(<=|>=|==|!=|<|>) ?/g, " $1 ").replace(/\u0000(\d+)\u0000/g, (_, n) => literals[n]));
    });
    out = out
      // Twice: "The == and != operators" shares "and" between two matches.
      .replace(BARE_COMPARISON, comparison)
      .replace(BARE_COMPARISON, comparison)
      .replace(BARE_VERSION, hold)
      .replace(BARE_CODE, (name) => (DOMAIN.test(name) && !name.endsWith("()") ? name : hold(name)));
  }
  return out
    .replace(/\s*\[(#?[\w-]*|\d+)\]_/g, "") // [1]_ / [#note]_ citations
    .replace(/\b([A-Za-z][\w-]*?[A-Za-z0-9])__?(?=[\s.,;:!?)]|$)/g, "$1") // word_ link references (not __dunder__)
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/(^|[\s(“"'])\*([^*\s][^*]*?)\*/g, "$1$2")
    .replace(/\|([^|\s][^|]*?)\|/g, "$1")
    .replace(/\\(.)/g, "$1")
    .replace(/`/g, "") // a stray mark from broken markup would open a code span
    .replace(/\s+/g, " ")
    // reStructuredText dashes: "1--255" is a range, any other "--" or "---" an em dash (not in URLs).
    .replace(/\S+/g, (word) => (word.includes("/") ? word : word.replace(/(?<=\d)--(?=\d)/g, "–").replace(/(?<=[\p{L}\p{N}).,])-{2,3}(?=[\p{L}\p{N}("'])/gu, "—")))
    .replace(/(?<= )-{2,3}(?= )/g, "—")
    .replace(/\u0000(\d+)\u0000/g, (_, n) => {
      const literal = literals[n].replace(/\s+/g, " ").trim();
      return code && literal && !literal.includes("`") ? `\`${literal}\`` : literal;
    })
    .trim();
}

/** Header fields of a PEP ("PEP: 8", "Title: …", "Status: Final"). */
export function pepHeader(source) {
  const header = {};
  let key = null;
  for (const line of source.replace(/\r\n?/g, "\n").split("\n")) {
    if (!line.trim()) break;
    const m = /^([A-Za-z-]+):\s*(.*)$/.exec(line);
    if (m) header[(key = m[1].toLowerCase())] = m[2].trim();
    else if (key) header[key] += ` ${line.trim()}`;
  }
  return header;
}

/** A paragraph that carries on a sentence interrupted by an example. */
const CONTINUATION = /^(except|which|where|whereas|when|while|without|with|but|and|or|nor|so|because|unless|if|then|that|than|instead|is|are|was|were|will|would|can|could|should|in|on|for|to|as|near|after|before|since|though|although|plus)\b/;
/** Code kept with its paragraph must still fit on a card. */
export const PEP_CODE = { maxLines: 12, maxChars: 420, maxWithParagraph: 560 };
const CODE_DIRECTIVE = /^\.\. (code-block|code|sourcecode)::/;

/** Lines of a code block without their common indentation, trailing spaces or blank edges. */
function codeBlock(lines) {
  const trimmed = lines.map((l) => l.replace(/\s+$/, ""));
  const indent = Math.min(...trimmed.filter(Boolean).map((l) => /^ */.exec(l)[0].length));
  const out = [];
  for (const line of trimmed.map((l) => l.slice(indent))) if (line || (out.length && out.at(-1))) out.push(line);
  while (out.length && !out.at(-1)) out.pop();
  return out;
}

/**
 * A PEP's text by section. Code examples (literal blocks after "::", code directives, doctests)
 * stay with the paragraph before them as a fenced block ("\n```\n…\n```") when they fit on a card
 * (`PEP_CODE`); ``literals`` become `code spans`. Longer code, tables, directives, link targets
 * and the references/copyright sections are left out — and with them a sentence ending in ":" that
 * only introduced them. List items become paragraphs. Section labels are the top heading, with
 * " · subheading" below it. Returns [{ label, paragraphs }].
 */
export function parsePep(source) {
  const lines = source.replace(/\r\n?/g, "\n").replace(/\t/g, "    ").split("\n");
  let i = lines.findIndex((l) => !l.trim()); // skip the header fields
  const underline = (l) => /^([=\-~^'"`#*+.:_])\1{2,}\s*$/.test(l);
  const indentOf = (l) => /^ */.exec(l)[0].length;
  const levels = [];
  const sections = [];
  let top = null;
  let current = null;
  let dropSection = false;
  let skipDeeperThan = -1; // indentation of a block whose indented body is code or a directive
  let capture = null; // the lines of a code block being skipped, { lines, directive }
  let paragraph = [];
  let paragraphIndent = 0;
  let inList = false;
  let leadIn = null; // the last paragraph kept, when it ends with ":" and what it introduces is still unknown
  let dropped = null; // the lead-in dropped last, until the next paragraph is kept
  let codeTarget = null; // the paragraph a code block that follows right away belongs to

  /** "Don't do this:" introduces an example that is left out, so its last sentence goes too. */
  const dropLeadIn = () => {
    codeTarget = null;
    if (!leadIn) return;
    const { paragraphs, index } = leadIn;
    leadIn = null;
    dropped = { paragraphs, original: paragraphs[index] };
    const sentences = splitSentences(paragraphs[index], { codeSpans: true });
    sentences.pop();
    if (sentences.length) paragraphs[index] = sentences.join(" ");
    else paragraphs.splice(index, 1);
  };
  const keep = (text) => {
    // "…is the same as:" [code] "except that…" — the sentence goes on after the example, so the
    // lead-in comes back and the two halves are joined.
    if (dropped && dropped.paragraphs === current.paragraphs && CONTINUATION.test(text)) {
      const { paragraphs, original } = dropped;
      const last = paragraphs.length - 1;
      if (last >= 0 && original.startsWith(paragraphs[last])) paragraphs[last] = `${original} ${text}`;
      else paragraphs.push(`${original} ${text}`);
    } else current.paragraphs.push(text);
    dropped = null;
    const index = current.paragraphs.length - 1;
    codeTarget = { paragraphs: current.paragraphs, index };
    leadIn = /:$/.test(current.paragraphs[index]) ? codeTarget : null;
  };
  /** Appends a code block to the paragraph it follows, or leaves it out (with its lead-in). */
  const attachCode = (rawLines) => {
    const code = codeBlock(rawLines);
    const text = code.join("\n");
    const target = codeTarget;
    const fits =
      target && code.length > 0 && code.length <= PEP_CODE.maxLines && text.length <= PEP_CODE.maxChars && !text.includes("```") &&
      target.paragraphs[target.index].length + text.length + 8 <= PEP_CODE.maxWithParagraph;
    if (!fits) return dropLeadIn();
    target.paragraphs[target.index] += `\n\`\`\`\n${text}\n\`\`\``;
    leadIn = dropped = null;
  };
  const finishCapture = () => {
    if (!capture) return;
    const { lines: captured, directive } = capture;
    capture = null;
    // A directive's options (":linenos:") come before its body.
    while (directive && captured.length && (!captured[0].trim() || /^\s*:[\w-]+:/.test(captured[0]))) captured.shift();
    attachCode(captured);
  };

  const closeParagraph = () => {
    if (!paragraph.length) return;
    const rawLines = paragraph;
    const lineTexts = paragraph.map((l) => l.trim());
    // A term over its indented description ("* New __future__ imports" / "    These are …")
    // ends where the description starts.
    const contentIndent = (/^\s*(?:[*+-]|#\.|\d+[.)]|\(?[a-z]\))\s+/.exec(rawLines[0]) ?? /^\s*/.exec(rawLines[0]))[0].length;
    if (rawLines.length > 1 && indentOf(rawLines[1]) > contentIndent && !/[.!?:;,]$/.test(lineTexts[0]) && /^["“(]?[A-Z]/.test(lineTexts[1])) lineTexts[0] += ".";
    let text = lineTexts.join(" ");
    paragraph = [];
    let introducesCode = false;
    if (/::\s*$/.test(text)) {
      skipDeeperThan = paragraphIndent;
      capture = current && !dropSection ? { lines: [], directive: false } : null;
      introducesCode = /\S::\s*$/.test(text);
      text = text.replace(/\s*::\s*$/, introducesCode ? ":" : "");
      if (!text) return; // "::" on its own line, after a paragraph that ends with ":"
    }
    const item = /^([*+-]|#\.|\d+[.)]|\(?[a-z]\))\s+/.exec(text);
    // A list item is complete as written; a full stop marks where it ends.
    if (item) text = text.slice(item[0].length).replace(/([\p{L}\p{N})`*])$/u, "$1.");
    // So does a field list (":Contact person: Fredrik Lundh").
    else if (/^:[A-Z][\w ]*\w:(\s|$)/.test(text)) text = text.replace(/([\p{L}\p{N})`*/])$/u, "$1.");
    inList = Boolean(item) || (inList && paragraphIndent > 0);
    if (!current || dropSection) return;
    // A doctest is code; table rows and listed signatures ("def get_events(tool_id: int)") are left out.
    if (/^>>>/.test(text)) return attachCode(rawLines);
    if (/^[+|]/.test(text) || /^(``)?(def|class) \w+\(/.test(text)) return dropLeadIn();
    const clean = pepInline(text, { code: true });
    if (clean && /[a-z]/.test(clean) && !isJunkParagraph(clean)) keep(clean);
    else codeTarget = null;
  };

  for (; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) {
      closeParagraph();
      if (capture && skipDeeperThan >= 0) capture.lines.push("");
      continue;
    }
    const indent = indentOf(line);
    if (skipDeeperThan >= 0) {
      if (indent > skipDeeperThan) {
        capture?.lines.push(line);
        continue;
      }
      skipDeeperThan = -1;
      finishCapture();
    }
    // Section heading: a title line with an underline (optionally an overline too).
    if (indent === 0 && i + 1 < lines.length && underline(lines[i + 1]) && !underline(line) && lines[i + 1].trim().length >= line.trim().length - 1) {
      closeParagraph();
      const char = lines[i + 1].trim()[0] + (i > 0 && underline(lines[i - 1]) ? "o" : "");
      if (!levels.includes(char)) levels.push(char);
      const title = pepInline(line.trim());
      if (levels.indexOf(char) === 0) {
        top = title;
        dropSection = PEP_DROP_SECTIONS.test(title);
      }
      const label = levels.indexOf(char) === 0 ? top : `${top} · ${title}`;
      current = { label, paragraphs: [] };
      sections.push(current);
      leadIn = dropped = codeTarget = null;
      i++;
      continue;
    }
    if (underline(line)) continue; // overline of a heading, or a transition
    if (/^\.\.(\s|$)/.test(line.trim())) {
      closeParagraph();
      const admonition = ADMONITIONS.exec(line.trim());
      if (admonition) {
        if (admonition[2]) paragraph.push(admonition[2]), (paragraphIndent = indent + 3);
        continue;
      }
      skipDeeperThan = indent; // code-block, table, image, comment, link target, footnote
      if (!current || dropSection) continue;
      // A plain-text block written as sentences (PEP 20's aphorisms) is prose, one line each.
      let prose = [];
      if (/^\.\. code(-block)?:: text\s*$/.test(line.trim())) {
        const body = [];
        for (let j = i + 1; j < lines.length && (!lines[j].trim() || indentOf(lines[j]) > indent); j++) if (lines[j].trim()) body.push(lines[j].trim());
        if (body.length && body.every((l) => /[a-z]/.test(l) && /[.!?]$/.test(l))) prose = body.map((l) => pepInline(l, { code: true }));
      }
      if (prose.length) prose.forEach(keep);
      else if (CODE_DIRECTIVE.test(line.trim())) capture = { lines: [], directive: true };
      else if (/^\.\. [\w:-]+::/.test(line.trim())) dropLeadIn(); // not comments, link targets or footnotes
      continue;
    }
    if (/^\s*(\+[-=+]+\+|=+(\s+=+)+)\s*$/.test(line)) {
      // A grid or simple table: skip to the next blank line after its last border.
      closeParagraph();
      dropLeadIn();
      while (i + 1 < lines.length && lines[i + 1].trim()) i++;
      continue;
    }
    // A new list item starts a new paragraph.
    if (paragraph.length && /^\s*([*+-]|#\.|\d+[.)])\s+\S/.test(line) && indent <= paragraphIndent) closeParagraph();
    // An indented block that is not part of a list is a quotation or an example: left out.
    if (!paragraph.length && indent > 0 && !inList && !ADMONITIONS.test(line)) {
      skipDeeperThan = indent - 1;
      dropLeadIn();
      continue;
    }
    if (!paragraph.length) paragraphIndent = indent;
    paragraph.push(line);
  }
  closeParagraph();
  finishCapture();
  return sections.filter((s) => s.paragraphs.length);
}

// ── Supreme Court opinions (Caselaw Access Project HTML) ──────────────────────
const OPINION_LABELS = {
  majority: "Opinion of the Court",
  concurrence: "Concurrence",
  dissent: "Dissent",
  "concurring-in-part-and-dissenting-in-part": "Concurring in Part, Dissenting in Part",
};
// How an opinion opens: "Mr. Justice Black, concurring." / "Per Curiam." / "Opinion of the court."
const OPINION_START = /^(?:M[a-z]{1,2}\.?\s+)?(?:Chief\s+)?Justice\b|^P[a-z]{2} Curiam|^Opinion of\s+the court/i;
// The attribution before the opinion's first sentence (OCR has "Me."/"Mb." for "Mr.").
const ATTRIBUTION =
  /^(?:(?:M[a-z]{1,2}\.?\s+)?(?:Chief\s+)?Justice\b[\s\S]{0,320}?\b(?:delivered the opinion of the court[^.:]*|dissenting(?: in (?:Nos?\.|[^.:])*)?|concurring(?: in (?:Nos?\.|[^.:])*)?)|P[a-z]{2} Curiam|Opinion of\s+the court)[.:]\s*/i;

const htmlText = (html) =>
  decodeEntities(
    html
      .replace(/<a [^>]*class="(?:page-label|footnotemark)"[^>]*>[\s\S]*?<\/a>/g, "")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[•■„°¡~^«»®©|_{}]+/g, " ") // scanning specks
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();

// Characters that do not occur in the opinions' text: a paragraph full of them is a garbled scan.
const SCAN_NOISE = /[^\p{L}\p{N}\s.,;:'"“”‘’()[\]\-–—§$%&?!/]/gu;
const isGarbled = (text) => {
  const tokens = text.split(" ");
  const short = tokens.filter((t) => t.replace(/[^\p{L}]/gu, "").length <= 2 && !/^\d/.test(t)).length / tokens.length;
  const noise = (text.match(SCAN_NOISE) ?? []).length / text.length;
  return noise > 0.06 || (short > 0.45 && noise > 0.02);
};

/**
 * Early reports open every line of a quotation with a quotation mark, and the scan keeps them
 * mid-sentence ("declares, that “ he shall commission “ all the officers"). Inside a quotation,
 * such opening marks are dropped, a straight closing mark becomes ” to match, and a straight mark
 * outside any quotation is dropped.
 */
export function joinLineQuotes(text) {
  let open = false;
  return text.replace(/[“”"]/g, (mark, at) => {
    const before = text[at - 1] ?? " ";
    const after = text[at + 1] ?? " ";
    const opens = mark === "“" || (mark === '"' && /[\s(\-—]/.test(before) && /\S/.test(after));
    if (opens) {
      if (open) return "";
      open = true;
      return "“";
    }
    // A straight mark that neither opens nor closes a quotation is a speck ("insertion" of").
    if (!open) return mark === '"' ? "" : mark;
    open = false;
    return "”";
  });
}

/** "TANEY" / "BlackmUn" / "McLEAN" → "Taney" / "Blackmun" / "McLean". */
const justiceName = (word) => {
  const name = word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  return name.replace(/^(Mc|O’|O')(\w)/, (_, prefix, c) => prefix + c.toUpperCase());
};

/**
 * One case's opinions: [{ label, paragraphs }], footnotes and page numbers removed. Opinions are
 * labelled by kind and author ("Dissent (Harlan)"); a lone Roman numeral paragraph opens a part
 * ("… · Part II"). `keep` limits the kinds included; `authors` fixes names by opinion index;
 * `lineQuotes` repairs the quotation marks of early reports (see joinLineQuotes). Paragraphs of
 * scan noise are left out.
 */
export function parseOpinions(html, { keep, authors = {}, lineQuotes = false } = {}) {
  const opinions = [];
  for (const [, type, body] of html.matchAll(/<article class="opinion" data-type="([^"]*)">([\s\S]*?)<\/article>/g)) {
    const paragraphs = [...body.replace(/<aside[\s\S]*?<\/aside>/g, "").matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map((m) => htmlText(m[1])).filter(Boolean);
    // An opinion the source split in two continues without a new attribution.
    if (opinions.length && !OPINION_START.test(paragraphs.join(" "))) opinions.at(-1).paragraphs.push(...paragraphs);
    else opinions.push({ type, paragraphs });
  }
  const sections = [];
  opinions.forEach((opinion, index) => {
    if (keep && !keep.includes(opinion.type)) return;
    const joined = opinion.paragraphs.join("\n");
    const name = authors[index] ?? /(?:Chief\s+)?Justice\s+["“]?([A-Za-z’']{3,})/.exec(joined.slice(0, 200))?.[1];
    const perCuriam = /^P[a-z]{2} Curiam/i.test(joined);
    const kind = OPINION_LABELS[opinion.type] ?? titleCase(opinion.type.replace(/-/g, " "));
    const base = perCuriam ? "Per Curiam Opinion" : name ? `${kind} (${justiceName(name)})` : kind;
    let section = { label: base, paragraphs: [] };
    sections.push(section);
    const attribution = ATTRIBUTION.exec(joined)?.[0] ?? /^(?:M[a-z]{1,2}\.?\s+)?(?:Chief\s+)?Justice\s+\S+\.\s*/.exec(joined)?.[0] ?? "";
    for (const paragraph of joined.slice(attribution.length).split("\n")) {
      const part = /^([IVX]+)\.?$/.exec(paragraph.trim());
      if (part) {
        section = { label: `${base} · Part ${part[1]}`, paragraphs: [] };
        sections.push(section);
      } else if (paragraph.trim() && !isJunkParagraph(paragraph.trim()) && !isGarbled(paragraph.trim())) {
        section.paragraphs.push(lineQuotes ? joinLineQuotes(paragraph.trim()).replace(/\s+/g, " ") : paragraph.trim());
      }
    }
  });
  return sections.filter((s) => s.paragraphs.length);
}

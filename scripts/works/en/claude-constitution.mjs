// Claude's Constitution, Anthropic (January 2026), released under CC0 1.0 ("it can be freely used by
// anyone for any purpose without asking for permission", on the page itself).
//
// Source: the copy-edited text of https://www.anthropic.com/constitution, read from a Wayback Machine
// raw capture (1 Nov 2026) that never changes; in December 2026 the live page still has the same text.
// The official GitHub markdown, the PDF and the ePub keep the 20–21 January wording, from before the
// copy-edit of late January. When the Wayback Machine cannot be reached, the live page is read
// instead, but only while its text is still the pinned one (SOURCE_SHA256).
//
// The page is a Next.js app whose text is also embedded as Sanity Portable Text in its flight payload
// (the `self.__next_f.push` scripts). That is parsed here instead of the HTML, whose class names are
// hashed and changed once in 2026: the data names each block's style (h3, h4, normal), its list level
// and its bold spans, and keeps the page's other parts in fields of their own.
//
// Scope: the seven parts, from Overview to A final word. Left out, as fields of their own: the
// preface (with its summary drop-down), the acknowledgements, the audiobook and the downloads; and
// the three notes saying a section is "collapsed by default" (the `summary` of each expandable
// section, whole paragraphs that only describe the web page). Links keep their words.
//
// Labels: "<part> · <nearest heading>" ("Being broadly ethical · Hard constraints"), the part alone
// above its first heading. The nearest heading may be an h3, an h4, an expandable section's title or
// one of the two bold paragraphs that head subsections of "Preserving important societal structures".
// A list whose items are grouped under bold labels (four groups of instructable behaviors, four of
// safe behaviors) takes "<heading> · <group>" for each group, so the label never sits on a card; the
// lead-in ending in ':' before the groups ("Broadly safe behaviors include:") opens the first one.
// Two group labels end in the qualifier "(absent increased or decreased trust granted by operators)",
// left out of the citation to keep it short.
//
// Lists: each item is a paragraph, its bold lead-in ("Truthful:") kept in the text. The one ordered
// list, the four core values ("This numbered list above…"), keeps its numbers: "1. Broadly safe: …".
// Inside a passage a list sits on lines of its own: a line break goes before each item and before the
// paragraph after the list, where the page starts a new line too. These breaks are groupProse's only:
// where the boundary review joins two passages it uses the work's joiner, a space, so items that a
// merge brings together run on in one line.
//
// Two slips of the web page are fixed. 'trivially "safe” from' opens with a straight quotation mark
// (also in the GitHub markdown), which unbalances its passage; it becomes “safe”. And '…relationships
// to other entities.We have also designed…' lost the paragraph break that the GitHub markdown and the
// PDF have there, with its space; the paragraph is split in two again.

import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { createPacedFetcher, isCached, WEB_CACHE_DIR } from "../ko/_http.mjs";

/** The pinned capture ("id_": the page as served, without the Wayback Machine's toolbar or rewritten links). */
export const SOURCE_URL = "https://web.archive.org/web/20261101151216id_/https://www.anthropic.com/constitution";
export const LIVE_URL = "https://www.anthropic.com/constitution";
/** sha256 of the capture's seven parts (see sourceText): the live page is read only while it matches. */
export const SOURCE_SHA256 = "6dc46cc321e992559a0e68ee5e64b670860b46889f134165c06ff09370da0146";

/** The seven parts (h2 on the page), in order. */
export const PARTS = [
  "Overview",
  "Being helpful",
  "Following Anthropic’s guidelines",
  "Being broadly ethical",
  "Being broadly safe",
  "Claude’s nature",
  "Concluding thoughts",
];

/** The page's structure, checked so that a change to it fails the build instead of the text. */
const EXPECTED = { expandable: 3, pseudoHeadings: 2, groups: 8, numbered: 4, typo: 1, lostBreak: 1 };
const FIRST_WORDS = "Claude is trained by Anthropic, and our mission is to ensure that the world safely makes the transition through transformative AI.";
const LAST_WORDS = "We hope Claude finds in it an articulation of a self worth being.";
/** Where the web page joined two paragraphs without a space (see the slips above). */
const LOST_BREAK = /(?<=relationships to other entities\.)(?=We have also designed)/;
/**
 * U+2063 INVISIBLE SEPARATOR, put before a paragraph that starts a new line (see Lists above). Grouping
 * joins it to the passage with a space, which becomes the line break; at a passage's start it goes.
 */
const LINE = "\u2063";

/**
 * The Wayback Machine often answers with HTTP 429, so requests are paced and retried (honouring
 * Retry-After) like the Wikimedia ones, with the Korean modules' fetcher (nothing in it is Korean) and
 * a pacing stamp of its own. A page whose text is not the pinned one is never cached.
 */
const pagedFetch = createPacedFetcher({ stampFile: resolve(WEB_CACHE_DIR, "en/.archive-last-request") });
const validate = (html) => void parseConstitution(html);

/**
 * The rows of a Next.js flight payload: the strings pushed by `self.__next_f.push([1, "…"])`, joined,
 * are rows "<id>:<JSON>\n" or "<id>:T<hex length>,<text>", the length counted in UTF-8 bytes. Returns a
 * Map from row id to its JSON source or, for a T row, its text.
 */
export function flightRows(html) {
  const pushes = [...html.matchAll(/<script>self\.__next_f\.push\((\[[\s\S]*?\])\)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const payload = Buffer.from(pushes.filter(([kind]) => kind === 1).map(([, chunk]) => chunk).join(""), "utf8");
  const rows = new Map();
  for (let at = 0; at < payload.length; ) {
    const colon = payload.indexOf(":", at);
    if (colon < 0) break;
    const id = payload.toString("utf8", at, colon);
    if (payload[colon + 1] === 0x54 && /^[0-9a-f]+,/.test(payload.toString("utf8", colon + 2, colon + 12))) {
      const comma = payload.indexOf(",", colon);
      const end = comma + 1 + parseInt(payload.toString("utf8", colon + 2, comma), 16);
      rows.set(id, { text: payload.toString("utf8", comma + 1, end) });
      at = end;
    } else {
      const end = payload.indexOf("\n", colon);
      rows.set(id, { json: payload.toString("utf8", colon + 1, end < 0 ? payload.length : end) });
      at = end < 0 ? payload.length : end + 1;
    }
  }
  return rows;
}

/**
 * The page's data (`_type` "featureClaudeConstitution": hero, chapters, acknowledgements …) and a
 * function resolving a flight string: "$62" names a T row (long texts are sent as rows of their own),
 * and "$$…" is a string that starts with "$".
 */
export function constitutionData(html) {
  const rows = flightRows(html);
  const row = [...rows.values()].find((r) => r.json?.includes('"_type":"featureClaudeConstitution"'));
  if (!row) throw new Error("claude-constitution: no constitution data in the page's flight payload");
  const find = (value) => {
    if (!value || typeof value !== "object") return undefined;
    if (value._type === "featureClaudeConstitution") return value;
    for (const child of Object.values(value)) {
      const found = find(child);
      if (found) return found;
    }
    return undefined;
  };
  const deref = (value) => {
    if (typeof value !== "string" || !value.startsWith("$")) return value;
    if (value.startsWith("$$")) return value.slice(1);
    const text = /^\$[0-9a-f]+$/.test(value) ? rows.get(value.slice(1))?.text : undefined;
    if (text === undefined) throw new Error(`claude-constitution: unresolved flight reference ${value}`);
    return text;
  };
  return { data: find(JSON.parse(row.json)), deref };
}

/**
 * The seven parts as one string, block by block: its style (h3, normal, bullet2 …) and its spans, bold
 * ones marked. Everything the parse reads is in it, so equal hashes give equal books.
 */
export function sourceText({ data, deref }) {
  const block = (b) =>
    b._type === "expandableSection"
      ? [`section ${b.title}`, `summary ${deref(b.summary)}`, ...b.body.flatMap(block)]
      : [`${b._type} ${b.listItem ? `${b.listItem}${b.level}` : b.style} ${b.children.map((s) => `${s.marks?.includes("strong") ? "**" : ""}${deref(s.text)}`).join("|")}`];
  return data.chapters.flatMap((chapter) => [`part ${chapter.title}`, ...chapter.body.flatMap(block)]).join("\n");
}

/**
 * The seven parts as sections [{ label, paragraphs }] in reading order (see the labels above); a
 * label may come back after a list's groups ("Instructable behaviors" closes the subsection).
 */
export function parseConstitution(html) {
  const source = constitutionData(html);
  const { data, deref } = source;
  const hash = createHash("sha256").update(sourceText(source)).digest("hex");
  if (hash !== SOURCE_SHA256) throw new Error(`claude-constitution: the text is not the pinned one (sha256 ${hash})`);
  const titles = data.chapters.map((chapter) => chapter.title);
  if (JSON.stringify(titles) !== JSON.stringify(PARTS)) throw new Error(`claude-constitution: unexpected parts ${titles.join(" | ")}`);
  const plain = (block) => block.children.map((span) => deref(span.text)).join("").replace(/\s+/g, " ").trim();
  const bold = (block) => block.children.every((span) => !deref(span.text).trim() || span.marks?.includes("strong"));
  const found = { expandable: 0, pseudoHeadings: 0, groups: 0, numbered: 0, typo: 0, lostBreak: 0 };
  const sections = [];
  /** Whether the paragraph last added was a list item. */
  let inList = false;
  /** The number of the paragraph last added, in a numbered list (0 outside one). */
  let number = 0;

  for (const chapter of data.chapters) {
    let heading = null;
    let group = null;
    const add = (paragraph) => {
      const label = group ? `${heading} · ${group}` : heading ? `${chapter.title} · ${heading}` : chapter.title;
      if (sections.at(-1)?.label !== label) sections.push({ label, paragraphs: [] });
      sections.at(-1).paragraphs.push(paragraph);
    };
    const walk = (blocks) => {
      const content = blocks.filter((block) => block._type !== "block" || plain(block)); // without the empty spacer paragraphs
      content.forEach((block, i) => {
        if (block._type === "expandableSection") {
          // Its title heads it; its `summary` (the "collapsed by default" note) is left out.
          found.expandable++;
          heading = block.title;
          group = null;
          return walk(block.body);
        }
        if (block._type !== "block") throw new Error(`claude-constitution: unexpected block ${block._type}`);
        const text = plain(block);
        if (block.style === "h3" || block.style === "h4") {
          heading = text;
          group = null;
        } else if (block.style !== "normal") {
          throw new Error(`claude-constitution: unexpected style ${block.style}`);
        } else if (!block.listItem && bold(block)) {
          // A bold paragraph heading a subsection ("Avoiding problematic concentrations of power").
          found.pseudoHeadings++;
          heading = text;
          group = null;
        } else if (block.listItem && block.level === 1 && bold(block) && content[i + 1]?.level === 2) {
          // A bold label over the nested list that follows ("Acting within sanctioned limits").
          found.groups++;
          // The groups' lead-in ("Broadly safe behaviors include:") opens the first, which it leads into.
          const previous = sections.at(-1);
          const leadIn = !group && !inList && previous.paragraphs.at(-1).endsWith(":") ? previous.paragraphs.pop() : null;
          if (previous.paragraphs.length === 0) sections.pop();
          group = text.replace(/ \([^()]*\)$/, "");
          if (leadIn) add(leadIn);
        } else {
          if (!block.listItem || block.level === 1) group = null;
          number = block.listItem === "number" ? number + 1 : 0;
          if (number) found.numbered++;
          const fixed = text.replace(/ "safe” /g, " “safe” ");
          if (fixed !== text) found.typo++;
          const [first, ...rest] = fixed.split(LOST_BREAK);
          found.lostBreak += rest.length;
          add(`${block.listItem || inList ? LINE : ""}${number ? `${number}. ` : ""}${first}`);
          for (const paragraph of rest) add(paragraph);
          inList = Boolean(block.listItem);
        }
      });
    };
    walk(chapter.body);
  }

  for (const [key, count] of Object.entries(EXPECTED)) {
    if (found[key] !== count) throw new Error(`claude-constitution: ${found[key]} ${key}, expected ${count}`);
  }
  const all = sections.flatMap((section) => section.paragraphs);
  if (all.some((paragraph) => /^\p{Ll}/u.test(paragraph.replace(LINE, "")))) throw new Error("claude-constitution: a paragraph continues a sentence");
  if (all[0] !== FIRST_WORDS || !all.at(-1).endsWith(LAST_WORDS)) throw new Error("claude-constitution: the text does not run from Overview to A final word");
  return sections;
}

/** Where the page is read from, in order of preference, with its cache name. */
const PAGES = [
  [SOURCE_URL, "en/claude-constitution-20261101.html"],
  [LIVE_URL, "en/claude-constitution-live.html"],
];

/**
 * The capture, or the live page when the Wayback Machine fails. Both are cached only with the pinned
 * text, so whichever is cached is read first, without a request.
 */
async function loadPage(helpers) {
  const [url, name] = PAGES.find(([, cached]) => isCached(cached, helpers)) ?? PAGES[0];
  try {
    return await pagedFetch(helpers, url, name, { validate });
  } catch (error) {
    if (url !== SOURCE_URL) throw error;
    console.warn(`claude-constitution: ${error.message}; reading ${LIVE_URL} instead`);
    return pagedFetch(helpers, ...PAGES[1], { validate });
  }
}

export default {
  id: "claude-constitution",
  title: "Claude's Constitution",
  language: "en",
  author: "Anthropic",
  category: "history-documents",
  yearLabel: "2026",
  description: "All seven parts, from Anthropic's mission to 'A final word' — helpfulness, honesty, hard constraints, safety and Claude's nature.",
  books: [
    {
      title: "Claude's Constitution",
      load: loadPage,
      units: (raw, { groupProse }) =>
        parseConstitution(raw).flatMap((section) =>
          groupProse(section.paragraphs).map((text) => ({ section: section.label, text: text.replaceAll(` ${LINE}`, "\n").replaceAll(LINE, "") })),
        ),
    },
  ],
};

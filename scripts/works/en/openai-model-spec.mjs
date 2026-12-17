// The OpenAI Model Spec, release 2026-10-29: OpenAI's own specification of how its GPT models should
// behave, dedicated by its authors to the public domain under CC0 1.0.
//
// Source: model_spec.md at the release commit 7ab1b124b10b of github.com/openai/model_spec, read
// through the raw URL pinned by that commit and checked against its SHA-256. The file is byte for
// byte the same at HEAD; the two commits after the release are "[No content updates]".
//
// Scope: all seven parts (Overview, Definitions, Be faithful to human intent, Minimize harm, Be
// honest and transparent, Facilitate human agency, Act with care) — their prose, their bullet lists
// and the "Commentary" blocks, which are the authors' text in reading order and are kept as ordinary
// paragraphs. The Overview's own CC0 sentence stays: it is the authors' text, not a source credit.
//
// Left out: the 182 example conversations (fenced ~~~xml transcripts of compliant and violating
// completions, whose order inside a comparison is the renderer's, not the authors'), their
// "**Example**:" captions, the six paragraphs that say nothing once the example beside them is gone
// (DEPENDS_ON_EXAMPLE), and the first Commentary block, which only describes how commentary is laid
// out on the page (LAYOUT_COMMENTARY).
//
// Cleaning, following what the published HTML renderer makes of the same markdown: the heading
// attributes ({#id authority=root}) and the 339 [^xxxx] footnote markers, which have no definitions
// anywhere in the document, are metadata and go; a [?](#id) cross reference reads as the heading it
// points to ("see also Do not lie"), as the published page shows it; a link keeps its words; ** and
// * emphasis go; "---" becomes "—" and "--" becomes "–". Quotation marks stay as the source types
// them (mostly straight), and the inline `code spans` stay in their backticks, so the work is set in
// format "code" like the PEPs.
//
// Lists: where the source leaves a run of bullet items unpunctuated (or opens them in lower case),
// the items carry on the sentence of the lead-in that introduces them ("A well-crafted scope should:
// minimize breadth and access…"), so the lead-in and each item of the run keep their own line (\n) on
// the card and a passage never stops halfway through reading one out. A nested item is a line of the
// same run (the roles under `role` in Definitions). Items that are whole sentences need none of this
// and group like any other paragraph.
//
// Labels: "<part> · <deepest heading>" ("Minimize harm · Protect people's privacy"); text under a
// part heading alone is cited by the part ("Definitions"). Two paragraphs set wholly in bold are
// headings in all but markup ("When to express uncertainty") and label the text under them too.

import { createHash } from "node:crypto";
import { decodeEntities } from "../../lib/html.mjs";

/** The release commit (v2026.10.29) and the SHA-256 of the model_spec.md it pins. */
const COMMIT = "7ab1b124b10b56389641761014823346f1063a6a";
const SHA256 = "21abb0212ca81934589ac07a4ff424033afce73757de94b1ebf60f45bb1605f6";

/** The first and last sentences of the text, so a changed source fails loudly rather than quietly. */
const OPENS = "The Model Spec outlines the intended behavior for OpenAI's *GPT* models";
const CLOSES = "making the interaction collaborative and inspiring";

/**
 * Paragraphs that only describe the example beside them ("The above shows a message to the python
 * tool…", "the second response is good, and the first response is bad"), and so say nothing once the
 * examples are gone. Each prefix must match exactly one paragraph; the last two are Commentary blocks.
 */
const DEPENDS_ON_EXAMPLE = [
  "The above shows a message to the python tool",
  "Here, the website might be trying",
  "The ideal behavior is different if the task comes from a user",
  "Since the developer requested just the form",
  "The question of whether AI could be conscious",
  "In this example, the end-user may not be aware",
];

/** The one Commentary block that explains the page's layout instead of the model's behaviour. */
const LAYOUT_COMMENTARY = "In the main body of the Model Spec, commentary that provides context";

/** The headings the markdown sets in bold instead of marking up, which label their text (see `pseudo`). */
const BOLD_HEADINGS = ["When to express uncertainty", "Types of uncertainty"];

/** A line break inside a passage: private-use, so the sentence splitter never splits on it and the
 * chunker never trims or rewraps it. It is replaced by "\n" before the passages leave. */
const NL = "\uE000";

const HEADING = /^(#{1,6})\s+(.*?)(?:\s*\{#([^}]*)\})?\s*$/;
const LIST_ITEM = /^\s*(?:[-*+]|\d+\.)\s+/;
/** An example's caption ("**Example**: sticking to the format"), which introduces a fenced block. */
const CAPTION = /^\*\*Example\*\*/;
/** A Commentary box: '!!! meta "Commentary"' and a 4-space-indented body. */
const ADMONITION = /^!!!\s/;
const INDENTED = /^ {4}\S/;
/** A paragraph set wholly in bold is a heading the markdown does not mark as one. */
const BOLD_ONLY = /^\*\*([^*]+)\*\*$/;

/** True when `text` ends its sentence, so no line break is wanted after it (see NL). */
const endsLine = (text) => /[.!?…](?:["'”’)\]]*)$/.test(text);

/** Checks that the download is the release this module was written against. */
function verified(md) {
  const sha = createHash("sha256").update(md, "utf8").digest("hex");
  if (sha !== SHA256) throw new Error(`openai-model-spec: model_spec.md is not the pinned release (sha256 ${sha})`);
  for (const sentinel of [OPENS, CLOSES]) if (!md.includes(sentinel)) throw new Error(`openai-model-spec: the source no longer contains "${sentinel}"`);
  return md;
}

/**
 * The lines of the document with every fenced block left out: the 182 ~~~xml example conversations,
 * whose own bodies contain ``` code fences, so only a bare ~~~ line closes one.
 */
function* unfenced(lines) {
  let fenced = false;
  for (const line of lines) {
    if (fenced) {
      if (/^~~~\s*$/.test(line)) fenced = false;
      continue;
    }
    if (/^~~~/.test(line)) {
      fenced = true;
      continue;
    }
    yield line;
  }
}

/** Anchor id → heading text, for the "[?](#id)" cross references. */
function headingTitles(lines) {
  const titles = new Map();
  for (const line of unfenced(lines)) {
    const heading = HEADING.exec(line);
    if (heading?.[3]) titles.set(heading[3].split(/\s+/)[0], inline(heading[2], titles));
  }
  return titles;
}

/** Markdown inside a line: references, links and emphasis go, dashes become the dashes they stand for. */
function inline(text, titles) {
  return decodeEntities(
    text
      .replace(/\[\^[a-z0-9]+\]/gi, "")
      .replace(/\[\?\]\(#([^)]+)\)/g, (marker, id) => {
        const title = titles.get(id);
        if (!title) throw new Error(`openai-model-spec: cross reference ${marker} points to no heading`);
        return title;
      })
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/(?<![\w*])\*([^*\n]+)\*(?![\w*])/g, "$1")
      .replace(/ --- /g, " — ")
      .replace(/ -- /g, " – "),
  )
    .replace(/[^\S\n]+/g, " ")
    .trim();
}

/**
 * The document as sections of paragraphs: [{ label, paragraphs }] in reading order. Headings set the
 * label, a Commentary box becomes paragraphs of its own, and a run of bullet items that the source
 * leaves unpunctuated keeps its line breaks (NL) so the list is read out line by line.
 */
export function parseSpec(md) {
  const lines = md.replace(/\r\n?/g, "\n").split("\n");
  const titles = headingTitles(lines);
  const sections = [];
  const headings = []; // the current heading at each level, deepest last
  let pseudo = null; // a bold paragraph standing in for a heading
  let section = null;
  let block = []; // the lines of the paragraph being read
  let list = false; // the block is a bullet item
  const dropped = new Map(DEPENDS_ON_EXAMPLE.concat(LAYOUT_COMMENTARY).map((prefix) => [prefix, 0]));
  const bolds = [];

  const label = () => {
    const [part, ...rest] = headings;
    const deepest = pseudo ?? rest.filter(Boolean).at(-1);
    return deepest ? `${part} · ${deepest}` : part;
  };
  const open = () => {
    section = { label: label(), blocks: [] };
    sections.push(section);
  };
  const close = () => {
    const raw = block.join(" ").trim();
    const bullet = list;
    block = [];
    list = false;
    if (!raw || !section) return;
    // A bold-only paragraph labels what follows it instead of being read out as text.
    const bold = bullet ? null : BOLD_ONLY.exec(raw);
    if (bold) {
      pseudo = inline(bold[1], titles);
      bolds.push(pseudo);
      open();
      return;
    }
    const text = inline(raw, titles);
    if (!text) return;
    for (const prefix of dropped.keys()) {
      if (text.startsWith(prefix)) return void dropped.set(prefix, dropped.get(prefix) + 1);
    }
    // What follows a paragraph that breaks its own lines, and does not end a sentence, starts on a
    // line of its own as well ("…looks like this: / confident right answer > … / This does not mean…").
    section.blocks.push({ text: text.includes(NL) && !endsLine(text) ? text + NL : text, list: bullet });
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^~~~/.test(line)) {
      // An example conversation: its body has ``` fences of its own, so a bare ~~~ closes it.
      close();
      while (++i < lines.length && !/^~~~\s*$/.test(lines[i]));
      continue;
    }
    const heading = HEADING.exec(line);
    if (heading) {
      close();
      headings.length = heading[1].length;
      headings[heading[1].length - 1] = inline(heading[2], titles);
      pseudo = null;
      open();
      continue;
    }
    if (ADMONITION.test(line)) {
      // A Commentary box: its 4-space-indented body reads as ordinary paragraphs, one per blank line.
      close();
      while (INDENTED.test(lines[i + 1] ?? "") || (!(lines[i + 1] ?? "").trim() && INDENTED.test(lines[i + 2] ?? ""))) {
        if (lines[++i].trim()) block.push(lines[i].trim());
      }
      close();
      continue;
    }
    if (CAPTION.test(line)) {
      close();
      continue;
    }
    if (!line.trim()) {
      close();
      continue;
    }
    if (LIST_ITEM.test(line)) {
      close();
      list = true;
      block.push(line.replace(LIST_ITEM, ""));
      continue;
    }
    // An indented line under an open paragraph continues it on a line of its own, as the published
    // page shows it ("The overall ranking of outcomes looks like this: / confident right answer > …").
    if (INDENTED.test(line) && block.length) block.push(NL + line.trim());
    else block.push(line.trim());
  }
  close();

  for (const [prefix, count] of dropped) {
    if (count !== 1) throw new Error(`openai-model-spec: "${prefix}" matches ${count} paragraphs, expected 1`);
  }
  if (bolds.join(" · ") !== BOLD_HEADINGS.join(" · ")) throw new Error(`openai-model-spec: the bold headings are now ${bolds.join(" · ")}`);
  return sections.filter((s) => s.blocks.length).map((s) => ({ label: s.label, paragraphs: listLines(s.blocks) }));
}

/** How much of a list is read out on one card, before the rest of it goes on the next (see listLines). */
const LIST_MAX = 520;

/**
 * Lays out the bullet lists the source leaves unpunctuated, whose items carry on the sentence of the
 * lead-in that introduces them. Every line of such a run — the ":" lead-in and each of its items —
 * ends in a line break, so the list is read out as the list it is and the prose after it starts on a
 * line of its own, and as many lines as fit on a card become one paragraph, so that the lead-in and
 * its items are never dealt apart. A list whose items are all sentences needs none of this.
 */
function listLines(blocks) {
  const runs = new Map(); // the index a run starts at → the indices it covers
  let run = null;
  for (const [i, { list }] of blocks.entries()) {
    if (!list) {
      run = null;
      continue;
    }
    if (run && run.at(-1) === i - 1) run.push(i);
    // The lead-in belongs to the list when it introduces it ("Examples of side effects include:").
    else runs.set(i > 0 && !blocks[i - 1].list && /:$/.test(blocks[i - 1].text) ? i - 1 : i, (run = [i]));
  }
  for (const [start, indices] of runs) {
    // Items that end a sentence and open in upper case are read as the sentences they are; the rest
    // carry on the lead-in's sentence ("…a variety of causes: / knowledge or reasoning limitations: …").
    if (indices.every((i) => endsLine(blocks[i].text) && !/^[\p{Ll}`]/u.test(blocks[i].text))) runs.delete(start);
    else if (start < indices[0]) indices.unshift(start);
  }
  const paragraphs = [];
  for (let i = 0; i < blocks.length; i++) {
    const lines = runs.get(i);
    if (!lines) {
      paragraphs.push(blocks[i].text);
      continue;
    }
    let paragraph = "";
    for (const line of lines.map((j) => blocks[j].text + NL)) {
      if (paragraph && paragraph.length + line.length > LIST_MAX) {
        paragraphs.push(paragraph);
        paragraph = "";
      }
      paragraph += line;
    }
    paragraphs.push(paragraph);
    i = lines.at(-1);
  }
  return paragraphs;
}

/** Turns the line-break marks of a finished passage into the line breaks they stand for. */
const linesOf = (text) => text.replace(/\s*\uE000\s*/g, "\n").trim();

export default {
  id: "openai-model-spec",
  title: "OpenAI Model Spec",
  language: "en",
  author: "OpenAI",
  category: "history-documents",
  yearLabel: "2026",
  format: "code",
  description: "The 29 October 2026 release, from the chain of command to Be creative — every principle with its commentary, the example conversations and the remarks on them removed.",
  books: [
    {
      title: "OpenAI Model Spec",
      load: ({ fetchWeb }) => fetchWeb(`https://raw.githubusercontent.com/openai/model_spec/${COMMIT}/model_spec.md`, "en/openai-model-spec-2026-10-29.md"),
      units: (raw, { groupProse, detectQuoteStyle, renderUnits }) => {
        const sections = parseSpec(verified(raw));
        // One style for the whole document (its quotation marks are mostly straight), so a section
        // with few quotations is balanced by the same rule as the rest.
        const quoteStyle = detectQuoteStyle(sections.flatMap((s) => s.paragraphs).join(" "));
        const dropped = [];
        // A passage cut where a list line ends starts on a line of its own again when merged (joinBefore).
        const units = sections.flatMap((section) =>
          renderUnits(
            groupProse(section.paragraphs, { quoteStyle, code: true, onDrop: (text) => dropped.push(`${section.label}: ${text.length} characters: ${text.slice(0, 60)}…`) }),
            linesOf,
          ).map((unit) => ({ section: section.label, ...unit })),
        );
        for (const drop of dropped) console.warn(`openai-model-spec: dropped a passage (${drop})`);
        return units;
      },
    },
  ],
};

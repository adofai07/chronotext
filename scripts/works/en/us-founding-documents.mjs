// The Federalist Papers & U.S. Founding Documents: the Declaration of Independence (1776), the
// Articles of Confederation (adopted 1777), the Constitution (1787), the eighty-five Federalist Papers
// (1787–1788) and the twenty-seven amendments (1791–1992), as five books in the order they were
// written. The documents alone make fewer than 250 cards, so they share a work with the essays written
// to defend the Constitution; Amendments I–X, proposed in 1789 and ratified in 1791, come after the
// essays (No. 84 argues that a bill of rights is not needed).
//
// The essays make about 95% of the cards (the documents 222 of some 4,460), and a round deals cards
// from the whole work, so most rounds hold essays only. The title and the author line name the essays
// first for that reason; the author line then names the bodies that wrote the documents: the
// Continental Congress (the Declaration, the Articles), the Constitutional Convention (the
// Constitution) and the Congress of the United States, which proposed all twenty-seven amendments.
//
// Sources:
//   - the Federalist Papers: Project Gutenberg #1404, read by _federalist.mjs (see there);
//   - the documents: the National Archives' transcriptions on archives.gov (works of the U.S.
//     government, in the public domain), which keep the spelling and punctuation of the originals
//     ("hath shewn", "Brittish", "chuse", "Pensylvania", "Newhampshire"): the Declaration from the
//     stone engraving of the parchment (founding-docs/declaration-transcript); the Articles from the
//     engrossed and corrected copy adopted on 15 November 1777 (milestone-documents/articles-of-
//     confederation, its Transcript); the Constitution as Jacob Shallus engrossed it on parchment
//     (founding-docs/constitution-transcript); Amendments I–X in their original form, with the
//     capitalisation and punctuation of the enrolled Joint Resolution of 1789 (founding-docs/bill-of-
//     rights-transcript, "The U.S. Bill of Rights"); Amendments XI–XXVII (founding-docs/amendments-11-27).
//     Gutenberg's own texts of the documents (#1, #2, #5) regularise the spelling (#5: "The Senate
//     shall choose their other Officers", where the parchment has "chuse"; #1 has "several misspellings
//     removed"), and none has the Articles, so the Archives' transcriptions are used instead.
//     archives.gov asks crawlers to wait 10 seconds between requests (robots.txt), so the pages are read
//     through a paced fetcher, once, and cached. The text taken from each page is pinned by its SHA-256 (SHA256), so a changed
//     transcription fails loudly rather than quietly.
//
// Scope: each document's text from its first word to its last: the Declaration from "When in the
// Course of human events" to "our sacred Honor."; the Articles from "To all to whom these Presents
// shall come" to "the third year of the Independence of America."; the Constitution from "We the
// People" to its closing endorsement ("…In witness whereof We have hereunto subscribed our Names,");
// the amendments in order. Left out: the signers' names under each document (lists of names by State,
// and "G°. Washington—Presidt and deputy from Virginia"), the Declaration's title line ("The unanimous
// Declaration of the thirteen united States of America," set as its heading under "In Congress, July 4,
// 1776"), and what the National Archives adds: its notes on each page, the dates an amendment was
// passed and ratified ("Passed by Congress March 4, 1794. Ratified February 7, 1795."), its notes on the
// parts an amendment changed, the asterisked notes ("*Superseded by section 3 of the 20th amendment.")
// with their asterisks, and the square brackets it sets around superseded text (the words inside
// stay). The 1789 Joint Resolution proposing twelve amendments, which the Bill of Rights page also
// transcribes, is not part of the Constitution and is left out; its Article the second is Amendment
// XXVII.
//
// Cleaning: the dashes the transcriptions type as "--" (the Declaration, the amendments) or " - " (the
// Articles: "…in the sixth article - of sending and receiving ambassadors - entering into…") are set as
// dashes. Two slips of the Articles' transcription are mended (ERRATA): "con-firmed", a word the
// engrossing clerk broke at the end of a line, and the closing mark of the commissioners' oath in
// Article IX, typed as an opening one ("…or hope of reward: “provided, also, …"). The Constitution's
// closing endorsement keeps its two parts on lines of their own, as on the parchment ("Attest William
// Jackson Secretary" / "done in Convention by the Unanimous Consent of the States present…"), and so
// does Article II's "…be elected, as follows" / "Each State shall appoint…"; Article I, Section 8's
// "—And", set at the end of the clause before "To make all Laws…", goes with the clause it leads into.
// A passage cut where such a line starts keeps the line break as its joinBefore, so a later merge
// starts the line again.
//
// Grouping: groupProse would leave out a sentence longer than a card, but a document cannot lose a
// provision (Article V of the Constitution is one sentence of 837 characters), so the documents are
// grouped with _long-sentences.mjs, and each sentence longer than a card (see `treatDocument`) is cut
// at its clause ends where every piece after the first opens on a capital ("…by the Congress; Provided
// that no Amendment…"); else kept whole on one longer card when it fits in 900 characters (seven: the
// Declaration's "We, therefore, the Representatives…", the Articles' preamble, Articles IV, VI and IX,
// the Constitution's Article III, Section 2); else cut at its clause ends all the same, so that a card
// may open mid-sentence (eleven cards, in Articles VI and IX of the Articles and in Amendment XII: "but
// if they cannot agree, congress shall name three persons…"). Both are within the corpus's allowances
// for the work as a whole, which the essays share (see _federalist.mjs: one more card kept whole, six
// more opening in lower case).
//
// Labels: the Declaration's one section is its heading, "In Congress, July 4, 1776". The Articles:
// "Preamble", "Article I" … "Article XIII" (the article's number moves from the card into the label:
// "Article I. The Stile of this confederacy shall be…"), and "Ratification" for the closing paragraph
// in which the delegates ratify them. The Constitution: "Preamble", "Article I · Section 8" (Articles
// V, VI and VII have no sections), "Closing Endorsement". The Federalist Papers: "No. 10 · The Same
// Subject Continued". The amendments: "Amendment I" … "Amendment XXVII". An amendment's sections are
// not labelled: five amendments end on the same one-sentence section ("The Congress shall have power
// to enforce this article by appropriate legislation."), which cannot be told apart on its own and so
// shares a card with the section before it.

import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { decodeEntities } from "../../lib/html.mjs";
import { createPacedFetcher, WEB_CACHE_DIR } from "../ko/_http.mjs";
import { federalistPapers } from "./_federalist.mjs";
import { LONGEST, WHOLE, cutAtClauses, groupLong, opensOnCapital } from "./_long-sentences.mjs";

const ARCHIVES = "https://www.archives.gov";
/** [url, cache name] of each transcription. */
const PAGES = {
  declaration: [`${ARCHIVES}/founding-docs/declaration-transcript`, "en/archives/declaration-transcript.html"],
  articles: [`${ARCHIVES}/milestone-documents/articles-of-confederation`, "en/archives/articles-of-confederation.html"],
  constitution: [`${ARCHIVES}/founding-docs/constitution-transcript`, "en/archives/constitution-transcript.html"],
  billOfRights: [`${ARCHIVES}/founding-docs/bill-of-rights-transcript`, "en/archives/bill-of-rights-transcript.html"],
  amendments: [`${ARCHIVES}/founding-docs/amendments-11-27`, "en/archives/amendments-11-27.html"],
};

/** sha256 of the text taken from each page (see `pinned`): its sections' labels and paragraphs. */
const SHA256 = {
  declaration: "d9b69220e5e473a57c40304b310bc783c27a794f3fc304aa69715d1bc13f1798",
  articles: "fd091f631eddaf76a5cc876042f726ac9e11be1304cf33e7fab94d0667fa78c3",
  constitution: "351cc7ba5d81b7c5939ff0c94360fb848a1cc1ab359a8faaca95592489e846e5",
  billOfRights: "9e3665f47efb226381d4a34b6618678a5019ab786c205335c4bce09d27cacc32",
  amendments: "0f0536f6a400e093bd0895d28e6728d95cd435488d9de394beacba759cd63b60",
};

/**
 * Slips in the Articles' transcription: a word the engrossing clerk broke at the end of a line, which
 * it keeps broken; and the quotation of the commissioners' oath in Article IX, whose closing mark is
 * typed as an opening one ("…or hope of reward: “provided, also, that…").
 */
const ERRATA = [
  ["con-firmed", "confirmed"],
  ["hope of reward: “provided, also,", "hope of reward:” provided, also,"],
];

/** A line break inside a passage: private-use, so the chunker never splits or trims on it. */
const NL = "\uE000";

/** archives.gov's robots.txt asks for 10 seconds between requests. */
const pacedFetch = createPacedFetcher({ interval: 10_000, stampFile: resolve(WEB_CACHE_DIR, "en/.archives-last-request") });

/**
 * The words of a block of HTML: tags dropped, entities decoded, whitespace collapsed, and the dashes
 * the transcriptions type as "--" (the Declaration, the amendments) or " - " (the Articles: "…in the
 * sixth article - of sending and receiving ambassadors - entering into treaties…") set as dashes.
 */
const words = (html) =>
  decodeEntities(html.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, ""))
    .replace(/--/g, "—")
    .replace(/\s+/g, " ")
    .replace(/ - /g, " — ")
    .trim();

/** The h2, h3 and p blocks of `html` between `from` and `to` (exclusive), in order: [{ tag, cls, html, text }]. */
function blocks(html, from, to) {
  const start = html.indexOf(from);
  const end = html.indexOf(to, start + from.length);
  if (start < 0 || end < 0) throw new Error(`us-founding-documents: page layout changed (${from.slice(0, 40)} … ${to.slice(0, 40)})`);
  return [...html.slice(start, end).matchAll(/<(h2|h3|p)\b([^>]*)>([\s\S]*?)<\/\1>/g)]
    .map(([, tag, attributes, inner]) => ({ tag, cls: /class="([^"]*)"/.exec(attributes)?.[1] ?? "", html: inner, text: words(inner) }))
    // Not the page's buttons ("Amendments 11-27", "Back to Main Bill of Rights Page").
    .filter((block) => block.text && !/class="btn\b/.test(block.html));
}

/** Sections in order: [{ label, paragraphs }], each paragraph appended to the last section. */
function sectioner() {
  const sections = [];
  return {
    sections,
    open: (label) => sections.push({ label, paragraphs: [] }),
    add: (text) => {
      if (!sections.length) throw new Error(`us-founding-documents: text before the first section: ${text.slice(0, 60)}`);
      sections.at(-1).paragraphs.push(text);
    },
  };
}

/** The Declaration: one section under its heading, from "When in the Course…" to "…sacred Honor." */
function declaration(html) {
  const [heading, first, ...rest] = blocks(html, '<p class="larger"><strong>In Congress, July 4, 1776</strong></p>', "<hr />");
  const title = /^<strong>The unanimous Declaration of the thirteen united States of America,<\/strong>\s*/;
  if (heading.text !== "In Congress, July 4, 1776" || !title.test(first.html)) throw new Error("us-founding-documents: the Declaration's heading has changed");
  return [{ label: heading.text, paragraphs: [words(first.html.replace(title, "")), ...rest.map((block) => block.text)] }];
}

/** The Articles: "Preamble", "Article I" … "Article XIII" (numbers moved to the label), "Ratification". */
function articles(html) {
  const out = sectioner();
  const transcript = html.indexOf("</h2>", html.indexOf('id="transcript"'));
  const fixed = new Set();
  for (const { text } of blocks(html.slice(transcript), "</h2>", "</section>")) {
    const article = /^Article ([IVX]+)\. /.exec(text);
    if (/^To all to whom these Presents shall come/.test(text)) out.open("Preamble");
    else if (/^And Whereas it hath pleased the Great Governor of the World/.test(text)) out.open("Ratification");
    else if (article) out.open(`Article ${article[1]}`);
    out.add(
      ERRATA.reduce((t, [wrong, right]) => (t.includes(wrong) ? (fixed.add(wrong), t.replace(wrong, right)) : t), article ? text.slice(article[0].length) : text),
    );
  }
  if (fixed.size !== ERRATA.length) throw new Error("us-founding-documents: an erratum of the Articles no longer applies");
  return out.sections;
}

/** The Constitution's seven articles: "Preamble", "Article I · Section 1" …, "Closing Endorsement". */
function constitution(html) {
  const out = sectioner();
  let article = null;
  let lead = "";
  // From the rule under the Archives' note to Washington's signature, the first of the signers.
  const text = html.slice(html.indexOf("<hr />", html.indexOf("The spelling and punctuation reflect the original")));
  for (const block of blocks(text, "<hr />", "Presidt and deputy from Virginia")) {
    const articleHeading = /^Article\. ([IVX]+)\.$/.exec(block.text);
    const sectionHeading = /^Section\. (\d+)\.$/.exec(block.text);
    if (block.tag === "h2" && articleHeading) {
      article = articleHeading[1];
      out.open(`Article ${article}`);
    } else if (block.tag === "h3" && sectionHeading) {
      // An article's first section heading replaces the bare "Article II" opened above it.
      if (out.sections.at(-1).label === `Article ${article}` && !out.sections.at(-1).paragraphs.length) out.sections.pop();
      out.open(`Article ${article} · Section ${sectionHeading[1]}`);
    } else if (/^We the People of the United States/.test(block.text)) {
      out.open("Preamble");
      out.add(block.text);
    } else if (/^The Word, "the," being interlined/.test(block.text)) {
      out.open("Closing Endorsement");
      out.add(block.text);
    } else if (block.text === "Attest William Jackson Secretary") {
      out.add(`${block.text} ${NL}`);
    } else if (/^done in Convention by the Unanimous Consent/.test(block.text)) {
      // On the line under the secretary's attestation, as on the parchment.
      const paragraphs = out.sections.at(-1).paragraphs;
      paragraphs[paragraphs.length - 1] += block.text;
    } else if (block.text.endsWith(";—And")) {
      // Article I, Section 8 sets the "And" that leads into its last clause at the end of the clause
      // before ("…other needful Buildings;—And" / "To make all Laws…"); it goes with the clause it
      // leads into, so that a card never ends on it.
      out.add(block.text.slice(0, -"And".length));
      lead = "And ";
    } else if (/\p{L}$/u.test(block.text)) {
      // A paragraph that runs into the next without a stop ("…be elected, as follows" / "Each State
      // shall appoint…", Article II) keeps its line break.
      out.add(`${block.text} ${NL}`);
    } else {
      out.add(`${lead}${block.text}`);
      lead = "";
    }
  }
  if (!out.sections.find((section) => section.label === "Article I · Section 8").paragraphs.some((p) => p.startsWith("And To make all Laws"))) {
    throw new Error("us-founding-documents: Article I, Section 8 has changed");
  }
  return out.sections;
}

/** Amendments I–X, from the Bill of Rights page: "Amendment I" … "Amendment X". */
function billOfRights(html) {
  const out = sectioner();
  for (const block of blocks(html, "<h2>The U.S. Bill of Rights</h2>", '<p class="smaller">Note: The capitalization')) {
    const heading = /^Amendment ([IVX]+)$/.exec(block.text);
    if (block.tag === "h3" && heading) out.open(`Amendment ${heading[1]}`);
    else if (block.tag !== "h2" && block.cls !== "smaller") out.add(block.text);
  }
  return out.sections;
}

/** Amendments XI–XXVII, without the Archives' dates, notes, asterisks and brackets; sections unlabelled. */
function amendments(html) {
  const out = sectioner();
  for (const block of blocks(html, "<h1>", "Back to Constitution Main Page")) {
    const heading = /^AMENDMENT ([IVX]+)$/.exec(block.text);
    if (/^h[23]$/.test(block.tag) && heading) out.open(`Amendment ${heading[1]}`);
    else if (block.tag === "h3" && /^Section \d+\.$/.test(block.text)) continue;
    else if (block.cls === "smaller" || /^(?:Note:|\*|Constitutional Amendments 1-10 )/.test(block.text)) continue;
    else out.add(block.text.replace(/[[\]*]/g, "").replace(/\s+/g, " ").trim());
  }
  return out.sections;
}

/** Each page's parser: html → [{ label, paragraphs }]. */
export const PARSERS = { declaration, articles, constitution, billOfRights, amendments };

/** One page's sections, checked against the pinned hash of their text. */
function pinned(page, html) {
  const sections = PARSERS[page](html);
  const sha256 = createHash("sha256").update(JSON.stringify(sections)).digest("hex");
  if (sha256 !== SHA256[page]) throw new Error(`us-founding-documents: the ${page} transcription has changed (sha256 ${sha256})`);
  return sections;
}

const load = (...pages) => async (helpers) => {
  const texts = [];
  for (const page of pages) texts.push(await pacedFetch(helpers, ...PAGES[page], { validate: (html) => void PARSERS[page](html) }));
  return pages.map((page, i) => pinned(page, texts[i])).flat();
};

/**
 * What to do with a document's sentence longer than a card (most are in the Articles' Article IX),
 * which cannot be left out:
 *   - cut at its clause ends where every piece after the first opens on a capital ("…Mode of
 *     Ratification may be proposed by the Congress; Provided that no Amendment…");
 *   - else kept whole, as a card of its own, when it is at most WHOLE characters (the Articles'
 *     preamble, "Whereas the Delegates…", has no clause end to cut at);
 *   - else cut at its clause ends all the same ("…the petitioners beginning, until the number shall be
 *     reduced to thirteen;" / "and from that number not less than seven, nor more than nine names…").
 * groupLong (_long-sentences.mjs) puts the pieces of a cut sentence back together wherever they fit on
 * a card.
 */
function treatDocument(sentence) {
  const pieces = cutAtClauses(sentence);
  const lower = pieces.slice(1).some((piece) => !opensOnCapital(piece)) || pieces.at(-1).length > LONGEST;
  return lower && sentence.length <= WHOLE ? "whole" : pieces;
}

/** Groups each section's paragraphs into passages, a sentence kept whole as a passage of its own. */
function units(sections, helpers) {
  const quoteStyle = helpers.detectQuoteStyle(sections.flatMap((section) => section.paragraphs).join(" "));
  return sections.flatMap((section) =>
    helpers.renderUnits(
      groupLong(section.paragraphs, helpers, {
        quoteStyle,
        treat: treatDocument,
        onDrop: (text) => console.warn(`us-founding-documents: ${section.label}: left out a passage of ${text.length} characters: "${text.slice(0, 60)}…"`),
        marks: true,
      }),
      (text) => text.replace(/ ?\uE000 ?/g, "\n").trim(),
    ).map((unit) => ({ section: section.label, ...unit })),
  );
}

export default {
  id: "us-founding-documents",
  title: "The Federalist Papers & U.S. Founding Documents",
  language: "en",
  author: "Hamilton, Madison & Jay; Continental Congress, Constitutional Convention & U.S. Congress",
  category: "history-documents",
  yearLabel: "1776–1992",
  description: "All eighty-five Federalist Papers, with the Declaration, the Articles of Confederation, the Constitution and its twenty-seven amendments, in the order they were written.",
  books: [
    { title: "The Declaration of Independence", load: load("declaration"), units },
    { title: "The Articles of Confederation", load: load("articles"), units },
    { title: "The Constitution", load: load("constitution"), units },
    federalistPapers,
    { title: "The Amendments", load: load("billOfRights", "amendments"), units },
  ],
};

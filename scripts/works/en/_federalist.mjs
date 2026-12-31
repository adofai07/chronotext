// The Federalist Papers, by "Publius" (Alexander Hamilton, James Madison and John Jay), the eighty-five
// essays of 1787–1788 urging New York to ratify the Constitution: the fourth book of
// us-founding-documents (a helper, not a work: the name starts with "_").
//
// Source: Project Gutenberg #1404. Gutenberg's other text of the essays, #18, was checked against it
// word by word and set aside: it has dozens of scanning errors ("Usays hee," for "(says he),",
// "pursuaded", "regulatious", "a a system", hyphens lost from "well-balanced"), a run of No. 76
// printed twice, and No. 70 twice over. Read with the prose parser of the built-in "prose" kind
// (parseProse), through this book's own `units`, so the list in No. 1 keeps its lines.
//
// Scope: all eighty-five papers, each from its salutation ("To the People of the State of New
// York:") to its last sentence. Left out: each paper's header (number, title, newspaper and date, and
// the author the editors assign it, "HAMILTON", "MADISON, with HAMILTON"), which goes into the label;
// the "PUBLIUS" signature under each paper; the footnotes after it and their (1) anchors in the text.
//
// Variant readings: in four places this edition prints the readings of different editions side by
// side, each in parentheses and marked (E1), with a note after the paper ("Two versions of this
// paragraph appear in different editions."). The first reading is kept, without its parentheses, and
// the second goes (ALTERNATES): a closing paragraph of No. 36, a paragraph on the militia in No. 56,
// two paragraphs on the Executive's responsibility in No. 70 (the same words, split differently) and
// the end of a sentence in No. 77 ("The right of nomination would produce all the good, without the
// ill."). In No. 68 the marker stands after "to be wished for", where some editions read "desired"; it
// goes with its note.
//
// Enumerations: a point that opens with its ordinal ("First. As to the mode of appointing the
// judges", "…the following different objects: 1. Security against foreign danger; 2. …") keeps it,
// instead of the sentence splitter taking "First." for a sentence and leaving it at the end of the
// card before (ORDINAL).
//
// Erratum: in No. 39 the edition prints a run of words twice, the first time broken off ("…not founded
// on either of these principles. In requiring more than a majority, and principles. In requiring more
// than a majority, and particularly in computing the proportion by STATES…"); the broken-off copy goes
// (DOUBLED).
//
// Grouping: the essays have 37 sentences longer than a card (650 characters), which groupProse would
// leave out (No. 40 alone has six). They are grouped with _long-sentences.mjs instead, which keeps
// them within the corpus's allowances for the work as a whole, shared with the documents' sentences
// (see us-founding-documents.mjs):
//   - two are cut at a clause end before an ordinal, so that no card opens in lower case (No. 40,
//     "…the recommendatory act from Annapolis;" / "4th, that the alterations and provisions were to be
//     reported…"; No. 80, "…in which the United States are a party;" / "4th, to all those which
//     involve the PEACE of the CONFEDERACY…");
//   - one, which has no clause end, is kept whole on a longer card (No. 40, "Had the convention, under
//     all these impressions…", 806 characters);
//   - six are cut at a clause end before a small letter (LONG): No. 32's opening sentence, which
//     would otherwise leave the paper's salutation on a card by itself; in No. 40 the recommendatory
//     act of Congress, which the paper goes on to construe, and the paper's summing-up; in No. 78 the
//     sentence that ends on "the citadel of the public justice and the public security"; the summings-
//     up that open No. 81's last paragraph and No. 85;
//   - the other 28, about 1.9% of the essays, are left out, as groupProse leaves them out of every
//     prose work. The text after each starts a new card. Cutting them too would take 27 more cards
//     opening in lower case and one more longer card (No. 41's "The attempt has awakened fully the
//     public attention…" cannot be cut at a clause end into pieces that fit on a card), more than the
//     corpus allows a work of this size.
// A short sentence before one of them, which cannot join the card before ("What will be the
// conclusion?", No. 60), keeps a card of its own (`minKeep`) rather than being left out.
//
// The text is otherwise as the edition has it: straight quotation marks, small capitals as capitals
// ("AFTER an unequivocal experience", "the UNION"), "--" as a dash. In No. 1 the six "interesting
// particulars" Hamilton proposes to discuss run together in capitals ("…POLITICAL PROSPERITY THE
// INSUFFICIENCY OF…"); each is put on a line of its own, after the sentence that introduces them, with
// no word changed. A passage cut where an item starts keeps the line break as its joinBefore, so a
// later merge starts the item's line again.
//
// Labels: "No. 10 · The Same Subject Continued": the paper's number and its title, without the subject
// a continuation repeats in parentheses ("(The Union as a Safeguard Against Domestic Faction and
// Insurrection)"), in title case.

import { titleCase } from "../../lib/parsers.mjs";
import { groupLong, listed } from "./_long-sentences.mjs";

/** A line break inside a passage: private-use, so the chunker never splits or trims on it. */
const NL = "\uE000";

/** A pair of readings, "(first)(E1)" then "(second)(E1)"; neither has parentheses of its own. */
const ALTERNATES = /\(([^()]+)\)\(E1\)(\s+)\(([^()]+)\)\(E1\)/g;
/** The first words of each pair's first reading, in order, so a changed source fails loudly. */
const KEPT = [
  "I have now gone through the examination of such of the powers", // No. 36
  "The observations made on the subject of taxation", // No. 56
  "But one of the weightiest objections to a plurality", // No. 70
  "good,", // No. 77: "…would produce all the (good,\nwithout the ill.)(E1) (good of that of appointment, …)(E1)"
];
/** No. 68's marker, which stands for a one-word variant ("wished for" / "desired"). */
const VARIANT = "the union of which was to be wished for.(E1)";

/** No. 39's run of words printed twice, the first time broken off: the broken-off copy. */
const DOUBLED = /In\s+requiring\s+more\s+than\s+a\s+majority,\s+and\s+principles\.\s+(?=In\s+requiring\s+more\s+than\s+a\s+majority,\s+and\s+particularly\b)/g;

/** No. 1's list of particulars, item by item, as the edition runs them together. */
const PARTICULARS = [
  "THE UTILITY OF THE UNION TO YOUR POLITICAL PROSPERITY",
  "THE INSUFFICIENCY OF THE PRESENT CONFEDERATION TO PRESERVE THAT UNION",
  "THE NECESSITY OF A GOVERNMENT AT LEAST EQUALLY ENERGETIC WITH THE ONE PROPOSED, TO THE ATTAINMENT OF THIS OBJECT",
  "THE CONFORMITY OF THE PROPOSED CONSTITUTION TO THE TRUE PRINCIPLES OF REPUBLICAN GOVERNMENT",
  "ITS ANALOGY TO YOUR OWN STATE CONSTITUTION",
  "and lastly, THE ADDITIONAL SECURITY WHICH ITS ADOPTION WILL AFFORD TO THE PRESERVATION OF THAT SPECIES OF GOVERNMENT, TO LIBERTY, AND TO PROPERTY.",
];

/** Where a header's title ends and the newspaper it appeared in begins. */
const NEWSPAPER = /\s+(?:(?:For|From) (?:the|The) (?:Independent Journal|New York Packet|Daily Advertiser)|From M[Cc]LEAN'S Edition)\b.*$/i;

/** "the State Governments. Considered" (No. 45, 58: the title's last word set with the newspaper). */
function paperTitle(header) {
  const title = header
    .replace(/\s+/g, " ")
    .replace(NEWSPAPER, "")
    .replace(/\. Considered$/, " Considered")
    .replace(/\s*\([^)]*\)$/, "")
    .replace(/\.$/, "");
  // titleCase leaves "as" capitalised ("So Far Separated As to Have").
  return titleCase(title).replace(/ As /g, " as ");
}

/**
 * Turns each paper's header into one heading line ("FEDERALIST No. 10 · The Same Subject Continued"),
 * drops the signature and footnotes after it and the footnote anchors, keeps the first of each pair
 * of readings, drops No. 39's doubled words, and puts No. 1's particulars on lines of their own.
 */
function prepare(text) {
  const kept = [];
  let body = text.replace(ALTERNATES, (_, first) => (kept.push(first.replace(/\s+/g, " ")), first));
  if (kept.length !== KEPT.length || kept.some((first, i) => !first.startsWith(KEPT[i]))) {
    throw new Error(`us-founding-documents: expected the variant readings ${KEPT.join(" / ")}, found ${kept.map((k) => k.slice(0, 40)).join(" / ")}`);
  }
  if (!body.replace(/\s+/g, " ").includes(VARIANT.replace(/\s+/g, " "))) throw new Error("us-founding-documents: No. 68's variant marker has moved");
  body = body.replace(/(wished\s+for\.)\(E1\)/, "$1");
  if (body.includes("(E1)")) throw new Error("us-founding-documents: an (E1) marker is left");
  if (body.match(DOUBLED)?.length !== 1) throw new Error("us-founding-documents: No. 39's doubled words have changed");
  body = body.replace(DOUBLED, "");

  const papers = body.split(/^(?=FEDERALIST No\. \d+$)/m).map((paper) =>
    paper
      // The signature, and the footnotes and variant notes under it (No. 11's first footnote shares its line).
      .replace(/^PUBLIUS\b[\s\S]*$/m, "")
      .replace(/^FEDERALIST No\. (\d+)\n([\s\S]*?)\n(?=To the People of the State of New York[:.]$)/m, (_, n, header) => {
        // The header's last block names the author(s) the editors assign the paper.
        const blocks = header.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
        return `FEDERALIST No. ${n} · ${paperTitle(blocks.slice(0, -1).join(" "))}\n\n`;
      }),
  );
  if (papers.filter((paper) => /^FEDERALIST No\. \d+ · /.test(paper)).length !== 85) throw new Error("us-founding-documents: expected 85 paper headings");

  const list = new RegExp(`^${PARTICULARS.join(" ").replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+")}$`, "m");
  const joined = papers.join("");
  if (!list.test(joined)) throw new Error("us-founding-documents: No. 1's list of particulars has changed");
  return joined
    .replace(list, PARTICULARS.map((item) => `${NL}${item}`).join("\n"))
    .replace(/(?<=\S)\(\d{1,2}\)/g, "");
}

export const PROSE = {
  prepare,
  startAt: /^FEDERALIST No\. 1 · /,
  headings: [{ re: /^FEDERALIST (No\. \d+ · .+)$/, label: (m) => m[1] }],
};

/** The fourth book of us-founding-documents. */
export const federalistPapers = {
  title: "The Federalist Papers",
  gutenberg: 1404,
  units,
};

/**
 * Glues an enumeration's ordinal to the point it opens, so the sentence splitter keeps them together:
 * a word joiner between the ordinal's full stop and the space after it, which the splitter does not
 * take for the end of a sentence; the space stays, so a quotation after it still opens after a space.
 */
const GLUE = "\u2060";
/**
 * "First. In order to ascertain…", "…are these:—First. The President…", "1st. The mode of appointing…",
 * "…the following different objects: 1. Security against foreign danger; 2. Regulation of…"; not a
 * page cited ("p. 195.").
 */
const ORDINAL = /(^|(?<!\b(?:p|pp|No|Vol|Sec|Art))[.:;!?]["”]?\s+|[:;]?—)(First|Second|Secondly|Third|Thirdly|Fourth|Fourthly|Fifth|Fifthly|Sixth|Seventh|Eighth|Ninth|Tenth|Lastly|\d+(?:st|d|nd|rd|th)?)\.\s+(?=["“]?[A-Z])/g;

/**
 * The sentences longer than a card that are kept, besides the two cut before an ordinal: [first words,
 * "whole" or the words each later piece opens with, in lower case]. The work as a whole has room for
 * one more longer card besides the documents' seven, and six more cards opening in lower case besides
 * their eleven (see the header).
 */
const LONG = [
  // No. 32 opens on it; without it the paper's salutation would stand on a card by itself.
  ["ALTHOUGH I am of opinion that there would be no real danger of the consequences", ["yet I am willing here to allow, in its full extent"]],
  // No. 40: the recommendatory act of Congress, which the paper goes on to construe.
  ["The recommendatory act of Congress is in the words following:", ["and whereas experience hath evinced"]],
  // No. 40: a rhetorical question of 806 characters with no clause end to cut at.
  ["Had the convention, under all these impressions, and in the midst of all these considerations", "whole"],
  // No. 40: the paper's summing-up.
  ["The sum of what has been here advanced and proved is", ["and that finally, if they had violated both their powers"]],
  // No. 78: "…the citadel of the public justice and the public security."
  ["And it proves, in the last place, that as liberty can have nothing to fear from the judiciary alone", ["that as, from the natural feebleness of the judiciary"]],
  // No. 81: the summing-up of the papers on the judiciary.
  ["The amount of the observations hitherto made on the authority of the judicial department", ["that the Supreme Court will possess an appellate jurisdiction"]],
  // No. 85: the securities the Union gives, the last papers' summing-up.
  ["The additional securities to republican government, to liberty and to property", ["in the prevention of extensive military establishments"]],
];

/**
 * Groups each paper's paragraphs into passages, with its sentences longer than a card as the header
 * says (_long-sentences.mjs). A point of an enumeration opens with its ordinal ("First. As to the mode
 * of appointing the judges"), which the sentence splitter would take for a sentence of its own and
 * leave at the end of the passage before.
 */
function units(raw, helpers) {
  const sections = helpers.parseProse(raw, { id: "us-founding-documents", ...PROSE });
  // One quotation style for the whole book, as the built-in kinds detect it.
  const quoteStyle = helpers.detectQuoteStyle(sections.flatMap((section) => section.paragraphs).join(" "));
  const treat = listed(LONG);
  const units = sections.flatMap((section) =>
    helpers.renderUnits(
      groupLong(
        section.paragraphs.map((paragraph) => paragraph.replace(ORDINAL, `$1$2.${GLUE} `)),
        helpers,
        {
          quoteStyle,
          treat,
          // A short sentence before one too long to share a card with ("What will be the conclusion?" in
          // No. 60) stands alone rather than being left out.
          minKeep: 25,
          onDrop: (text) => console.warn(`us-founding-documents: ${section.label}: left out a sentence of ${text.length} characters: "${text.slice(0, 60)}…"`),
          marks: true,
        },
      ),
      (text) => text.replaceAll(GLUE, "").replace(/ ?\uE000/g, "\n").replace(/^\n/, ""),
    ).map((unit) => ({ section: section.label, ...unit })),
  );
  if (treat.unused().length) throw new Error(`us-founding-documents: no such long sentence in the essays: ${treat.unused().join(" / ")}`);
  return units;
}

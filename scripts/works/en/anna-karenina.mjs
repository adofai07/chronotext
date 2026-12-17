// Anna Karenina, Leo Tolstoy (1878), in Constance Garnett's translation (1901): Project Gutenberg #1399.
//
// Scope: all eight parts, from "Happy families are all alike" to Levin's last thoughts under the stars.
// Labels: "Part One · Chapter 1", as the edition numbers them (chapters restart in every part).
// Grouping keeps every sentence (_gutenberg-novel.mjs): twelve are longer than a card and are cut at their
// clauses, and two short ones ("The next day was Sunday.") join the sentence beside them.
//
// Fixes to the edition (ERRATA): a missing closing mark ("…painting and building? Modes et robes,” she
// read."), which left the rest of Anna's drive to Dolly's inside one quotation, and a missing full stop
// ("…answered Darya Alexandrovna."), which made the line look like a heading to the parser. The four
// lines of Goethe that Stepan Arkadyevitch quotes are set as four paragraphs, so they are made one;
// Karenin's letter keeps its signature ("A. Karenin"), which the parser would take for a heading, at
// the end of the letter's last passage.

import { applyErrata, novelUnits } from "./_gutenberg-novel.mjs";

const ERRATA = [
  ["_Modes et\nrobes_, she read.", "_Modes et\nrobes_,” she read."],
  ["“Anything, only not divorce!” answered Darya Alexandrovna\n", "“Anything, only not divorce!” answered Darya Alexandrovna.\n"],
  [
    "“Himmlisch ist’s, wenn ich bezwungen\n\n    Meine irdische Begier;\n\nAber doch wenn’s nich gelungen\n\n    Hatt’ ich auch recht hübsch Plaisir!”",
    "“Himmlisch ist’s, wenn ich bezwungen\nMeine irdische Begier;\nAber doch wenn’s nich gelungen\nHatt’ ich auch recht hübsch Plaisir!”",
  ],
];

const PROSE = {
  id: "anna-karenina",
  prepare: (text) => applyErrata("anna-karenina", text, ERRATA),
  startAt: /^PART ONE$/, // the contents lists the parts indented
  keepParagraph: /^A\. Karenin$/,
  breakAfter: /^A\. Karenin$/, // so it closes the letter instead of opening the postscript's passage
  headings: [
    { re: /^PART ([A-Z]+)$/, label: (m, s) => ((s.part = `Part ${m[1][0]}${m[1].slice(1).toLowerCase()}`), null) },
    { re: /^Chapter (\d+)$/, label: (m, s) => `${s.part} · Chapter ${m[1]}` },
  ],
};

export default {
  id: "anna-karenina",
  title: "Anna Karenina",
  author: "Leo Tolstoy · tr. Constance Garnett",
  language: "en",
  category: "novels",
  yearLabel: "1878",
  description: "All eight parts, from the Oblonskys' unhappy household to Levin's faith under the summer stars.",
  books: [{ title: "Anna Karenina", gutenberg: 1399, units: (raw, helpers) => novelUnits(raw, helpers, PROSE) }],
};

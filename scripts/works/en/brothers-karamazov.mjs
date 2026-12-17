// The Brothers Karamazov, Fyodor Dostoyevsky (1880), in Constance Garnett's translation (1912): Project
// Gutenberg #28054.
//
// Scope: the four parts and the Epilogue, from Fyodor Pavlovitch's family history to the speech at the stone.
// Garnett's nine footnotes are left out with their anchors ("strong,[1]").
// Labels: "Part I · Book I · Chapter I" and "Epilogue · Chapter I"; the twelve books are numbered through
// the parts, the chapters within each book. Chapter and book titles stay out of the citation, and so do the
// lettered headings of Zossima's notes in Book VI ("(a) Father Zossima’s Brother").
// The signature of Madame Hohlakov's note ("K. HOHLAKOV.") is text, though in capitals.
// Grouping keeps every sentence (_gutenberg-novel.mjs): four are longer than a card and are cut at their
// clauses (among them Ivan's "I believe like a child that suffering will be healed…" and the Grand
// Inquisitor's three questions), and a short one in Lise's letter joins the sentence before it. A passage
// that cuts the Grand Inquisitor's speech closes and reopens Ivan's “, the Inquisitor's ‘ and the words he
// quotes in turn ("…than freedom.”’”" / "“‘“But seest Thou these stones…").

import { applyErrata, novelUnits } from "./_gutenberg-novel.mjs";

/** The one word the edition hyphenates at a line's end, which would be read as "non- existence". */
const ERRATA = [["the spirit of self-destruction and non-\nexistence", "the spirit of self-destruction and non-existence"]];

const PROSE = {
  id: "brothers-karamazov",
  prepare: (text) => applyErrata("brothers-karamazov", text, ERRATA),
  startAt: /^PART I$/, // the contents lists "Part I" in mixed case
  endAt: /^THE END$/,
  // Every chapter heading is followed by its title on a line of its own.
  subtitles: "always",
  dropParagraph: /^(?:_\([a-i]\)|\(_[a-i]_\))/, // "_(a)_ _Father Zossima’s Brother_", "(_f_) _Of Masters and Servants…_"
  keepParagraph: /^[A-Z]\. [A-Z]+\.$/, // "K. HOHLAKOV."
  headings: [
    { re: /^PART ([IV]+)$/, label: (m, s) => ((s.part = `Part ${m[1]}`), null) },
    { re: /^EPILOGUE$/, label: (m, s) => ((s.part = "Epilogue"), null) },
    { re: /^Book ([IVX]+)\. /, label: (m, s) => ((s.book = m[1]), null) },
    { re: /^Chapter ([IVXL]+)\.$/, label: (m, s) => (s.part === "Epilogue" ? `Epilogue · Chapter ${m[1]}` : `${s.part} · Book ${s.book} · Chapter ${m[1]}`) },
  ],
};

export default {
  id: "brothers-karamazov",
  title: "The Brothers Karamazov",
  author: "Fyodor Dostoyevsky · tr. Constance Garnett",
  language: "en",
  category: "novels",
  yearLabel: "1880",
  description: "Four parts and the Epilogue — a father's murder, the Grand Inquisitor, Mitya's trial and the speech at the stone.",
  books: [{ title: "The Brothers Karamazov", gutenberg: 28054, units: (raw, helpers) => novelUnits(raw, helpers, PROSE) }],
};

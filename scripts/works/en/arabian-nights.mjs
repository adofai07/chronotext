// The Arabian Nights in Andrew Lang's selection, "The Arabian Nights Entertainments" (Longmans, Green
// and Co., 1898; Project Gutenberg #128, after the 1918 printing), translated from Galland's French
// "by the writers of the tales in the Fairy Books". The selection has no Ali Baba; Lang's own Blue Fairy
// Book (1889; Project Gutenberg #503) tells it as "The Forty Thieves", crediting the Arabian Nights, and
// that tale follows as a second book.
//
// Scope: the frame story and all twenty-six tales, from "The Arabian Nights" to "The Story of Two
// Sisters Who Were Jealous of Their Younger Sister"; then The Forty Thieves, from the Blue Fairy Book's
// heading to Hansel and Grettel, which follows it. Left out: Lang's Preface, and the Blue Fairy
// Book's two footnotes to the tale (on sesame, and the source credit "Arabian Nights") with their
// "(1)" markers.
//
// Labels are the book's own headings, one section per tale. The tales nested in a tale (the old
// men's stories inside The Merchant and the Genius, the calenders' inside The Three Calenders) have
// headings of their own and are labelled by them, and the frame resumes under the inner tale's
// heading, as the book prints it. Sindbad's voyages are "The Seven Voyages of Sindbad the Sailor ·
// First Voyage" and so on. Two headings of the transcription (and of its contents list) are misspelt
// against the text below them: "Calendar" for "Calender" (the second and third calenders) and "Ali
// Colia" for "Ali Cogia", the name the tale uses throughout; the labels read Calender and Cogia.
//
// The text is the transcription's, with its straight quotation marks. Lang's book (checked against the
// 1898 printing scanned on archive.org, "arabiannightsent00lang") sets speech in single marks and a
// speech told inside another in double ones; the transcription swaps them, "…" outside and '…' inside,
// and a few slips of that swap are fixed (see ERRATA):
//   - five inner speeches open on a "`" ("whom men call `the Sailor,'"), which reads as "'";
//   - "What does it all mean?' asked the Caliph." closes on a single mark (the book: ' … ? ');
//   - two inner speeches kept the book's double marks: the princess's "Sire," inside Danhasch's tale,
//     and Noureddin's exchange inside Saouy's complaint ("Noureddin, I will give you 10,000 gold pieces
//     …"); they take single marks, so a passage that cuts the outer speech closes and reopens it
//     around them instead of on two double marks ("").
// And "him-self", the book's line-end hyphen, is "himself", as in Aladdin ("he found him- / self
// outside", which the transcription joins). The Blue Fairy Book's curly marks are set straight too,
// so both books read alike.

import { extractSubStory } from "../../lib/gutenberg.mjs";

/** The tales' headings, in order, as the transcription sets them on a line of their own. */
const TALES = [
  "The Arabian Nights",
  "The Story of the Merchant and the Genius",
  "The Story of the First Old Man and of the Hind",
  "The Story of the Second Old Man, and of the Two Black Dogs",
  "The Story of the Fisherman",
  "The Story of the Greek King and the Physician Douban",
  "The Story of the Husband and the Parrot",
  "The Story of the Vizir Who Was Punished",
  "The Story of the Young King of the Black Isles",
  "The Story of the Three Calenders, Sons of Kings, and of Five Ladies of Bagdad",
  "The Story of the First Calender, Son of a King",
  "The Story of the Envious Man and of Him Who Was Envied",
  "The Story of the Second Calendar, Son of a King",
  "The Story of the Third Calendar, Son of a King",
  "The Seven Voyages of Sindbad the Sailor",
  "The Little Hunchback",
  "The Story of the Barber's Fifth Brother",
  "The Story of the Barber's Sixth Brother",
  "The Adventures of Prince Camaralzaman and the Princess Badoura",
  "Noureddin and the Fair Persian",
  "Aladdin and the Wonderful Lamp",
  "The Adventures of Haroun-al-Raschid, Caliph of Bagdad",
  "The Story of the Blind Baba-Abdalla",
  "The Story of Sidi-Nouman",
  "The Story of Ali Colia, Merchant of Bagdad",
  "The Enchanted Horse",
  "The Story of Two Sisters Who Were Jealous of Their Younger Sister",
];
/** Sindbad's voyages, headed inside his story. */
const VOYAGES = ["First Voyage", "Second Voyage", "Third Voyage", "Fourth Voyage", "Fifth Voyage", "Sixth Voyage", "Seventh and Last Voyage"];
/** The two misspelt headings (see the header). */
const HEADING_ERRATA = [
  [/\bCalendar\b/, "Calender"],
  [/\bAli Colia\b/, "Ali Cogia"],
];

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const exactly = (titles) => new RegExp(`^(${titles.map(escape).join("|")})$`);

/** Inner speeches in double marks (see the header): each runs over several of the transcription's lines. */
const NESTED = [
  '"Sire," cried she angrily, "do not speak further of this or any other marriage or I will plunge this dagger in my breast and so escape from all these importunities."',
  '"Noureddin, I will give you 10,000 gold pieces for your slave, whom I will present to the king. I will interest him at the same time in your behalf, and this will be worth much more to you than what extra money you might obtain from the merchants." "Bad old man," he exclaimed, "rather than sell my slave to you I would give her to a Jew." "But, Noureddin," I remonstrated, "you do not consider that in speaking thus you wrong the king, to whom your father owed everything."',
];
/** [wrong, right] in the Entertainments' text, each found once (see the header). */
const ERRATA = [
  [`"What does it all mean?' asked the Caliph.`, '"What does it all mean?" asked the Caliph.'],
  ...NESTED.map((speech) => [speech, speech.replace(/"/g, "'")]),
  ["found him-self dropping to the earth", "found himself dropping to the earth"],
];
/** The five inner speeches that open on "`" (see the header). */
const BACKTICKS = 5;

/** `wrong` found once, across the transcription's line breaks, and set right. */
function fix(text, [wrong, right]) {
  const re = new RegExp(escape(wrong).replace(/ +/g, "\\s+"), "g");
  const found = text.match(re)?.length ?? 0;
  if (found !== 1) throw new Error(`arabian-nights: erratum "${wrong.slice(0, 40)}…" found ${found} times`);
  return text.replace(re, right);
}

const NIGHTS_PROSE = {
  // The errata, and the Three Calenders' heading, which runs over two lines.
  prepare: (text) => {
    const backticks = text.match(/`/g)?.length ?? 0;
    if (backticks !== BACKTICKS) throw new Error(`arabian-nights: ${backticks} "\`" marks, expected ${BACKTICKS}`);
    return ERRATA.reduce(fix, text.replace(/`/g, "'")).replace(/^(The Story of the Three Calenders, Sons of Kings,)\n[ \t]+(and of Five Ladies of Bagdad)$/m, "$1 $2");
  },
  startAt: /^The Arabian Nights$/,
  headings: [
    { re: exactly(VOYAGES), label: (m, s) => `${s.tale} · ${m[1]}` },
    { re: exactly(TALES), label: (m, s) => (s.tale = HEADING_ERRATA.reduce((label, [wrong, right]) => label.replace(wrong, right), m[1])) },
  ],
};

const FORTY_THIEVES = {
  // The tale's two footnotes, each "(1) …" on a line of its own, and their "(1)" markers in the text;
  // and its curly quotation marks and apostrophes, set straight (see the header).
  prepare: (text) =>
    text
      .replace(/^\(1\) .*$/gm, "")
      .replace(/\(1\)/g, "")
      .replace(/[“”]/g, '"')
      .replace(/[‘’]/g, "'"),
  headings: [{ re: /^THE FORTY THIEVES$/, label: () => "The Forty Thieves" }],
};

/**
 * The Forty Thieves as the built-in kind "prose" reads an `extract`, except that groupProse looks for
 * the tale's quotation marks after `prepare` has set them straight (the built-in kind looks before).
 */
const fortyThieves = (raw, { parseProse, groupProse }) =>
  parseProse(extractSubStory(raw, /^THE FORTY THIEVES$/, /^HANSEL AND GRETTEL$/), { id: "arabian-nights", ...FORTY_THIEVES }).flatMap((section) =>
    groupProse(section.paragraphs, { marks: true }).map((unit) => ({ section: section.label, ...unit })),
  );

export default {
  id: "arabian-nights",
  title: "The Arabian Nights",
  language: "en",
  author: "ed. Andrew Lang",
  category: "fairy-tales-kids",
  // Galland's French, which Lang's writers translated, and Lang's volume.
  yearLabel: "1704–1717 / 1898",
  description: "Lang's Arabian Nights Entertainments — Scheherazade, Sindbad's seven voyages, Aladdin, the Enchanted Horse — and Ali Baba's Forty Thieves from his Blue Fairy Book.",
  books: [
    { title: "The Arabian Nights Entertainments", gutenberg: 128, kind: "prose", prose: NIGHTS_PROSE },
    { title: "The Blue Fairy Book", gutenberg: 503, units: fortyThieves },
  ],
};

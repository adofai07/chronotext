// The Arabian Nights (Lang, 1898, with The Forty Thieves from his Blue Fairy Book, 1889): checks the
// built book file directly (public/books/arabian-nights.json), so it runs before the work is in the
// catalog. Rebuild with
//   node scripts/build-books.mjs --only=arabian-nights --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a section
// with a space, up to 650 characters (MERGED_MAX).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/arabian-nights.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const labels = book.sections.map(([, label]) => label);
const all = texts.join("\n");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
const sectionOf = (needle: string) => {
  passageWith(needle);
  return book.sections[book.passages.find(([, , text]) => text.includes(needle))![0]];
};

const SINDBAD = "The Seven Voyages of Sindbad the Sailor";
/** Every section in reading order: the tales of the Entertainments, then the Blue Fairy Book's tale. */
const LABELS = [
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
  "The Story of the Second Calender, Son of a King",
  "The Story of the Envious Man and of Him Who Was Envied",
  "The Story of the Third Calender, Son of a King",
  SINDBAD,
  ...["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh and Last"].map((voyage) => `${SINDBAD} · ${voyage} Voyage`),
  "The Little Hunchback",
  "The Story of the Barber's Fifth Brother",
  "The Story of the Barber's Sixth Brother",
  "The Adventures of Prince Camaralzaman and the Princess Badoura",
  "Noureddin and the Fair Persian",
  "Aladdin and the Wonderful Lamp",
  "The Adventures of Haroun-al-Raschid, Caliph of Bagdad",
  "The Story of the Blind Baba-Abdalla",
  "The Story of Sidi-Nouman",
  "The Story of Ali Cogia, Merchant of Bagdad",
  "The Enchanted Horse",
  "The Story of Two Sisters Who Were Jealous of Their Younger Sister",
  "The Forty Thieves",
];

describe("The Arabian Nights (arabian-nights)", () => {
  it("is two books, Lang's Entertainments and the Blue Fairy Book's Forty Thieves", () => {
    expect(book.id).toBe("arabian-nights");
    expect(book.books).toEqual(["The Arabian Nights Entertainments", "The Blue Fairy Book"]);
    expect(book.sections.map(([b]) => b)).toEqual([...new Array(34).fill(0), 1]);
    // 2,523 from groupProse; merging every boundary the review may merge would leave 1,169.
    expect(texts.length).toBeGreaterThanOrEqual(1169);
    expect(texts.length).toBeLessThan(2600);
  });

  it("has its catalog metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/arabian-nights.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("The Arabian Nights");
    expect(field("author")).toBe("ed. Andrew Lang");
    expect(field("language")).toBe("en");
    expect(field("category")).toBe("fairy-tales-kids");
    expect(field("yearLabel")).toBe("1704–1717 / 1898");
    expect(field("description")).toMatch(/^Lang's Arabian Nights Entertainments .+ Forty Thieves from his Blue Fairy Book\.$/);
    expect(meta).toMatch(/gutenberg: 128,[\s\S]*gutenberg: 503,/);
  });

  it("cites every tale by the book's own heading, in order", () => {
    expect(labels).toEqual(LABELS);
    // Each passage is in its own section or the next one.
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // The transcription's misspelt headings read as the text below them does.
    expect(labels.join("\n")).not.toMatch(/Calendar|Colia/);
    expect(count(all, /Ali Cogia/g)).toBeGreaterThan(20);
    expect(all).not.toMatch(/Calendar|Colia/);
    // Nested tales are cited by their own heading; the frame resumes under it, as the book prints it.
    expect(sectionOf("In a town of moderate size, two men lived in neighbouring houses")[1]).toBe("The Story of the Envious Man and of Him Who Was Envied");
    expect(sectionOf("we found a roc's egg, as large as the one I had seen before")[1]).toBe(`${SINDBAD} · Fifth Voyage`);
    expect(sectionOf('crying: "New lamps for old!"')[1]).toBe("Aladdin and the Wonderful Lamp");
    expect(sectionOf("Scheherazade, at this point, seeing that it was day")[1]).toBe("The Story of the Merchant and the Genius");
  });

  it("runs from the Sassanidae to Ali Baba's grandchildren, without Lang's Preface", () => {
    expect(texts[0]).toMatch(/^In the chronicles of the ancient dynasty of the Sassanidae, who reigned for about four hundred years/);
    expect(texts.at(-1)).toMatch(/so the children and grandchildren of Ali Baba were rich to the end of their lives\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The Entertainments close on the Two Sisters; the Forty Thieves opens its book.
    const forty = book.passages.findIndex(([section]) => book.sections[section][0] === 1);
    expect(texts[forty]).toMatch(/^In a town in Persia there dwelt two brothers, one named Cassim, the other Ali Baba\./);
    expect(texts[forty - 1]).toMatch(/they came back to their father's palace\.$/);
    for (const left of [
      "The stories in the Fairy Books have generally been such as old women", // the Preface
      "the pictures are by Mr. Ford",
      "Contents",
      "End of Project",
      "Hansel", // the Blue Fairy Book's next tale
    ]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("leaves out the Blue Fairy Book's footnotes and their markers", () => {
    expect(all).not.toContain("Sesame is a kind of grain");
    expect(all).not.toMatch(/\(\d\)/);
    expect(texts.filter((text) => /^\(?Arabian Nights\.\)?$/.test(text))).toEqual([]);
    expect(passageWith('and said: "Open, Sesame!" so plainly that Ali Baba heard him.')).not.toContain("(1)");
    passageWith('he then closed the door, saying: "Shut, Sesame!"');
  });

  it("sets speech in straight marks throughout, an inner speech in single ones", () => {
    // The Entertainments' transcription is straight; the Blue Fairy Book's curly marks are set straight.
    expect(all).not.toMatch(/[“”‘’`]/);
    expect(passageWith("so plainly that Ali Baba heard him.")).toContain('"Open, Sesame!"');
    // Inner speeches the transcription opens on "`".
    passageWith(`"I am Sindbad," I replied, "whom men call 'the Sailor,' for I have voyaged much upon many seas."`);
    passageWith(`I cannot forbear asking, 'Why you daub your faces with black, and how it is you are all blind of one eye?'"`);
    passageWith(`"Well were you called 'the Silent,'" said he;`);
    // The question the transcription closes on a single mark.
    passageWith('"What does it all mean?" asked the Caliph.');
    expect(all).not.toContain("mean?' asked");
    // Inner speeches the transcription left in double marks: a cut in the outer speech closes and
    // reopens it around them.
    passageWith("'Sire,' cried she angrily, 'do not speak further of this or any other marriage or I will plunge this dagger in my breast and so escape from all these importunities.'");
    passageWith("I said: 'Noureddin, I will give you 10,000 gold pieces for your slave,");
    passageWith("'Bad old man,' he exclaimed, 'rather than sell my slave to you I would give her to a Jew.'");
    passageWith("'But, Noureddin,' I remonstrated, 'you do not consider that in speaking thus you wrong the king, to whom your father owed everything.' This remonstrance");
    // No passage starts or ends on two double marks.
    expect(texts.filter((text) => /^""|""$/.test(text))).toEqual([]);
    // Two passages are unbalanced as the source is: the fisherman tells the Greek king's story inside his
    // own speech, which the transcription opens and leaves open across paragraphs.
    const unbalanced = texts.filter((text) => count(text, /"/g) % 2 === 1);
    expect(unbalanced.length).toBeLessThanOrEqual(2);
    for (const text of unbalanced) expect(text).toMatch(/vizir/);
  });

  it("reads the book's line-end hyphen as the word", () => {
    passageWith("This he turned, and found himself dropping to the earth");
    expect(all).not.toContain("him-self");
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      expect(text, text).toMatch(/[.!?;:—]['"]*$/);
      expect(text, text).toMatch(/^(?:"'|['"])?[A-Z]/);
      expect(text, text).not.toMatch(/<[a-z/]|&[a-z#0-9]+;|_|\[|\]|\{|\}|--|\n|\s{2}/);
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(650);
    }
    expect(new Set(texts).size).toBe(texts.length);
    // Every word of the frame, the 26 tales and the Forty Thieves is in the book once: about 114,000 words.
    const words = texts.join(" ").split(/\s+/).length;
    expect(words).toBeGreaterThan(113500);
    expect(words).toBeLessThan(114500);
  });
});

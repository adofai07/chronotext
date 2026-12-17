// The Prince (Niccolò Machiavelli, tr. W. K. Marriott): checks the built book file directly
// (public/books/the-prince.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=the-prince --no-catalog
// The boundary review may merge neighbouring passages of a chapter, joining them as their cut parted them
// (with a line break before a line of verse, else with a space), up to 650 characters; the checks hold before and after
// it (checked against a simulated merge of every boundary it may merge).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/the-prince.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/en/the-prince.mjs", import.meta.url), "utf8");
const meta = (key: string) => source.match(new RegExp(`^  ${key}: "([^"]*)",$`, "m"))?.[1];
const texts = book.passages.map(([, , text]) => text);
const labels = book.sections.map(([, label]) => label);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
const labelOf = (needle: string) => labels[book.passages.find(([, , text]) => text.includes(needle))![0]];
/** The first passage of a section, which the review can only lengthen at its end. */
const firstOf = (label: string) => book.passages.find(([section]) => labels[section] === label)![2];

/** The dedication and the twenty-six chapters, as the translation titles them. */
const LABELS = [
  "Dedication",
  "Chapter I · How Many Kinds of Principalities There Are, and by What Means They Are Acquired",
  "Chapter II · Concerning Hereditary Principalities",
  "Chapter III · Concerning Mixed Principalities",
  "Chapter IV · Why the Kingdom of Darius, Conquered by Alexander, Did Not Rebel Against the Successors of Alexander at His Death",
  "Chapter V · Concerning the Way to Govern Cities or Principalities Which Lived Under Their Own Laws Before They Were Annexed",
  "Chapter VI · Concerning New Principalities Which Are Acquired by One’s Own Arms and Ability",
  "Chapter VII · Concerning New Principalities Which Are Acquired Either by the Arms of Others or by Good Fortune",
  "Chapter VIII · Concerning Those Who Have Obtained a Principality by Wickedness",
  "Chapter IX · Concerning a Civil Principality",
  "Chapter X · Concerning the Way in Which the Strength of All Principalities Ought to Be Measured",
  "Chapter XI · Concerning Ecclesiastical Principalities",
  "Chapter XII · How Many Kinds of Soldiery There Are, and Concerning Mercenaries",
  "Chapter XIII · Concerning Auxiliaries, Mixed Soldiery, and One’s Own",
  "Chapter XIV · That Which Concerns a Prince on the Subject of the Art of War",
  "Chapter XV · Concerning Things for Which Men, and Especially Princes, Are Praised or Blamed",
  "Chapter XVI · Concerning Liberality and Meanness",
  "Chapter XVII · Concerning Cruelty and Clemency, and Whether It Is Better to Be Loved Than Feared",
  "Chapter XVIII · Concerning the Way in Which Princes Should Keep Faith",
  "Chapter XIX · That One Should Avoid Being Despised and Hated",
  "Chapter XX · Are Fortresses, and Many Other Things to Which Princes Often Resort, Advantageous or Hurtful?",
  "Chapter XXI · How a Prince Should Conduct Himself So as to Gain Renown",
  "Chapter XXII · Concerning the Secretaries of Princes",
  "Chapter XXIII · How Flatterers Should Be Avoided",
  "Chapter XXIV · Why the Princes of Italy Have Lost Their States",
  "Chapter XXV · What Fortune Can Effect in Human Affairs and How to Withstand Her",
  "Chapter XXVI · An Exhortation to Liberate Italy from the Barbarians",
];

describe("The Prince (the-prince)", () => {
  it("is one book, the dedication and the twenty-six chapters", () => {
    expect(book.id).toBe("the-prince");
    expect(book.books).toEqual(["The Prince"]);
    // 599 before the review; merging every boundary it may merge would leave about 346.
    expect(texts.length).toBeGreaterThan(330);
    expect(texts.length).toBeLessThan(620);
  });

  it("has the catalog metadata the English interface shows", () => {
    expect(meta("title")).toBe("The Prince");
    expect(meta("language")).toBe("en");
    // Translations are credited as the catalog does ("Victor Hugo · tr. Isabel F. Hapgood").
    expect(meta("author")).toBe("Niccolò Machiavelli · tr. W. K. Marriott");
    expect(meta("category")).toBe("history-documents");
    expect(meta("yearLabel")).toBe("1532");
    expect(meta("description")).toMatch(/^The dedication to Lorenzo de' Medici and all twenty-six chapters/);
    expect(source).toContain("gutenberg: 1232,");
  });

  it("cites the dedication and each chapter by its number and title, in order", () => {
    expect(labels).toEqual(LABELS);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on the dedication and closes on Petrarch's lines, each on a line of its own", () => {
    expect(texts[0].startsWith("Those who strive to obtain the good graces of a prince are accustomed to come before him")).toBe(true);
    expect(
      texts.at(-1)!.endsWith(
        "under its auspices may be verified that saying of Petrarch:\nVirtu contro al Furore\nPrendera l’arme, e fia il combatter corto:\nChe l’antico valore\nNegli italici cuor non e ancor morto.",
      ),
    ).toBe(true);
    // Virgil's two lines, quoted in Chapter XVII, keep theirs too.
    expect(passageWith("Res dura")).toContain("saying:\n“Res dura, et regni novitas me talia cogunt\nMoliri, et late fines custode tueri.”");
    // No other line breaks, and none at either end of a card.
    expect(count(all, /\n/g)).toBe(6);
    for (const text of texts) expect(text, text.slice(0, 60)).toBe(text.trim());
  });

  it("leaves out Marriott's introduction, notes and glosses, and the works printed after The Prince", () => {
    // The introduction (a life of Machiavelli and a bibliography) and the contents.
    expect(all).not.toContain("Nicolo Machiavelli was born at Florence");
    expect(all).not.toMatch(/HOW MANY KINDS OF PRINCIPALITIES|DEDICATION/);
    // The dedication's address, set as its heading.
    expect(all).not.toContain("To the Magnificent Lorenzo");
    // Footnotes, their anchors, and the lines that close two of them.
    expect(all).not.toMatch(/\[\d+\]/);
    expect(all).not.toContain("Duke Lodovico was Lodovico Moro");
    passageWith("it was enough for the Duke Lodovico to raise insurrections on the borders;");
    for (const gloss of ["against my will, my fate", "Christopher Pitt", "Alexander never did what he said", "Italian Proverb"]) expect(all, gloss).not.toContain(gloss);
    expect(labelOf("Upon this a question arises")).toMatch(/^Chapter XVII · /);
    expect(` ${all}`).toContain(" Upon this a question arises: whether it be better to be loved than feared or feared than loved?");
    // Dacre's English rendering of Petrarch, and the Duke Valentino and Castruccio after The Prince.
    for (const after of ["Virtue against fury", "Edward Dacre", "The Duke Valentino had returned from Lombardy", "Castracani"]) expect(all, after).not.toContain(after);
  });

  it("keeps Machiavelli's words, without Chapter XX's paragraph numbers", () => {
    passageWith("it is much safer to be feared than loved, when, of the two, either must be dispensed with.");
    passageWith("A prince, therefore, being compelled knowingly to adopt the beast, ought to choose the fox and the lion;");
    passageWith("because fortune is a woman, and if you wish to keep her under it is necessary to beat and ill-use her;");
    expect(firstOf("Chapter XX · Are Fortresses, and Many Other Things to Which Princes Often Resort, Advantageous or Hurtful?")).toMatch(
      /^Some princes, so as to hold securely the state, have disarmed their subjects;/,
    );
    expect(all).not.toMatch(/(?:^|[.;:] )[1-6]\. [A-Z]/);
    passageWith("There never was a new prince who has disarmed his subjects;");
    // A short sentence before one too long to share a card with keeps a card of its own (which the
    // review may join to the card before or after) rather than being left out.
    passageWith("Which knowledge is useful in two ways.");
    expect(all).toContain("and in all this to take the greatest care. Which knowledge is useful in two ways. Firstly, he learns to know his country");
  });

  it("keeps four of the ten sentences longer than a card: one whole, three cut at a clause end", () => {
    // Chapter XV's list of qualities, which the chapter goes on to call "all the above qualities", whole
    // on a card of its own (890 characters).
    const qualities = passageWith("one is reputed liberal, another miserly, using a Tuscan term");
    expect(qualities.startsWith("Therefore, putting on one side imaginary things concerning a prince")).toBe(true);
    expect(qualities.endsWith("one grave, another frivolous; one religious, another unbelieving, and the like.")).toBe(true);
    expect(labelOf("one is reputed liberal, another miserly")).toMatch(/^Chapter XV · /);
    // The dedication's sentence, cut before "which work…".
    expect(passageWith("And although I may consider this work unworthy of your countenance")).toMatch(/and with so many troubles and dangers;$/);
    expect(passageWith("which work I have not embellished with swelling or magnificent words")).toMatch(/^which work I have not embellished/);
    // Chapter III's, cut where it quotes the wise ones of the time.
    expect(passageWith("nor did that ever please them which is forever in the mouths of the wise ones of our time:—")).toMatch(/our time:—$/);
    expect(passageWith("Let us enjoy the benefits of the time—but rather the benefits of their own valour and prudence")).toMatch(/^Let us enjoy/);
    // Chapter XIX's conclusion, which the next paragraph takes up.
    expect(passageWith("I do not wish to discuss Heliogabalus, Macrinus, or Julian")).toMatch(/that is soon done;$/);
    expect(passageWith("none of these princes have armies that are veterans")).toMatch(/because the people are the more powerful\.$/);
    expect(all).toContain("because the people are the more powerful. From the above I have excepted the Turk");
  });

  it("keeps every passage whole: balanced quotation marks, complete sentences, no repeats", () => {
    for (const text of texts) {
      expect(count(text, /“/g), text.slice(0, 60)).toBe(count(text, /”/g));
      expect(text.length).toBeGreaterThanOrEqual(30);
      expect(text.length).toBeLessThanOrEqual(900);
      expect(text, text.slice(0, 60)).toMatch(/(?:[.!?…—;:])['"’”)]*$/);
      expect(text, text.slice(0, 60)).not.toMatch(/_|\{|\}|\*/);
    }
    // Only Chapter XV's list is longer than a card (the review never joins a card that long), and a
    // card opens on a small letter only where a sentence is cut before one.
    expect(texts.filter((text) => text.length > 650).map((text) => text.slice(0, 40))).toEqual(["Therefore, putting on one side imaginary"]);
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).map((text) => text.slice(0, 40))).toEqual([
      "which work I have not embellished with s",
      "none of these princes have armies that a",
    ]);
    expect(new Set(texts).size).toBe(texts.length);
  });
});

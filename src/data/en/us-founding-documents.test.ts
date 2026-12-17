// The Federalist Papers & U.S. Founding Documents (the Declaration, the Articles of Confederation, the
// Constitution, the Federalist Papers and the amendments): checks the built book file directly
// (public/books/us-founding-documents.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=us-founding-documents --no-catalog
// The boundary review may merge neighbouring passages of a section, joining them as their cut parted them
// (with a line break before a line set on its own, else with a space), up to 650 characters; the checks hold before and after
// it (checked against a simulated merge of every boundary it may merge).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/us-founding-documents.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/en/us-founding-documents.mjs", import.meta.url), "utf8");
const federalist = readFileSync(new URL("../../../scripts/works/en/_federalist.mjs", import.meta.url), "utf8");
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
const bookOf = (needle: string) => book.books[book.sections[book.passages.find(([, , text]) => text.includes(needle))![0]][0]];
const labelOf = (needle: string) => labels[book.passages.find(([, , text]) => text.includes(needle))![0]];
/** The labels of one book's sections, in order. */
const labelsOf = (title: string) => book.sections.filter(([b]) => book.books[b] === title).map(([, label]) => label);
/** The texts of one book's passages, in order. */
const textsOf = (title: string) => book.passages.filter(([section]) => book.books[book.sections[section][0]] === title).map(([, , text]) => text);
/** The first passage of a book's section, which the review can only lengthen at its end. */
const firstOf = (title: string, label: string) =>
  book.passages.find(([section]) => book.books[book.sections[section][0]] === title && labels[section] === label)![2];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI", "XXVII"];

const BOOKS = ["The Declaration of Independence", "The Articles of Confederation", "The Constitution", "The Federalist Papers", "The Amendments"];

/**
 * The documents' sentences too long for a card that are kept whole, each on a card of its own (at most
 * 900 characters): none can be cut at a clause end before a capital.
 */
const WHOLE = [
  "We, therefore, the Representatives of the", // the Declaration
  "Whereas the Delegates of the United State", // the Articles' preamble
  "The better to secure and perpetuate mutua", // Article IV
  "No vessels of war shall be kept up in tim", // Article VI
  "The united states, in congress assembled,", // Article IX: "…shall never engage in a war"
  "The congress of the united states shall h", // Article IX
  "The judicial Power shall extend to all Ca", // the Constitution, Article III, Section 2
];
/** Where a document's sentence longer than 900 characters is cut at a clause end before a small letter. */
const CLAUSES = [
  "nor shall any state grant commissions to any ships", // Article VI
  "of establishing rules for deciding, in all cases", // Article IX, from here on
  "but if they cannot agree, congress shall name three persons",
  "and if either party shall neglect to attend at the day appointed",
  "and if any of the parties shall refuse to submit",
  "provided that every commissioner, before he sits in judgment",
  "establishing and regulating post-offices from one state to another",
  "to ascertain the necessary sums of money to be raised",
  "and thereupon the legislature of each state shall appoint",
  "but if the united states, in congress assembled, shall, on consideration",
  "the President of the Senate shall, in the presence of the Senate", // Amendment XII
];
/** The essays' one sentence longer than a card kept whole: it has no clause end to cut at (No. 40). */
const ESSAYS_WHOLE = ["Had the convention, under all these impre"];
/** Where an essay's sentence longer than a card is cut at a clause end before a small letter. */
const ESSAYS_CLAUSES = [
  "yet I am willing here to allow, in its full extent", // No. 32
  "and whereas experience hath evinced", // No. 40
  "and that finally, if they had violated both their powers", // No. 40
  "that as, from the natural feebleness of the judiciary", // No. 78
  "that the Supreme Court will possess an appellate jurisdiction", // No. 81
  "in the prevention of extensive military establishments", // No. 85
];

describe("The Federalist Papers & U.S. Founding Documents (us-founding-documents)", () => {
  it("is five books, in the order they were written", () => {
    expect(book.id).toBe("us-founding-documents");
    expect(book.books).toEqual(BOOKS);
    // 4,464 before the review; merging every boundary it may merge would leave about 2,350.
    expect(texts.length).toBeGreaterThan(2280);
    expect(texts.length).toBeLessThan(4600);
    // The documents alone are under 250 cards (222 before the review), the essays the rest.
    const documents = BOOKS.filter((title) => title !== "The Federalist Papers").flatMap(textsOf);
    expect(documents.length).toBeGreaterThan(110);
    expect(documents.length).toBeLessThan(240);
    expect(textsOf("The Federalist Papers").length).toBeGreaterThan(2100);
  });

  it("has the catalog metadata the English interface shows", () => {
    // The essays make about 95% of the cards, so the title and the author line name them first; the
    // amendments were proposed by the Congress of the United States.
    expect(meta("title")).toBe("The Federalist Papers & U.S. Founding Documents");
    expect(meta("language")).toBe("en");
    expect(meta("author")).toBe("Hamilton, Madison & Jay; Continental Congress, Constitutional Convention & U.S. Congress");
    expect(meta("category")).toBe("history-documents");
    expect(meta("yearLabel")).toBe("1776–1992");
    expect(meta("description")).toMatch(/^All eighty-five Federalist Papers, with the Declaration, .* in the order they were written\.$/);
    // The documents are the National Archives' transcriptions, each pinned by its hash; the essays Gutenberg's #1404.
    for (const page of ["founding-docs/declaration-transcript", "milestone-documents/articles-of-confederation", "founding-docs/constitution-transcript", "founding-docs/bill-of-rights-transcript", "founding-docs/amendments-11-27"]) {
      expect(source, page).toContain(`\${ARCHIVES}/${page}`);
    }
    expect(source.match(/^  \w+: "[0-9a-f]{64}",$/gm)).toHaveLength(5);
    expect(federalist).toContain("gutenberg: 1404,");
  });

  it("cites each document by its own divisions, in order", () => {
    expect(labelsOf("The Declaration of Independence")).toEqual(["In Congress, July 4, 1776"]);
    expect(labelsOf("The Articles of Confederation")).toEqual(["Preamble", ...ROMAN.slice(0, 13).map((n) => `Article ${n}`), "Ratification"]);
    const constitution = labelsOf("The Constitution");
    expect(constitution).toHaveLength(26);
    expect(constitution.slice(0, 3)).toEqual(["Preamble", "Article I · Section 1", "Article I · Section 2"]);
    expect(constitution).toContain("Article I · Section 10");
    expect(constitution).toContain("Article IV · Section 4");
    expect(constitution.slice(-4)).toEqual(["Article V", "Article VI", "Article VII", "Closing Endorsement"]);
    expect(labelsOf("The Amendments")).toEqual(ROMAN.map((n) => `Amendment ${n}`));
    expect(labels).toHaveLength(154);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("cites each Federalist paper by its number and title", () => {
    const papers = labelsOf("The Federalist Papers");
    expect(papers).toHaveLength(85);
    papers.forEach((label, i) => expect(label).toMatch(new RegExp(`^No\\. ${i + 1} · [A-Z]`)));
    expect(papers[0]).toBe("No. 1 · General Introduction");
    expect(papers[9]).toBe("No. 10 · The Same Subject Continued");
    expect(papers[44]).toBe("No. 45 · The Alleged Danger from the Powers of the Union to the State Governments Considered");
    expect(papers[50]).toBe("No. 51 · The Structure of the Government Must Furnish the Proper Checks and Balances Between the Different Departments");
    expect(papers[77]).toBe("No. 78 · The Judiciary Department");
    expect(papers[84]).toBe("No. 85 · Concluding Remarks");
    // Each opens on its salutation, which is in no other passage.
    for (const label of papers) expect(firstOf("The Federalist Papers", label), label).toMatch(/^To the People of the State of New York[:.]/);
    expect(count(all, /To the People of the State of New York/g)).toBe(85);
  });

  it("opens on the Declaration's first words and closes on the twenty-seventh amendment", () => {
    expect(texts[0].startsWith("When in the Course of human events, it becomes necessary for one people to dissolve the political bands")).toBe(true);
    expect(
      ` ${texts.at(-1)}`.endsWith(
        " No law, varying the compensation for the services of the Senators and Representatives, shall take effect, until an election of Representatives shall have intervened.",
      ),
    ).toBe(true);
    expect(firstOf("The Articles of Confederation", "Preamble")).toMatch(/^To all to whom these Presents shall come/);
    expect(textsOf("The Constitution")[0]).toMatch(/^We the People of the United States, in Order to form a more perfect Union/);
    expect(textsOf("The Federalist Papers")[0]).toMatch(/^To the People of the State of New York: AFTER an unequivocal experience/);
    expect(textsOf("The Federalist Papers").at(-1)).toMatch(/are enemies to a general national government in every possible shape\.$/);
    expect(textsOf("The Amendments")[0]).toMatch(/^Congress shall make no law respecting an establishment of religion/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps the transcriptions' spelling, and leaves out the signers and the Archives' additions", () => {
    passageWith("and accordingly all experience hath shewn, that mankind are more disposed to suffer");
    passageWith("Nor have We been wanting in attentions to our Brittish brethren.");
    passageWith("The House of Representatives shall chuse their Speaker and other Officers;");
    passageWith("The Stile of this confederacy shall be, “The United States of America.”");
    // The Declaration's title line, set as its heading, and the signers' names.
    expect(all).not.toContain("The unanimous Declaration of the thirteen united States of America");
    for (const signer of ["Button Gwinnett", "Thomas Jefferson", "G°. Washington", "Presidt", "Gunning Bedford", "Dan of St Thos. Jenifer"]) expect(all, signer).not.toContain(signer);
    // The Archives' notes, dates, asterisks and brackets; the words in the brackets stay.
    for (const note of ["Passed by Congress", "Ratified", "Superseded", "Changed by section", "Note:", "Transcription", "*", "[", "]"]) expect(all, note).not.toContain(note);
    passageWith("And if the House of Representatives shall not choose a President whenever the right of choice shall devolve upon them");
    // Not the 1789 Joint Resolution's preamble or its articles ("Article the third…").
    expect(all).not.toMatch(/THE Conventions of a number of the States|Article the (?:first|second|third)/);
  });

  it("moves the Articles' numbers into the labels and mends two slips of the transcription", () => {
    expect(all).not.toMatch(/Article [IVX]+\. [A-Z]/);
    expect(labelOf("The Stile of this confederacy")).toBe("Article I");
    expect(labelOf("Canada acceding to this confederation")).toBe("Article XI");
    expect(labelOf("And Whereas it hath pleased the Great Governor of the World")).toBe("Ratification");
    expect(all).not.toContain("con-firmed");
    passageWith("unless such alteration be agreed to in a congress of the united states, and be afterwards confirmed by the legislatures of every state.");
    passageWith("“well and truly to hear and determine the matter in question, according to the best of his judgment, without favour, affection, or hope of reward:” provided, also,");
    // The transcriptions' "--" and " - " read as dashes.
    passageWith("except in the cases mentioned in the sixth article — of sending and receiving ambassadors — entering into treaties and alliances");
    passageWith("the pursuit of Happiness.—That to secure these rights, Governments are instituted among Men");
    expect(all).not.toMatch(/--| - /);
  });

  it("keeps the closing endorsement, Article II's lead-in and Article I's last power on their lines", () => {
    expect(labelOf("The Word, \"the,\" being interlined")).toBe("Closing Endorsement");
    passageWith(
      "Attest William Jackson Secretary\ndone in Convention by the Unanimous Consent of the States present the Seventeenth Day of September in the Year of our Lord one thousand seven hundred and Eighty seven",
    );
    expect(` ${all}`).toContain(" Attest William Jackson Secretary\n");
    passageWith("together with the Vice President, chosen for the same Term, be elected, as follows\nEach State shall appoint, in such Manner as the Legislature thereof may direct");
    passageWith("and other needful Buildings;—");
    passageWith("And To make all Laws which shall be necessary and proper for carrying into Execution the foregoing Powers");
    expect(all).not.toContain("Buildings;—And");
    // No other line breaks in the documents, and none at either end of a card.
    for (const title of BOOKS.filter((t) => t !== "The Federalist Papers")) expect(count(textsOf(title).join(" "), /\n/g), title).toBe(title === "The Constitution" ? 2 : 0);
    for (const text of texts) expect(text, text.slice(0, 60)).toBe(text.trim());
  });

  it("puts each amendment's sections together, so a repeated enforcement section shares a card", () => {
    for (const [first, enforcement] of [
      ["Neither slavery nor involuntary servitude", "subject to their jurisdiction. Congress shall have power to enforce this article by appropriate legislation."],
      ["The right of citizens of the United States to vote shall not be denied or abridged by the United States or by any State on account of race", "previous condition of servitude— The Congress shall have power to enforce"],
      ["by reason of failure to pay any poll tax or other tax.", "or other tax. The Congress shall have power to enforce this article"],
      ["who are eighteen years of age or older", "on account of age. The Congress shall have power to enforce this article"],
    ]) {
      expect(passageWith(first), first).toContain(enforcement);
    }
    expect(all).not.toMatch(/\bSection \d+\. [A-Z]/);
    expect(count(all, /shall have power to enforce this article by appropriate legislation\./g)).toBe(6);
  });

  it("keeps every document's sentence: whole on a longer card, or cut at its clauses", () => {
    // The long cards are exactly the sentences kept whole (the review never joins a card that long):
    // the documents', and one of the essays' (see the next test).
    expect(texts.filter((text) => text.length > 650).map((text) => text.slice(0, 41))).toEqual([...WHOLE, ...ESSAYS_WHOLE]);
    for (const text of texts) expect(text.length, text.slice(0, 60)).toBeLessThanOrEqual(900);
    // A card opens on a small letter only where a document's sentence over 900 characters, or one of
    // the essays' sentences longer than a card, is cut at a clause end.
    const lower = texts.filter((text) => /^\p{Ll}/u.test(text));
    for (const text of lower) expect([...CLAUSES, ...ESSAYS_CLAUSES].some((start) => text.startsWith(start)), text.slice(0, 60)).toBe(true);
    for (const start of [...CLAUSES, ...ESSAYS_CLAUSES]) expect(` ${all}`, start).toContain(` ${start}`);
    // Article V of the Constitution, one sentence of 837 characters, is cut before its capital "Provided".
    passageWith("as the one or the other Mode of Ratification may be proposed by the Congress;");
    expect(firstOf("The Constitution", "Article V")).toMatch(/^The Congress, whenever two thirds of both Houses shall deem it necessary/);
    expect(` ${all}`).toContain(" Provided that no Amendment which may be made prior to the Year One thousand eight hundred and eight");
  });

  it("keeps the essays' text: their particulars, variant readings, ordinals and the No. 44 line", () => {
    expect(labelOf("By a faction, I understand a number of citizens")).toBe("No. 10 · The Same Subject Continued");
    expect(labelOf("If men were angels, no government would be necessary.")).toMatch(/^No\. 51 · /);
    expect(labelOf("Energy in the Executive is a leading character in the definition of good government.")).toMatch(/^No\. 70 · /);
    expect(bookOf("Ambition must be made to counteract ambition.")).toBe("The Federalist Papers");
    // No. 1's six particulars, each on a line of its own after the sentence that introduces them.
    passageWith(
      "to discuss the following interesting particulars:\nTHE UTILITY OF THE UNION TO YOUR POLITICAL PROSPERITY\nTHE INSUFFICIENCY OF THE PRESENT CONFEDERATION TO PRESERVE THAT UNION\n",
    );
    passageWith("\nITS ANALOGY TO YOUR OWN STATE CONSTITUTION\nand lastly, THE ADDITIONAL SECURITY WHICH ITS ADOPTION WILL AFFORD");
    expect(count(textsOf("The Federalist Papers").join(" "), /\n/g)).toBe(6);
    // The first of each pair of variant readings, without its parentheses or marker; not the second.
    passageWith("I have now gone through the examination of such of the powers proposed to be vested in the United States");
    passageWith("The observations made on the subject of taxation apply with greater force to the case of the militia.");
    passageWith("But one of the weightiest objections to a plurality in the Executive");
    passageWith("The right of nomination would produce all the good, without the ill.");
    passageWith("It unites in an eminent degree all the advantages, the union of which was to be wished for.");
    for (const second of ["the examination of those powers proposed to be conferred", "With regard to the regulation of the militia, there are scarcely", "good of that of appointment", "(E1)", "Two versions of", "substitute \"desired\""]) {
      expect(all, second).not.toContain(second);
    }
    // An enumeration's ordinal stays with its point.
    passageWith("First. As to the mode of appointing the judges;");
    passageWith("the following different objects: 1. Security against foreign danger; 2. Regulation of the intercourse with foreign nations;");
    for (const text of texts) expect(text, text.slice(-60)).not.toMatch(/(?:^|\s)(?:First|Second|Third|Fourth|Fifth|Sixth|\d)\.$/);
    // A wrapped line starting "produced by" is not taken for the producers' credit (stripGutenbergBoilerplate).
    passageWith("every subsequent interference being naturally produced by the effects of the preceding.");
    // No signature, header, footnote or anchor.
    expect(all).not.toMatch(/PUBLIUS|HAMILTON|MADISON, with|For the Independent Journal|From the New York Packet|McLEAN|\(\d{1,2}\)|Recherches philosophiques|Vide /);
  });

  it("drops the words No. 39 prints twice, the first time broken off", () => {
    expect(all).not.toContain("majority, and principles.");
    expect(count(all, /In requiring more than a majority/g)).toBe(1);
    expect(` ${all}`).toContain(
      " The mode provided by the plan of the convention is not founded on either of these principles. In requiring more than a majority, and particularly in computing the proportion by STATES",
    );
  });

  it("keeps nine of the essays' sentences longer than a card: cut at a clause end, or whole", () => {
    // Cut before an ordinal, at no cost (No. 40, No. 80).
    expect(passageWith("From these two acts, it appears, 1st, that the object of the convention")).toMatch(/the recommendatory act from Annapolis;$/);
    expect(passageWith("4th, that the alterations and provisions were to be reported to Congress")).toMatch(/^4th, /);
    expect(passageWith("1st, to all those which arise out of the laws of the United States")).toMatch(/3d, to all those in which the United States are a party;$/);
    expect(passageWith("4th, to all those which involve the PEACE of the CONFEDERACY")).toMatch(/^4th, /);
    // No. 32 opens on its first sentence, not on its salutation alone.
    expect(firstOf("The Federalist Papers", "No. 32 · The Same Subject Continued")).toMatch(/^To the People of the State of New York: ALTHOUGH I am of opinion/);
    expect(texts).not.toContain("To the People of the State of New York:");
    // No. 40: the recommendatory act of Congress, which the paper goes on to construe.
    expect(passageWith("The recommendatory act of Congress is in the words following:")).toMatch(/and of the legislatures of the several States;"$/);
    passageWith("and whereas experience hath evinced, that there are defects in the present Confederation;");
    // No. 78: "the citadel of the public justice and the public security".
    passageWith("And it proves, in the last place, that as liberty can have nothing to fear from the judiciary alone");
    passageWith("and, in a great measure, as the citadel of the public justice and the public security.");
    // No. 85: the securities the Union gives.
    passageWith("The additional securities to republican government, to liberty and to property");
    passageWith("and have occasioned an almost universal prostration of morals.");
  });

  it("keeps every passage whole: balanced quotation marks, complete sentences, no repeats", () => {
    for (const text of texts) {
      expect(count(text, /“/g), text.slice(0, 60)).toBe(count(text, /”/g));
      expect(count(text, /"/g) % 2, text.slice(0, 60)).toBe(0);
      expect(text.length).toBeGreaterThanOrEqual(25);
      expect(text, text.slice(-60)).toMatch(/(?:[.!?…—;:]|,)['"’”)]*$/);
      expect(text, text.slice(0, 60)).not.toMatch(/_|\{|\}|\*|[\uE000-\uF8FF\u2060]/);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });
});

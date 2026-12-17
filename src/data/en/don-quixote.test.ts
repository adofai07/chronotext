// Don Quixote (Cervantes, tr. John Ormsby; Project Gutenberg #996): checks the built book file directly
// (public/books/don-quixote.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=don-quixote --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a section
// with a space, up to 650 characters (MERGED_MAX), dropping the quotation marks a cut between them added.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/don-quixote.json", import.meta.url), "utf8")) as CompactWork;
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
const labelOf = (needle: string) => {
  passageWith(needle);
  return labels[book.passages.find(([, , text]) => text.includes(needle))![0]];
};
/** Where the cutter (scripts/works/en/_gutenberg-novel.mjs) may end a passage inside a sentence. */
const CLAUSE_END = /[;:,—][”’]*$/;

const NUMERALS: Array<[number, string]> = [[50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
const roman = (n: number) =>
  NUMERALS.reduce((out, [value, numeral]) => {
    let s = out;
    while (n >= value) {
      s += numeral;
      n -= value;
    }
    return s;
  }, "");
const chapters = (part: string, n: number) => Array.from({ length: n }, (_, i) => `Part ${part} · Chapter ${roman(i + 1)}`);

describe("Don Quixote (don-quixote)", () => {
  it("is one book of about 6,850 passages before the review", () => {
    expect(book.id).toBe("don-quixote");
    expect(book.books).toEqual(["Don Quixote"]);
    // 6,839 from grouping; merging every boundary the review may merge would leave 4,494.
    expect(texts.length).toBeGreaterThanOrEqual(4494);
    expect(texts.length).toBeLessThan(7000);
  });

  it("has its catalog metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/don-quixote.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("Don Quixote");
    expect(field("author")).toBe("Miguel de Cervantes · tr. John Ormsby");
    expect(field("language")).toBe("en");
    expect(field("category")).toBe("novels");
    expect(field("yearLabel")).toBe("1605 / 1615");
    expect(field("description")).toMatch(/^[A-Z].+\.$/);
    expect(meta).not.toMatch(/englishTitle|credit|format/);
    // Both parts come from #996, the corrected Ormsby text.
    expect(source).toContain("gutenberg: 996,");
  });

  it("cites Part I, Chapters I–LII and Part II, Chapters I–LXXIV, in order", () => {
    expect(labels).toEqual([...chapters("I", 52), ...chapters("II", 74)]);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
    expect(labelOf("At this point they came in sight of thirty or forty windmills")).toBe("Part I · Chapter VIII");
    expect(labelOf("so he determined to ask the duke and duchess to permit him to take his departure for Saragossa")).toBe("Part II · Chapter LII");
  });

  it("runs from the village of La Mancha to Cide Hamete's farewell, Part I closing on its own last line", () => {
    expect(texts[0]).toMatch(/^In a village of La Mancha, the name of which I have no desire to call to mind, there lived not long since/);
    expect(texts.at(-1)).toMatch(/thanks to that of my true Don Quixote, are even now tottering, and doubtless doomed to fall for ever\. Farewell\.”$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // Part I ends with the Academicians' verses and Cervantes's line from Ariosto; Part II starts on its first chapter.
    const partTwo = labels.indexOf("Part II · Chapter I");
    const firstOfPartTwo = book.passages.findIndex(([section]) => section >= partTwo);
    expect(texts[firstOfPartTwo - 1]).toMatch(/“Forse altro cantera con miglior plettro\.”$/);
    expect(texts[firstOfPartTwo]).toMatch(/^Cide Hamete Benengeli, in the Second Part of this history, and third sally of Don Quixote/);
    passageWith("The scatterbrain that gave La Mancha more Rich spoils than Jason’s");
    passageWith("Here Dulcinea lies. Plump was she and robust:");
  });

  it("leaves out the front matter of both parts and the edition's engravings", () => {
    for (const left of [
      "Ebook Editor",
      "It was with considerable reluctance that I abandoned", // Ormsby's introduction
      "Idle reader: thou mayest believe me without any oath", // the Author's Preface to Part I
      "If to be welcomed by the good", // the commendatory verses
      "In belief of the good reception and honours", // the dedication of Part I
      "God bless me, gentle (or it may be plebeian) reader", // the Author's Preface to Part II
      "These days past, when sending Your Excellency my plays", // the dedication of Part II
      "Volume II",
      ".jpg",
      "Full Size",
    ]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps headings off the cards", () => {
    // Chapter headings and titles, the titles of the songs and letters, and the Academicians' headings.
    expect(all).not.toMatch(/\bCHAPTER\b|\bSONNET\b|\bEPITAPH\b|\bGLOSS\b|ACADEMICIAN|HOC SCRIPSERUNT|THE LAY OF CHRYSOSTOM|ANTONIO’S BALLAD|LETTER TO/);
    expect(all).not.toContain("WHICH TREATS OF THE CHARACTER AND PURSUITS");
    // Capitals inside the text stay: a book's title, a name a knight takes, letters' signatures.
    passageWith("with the title of THE INGENIOUS GENTLEMAN DON QUIXOTE OF LA MANCHA;");
    passageWith("you must say THE KNIGHT OF THE LIONS;");
    passageWith("Thy friend, DON QUIXOTE OF LA MANCHA.");
    // Two signatures without a full stop stay too, at the end of their letters.
    expect(passageWith("Thy husband, the governor, SANCHO PANZA")).toContain("From this castle, the 20th of July, 1614. Thy husband, the governor, SANCHO PANZA");
    expect(passageWith("Your friend, THE DUKE")).toContain("at four in the morning. Your friend, THE DUKE");
  });

  it("fixes the slips of #996 from #5921/#5946 and keeps Ormsby's spelling", () => {
    passageWith("entitled to the five hundred sueldos mulct;");
    passageWith("In fine, all the duennas smacked him");
    passageWith("suffer and be silent, for no");
    passageWith("At the same time he observed that the man who");
    passageWith("“Ask that of God, my son,” said Don Quixote; “and do thou lead on where thou wilt");
    passageWith("but they write curtly, ‘Don Paralipomenon of the Three Stars accomplished the adventure of the six monsters;’");
    passageWith("Because may be when they came");
    // Slips of both editions: the opening marks of speeches that go on after the words introducing them,
    // and Sancho's proverb in single marks, as he quotes his proverbs in his next reply.
    passageWith("“Thou hast said well and hit the point,” answered Don Quixote; “and so I recall the oath");
    passageWith("“And so, lord of my soul,” continued Sancho, “as I have said, this shepherd");
    passageWith("“They commonly give them,” said the curate, “some simple benefice");
    passageWith("“Well, well, Señor Don Quixote,” said the duchess, “it is nearly supper-time");
    passageWith("“Nay,” said Sancho, “‘the good governor should have a broken leg and keep at home;’ it would be a nice thing");
    // A speech's marks are doubled only where it quotes words in the same marks (Marcela's "“I love thee…”").
    expect(texts.filter((text) => /““|””/.test(text))).toEqual([passageWith("thou must love me though I be ugly.””")]);
    // The dash before a song, which #996 sets as a hyphen at the end of a line.
    passageWith("as our great Castilian poet says, that—");
    passageWith("was inscribed on the trophy of Roland’s armour—");
    expect(all).not.toMatch(/[a-z,]-(?:\s|$)/);
    // #996's modern spellings go back to Ormsby's.
    expect(all).not.toMatch(/\bsomeone\b|\bnotebook\b|\bmountainside\b|\billfavoured\b|\bCid Hamete\b/i);
    expect(count(all, /\bsome one\b/g)).toBe(46);
    expect(count(all, /\bCide Hamete\b/g)).toBe(37);
    passageWith("not to say anything to any one, or to those who are with us");
    passageWith("or any one of the innumerable progeny of Amadis of Gaul");
    passageWith("nor has any one of my family ever had it");
    // The accents that #5921/#5946 strip.
    for (const name of ["Doña Rodriguez", "Don Álvaro Tarfe", "Clavileño", "the Peña de Francia", "Almodóvar"]) expect(all, name).toContain(name);
    // The letter to Dulcinea closes on its two lines, each reopening the quotation.
    expect(passageWith("“Thine till death,")).toContain("“The Knight of the Rueful Countenance.”");
  });

  it("keeps every sentence, cutting the ones longer than a card at their clauses", () => {
    // 354 of Ormsby's sentences are longer than a card; none is left out. The giant Caraculiambro's
    // sentence is cut before the words the giant is to say (joined again, without the marks the cut added).
    expect(passageWith("will it not be well to have some one I may send him to as a present")).toMatch(/in a humble, submissive voice say,(?:”$| ‘I am the giant Caraculiambro)/);
    expect(passageWith("I am the giant Caraculiambro, lord of the island of Malindrania")).toMatch(/(?:^“|voice say, )‘I am the giant Caraculiambro/);
    // A cut leaves a passage opening in lower case only after one ending on a clause.
    const lower = texts.map((text, i) => [text, texts[i - 1]] as const).filter(([text]) => /^[“‘]*\p{Ll}/u.test(text) && !/^[’'](?:tis|twas|twill)/i.test(text));
    for (const [text, before] of lower) expect(before, text.slice(0, 60)).toMatch(CLAUSE_END);
    expect(lower.length).toBeGreaterThan(100);
    expect(lower.length).toBeLessThan(400);
    expect(count(all, /\u2060/g)).toBe(0); // the cutter's stand-in for a space
    // Every word of the 126 chapters: about 398,000.
    const words = all.split(/\s+/).length;
    expect(words).toBeGreaterThan(397000);
    expect(words).toBeLessThan(399000);
  });

  it("closes and reopens a speech wherever a cut leaves a passage inside it", () => {
    // Sancho's plea in Part I, Chapter XX is one sentence of one speech: each passage it is cut into is a
    // quotation of its own, or, joined by the review, runs on without the marks the cut added.
    const plea = ["perishes in it;", "so it is not right to tempt God", "I left home and wife and children", "for God’s sake, master mine"].map(passageWith);
    expect(plea[0]).toMatch(/he who seeks danger perishes in it;(?:”$| so it is not right)/);
    expect(plea[1]).toMatch(/(?:^“|perishes in it; )so it is not right to tempt God.*(?:will take it\.”$|will take it\. I left home)/);
    expect(plea[2]).toMatch(/(?:^“|will take it\. )I left home and wife and children.*(?:from human reach:”$|from human reach: for God’s sake)/);
    expect(plea[3]).toMatch(/(?:^“|from human reach: )for God’s sake, master mine/);
    // The canon's speech in Part I, Chapter XLVIII, cut after "won the Holy Sepulchre,".
    expect(passageWith("won the Holy Sepulchre,")).toMatch(/won the Holy Sepulchre,(?:”$| like Godfrey of Bouillon)/);
    expect(passageWith("like Godfrey of Bouillon, there being years innumerable")).toMatch(/(?:^“|Holy Sepulchre, )like Godfrey of Bouillon/);
    // A quotation inside a speech is closed and reopened with it: Montesinos's words, as Don Quixote tells them.
    expect(passageWith("and wish I was a Fucar to remedy them")).toMatch(/(?:^“‘|her distresses, )and wish I was a Fucar/);
    // After a passage ending on a clause and a ”, a passage opening in lower case is the narration after a
    // speech, never the rest of one: the source closes it there ("…with my sword;” and so saying he…).
    const after = texts.filter((text, i) => i > 0 && /[,;:]”$/.test(texts[i - 1]) && /^\p{Ll}/u.test(text));
    for (const text of after) expect(text).toMatch(/^and (?:so saying|forthwith|with this|then)\b/);
    expect(after.length).toBeLessThanOrEqual(5);
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(text, text).not.toMatch(/<[a-z/]|&[a-z#0-9]+;|_|\*|\[|\]|\{|\}|--|\s{2}|^\s|\s$/);
      expect(text.length).toBeGreaterThanOrEqual(30);
      expect(text.length).toBeLessThanOrEqual(650);
    }
    expect(new Set(texts).size).toBe(texts.length);
    // A passage ends a sentence or, where a long one is cut, a clause; three end on a signature or a song's lead-in.
    const open = texts.filter((text) => !/(?:[.!?…—;:,])[’”)]*$/.test(text));
    for (const text of open) expect(text).toMatch(/(?:SANCHO PANZA|THE DUKE|singing this)$/);
    expect(open.length).toBeLessThanOrEqual(3);
  });
});

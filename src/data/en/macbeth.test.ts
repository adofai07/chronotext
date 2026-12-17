// Macbeth (William Shakespeare, the PG Shakespeare Team's text, Gutenberg #1533): checks the built book
// file directly (public/books/macbeth.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=macbeth --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a scene
// with a line break, up to 650 characters (MERGED_MAX).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/macbeth.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/en/macbeth.mjs", import.meta.url), "utf8");
const meta = (key: string) => source.match(new RegExp(`^  ${key}: "([^"]*)",$`, "m"))?.[1];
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
/** The speaker groupPlayLines writes before the first line of each speech on a card ("LADY MACBETH. "). */
const SPEAKER = /^([A-Z][A-Z’']*(?:(?:, | and | )[A-Z][A-Z’']*)*)\. /gm;

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
/** Scenes per act in the Folio's division, as the Contents list them. */
const SCENES = [7, 4, 6, 3, 8].flatMap((scenes, act) => ROMAN.slice(0, scenes).map((scene) => `Act ${ROMAN[act]}, Scene ${scene}`));

describe("Macbeth (macbeth)", () => {
  it("is one book of about 390 passages before the review", () => {
    expect(book.id).toBe("macbeth");
    expect(book.books).toEqual(["Macbeth"]);
    // 385 from groupPlayLines; merging every boundary the review may merge would leave 198.
    expect(texts.length).toBeGreaterThanOrEqual(198);
    expect(texts.length).toBeLessThan(420);
  });

  it("has its catalog metadata", () => {
    expect(meta("title")).toBe("Macbeth");
    expect(meta("author")).toBe("William Shakespeare");
    expect(meta("language")).toBe("en");
    expect(meta("category")).toBe("plays-epics");
    expect(meta("yearLabel")).toBe("c. 1606");
    expect(meta("description")).toMatch(/^The complete play, .+\.$/);
    expect(source).toMatch(/gutenberg: 1533, kind: "play"/);
  });

  it("cites all twenty-eight scenes, Act I, Scene I to Act V, Scene VIII, in order", () => {
    expect(labels).toEqual(SCENES);
    expect(book.passages.every(([section], i) => i === 0 || section >= book.passages[i - 1][0])).toBe(true);
  });

  it("runs from the Witches' first words to Malcolm's last, without the Contents or the Dramatis Personae", () => {
    expect(texts[0]).toMatch(/^FIRST WITCH\. When shall we three meet again\?\nIn thunder, lightning, or in rain\?/);
    expect(texts.at(-1)).toMatch(/MALCOLM\. So thanks to all at once, and to each one,\nWhom we invite to see us crown’d at Scone\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    passageWith("ALL. Fair is foul, and foul is fair:\nHover through the fog and filthy air.");
    for (const left of ["Contents", "Dramatis", "Scene I. An open Place", "King of Scotland.\n", "General in the King’s Army", "Lords, Gentlemen, Officers", "SCENE:"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the speeches that go on after a stage direction", () => {
    // Lady Macbeth reads the letter, then speaks; the Messenger comes and goes; Macbeth enters.
    expect(passageWith("Glamis thou art, and Cawdor; and shalt be")).toMatch(/^LADY MACBETH\. Glamis thou art/);
    passageWith("LADY MACBETH. What is your tidings?\nMESSENGER. The King comes here tonight.");
    passageWith("He brings great news.\nThe raven himself is hoarse");
    passageWith("LADY MACBETH. Great Glamis, worthy Cawdor!");
    passageWith("She strike upon the bell. Get thee to bed.\nIs this a dagger which I see before me,");
    passageWith("MACBETH. To be thus is nothing,\nBut to be safely thus.");
    passageWith("MACBETH. What is this,\nThat rises like the issue of a king,");
    passageWith("FIRST MURDERER. What, you egg!\nYoung fry of treachery!");
    passageWith("Seyton!—I am sick at heart,");
    passageWith("I have liv’d long enough: my way of life");
    passageWith("There would have been a time for such a word.\nTomorrow, and tomorrow, and tomorrow,\nCreeps in this petty pace from day to day,");
    // A joint speech, and a line that opens with a direction's word.
    passageWith("MACBETH, LENNOX. What’s the matter?");
    passageWith("SIWARD. Enter, sir, the castle.");
  });

  it("leaves out every stage direction, inside a speech or between speeches", () => {
    expect(all).not.toMatch(/[[\]_{}]|^(?:Enter|Re-enter|Exit|Exeunt)\b(?!,)/m);
    for (const direction of ["Thunder", "Flourish", "Hautboys", "Knocking within", "Alarums", "Aside", "Apparition of", "Ghost of Banquo rises", "A banquet prepared", "Sennet"]) {
      expect(all, direction).not.toContain(direction);
    }
    // An aside's words stay.
    passageWith("MACBETH. Glamis, and Thane of Cawdor:\nThe greatest is behind.");
    passageWith("MACBETH. Two truths are told,");
  });

  it("names every speaker as the play does, at the start of every passage", () => {
    const speakers = new Set(texts.flatMap((text) => [...text.matchAll(SPEAKER)].map((m) => m[1])));
    expect([...speakers].sort()).toEqual(
      [
        "ALL", "ANGUS", "APPARITION", "BANQUO", "BOTH MURDERERS", "CAITHNESS", "DOCTOR", "DONALBAIN", "DUNCAN", "FIRST MURDERER",
        "FIRST WITCH", "FLEANCE", "GENTLEWOMAN", "HECATE", "LADY MACBETH", "LADY MACDUFF", "LENNOX", "LORD", "LORDS", "MACBETH",
        "MACBETH, LENNOX", "MACDUFF", "MALCOLM", "MENTEITH", "MESSENGER", "MURDERER", "OLD MAN", "PORTER", "ROSS", "SECOND MURDERER",
        "SECOND WITCH", "SERVANT", "SEYTON", "SIWARD", "SOLDIER", "SOLDIERS", "SON", "THIRD MURDERER", "THIRD WITCH", "YOUNG SIWARD",
      ].sort(),
    );
    for (const text of texts) expect(text, text).toMatch(/^[A-Z][A-Z’' ,]*\. \S/);
  });

  it("sets verse in its lines and prose as running text", () => {
    passageWith("PORTER. Here’s a knocking indeed! If a man were porter of hell gate, he should have old turning the key. Knock, knock, knock.");
    passageWith("LADY MACBETH. Out, damned spot! out, I say! One; two.");
    passageWith("Why, then ’tis time to do’t. Hell is murky! Fie, my lord, fie! a soldier, and afeard?");
    // The letter Lady Macbeth reads is prose, quoted over three cards; each card balances its marks.
    expect(passageWith("They met me in the day of success")).toMatch(/^LADY MACBETH\. “They met me in the day of success; and I have learned by the perfect’st report/);
    expect(passageWith("Lay it to thy heart, and farewell.")).toMatch(/^LADY MACBETH\. “This have I thought good to deliver thee/);
    // A verse line keeps its own line, and no card has an empty one or a private-use mark left from grouping.
    // The Witches' refrain, three times over; a repeated card joins a neighbour, so each is told apart.
    expect(count(all, /ALL\. Double, double, toil and trouble;\nFire, burn; and cauldron, bubble\./g)).toBe(3);
    expect(texts.filter((text) => /\n\n|\n | \n|^\s|\s$| {2}|\p{Co}/u.test(text))).toEqual([]);
  });

  it("keeps every word of the speeches, on whole and playable passages", () => {
    // 16,325 words besides the speakers' names: 1,276 more than the play kind kept when a speech ended at its first stage direction.
    const words = all.replace(SPEAKER, "").split(/\s+/).filter(Boolean).length;
    expect(words).toBeGreaterThan(16200);
    expect(words).toBeLessThan(16450);
    for (const text of texts) {
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(text.length, text).toBeGreaterThanOrEqual(30);
      expect(text.length, text).toBeLessThanOrEqual(650);
      expect(text, text).toMatch(/[.!?;:—,][’”)]*$/);
    }
    // A card ends inside a sentence only where a speech's sentence runs longer than a card (17 before the
    // review, which can only take endings away), and then at the end of a line of verse.
    expect(texts.filter((text) => !/[.!?—][’”)]*$/.test(text)).length).toBeLessThanOrEqual(17);
    expect(new Set(texts).size).toBe(texts.length);
  });
});

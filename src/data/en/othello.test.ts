// Othello (William Shakespeare, the PG Shakespeare Team's text, Gutenberg #1531): checks the built book
// file directly (public/books/othello.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=othello --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a scene
// with a line break, up to 650 characters (MERGED_MAX).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/othello.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/en/othello.mjs", import.meta.url), "utf8");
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
/** The speaker groupPlayLines writes before the first line of each speech on a card ("FIRST SENATOR. "). */
const SPEAKER = /^([A-Z][A-Z’']*(?:(?:, | and | )[A-Z][A-Z’']*)*)\. /gm;

const ROMAN = ["I", "II", "III", "IV", "V"];
/** Scenes per act, as the Contents list them. */
const SCENES = [3, 3, 4, 3, 2].flatMap((scenes, act) => ROMAN.slice(0, scenes).map((scene) => `Act ${ROMAN[act]}, Scene ${scene}`));

describe("Othello (othello)", () => {
  it("is one book of about 630 passages before the review", () => {
    expect(book.id).toBe("othello");
    expect(book.books).toEqual(["Othello"]);
    // 626 from groupPlayLines; merging every boundary the review may merge would leave 293.
    expect(texts.length).toBeGreaterThanOrEqual(293);
    expect(texts.length).toBeLessThan(680);
  });

  it("has its catalog metadata", () => {
    expect(meta("title")).toBe("Othello");
    expect(meta("author")).toBe("William Shakespeare");
    expect(meta("language")).toBe("en");
    expect(meta("category")).toBe("plays-epics");
    expect(meta("yearLabel")).toBe("c. 1604");
    expect(meta("description")).toMatch(/^The complete play, .+\.$/);
    expect(source).toMatch(/gutenberg: 1531, kind: "play"/);
  });

  it("cites all fifteen scenes, Act I, Scene I to Act V, Scene II, in order", () => {
    expect(labels).toEqual(SCENES);
    expect(book.passages.every(([section], i) => i === 0 || section >= book.passages[i - 1][0])).toBe(true);
  });

  it("runs from Roderigo's first words to Lodovico's last, without the Contents or the Dramatis Personae", () => {
    expect(texts[0]).toMatch(/^RODERIGO\. Tush, never tell me, I take it much unkindly\nThat thou, Iago, who hast had my purse,/);
    expect(texts.at(-1)).toMatch(/Myself will straight aboard, and to the state\nThis heavy act with heavy heart relate\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Contents", "Dramatis", "Scene I. Venice. A street", "DUKE OF VENICE", "a Senator of Venice and Desdemona’s father", "Seaport in Cyprus", "SCENE:"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the speeches that go on after a stage direction", () => {
    // Iago's drinking songs, each followed by more of his speech.
    passageWith("IAGO. Some wine, ho!\nAnd let me the cannikin clink, clink,\nAnd let me the cannikin clink, clink:\nA soldier’s a man,");
    passageWith("IAGO. Some wine, boys!");
    passageWith("Then take thine auld cloak about thee.\nSome wine, ho!");
    // Desdemona's Willow song, between her own words.
    passageWith("Her salt tears fell from her, and soften’d the stones;—\nLay by these:—\nSing willow, willow, willow.\nPrithee hie thee. He’ll come anon.");
    passageWith("Let nobody blame him, his scorn I approve,—\nNay, that’s not next. Hark! who is’t that knocks?");
    passageWith("If I court mo women, you’ll couch with mo men.\nSo get thee gone; good night. Mine eyes do itch;");
    // Othello kisses Desdemona and speaks on; the scene's last words are kept, however short.
    expect(passageWith("O, balmy breath, that dost almost persuade")).toMatch(/^OTHELLO\. O, balmy breath/);
    expect(passageWith("IAGO. I am your own for ever.")).toMatch(/IAGO\. I am your own for ever\.$/);
    // Joint speakers, and one heading the source gives without its full stop.
    passageWith("SECOND SENATOR. And mine two hundred:");
    passageWith("DUKE and SENATORS. Dead?");
  });

  it("leaves out every stage direction, and the offstage cries that no speaker heading claims", () => {
    expect(all).not.toMatch(/[[\]_{}]|^(?:Enter|Re-enter|Exit|Exeunt)\b(?!,)/m);
    for (const direction of ["Brabantio appears above", "sitting at a table", "Desdemona in bed asleep", "Within.", "Cry within", "Sings", "Kissing her", "Falls in a trance", "Smothers her", "Aside"]) {
      expect(all, direction).not.toContain(direction);
    }
    // "[_Within._] A sail, a sail, a sail!" and "[_Within._] A sail, a sail!"; the speeches answer them.
    expect(all).not.toMatch(/A sail, a sail/);
    passageWith("CASSIO. What noise?\nMESSENGER. The town is empty;");
    passageWith("Parted our fellowship. But, hark! a sail.");
    // An aside's words stay.
    passageWith("IAGO. He takes her by the palm. Ay, well said, whisper.");
  });

  it("names every speaker as the play does, at the start of every passage", () => {
    const speakers = new Set(texts.flatMap((text) => [...text.matchAll(SPEAKER)].map((m) => m[1])));
    expect([...speakers].sort()).toEqual(
      [
        "ALL", "BIANCA", "BRABANTIO", "CASSIO", "CLOWN", "DESDEMONA", "DUKE", "DUKE and SENATORS", "EMILIA", "FIRST GENTLEMAN", "FIRST MUSICIAN",
        "FIRST SENATOR", "GENTLEMEN", "GRATIANO", "HERALD", "IAGO", "LODOVICO", "MESSENGER", "MONTANO", "OFFICER", "OTHELLO", "RODERIGO",
        "SAILOR", "SECOND GENTLEMAN", "SECOND SENATOR", "THIRD GENTLEMAN",
      ].sort(),
    );
    for (const text of texts) expect(text, text).toMatch(/^[A-Z][A-Z’' ,]*(?: and [A-Z]+)?\. \S/);
  });

  it("sets verse in its lines and prose as running text", () => {
    // Iago's prose, wrapped in the source at "It cannot be that / Desdemona…", runs on in one line.
    passageWith("It cannot be that Desdemona should long continue her love to the Moor,—put money in thy purse,—nor he his to her.");
    passageWith("IAGO. Sir, there is especial commission come from Venice to depute Cassio in Othello’s place.");
    // A passage of prose ends with a sentence.
    expect(passageWith("Virtue! a fig!")).toMatch(/the power and corrigible authority of this lies in our wills\.$/);
    passageWith("IAGO. If the balance of our lives had not one scale of reason to poise another of sensuality, the blood and baseness");
    passageWith("OTHELLO. It is the cause, it is the cause, my soul,\nLet me not name it to you, you chaste stars!");
    expect(texts.filter((text) => /\n\n|\n | \n|^\s|\s$| {2}|\p{Co}/u.test(text))).toEqual([]);
  });

  it("keeps every word of the speeches, on whole and playable passages", () => {
    // 25,790 words besides the speakers' names: 1,073 more than the play kind kept when a speech ended at its first stage direction.
    const words = all.replace(SPEAKER, "").split(/\s+/).filter(Boolean).length;
    expect(words).toBeGreaterThan(25600);
    expect(words).toBeLessThan(25950);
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

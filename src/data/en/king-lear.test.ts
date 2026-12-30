// King Lear (William Shakespeare, the PG Shakespeare Team's text, Gutenberg #1532): checks the built book
// file directly (public/books/king-lear.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=king-lear --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a scene
// with a line break, up to 650 characters (MERGED_MAX).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/king-lear.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/en/king-lear.mjs", import.meta.url), "utf8");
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
/** The speaker groupPlayLines writes before the first line of each speech on a card ("GLOUCESTER. "). */
const SPEAKER = /^([A-Z][A-Z’']*(?:(?:, | and | )[A-Z][A-Z’']*)*)\. /gm;

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];
/** Scenes per act, as the Contents list them. */
const SCENES = [5, 4, 7, 7, 3].flatMap((scenes, act) => ROMAN.slice(0, scenes).map((scene) => `Act ${ROMAN[act]}, Scene ${scene}`));

describe("King Lear (king-lear)", () => {
  it("is one book of about 600 passages before the review", () => {
    expect(book.id).toBe("king-lear");
    expect(book.books).toEqual(["King Lear"]);
    // 604 from groupPlayLines; merging every boundary the review may merge would leave 287.
    expect(texts.length).toBeGreaterThanOrEqual(287);
    expect(texts.length).toBeLessThan(660);
  });

  it("has its catalog metadata", () => {
    expect(meta("title")).toBe("King Lear");
    expect(meta("author")).toBe("William Shakespeare");
    expect(meta("language")).toBe("en");
    expect(meta("category")).toBe("plays-epics");
    expect(meta("yearLabel")).toBe("c. 1606");
    expect(meta("description")).toMatch(/^The complete play, .+\.$/);
    expect(source).toMatch(/gutenberg: 1532, kind: "play"/);
  });

  it("cites all twenty-six scenes, Act I, Scene I to Act V, Scene III, in order", () => {
    expect(labels).toEqual(SCENES);
    expect(book.passages.every(([section], i) => i === 0 || section >= book.passages[i - 1][0])).toBe(true);
  });

  it("runs from Kent's first words to Edgar's last, without the Contents or the Dramatis Personae", () => {
    expect(texts[0]).toMatch(/^KENT\. I thought the King had more affected the Duke of Albany than Cornwall\.\nGLOUCESTER\. /);
    expect(texts.at(-1)).toMatch(/EDGAR\. The weight of this sad time we must obey;\nSpeak what we feel, not what we ought to say\.\nThe oldest hath borne most; we that are young\nShall never see so much, nor live so long\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The Dramatis Personae's "FOOL." would read as a speech of "OSWALD, steward to Goneril. …".
    for (const left of ["Contents", "Dramatis", "Scene I. A Room of State", "King of Britain", "steward to Goneril", "Knights attending on the King", "SCENE:"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the speeches that go on after a stage direction", () => {
    passageWith("LEAR. Poor naked wretches, wheresoe’er you are,");
    passageWith("EDGAR. But who comes here? My father, poorly led?");
    passageWith("GLOUCESTER. Pursue him, ho! Go after.\n—By no means what?");
    passageWith("ALBANY. A herald, ho!\nTrust to thy single virtue;");
    passageWith("ALBANY. She is not well. Convey her to my tent.\nCome hither, herald.");
    passageWith("CORDELIA. What can man’s wisdom\nIn the restoring his bereaved sense,");
    // A short speech stays with the long one after it.
    passageWith("LEAR. He would not?\nKNIGHT. My lord, I know not what the matter is;");
    // A joint speech.
    passageWith("ALBANY and CORNWALL. Dear sir, forbear!");
  });

  it("keeps the letters read aloud in the reader's speech", () => {
    // Edgar's letter as Edmund forged it, Goneril's to Edmund, and the Herald's proclamation.
    passageWith("GLOUCESTER. ‘This policy and reverence of age makes the world bitter to the best of our times;");
    expect(all).toContain("If our father would sleep till I waked him, you should enjoy half his revenue for ever, and live the beloved of your brother EDGAR.’\nGLOUCESTER. Hum! Conspiracy?");
    // Goneril's letter goes on in Edgar's speech: a passage that opens on it names him, and one merged with the
    // passage before reads on from his words, his name not given again.
    expect(passageWith("‘Let our reciprocal vows be remembered.")).toMatch(/(?:^EDGAR\. |\nTheir papers is more lawful\.\n)‘Let our reciprocal vows be remembered\./);
    passageWith("‘Your (wife, so I would say) affectionate servant, ‘Goneril.’");
    passageWith("HERALD. ‘If any man of quality or degree within the lists of the army will maintain upon Edmund");
  });

  it("leaves out every stage direction, inside a speech or between speeches", () => {
    expect(all).not.toMatch(/[[\]_{}]|^(?:Enter|Re-enter|Exit|Exeunt)\b(?!,)/m);
    for (const direction of ["Flourish", "Storm continues", "Lear on a bed", "Reads", "Aside", "Pointing to Lear", "Kent is put in the", "plucks out one", "trumpet sounds", "dead march"]) {
      expect(all, direction).not.toContain(direction);
    }
    // The words around a direction stay, with their full stop outside the italics or not.
    passageWith("Weary of all, shall want some.\nThat’s a shealed peascod.");
    passageWith("GONERIL. O, ho, I know the riddle. I will go.");
    passageWith("To him our absolute power; you to your rights;");
  });

  it("names every speaker as the play does, at the start of every passage", () => {
    const speakers = new Set(texts.flatMap((text) => [...text.matchAll(SPEAKER)].map((m) => m[1])));
    expect([...speakers].sort()).toEqual(
      [
        "ALBANY", "ALBANY and CORNWALL", "BURGUNDY", "CAPTAIN", "CORDELIA", "CORNWALL", "CURAN", "EDGAR", "EDMUND", "FIRST SERVANT", "FOOL",
        "FRANCE", "GENTLEMAN", "GLOUCESTER", "GONERIL", "HERALD", "KENT", "KNIGHT", "LEAR", "MESSENGER", "OFFICER", "OLD MAN", "OSWALD",
        "PHYSICIAN", "REGAN", "SECOND SERVANT", "THIRD SERVANT",
      ].sort(),
    );
    for (const text of texts) expect(text, text).toMatch(/^[A-Z][A-Z’' ,]*(?: and [A-Z]+)?\. \S/);
  });

  it("sets verse in its lines, prose as running text and the Fool's songs in theirs", () => {
    passageWith("LEAR. Blow, winds, and crack your cheeks! Rage! blow!\nYou cataracts and hurricanoes, spout");
    passageWith("LEAR. Howl, howl, howl, howl! O, you are men of stone.");
    // Prose wrapped in the source runs on in one line.
    passageWith("GLOUCESTER. It did always seem so to us; but now, in the division of the kingdom, it appears not which of the Dukes he values most,");
    passageWith("LEAR. How now, daughter? What makes that frontlet on? Methinks you are too much of late i’ the frown.");
    // Songs set in from the margin keep their lines inside the Fool's prose.
    passageWith("and put’st down thine own breeches,\nThen they for sudden joy did weep,\nAnd I for sorrow sung,");
    passageWith("FOOL. Winter’s not gone yet, if the wild geese fly that way.\nFathers that wear rags\nDo make their children blind,");
    expect(texts.filter((text) => /\n\n|\n | \n|^\s|\s$| {2}|\p{Co}/u.test(text))).toEqual([]);
  });

  it("keeps every word of the speeches, on whole and playable passages", () => {
    // 25,160 words besides the speakers' names: 644 more than the play kind kept when a speech ended at its first stage direction.
    const words = all.replace(SPEAKER, "").split(/\s+/).filter(Boolean).length;
    expect(words).toBeGreaterThan(25000);
    expect(words).toBeLessThan(25320);
    for (const text of texts) {
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(text.length, text).toBeGreaterThanOrEqual(30);
      expect(text.length, text).toBeLessThanOrEqual(650);
      expect(text, text).toMatch(/[.!?;:—,][’”)]*$/);
    }
    // A card ends inside a sentence only where a speech's sentence runs longer than a card (13 before the
    // review, which can only take endings away), and then at the end of a line of verse.
    expect(texts.filter((text) => !/[.!?—][’”)]*$/.test(text)).length).toBeLessThanOrEqual(13);
    expect(new Set(texts).size).toBe(texts.length);
  });
});

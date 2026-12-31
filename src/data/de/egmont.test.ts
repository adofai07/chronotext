// Egmont, Johann Wolfgang von Goethe (scripts/works/de/egmont.mjs): checks the built book file directly
// (public/books/egmont.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=egmont --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "egmont";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string][];
  TEXTGRID: { uri: string; sha256: string };
};

/** The keyed text as the build caches it (the check against the source is skipped without it). */
const TEI = new URL("../../../.cache/textgrid/11g9w.0.xml", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 610;
/** The speakers, as the edition heads their speeches. */
const SPEAKERS = [
  "SOEST", "JETTER", "BUYCK", "ALLE", "RUYSUM", "REGENTIN", "MACHIAVELL", "KLARE", "BRACKENBURG", "MUTTER", "ZIMMERMEISTER", "SEIFENSIEDER",
  "VANSEN", "EINIGE ANDERE", "MEHRERE", "EIN BÜRGER", "ANDERER BÜRGER", "DAS VOLK", "EIN ANDERER", "ANDERE", "BÜRGER", "EGMONT", "SEKRETÄR",
  "ORANIEN", "KLÄRCHEN", "SILVA", "GOMEZ", "FERDINAND", "ALBA",
];
/** The scenes: each act's places, as the edition sets them over the scenes, the two prison scenes numbered. */
const SCENES = [
  "Erster Aufzug, Armbrustschießen", "Erster Aufzug, Palast der Regentin", "Erster Aufzug, Bürgerhaus",
  "Zweiter Aufzug, Platz in Brüssel", "Zweiter Aufzug, Egmonts Wohnung",
  "Dritter Aufzug, Palast der Regentin", "Dritter Aufzug, Klärchens Wohnung",
  "Vierter Aufzug, Straße", "Vierter Aufzug, Der Culenburgische Palast. Wohnung des Herzogs von Alba",
  "Fünfter Aufzug, Straße. Dämmerung", "Fünfter Aufzug, Gefängnis I", "Fünfter Aufzug, Klärchens Haus", "Fünfter Aufzug, Gefängnis II",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * The dialogue's letters as the TEI has them, read without the module's reader: the body without headings,
 * Directmedia's lines, the list of characters, the speakers' names and the stage directions (those set between and in
 * speeches, and those the edition sets in italics inside a speech).
 */
function keyedLetters(tei: string) {
  const body = tei.slice(tei.indexOf("<body"), tei.indexOf("</body>"));
  return letters(
    body
      .replace(/<(head|desc|note|castList|speaker|stage)\b[\s\S]*?<\/\1>/g, "")
      .replace(/<hi rend="italic"[^>]*>[\s\S]*?<\/hi>/g, "")
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .normalize("NFC"),
  );
}

describe("Egmont (egmont)", () => {
  it("is one book, the play", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Egmont"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Egmont",
      englishTitle: "Egmont",
      language: "de",
      author: "Johann Wolfgang von Goethe",
      category: "plays-epics",
      format: "play",
      // The first edition, Göschen 1788.
      yearLabel: "1788",
      joiner: "\n",
      credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:11g9w.0" },
    });
    expect(work.description).toMatch(/^Vom Armbrustschießen der Brüsseler Bürger/);
    expect(work.caution).toBeUndefined();
  });

  it("has the five acts' thirteen scenes in order, labelled with the places the edition sets over them", () => {
    expect(book.sections).toEqual(SCENES.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(SCENES.length - 1);
  });

  it("opens at the crossbow match and closes on Egmont's last words", () => {
    expect(texts[0].startsWith("SOEST. Nun schießt nur hin, daß es alle wird! Ihr nehmt mir’s doch nicht!")).toBe(true);
    expect(texts.at(-1)!.endsWith("Und euer Liebstes zu erretten, fallt freudig, wie ich euch ein Beispiel gebe.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker in capitals at the start of a line", () => {
    for (const text of texts) {
      expect(text, text).toMatch(new RegExp(`^(?:${SPEAKERS.join("|")})\\. `));
      for (const line of text.split("\n")) {
        const speaker = /^([A-ZÄÖÜ][A-ZÄÖÜ ]*)\. /.exec(line)?.[1];
        if (speaker) expect(SPEAKERS, line).toContain(speaker);
      }
    }
  });

  it("keeps Klärchen's songs in their lines", () => {
    // The first line of the soldiers' song ends a sentence and a passage as cut; the reviews join the next, where the
    // song goes on, to it, and the join drops Klärchen's name the next passage repeated.
    expect(passageWith("Die Trommel gerühret!")).toContain("mein Leibstück.\nDie Trommel gerühret!\nDas Pfeifchen gespielt!\nMein Liebster gewaffnet\nDem Haufen befiehlt,");
    expect(passageWith("Freudvoll\nUnd leidvoll")).toContain("Freudvoll\nUnd leidvoll,\nGedankenvoll sein,\nLangen\nUnd bangen\nIn schwebender Pein,");
  });

  it("leaves out the stage directions, the places over the scenes and the list of characters", () => {
    for (const left of ["Armbrustschießen", "Soldaten und Bürger mit Armbrüsten", "schießt.", "Leb wohl! Ab.", "Der Vorhang fällt", "Siegessymphonie", "Personen", "Tochter Karls des Fünften", "In Tränen."]) {
      expect(all, left).not.toContain(left);
    }
    expect(passageWith("Dir bleibt nur eine kurze Frist")).toMatch(/Dir bleibt nur eine kurze Frist\. Leb wohl!$/m);
    // The edition's own parenthesis in Egmont's monologue is speech.
    expect(passageWith("du darfst es dir gestehn")).toContain("die fast (du darfst es dir gestehn), fast Liebe war");
  });

  it("makes the errata, where the keyed text departs from every old printing", () => {
    for (const read of [
      "Bliebst du in der Schlacht",
      "daß der schon tot ist",
      "und ich glaube, wenn du ihm",
      "Zum ersten Mal mit schwerem Herzen",
      "hin und wieder! lebte",
      "Freunde, höhern Mut!",
      "Ist ein Fastnachtsspiel gleich Hochverrat?",
      "Laß dich überreden!",
      "nicht ausweichen",
      "von zwei-, dreihundert Jahren",
      "bei jeder Gelegenheit?",
      "rick rack! herüber, hinüber!",
      "Mit dieser Hoffnung entfern ich",
      "sinkt diese Schale, steigt jene",
      "Ich höre schleichen, husten",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const keyed of ["der s Schlacht", "daß er schon tot", "und so ich glaube", "Mal so mit", "widert", "höhren", "Faßnacht", "über reden", "aus weichen", "drei- hundert", "Gelegen heit", "dieser, Hoffnung", "hüsten"]) {
      expect(all, keyed).not.toContain(keyed);
    }
    // The edition's readings, which no old printing has, stay.
    for (const kept of ["daß man ungleich von ihm denkt", "und vielleicht bis dahin siehest du", "Was werd ich nicht dir für diese Liebe schuldig", "seines Herren Art"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("sets the curved apostrophe and the long dash", () => {
    expect(all).not.toMatch(/['"–„“”]/);
    expect(all).toContain("Ihr nehmt mir’s doch nicht!");
    expect((all.match(/—/g) ?? []).length).toBe(206);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n |  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).map((text) => text.slice(-40))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(TEI))("keeps every letter of the dialogue, in order, but where an erratum changes one", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const source = ERRATA.reduce((out, [from, to]) => {
      const [a, b] = [letters(from), letters(to)];
      if (a === b) return out;
      expect(out.split(a).length - 1, from).toBe(1);
      return out.replace(a, b);
    }, keyedLetters(readFileSync(TEI, "utf8")));
    // Each passage names the speaker of each speech it holds, and of the speech it opens inside.
    const words = all.replace(new RegExp(`(^|\\n)(?:${SPEAKERS.join("|")})\\. `, "g"), "$1");
    expect(letters(words)).toBe(source);
  });
});

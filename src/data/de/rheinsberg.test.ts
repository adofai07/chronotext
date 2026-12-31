// Rheinsberg, Kurt Tucholsky (scripts/works/de/rheinsberg.mjs): checks the built book file directly
// (public/books/rheinsberg.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=rheinsberg --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with a space between them (or
// the line break a cut took out), never across a scene break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "rheinsberg";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string][];
  SCENE_BREAKS: string[];
  THIRD_FILM: { keyed: string[]; printed: string[] };
  TEXTGRID: { uri: string; sha256: string };
};

/** The keyed text as the build caches it (the check against the source is skipped without it). */
const TEI = new URL("../../../.cache/textgrid/wm4b.0.xml", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 281;
/** The five stages of the story. */
const LABELS = ["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/** The story's letters as the TEI has them, read without the module's reader: the body without its headings and Directmedia's byline. */
function keyedLetters(tei: string) {
  const body = tei.slice(tei.indexOf("<body"), tei.indexOf("</body>"));
  return letters(
    body
      .replace(/<head\b[\s\S]*?<\/head>/g, "")
      .replace(/<byline\b[\s\S]*?<\/byline>/g, "")
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .normalize("NFC"),
  );
}

describe("Rheinsberg (rheinsberg)", () => {
  it("is one book, the story", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Rheinsberg"]);
    // The reviews may join at most 75% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits TextGrid", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Rheinsberg",
      englishTitle: "Rheinsberg: A Picture Book for Lovers",
      language: "de",
      author: "Kurt Tucholsky",
      category: "novels",
      // Axel Juncker's book of 1912, the story's first publication.
      yearLabel: "1912",
      credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:wm4b.0" },
    });
    expect(work.description).toMatch(/^Der junge Wolfgang und die Medizinstudentin Claire/);
    expect(work.caution).toBeUndefined();
  });

  it("has the five stages of the story, in order, each a fifth of its passages as cut", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // Each stage is a fifth of the passages as cut, in order; the reviews join passages only within a stage, so after them
    // the stages hold unequal shares, every one of them some.
    for (let stage = 0; stage < 5; stage++) expect(order).toContain(stage);
  });

  it("opens with the dedication and the two mottos, closes in Berlin, without the title or Directmedia's line", () => {
    expect(
      texts[0].startsWith(
        "Unsern lieben Frauen\nM. W.\nK. F.\nC. P.\n… das beginnt nach der Liebeserfüllung; nicht vorher. Da entfalten die Seelen",
      ),
    ).toBe(true);
    expect(texts[0]).toContain("da erst, nicht vorher.\nKerr\nMüde und bekränzt streckte sich der Sommer ins Gras.\nHeinrich Mann\nSeinen eigentlichen Anfang");
    expect(texts.at(-1)!.endsWith("verschwiegene Nachmittage, Arbeit und das ganze Glück ihrer großen Liebe.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const absent of ["Alfred Kerr", "Bilderbuch", "Charlottenbg", "Kurt Tucholsky", "·"]) expect(all, absent).not.toContain(absent);
  });

  it("starts a passage at each of the print's six blank lines between scenes", async () => {
    const { SCENE_BREAKS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(SCENE_BREAKS).toHaveLength(6);
    // The module marks the passage after each (`breakBefore`), so that neither review joins it to the one before.
    for (const opening of SCENE_BREAKS) {
      const printed = opening.replaceAll("–", "—");
      expect(texts.filter((text) => text.startsWith(printed)), opening).toHaveLength(1);
    }
    expect(texts.findIndex((text) => text.startsWith("In der Nacht wachte er auf."))).toBe(
      texts.findIndex((text) => text.endsWith("Aber dann schwieg sie.")) + 1,
    );
  });

  it("sets the print's marks: „…“, ‚…‘ inside a speech, the long dash, the ellipsis and the curved apostrophe", () => {
    expect(all).not.toMatch(/['"–»«›‹]|\.\.\.|\. \. |(?<!\p{L})-/u);
    for (const quoted of ["„Segelschweine“", "ließ hier ein „T“ aus, fügte da ein „S“ ein", "„Partien“", "„Welch treue Seele“, dachte er", "„MORITZ LERNT KOCHEN“"]) {
      expect(all, quoted).toContain(quoted);
    }
    expect(all).toContain("zu sprechen. ‚Stoße nicht in das Horn des Leichtsinns, mein Kind, und witzele nicht über so schwerwiegende Dinge!‘ Ich frage dich");
    expect(all).toContain("‚Mein lieber Geheimrat,‘ schrieb er, ‚wir sind alt und können nicht mehr, wir wollen uns über die freuen, die noch können‘.“");
    expect(all).toContain("„Diese Bahn scheint noch lange hier zu stehen… machen wir einen kleinen Spaziergang?“");
    expect(all).toContain("„Hingegen…?“");
    expect(all).toContain("gehören könnten?… — Ein Specht, siehst du ein Specht!“");
    expect(all).toContain("gleich strebend, parallel — … Dies zu wissen — das ist Glück.");
    expect(all).toContain("„Is’n zu essens drin oder…?“");
  });

  it("keeps the verse and the films' titles on lines of their own", () => {
    expect(passageWith("Und einen Ochsen")).toContain("dann zitierte sie mit Ausdruck:\n„Und einen Ochsen, ganz bepackt,\nMit Fleischextrakt…“");
    expect(passageWith("LICHTSIGNAL")).toContain("ankündigten:\nDAS RETTENDE LICHTSIGNAL\nIn der Titelrolle Herr Violo.\nVon der Greizer Hofoper.");
    expect(passageWith("NATUR!")).toContain("NATUR! MALERISCHE FLUSSFAHRT DURCH DIE BRETAGNE. KOLORIERT.");
    expect(all).not.toMatch(/Lichtsignal‹|FLUSS-|☛/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=|{}<>[\]\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060『』]|^\s|\s$|  |\n\n/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it("ends no passage on the abbreviations of stud. med. Aachner", () => {
    expect(texts.filter((text) => /(?:stud|med|z\. B|bzw)\.$/.test(text))).toEqual([]);
    expect(all.split("stud. med. Aachner").length - 1).toBe(3);
  });

  it("makes the errata, where the keyed text departs from the 1912 print", () => {
    for (const read of [
      "Das Maschinchen schob und klingelte zornig",
      "Das Kupee war erfüllt von ihrem Schreien",
      "mit einem kräftig geführten Schlag gegen Sie",
      "„Paß auf, Frauchen,",
      "mein Papa und mein’ Mama sitzen jetzt im Kontor",
      "„Ih,“ sagte Herr Adler, „immer da rein;",
      "„Nu kommen sie man hier hinten rum, — da ist es am nächsten.“",
      "in rechtem Winkel zu einander… Herr Adler erklärte:",
      "Bei uns war es pikfein.",
      "„Typisch. Das ist geradezu — bezeichnend ist das.",
      "Ueberhaupt mußt du schlafen gehen.",
      "Paß Er nur auf, Er Liederjahn.",
      "wurde zornig erregt bei dem Einwand, man kenne dies.",
      "„Nun, auch die Frau Schwester wieder gesund? — Ja, ja, so geht’s.",
      "„Ich möcht dir nu nehmen und einem in sein Gulasch werfen.",
      "„Ja… aber… wenn du’s mir sagst, macht’s mir gar keinen Spaß. Du mußt sagen: Zieh’s nich an",
      "und ihren Gefühlen auch dem Dienstmädchen gegenüber keinen Hehl zu machen pflegen",
      "die Hände fest auf den Tisch gedrückt und schielte…",
      "Konnst deinem Freund gesagt haben, er konnt bei mir gegangen gewesen sein",
      "„Nur den Anfang, tje? — Bitte, Bitte!…“",
      "Träge schob sich der See in kleinen Wellchen an die schilfigen Ufer…",
      "„Wolfgang,“ sagte die Claire träumerisch, „ich möcht’ einmal in das Wasser spucken…“",
      "Nach künstlerischen Prinzipien hatte z. B. Herr Krummhaar",
      "wenn die Beere — endlich — aufknackt? — Banause!",
      "Die Gräser erglänzten im Licht",
      "wollte er dorthin? — Nun, er würde auch da glücklich sein…",
      "„Was is’n diss?“",
      "„Wölfchen, die Sonne scheint gerade so schön, wir wollen photographieren!“",
      "„Da sagst ja, ich soll. Nie nich is es richtig. Buh!“",
      "voraussetzungsloses Da-sein und immerfort wissen",
      "Aber nun waren nur noch zwei Stunden bis zur Abfahrt.",
      "Ein Dominantakkord erklang; ein Lauf, von der Flöte gepfiffen",
      "sehnsüchtige Telephongespräche",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const keyed of ["schnob", "Coupé", "gefaßten", "piekfein", "überallhin", "Liederjan.", "Hinwand", "Flau Schwester", "Weilchen", "Kennst deinem", "fotografieren", "Telefon", "Bootsrand", "Überhaupt", "Übel", "Überall", "Übereinkunft", "z.B."]) {
      expect(all, keyed).not.toContain(keyed);
    }
    // The print's misprints, read as the keyed text corrects them.
    expect(all).toContain("C’est pourquoi ich dich frage.");
    expect(all).toContain("wirft ihn in den Topf");
    expect(all).toContain("Die Studentin Aachner bestätigte dies.");
  });

  it.skipIf(!existsSync(TEI))("keeps every letter of the story, in order, but where an erratum or a film's title changes one", async () => {
    const { ERRATA, THIRD_FILM } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const changes: [string, string][] = [...ERRATA, [THIRD_FILM.keyed[0], THIRD_FILM.printed[0]]];
    // The changes that change letters, each made once in the source's letters as the module makes it in the text.
    const source = changes.reduce((out, [from, to]) => {
      const [a, b] = [letters(from), letters(to)];
      if (a === b) return out;
      expect(out.split(a).length - 1, from).toBe(1);
      return out.replace(a, b);
    }, keyedLetters(readFileSync(TEI, "utf8")));
    expect(letters(texts.join(""))).toBe(source);
  });
});

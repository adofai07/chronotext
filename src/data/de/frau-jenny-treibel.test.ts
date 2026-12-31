// Frau Jenny Treibel, Theodor Fontane (scripts/works/de/frau-jenny-treibel.mjs): checks the built book file directly
// (public/books/frau-jenny-treibel.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=frau-jenny-treibel --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out), never across a scene break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "frau-jenny-treibel";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Scene = { text: string }[];
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  LABELS: string[];
  readTreibel: (source: { text: string; html: string }) => { label: string; scenes: Scene[] }[];
};
type Boilerplate = { stripGutenbergBoilerplate: (raw: string) => string };

/** The Gutenberg files the module pins, as the build caches them (the checks against the source are skipped without them). */
const TEXT = new URL("../../../.cache/gutenberg/46184.txt", import.meta.url);
const HTML = new URL("../../../.cache/web/de/gutenberg/pg46184-images.html", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1275;
/** The wider spaces that part the scenes inside the chapters. */
const SCENE_BREAKS = 23;
/** The one passage that ends on no sentence's end: a sentence of the Schmolke's longer than a card, cut at a comma. */
const RUN_ON = ["— ich sage dir,‹«"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
const count = (text: string, mark: string) => text.split(mark).length - 1;

describe("Frau Jenny Treibel (frau-jenny-treibel)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Frau Jenny Treibel"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Frau Jenny Treibel",
      englishTitle: "Jenny Treibel",
      language: "de",
      author: "Theodor Fontane",
      category: "novels",
      yearLabel: "1892",
    });
    expect(work.description).toBe(
      "Die Berliner Kommerzienrätin Jenny Treibel, Tochter eines kleinen Materialwarenhändlers, schwärmt für Poesie und das Höhere, verhindert aber mit allen Mitteln, dass ihr Sohn Leopold die mittellose Professorentochter Korinna Schmidt heiratet, die am Ende ihren Vetter Marcell nimmt.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the sixteen chapters, in order", async () => {
    const { LABELS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(LABELS).toHaveLength(16);
    expect(LABELS[0]).toBe("Erstes Kapitel");
    expect(LABELS.at(-1)).toBe("Sechzehntes Kapitel");
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on the Landauer in the Adlerstraße and closes on Schmidt's way home, without the book's matter", () => {
    expect(texts[0].startsWith("An einem der letzten Maitage, das Wetter war schon sommerlich, bog ein zurückgeschlagener Landauer vom Spittelmarkt her in die Kur- und dann in die Adlerstraße ein und hielt gleich danach vor einem, trotz seiner Front von nur fünf Fenstern, ziemlich ansehnlichen, im übrigen aber altmodischen Hause, dem ein neuer, gelbbrauner Ölfarbenanstrich wohl etwas mehr Sauberkeit, aber keine Spur von gesteigerter Schönheit gegeben hatte, beinahe das Gegenteil.")).toBe(true);
    // The reviews join Schmidt's last speech where a cut closed and reopened it: the marks the cut added go.
    expect(texts.at(-1)!.endsWith("Wer es bestreitet, ist ein pecus. Nicht wahr, Kuh ... Kommen Sie, meine Herren, komm, Krola ... Wir wollen nach Hause gehen.«")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Roman aus der Berliner Gesellschaft", "Alle Rechte", "Fischer, Verlag", "Erstes Kapitel", "Druckfehler", "Transkription"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("makes the errata in the print's quotation marks, and keeps the transcribers' mended text and the print's spelling", () => {
    expect(passageWith("Von der George Sand")).toContain("»Gewiß«, sagte dieser. »Von der George Sand.");
    expect(passageWith("langgedehnten")).toMatch(/Nicht wahr, Jenny\?« Die Kommerzienrätin antwortete mit einem langgedehnten »ja, Treibel,«/);
    expect(passageWith("denn jeder kann sie brauchen")).toContain("denn jeder kann sie brauchen.««");
    expect(passageWith("Herr Direktor, dann bitt’ ich")).toContain("Herr Direktor, dann bitt’ ich ...««");
    for (const kept of ["persönlich widerstreitet", "»Versteht sich, Hummer.«", "Schwester Hildegard", "meine liebe Kusine Korinna", "Tür", "Gegenteil", "Mr. Nelson"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("sets the songs as verse, a stanza after a blank line, and cuts no line", () => {
    const song = passageWith("Glück, von Deinen tausend Losen,");
    expect(song).toContain("Liedesworte:\nGlück, von Deinen tausend Losen,\nEines nur erwähl’ ich mir,\nWas soll Gold? Ich liebe Rosen\nUnd der Blumen schlichte Zier.");
    expect(passageWith("Geben nehmen, nehmen geben,")).toMatch(/^Und ich höre Waldesrauschen\n[^]*Und ein Kuß auf Deine Hand\.\n\nGeben nehmen, nehmen geben,\n/);
    expect(passageWith("Glück, von allen Deinen Losen,")).toContain("Was soll Gold? Ich liebe Rosen\nUnd der Blumen schlichte Zier.");
    expect(passageWith("Wenn nach Dir ich oft vergebens")).toContain("herüber:\nWenn nach Dir ich oft vergebens\nIn die Nacht gesehn.");
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*=#<>"'ſ¬\uFFFC\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060„“『』「」‚‘]|--|^\s|\s$|  | \n|\n |–/u);
      expect(text, text).not.toMatch(/(?<![\p{L}\p{M}])J[^aeiouäöüy\P{L}]/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, but one cut at a clause, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).map((text) => RUN_ON.find((end) => text.endsWith(end)))).toEqual(RUN_ON);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(count(text, "›"), text).toBe(count(text, "‹"));
    }
  });

  it.skipIf(!existsSync(TEXT) || !existsSync(HTML))("keeps every letter of the novel, in order, and no passage runs across a scene break", async () => {
    const { stripGutenbergBoilerplate } = await load<Boilerplate>("../../../scripts/lib/gutenberg.mjs");
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const text = stripGutenbergBoilerplate(readFileSync(TEXT, "utf8"));
    const html = readFileSync(HTML, "utf8");
    // The plain-text file itself: from the first chapter's heading to the "Ende" under the last, less the headings.
    const plain = text.replace(/\r\n?/g, "\n");
    const start = plain.indexOf("Erstes Kapitel");
    const body = plain.slice(start, plain.indexOf("\nEnde\n", start)).replace(/^\S+ Kapitel$/gm, "");
    expect(letters(all)).toBe(letters(body));
    // Each wider space falls between two passages of its chapter.
    const chapters = module.readTreibel({ text, html });
    let breaks = 0;
    chapters.forEach((chapter, s) => {
      const ends = new Set<number>();
      let at = 0;
      for (const [section, , passage] of book.passages) if (section === s) ends.add((at += letters(passage).length));
      let offset = 0;
      for (const scene of chapter.scenes.slice(0, -1)) {
        offset += letters(scene.map((block) => block.text).join("")).length;
        expect(ends.has(offset), `${chapter.label}: a passage runs across a scene break`).toBe(true);
        breaks++;
      }
    });
    expect(breaks).toBe(SCENE_BREAKS);
  });
});

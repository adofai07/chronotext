// Irrungen, Wirrungen, Theodor Fontane (scripts/works/de/irrungen-wirrungen.mjs): checks the built book file directly
// (public/books/irrungen-wirrungen.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=irrungen-wirrungen --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out), never across a scene break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "irrungen-wirrungen";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Chapter = { label: string; scenes: { text: string }[][] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  DTA_DIR: string;
  ERRATA: [string, string, number?][];
  LABELS: string[];
  TEI_FIXES: [string, string, number?][];
  readIrrungen: (xml: string) => Chapter[];
};
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1174;
/** The asterisms inside the chapters. */
const SCENE_BREAKS = 23;
/** The passages that end on no sentence's end: a sentence cut at its clauses, as it is longer than a card. */
const RUN_ON = ["was er als schuldige Rücksicht und Kavalierspflicht ansah,", "is sie schon dreimal dod und lebendig“"];
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Irrungen, Wirrungen (irrungen-wirrungen)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Irrungen, Wirrungen"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Irrungen, Wirrungen",
      englishTitle: "Delusions, Confusions",
      language: "de",
      author: "Theodor Fontane",
      category: "novels",
      yearLabel: "1888",
    });
    expect(work.description).toBe(
      "Der adlige Offizier Botho von Rienäcker und die Plätterin Lene Nimptsch erleben einen glücklichen Sommer, bis Botho auf Drängen seiner verschuldeten Familie die reiche Cousine Käthe heiratet und Lene einen Älteren aus ihrem Stand nimmt.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/fontane_irrungen_1888" });
    expect(work.caution).toBeUndefined();
  });

  it("has the twenty-six chapters, in order, the sixth's heading whole", async () => {
    const { LABELS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(LABELS).toHaveLength(26);
    expect(LABELS[0]).toBe("Erstes Kapitel");
    expect(LABELS[5]).toBe("Sechstes Kapitel");
    expect(LABELS.at(-1)).toBe("Sechsundzwanzigstes Kapitel");
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens at the Dörrs' nursery and closes on Gideon, without the book's matter", () => {
    expect(texts[0]).toBe(
      "An dem Schnittpunkte von Kurfürstendamm und Kurfürstenstraße, schräg gegenüber dem „Zoologischen“, befand sich in der Mitte der 70er Jahre noch eine große, feldeinwärts sich erstreckende Gärtnerei, deren kleines, dreifenstriges, in einem Vorgärtchen um etwa hundert Schritte zurückgelegenes Wohnhaus, trotz aller Kleinheit und Zurückgezogenheit, von der vorübergehenden Straße her sehr wohl erkannt werden konnte.",
    );
    expect(texts.at(-1)).toBe(
      "Botho nahm das Blatt, aber freilich nur weil er seine Verlegenheit dahinter verbergen wollte. Dann gab er es ihr zurück und sagte mit so viel Leichtigkeit im Ton, als er aufbringen konnte: „Was hast Du nur gegen Gideon, Käthe? Gideon ist besser als Botho.“",
    );
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Alle Rechte", "vorbehalten", "Erstes Kapitel", "Steffens"]) expect(all, left).not.toContain(left);
  });

  it("makes the errata, read on the page images, and keeps the print's spelling, its Berlin and Lene's letter", () => {
    for (const read of [
      "Aber, Du weißt ja . .",
      "da sitzt es ja . . . links",
      "Wissen Sie denn nich?. . Haben",
      "Eine diplomatische Verstellungsschule",
      "Und warum auch nich?",
      "früher Stunde geladen worden",
      "in einen Laden hinauf",
      "mit einem „l“, will sagen",
      "„I, Jott bewahre",
      "kann’s auch brauchen, daß",
      "„Ja, die Poggen,“",
      "dies „Schloß“!",
      "dod und lebendig“",
      "„Si jeunesse savait“, —",
      "„Mutter, Du kennst",
      "So, so. Ah, das hilft.“",
      "‚Man kann es sagen‘, das",
      "die ‚Forelle‘ oder die ‚Hoffnung‘?“",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const left of ["Aber, Du ja", "diplomatsche", "warum mich nich", "geladen wurden", "Laden hinaus", "„I“", "J, Jott", "Ja. die", "brauchen. daß"]) {
      expect(all, left).not.toContain(left);
    }
    for (const kept of ["Thür", "todt", "Haide", "blos", "Ich erwarte Dich 1 Uhr bei Hiller", "emphehlen", "verstheest", "Und doch ist verbotene Furcht die schönste", "nich"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("closes each single quotation with ‘", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(/(?<=[\s„(—]|^),(?=\p{L})|[‛'”]/u);
      expect((text.match(/‚/g) ?? []).length, text).toBe((text.match(/‘/g) ?? []).length);
    }
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*"ſ¬\u0364\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060『』»«]|^\s|\s$|  | \n|\n | [;:!?]|–/u);
      expect(text, text).not.toMatch(/(?<![\p{L}\p{M}])J[^aeiouäöüy\P{L}]/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, but two cut at a clause, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).map((text) => RUN_ON.find((end) => text.endsWith(end)))).toEqual(RUN_ON);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every letter of the novel, in order, and no passage runs across a scene break", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const xml = await dtaTei("kernBelletristik", module.DTA_DIR);
    let fixed = xml;
    for (const [from, to] of module.TEI_FIXES) fixed = fixed.replace(from, to);
    // The TEI read without the DTA helper: the body, without the running heads, signatures, catchwords and the chapters'
    // headings (the labels), the DTA's corrections taken, ſ as the module writes it; then the errata.
    let expected = letters(
      fixed
        .slice(fixed.indexOf("<body>"), fixed.indexOf("</body>"))
        .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
        .replace(/<head>[\s\S]*?<\/head>/g, "")
        .replace(/<choice><sic>[\s\S]*?<\/sic>(?:<corr>([\s\S]*?)<\/corr>|<corr\/>)<\/choice>/g, (_, corr = "") => corr)
        .replace(/<[^>]+>/g, "")
        .replace(/ſ/g, "s")
        .normalize("NFC"),
    );
    for (const [from, to, times = 1] of module.ERRATA) {
      if (letters(from) === letters(to)) continue;
      expect(expected.split(letters(from)).length - 1, from).toBe(times);
      expected = expected.replaceAll(letters(from), letters(to));
    }
    expect(letters(texts.join(""))).toBe(expected);
    // Each asterism falls between two passages of its chapter.
    const chapters = module.readIrrungen(xml);
    let breaks = 0;
    chapters.forEach((chapter, s) => {
      const ends = new Set<number>();
      let at = 0;
      for (const [section, , text] of book.passages) if (section === s) ends.add((at += letters(text).length));
      let offset = 0;
      for (const scene of chapter.scenes.slice(0, -1)) {
        offset += letters(scene.map(({ text }) => text).join("")).length;
        expect(ends.has(offset), `${chapter.label}: a passage runs across a scene break`).toBe(true);
        breaks++;
      }
    });
    expect(breaks).toBe(SCENE_BREAKS);
  });
});

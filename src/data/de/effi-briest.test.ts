// Effi Briest, Theodor Fontane (scripts/works/de/effi-briest.mjs): checks the built book file directly
// (public/books/effi-briest.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=effi-briest --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out), never across a scene break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "effi-briest";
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
  readEffi: (xml: string) => Chapter[];
};
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2162;
/** The asterisms inside the chapters. */
const SCENE_BREAKS = 49;
/** The passages that end on no sentence's end: a sentence cut at its clauses, as it is longer than a card. */
const RUN_ON = ["zuletzt zu beglaubigten Vertretern solcher fremder Staaten,“", "(sie würden doch noch nächstens in die Luft fliegen),"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Effi Briest (effi-briest)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Effi Briest"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Effi Briest",
      englishTitle: "Effi Briest",
      language: "de",
      author: "Theodor Fontane",
      category: "novels",
      yearLabel: "1895",
    });
    expect(work.description).toBe(
      "Die siebzehnjährige Effi heiratet den viel älteren Baron von Innstetten, langweilt sich im pommerschen Kessin und hat eine Affäre mit Major Crampas, die Innstetten Jahre später durch alte Briefe entdeckt, worauf er Crampas im Duell tötet und Effi verstößt.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/fontane_briest_1896" });
    expect(work.caution).toBeUndefined();
  });

  it("has the thirty-six chapters, in order", async () => {
    const { LABELS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(LABELS).toHaveLength(36);
    expect(LABELS[0]).toBe("Erstes Kapitel");
    expect(LABELS.at(-1)).toBe("Sechsunddreißigstes Kapitel");
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens in Hohen-Cremmen and closes on Briest's weites Feld, without the book's matter", () => {
    expect(texts[0]).toBe(
      "In Front des schon seit Kurfürst Georg Wilhelm von der Familie von Briest bewohnten Herrenhauses zu Hohen-Cremmen fiel heller Sonnenschein auf die mittagsstille Dorfstraße, während nach der Park- und Gartenseite hin ein rechtwinklig angebauter Seitenflügel einen breiten Schatten erst auf einen weiß und grün quadrierten Fliesengang und dann über diesen hinaus auf ein großes in seiner Mitte mit einer Sonnenuhr und an seinem Rande mit Canna indica und Rhabarberstauden besetztes Rondell warf.",
    );
    expect(texts.at(-1)!.endsWith("Rollo, der bei diesen Worten aufwachte, schüttelte den Kopf langsam hin und her, und Briest sagte ruhig: „Ach, Luise, laß … das ist ein zu weites Feld.“")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Alle Rechte", "vorbehalten", "Druck von", "Altenburg", "Erstes Kapitel"]) expect(all, left).not.toContain(left);
  });

  it("makes the errata, read on the page images, and keeps the print's spelling and slips", () => {
    for (const read of [
      "hat sie dann in die Trippelli transponiert",
      "markgräflichen Lustschloß",
      "Frau Registrator Rode",
      "eine leichte Welle kräuselte",
      "vorzüglich; die Mitspielenden",
      "nach der Oberförsterei",
      "Ich hätte nie geglaubt",
      "an der nur angelehnten Thür",
      "oder „E. v. I.“ eine zeitlang",
      "Ministerialrat v. I. (Keithstraße)",
      "Glanz und Ehre, und dann",
      "„Gut, gut.“",
      "schließen. „Lassen Sie’s gut sein",
      "reichte. „Meine liebe, gnädigste Frau,“",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const left of ["dann Trippelli", "Luftschloß", "Registratur Rode", "träufelte", "dir Mitspielenden", "Oberförstern", "hatte nie geglaubt", "der mir angelehnten", "E. J.", "v. J."]) {
      expect(all, left).not.toContain(left);
    }
    for (const kept of ["Thür", "giebt", "frug", "Crampas’sche", "’mal", "einemmale", "sie hatte doch wenigsten die Freude", "War ich der ein Schrecknis?", "Hohen-Cremmen"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("sets the low single mark the transcription keys as a comma, and closes each single quotation with ‘", () => {
    expect(passageWith("und wenn Du nicht ‚Nein‘ sagst")).toContain("‚Nein‘");
    expect(passageWith("Und dann würde er Dir antworten")).toContain("‚Was Du hast, Effi, das ist das Bessere‘.");
    expect(passageWith("aber komme mir nicht mit")).toContain("aber komme mir nicht mit ‚Gesellschaft‘.“");
    for (const text of texts) {
      expect(text, text).not.toMatch(/(?<=[\s„(—]|^),(?=\p{L})|[‛']/u);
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
    // The TEI read without the DTA helper: the body, without the running heads, signatures, catchwords and the chapters'
    // headings (the labels), the DTA's corrections taken, ſ as the module writes it; then the errata.
    let expected = letters(
      xml
        .slice(xml.indexOf("<body>"), xml.indexOf("</body>"))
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
    const chapters = module.readEffi(xml);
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

// Doña Perfecta, Benito Pérez Galdós (scripts/works/es/dona-perfecta.mjs): checks the built book file directly
// (public/books/dona-perfecta.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=dona-perfecta --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space (or the line
// break before a date or a signature), up to 715 characters; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/dona-perfecta.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  HEADINGS: string[][];
  sectionsOf: (body: string) => [string, string[]][];
};

/** The Gutenberg file as the build caches it (the coverage check is skipped without it). */
const SOURCE = new URL("../../../.cache/gutenberg/15725.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1609;
/** The chapters' labels: the number, and the title as printed. */
const LABELS = [
  "1. Villahorrenda!... cinco minutos!...",
  "2. Un viaje por el corazón de España",
  "3. Pepe Rey",
  "4. La llegada del primo",
  "5. ¿Habrá desavenencia?",
  "6. Donde se ve que puede surgir la desavenencia cuando menos se espera",
  "7. La desavenencia crece",
  "8. A toda prisa",
  "9. La desavenencia sigue creciendo y amenaza convertirse en discordia",
  "10. La existencia de la discordia es evidente",
  "11. La discordia crece",
  "12. Aquí fué Troya",
  "13. Un casus belli",
  "14. La discordia sigue creciendo",
  "15. Sigue creciendo, hasta que se declara la guerra",
  "16. Noche",
  "17. Luz a obscuras",
  "18. Tropa",
  "19. Combate terrible.—Estrategia",
  "20. Rumores.—Temores",
  "21. Desperta, ferro",
  "22. ¡Desperta!",
  "23. Misterio",
  "24. La confesión",
  "25. Sucesos imprevistos.—Pasajero desconcierto",
  "26. María Remedios",
  "27. El tormento de un canónigo",
  "28. De Pepe Rey a D. Juan Rey",
  "29. De Pepe Rey a Rosarito Polentinos",
  "30. El ojeo",
  "31. Doña Perfecta",
  "32. Final. De D. Cayetano Polentinos a un su amigo de Madrid",
  "33",
];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST =
  "Cuando el tren mixto descendente número 65 (no es preciso nombrar la línea), se detuvo en la pequeña estación situada entre los kilómetros 171 y 172,";
const LAST = "Esto se acabó. Es cuanto por ahora podemos decir de las personas que parecen buenas y no lo son.";
/**
 * Every figure of the text, in order: the train and the kilometres of chapter I, Orbajosa's census, the years, the
 * list of Pepe's callers in chapter XIII ("1.° El tío Licurgo …") and the dates of the letters ("1° de Junio").
 */
const NUMBERS = ["65", "171", "172,", "172,", "7,324", "1841,", "1845", "120", "1870,", "65", "1527.", "60", "54.", "1.°", "2.°", "3.°", "4.°", "1537", "20", "1709", "1827", "1848,", "48", "1848", "12", "14", "17", "20", "21", "1562", "22", "1°", "12", "23"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Doña Perfecta (dona-perfecta)", () => {
  it("is one book, Doña Perfecta", () => {
    expect(book.id).toBe("dona-perfecta");
    expect(book.books).toEqual(["Doña Perfecta"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/es/dona-perfecta.mjs")).default;
    expect(work).toMatchObject({
      id: "dona-perfecta",
      title: "Doña Perfecta",
      englishTitle: "Doña Perfecta",
      language: "es",
      author: "Benito Pérez Galdós",
      category: "novels",
      yearLabel: "1876",
    });
    expect(work.description).toBe(
      "Desde la llegada de Pepe Rey a Villahorrenda hasta las cartas que cuentan su muerte, la guerra que le hacen su tía y Orbajosa por casarse con Rosarito.",
    );
    // A Gutenberg text asks for no credit, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Doña Perfecta"]);
  });

  it("has the 33 chapters in order, each with its printed title", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
    // A title heads its chapter and is not a line of its text.
    expect(texts.some((text) => /^(?:Villahorrenda!|FINAL|Final\b|De D\. Cayetano Polentinos a un su amigo)/.test(text))).toBe(false);
  });

  it("opens at the station of Villahorrenda and closes on the last words of chapter XXXIII", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // This printing has no "Madrid, abril de 1876" after it.
    expect(all).not.toMatch(/abril de 1876/i);
  });

  it("keeps the letters' dates and Pepe's signature on lines of their own, and the quotation marks curly", () => {
    expect(passageWith("Orbajosa 12 de Abril.")).toMatch(/^Orbajosa 12 de Abril\.\n“Querido padre: perdóneme usted/);
    expect(passageWith("Barcelona 1° de Junio.")).toMatch(/^Barcelona 1° de Junio\.\n“Acabo de llegar aquí/);
    expect(passageWith("“PEPE.”")).toMatch(/Pronto tendrá el gusto de abrazarle su hijo\.”\n“PEPE\.”$/);
    // A line breaks only before a date, the letter after it, or the signature; each of the nine dates opens a line.
    const DATE = /^(?:\p{Lu}\p{Ll}+ )?\d+°? de \p{Lu}\p{Ll}+\.$/u;
    for (const text of texts) {
      const lines = text.split("\n");
      lines.slice(1).forEach((line, i) => expect(DATE.test(line) || DATE.test(lines[i]) || line === "“PEPE.”", line).toBe(true));
    }
    expect(texts.flatMap((text) => text.split("\n")).filter((line) => DATE.test(line))).toHaveLength(9);
    expect(count(all, /\d+°? de \p{Lu}\p{Ll}+\./gu)).toBe(9);
    expect(all).toContain("El padre le dejaba hacer y decía: “tú serás ingeniero.”");
    expect(all).toContain("—Es lo mismo que decir, “mañana no se come”—añadió la mayor");
    expect(all).not.toContain('"');
  });

  it("leaves out the page's numbers and the edition's apparatus, and puts back the words at the margin", () => {
    expect(all).not.toMatch(/\[|\]|=|_|--|\*|\d\s{2,}|\s{2,}\d|\s{2}/);
    for (const left of ["NOTES", "Vocabulary", "PREFACE", "INTRODUCTION", "Ginn", "Marsh", "Nota 1", "nombres locales son imaginarios"]) expect(all, left).not.toContain(left);
    // Galdós's footnote goes with its call.
    expect(passageWith("La histórica ciudad de Orbajosa, cuyo nombre es")).toContain("Orbajosa, cuyo nombre es, sin duda, corrupción de urbs augusta, parece un gran muladar.");
    expect(passageWith("del tranquilo aislamiento,")).toContain("Pero él gustaba del tranquilo aislamiento, y el lugar que en el alma de otros");
    expect(passageWith("extravagantes y antireligiosas...")).toContain("a pesar de sus ideas extravagantes y antireligiosas... ¿De qué creerás");
    // The slips mended, and the print's own marks kept.
    expect(passageWith("el meditabundo rostro")).toContain("apoyaba el meditabundo rostro.—Pero se me figura");
    expect(passageWith("Penitenciario, cuando Rosarito se separó")).toMatch(/^El señor Penitenciario,/);
    expect(all).toContain("—No deja de ser exacta la comparación—dijo el Penitenciario, mirando al militar");
    expect(all).toContain("mirando a una persona como usted en trances tan peligrosos");
    // The page numbers set after a single space, where the line was too full for the margin.
    for (const mended of [
      "ha inventado singulares velos de lenguaje",
      "escueta y delgada. Enfrente estaba Caballuco",
      "su pura conciencia llena de alarmas",
      "recibía los furibundos rayos de su sobrina",
      "en la contemplación de aquellas gloriosas edades",
    ]) {
      expect(all, mended).toContain(mended);
    }
    expect(all).toContain("le esperaban: 1.° El tío Licurgo, para anunciarle un segundo pleito.");
    expect(all).toContain("que fué espolique del duque de Osuna");
    expect(all).toContain("ridicula manía de apropiarnos ideas extrañas");
    // The only figures left are the novel's: its numbers, years and dates.
    expect(all.match(/\d[\d,.°]*/g)).toEqual(NUMBERS);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    const bad = /[\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n /;
    expect(texts.filter((text) => markupFor("es").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "es"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, as Spanish ends one, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "es"))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "es") || count(text, /“/g) !== count(text, /”/g))).toEqual([]);
  });

  it.skipIf(!existsSync(SOURCE))("keeps every letter of the novel, in order", async () => {
    const { sectionsOf, HEADINGS } = await load<Module>("../../../scripts/works/es/dona-perfecta.mjs");
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const sections = sectionsOf(stripGutenbergBoilerplate(readFileSync(SOURCE, "utf8")));
    expect(sections.map(([label]) => label)).toEqual(LABELS);
    expect(HEADINGS).toHaveLength(LABELS.length);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.join(" ")));
    }
  });
});

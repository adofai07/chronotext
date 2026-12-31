// Facundo: Civilización y barbarie, Domingo Faustino Sarmiento (scripts/works/es/facundo.mjs): checks the built book file
// directly (public/books/facundo.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=facundo --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section; the checks hold either way.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/facundo.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  CHAPTERS: [string, number, string, string][];
  KEPT_NOTES: number[];
  DROPPED_NOTES: number[];
  parseFacundo: (text: string) => { label: string; paragraphs: string[] }[];
};
const MODULE = "../../../scripts/works/es/facundo.mjs";

/** The Gutenberg file as the build caches it (the coverage check is skipped without it, e.g. on a fresh clone). */
const CACHE = new URL("../../../.cache/gutenberg/33267.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2016;
/** The text without blanks, the line marks and the quotation marks a cut may add. */
const bare = (text: string) => text.replace(/[«»“”\s\uE000\uE002]+/g, "");
/** The passages of a section. */
const of = (label: string) => book.passages.filter(([section]) => book.sections[section][1] === label).map(([, , text]) => text);

describe("Facundo: Civilización y barbarie (facundo)", () => {
  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>(MODULE)).default;
    expect(work).toMatchObject({
      id: "facundo",
      title: "Facundo: Civilización y barbarie",
      englishTitle: "Facundo: Civilization and Barbarism",
      language: "es",
      author: "Domingo Faustino Sarmiento",
      category: "history-documents",
      yearLabel: "1845",
    });
    expect(work.description).toBe(
      "Desde la pampa, el rastreador y el gaucho malo hasta Rosas y los documentos del apéndice, la vida de Facundo Quiroga como cifra de civilización y barbarie.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Facundo"]);
  });

  it("is one book: the fifteen chapters as the index titles them, then the Apéndice's documents", async () => {
    const { CHAPTERS } = await load<Module>(MODULE);
    expect(book.books).toEqual(["Facundo"]);
    const labels = book.sections.map(([, label]) => label);
    expect(labels).toEqual([
      ...CHAPTERS.map(([part, number, title]) => `${part} · ${number}. ${title}`),
      ...[1, 2, 3, 4].map((n) => `Apéndice · Documentos de Quiroga · ${n}`),
      ...[1, 2, 3, 4, 5].map((n) => `Apéndice · Documentos del autor sobre el «Facundo» · ${n}`),
    ]);
    expect(labels[0]).toBe("Parte primera · 1. Aspecto físico de la República Argentina y caracteres, hábitos e ideas que engendra");
    expect(labels[12]).toBe("Parte segunda · 9. Barranca-Yaco");
    expect(labels[14]).toBe("Parte tercera · 2. Presente y porvenir");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("opens with the first chapter's epigraph and closes with the carta-prólogo's signature", () => {
    expect(texts[0].startsWith("L'étendue des pampas est si prodigieuse qu'au nord elles son bornées par des bosquets de palmiers, et au midi par des neiges éternelles.\nHEAD.\nEl continente americano termina al Sur")).toBe(true);
    // The reviews join the signature to the letter's last paragraph, as the edition runs its valediction on.
    expect(texts.at(-1)!.endsWith("tribulaciones y peligros. Queda de usted su afectísimo amigo,\nDOMINGO F. SARMIENTO.\nYungay, 7 de abril de 1851.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The 1845 Introducción, where the printing puts it, in the Apéndice.
    expect(of("Apéndice · Documentos del autor sobre el «Facundo» · 4")[0]).toContain(
      "VILLEMAIN, Cours de Littérature.\n¡Sombra terrible de Facundo, voy a evocarte, para que, sacudiendo el ensangrentado polvo que cubre tus cenizas,",
    );
    expect(of("Apéndice · Documentos del autor sobre el «Facundo» · 5")[0].startsWith("CARTA-PRÓLOGO DE LA EDICIÓN DE 1851\nSeñor don Valentín Alsina:\nConságrole, mi caro amigo")).toBe(true);
  });

  it("leaves out Rojas' biography, Noticia preliminar and introduction to the Apéndice, the index and the transcriber's marks", () => {
    expect(all).not.toMatch(/BIOGRAFÍA|NOTICIA PRELIMINAR|RICARDO ROJAS|Hemos dividido este|R\. R\.|INDICE|Págs\.|Nota del transcriptor|\[imagen|pointing finger|DOCUMENTOS DE JUAN FACUNDO QUIROGA|PARTE PRIMERA|CAPÍTULO/);
    expect(all).not.toMatch(/--|_|=|\[\d+\]/);
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("es"));
      expect(text).not.toMatch(/[\u0000-\u0009\u000B-\u001F\u00AD\u200B\uE000-\uF8FF]/);
      expect(text.normalize("NFC")).toBe(text);
    }
  });

  it("keeps Sarmiento's notes that read as his text after their paragraphs, and leaves out references, glosses and the editors' notes", async () => {
    const { KEPT_NOTES, DROPPED_NOTES } = await load<Module>(MODULE);
    expect(KEPT_NOTES).toHaveLength(13);
    expect([...KEPT_NOTES, ...DROPPED_NOTES].sort((a, b) => a - b)).toEqual(Array.from({ length: 25 }, (_, i) => i + 17));
    expect(all).toMatch(/las habitaciones de los Llanos\.\sDespués de escrito lo que precede, he recibido de persona fidedigna/);
    expect(all).toContain("No es fuera de propósito recordar aquí las semejanzas notables que representan los argentinos con los árabes.");
    expect(all).toContain("Registro oficial de la provincia de San Juan:");
    expect(all).toContain("Estancieros del sur de Buenos Aires me han aseverado después que la expedición aseguró la frontera");
    expect(all).not.toMatch(/Life of Napoleon|ECHEVERRÍA, La Cautiva|Histoire de Venise|Chronique du moyen|Frase vulgar tomada|Pueblos de abajo|Educación Popular, trabajo|El Editor de las|Ambos capítulos los reproducimos|Nota de la edición de/);
  });

  it("keeps the lines the page sets apart: the poems, the attributions, the table, the anagram's word, the headings and signatures", () => {
    expect(all).toContain("estas escenas imponentes:\n«Gira en vano, reconcentra\nsu inmensidad, y no encuentra\n");
    expect(all).toContain("mezclando nácar y perlas,\nse derraman en el Plata».");
    expect(all).toContain("REPÚBLICA ARGENTINA\nREGIÓN DE LOS ANDES\nUnidad bajo la influencia de Quiroga.\nJujuy.\n");
    expect(all).toContain("Corrientes—Ferré.\nEntre Ríos. Santa Fe. Córdoba.—López.\nBuenos Aires.—Rosas.\nFederación Feudal.\nSantiago del Estero\nbajo la dominación de Ibarra.");
    expect(all).toContain("sacrificados en los altares de la patria:\nCLAMOR\n¡Ya lo véis.");
    expect(all).not.toMatch(/o {2}i {2}l {2}o/);
    expect(all).toContain("On ne tue point les idées.\nFORTOUL.\nA los hombres se les degüella; a las ideas, no.\nA fines del año 1840 salía yo de mi patria");
    expect(all).toContain("escribí con carbón estas palabras:\nOn ne tue point les idées.");
    expect(of("Apéndice · Documentos de Quiroga · 2")[0].startsWith("PROCLAMA\nPUEBLOS DE LA REPÚBLICA:")).toBe(true);
    expect(all).toContain("Tengo con este motivo el gusto de suscribirme su afectísimo amigo\nD. F. SARMIENTO.\nBuenos Aires, agosto 12 de 1881.");
    expect(all).toContain("Temblad, de cometer el más leve atentado.");
  });

  it("ends passages on a sentence or clause but where a list, a long sentence or the Advertencia's date runs on, paired and within a card", () => {
    // The question that quotes two poems (Parte primera, 2), cut after the first; the oath of the Asociación de Mayo,
    // cut inside its list of articles; the Advertencia's closing date ("1845"); and three sentences longer than a
    // card, which groupCut cuts at a comma where no ; or : will do.
    expect(texts.filter((text) => !endsComplete(text.trim(), "es")).map((text) => text.slice(-40))).toEqual([
      "lo conocidas,\nque El sólo puede sondar»,",
      "manos para difundirlos y propagarlos, y»",
      "ca y la muerte de todos sus partidarios,",
      "o hago ahora una ligera referencia.\n1845",
      "das que conducen a esta China recóndita,",
      "entimiento, fundado en deducción lógica,",
    ]);
    for (const text of texts) {
      const count = (re: RegExp) => (text.match(re) ?? []).length;
      expect(count(/“/g), text.slice(0, 60)).toBe(count(/”/g));
      expect(quotesUnpaired(text, "es"), text.slice(0, 60)).toBe(false);
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(715);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(CACHE))("keeps every word of the text it takes, in order", async () => {
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const { parseFacundo } = await load<Module>(MODULE);
    const sections = parseFacundo(stripGutenbergBoilerplate(readFileSync(CACHE, "utf8")));
    expect(sections.map((s) => s.label)).toEqual(book.sections.map(([, label]) => label));
    expect(bare(texts.join(""))).toBe(bare(sections.flatMap((s) => s.paragraphs).join("")));
  });
});

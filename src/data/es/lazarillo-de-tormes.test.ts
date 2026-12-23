// La vida de Lazarillo de Tormes, anónimo (scripts/works/es/lazarillo-de-tormes.mjs): checks the built book file
// directly (public/books/lazarillo-de-tormes.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=lazarillo-de-tormes --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section with a space; the checks hold
// before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/lazarillo-de-tormes.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; LABELS: string[] };
const load = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/es/lazarillo-de-tormes.mjs", import.meta.url).href)) as Module;
/** Passages as cut, before any review. */
const AS_CUT = 353;

describe("La vida de Lazarillo de Tormes (lazarillo-de-tormes)", () => {
  it("is one book", () => {
    expect(book.id).toBe("lazarillo-de-tormes");
    expect(book.books).toEqual(["La vida de Lazarillo de Tormes"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const { default: work } = await load();
    expect(work).toMatchObject({
      id: "lazarillo-de-tormes",
      title: "La vida de Lazarillo de Tormes",
      englishTitle: "Lazarillo de Tormes",
      language: "es",
      author: "Anónimo",
      category: "novels",
      yearLabel: "1554",
    });
    expect(work.description).toBe(
      "Desde el nacimiento de Lázaro en el río Tormes y su aprendizaje con el ciego hasta su boda en Toledo, ya pregonero, la vida de un mozo de muchos amos.",
    );
    expect(work.credit).toBeUndefined();
  });

  it("is cited by its prologue and its seven tratados, in order", async () => {
    const { LABELS } = await load();
    const tratados = ["primero", "segundo", "tercero", "cuarto", "quinto", "sexto", "séptimo"].map((n) => `Tratado ${n}`);
    expect(LABELS).toEqual(["Prólogo", ...tratados]);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on the prologue and closes on Lázaro at the summit of his good fortune", () => {
    expect(texts[0]).toMatch(/^Yo por bien tengo que cosas tan señaladas, y por ventura nunca oídas ni vistas, vengan a noticia de muchos/);
    expect(texts.at(-1)).toMatch(/Pues en este tiempo estaba en mi prosperidad y en la cumbre de toda buena fortuna\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("is the Burgos text: the Alcalá interpolations and the bracketed last line are left out", () => {
    for (const absent of [
      "Interpolaciones", // the heading's note on the braces
      "Autor desconocido",
      "a lo cual yo no respondí", // the cords and the horn of Escalona
      "la oración de la emparedada",
      "Acaeciónos en otro lugar", // the false miracle of the bulas
      "aunque me daba bien de comer",
      "un día que ahorcábamos un apañador",
      "sospechuela",
      "De lo que de aquí adelante me sucediere",
    ]) {
      expect(all, absent).not.toContain(absent);
    }
    // The Burgos sentences the interpolations were set into, with their own stops.
    expect(all).toContain("En que comía yo dos a dos y callabas.\" Reíme entre mí");
    expect(all).toContain("industrioso e inventivo de mi amo. Y aunque mochacho, cayóme mucho en gracia");
    expect(all).toContain("en los cuales pasé también hartas fatigas.");
    expect(all).toContain("declarar a voces sus delitos: pregonero, hablando en buen romance.");
    expect(all).toContain("Y mejor les ayude Dios que ellos dicen la verdad; porque, allende de no ser ella mujer");
  });

  it("sets the print's typography: the dash of the incises, the italics' words without marks", () => {
    expect(all).not.toMatch(/[-_{}[\]]/);
    expect(all).toContain("\"No comí —dije yo— mas ¿por qué sospecháis eso?\"");
    expect(all).toContain("que yo directe ni indirecte no soy parte");
    // A paragraph the transcription breaks inside a sentence is joined again.
    expect(all).toContain("y otros donaires que a mi gusto no lo eran.");
  });

  it("keeps no markup, and pairs its quotation marks", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text.normalize("NFC")).toBe(text);
      expect(text).toBe(text.trim());
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(715);
    }
    expect(texts.filter((t) => count(t, /"/g) % 2 === 1 || quotesUnpaired(t, "es"))).toEqual([]);
    // Lázaro's taunt to the blind man, which the print never closes, is closed where its passage ends.
    expect(all).toContain("\"¿Cómo, y olistes la longaniza y no el poste? ¡Olé! ¡Olé! —le dije yo.\"");
    // The blind man's denial closes as the print does, without the space the transcription leaves before the mark.
    expect(all).toContain("no es posible\"");
  });

  it("ends every passage on a sentence or a clause, the jar's long sentence cut at a comma", () => {
    // The sentence in which the blind man breaks the jar on Lázaro's face is longer than a card, and groupCut cuts it
    // at a comma where no ; or : will do: the one passage that ends inside a sentence.
    expect(texts.filter((text) => !endsComplete(text, "es")).map((text) => text.slice(-40))).toEqual([" ojos por mejor gustar el sabroso licor,"]);
    expect(all).toContain("un poco cerrados los ojos por mejor gustar el sabroso licor, sintió el desesperado ciego");
  });
});

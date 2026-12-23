// El coloquio de los perros, Miguel de Cervantes (scripts/works/es/el-coloquio-de-los-perros.mjs): checks the built book
// file directly (public/books/el-coloquio-de-los-perros.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=el-coloquio-de-los-perros --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage, with what the cut took out
// between them; the checks hold before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TALE_STAGES, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/el-coloquio-de-los-perros.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; REVISION: { revid: number; title: string } };
const load = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/es/el-coloquio-de-los-perros.mjs", import.meta.url).href)) as Module;
/** Passages as cut, before any review. */
const AS_CUT = 364;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("El coloquio de los perros (el-coloquio-de-los-perros)", () => {
  it("is one book, at the usual size", () => {
    expect(book.id).toBe("el-coloquio-de-los-perros");
    expect(book.books).toEqual(["El coloquio de los perros"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search, and no credit line", async () => {
    const { default: work, REVISION } = await load();
    expect(work).toMatchObject({
      id: "el-coloquio-de-los-perros",
      title: "El coloquio de los perros",
      englishTitle: "The Dialogue of the Dogs",
      language: "es",
      author: "Miguel de Cervantes",
      category: "novels",
      yearLabel: "1613",
    });
    expect(work.description).toBe(
      "Desde la noche en que Cipión y Berganza se descubren capaces de hablar hasta el alba que interrumpe su coloquio, la última de las novelas ejemplares.",
    );
    expect(work.credit).toBeUndefined();
    expect(REVISION).toEqual({ revid: 1350486, title: "El coloquio de los perros (1825)" });
  });

  it("cites its passages by the five stages of the story, each a fifth of them", () => {
    expect(book.sections).toEqual(TALE_STAGES.es.map((stage) => [0, stage]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on Cipión's first words and closes with the frame's last", () => {
    expect(texts[0]).toMatch(/^CIPIÓN\.—Berganza amigo, dejemos esta noche el Hospital en guarda de la confianza/);
    expect(texts.at(-1)).toMatch(/—Vamos —dijo el alférez\. Y, con esto, se fueron\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const heading of ["CIPIÓN Y BERGANZA o EL COLOQUIO", "Novela y coloquio que pasó entre Cipión y Berganza"]) expect(all).not.toContain(heading);
  });

  it("keeps the speakers as printed, and leaves out the editor's bracketed marks", () => {
    expect(count(all, /(^|\s)CIPIÓN\.—/g)).toBeGreaterThan(60);
    expect(count(all, /(^|\s)BERGANZA\.—«?/g)).toBeGreaterThan(60);
    expect(all).not.toMatch(/[[\]]/);
    expect(all).toContain("se llama algórico, el cual sentido no quiere decir lo que la letra suena");
    expect(all).toContain("se llamaba Angulo el Malo, de otro Angulo, no autor, sino representante");
  });

  it("keeps the Camacha's prophecy on lines of its own, both times Berganza quotes it", () => {
    expect(passageWith("Volverán en su forma verdadera")).toContain("viesen lo siguiente:\nVolverán en su forma verdadera\ncuando vieren con presta diligencia\nderribar los soberbios levantados,\n");
    expect(passageWith("Volverán a su forma verdadera")).toMatch(/Volverán a su forma verdadera\ncuando vieren con presta diligencia\n/);
  });

  it("closes and reopens the poet's and the actor's speeches, in straight marks inside the «» of Berganza's tale, where a passage cuts them", () => {
    for (const needle of ["Désta —respondió el primero—: Sale Su Santidad", "Imaginad vos desde aquí", "¡Cuerpo de tal! ¿Esta apariencia tan grandiosa"]) {
      expect(count(passageWith(needle), /"/g) % 2, needle).toBe(0);
    }
    expect(all).toContain('«"Désta —respondió el primero—: Sale Su Santidad');
    expect(all).toContain('¿Esta apariencia tan grandiosa se ha de perder?"»');
  });

  it("keeps no markup, and pairs its quotation marks", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[_{}<>*~\u00AD\u200B-\u200F\u2060-\u2064\uA7F7\uE000-\uF8FF]/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text).toBe(text.trim());
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(715);
    }
    expect(texts.filter((t) => count(t, /"/g) % 2 === 1 || count(t, /“/g) !== count(t, /”/g) || quotesUnpaired(t, "es"))).toEqual([]);
  });

  it("ends every passage on a sentence or a clause", () => {
    expect(texts.filter((text) => !endsComplete(text, "es"))).toEqual([]);
  });
});

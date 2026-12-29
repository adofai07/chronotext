// La vorágine, José Eustasio Rivera (scripts/works/es/la-voragine.mjs): checks the built book file directly
// (public/books/la-voragine.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-voragine --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/la-voragine.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Page = { title: string; html: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, string, number][];
  RUNS: Record<string, number>;
  sections: (pages: Page[]) => { label: string; paragraphs: string[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 2161;
/** The number of runs between the print's ornaments in each part. */
const RUNS: [string, number][] = [["Primera parte", 39], ["Segunda parte", 38], ["Tercera parte", 46]];
/** The novel's first passage and its last, as cut. */
const FIRST = "Señor Ministro:\nDe acuerdo con los deseos de S. S. he arreglado para la publicidad los manuscritos de Arturo Cova";
const LAST = "Ni rastros de ellos.\n¡Los devoró la selva!";
/** The text with its whitespace and quotation marks gone (a cut may add marks; line marks and breaks are layout). */
const bare = (text: string) => text.replace(/[\s\u2063«»“”]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("La vorágine (la-voragine)", () => {
  it("is one book, La vorágine", () => {
    expect(book.id).toBe("la-voragine");
    expect(book.books).toEqual(["La vorágine"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search, and no credit (as the other Wikisource works)", async () => {
    const work = (await load<Module>("../../../scripts/works/es/la-voragine.mjs")).default;
    expect(work).toMatchObject({ id: "la-voragine", title: "La vorágine", englishTitle: "The Vortex", language: "es", author: "José Eustasio Rivera", category: "novels", yearLabel: "1924" });
    expect(work.description).toBe(
      "Desde la fuga de Arturo Cova con Alicia por los llanos de Casanare hasta el último cable del cónsul, la selva y las caucherías que devoran a los hombres.",
    );
    expect(work.credit).toBeUndefined();
  });

  it("has the Prólogo, the fragment of Cova's letter, each part's runs between ornaments, numbered, and the Epílogo", () => {
    const labels = ["Prólogo", "Fragmento de la carta de Arturo Cova", ...RUNS.flatMap(([part, runs]) => Array.from({ length: runs }, (_, i) => `${part} · ${i + 1}`)), "Epílogo"];
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens with Rivera's letter to the Minister and closes on the Consul's cable, without the Vocabulario", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The glossary's entries ("Bongo, lanchón de madera.") and the fragment's caption, its section's label.
    for (const left of ["lanchón de madera", "Acochinar, acobardar", "(Fragmento de la carta"]) expect(all, left).not.toContain(left);
    expect(passageWith("Los que un tiempo creyeron que mi inteligencia irradiaría")).toMatch(/^«\.\.\.Los que un tiempo .* sin dejar más que ruido y desolación»\.$/);
  });

  it("keeps the letters' salutations and signatures, the songs and the cable on lines of their own", () => {
    // The letter's closing and signature, on lines of their own where a review joins them to its last paragraph.
    expect(passageWith("José Eustasio Rivera.")).toMatch(/(?:^|para adicionarlos a guisa de epílogo\.\n)Soy de S\. S\. muy atento servidor,\nJosé Eustasio Rivera\.$/);
    // A song, the text after it a line below, where a review joins it to the song's passage.
    expect(passageWith("Corazón no seas caballo;")).toMatch(/cantaron a dúo:\nCorazón no seas caballo;\naprendé a tener vergüenza;\nal que te quiera, querelo,\ny al que no, no le hagás fuerza\.(?:$|\nY la pala del remo en la onda)/);
    expect(passageWith("El domingo la vi en misa,")).toContain("el sábado el desengaño...\ny el domingo a buscar otra\nporque solo no me amaño.");
    expect(passageWith("Barrera»\nDelante de Clarita")).toContain("su desgraciado admirador,\nBarrera»\nDelante de Clarita me fue entregada esta carta.");
  });

  it("sets the transcription's mismatched quotation marks right, and the capitals its modernising lost", () => {
    expect(all).not.toMatch(/“[^”»“«]{1,40}»/);
    expect(passageWith("Porque soy “rumbero”")).toContain("»—Porque soy “rumbero” y voy a salir a exploración.");
    expect(passageWith("Yo soy Zárraga")).toContain("«—Yo soy Zárraga —dijo uno.");
    expect(all).not.toMatch(/[^.]\. fue /);
    expect(all).toContain("temeroso de hallar a mi hijo. Fue la primera vez que no quise verlo.");
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[_*\u2063\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(990);
    }
  });

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "es"), `…${text.slice(-40)}`).toBe(true);
      expect(quotesUnpaired(text, "es"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("keeps every word of the novel, in order", async () => {
    const { PAGES, sections } = await load<Module>("../../../scripts/works/es/la-voragine.mjs");
    const files = PAGES.map(([, , revid]) => new URL(`../../../.cache/web/es/ws/parse-${revid}.json`, import.meta.url));
    if (!files.every((file) => existsSync(file))) return;
    const pages = files.map((file) => {
      const { parse } = JSON.parse(readFileSync(file, "utf8")) as { parse: { title: string; text: string } };
      return { title: parse.title, html: parse.text };
    });
    expect(bare(texts.join(""))).toBe(bare(sections(pages).flatMap((s) => s.paragraphs).join("")));
  });
});

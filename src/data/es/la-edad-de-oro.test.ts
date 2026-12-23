// La Edad de Oro, José Martí (scripts/works/es/la-edad-de-oro.mjs): checks the built book file directly
// (public/books/la-edad-de-oro.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-edad-de-oro --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/la-edad-de-oro.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Item = { text: string } | symbol;
type Issue = { book: string; sections: { label: string; items: Item[] }[] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; issues: (text: string) => Issue[] };
type Gutenberg = { gutenbergText: (helpers: { fetchText: (id: number) => Promise<string> }, id: number, sha256: string) => Promise<string> };

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/19898.txt", import.meta.url);
const SHA256 = "0babd5e5b2b0ba5915e63776221de2af04c84d17c22fe13280b49ccfa15da689";
/** Passages as cut, before any review. */
const AS_CUT = 1246;
/** Each issue's pieces, as the magazine titles them. */
const ISSUES = [
  [
    "A los niños que lean «La Edad de Oro»", "Tres héroes", "Dos milagros", "Meñique", ...Array.from({ length: 7 }, (_, i) => `Meñique · ${i + 1}`),
    "Cada uno a su oficio", "La Ilíada, de Homero", "Un juego nuevo y otros viejos", "Bebé y el señor don Pomposo", "La última página",
  ],
  ["La historia del hombre, contada por sus casas", "Los dos príncipes", "Nené traviesa", "La perla de la mora", "Las ruinas indias", "Músicos, poetas y pintores", "La última página"],
  ["La exposición de París", "El camarón encantado", "El Padre las Casas", "Los zapaticos de rosa", "La última página"],
  ["Un paseo por la tierra de los anamitas", "Historia de la cuchara y el tenedor", "La muñeca negra", "Cuentos de elefantes", "Los dos ruiseñores", "La galería de las máquinas", "La última página"],
];
/** The text with its whitespace and quotation marks gone (a cut may add marks; line breaks are layout). */
const bare = (text: string) => text.replace(/[\s«»“”"]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("La Edad de Oro (la-edad-de-oro)", () => {
  it("is the four issues, one book each", () => {
    expect(book.id).toBe("la-edad-de-oro");
    expect(book.books).toEqual(["Número 1", "Número 2", "Número 3", "Número 4"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/es/la-edad-de-oro.mjs")).default;
    expect(work).toMatchObject({ id: "la-edad-de-oro", title: "La Edad de Oro", englishTitle: "The Golden Age", language: "es", author: "José Martí", category: "fairy-tales-kids", yearLabel: "1889" });
    expect(work.description).toBe(
      "Desde la carta a los niños que abre el primer número hasta La última página del cuarto, la revista entera que Martí escribió para los niños de América.",
    );
    expect(work.credit).toBeUndefined();
  });

  it("cites each piece of an issue by its title, and Meñique's parts by their numbers, in order", () => {
    expect(book.sections).toEqual(ISSUES.flatMap((pieces, b) => pieces.map((label) => [b, label])));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(book.sections.length - 1);
  });

  it("opens with Martí's word to the children and closes on the last page of the fourth issue", () => {
    expect(texts[0].startsWith("Para los niños es este periódico, y para las niñas, por supuesto.")).toBe(true);
    expect(texts.at(-1)!.endsWith("Hay que ir de vez en cuando a vivir en lo natural, y a conocer la selva.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Produced by", "A mademoiselle Marie", "/P", "P/"]) expect(all, left).not.toContain(left);
  });

  it("keeps the poems' lines and stanzas, and the lines naming each piece's source", () => {
    expect(passageWith("Iba un niño travieso")).toBe(
      "Iba un niño travieso\nCazando mariposas;\nLas cazaba el bribón, les daba un beso,\nY después las soltaba entre las rosas.\n\nPor tierra, en un estero,\nEstaba un sicomoro;\nLe da un rayo de sol, y del madero\nMuerto, sale volando un ave de oro.",
    );
    expect(passageWith("(Del francés, de Laboulaye)")).toMatch(/^\(Del francés, de Laboulaye\)\nCuento de magia, donde se relata la historia del sabichoso Meñique/);
    expect(passageWith("Fábula nueva del filósofo norteamericano Emerson")).toMatch(/^Fábula nueva del filósofo norteamericano Emerson\nLa montaña y la ardilla\nTuvieron su querella:\n/);
    expect(passageWith("Hay sol bueno y mar de espuma,")).toMatch(/^Hay sol bueno y mar de espuma,\nY arena fina, y Pilar\nQuiere salir a estrenar\nSu sombrerito de pluma\./);
  });

  it("cuts the Annamese theatre's long sentence after its commas, and sets right the father's question", () => {
    expect(passageWith("cuando viene un rey de ganar una batalla,")).toMatch(/y otro como de ataque cuando viene un rey de ganar una batalla,$/);
    expect(all).toContain("«y mi niña me deja solo?» Ella escondió la cabecita");
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[_*#\u2060\uA7F7\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(990);
    }
  });

  it("ends every passage on a sentence (or a comma where a long one is cut), with its quotation marks paired", () => {
    // Martí's sentences longer than a card, which groupCut cuts at a comma where no ; or : will do: three in the
    // Iliad's story, one in the Indian ruins and six in the walk through Annam, the theatre's among them (10 of the
    // 1,246 passages; CUT_LIMITS_ES in src/data/books.test.ts allows 1%).
    expect(texts.filter((text) => !endsComplete(text.trim(), "es")).map((text) => text.slice(-40))).toEqual([
      "tregua que hubo entre los dos ejércitos,",
      " que vuelva a ayudarlos en los combates,",
      " a su amo Patroclo,—y las diosas amigas,",
      "e Chichén, aquellos potentados de Uxmal,",
      "vivir sin deseo, y que el dulce nirvana,",
      "ielo sino como vienen los hombres todos,",
      "uando viene un rey de ganar una batalla,",
      "de veras con los pensamientos del drama,",
      " da dolor de cabeza, y le parece odiosa,",
      "ies de Buda, cuando no había remedio ya,",
    ]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "es"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(FILE))("keeps every word of the four issues, in order", async () => {
    const { gutenbergText } = await load<Gutenberg>("../../../scripts/works/es/_gutenberg.mjs");
    const { issues } = await load<Module>("../../../scripts/works/es/la-edad-de-oro.mjs");
    const text = await gutenbergText({ fetchText: async () => readFileSync(FILE, "utf8") }, 19898, SHA256);
    const source = issues(text).flatMap((i) => i.sections.flatMap((s) => s.items.flatMap((item) => (typeof item === "symbol" ? [] : [item.text]))));
    expect(bare(texts.join(""))).toBe(bare(source.join("")));
  });
});

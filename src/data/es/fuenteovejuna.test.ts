// Fuenteovejuna, Lope de Vega (scripts/works/es/fuenteovejuna.mjs): checks the built book file directly
// (public/books/fuenteovejuna.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=fuenteovejuna --no-catalog
// The boundary and placement reviews may later join neighbouring passages of an act, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/fuenteovejuna.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Act = { label: string; speeches: { speaker: string; lines: string[] }[] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; parseActs: (text: string) => Act[] };
type Gutenberg = { gutenbergText: (helpers: { fetchText: (id: number) => Promise<string> }, id: number, sha256: string) => Promise<string> };

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/60198.txt", import.meta.url);
const SHA256 = "ef00be27398a86e90f93f2f06172f893d7c2820eb649322def5dba682787e354";
/** Passages as cut, before any review. */
const AS_CUT = 375;
/** The text with its whitespace and quotation marks gone (a cut may close and reopen a quotation). */
const bare = (text: string) => text.replace(/[\s«»]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("Fuenteovejuna (fuenteovejuna)", () => {
  it("is one book, Fuenteovejuna", () => {
    expect(book.id).toBe("fuenteovejuna");
    expect(book.books).toEqual(["Fuenteovejuna"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/es/fuenteovejuna.mjs")).default;
    expect(work).toMatchObject({
      id: "fuenteovejuna",
      title: "Fuenteovejuna",
      englishTitle: "Fuenteovejuna",
      language: "es",
      author: "Lope de Vega",
      category: "plays-epics",
      format: "play",
      yearLabel: "1619",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Desde la llegada del Comendador a la villa hasta el perdón de los Reyes Católicos a todo el pueblo, la comedia entera en sus tres actos.",
    );
    // A Gutenberg text asks for no credit.
    expect(work.credit).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Fuenteovejuna"]);
  });

  it("has the three acts in order", () => {
    expect(book.sections).toEqual(["primero", "segundo", "tercero"].map((act) => [0, `Acto ${act}`]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(2);
  });

  it("opens on the Comendador's arrival and closes on the comedy's last lines", () => {
    expect(texts[0].startsWith("COMENDADOR. ¿Sabe el maestre que estoy\nen la villa?\nFLORES. Ya lo sabe.\n")).toBe(true);
    expect(texts.at(-1)!.endsWith("FRONDOSO. Su majestad habla, en fin,\ncomo quien tanto ha acertado.\nY aquí, discreto senado,\nFUENTE OVEJUNA da fin.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps every line of verse on its own line, the lower-case ones too", () => {
    expect(passageWith("Fernán Gómez de Guzmán?")).toContain("COMENDADOR. Y ¿sabe también que soy\nFernán Gómez de Guzmán?");
    expect(passageWith("Es llave la cortesía")).toContain("Es llave la cortesía\npara abrir la voluntad;\ny para la enemistad\nla necia descortesía.");
    expect(all).not.toContain("\uE012");
  });

  it("takes out Castro's bracketed emendations, bringing back the readings of 1619 his notes give", () => {
    expect(all).not.toMatch(/[[\]]/);
    for (const reading of ["Esto llamaros imito,", "porque ¿es materia el rigor", "Pues ¿la espada ha de volver", "Ellos en sembrar nos ponen tasa:", "a un lado de un delincuente", "las obras, no hay quien las crea.", "que no quieren escuchar", "esposo y padres honrados;", "Ya los Católicos Reyes,", "¿Lo que mujeres son en las venganzas,", "Que lea, que éste es mejor."]) {
      expect(all, reading).toContain(reading);
    }
    expect(passageWith("¡Maldiga el cielo el poeta,")).toContain("MENGO. ¡Maldiga el cielo el poeta,");
    expect(all).toMatch(/^ALCALDE\. /m);
    expect(all).toMatch(/^SOLDADO\. /m);
    // The print's own "JUAN ROJO" headings stay; those Castro completed in brackets are "JUAN" again.
    expect(all).not.toMatch(/ESTEBAN\]|\[ROJO|CIMBRANOS/);
    expect(count(all, /^JUAN\. /gm)).toBeGreaterThanOrEqual(6);
    // His points for a missing line, and his "(?)".
    expect(all).not.toMatch(/^\.\.\.|\n\.\.\.|\(\?\)/);
    expect(passageWith("Ya va.")).toContain("BARRILDO. Ya va.");
    expect(passageWith("con naranjada las saca,")).toContain("con naranjada las saca,");
  });

  it("leaves out Castro's note and glosses, the stage directions and the front and back matter", () => {
    for (const left of ["Como tantas otras comedias", "Américo Castro", "descuidado, ajeno", "Diccionario de Autoridades", "Falta un verso", "El original", "Hablan en ella", "Salen el", "Cantan", "Vase", "Dentro", "Aparte", "Nota del Transcriptor", "ÍNDICE"]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).not.toMatch(/\(_|_\)|^FIN$/m);
  });

  it("gives the songs with no heading to the musicians, and keeps the songs' and coplas' «» paired", () => {
    expect(passageWith("Sea bien venido\nel comendadore\nde rendir las tierras\ny matar los hombres.\n¡Vivan los Guzmanes!")).toMatch(/^MÚSICOS\. Sea bien venido\n/);
    expect(passageWith("Entre las ramas se esconde")).toMatch(/\n«¿Para qué te ascondes,\nniña gallarda\?»$/);
    expect(passageWith("Acercóse él caballero")).toMatch(/^MÚSICOS\. «Que mis linces deseos\nparedes pasan\.»\n/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[_\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(715);
    }
  });

  it("ends every passage on a sentence but where a long speech is cut at a line or a speech breaks off, with its quotation marks paired", () => {
    // The Comendador's first sentence to the Maestre, on how he came to the maestrazgo, is longer than a card, so his
    // speech is cut where a line ends on a comma; and Frondoso's speech breaks off unpunctuated where the Regidor
    // finishes the redondilla. A review may join the two halves of the Comendador's speech again: it then reads as one,
    // his name before it once (the next passage records the name it repeats; speechSeams in scripts/lib/repeats.mjs).
    const cut = texts.filter((text) => !endsComplete(text.trim(), "es")).map((text) => text.slice(-40));
    expect(["l pontífice santo\nPío segundo sus bulas,", "enester;\nde eso no hay que entristeceros"]).toEqual(expect.arrayContaining(cut));
    expect(passageWith("Pío segundo sus bulas,")).toMatch(/Pío segundo sus bulas,(?:$|\ny después las suyas Paulo\n)/);
    expect(texts.filter((text) => text.includes("\nCOMENDADOR. y después las suyas Paulo"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "es"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(FILE))("keeps every line of the play, in order", async () => {
    const { gutenbergText } = await load<Gutenberg>("../../../scripts/works/es/_gutenberg.mjs");
    const { parseActs } = await load<Module>("../../../scripts/works/es/fuenteovejuna.mjs");
    const text = await gutenbergText({ fetchText: async () => readFileSync(FILE, "utf8") }, 60198, SHA256);
    const speeches = parseActs(text).flatMap((act) => act.speeches);
    // Each passage names the speaker of each speech it holds, and of the speech it opens inside.
    const speakers = [...new Set(speeches.map((speech) => speech.speaker))].map((s) => s.replace(/[.]/g, "\\."));
    const words = all.replace(new RegExp(`(^|\\n)(?:${speakers.join("|")})\\. `, "g"), "$1");
    expect(bare(words)).toBe(bare(speeches.flatMap((speech) => speech.lines).join("")));
  });
});

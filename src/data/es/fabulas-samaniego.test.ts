// Fábulas, Félix María de Samaniego (scripts/works/es/fabulas-samaniego.mjs): checks the built book file directly
// (public/books/fabulas-samaniego.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=fabulas-samaniego --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a fable, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/fabulas-samaniego.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Fable = { book: string; label: string; dedication: string | null; lines: string[] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; parseFables: (text: string) => Fable[] };
type Gutenberg = { gutenbergText: (helpers: { fetchText: (id: number) => Promise<string> }, id: number, sha256: string) => Promise<string> };

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/55206.txt", import.meta.url);
const SHA256 = "d8f4531bec5b34ddda39307392ddaefae758c72f1de1ce11561ae2be81ac91a2";
/** Passages as cut, before any review. */
const AS_CUT = 858;
/** The nine books, and how many fables each has. */
const BOOKS: [string, number][] = [
  ["Libro primero", 20],
  ["Libro segundo", 20],
  ["Libro tercero", 15],
  ["Libro cuarto", 25],
  ["Libro quinto", 25],
  ["Libro sexto", 12],
  ["Libro séptimo", 12],
  ["Libro octavo", 9],
  ["Libro nono", 19],
];
/** The text with its whitespace and quotation marks gone (a cut may close and reopen a speech). */
const bare = (text: string) => text.replace(/[\s«»]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** The passages of the fable labelled `label`, in order. */
const fable = (label: string) => book.passages.filter(([section]) => book.sections[section][1] === label).map(([, , text]) => text);

/** True when `passages` are `asCut` in order, some neighbours joined into one with a line break between them (a review's merge). */
const joinedFrom = (asCut: string[], passages: string[]) => {
  let at = 0;
  const runs = passages.every((text) => {
    for (let end = at + 1; end <= asCut.length; end++) {
      if (asCut.slice(at, end).join("\n") === text) {
        at = end;
        return true;
      }
    }
    return false;
  });
  return runs && at === asCut.length;
};

describe("Fábulas (fabulas-samaniego)", () => {
  it("is the nine books", () => {
    expect(book.id).toBe("fabulas-samaniego");
    expect(book.books).toEqual(BOOKS.map(([name]) => name));
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/es/fabulas-samaniego.mjs")).default;
    expect(work).toMatchObject({
      id: "fabulas-samaniego",
      title: "Fábulas",
      englishTitle: "Fables",
      language: "es",
      author: "Félix María de Samaniego",
      category: "fairy-tales-kids",
      yearLabel: "1781–1784",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Desde la dedicatoria a los alumnos del Seminario Vascongado hasta la fábula del Elefante y los demás animales, las 157 fábulas de sus nueve libros.",
    );
    // A Gutenberg text asks for no credit.
    expect(work.credit).toBeUndefined();
  });

  it("has the 157 fables, each a section of its book, labelled with its number and its title, in order", () => {
    expect(book.sections).toHaveLength(157);
    BOOKS.forEach(([, fables], b) => {
      const labels = book.sections.filter(([index]) => index === b).map(([, label]) => label);
      expect(labels).toHaveLength(fables);
      labels.forEach((label, i) => expect(label).toMatch(new RegExp(`^(?:Prólogo\\. )?${i + 1}\\. \\p{Lu}[^.\\[\\]]+$`, "u")));
    });
    expect(book.sections[0]).toEqual([0, "1. El Asno y el Cochino"]);
    expect(book.sections).toContainEqual([5, "Prólogo. 1. El Pastor y el Filósofo"]);
    expect(book.sections.at(-1)).toEqual([8, "19. El Elefante, el Toro, el Asno y los demás animales"]);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(156);
  });

  it("opens on the dedication to the Seminary's pupils and closes on the last fable's moral", () => {
    expect(texts[0].startsWith("Á LOS CABALLEROS ALUMNOS DEL REAL SEMINARIO PATRIÓTICO VASCONGADO\nOh jóvenes amables\nQue, en vuestros tiernos años,")).toBe(true);
    expect(texts.at(-1)!.endsWith("Por la misma razón entre los hombres\nSe desprecia una idea ventajosa.\n¡Qué preocupación tan peligrosa!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps each fable's lines, its moral and the dedications, and no passage runs from one fable into the next", () => {
    // A fable's passages as cut; a review may join neighbours, a line break between them, as the fable's lines run on.
    const cigarra = [
      "Cantando la Cigarra,\nPasó el verano entero\nSin hacer provisiones\nAllá para el invierno.\nLos fríos la obligaron\nÁ guardar el silencio,\nY á acogerse al abrigo\nDe su estrecho aposento.",
      "Vióse desproveída\nDel preciso sustento,\nSin mosca, sin gusano,\nSin trigo, sin centeno.",
      "Habitaba la Hormiga\nAllí tabique en medio,\nY con mil expresiones\nDe atención y respeto\nLa dijo:—Doña Hormiga,\nPues que en vuestros graneros\nSobran las provisiones\nPara vuestro alimento,\nPrestad alguna cosa\nCon que viva este invierno\nEsta triste Cigarra,\nQue alegre en otro tiempo,\nNunca conoció el daño,\nNunca supo temerlo.",
      "No dudéis en prestarme,\nQue fielmente prometo\nPagaros con ganancias,\nPor el nombre que tengo.—\nLa codiciosa Hormiga\nRespondió con denuedo,\nOcultando á la espalda\nLas llaves del granero:\n—¡Yo prestar lo que gano\nCon un trabajo inmenso!",
      "Díme pues, holgazana,\n¿Qué has hecho en el buen tiempo?\n—Yo, dijo la Cigarra,\nÁ todo pasajero\nCantaba alegremente\nSin cesar ni un momento.",
      "—¡Hola! ¿conque cantabas\nCuando yo andaba al remo?\nPues ahora que yo como,\nBaila ¡pese á tu cuerpo!",
    ];
    expect(joinedFrom(cigarra, fable("2. La Cigarra y la Hormiga"))).toBe(true);
    expect(fable("6. El León vencido por el Hombre")).toEqual([
      "Cierto artífice pintó\nUna lucha, en que valiente,\nUn Hombre tan solamente\nÁ un horrible León venció.\nOtro León que el cuadro vió,\nSin preguntar por su autor,\nEn tono despreciador\nDijo: Bien se deja ver\nQue es pintar como querer;\nY no fué león el pintor.",
    ]);
    for (const dedication of ["Á DON JAVIER MARÍA DE MUNIVE É IDIÁQUEZ CONDE DE PEÑAFLORIDA, DIRECTOR PERPETUO DE LA REAL SOCIEDAD VASCONGADA DE LOS AMIGOS DEL PAÍS.", "Á DON TOMÁS DE IRIARTE", "EL AUTOR Á SUS VERSOS.", "Á ELISA"]) {
      expect(passageWith(dedication).startsWith(`${dedication}\n`), dedication).toBe(true);
    }
  });

  it("leaves out the editor's apparatus, the pictures and Samaniego's prose prologue", () => {
    for (const left of ["ABREVIATURAS", "INTRODUCCIÓN", "Toro Gómez", "PRÓLOGO DEL AUTOR", "Muchos son los sabios", "ADVERTENCIA", "APÉNDICE", "VOCABULARIO", "ÍNDICE", "MAPAS", "[imagen]", "Armand Colin"]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).not.toMatch(/\[\d+\]|[[\]_]/);
    expect(passageWith("Lo allana y facilita")).toContain("Lo allana y facilita\nEl tiempo y el trabajo.");
  });

  it("closes the three speeches the transcription leaves open, and sets the dashes as dashes", () => {
    expect(passageWith("No haber gloria cumplida en este mundo!»")).toMatch(/^«¡Oh qué pesar! ¡oh qué dolor profundo,\nNo haber gloria cumplida en este mundo!»/);
    expect(all).toContain("Quedar desnarigado, pero vivo.»");
    expect(all).toContain("No volveré al colmenar.—»");
    expect(all).toContain("La dijo:—Doña Hormiga,");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[_\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(66);
      expect(text.length).toBeLessThanOrEqual(715);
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

  it.skipIf(!existsSync(FILE))("keeps every line of the fables, in order", async () => {
    const { gutenbergText } = await load<Gutenberg>("../../../scripts/works/es/_gutenberg.mjs");
    const { parseFables } = await load<Module>("../../../scripts/works/es/fabulas-samaniego.mjs");
    const text = await gutenbergText({ fetchText: async () => readFileSync(FILE, "utf8") }, 55206, SHA256);
    const fables = parseFables(text);
    expect(fables).toHaveLength(157);
    expect(bare(all)).toBe(bare(fables.flatMap((f) => [f.dedication ?? "", ...f.lines]).join("")));
  });
});

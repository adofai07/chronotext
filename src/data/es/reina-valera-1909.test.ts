// La Santa Biblia, Reina-Valera 1909 (scripts/works/es/reina-valera-1909.mjs): the built book file, read directly, so it
// runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=reina-valera-1909 --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter; the checks hold either way.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const work = JSON.parse(readFileSync(new URL("../../../public/books/reina-valera-1909.json", import.meta.url), "utf8")) as CompactWork;
const texts = work.passages.map(([, , text]) => text);
const all = texts.join("\n");

type Module = { default: Record<string, unknown> & { books: { title: string }[] }; EMPTY: string[]; VERSES: number; STANZAS: string[]; SUBSCRIBED: string[] };
const loadModule = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/es/reina-valera-1909.mjs", import.meta.url).href)) as Module;

/** The 66 books as the file's \h lines name them, with their chapter counts. */
const BOOKS: Array<[string, number]> = [
  ["Génesis", 50], ["Éxodo", 40], ["Levítico", 27], ["Números", 36], ["Deuteronomio", 34], ["Josué", 24], ["Jueces", 21], ["Rut", 4],
  ["1 Samuel", 31], ["2 Samuel", 24], ["1 Reyes", 22], ["2 Reyes", 25], ["1 Crónicas", 29], ["2 Crónicas", 36], ["Esdras", 10],
  ["Nehemías", 13], ["Ester", 10], ["Job", 42], ["Salmos", 150], ["Proverbios", 31], ["Eclesiastés", 12], ["Cantar de los Cantares", 8],
  ["Isaías", 66], ["Jeremías", 52], ["Lamentaciones", 5], ["Ezequiel", 48], ["Daniel", 12], ["Oseas", 14], ["Joel", 3], ["Amós", 9],
  ["Abdías", 1], ["Jonás", 4], ["Miqueas", 7], ["Nahum", 3], ["Habacuc", 3], ["Sofonías", 3], ["Hageo", 2], ["Zacarías", 14],
  ["Malaquías", 4], ["San Mateo", 28], ["Marcos", 16], ["San Lucas", 24], ["Juan", 21], ["Hechos", 28], ["Romanos", 16],
  ["1 Corintios", 16], ["2 Corintios", 13], ["Gálatas", 6], ["Efesios", 6], ["Filipenses", 4], ["Colosenses", 4],
  ["1 Tesalonicenses", 5], ["2 Tesalonicenses", 3], ["1 Timoteo", 6], ["2 Timoteo", 4], ["Tito", 3], ["Filemón", 1], ["Hebreos", 13],
  ["Santiago", 5], ["1 Pedro", 5], ["2 Pedro", 3], ["1 Juan", 5], ["2 Juan", 1], ["3 Juan", 1], ["Judas", 1], ["Apocalipsis", 22],
];

/** Each passage with its chapter label ("Génesis 1:") and verse range. */
const passages = work.passages.map(([section, , text, suffix]) => {
  const [from, to = from] = (suffix ?? "").split("–").map(Number);
  return { chapter: work.sections[section][1], from, to, text };
});
/** The one passage holding verse `n` of `chapter` ("Juan 3:"). */
const verse = (chapter: string, n: number) => {
  const found = passages.filter((p) => p.chapter === chapter && p.from <= n && n <= p.to);
  expect(found, `${chapter}${n}`).toHaveLength(1);
  return found[0];
};
/** The last verse of a chapter. */
const last = (chapter: string) => Math.max(...passages.filter((p) => p.chapter === chapter).map((p) => p.to));

describe("La Santa Biblia, Reina-Valera 1909 (reina-valera-1909)", () => {
  it("has the 66 books in canonical order, each with all its chapters as sections", () => {
    expect(work.id).toBe("reina-valera-1909");
    expect(work.books).toEqual(BOOKS.map(([name]) => name));
    expect(work.sections).toHaveLength(1189);
    expect(work.sections).toEqual(BOOKS.flatMap(([name, chapters], b) => Array.from({ length: chapters }, (_, c) => [b, `${name} ${c + 1}:`])));
    // 19,224 as cut; the reviews may join at most 60% of them (the corpus tests' rule).
    expect(work.passages.length).toBeGreaterThan(Math.ceil(19224 * 0.4));
    expect(work.passages.length).toBeLessThanOrEqual(19224);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const meta = (await loadModule()).default;
    expect(meta).toMatchObject({
      id: "reina-valera-1909",
      title: "La Santa Biblia, Reina-Valera 1909",
      englishTitle: "The Holy Bible, Reina-Valera 1909",
      language: "es",
      author: "Casiodoro de Reina y Cipriano de Valera",
      category: "series-canons",
      yearLabel: "1909",
      format: "verse",
    });
    expect(meta.description).toBe(
      "Desde el Génesis hasta el Apocalipsis, los 66 libros del Antiguo y el Nuevo Testamento en la traducción de Reina y Valera, revisión de 1909.",
    );
    // eBible.org's text is public domain and asks for no credit line.
    expect(meta.credit).toBeUndefined();
  });

  it("cites every verse once, in order, leaving out the file's empty verse numbers", async () => {
    const { EMPTY, VERSES } = await loadModule();
    let previous: (typeof passages)[number] | undefined;
    let count = 0;
    for (const p of passages) {
      expect(p.to, `${p.chapter}${p.from}`).toBeGreaterThanOrEqual(p.from);
      const expected = previous?.chapter === p.chapter ? previous.to + 1 : 1;
      expect(`${p.chapter}${p.from}`).toBe(`${p.chapter}${expected}`);
      count += p.to - p.from + 1;
      previous = p;
    }
    expect(EMPTY).toHaveLength(18);
    expect(count).toBe(VERSES);
    expect(VERSES).toBe(31102 - 18);
    // Each padded chapter ends on its last verse with words.
    expect([last("Números 12:"), last("Job 38:"), last("Job 40:"), last("Oseas 11:"), last("Jonás 1:"), last("Hechos 19:"), last("2 Corintios 13:")]).toEqual([15, 38, 19, 11, 16, 40, 13]);
    expect([last("Génesis 50:"), last("Salmos 119:"), last("Apocalipsis 22:")]).toEqual([26, 176, 21]);
  });

  it("opens on Génesis 1:1 and closes on Apocalipsis 22:21", () => {
    expect(passages[0]).toMatchObject({ chapter: "Génesis 1:", from: 1 });
    expect(texts[0].startsWith("EN el principio crió Dios los cielos y la tierra. Y la tierra estaba desordenada y vacía")).toBe(true);
    expect(passages.at(-1)).toMatchObject({ chapter: "Apocalipsis 22:", to: 21 });
    expect(texts.at(-1)!.endsWith("La gracia de nuestro Señor Jesucristo sea con todos vosotros. Amén.")).toBe(true);
    expect(work.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(work.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps famous verses word for word, the psalms' titles in verse 1 and the chapters' first word in capitals", () => {
    expect(verse("Juan 3:", 16).text).toContain(
      "Porque de tal manera amó Dios al mundo, que ha dado á su Hijo unigénito, para que todo aquel que en él cree, no se pierda, mas tenga vida eterna.",
    );
    expect(verse("Salmos 23:", 1).text).toContain("Salmo de David. JEHOVÁ es mi pastor; nada me faltará.");
    expect(verse("Juan 1:", 1).text).toContain("EN el principio era el Verbo, y el Verbo era con Dios, y el Verbo era Dios.");
    expect(verse("Génesis 1:", 3).text).toContain("Y dijo Dios: Sea la luz: y fué la luz.");
  });

  it("closes up the stray spaces after ¿ ¡ and (, and leaves out the stanza letters of Salmos 119", async () => {
    const { STANZAS } = await loadModule();
    expect(all).not.toMatch(/[¿¡(] /);
    expect(verse("Génesis 3:", 9).text).toContain("¿Dónde estás tú?");
    expect(verse("Génesis 28:", 17).text).toContain("¡Cuán terrible es este lugar!");
    expect(verse("Salmos 3:", 2).text).toContain("No hay para él salud en Dios. (Selah.)");
    expect(STANZAS).toHaveLength(22);
    expect(verse("Salmos 119:", 1).text.startsWith("BIENAVENTURADOS los perfectos de camino")).toBe(true);
    expect(verse("Salmos 119:", 9).text).toContain("¿Con qué limpiará el joven su camino?");
    expect(all).not.toMatch(/\b(?:ALEPH|DALETH|TZADDI|SAMECH)\b/);
  });

  it("keeps the subscriptions the file runs into the last verse of Romanos to Hebreos", async () => {
    const { SUBSCRIBED } = await loadModule();
    expect(SUBSCRIBED).toHaveLength(14);
    expect(verse("Romanos 16:", 27).text.endsWith("Amén. Fué escrita de Corinto á los Romanos, enviada por medio de Febe, diaconisa de la iglesia de Cencreas.")).toBe(true);
    expect(verse("Hebreos 13:", 25).text.endsWith("Amén. Fué escrita á los Hebreos desde Italia con Timoteo.")).toBe(true);
  });

  it("closes and reopens an aside in parentheses that runs past a passage, and keeps the text clean", () => {
    expect(verse("Deuteronomio 2:", 12).text).toMatch(/^\(?Y en Seir habitaron antes los Horeos/);
    const unpaired = texts.filter((text) => (text.match(/\(/g) ?? []).length !== (text.match(/\)/g) ?? []).length);
    expect(unpaired).toEqual([]);
    const failing = texts.filter((text) => markupFor("es").test(text) || /[[\]{}<>|\\_*"«»“”\u0000-\u001F\u00AD\u200B]|\d/.test(text) || text !== text.normalize("NFC"));
    expect(failing).toEqual([]);
  });

  it("ends passages where a sentence or clause ends, but for a sentence longer than its verses allow", () => {
    // A passage ends on a verse, and where a sentence runs on over more verses than a card holds, on a verse that ends
    // on a comma: the lists of towns, families and forebears (Josué 15, Esdras 10, Nehemías 7 and 10, the genealogy of
    // San Lucas 3) and the long periods of 2 Reyes 17, Ezequiel 36, Hechos 15 and Efesios 1; and in the Benedictus
    // (San Lucas 1:67–74), one sentence over thirteen verses, on a verse with no mark. 12 of 19,224 as cut; a review may
    // join such a passage to the one before it, which ends it on the same verse, or to the one after, which ends it
    // where the sentence does (Nehemías 7:46–53 and 10:14–21 are so joined).
    const asCut = [
      "Josué 15:20–27",
      "2 Reyes 17:7–10",
      "Esdras 10:33–40",
      "Nehemías 7:46–53",
      "Nehemías 10:14–21",
      "Ezequiel 36:1–3",
      "San Lucas 1:67–74",
      "San Lucas 3:23–29",
      "San Lucas 3:30–36",
      "Hechos 15:22–25",
      "Efesios 1:3–9",
      "Efesios 1:15–20",
    ];
    const ends = (range: string) => range.replace(/\d+–(?=\d+$)/, "");
    const cut = passages.filter((p) => !endsComplete(p.text.trim(), "es")).map((p) => `${p.chapter}${p.to}`);
    expect(asCut.map(ends)).toEqual(expect.arrayContaining(cut));
    expect(new Set(texts).size).toBe(texts.length);
  });
});

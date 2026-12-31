// El sí de las niñas, Leandro Fernández de Moratín (scripts/works/es/el-si-de-las-ninas.mjs): checks the built book
// file directly (public/books/el-si-de-las-ninas.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=el-si-de-las-ninas --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/el-si-de-las-ninas.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Scene = { label: string; speeches: { speaker: string; lines: string[] }[] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; parseScenes: (text: string) => Scene[] };
type Gutenberg = { gutenbergText: (helpers: { fetchText: (id: number) => Promise<string> }, id: number, sha256: string) => Promise<string> };

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/50027.txt", import.meta.url);
const SHA256 = "df2c51a0c90d5885df56c213ab6dfc7cd0319e74eb111760c2829c8a6a276987";
/** Passages as cut, before any review. */
const AS_CUT = 430;
/** The speakers, as the list of characters names them. */
const SPEAKERS = ["DON DIEGO", "DON CARLOS", "DOÑA FRANCISCA", "DOÑA IRENE", "RITA", "SIMON", "CALAMOCHA"];
/** The scenes of each act: nine, sixteen and thirteen. */
const ACTS: [string, number][] = [["primero", 9], ["segundo", 16], ["tercero", 13]];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI"];
/** The text with its whitespace gone. */
const bare = (text: string) => text.replace(/\s/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("El sí de las niñas (el-si-de-las-ninas)", () => {
  it("is one book, El sí de las niñas", () => {
    expect(book.id).toBe("el-si-de-las-ninas");
    expect(book.books).toEqual(["El sí de las niñas"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/es/el-si-de-las-ninas.mjs")).default;
    expect(work).toMatchObject({
      id: "el-si-de-las-ninas",
      title: "El sí de las niñas",
      englishTitle: "The Maidens' Consent",
      language: "es",
      author: "Leandro Fernández de Moratín",
      category: "plays-epics",
      format: "play",
      yearLabel: "1806",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Desde la impaciencia de don Diego en la posada de Alcalá hasta su bendición a doña Francisca y don Carlos, la comedia entera en sus tres actos.",
    );
    // A Gutenberg text asks for no credit.
    expect(work.credit).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["El sí de las niñas"]);
  });

  it("has the three acts' 38 scenes in order", () => {
    const labels = ACTS.flatMap(([act, scenes]) => ROMAN.slice(0, scenes).map((scene) => `Acto ${act}, escena ${scene}`));
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens on Don Diego's impatience and closes on his blessing", () => {
    expect(texts[0].startsWith("DON DIEGO. ¿No han venido todavía?\nSIMON. No Señor.\n")).toBe(true);
    expect(texts.at(-1)!.endsWith("DON CARLOS. ¡Bendita sea tanta bondad!\nDON DIEGO. Hijos, bendita sea la de Dios.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker as the list of characters does, at the start of a line", () => {
    for (const text of texts) {
      expect(text, text).toMatch(new RegExp(`^(?:${SPEAKERS.join("|")})\\. `));
      for (const line of text.split("\n")) {
        const speaker = /^([A-ZÁÉÍÓÚÑ ]+)\. /.exec(line)?.[1];
        if (speaker) expect(SPEAKERS, line).toContain(speaker);
      }
    }
    for (const abbreviation of ["D. DIE.", "D.ª FCA.", "D.ª IRE.", "D. CAR.", "CALAM."]) expect(all, abbreviation).not.toContain(abbreviation);
  });

  it("leaves out the stage directions, the cast lines and the front and back matter, and keeps the dialogue's own parentheses", () => {
    for (const left of ["NOTA DE TRANSCRIPCIÓN", "ÍNDICE", "PERSONAS", "El teatro representa", "TEATRO OSCURO", "Sale D. Diego de su cuarto", "Apartándose de la ventana", "FIN.", "LIBRERÍA MAYOL"]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).not.toMatch(/\(_|_\)|^DON DIEGO, SIMON\.$/m);
    expect(passageWith("Rita amiga, por Dios")).toContain("¿Qué fuga es esta?... Rita amiga, por Dios, ten cuidado");
    expect(passageWith("aquel caribe de D. Bruno")).toContain("aquel caribe de D. Bruno (Dios le haya coronado de gloria) los veinte y los treinta reales");
    // The letter Don Diego reads out, in its «», whole (the reviews join the speeches after it).
    expect(passageWith("«Bien mio:")).toMatch(/^DON DIEGO\. «Bien mio: si no consigo hablar con usted, .* olvide para siempre á su infeliz amigo\.—Cárlos de Urbina\.»(?:\n|$)/);
    // Doña Francisca at the window: her speech goes on after the direction it opens with.
    expect(passageWith("DOÑA FRANCISCA. Yo soy...")).toMatch(/DOÑA FRANCISCA\. Yo soy\.\.\.$/);
  });

  it("keeps the print's spelling", () => {
    for (const kept of ["muger", "esplicarse", "habia", "segun", "D. Cárlos"]) expect(all, kept).toContain(kept);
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

  it("ends every passage on a sentence, with its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "es"), `…${text.slice(-40)}`).toBe(true);
      expect(quotesUnpaired(text, "es"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("reads a speech two passages share on as one where a review joins them, its speaker named once", () => {
    // Simón's complaint of the posada (Acto primero, escena I) is a paragraph of prose cut at a sentence. The passage
    // that opens on its second half names him again; it records that name and the space the cut took out (speechSeams
    // in scripts/lib/repeats.mjs), so a merge with the passage before reads on in the same paragraph, his name given
    // once.
    expect(passageWith("Y sobre todo, cansa la mugre del cuarto")).toMatch(/(?:^SIMON\. |cansa el dormir\.\.\. )Y sobre todo, cansa la mugre del cuarto/);
    expect(all).not.toMatch(/cansa el dormir\.\.\.\s*SIMON\. /);
  });

  it.skipIf(!existsSync(FILE))("keeps every word of the dialogue, in order", async () => {
    const { gutenbergText } = await load<Gutenberg>("../../../scripts/works/es/_gutenberg.mjs");
    const { parseScenes } = await load<Module>("../../../scripts/works/es/el-si-de-las-ninas.mjs");
    const text = await gutenbergText({ fetchText: async () => readFileSync(FILE, "utf8") }, 50027, SHA256);
    const speeches = parseScenes(text).flatMap((scene) => scene.speeches);
    // Each passage names the speaker of each speech it holds, and of the speech it opens inside.
    const words = all.replace(new RegExp(`(^|\\n)(?:${SPEAKERS.join("|")})\\. `, "g"), "$1");
    expect(bare(words)).toBe(bare(speeches.flatMap((speech) => speech.lines).join("")));
  });
});

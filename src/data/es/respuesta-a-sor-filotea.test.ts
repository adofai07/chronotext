// Respuesta a sor Filotea de la Cruz, Sor Juana Inés de la Cruz (scripts/works/es/respuesta-a-sor-filotea.mjs): checks
// the built book file directly (public/books/respuesta-a-sor-filotea.json), so it runs before the work is in the
// catalog. Rebuild with
//   node scripts/build-books.mjs --only=respuesta-a-sor-filotea --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a stage; the checks hold either way.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TALE_STAGES, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/respuesta-a-sor-filotea.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; letterParagraphs: (page: unknown) => string[] };
type Wikisource = { renderedText: (html: string) => unknown };
const MODULE = "../../../scripts/works/es/respuesta-a-sor-filotea.mjs";

/** The revision the module pins, as the build caches it (the coverage check is skipped without it, e.g. on a fresh clone). */
const CACHE = new URL("../../../.cache/web/es/ws/parse-1189454.json", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 323;
/** The text without blanks and the quotation marks a cut may add. */
const bare = (text: string) => text.replace(/[“”\s]+/g, "");

describe("Respuesta a sor Filotea de la Cruz (respuesta-a-sor-filotea)", () => {
  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>(MODULE)).default;
    expect(work).toMatchObject({
      id: "respuesta-a-sor-filotea",
      title: "Respuesta a sor Filotea de la Cruz",
      englishTitle: "Reply to Sor Filotea",
      language: "es",
      author: "Sor Juana Inés de la Cruz",
      category: "memoirs-letters",
      yearLabel: "1691",
    });
    expect(work.description).toBe(
      "Desde la disculpa por su largo silencio hasta la firma de 1691, la carta en que sor Juana cuenta su vida de estudiosa y defiende el saber de las mujeres.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Respuesta a sor Filotea de la Cruz"]);
  });

  it("is one book cut as the short tales are, cited by the five stages of the letter", () => {
    expect(book.books).toEqual(["Respuesta a sor Filotea de la Cruz"]);
    expect(book.sections).toEqual(TALE_STAGES.es.map((stage) => [0, stage]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(TALE_STAGES.es.length - 1);
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.25));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("opens with her greeting and closes with the dateline and her signature, on its own line", () => {
    expect(texts[0].startsWith("MUY ILUSTRE Señora, mi Señora: No mi voluntad, mi poca salud y mi justo temor han suspendido tantos días mi respuesta.")).toBe(true);
    expect(all).toContain("De este convento de N. Padre San Jerónimo de Méjico, a primero día del mes de marzo de mil seiscientos y noventa y un años.");
    expect(texts.at(-1)!.endsWith("B. V. M. vuestra más favorecida\nJuana Inés de la Cruz")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(all).toContain("Ut desint vires, tamen est laudanda voluntas: hac ego contentos, auguror esse Deos.");
    expect(all).toContain("Si Aristóteles hubiera guisado, mucho más hubiera escrito.");
  });

  it("leaves out the page's title line and sets its dashes and quotation marks", () => {
    expect(all).not.toContain("Respuesta de la poetisa");
    expect(all).not.toMatch(/--|"/);
    expect(all).toContain("ni ajenas reprensiones —que he tenido muchas—, ni propias reflejas —que he hecho no pocas—, han bastado");
    expect(all).toContain("Pues por la —en mí dos veces infeliz— habilidad de hacer versos");
    expect(all).toContain("con aquel: “No conviene a la santa ignorancia que deben, este estudio;");
    expect(all).toContain("“por mí no se untarán los quicios, ni arderán las teas”");
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("es"));
      expect(text).not.toMatch(/[\u0000-\u0009\u000B-\u001F\u00AD\u200B]/);
      expect(text.normalize("NFC")).toBe(text);
    }
  });

  it("ends every passage but the signature and one long sentence's cut on a sentence or clause, paired and within a card", () => {
    // Her sentence on the Roman triumph, at which a soldier called out the victor's faults, is longer than a card, and
    // groupCut cuts it at a comma where no ; or : will do; the signature, the last passage, has no mark.
    expect(texts.filter((text) => !endsComplete(text.trim(), "es")).map((text) => text.slice(-40))).toEqual([
      "la República y otros nombres gloriosos—,",
      "tra más favorecida\nJuana Inés de la Cruz",
    ]);
    expect(texts.at(-1)!.endsWith("\nJuana Inés de la Cruz")).toBe(true);
    for (const text of texts) {
      const count = (re: RegExp) => (text.match(re) ?? []).length;
      expect(count(/“/g), text.slice(0, 60)).toBe(count(/”/g));
      expect(quotesUnpaired(text, "es")).toBe(false);
      expect(text.length).toBeGreaterThanOrEqual(28);
      expect(text.length).toBeLessThanOrEqual(715);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(CACHE))("keeps every word of the letter, in order", async () => {
    const { renderedText } = await load<Wikisource>("../../../scripts/works/es/_wikisource.mjs");
    const { letterParagraphs } = await load<Module>(MODULE);
    const html = JSON.parse(readFileSync(CACHE, "utf8")).parse.text as string;
    expect(bare(texts.join(""))).toBe(bare(letterParagraphs(renderedText(html)).join("")));
  });
});

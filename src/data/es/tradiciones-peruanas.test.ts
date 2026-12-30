// Tradiciones peruanas, Ricardo Palma (scripts/works/es/tradiciones-peruanas.mjs): checks the built book file directly
// (public/books/tradiciones-peruanas.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=tradiciones-peruanas --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "tradiciones-peruanas";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Item = { text: string } | symbol;
type Tradicion = { title: string; sections: { label: string; items: Item[] }[] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; TITLES: string[]; tradiciones: (text: string) => Tradicion[] };
type Gutenberg = { gutenbergText: (helpers: { fetchText: (id: number) => Promise<string> }, id: number, sha256: string) => Promise<string> };

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/77298.txt", import.meta.url);
const SHA256 = "ebd183963e38c6a96fe0daa9be52121434c6d48b0eef04cea0de4f19eff1ca57";
/** Passages as cut, before any review. */
const AS_CUT = 2022;
/** The text with its whitespace and quotation marks gone (a cut may add marks; line breaks are layout). */
const bare = (text: string) => text.replace(/[\s«»“”"]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("Tradiciones peruanas (tradiciones-peruanas)", () => {
  it("is the 51 tradiciones of the 1918 selection, one book each, in its order", async () => {
    const { TITLES } = await load<Module>(`../../../scripts/works/es/${ID}.mjs`);
    expect(book.id).toBe(ID);
    expect(TITLES).toHaveLength(51);
    expect(book.books).toEqual(TITLES);
    expect(book.books[0]).toBe("Un predicador de lujo");
    expect(book.books.at(-1)).toBe("Gethsemaní");
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/es/${ID}.mjs`)).default;
    expect(work).toMatchObject({ id: ID, title: "Tradiciones peruanas", englishTitle: "Peruvian Traditions", language: "es", author: "Ricardo Palma", category: "series-canons", yearLabel: "1872–1910" });
    expect(work.description).toBe(
      "Desde el sermón del padre Samamé en Huacho hasta Gethsemaní, cincuenta y una tradiciones del Perú virreinal y republicano en la selección de 1918.",
    );
    expect(work.credit).toBeUndefined();
  });

  it("cites a tradición by its title, or by its numbered parts, with the titles the print gives them", () => {
    const labels = (title: string) => book.sections.filter(([b]) => book.books[b] === title).map(([, label]) => label);
    expect(labels("Un predicador de lujo")).toEqual(["Un predicador de lujo"]);
    expect(labels("Las orejas del alcalde")).toEqual(["1", "2", "3", "4"]);
    expect(labels("Rudamente, pulidamente, mañosamente")).toEqual([
      "1. En que el lector hace conocimiento con una hembra del coco, de rechupete y tilín",
      "2. Mano de historia",
      "3. Donde el lector hallará tres retruécanos no rebuscados, sino históricos",
      "4. Donde se comprueba que a la larga el toro fina en el matadero y el ladrón en la horca",
      "5. En que se copia una sentencia que puede arder en un candil",
    ]);
    expect(labels("Un virrey hereje y un campanero bellaco")).toEqual(["1. Azotes por un repique", "2. El virrey hereje", "3. La venganza de un campanero"]);
    // What comes before a tradición's first part is cited by its title.
    expect(labels("La gatita de Mari-Ramos que halaga con la cola y araña con las manos")[0]).toBe("La gatita de Mari-Ramos que halaga con la cola y araña con las manos");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(book.sections.length - 1);
  });

  it("opens with the padre Samamé and closes on José Maní's protest, without the editors' matter", () => {
    expect(texts[0].startsWith("El padre Samamé, de la orden dominica, en treinta años que tuvo de conventual no predicó más que una vez")).toBe(true);
    expect(texts.at(-1)!.endsWith("y que yo no tuve arte ni parte en que lo llevaran a la cárcel, y\n¡Aleluya! ¡Aleluya!\nCada cual está a la suya.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The preface, the autobiography, subtitles, dedications, the date of writing, the notes and the catalogue.
    for (const left of ["Inauguramos esta Colección", "Amorcillos de estudiante", "CRÓNICA DE LA ÉPOCA", "CUENTO DISPARATADO", "Carlos Toribio Robinet", "En el Album de la Señora", "(1870)", "La Broma_ fué un periódico", "Que hace correr zurrón", "BIOGRAFÍAS Y RETRATOS", "Virreyes y Gobernantes", "[A]", "[B]", "FIN"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the verse's lines, the pasquines and the romancillo's title on lines of their own", () => {
    expect(passageWith("Ya murió la esperanza")).toMatch(/que copio por referirse a nuestra atriz:\nLAMENTOS Y SUSPIROS DE LA «PERRICHOLI» POR LA AUSENCIA DE SU AMANTE EL SR\. D\. MANUEL DE AMAT A LOS REINOS DE ESPAÑA\nYa murió la esperanza\nde mis deseos,\n/);
    expect(passageWith("ESTE GALLO YA NO CANTA")).toContain("el cartel que sigue:\nESTE GALLO YA NO CANTA,\nSE LE SECÓ LA GARGANTA.\nY como de costumbre");
    expect(all).toContain("cemita fría.");
  });

  it("keeps the text clean, in the print's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[_*#\u2060\uA7F7\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(990);
    }
    for (const kept of ["fué", "dió"]) expect(all, kept).toContain(kept);
  });

  it("ends every passage on a sentence (or a comma where a long one is cut), with its quotation marks paired", () => {
    // Three sentences longer than a card, which groupCut cuts at a comma where no ; or : will do: the sentence against
    // Leonor Michel that Rudamente, pulidamente, mañosamente copies, and in Cosas tiene el rey cristiano que parecen de
    // pagano the string of Vázquez de Acuña's titles and the escribano's certificate.
    expect(texts.filter((text) => !endsComplete(text.trim(), "es")).map((text) => text.slice(-40))).toEqual([
      "s oficios más bajos y viles de la casa,»",
      "s de Tabliega en la merindad de Montijo,",
      "padre Prepósito le dió el agua bendita,»",
    ]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "es"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(count(text, /"/g) % 2, text).toBe(0);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!existsSync(FILE))("keeps every word of every tradición, in order", async () => {
    const { gutenbergText } = await load<Gutenberg>("../../../scripts/works/es/_gutenberg.mjs");
    const { tradiciones } = await load<Module>(`../../../scripts/works/es/${ID}.mjs`);
    const text = await gutenbergText({ fetchText: async () => readFileSync(FILE, "utf8") }, 77298, SHA256);
    const source = tradiciones(text).flatMap((t) => t.sections.flatMap((s) => s.items.flatMap((item) => (typeof item === "symbol" ? [] : [item.text]))));
    expect(bare(texts.join(""))).toBe(bare(source.join("")));
  });

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["santa limeña.", "Sabido es que en la"], // Los mosquitos de Santa Rosa
      ["comer conmigo.", "Así estimulaba"], // La proeza de Benites
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});

// El sombrero de tres picos, Pedro Antonio de Alarcón (scripts/works/es/el-sombrero-de-tres-picos.mjs): checks the
// built book file directly (public/books/el-sombrero-de-tres-picos.json), so it runs before the work is in the catalog.
// Rebuild with
//   node scripts/build-books.mjs --only=el-sombrero-de-tres-picos --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "el-sombrero-de-tres-picos";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Block = { text: string };
type Source = { source: string; text: string; pages: { page: number }[] };
type Module = {
  default: Record<string, unknown>;
  CHAPTERS: [string, string][];
  sectionsOf: (source: Source) => { label: string; blocks: Block[] }[];
};
type Ocr = { ocrSources: (file: string, sha256: string) => Source[] };

/** Passages as cut, before any review. */
const AS_CUT = 666;
/** The chapters' labels, as the index heads them. */
const CHAPTERS = [
  "De cuándo sucedió la cosa", "De cómo vivía entonces la gente", "Do ut des", "Una mujer vista por fuera", "Un hombre visto por fuera y por dentro",
  "Habilidades de los dos cónyuges", "El fondo de la felicidad", "El hombre del sombrero de tres picos", "¡Arre, burra!", "Desde la parra",
  "El bombardeo de Pamplona", "Diezmos y primicias", "Le dijo el grajo al cuervo", "Los consejos de Garduña", "Despedida en prosa",
  "Un ave de mal agüero", "Un alcalde de monterilla", "Donde se verá que el tío Lucas tenía el sueño muy ligero", "Voces clamantes in deserto",
  "La duda y la realidad", "¡En guardia, caballero!", "Garduña se multiplica", "Otra vez el desierto y las consabidas voces", "Un rey de entonces",
  "La estrella de Garduña", "Reacción", "¡Favor al Rey!", "¡Ave María Purísima! ¡Las doce y media y sereno!", "Post nubila.... Diana",
  "Una señora de clase", "La pena del Talión", "La fe mueve las montañas", "Pues ¿y tú?", "También la Corregidora es guapa", "Decreto imperial",
  "Conclusión, moraleja y epílogo",
];
/** Each chapter's first words, its drop capital given back (the passage that opens the chapter starts with them). */
const OPENINGS = [
  "Comenzaba este largo Siglo", "En Andalucía, por ejemplo", "En aquel tiempo, pues,", "La última y acaso", "El tío Lucas era más feo",
  "Amaba, pues, locamente", "Adorábanse, sí,", "Eran las dos de una tarde", "Por donde quiera que pasaban", "Mientras así discurrían",
  "Dios te guarde, Frasquita....", "Repuesto el Corregidor", "Hora y media después", "Entre tanto, el Corregidor", "Serían las nueve",
  "Sigamos por nuestra parte", "El Sr. Juan López, que como", "Cinco minutos después", "Alcaldes á mí,", "Estaba abierta.... ¡y él,",
  "Abandonemos por ahora", "Cuando Garduña llegó", "La única aventura", "Hallábase ya durmiendo", "Precedámosles nosotros",
  "El Corregidor seguía en la cama", "Entre tanto, la señá Frasquita", "Así gritaba por las calles", "Qué escándalo es este?",
  "La Corregidora recibió", "Mercedes! (exclamó", "Tengan Vds. muy buenas noches", "El tío Lucas fué el primero", "Salido que hubieron",
  "Regresaron en esto", "Piaban los pajarillos",
];
/** The text with its whitespace and quotation marks gone (a cut may add marks; line breaks are layout). */
const bare = (text: string) => text.replace(/[\s«»]/g, "");

describe("El sombrero de tres picos (el-sombrero-de-tres-picos)", () => {
  it("is one book, El sombrero de tres picos", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["El sombrero de tres picos"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/es/${ID}.mjs`)).default;
    expect(work).toMatchObject({ id: ID, title: "El sombrero de tres picos", englishTitle: "The Three-Cornered Hat", language: "es", author: "Pedro Antonio de Alarcón", category: "novels", yearLabel: "1874" });
    expect(work.description).toBe(
      "Desde el cabrero que contaba la historia en una cortijada hasta los esposos que vuelven a su molino, el Corregidor enamorado de la molinera señá Frasquita y la venganza del tío Lucas.",
    );
    // A text read from a public-domain scan asks for no credit.
    expect(work.credit).toBeUndefined();
    // Read from the scan by OCR and corrected, but not proofread as a whole: the reader says a few words may be wrong.
    expect(work.caution).toBe("ocr");
  });

  it("has the dedication, the prefacio and the 36 chapters, in order", () => {
    const labels = ["Dedicatoria", "Prefacio del autor", ...CHAPTERS.map((title, i) => `${i + 1}. ${title}`)];
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens each chapter on its first words, with the drop capital the OCR lost", () => {
    const first = (section: number) => book.passages.find(([s]) => s === section)![2];
    OPENINGS.forEach((opening, i) => expect(first(i + 2).startsWith(opening), opening).toBe(true));
    // The opening lines Surya lost beside the drop capital, and the two lines of dialogue it lost in chapter XXXIV.
    expect(all).toContain("Estaba abierta.... ¡y él, al marcharse, había oído á su mujer cerrarla con llave, tranca y cerrojo! Por consiguiente");
    expect(all).toContain("El Corregidor seguía en la cama, tal y como acababa de verlo el tío Lucas por el ojo de la llave.");
    expect(all).toContain("Regresaron en esto á la sala el Corregidor y el tío Lucas, vestido cada cuál con su propia ropa.");
    expect(all).toContain("acostado con mi mujer.» —¡Pobre Lucas!—suspiró la señá Frasquita. —¡Pobre de mí!—murmuró la Corregidora tranquilamente.");
  });

  it("opens on Alarcón's dedication and closes on the tiempos simbolizados por el sombrero de tres picos", () => {
    expect(texts[0]).toBe("Al señor\nD. José Salvador de Salvador\nDedicó esta obra\nP. A. de Alarcon.");
    expect(texts[1].startsWith("Pocos españoles, aun contando á los menos sabidos y leídos, desconocerán la historieta vulgar")).toBe(true);
    expect(texts.at(-1)!.endsWith("sin que los sombreros de copa que ya usaba todo el mundo pudiesen hacerles olvidar aquellos tiempos simbolizados por el sombrero de tres picos.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps the lines the print sets apart, and leaves out the edition's prologue and the page furniture", () => {
    expect(all).toContain("merecedora de haber salido á luz.»\nJulio de 1874.");
    expect(all).toContain("La orden decía así:\n«Para el mejor servicio de S. M. el Rey Nuestro Señor (Q. D. G.), prevengo á Lucas Fernández, molinero, de estos vecinos,");
    expect(all).toContain("caso de desobediencia. —El Alcalde:\n»Juan López.»");
    // Luis Alfonso's review, the title pages, the running heads, the index and the library's lines.
    for (const gone of ["Luis Alfonso", "UNA OPINIÓN", "OCTAVA EDICIÓN", "PÉREZ DUBRULE", "EL SOMBRERO DE TRES PICOS", "TORONTO", "ÍNDICE", "FIN"]) expect(all, gone).not.toContain(gone);
    // No figure but a date or a year of the story's (the stray page and signature numbers are gone).
    expect([...new Set(all.match(/\d+/g))].sort()).toEqual(["10", "11", "12", "1789", "1793", "1805", "1812", "1814", "1820", "1823", "1837", "1874", "4", "8", "9"]);
  });

  it("reads the OCR's marks as the print sets them", () => {
    // Every dash is a dash, and a hyphen joins two letters (tragi-cómico, Carlo-Magno, espanta-pájaros).
    expect(all.match(/.?-.?/g)!.every((s) => /^\p{L}-\p{L}$/u.test(s))).toBe(true);
    expect(count(all, /-/g)).toBe(8);
    // No ; or : after a dash or a «, where the OCR read them for ¡ and ¿, and no space inside ¡ ¿ « or before ! ?.
    expect(all).not.toMatch(/[—«] ?[;:]|[¡¿«] | [!?»]/);
    expect(all).toContain("—¡Hay más! (dijo el abuelo de la novia:) hasta en el libro de la Doctrina");
    expect(all).toContain("(exclamaron valerosamente las muchachas.) ¡Diga V. otra vez su Relación; que es muy divertida!");
    // No pictograph, Greek or Cyrillic letter the OCR put for a mark or a drop capital, and nothing invisible.
    expect(all).not.toMatch(/[\u{1F000}-\u{1FFFF}\u0370-\u03FF\u0400-\u04FF\u2060-\u2064\uE000-\uF8FF]/u);
    // The » the print sets at the start of each line of a quotation goes, but the one that opens a paragraph.
    expect(all).toContain("«Señora, yo no soy ladrón, ni asesino: el ladrón y el asesino.... de mi honra, está en mi casa, acostado con mi mujer.»");
    // The words a fold in the paper hides on p. 72, as the 1901 and 1907 printings give them, not the OCR's guess.
    expect(all).toContain("—¿Yo? ¡Mira lo que no sé!.... Porque, como entonces yo sería otro y no el que soy ahora");
    expect(all).not.toMatch(/rek ere|lo q /);
  });

  it("keeps every passage within a card, with its quotation marks paired, ending on a sentence but for two long periods cut at a comma", () => {
    expect(texts.filter((text) => markupFor("es").test(text) || /^\s|\s$/.test(text) || text.normalize("NFC") !== text || text.length > scaled(650, "es"))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "es"))).toEqual([]);
    expect(texts.filter((text) => !endsComplete(text.trim(), "es")).map((text) => text.slice(-40))).toEqual([" con su carencia de toda libertad municipal ó política,", "que se encargaban de enviar por delante sus señorías),"].map((end) => end.slice(-40)));
  });

  it("holds every letter of the dedication, the prefacio and the chapters, in order", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/es/${ID}.mjs`);
    const { ocrSources } = await load<Ocr>("../../../scripts/works/es/_ocr.mjs");
    const zip = fileURLToPath(new URL(`../../../scripts/sources/${ID}/alarcon-1885-ocr.zip`, import.meta.url));
    const [source] = ocrSources(zip, "f39f9bb5f87a492cb1d84558a00fb279446f570966740e3847ba3f021ff00ee6");
    const text = sectionsOf(source)
      .flatMap(({ blocks }) => blocks.map((block) => block.text))
      .join(" ");
    expect(bare(all)).toBe(bare(text));
  });
});

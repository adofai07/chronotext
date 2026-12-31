// Cartas de relación, Hernán Cortés (scripts/works/es/cartas-de-relacion.mjs): checks the built book file directly
// (public/books/cartas-de-relacion.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=cartas-de-relacion --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a letter; the checks hold either way.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "cartas-de-relacion";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Source = { source: string; text: string; pages: { page: number; label: string | null; start: number; end: number }[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  SOURCE: string;
  SOURCE_SHA256: string;
  KEEP_VA: string[];
  GRAVES: string[];
  letterParagraphs: (sources: Source[]) => { title: string; paragraphs: string[] }[];
};
const MODULE = `../../../scripts/works/es/${ID}.mjs`;

/** The five letters, in order. */
const TITLES = ["Primera", "Segunda", "Tercera", "Cuarta", "Quinta"].map((n) => `${n} carta de relación`);
/** Passages as cut, before any review: 187, 684, 658, 253 and 513. */
const AS_CUT = 2295;
/** A letter's passages. */
const of = (title: string) => book.passages.filter(([section]) => book.books[book.sections[section][0]] === title).map(([, , text]) => text);
/** The text without blanks, the line mark and the quotation marks a cut may add. */
const bare = (text: string) => text.replace(/[«»\s\uE000]+/g, "");
/** A figure the letters write: a day of the month ("á 16 de julio", "á 10 dias") or a year ("de 1519", "año de 23"). */
const MONTHS = "enero|febrero|marzo|abril|mayo|julio|agosto|setiembre|otubre|octubre|octobre|noviembre|diciembre";
const DATE = new RegExp(`^\\d{1,2}\\s+(?:d[ií]as\\b|(?:de|del mes de)\\s+(?:${MONTHS})\\b)`, "u");

describe("Cartas de relación (cartas-de-relacion)", () => {
  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>(MODULE)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Cartas de relación",
      englishTitle: "Letters from Mexico",
      language: "es",
      author: "Hernán Cortés",
      category: "history-documents",
      yearLabel: "1519–1526",
    });
    expect(work.description).toBe(
      "Desde la carta de la Villa Rica de la Veracruz en 1519 hasta la expedición a las Hibueras, la conquista de México contada a Carlos V en cinco cartas.",
    );
    expect(work.credit).toBeUndefined();
    // Read from the scan by OCR and corrected, but not proofread as a whole: the reader says a few words may be wrong.
    expect(work.caution).toBe("ocr");
    expect(work.books.map((b) => b.title)).toEqual(TITLES);
  });

  it("has a book for each of the five letters, in order, each one section named by its title", () => {
    expect(book.books).toEqual(TITLES);
    expect(book.sections).toEqual(TITLES.map((title, i) => [i, title]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    for (const title of TITLES) expect(of(title).length, title).toBeGreaterThan(100);
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("opens each letter with its salutation and closes it with its date and signature", () => {
    const [first, second, third, fourth, fifth] = TITLES.map(of);
    expect(first[0].startsWith("Muy altos y muy poderosos, excelentisimos principes, muy católicos y muy grandes reyes y señores:\nBien creemos que VV. RR. AA.")).toBe(true);
    expect(first.at(-1)!.endsWith("Fecho á seis dias de julio de 1519 años —Puertocarrero Francisco de Montejo.")).toBe(true);
    expect(second[0].startsWith("Muy alto y poderoso, y muy católico Príncipe, invictísimo Emperador y Señor nuestro: En una nao")).toBe(true);
    expect(second.at(-1)!.endsWith("á 30 de octubre de 1520 años. — De V. S. M. muy humilde siervo y vasallo que los muy reales piés y manos de V. A. besa. — Fernan Cortés")).toBe(true);
    expect(third[0].startsWith("Muy alto y potentísimo Príncipe, Rey católico y invictísimo Emperador, mi Señor: con Alonso de Mendoza")).toBe(true);
    expect(third.at(-1)!.endsWith("que los muy reales piés y manos de V. M. besa. — Hernando Cortés.")).toBe(true);
    expect(fourth[0].startsWith("Muy alto, muy poderoso y excelentísimo Príncipe, muy católico invictisimo Emperador, Rey y Señor:")).toBe(true);
    expect(fourth.at(-1)!.endsWith("que los reales pies y manos de V. M. beso. — Hernando Cortés.")).toBe(true);
    expect(fifth[0].startsWith("S. C. Ces M. En 23 dias del mes de otubre del año pasado de 1525 despaché un navío")).toBe(true);
    expect(texts.at(-1)!.endsWith("— De la ciudad de Tenuxtitan, á 3 de setiembre de 1526 años.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The first letter's inventory of the gifts sent with it, down to the procuradores' signatures.
    expect(all).toContain("Item: cuatro cueros de venados pequeños de que acá hacen los guantes pequeños adobados.");
    expect(all).toContain("ROPA DE ALGODON.");
  });

  it("leaves out Gayangos' introduction, headings, notes and index, the other documents, and what Cortés did not write", () => {
    expect(all).not.toMatch(/INTRODUCCION|INDICE|Gayangos|carta-relaci|Carta de la Justicia y Regimiento|Hernan Cortés al Emperador/);
    // The other documents' headings and opening words (Pasamonte's letter, Ocaña's relation, the letter to the bishop
    // of Osma); Ayllón and Nuño de Guzmán are named in the letters too.
    expect(all).not.toMatch(/Pasamonte|Diego de Ocaña|obispo do Osma|Reverendísimo y muy magnífico Señor|Relacion que hizo el licenciado/);
    // The Seville printing's postscript to the second letter, and the Vienna copyist's line after the first.
    expect(all).not.toMatch(/Después de esta, en el mes de marzo|Las cosas de suso nombradas|Valladolid en la semana santa/);
    // Notes that ran into the text, and their calls.
    expect(all).not.toMatch(/Cuernabaca|Malinalco\.|Hallase tambien escrito|Viena|Coabata|hoy fragmentos|tesonthle/);
    expect(all).not.toMatch(/[†+*¹²³⁴⁵⁶⁷⁸⁹⁰·"]|\p{L}\d/u);
    for (const m of all.matchAll(/\d+/g)) {
      if (m[0].length >= 3) continue;
      const before = all.slice(Math.max(0, m.index - 16), m.index);
      expect(DATE.test(all.slice(m.index)) || /(?:año(?: pasado)?(?: de)?|deste de) $/.test(before), `…${before}${m[0]}${all.slice(m.index + m[0].length, m.index + m[0].length + 12)}`).toBe(true);
    }
    expect(all).toContain("despaché á 16 de julio del año de 1519");
    expect(all).toContain("se partieron de Tesáico á 10 dias del mes de mayo");
    expect(all).not.toMatch(/\b4[45]\d\d\b/);
    // Calls Surya read as a lone i: this edition writes the conjunction as "y", so no i stands alone.
    expect(all).not.toMatch(/(?<![\p{L}\p{N}])[iI](?![\p{L}\p{N}])/u);
    expect(all).toContain("Y el dicho Muteczuma, que todavia estaba preso");
    expect(all).toContain("y darles-ya socorro;");
    expect(all).toContain("llámase Teutiercas; tiene muy hermosas mezquitas");
    expect(all).toContain("el caballo en que yo iba se dejó caer de cansado;");
  });

  it("keeps the print's own graves and hyphens, and only those", async () => {
    const { GRAVES } = await load<Module>(MODULE);
    // Each "à" the print sets, read on the page images; Surya's other graves are the print's acutes.
    expect(all.match(/à/g)).toHaveLength(GRAVES.length);
    expect(all).not.toMatch(/[èìòùÀÈÌÒÙ]/);
    for (const context of GRAVES) expect(all.split(context), context).toHaveLength(2);
    expect(all).toContain("de quien adelante á V. A. faré relacion");
    expect(all).toContain("no provocasen á V. M. á ira contra él");
    expect(all).toContain("E como yo vi el gran daño");
    // Specks read as hyphens, and the hyphens of the print: compounds, and a future or conditional split by its pronoun.
    expect(all).toContain("aunque era ya casi noche y sazon de reposar");
    expect(all).toContain("y con esto se llegó la tarde");
    expect(all.match(/\p{L}+-\p{Ll}+/gu)).toEqual([
      "tierra-firme",
      "irme-ía",
      "darles-ya",
      "carta-cuenta",
      "hacerse-ha",
      "lugar-teniente",
      "hacerse-hian",
      "quedarle-han",
    ]);
    // "Item", as the print sets the 33 heads of the first letter's inventory.
    expect(all).not.toContain("Ítem");
    expect(all.match(/\bItem\b/g)).toHaveLength(33);
    expect(all).toContain("Item: dos aves hechas de hilo");
  });

  it("sets right the words the OCR misread, the tildes of ñ it lost and the commas it read as full stops", () => {
    // f read for t, ll as fl or lf, l as f, and the tilde of an ñ lost, most often where the ñ opens a line ("espa- /
    // ñoles").
    expect(all).not.toMatch(/(?<!\p{L})(?:fierra|aflí|alfí|cabaflos|fas|dano|danada|espanoles?|senor)(?!\p{L})/u);
    expect(all).toContain("despachó luego un su procurador á la isla Española");
    expect(all).toContain("sin haber habido reencuentro ninguno, y luego, porque me pareció");
    expect(all).toContain("estaban muy derramados por la tierra, la cual nos dijo que era muy grande");
    expect(all).toContain("pospuesto todo el temor del daño que se podia seguir");
    expect(all).toContain("habia enviado cierta parte de los dichos españoles á tierra de un señor");
    expect(all).toContain("y que V. M. de ninguna cosa era sabidor");
    expect(all).toContain("iria allá con los otros treinta de caballo");
    expect(all).toContain("porque los de Culúa, que son los vasallos de Muteczuma");
    // A full stop before a word in lower case follows an abbreviation of a form of address ("V. M. que", "V. Excels.
    // mas") but for the four the print sets, one of them at the end of a paragraph ("no á derechas.").
    const stops = [...all.matchAll(/(?<!\p{L})(?!(?:\p{Lu}{1,2}|Ces|Cels|Excels)\.)\p{L}+ ?\. \p{Ll}+/gu)].map((m) => m[0]);
    expect(stops).toEqual(["derechas. preguntada", "firme. aunque", "llevar. y", "bergantin. los"]);
    expect(all).toContain("dado cuenta dello á este Mexicalcingo, que, como dije, se llama agora");
    expect(all).toContain("y pelearon tan reciamente, que nos mataron un caballo");
    expect(all).toContain("que se llama Uzumazintlan, que le habian hallado quemado");
  });

  it("reads y where the OCR read v, and closes up the print's French spacing", async () => {
    const { KEEP_VA } = await load<Module>(MODULE);
    expect(all).not.toMatch(/(?<![\p{L}\p{N}.])v(?![\p{L}\p{N}.])|(?<![\p{L}\p{N}])[Vv]o(?![\p{L}\p{N}])/u);
    expect(all.match(/(?<![\p{L}\p{N}])va(?![\p{L}\p{N}])/gu)).toHaveLength(KEEP_VA.length);
    expect(all).toContain("Muy alto, muy poderoso y excelentísimo Príncipe, muy católico invictisimo Emperador, Rey y Señor:");
    expect(all).toContain("Terná esta ciudad de Iztapalapa doce ó quince mil vecinos;");
    expect(all).toContain("¡Plega Dios que aquellos licenciados no me hagan caer en falta");
    // Barrientos' letter, quoted in the third, without the » the print sets at the head of each of its lines.
    expect(all).toContain("«Nobles señores: dos ó tres cartas he escrito á vuestras mercedes, y no sé si han aportado allá ó no;");
    expect(all).toContain("á no sé cuántos del mes de abril de 1521 años.");
    expect(all).toContain("— A servicio de vuestras mercedes. — Hernando de Barrientos.»");
    // Slips of the print stay.
    expect(all).toContain("como por esta nuestra clacion VV. RR. AA. podrán ver;");
    expect(all).not.toMatch(/ [;:?!,.»]|[¿¡«] /);
    for (const text of texts) {
      expect(text).not.toMatch(markupFor("es"));
      expect(text).not.toMatch(/[\u0000-\u0009\u000B-\u001F\u00AD\u200B\uE000-\uF8FF]/);
      expect(text).not.toMatch(/[^\p{Script=Latin}\P{L}]/u);
      expect(text.normalize("NFC")).toBe(text);
    }
  });

  it("ends every passage on a sentence or clause but where a long one is cut at a comma, keeps its quotations paired, and its passages to a card", () => {
    // Cortés runs his periods on through "y" and "é", and groupCut cuts those longer than a card at a comma where no ;
    // or : will do: 62 of the 2,295 passages as cut (four inside a quotation, which the cut closes with »), too many to
    // list, so they are held to 3% and each to a comma. Three more end as the print does: a line the copy left
    // unfinished ("que al otro"), the second letter's signature ("— Fernan Cortés") and a paragraph with no stop
    // ("gente de á caballo").
    const cut = texts.filter((text) => !endsComplete(text.trim(), "es"));
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(0.03);
    const unpunctuated = cut.filter((text) => !/,»*$/.test(text.trim())).map((text) => text.trim().slice(-25));
    expect(unpunctuated).toEqual(["que al otro", "— Fernan Cortés", "de á caballo"].map((end) => expect.stringContaining(end)));
    for (const text of texts) {
      expect(quotesUnpaired(text, "es"), text.slice(0, 60)).toBe(false);
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(715);
    }
    // The reviews' merges lengthen the typical passage: the median is held to the corpus tests' bound, 480 characters
    // scaled for Spanish (469 with every answer of theirs applied).
    const lengths = texts.map((text) => text.length).sort((a, b) => a - b);
    expect(lengths[Math.floor(lengths.length / 2)]).toBeLessThanOrEqual(528);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("keeps every word of each letter, in order", async () => {
    const { SOURCE, SOURCE_SHA256, letterParagraphs } = await load<Module>(MODULE);
    const { ocrSources } = await load<{ ocrSources: (file: string, sha256: string) => Source[] }>("../../../scripts/works/es/_ocr.mjs");
    const letters = letterParagraphs(ocrSources(SOURCE, SOURCE_SHA256));
    expect(letters.map((letter) => letter.title)).toEqual(TITLES);
    for (const { title, paragraphs } of letters) expect(bare(of(title).join("")), title).toBe(bare(paragraphs.join("")));
  });
});

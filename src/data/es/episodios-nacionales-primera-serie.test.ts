// Episodios Nacionales, Primera Serie, Benito Pérez Galdós: checks the built book file directly
// (public/books/episodios-nacionales-primera-serie.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=episodios-nacionales-primera-serie --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/episodios-nacionales-primera-serie.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/es/episodios-nacionales-primera-serie.mjs", import.meta.url), "utf8");
const meta = (key: string) => source.match(new RegExp(`^  ${key}: "([^"]*)",$`, "m"))?.[1];
const texts = book.passages.map(([, , text]) => text);
// The reviews may merge neighbouring passages of a chapter, joined with a space (or the line break before a verse),
// up to 715 characters; the checks hold before and after them.
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The passages of one book, by its title. */
const textsOf = (title: string) => book.passages.filter(([section]) => book.books[book.sections[section][0]] === title).map(([, , text]) => text);

/**
 * The ten novels: title, chapters, the start of the first passage as cut and the end of the last, which closes on the
 * date Galdós wrote it (a merge only adds the passage after the first, or before the last).
 */
const NOVELS: [string, number, string, string][] = [
  ["Trafalgar", 17, "Se me permitirá que antes de referir el gran suceso de que fui testigo,", "os diré algo más en otro libro.\nMadrid, enero-febrero 1873."],
  ["La corte de Carlos IV", 28, "Sin oficio ni beneficio, sin parientes ni habientes, vagaba por Madrid", "necesito tomar aliento para seguir contando.\nMadrid.—abril-mayo de 1873"],
  ["El 19 de marzo y el 2 de mayo", 34, "En marzo de 1808, y cuando habían transcurrido cuatro meses", "y, por último, nada, absolutamente nada.\nMadrid, julio de 1873."],
  ["Bailén", 34, "—Me hacen ustedes reír con su sencilla ignorancia", "ni con tenazas me han de sacar una palabra más.\nOctubre-noviembre de 1878."],
  ["Napoleón en Chamartín", 30, "El Sr. D. Diego Hipólito Félix de Cantalicio Afán de Ribera,", "pero ese que ahí va, ¿está en su sano juicio?\nEnero de 1874."],
  ["Zaragoza", 31, "Me parece que fué al anochecer del 18 cuando avistamos á Zaragoza.", "cuando yo volvía de Talavera y él de Gerona.\nMarzo-Abril de 1874."],
  ["Gerona", 28, "En el invierno de 1809 a 1810 las cosas de España no podían andar peor.", "hacia el corredor que conducía a la pieza en donde estábamos.\nJunio de 1874."],
  ["Cádiz", 35, "En una mañana del mes de Febrero de 1810 tuve que salir de la Isla,", "Mi madre y yo te esconderemos y huiremos contigo.\nSeptiembre-Octubre, 1874."],
  ["Juan Martín el Empecinado", 30, "Anteriormente he contado a ustedes las hazañas de los ejércitos,", "Recé un Padrenuestro y me volví a Cifuentes.\nDiciembre de 1874."],
  ["La batalla de los Arapiles", 43, "Las siguientes cartas, supliendo ventajosamente mi narración,", "acordaos de Gabriel Araceli, que nació sin nada y lo tuvo todo.\nFebrero-marzo de 1875."],
];

describe("Episodios Nacionales, Primera Serie (episodios-nacionales-primera-serie)", () => {
  it("is the ten novels of the first series, in order", () => {
    expect(book.id).toBe("episodios-nacionales-primera-serie");
    expect(book.books).toEqual(NOVELS.map(([title]) => title));
    // 16,270 as cut; the reviews may join up to 60% of them.
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(16270 * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(16270);
  });

  it("has Spanish metadata, with the English title kept for search", () => {
    expect(meta("title")).toBe("Episodios Nacionales, Primera Serie");
    expect(meta("englishTitle")).toBe("National Episodes, First Series");
    expect(meta("author")).toBe("Benito Pérez Galdós");
    expect(meta("yearLabel")).toBe("1873–1875");
    expect(meta("category")).toBe("series-canons");
    expect(meta("language")).toBe("es");
    expect(meta("description")).toBe(
      "Desde la niñez de Gabriel Araceli en Cádiz y Trafalgar hasta la batalla de los Arapiles, los diez primeros Episodios Nacionales, la guerra de 1805 a 1812.",
    );
    // Gutenberg texts ask for no credit.
    expect(source).not.toMatch(/^  credit:/m);
  });

  it("cites each novel's chapters by their numbers, and Gerona's opening by its title", () => {
    const sections = NOVELS.flatMap(([title, chapters], bookIndex) => [
      ...(title === "Gerona" ? [[bookIndex, "Gerona"]] : []),
      ...Array.from({ length: chapters }, (_, i) => [bookIndex, title === "Gerona" ? `Relación de Andresillo Marijuán · ${i + 1}` : String(i + 1)]),
    ]);
    expect(book.sections).toEqual(sections);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(sections.length - 1);
  });

  it("opens each novel on its first chapter and closes it on the date Galdós wrote it", () => {
    for (const [title, , first, last] of NOVELS) {
      const own = textsOf(title);
      expect(own[0].startsWith(first), title).toBe(true);
      expect(own.at(-1)!.endsWith(last), title).toBe(true);
    }
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps each novel's spelling as its transcription has it", () => {
    // Bailén and Zaragoza keep the accents of their printings; the six respelled to the rules of 2010 have none of them.
    expect(count(textsOf("Bailén").join(" "), / fué /g)).toBeGreaterThan(50);
    expect(count(textsOf("Zaragoza").join(" "), / á /g)).toBeGreaterThan(900);
    for (const title of ["La corte de Carlos IV", "El 19 de marzo y el 2 de mayo", "Napoleón en Chamartín", "Gerona", "Juan Martín el Empecinado", "La batalla de los Arapiles"]) {
      expect(textsOf(title).join(" "), title).not.toMatch(/ (?:fué|sólo|éste|aquél) /);
    }
    // The anonymous names the print sets with asterisks stay.
    expect(all).toContain("la señora Marquesa de ***, persona discreta");
  });

  it("leaves out the front matter, the footnotes, Trafalgar's figure and what follows each FIN", () => {
    for (const gone of [
      "NOTA DE TRANSCRIPCIÓN",
      "Es propiedad",
      "OBRAS DE B. PÉREZ GALDÓS",
      "Ilustración",
      "FIN DE",
      "TRADUCCIONES DE DIVERSAS OBRAS",
      "ÍNDICE",
      "edición ilustrada por Enrique y Arturo Mélida",
      "N. del",
      "Palabras de Nelson",
      "Hoy de Bailén",
      "Diminutivo de Salvador",
      "Nota a pie de página",
      "Royal Sovereign=",
      "RELACIÓN",
    ]) {
      expect(all, gone).not.toContain(gone);
    }
    // Trafalgar's list of the fleets went, the sentence that leads into it stays.
    expect(texts.some((text) => text.endsWith("Poco más o menos, era así:"))).toBe(true);
    // The transcriptions' slips are mended.
    expect(all).toContain("«¿Qué ha de faltar? El Trinidad 140 cañones:");
    expect(all).toContain("holgazanes. ¡Ya! ¡Háblame á mí de caridad");
    expect(all).toContain("—¡Lo que tengo! ¿Qué hora es?");
  });

  it("keeps the verses the characters quote on lines of their own", () => {
    expect(all).toContain("a la comedia La mayor piedad de Leopoldo el Grande:\nMARGARITA.\nVamos, amor...\nNADASTI.\nOdio...");
    expect(all).toContain("me espetó algunos sonetos, que si no eran exactamente iguales a aquel famosísimo\nReverberante numen que del Istro\nal Marañón sublimas con tu zurda,\nle eran tan semejantes");
  });

  it("keeps no transcriber's markup or invisible marks", () => {
    const bad = /--|_|\[|\]|<|>|\||[\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$/;
    expect(texts.filter((text) => markupFor("es").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 10 || text.length > scaled(650, "es"))).toEqual([]);
  });

  it("ends every passage on a sentence, as Spanish ends one, with its quotation marks paired but where a speech quotes another", () => {
    // La corte de Carlos IV's date line has no full stop, as its print sets it, and the sentence in Napoleón en
    // Chamartín that turns the Zaina's stall of greens into a throne of flowers is longer than a card, so groupCut cuts
    // it at a comma where no ; or : will do.
    expect(texts.filter((text) => !endsComplete(text.trim(), "es")).map((text) => text.slice(-40))).toEqual([
      "uir contando.\nMadrid.—abril-mayo de 1873",
      " conjunto perfumado de todas las flores,",
    ]);
    expect(texts.filter((text) => quotesUnpaired(text, "es"))).toEqual([]);
    // Candiola's tale in Zaragoza and the sermon of the priest of Botorrita in Juan Martín el Empecinado quote in “”
    // inside a speech in «», and a passage ends inside both, which groupProse closes and reopens only in «».
    const unpaired = texts.filter((text) => count(text, /“/g) !== count(text, /”/g));
    expect(unpaired).toHaveLength(4);
    expect(unpaired.length / texts.length).toBeLessThanOrEqual(0.005);
    expect(unpaired.every((text) => /Candiola|Mariquilla|San Juan Crisóstomo|Jericó|señor militar/.test(text))).toBe(true);
  });

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["navíos».", "Aquí terminó"], // 13
      ["de un loco.", "Siseta destrozó"], // Relación de Andresillo Marijuán · 14
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});

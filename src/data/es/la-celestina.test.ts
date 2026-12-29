// La Celestina, Fernando de Rojas (scripts/works/es/la-celestina.mjs): checks the built book file directly
// (public/books/la-celestina.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-celestina --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, a play's lines with a line
// break between them; the checks hold before and after them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/la-celestina.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; LABELS: string[]; PAGES: [number, string, string][] };
const load = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/es/la-celestina.mjs", import.meta.url).href)) as Module;
/** Passages as cut, before any review. */
const AS_CUT = 1428;
/** The autos' labels: each by its number in Roman figures, whatever its page's title. */
const AUTOS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"].map((n) => `Auto ${n}`);
/** The titles Wikisource gives the autos' pages, after the edition's headings. */
const AUTO_PAGES = [
  "Aucto primero", "El segundo aucto", "El tercer aucto", "El aucto quarto", "El aucto quinto", "El aucto sesto", "El sétimo aucto",
  "El octavo aucto", "El aucto noveno", "El décimo aucto", "El aucto onzeno", "El aucto dozeno", "Aucto trezeno", "Aucto quatorzeno",
  "Aucto dézimoquinto", "Aucto décimo sesto", "Aucto décimo séptimo", "Aucto décimo octavo", "Aucto décimonono", "El veyteno aucto",
  "Veynte e un aucto",
];
/** The speakers of the play, as the passages name them. */
const SPEAKER = /^(?:CALISTO|MELIBEA|PLEBERIO|ALISA|CELESTINA|PÁRMENO|SEMPRONIO|TRISTÁN|SOSIA|CRITO|LUCRECIA|ELICIA|AREUSA|CENTURIO|LUCRECIA, MELIBEA)\. /;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** The section of the one passage containing `needle`. */
const sectionOf = (needle: string) => book.sections[book.passages[texts.indexOf(passageWith(needle))][0]][1];

describe("La Celestina (la-celestina)", () => {
  it("is one book", () => {
    expect(book.id).toBe("la-celestina");
    expect(book.books).toEqual(["La Celestina"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, a play's format, and no credit line", async () => {
    const { default: work, PAGES } = await load();
    expect(work).toMatchObject({
      id: "la-celestina",
      title: "La Celestina",
      englishTitle: "Celestina",
      language: "es",
      author: "Fernando de Rojas",
      category: "plays-epics",
      format: "play",
      joiner: "\n",
      yearLabel: "1499 / 1502",
    });
    expect(work.description).toBe(
      "Desde el encuentro de Calisto y Melibea en la huerta hasta el llanto de Pleberio por su hija, la tragicomedia de los amantes y de la vieja Celestina.",
    );
    expect(work.credit).toBeUndefined();
    expect(PAGES).toHaveLength(25);
    expect(PAGES.slice(2, 23).map(([, title]) => title)).toEqual(AUTO_PAGES);
  });

  it("cites the prologue, the argument and the closing verses by their pages' titles, and the twenty-one autos by number", async () => {
    const { LABELS } = await load();
    const expected = ["Prólogo", "Argumento de toda la obra", ...AUTOS, "Concluye el autor", "Alonso de Proaza corrector de la impresión"];
    expect(LABELS).toEqual(expected);
    expect(book.sections).toEqual(expected.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on the prologue and closes on Proaza's octave on the printing", () => {
    expect(texts[0]).toMatch(/^Todas las cosas ser criadas a manera de contienda o batalla, dize aquel gran sabio Eráclito en este modo: «Omnia secundum litem fiunt\.»/);
    expect(texts.at(-1)).toMatch(/\ncon gran vigilancia puntado e leydo,\nfue en Salamanca impresso acabado\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(sectionOf("CALISTO. En esto veo, Melibea, la grandeza de Dios.")).toBe("Auto I");
    expect(sectionOf("Calisto fue de noble linaje, de claro ingenio")).toBe("Argumento de toda la obra");
  });

  it("opens each speech's lines with its speaker, and keeps each auto's argument as the print sets it", () => {
    // An auto's passages are its argument's, before its first speech, then its speeches', each opening with a name.
    for (const auto of AUTOS) {
      const section = book.sections.findIndex(([, label]) => label === auto);
      const own = texts.filter((_, i) => book.passages[i][0] === section);
      const first = own.findIndex((text) => SPEAKER.test(text));
      expect(first, auto).toBeGreaterThan(0);
      expect(own.slice(first).filter((text) => !SPEAKER.test(text)), auto).toEqual([]);
      expect(own.slice(0, first).filter((text) => /(^|\n)[A-ZÁÉÍÓÚÑ]+\. /.test(text)), auto).toEqual([]);
    }
    expect(passageWith("Entrando Calisto en una huerta empós de un falcón suyo")).toMatch(/^Entrando Calisto en una huerta/);
    expect(all).not.toMatch(/\.- /);
    // Sempronio's romance, whose name the source sets without ".-".
    expect(all).toContain("SEMPRONIO. Mira Nero de Tarpeya a Roma cómo se ardía:");
  });

  it("keeps the songs and the closing verses on lines of their own, under their headings", () => {
    expect(passageWith("En gran peligro me veo:")).toContain("CALISTO. En gran peligro me veo:\nEn mi muerte no ay tardança,\nPues que me pide el deseo\nLo que me niega esperança.");
    expect(passageWith("Duerme e descansa, penado,")).toContain("CALISTO. Duerme e descansa, penado,\ndesde agora:\npues te ama tu señora\nde tu grado.");
    expect(passageWith("Dulces árboles sombrosos,")).toContain("LUCRECIA, MELIBEA. Dulces árboles sombrosos,\nhumilláos quando veays\n");
    expect(passageWith("Aplicando la obra al propósito")).toMatch(/^Aplicando la obra al propósito por que la acabó\nPues aquí vemos quan mal fenescieron\naquestos amantes, huygamos su dança,\n/);
    expect(passageWith("La harpa de Orpheo e dulce armonía")).toMatch(/^Al lector\nLa harpa de Orpheo e dulce armonía\nforçaua las piedras venir a su són,\n/);
    expect(passageWith("Non puppim retinens")).toContain("diziendo:\nNon puppim retinens, Euro tendente rudentes,\nIn mediis Echeneis aquis.");
  });

  it("leaves out the editor's refranes, note numbers and stage directions, and the headings and colophon", () => {
    for (const absent of [
      "Refranes y frases proverbiales",
      "CORR., 61",
      "Quien mucho abarca poco suele apretar",
      "(Aparte",
      "SIGUIESE",
      "COMPUESTA EN REPREHENSIÓN DE LOS LOCOS ENAMORADOS",
      "CALISTO, mancebo enamorado.",
      "ARGUMENTO DEL",
      "AGORA NUEUAMENTE REUI",
      "JUAN JOFFRE",
    ]) {
      expect(all, absent).not.toContain(absent);
    }
    expect(all).not.toMatch(/\p{L}\d/u);
    expect(all).toContain("cuchillada, que solía");
    expect(all).toMatch(/ascuras\. Abreuia/);
    expect(all).toContain("PÁRMENO. Ensañada está mi madre");
  });

  it("keeps no markup, and pairs its quotation marks but where Melibea's last speech closes a quotation it never opens", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[_{}<>*~\u00AD\u200B-\u200F\u2060-\u2064\uA7F7\uE000-\uF8FF]/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text).toBe(text.trim());
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(715);
    }
    const unpaired = texts.filter((t) => count(t, /"/g) % 2 === 1 || count(t, /“/g) !== count(t, /”/g) || quotesUnpaired(t, "es"));
    expect(unpaired.length).toBeLessThanOrEqual(1);
    for (const text of unpaired) expect(text).toContain("pues le deuo mucho más.» ¡O padre mío muy amado!");
  });

  it("ends every passage on a sentence or a clause, but where a long sentence is cut at a comma or the source leaves a speech without its stop", () => {
    // Celestina's conjuro to Pluto (Auto III) and her account to Calisto of Melibea's anger (Auto VI) each run a
    // sentence longer than a card, which her speech is cut inside at a comma; and the source leaves another of her
    // speeches to Calisto in Auto VI without its stop. A review may join a speech again where it was cut: it then reads
    // on as one paragraph, her name before it once (the next passage records the name it repeats and the space it was
    // cut at; speechSeams in scripts/lib/repeats.mjs).
    const cut = texts.filter((text) => !endsComplete(text, "es")).map((text) => text.slice(-40));
    expect(["cosas negras del reyno de Stigie e Dite,", "el fin de su razón e habla fue muy bueno", "cessasse mi habla e me quitasse delante,"]).toEqual(expect.arrayContaining(cut));
    expect(cut).toContain("el fin de su razón e habla fue muy bueno");
    expect(passageWith("cessasse mi habla e me quitasse delante,")).toMatch(/cessasse mi habla e me quitasse delante,(?:$| si no quería hazer a sus seruidores verdugos)/);
    expect(texts.filter((text) => /\nCELESTINA\. (?:si no quería hazer|vengas sin tardança)/.test(text))).toEqual([]);
  });
});

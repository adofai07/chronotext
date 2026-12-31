// El burlador de Sevilla y convidado de piedra, Tirso de Molina (scripts/works/es/el-burlador-de-sevilla.mjs): checks
// the built book file directly (public/books/el-burlador-de-sevilla.json), so it runs before the work is in the
// catalog. Rebuild with
//   node scripts/build-books.mjs --only=el-burlador-de-sevilla --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/el-burlador-de-sevilla.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Scene = { label: string; speeches: { speaker: string; lines: string[] }[] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; playScenes: (html: string) => Scene[]; SPEAKERS: Record<string, string> };

/** The page as the build caches it (the coverage check is skipped without it). */
const PAGE = new URL("../../../.cache/web/es/ws/parse-1695192.json", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 474;
/** The scenes of each jornada: nineteen, twenty-two and twenty-six. */
const JORNADAS: [string, number][] = [["primera", 19], ["segunda", 22], ["tercera", 26]];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI"];
/** The speakers, as the print heads them with its abbreviations written out, and the voices only a direction heads. */
const SPEAKERS = [
  "DON JUAN", "CATALINÓN", "MOTA", "REY", "OCTAVIO", "DUQUE", "DON GONZALO", "DON PEDRO", "DON DIEGO", "ISABELA", "TISBEA", "AMINTA",
  "BATRICIO", "GASENO", "RIPIO", "FABIO", "BELISA", "CORIDÓN", "ANFRISO", "ANA", "MUJER", "CRIADO", "CRIADO 1.º", "CRIADO 2.º",
  "MÚSICOS", "MÚSICO", "DENTRO",
];
const SPEAKER = new RegExp(`^(?:${SPEAKERS.map((s) => s.replace(/\./g, "\\.")).join("|")})\\. `);
/** The text with its whitespace and quotation marks gone (a cut may close and reopen a quotation). */
const bare = (text: string) => text.replace(/[\s«»]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("El burlador de Sevilla y convidado de piedra (el-burlador-de-sevilla)", () => {
  it("is one book, the whole comedia", () => {
    expect(book.id).toBe("el-burlador-de-sevilla");
    expect(book.books).toEqual(["El burlador de Sevilla y convidado de piedra"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/es/el-burlador-de-sevilla.mjs")).default;
    expect(work).toMatchObject({
      id: "el-burlador-de-sevilla",
      title: "El burlador de Sevilla y convidado de piedra",
      englishTitle: "The Trickster of Seville and the Stone Guest",
      language: "es",
      author: "Tirso de Molina",
      category: "plays-epics",
      format: "play",
      yearLabel: "1630",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Desde la burla de don Juan a la duquesa Isabela en Nápoles hasta la cena con la estatua del comendador, la comedia entera en sus tres jornadas.",
    );
    // A public-domain text from Wikisource asks for no credit, as for the other Wikisource works.
    expect(work.credit).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["El burlador de Sevilla y convidado de piedra"]);
  });

  it("has the three jornadas' 67 scenes in order", () => {
    const labels = JORNADAS.flatMap(([jornada, scenes]) => ROMAN.slice(0, scenes).map((scene) => `Jornada ${jornada}, escena ${scene}`));
    expect(labels).toHaveLength(67);
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens on Isabela in the palace of Naples and closes on the King's last order", () => {
    expect(texts[0].startsWith("ISABELA. Duque Octavio, por aquí\npodrás salir más seguro.\nDON JUAN. Duquesa, de nuevo os juro\n")).toBe(true);
    expect(texts.at(-1)!.endsWith("REY. Y el sepulcro se traslade\nen San Francisco en Madrid,\npara memoria más grande.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker in capitals at the start of a line, as the print heads them", async () => {
    const { SPEAKERS: headings } = await load<Module>("../../../scripts/works/es/el-burlador-de-sevilla.mjs");
    expect(SPEAKERS).toEqual(expect.arrayContaining([...new Set(Object.values(headings))]));
    for (const text of texts) {
      expect(text, text).toMatch(SPEAKER);
      for (const line of text.split("\n")) {
        const speaker = /^([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ0-9.º ]*?)\. /.exec(line)?.[1];
        if (speaker) expect(SPEAKERS, line).toContain(speaker);
      }
    }
    // The print's abbreviations are written out.
    expect(all).not.toMatch(/^(?:D\. Juan|Catalin|D\. Gonz|D\. Pedr|D\. Dieg|Corid|Criad)\.? /m);
    // Octavio speaks as DUQUE only where the print calls him so.
    const duque = book.passages.filter(([, , text]) => /(?:^|\n)DUQUE\. /.test(text)).map(([section]) => book.sections[section][1]);
    expect([...new Set(duque)]).toEqual(["Jornada primera, escena IX"]);
    // A character alone on stage, whose speech has no heading but the line that names him.
    expect(passageWith("Yo, de cuantas el mar")).toMatch(/^TISBEA\. Yo, de cuantas el mar\npies de jazmín y rosa\n/);
    expect(passageWith("Ya la voz se fué.")).toMatch(/^DON JUAN\. Ya la voz se fué\.\n/);
    expect(passageWith("¡Válgame Dios! todo el cuerpo")).toMatch(/^DON JUAN\. ¡Válgame Dios! todo el cuerpo\n/);
  });

  it("gives the songs to the MÚSICOS and the cries from offstage to DENTRO, and goes on with the speech they break", () => {
    expect(passageWith("DENTRO. ¡Que me ahogo!")).toContain("DENTRO. ¡Que me ahogo!\nTISBEA. Un hombre al otro aguarda\nque dice que se ahoga.");
    expect(passageWith("DENTRO. ¿Vióse desdicha mayor,")).toContain("DENTRO. ¿Vióse desdicha mayor,\ny vióse mayor desgracia?\nMOTA. ¡Válgame Dios! voces siento");
    expect(passageWith("¡Fuego, fuego!\nANFRISO.")).toContain("TISBEA. ¡Fuego, fuego!\nANFRISO. Al mar se arroja.");
    expect(count(all, /^DENTRO\. /gm)).toBe(2);
    for (const song of ["«A pescar salió la niña", "«Lindo sale el sol, etc.»", "«Si ese plazo me convida", "«Adviertan los que de Dios", "«Mientras en el mundo viva,"]) {
      expect(passageWith(song).split("\n"), song).toContain(`MÚSICOS. ${song}`);
    }
    expect(count(all, /^MÚSICOS\. «Lindo sale el sol de Abril\n/gm)).toBe(2);
  });

  it("leaves out the stage directions and Cotarelo's addition, and keeps the dialogue's parentheses", () => {
    for (const left of ["Vase", "Vanse", "Sale ", "Salen", "Cantan", "Ap.", "Aparte", "(sic)", "tirres (", "JORNADA", "ESCENA", "con una caña de pescar", "Húndese el sepulcro", "[", "]"]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).not.toMatch(/(?<!\p{L})Dichos(?!\p{L})/u);
    expect(passageWith("También podéis Octavio prevenille.")).toMatch(/(?:^|\n)REY\. También podéis Octavio prevenille\.\n/);
    // The 23 asides and parentheticals of the dialogue, which have no italics.
    expect(count(all, /\(/g)).toBe(23);
    expect(count(all, /\)/g)).toBe(23);
    // A passage that opens inside a speech names its speaker again.
    expect(all).toMatch(/REY\. \(Esto en prudencia consiste\.\)\n(?:REY\. )?¡Ah, de mi guarda! Prended\ná este hombre\./);
    expect(all).toContain("(que para admirarte nombro)");
    expect(all).toContain("DON JUAN. Siéntate.\nCATALINÓN. Golpe es aquél.");
    // The words in italics inside a line stay, without their italics.
    for (const kept of ["los soldados: ¡muera, muera!", "Sí, que velha en portugués", "el Burlador, y el mayor", "No vale fuí, sino soy.", "¡San Jorge, San Agnus Dei,", "con las nuestras, porque acabe,\nEl Convidado de piedra."]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("keeps every line on its own line, the print's lower-case openings too", () => {
    expect(all).toContain("DON PEDRO. Ya estamos solos los dos;\nmuestra aquí tu esfuerzo y brío.\nDON JUAN. Aunque tengo esfuerzo, tío,\nno le tengo para vos.");
    expect(count(all, /\n/g) + 1).toBe(3181);
    for (const kept of ["fué", "á", "ó"]) expect(all, kept).toMatch(new RegExp(`(?<!\\p{L})${kept}(?!\\p{L})`, "u"));
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("es"));
      expect(text, text).not.toMatch(/[_{}‹›\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n | {2}/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(715);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but one, with its quotation marks paired", () => {
    // Don Gonzalo's praise of Lisbon (Jornada primera, escena XIV) runs one sentence over 14 lines, more than
    // the twelve groupPlayLines lets a passage stretch to, and the passage that holds its first ten ends at a comma.
    const cut = texts.filter((text) => !endsComplete(text.trim(), "es"));
    expect(cut.length).toBeLessThanOrEqual(1);
    for (const text of cut) expect(text).toMatch(/^DON GONZALO\. Porque, miradas de lejos,\n[^]*\nen las letras y en las armas,\nen la justicia tan recta,$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "es"), text).toBe(false);
      expect(count(text, /«/g), text).toBe(count(text, /»/g));
    }
  });

  it("reads a speech two passages share on as one where a review joins them, its speaker named once", () => {
    // The King's speech in Jornada primera, escena III, is cut where a line ends. The passage that opens on its second
    // half names him again; it records that name (speechSeams in scripts/lib/repeats.mjs), so a merge with the passage
    // before reads on from his words on the next line, his name given once.
    expect(passageWith("Y con secreto ha de ser,")).toMatch(/(?:^REY\. |\nmirad quién son estos dos\.\n)Y con secreto ha de ser,/);
    expect(all).not.toContain("mirad quién son estos dos.\nREY. Y con secreto ha de ser,");
  });

  it.skipIf(!existsSync(PAGE))("keeps every line of the play, in order", async () => {
    const { playScenes } = await load<Module>("../../../scripts/works/es/el-burlador-de-sevilla.mjs");
    const html = (JSON.parse(readFileSync(PAGE, "utf8")) as { parse: { text: string } }).parse.text;
    const scenes = playScenes(html);
    expect(scenes.map((scene) => scene.label)).toEqual(book.sections.map(([, label]) => label));
    // Each passage names the speaker of each speech it holds, and of the speech it opens inside.
    const words = all.replace(new RegExp(`(^|\\n)(?:${SPEAKERS.map((s) => s.replace(/\./g, "\\.")).join("|")})\\. `, "g"), "$1");
    expect(bare(words)).toBe(bare(scenes.flatMap((scene) => scene.speeches.flatMap((speech) => speech.lines)).join("")));
  });
});

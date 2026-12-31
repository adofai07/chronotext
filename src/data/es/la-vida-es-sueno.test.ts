// La vida es sueño, Pedro Calderón de la Barca (scripts/works/es/la-vida-es-sueno.mjs): checks the built book file
// directly (public/books/la-vida-es-sueno.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=la-vida-es-sueno --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/la-vida-es-sueno.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Scene = { label: string; speeches: { speaker: string; lines: string[] }[] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; playScenes: (pages: { html: string }[]) => Scene[] };

/** The three jornadas' pages as the build caches them (the coverage check is skipped without them). */
const PAGES = [1643271, 1643272, 1643273].map((revid) => new URL(`../../../.cache/web/es/ws/parse-${revid}.json`, import.meta.url));
/** Passages as cut, before any review. */
const AS_CUT = 401;
/** The scenes of each jornada: eight, nineteen and fourteen. */
const JORNADAS: [string, number][] = [["primera", 8], ["segunda", 19], ["tercera", 14]];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX"];
/** The speakers: the characters as the list names them, the soldiers and servants as the print does. */
const SPEAKERS = ["ROSAURA", "CLARIN", "SEGISMUNDO", "CLOTALDO", "BASILIO", "ASTOLFO", "ESTRELLA", "TODOS", "TODOS LOS SOLDADOS", "SOLDADOS", "SOLDADO", "SOLDADO 1º", "SOLDADO 2º", "UN SOLDADO", "CRIADO 1º", "CRIADO 2º", "UN CRIADO", "VOCES", "VOCES DE UNOS", "VOCES DE OTROS"];
/** The text with its whitespace and quotation marks gone (a cut may close and reopen a quotation). */
const bare = (text: string) => text.replace(/[\s«»]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("La vida es sueño (la-vida-es-sueno)", () => {
  it("is one book, La vida es sueño", () => {
    expect(book.id).toBe("la-vida-es-sueno");
    expect(book.books).toEqual(["La vida es sueño"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/es/la-vida-es-sueno.mjs")).default;
    expect(work).toMatchObject({
      id: "la-vida-es-sueno",
      title: "La vida es sueño",
      englishTitle: "Life Is a Dream",
      language: "es",
      author: "Pedro Calderón de la Barca",
      category: "plays-epics",
      format: "play",
      yearLabel: "1636",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Desde Rosaura perdida en los montes de Polonia hasta el perdón del príncipe que aprendió en sueños, la comedia entera en sus tres jornadas.",
    );
    // A public-domain text from Wikisource asks for no credit, as for the Japanese Wikisource works.
    expect(work.credit).toBeUndefined();
    // Its scan pages, though marked proofread, keep the scan's misreadings: the reader says the transcription keeps errors.
    expect(work.caution).toBe("unproofread");
    expect(work.books.map((b) => b.title)).toEqual(["La vida es sueño"]);
  });

  it("has the three jornadas' 41 scenes in order", () => {
    const labels = JORNADAS.flatMap(([jornada, scenes]) => ROMAN.slice(0, scenes).map((scene) => `Jornada ${jornada}, escena ${scene}`));
    expect(book.sections).toEqual(labels.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens on Rosaura's hippogriff and closes on Segismundo's plea for pardon", () => {
    expect(texts[0].startsWith("ROSAURA. Hipogrifo violento\nQue corriste parejas con el viento,\n¿Dónde, rayo sin llama,")).toBe(true);
    expect(texts.at(-1)!.endsWith("El tiempo que me durare, pidiendo de nuestras faltas\nPerdón, pues de pechos nobles es tan propio el perdonarlas.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker in full, the soliloquies' too, at the start of a line", () => {
    for (const text of texts) {
      expect(text, text).toMatch(new RegExp(`^(?:${SPEAKERS.join("|")})\\. `));
      for (const line of text.split("\n")) {
        const speaker = /^([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ0-9º ]*)\. /.exec(line)?.[1];
        if (speaker) expect(SPEAKERS, line).toContain(speaker);
      }
    }
    expect(all).not.toMatch(/^(?:ROS|CLAR|SEGIS|CLOT|BAS|AST|ESTR|TOD|SOLD)\.? /m);
    expect(passageWith("Ojalá no lo supiese!")).toMatch(/^ROSAURA\. Ojalá no lo supiese!\n/);
    expect(passageWith("Es verdad; pues reprimamos")).toMatch(/^SEGISMUNDO\. Es verdad; pues reprimamos\n/);
    expect(passageWith("En una encantada torre")).toMatch(/^CLARIN\. En una encantada torre, por lo que sé, vivo preso:\n/);
  });

  it("keeps Segismundo's soliloquies whole in their lines", () => {
    expect(passageWith("Pues el delito mayor")).toContain("Pues el delito mayor\nDel hombre es haber nacido.");
    // The reviews join the soliloquy's last stanzas, each line on its own.
    expect(passageWith("Mas lisonjero me vi.")).toContain("Mas lisonjero me vi.\n¿Qué es la vida? — Un frenesí.\n¿Qué es la vida? — Una ilusión,\n");
    // "sueño son", as the transcription reads the scan.
    expect(passageWith("¿Qué es la vida? — Una ilusión,")).toMatch(/Que toda la vida es sueño,\nY los sueños sueño son\.$/);
  });

  it("leaves out the stage directions, keeps the dialogue's parentheses and the asides without their Ap.", () => {
    for (const left of ["Asela", "Dentro.", "Vase", "Vanse", "Abrense las hojas", "Suenan dentro cadenas", "Prisión del Príncipe en la torre", "A un lado monte fragoso", "Rosaura, vestida de hombre", "JORNADA", "ESCENA", "Ap."]) {
      expect(all, left).not.toContain(left);
    }
    expect(passageWith("(Mejor diré funesta boca)")).toContain("ROSAURA. La puerta\n(Mejor diré funesta boca) abierta\nEstá,");
    expect(passageWith("(¡Oh si supiera quién es!)")).toBeTruthy();
    expect(passageWith("Porque no sepas que sé")).toContain("Porque no sepas que sé\nQue sabes flaquezas mías.");
    // The words in italics inside a line, and Clarín's song, stay.
    expect(passageWith("Nicomédes")).toContain("Donde ya todos los dias en el filósofo leo\nNicomédes, y las noches en el concilio Niceno.");
    expect(passageWith("Clarin que rompe el albor")).toContain("se cante por mí esta letra:\nClarin que rompe el albor\nNo suena mejor.");
  });

  it("mends only the transcription's misreadings that no printing could have", () => {
    expect(all).not.toMatch(/[{}ﬂ]|\(!|[¿¡] |^'/m);
    for (const mended of ["Que Dios le ha dado á un cristal,\nA un pez, á un bruto y á un ave?", "No es sino un triste (¡Ay de mí!),", "¡Escucha, aguarda, detente! ¿Qué confuso laberinto", "Que á mí nada me da pena,"]) {
      expect(all, mended).toContain(mended);
    }
    // A line the transcription wrapped runs on; the print's spelling stays.
    expect(passageWith("Guardas desta torre, que entrar")).toContain("CLARIN. Guardas desta torre, que entrar aquí nos dejasteis,");
    for (const kept of ["fué", "dispertar", "Destas desnudas peñas", "prision"]) expect(all, kept).toContain(kept);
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

  it("ends every passage on a sentence but where a long speech is cut at a line or a speech breaks off, with its quotation marks paired", () => {
    // Clotaldo's sentence to Segismundo in Jornada II, Escena III is longer than a card, so his speech is cut where a
    // line ends on a comma; Estrella's greeting in Escena V ends on a comma in the transcription, and Rosaura's speech
    // in Jornada III, Escena VIII unpunctuated. A review may join Clotaldo's speech again where it was cut: it then
    // reads as one, his name before it once (the next passage records the name it repeats; speechSeams in
    // scripts/lib/repeats.mjs).
    const cut = texts.filter((text) => !endsComplete(text.trim(), "es")).map((text) => text.slice(-30));
    expect(["ido\nA la inclemencia del hado,", "nte\nPor siglos, y no por años,", "ro, cuanto\nVa de dar á recibir"]).toEqual(expect.arrayContaining(cut));
    expect(passageWith("A la inclemencia del hado,")).toMatch(/A la inclemencia del hado,(?:$|\nQue mil tragedias consiente\n)/);
    expect(texts.filter((text) => text.includes("\nCLOTALDO. Que mil tragedias consiente"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "es"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!PAGES.every((page) => existsSync(page)))("keeps every line of the play, in order", async () => {
    const { playScenes } = await load<Module>("../../../scripts/works/es/la-vida-es-sueno.mjs");
    const pages = PAGES.map((page) => ({ html: (JSON.parse(readFileSync(page, "utf8")) as { parse: { text: string } }).parse.text }));
    const speeches = playScenes(pages).flatMap((scene) => scene.speeches);
    // Each passage names the speaker of each speech it holds, and of the speech it opens inside (once, where a review
    // joined a speech cut across two passages).
    const words = all.replace(new RegExp(`(^|\\n)(?:${SPEAKERS.join("|")})\\. `, "g"), "$1");
    expect(bare(words)).toBe(bare(speeches.flatMap((speech) => speech.lines).join("")));
  });
});

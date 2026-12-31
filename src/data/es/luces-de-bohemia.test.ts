// Luces de bohemia, Ramón del Valle-Inclán (scripts/works/es/luces-de-bohemia.mjs): checks the built book file
// directly (public/books/luces-de-bohemia.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=luces-de-bohemia --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/luces-de-bohemia.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Scene = { label: string; speeches: { speaker: string; lines: string[] }[] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; parseScenes: (text: string) => Scene[] };
type Gutenberg = { gutenbergText: (helpers: { fetchText: (id: number) => Promise<string> }, id: number, sha256: string) => Promise<string> };

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/68745.txt", import.meta.url);
const SHA256 = "f3c2b080fe4d700147ae58503d8aab87717175bb8078249aa9ed0b47835dc5ed";
/** Passages as cut, before any review. */
const AS_CUT = 528;
/** The scenes as the print heads them. */
const SCENES = ["primera", "segunda", "tercera", "cuarta", "quinta", "sexta", "séptima", "octava", "novena", "décima", "undécima", "duodécima", "decimotercia", "decimocuarta", "última"];
/** The private-use mark that stands for the acotaciones' speaker while a scene is grouped. */
const DIRECTION = "\uE011";
/** The text with its whitespace gone. */
const bare = (text: string) => text.replace(/\s/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("Luces de bohemia (luces-de-bohemia)", () => {
  it("is one book, Luces de bohemia", () => {
    expect(book.id).toBe("luces-de-bohemia");
    expect(book.books).toEqual(["Luces de bohemia"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has Spanish metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/es/luces-de-bohemia.mjs")).default;
    expect(work).toMatchObject({
      id: "luces-de-bohemia",
      title: "Luces de bohemia",
      englishTitle: "Bohemian Lights",
      language: "es",
      author: "Ramón del Valle-Inclán",
      category: "plays-epics",
      format: "play",
      yearLabel: "1920 / 1924",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Desde la buhardilla de Max Estrella, poeta ciego, hasta la taberna de Pica Lagartos tras su muerte, el esperpento entero en sus quince escenas.",
    );
    // A Gutenberg text asks for no credit.
    expect(work.credit).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Luces de bohemia"]);
  });

  it("has the fifteen scenes in order, as the print heads them", () => {
    expect(book.sections).toEqual(SCENES.map((scene) => [0, `Escena ${scene}`]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(SCENES.length - 1);
  });

  it("opens on the setting and the garret at dusk, and closes on the drunkard's last cry", () => {
    expect(texts[0].startsWith("La acción en un Madrid absurdo, brillante y hambriento.\nHora crepuscular. Un guardillón con ventano angosto, lleno de sol.")).toBe(true);
    expect(texts.at(-1)!.endsWith("DON LATINO. ¡Un esperpento!\nEL BORRACHO. ¡Cráneo previlegiado!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps the acotaciones on lines of their own, without a speaker, and the speeches with theirs", () => {
    // An acotación cut at a sentence, which the reviews join again, on its line between the speeches.
    expect(passageWith("MAX. Lee despacio.")).toMatch(
      /\nMAX\. Lee despacio\.\nMadama Collet, el gesto abatido y resignado, deletrea en voz baja la carta\. Se oye fuera una escoba retozona\. Suena la campanilla de la escalera\.\nMADAMA COLLET\. Claudinita, deja quieta la escoba,/,
    );
    expect(passageWith("espejos cóncavos dan el Esperpento")).toContain("MAX. Los héroes clásicos reflejados en los espejos cóncavos dan el Esperpento.");
    // The slip of the transcription, a heading run onto the speech before it, is mended.
    expect(passageWith("Podemos suicidarnos colectivamente.")).toContain("Podemos suicidarnos colectivamente.\nMADAMA COLLET. A mí la muerte no me asusta.");
    expect(all).not.toContain("colectivamente. MADAMA COLLET");
    expect(all).not.toContain(DIRECTION);
  });

  it("reads a speech or an acotación two passages share on as one where a review joins them, its speaker named once", () => {
    // Max's speech in the Escena segunda and the acotación that opens the Escena primera are paragraphs cut at a
    // sentence. The passage that opens on the second half of a speech names its speaker again; it records that name and
    // the space the cut took out (speechSeams in scripts/lib/repeats.mjs), and one that carries on an acotación records
    // the space, so a merge with the passage before reads on in the same paragraph.
    expect(passageWith("Aunque no lo creo.")).toMatch(/(?:^MAX\. |Quizá un poco más tontos\.\.\. )Aunque no lo creo\./);
    expect(all).not.toMatch(/Quizá un poco más tontos\.\.\.\s*MAX\. /);
    expect(passageWith("Es Don Latino de Hispalis.")).toMatch(/(?:^|una cartera con revistas ilustradas\. )Es Don Latino de Hispalis\./);
    expect(all).not.toContain("revistas ilustradas.\nEs Don Latino de Hispalis.");
  });

  it("keeps the verse Max and Rubén recite in its lines, and the dots of Dieguito's telephone call", () => {
    expect(passageWith("¡Calle del Recuerdo,")).toContain("MAX. ¡Calle del Recuerdo,\nVentana de Helena,\nLa niña morena\nQue asomada vi!");
    expect(passageWith("La ruta tocaba a su fin")).toContain("RUBÉN. ¡¡¡La ruta tocaba a su fin.\nY en el rincón de un quicio oscuro,\nNos repartimos un pan duro\nCon el Marqués de Bradomín!!!");
    expect(passageWith("¿Con quién hablo?")).toContain("DIEGUITO. ¿Con quién hablo?\n· · · · · · · · · · · · ·\nYa he transmitido la orden");
  });

  it("leaves out the front and back matter and sets the dashes as dashes", () => {
    for (const left of ["NOTA DE TRANSCRIPCIÓN", "ÍNDICE", "DRAMATIS PERSONÆ", "OPERA OMNIA", "ACABOSE DE IMPRIMIR", "IMPRENTA CERVANTINA"]) expect(all, left).not.toContain(left);
    expect(passageWith("giboso —la cara de tocino rancio")).toContain("Zaratustra, abichado y giboso —la cara de tocino rancio y la bufanda de verde serpiente—promueve");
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

  it.skipIf(!existsSync(FILE))("keeps every word of the play, acotaciones included, in order", async () => {
    const { gutenbergText } = await load<Gutenberg>("../../../scripts/works/es/_gutenberg.mjs");
    const { parseScenes } = await load<Module>("../../../scripts/works/es/luces-de-bohemia.mjs");
    const text = await gutenbergText({ fetchText: async () => readFileSync(FILE, "utf8") }, 68745, SHA256);
    const speeches = parseScenes(text).flatMap((scene) => scene.speeches);
    // Each passage names the speaker of each speech it holds, and of the speech it opens inside; an acotación names none.
    const speakers = [...new Set(speeches.map((speech) => speech.speaker).filter((speaker) => speaker !== DIRECTION))];
    const words = all.replace(new RegExp(`(^|\\n)(?:${speakers.join("|")})\\. `, "g"), "$1");
    expect(bare(words)).toBe(bare(speeches.flatMap((speech) => speech.lines).join("")));
  });
});

// Le Tartuffe, Molière (scripts/works/fr/le-tartuffe.mjs): checks the built book file directly
// (public/books/le-tartuffe.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=le-tartuffe --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, a line apart; the checks hold
// before and after them.
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-tartuffe";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Block = { text: string };
type Read = { front: { label: string; blocks: Block[] }[]; scenes: { label: string; speeches: { speaker: string; lines: string[] }[] }[] };
type Source = { source: string; text: string; pages: { page: number }[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  SHA256: string;
  ERRATA: [string, string][];
  VERSE_LINES: string[];
  readTartuffe: (source: Source) => Read;
};
type Ocr = { ocrSources: (file: string, sha256: string) => Source[] };

/** Passages as cut, before any review. */
const AS_CUT = 471;
/** The scenes of each act, as the print numbers them. */
const SCENES = [6, 4, 7, 8, 8];
/** The acts and the scenes as the print heads them ("ACTE PREMIER.", "SCÈNE I."). */
const ACTS = ["Acte premier", "Acte second", "Acte troisième", "Acte quatrième", "Acte cinquième"];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
const LABELS = ["Préface", "Premier placet", "Second placet", "Troisième placet", ...SCENES.flatMap((n, a) => ROMAN.slice(0, n).map((r) => `${ACTS[a]}, scène ${r}`))];
/** The speakers, in capitals, as the print names them. */
const SPEAKERS = ["MADAME PERNELLE", "ORGON", "ELMIRE", "DAMIS", "MARIANE", "VALÈRE", "CLÉANTE", "TARTUFFE", "DORINE", "MONSIEUR LOYAL", "L'EXEMPT"];
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A speaker's name where a line opens, as the cards read it. */
const NAME = new RegExp(`^(?:${[...SPEAKERS].sort((a, b) => b.length - a.length).map(escape).join("|")})\\. `);
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Le Tartuffe (le-tartuffe)", () => {
  it("is one book, Le Tartuffe", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Tartuffe"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Tartuffe",
      englishTitle: "Tartuffe",
      language: "fr",
      author: "Molière",
      category: "plays-epics",
      format: "play",
      yearLabel: "1669",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Orgon, entiché du faux dévot Tartuffe, lui promet sa fille Mariane et lui donne tous ses biens, jusqu'à ce qu'Elmire le cache sous une table pour qu'il entende l'imposteur la séduire, la comédie en cinq actes avec la préface et les trois placets au roi.",
    );
    // A text read from a public-domain scan asks for no credit; read by OCR and not proofread as a whole, it is flagged.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBe("ocr");
  });

  it("has the preface, the three placets and the 33 scenes, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the preface and closes on Orgon's last lines", () => {
    expect(texts[0].startsWith("Voici une comédie dont on a fait beaucoup de bruit, qui a longtemps persécutée,")).toBe(true);
    expect(texts.at(-1)!.endsWith("Et par un doux hymen couronner en Valère\nLa flamme d'un amant généreux et sincère.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps each placet's title lines and salutation on lines of their own", () => {
    const first = (label: string) => texts[book.passages.findIndex(([s]) => book.sections[s][1] === label)];
    expect(first("Premier placet").startsWith("PRÉSENTÉ AU ROI\nSur la comédie du Tartuffe, qui n'avoit pas encore été représenté en public.\nSIRE,\nLe devoir de la comédie")).toBe(true);
    expect(first("Second placet").startsWith("PRÉSENTÉ AU ROI\nDans son camp devant la ville de Lille en Flandre,")).toBe(true);
    expect(first("Troisième placet").startsWith("PRÉSENTÉ AU ROI LE 5 FÉVRIER 1669.\nSIRE,\nUn fort honnête médecin,")).toBe(true);
  });

  it("names every speaker as the print does, in capitals, at the start of a line", () => {
    const play = book.passages.filter(([s]) => s >= 4).map(([, , text]) => text);
    for (const text of play) expect(text, text).toMatch(NAME);
    const named = new Set<string>();
    for (const line of play.join("\n").split("\n")) {
      const name = /^(\p{Lu}[\p{Lu}\p{M}' -]*)\. /u.exec(line)?.[1];
      if (name) named.add(name);
    }
    expect([...named].sort()).toEqual([...SPEAKERS].sort());
  });

  it("sets each line of verse on a line of its own, a shared alexandrine on its speakers' lines", () => {
    const lines = book.passages.filter(([s]) => s >= 4).flatMap(([, , text]) => text.split("\n").map((line) => line.replace(NAME, "")));
    // Every line of verse opens with a capital (or the A, Ô the print sets without an accent), and none runs two together.
    expect(lines.filter((line) => !/^[\p{Lu}«]/u.test(line))).toEqual([]);
    expect(lines.filter((line) => line.length > 62)).toEqual([]);
    expect(all).toContain("C'est moi qui vous le dis, qui suis votre grand'mère\u202F;\nEt j'ai prédit cent fois à mon fils, votre père,");
    expect(all).toContain("ORGON. Le ciel en soit loué\u202F!\nCLÉANTE. Mais que lui reporter\u202F?\nORGON. Tout ce qu'il vous plaira.");
  });

  it("puts right what Surya misread, as the page prints it", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA.length).toBeGreaterThan(350);
    for (const printed of [
      "mais les hypocrites n'ont point entendu raillerie",
      "le moindre coup d'œil",
      "Un fort honnête médecin, dont j'ai l'honneur",
      "Avec de tels discours, vous moquez-vous de moi\u202F?",
      "A votre nez, mon frère, elle se rit de vous\u00A0:",
      "TARTUFFE. Mon dessein....\nORGON. Ces discours ne sont plus de saison",
      "Ah\u202F! tu me fais mourir\u202F?",
      "Qui d'un siége pliant vous feront honorer.",
    ]) expect(all, printed).toContain(printed);
    for (const misread of ["hypotrites", "your", "DOBINE", "VALÈBE", "CLUANTE", "TARTEFFE", "Moligae", "ACTE II. SCENE", "ACTE III, SCENE"]) {
      expect(all, misread).not.toContain(misread);
    }
  });

  it("keeps the print's own spelling and accents", () => {
    for (const kept of ["étoient", "connoître", "grace", "desirs", "depensière", "Me suis-je meprise\u202F?", "déja", "piéges", "parcequ'il", "poëme", "crioient", "sur l'héure"]) {
      expect(all, kept).toContain(kept);
    }
    for (const modern of ["était", "âme"]) expect(all, modern).not.toMatch(new RegExp(`(?<!\\p{L})${modern}(?!\\p{L})`, "u"));
  });

  it("keeps the circumflexes the worn type shows as one stroke", () => {
    for (const printed of ["une visite honnête,", "une honnête misère", "bientôt après la fête,", "s'arrête,", "cet effort extrême.", "une honnête retraite", "il doit m'être permis", "il s'est trahi lui-même,", "l'équité suprême,"]) {
      expect(all, printed).toContain(printed);
    }
    for (const misread of ["honnète", "fète", "arrète", "extrème", "ètre", "mème", "suprème"]) expect(all, misread).not.toContain(misread);
  });

  it("leaves out the notes and their calls, the list of characters, the headings, the directions and the act ends", () => {
    for (const left of ["Mauvilain", "Aimé Martin", "Louandre", "PERSONNAGES", "La scène est à Paris", "SCÈNE", "ACTE", "FIN DU", "(", ")", "Montrant Elmire", "à part", "sous la table", "Relevant Tartuffe"]) {
      expect(all, left).not.toContain(left);
    }
    // No note call left: no figure but the third placet's date.
    expect([...new Set(all.match(/\d+/g))].sort()).toEqual(["1667", "1669", "5", "6"]);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\uE000-\uF8FF\u0000-\u0009\u000B-\u001F_]|^\s|\s$| \n|\n |  /;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the preface, the placets and the play, in order", async () => {
    const { readTartuffe, SHA256 } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { ocrSources } = await load<Ocr>("../../../scripts/lib/sources/ocr.mjs");
    const zip = fileURLToPath(new URL(`../../../scripts/sources/${ID}/louandre-1910-ocr.zip`, import.meta.url));
    const { front, scenes } = readTartuffe(ocrSources(zip, SHA256)[0]);
    expect([...front, ...scenes].map(({ label }) => label)).toEqual(LABELS);
    for (const [s, label] of LABELS.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const part = s < 4 ? front[s].blocks.map((block) => block.text) : scenes[s - 4].speeches.flatMap((speech) => speech.lines);
      // Each passage of a scene names the speaker of each speech it holds, and of the speech it opens inside.
      const read = s < 4 ? passages.join(" ") : passages.join("\n").split("\n").map((line) => line.replace(NAME, "")).join("\n");
      expect(wordsOf(read), label).toBe(wordsOf(part.join(" ")));
    }
  });
});

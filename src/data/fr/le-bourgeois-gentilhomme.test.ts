// Le Bourgeois gentilhomme, Molière (scripts/works/fr/le-bourgeois-gentilhomme.mjs): checks the built book file directly
// (public/books/le-bourgeois-gentilhomme.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=le-bourgeois-gentilhomme --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-bourgeois-gentilhomme";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Scene = { label: string; speeches?: { speaker: string; lines: string[] }[]; verse?: string[] };
type Source = { text: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  SHA256: string;
  ERRATA: [string, string][];
  sceneList: (source: Source) => Scene[];
};
type Ocr = { ocrSources: (file: string, sha256: string) => Source[] };

/** Passages as cut, before any review. */
const AS_CUT = 517;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"];
/** An act's scenes, but those that are nothing but a ballet. */
const scenes = (act: string, n: number, silent: string[] = []) => ROMAN.slice(0, n).filter((r) => !silent.includes(r)).map((r) => `${act}, scène ${r}`);
/** The sections: the scenes of the five acts, and the entries of the Ballet des Nations that hold words. */
const LABELS = [
  ...scenes("Acte premier", 2),
  ...scenes("Acte second", 9),
  ...scenes("Acte troisième", 21, ["XXI"]),
  ...scenes("Acte quatrième", 13, ["IX", "XII"]),
  ...scenes("Acte cinquième", 7),
  "Première entrée",
  "Troisième entrée",
  "Quatrième entrée",
  "Cinquième entrée",
  "Sixième entrée",
];
/** The speakers, as the print names them, in capitals. */
const SPEAKERS = [
  "LE MAÎTRE DE MUSIQUE", "LE MAÎTRE A DANSER", "L’ÉLÈVE", "MONSIEUR JOURDAIN", "MUSICIENNE", "PREMIER MUSICIEN", "SECOND MUSICIEN", "MUSICIEN",
  "TOUS TROIS ENSEMBLE", "PREMIER LAQUAIS", "SECOND LAQUAIS", "LE MAÎTRE D’ARMES", "LE MAÎTRE DE PHILOSOPHIE", "LE MAÎTRE TAILLEUR", "GARÇON TAILLEUR",
  "NICOLE", "MADAME JOURDAIN", "DORANTE", "LUCILE", "CLÉONTE", "COVIELLE", "LAQUAIS", "LE LAQUAIS", "DORIMÈNE", "TOUS DEUX", "TOUS DEUX ENSEMBLE",
  "LE MUPHTI", "LES TURCS", "LE SUISSE", "TOUS", "HOMME DU BEL AIR", "FEMME DU BEL AIR", "AUTRE FEMME DU BEL AIR", "UN AUTRE HOMME DU BEL AIR",
  "HOMMES ET FEMMES DU BEL AIR", "GASCON", "AUTRE GASCON", "VIEUX BOURGEOIS BABILLARD", "VIEILLE BOURGEOISE BABILLARDE", "UN ESPAGNOL",
  "ESPAGNOL", "DEUX ESPAGNOLS", "TROIS ESPAGNOLS", "TROIS MUSICIENS ESPAGNOLS", "UNE MUSICIENNE ITALIENNE", "LE MUSICIEN ITALIEN", "LA MUSICIENNE",
  "UN MUSICIEN POITEVIN", "AUTRE MUSICIEN", "PREMIER ET SECOND MUSICIEN ENSEMBLE", "SECOND ET TROISIÈME MUSICIEN ENSEMBLE",
];
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A speaker's name where a line opens, as the cards read it. */
const NAME = new RegExp(`^(?:${[...SPEAKERS].sort((a, b) => b.length - a.length).map(escape).join("|")})\\. `);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** The first passage of a section. */
const opening = (label: string) => texts[book.passages.findIndex(([section]) => book.sections[section][1] === label)];
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
const NNBSP = "\u202F";

describe("Le Bourgeois gentilhomme (le-bourgeois-gentilhomme)", () => {
  it("is one book, Le Bourgeois gentilhomme", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Bourgeois gentilhomme"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Bourgeois gentilhomme",
      englishTitle: "The Bourgeois Gentleman",
      language: "fr",
      author: "Molière",
      category: "plays-epics",
      format: "play",
      yearLabel: "1671",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Monsieur Jourdain, riche bourgeois qui veut devenir gentilhomme, prend des leçons de danse, d'armes et de philosophie, se laisse duper par le comte Dorante et finit fait mamamouchi pour marier sa fille au fils du Grand Turc.",
    );
    // A text read from a public-domain scan asks for no credit; read by OCR and not proofread as a whole, it is flagged.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBe("ocr");
    expect(work.books.map((b) => b.title)).toEqual(["Le Bourgeois gentilhomme"]);
  });

  it("has the scenes of the five acts and the entries of the ballet in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the music master's first words and closes on the two lines all the stage sings", () => {
    expect(texts[0].startsWith("LE MAÎTRE DE MUSIQUE. Venez, entrez dans cette salle, et vous reposez là, en attendant qu’il vienne.\nLE MAÎTRE A DANSER. Et vous aussi, de ce côté.")).toBe(true);
    expect(texts.at(-1)).toBe(
      "Tout cela finit par le mélange des trois nations, et les applaudissements en danse et en musique de toute l’assistance, qui chante les deux vers qui suivent\u00A0:\n" +
        `Quels spectacles charmants${NNBSP}! quels plaisirs goûtons-nous\u00A0:\nLes dieux mêmes, les dieux n’en ont point de plus doux.`,
    );
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker as the print does, in capitals, at the start of a line", () => {
    // The Sixième entrée is no one's.
    for (const text of texts.slice(0, -1)) expect(text, text).toMatch(NAME);
    const named = new Set<string>();
    for (const line of all.split("\n")) {
      const name = /^(\p{Lu}[\p{Lu}\p{M}’ ,-]*)\. /u.exec(line)?.[1];
      if (name) named.add(name);
    }
    expect([...named].sort()).toEqual([...SPEAKERS].sort());
    // A monologue the print heads with no name has the one its cast line gives, and so have the airs of the ballet.
    expect(opening("Acte troisième, scène XV")).toMatch(/^MONSIEUR JOURDAIN\. Que diable est-ce là/);
    expect(opening("Acte quatrième, scène IV")).toMatch(/^MONSIEUR JOURDAIN\. Elle est arrivée là bien malheureusement\./);
    expect(opening("Acte quatrième, scène VII")).toMatch(/^COVIELLE\. Ah\u202F! ah\u202F! ah\u202F! Ma foi/);
    expect(opening("Quatrième entrée")).toMatch(/^UNE MUSICIENNE ITALIENNE\. Di rigori armata il seno,\nContro Amor mi ribellai/);
    expect(opening("Cinquième entrée")).toMatch(/^UN MUSICIEN POITEVIN\. Ah\u202F! qu’il fait beau dans ces bocages\u202F!/);
  });

  it("puts back what the OCR lost or misread, as the page prints it", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA.length).toBeGreaterThan(850);
    // The dancing lesson's and the spelling lesson's lines, which ocr.py took for repeated lines.
    expect(all).toContain(`La, la, la, la, la, la${NNBSP}; la, la, la, la, la, la, la${NNBSP}; la, la, la, la, la, la${NNBSP}; la, la, la, la, la, la${NNBSP}; la, la, la, la, la. En cadence`);
    expect(all).toContain(`MONSIEUR JOURDAIN. R. R, RA${NNBSP}; R, R, R, R, R, RA. Cela est vrai.`);
    // A line Surya read as nothing, and faded lines read on the scan.
    expect(all).toContain(`MONSIEUR JOURDAIN. Tenez ma robe. Me trouvez-vous bien comme cela${NNBSP}?`);
    expect(passageWith("GARÇON TAILLEUR. Mon gentilhomme, donnez, s’il vous plaît, aux garçons quelque chose pour boire.")).toBeTruthy();
    expect(all).toContain("qu’il fallût faire ses preuves de noblesse pour être gendre de monsieur Jourdain.");
    for (const misread of ["AUTRU HOWETE", "Mobility", "gentallmmun", "LUCILA", "MONSIFER", "honnéte", "prété", "prèteroient", "mélez", "collège", "intérèt", "mèlé", "Magaler"]) expect(all, misread).not.toContain(misread);
    // The print's spelling and accents stay.
    for (const kept of ["parceque", "connoitre", "en en haut", "s’il vous plait", "LE MAÎTRE A DANSER", "graces", "desirs", "Je croyois Jeanneton"]) expect(all, kept).toContain(kept);
  });

  it("leaves out the notes and their calls, the headings, the directions, the ballets' descriptions and the act ends", () => {
    for (const left of ["Louandre", "Aimé Martin", "PERSONNAGES", "SCÈNE", "ACTE", "FIN DU", "ENTRÉE DE BALLET", "CÉRÉMONIE TURQUE", "MENUET", "L’ouverture se fait", "(", ")", "[", "]", "à part"]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).not.toMatch(/\d/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\uE000-\uF8FF\u0000-\u0009\u000B-\u001F'_]|^\s|\s$| \n|\n |  /;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the play, in order", async () => {
    const { sceneList, SHA256 } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { ocrSources } = await load<Ocr>("../../../scripts/lib/sources/ocr.mjs");
    const zip = fileURLToPath(new URL(`../../../scripts/sources/${ID}/louandre-1910-ocr.zip`, import.meta.url));
    const read = sceneList(ocrSources(zip, SHA256)[0]);
    expect(read.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, scene] of read.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      // Each passage names the speaker of each speech it holds, and of the speech it opens inside.
      const spoken = passages.join("\n").split("\n").map((line) => line.replace(NAME, "")).join("\n");
      const source = scene.verse ?? scene.speeches!.flatMap((speech) => speech.lines);
      expect(wordsOf(spoken), scene.label).toBe(wordsOf(source.join(" ")));
    }
  });
});

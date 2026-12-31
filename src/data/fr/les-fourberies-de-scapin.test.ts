// Les Fourberies de Scapin, Molière (scripts/works/fr/les-fourberies-de-scapin.mjs): checks the built book file
// directly (public/books/les-fourberies-de-scapin.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=les-fourberies-de-scapin --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "les-fourberies-de-scapin";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Scene = { label: string; speeches: { speaker: string; lines: string[] }[] };
type Source = { text: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  SHA256: string;
  ERRATA: [string, string][];
  sceneList: (source: Source) => Scene[];
};
type Ocr = { ocrSources: (file: string, sha256: string) => Source[] };

/** Passages as cut, before any review. */
const AS_CUT = 367;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV"];
const scenes = (act: string, n: number) => ROMAN.slice(0, n).map((r) => `${act}, scène ${r}`);
/** The sections: the scenes of the three acts. */
const LABELS = [...scenes("Acte premier", 7), ...scenes("Acte second", 12), ...scenes("Acte troisième", 14)];
/** The speakers, as the print names them, in capitals. */
const SPEAKERS = ["OCTAVE", "SYLVESTRE", "SCAPIN", "HYACINTE", "ARGANTE", "GÉRONTE", "LÉANDRE", "ZERBINETTE", "NÉRINE", "CARLE"];
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A speaker's name where a line opens, as the cards read it. */
const NAME = new RegExp(`^(?:${[...SPEAKERS].sort((a, b) => b.length - a.length).map(escape).join("|")})\\. `);
/** The first passage of a section. */
const opening = (label: string) => texts[book.passages.findIndex(([section]) => book.sections[section][1] === label)];
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
const NNBSP = "\u202F";

describe("Les Fourberies de Scapin (les-fourberies-de-scapin)", () => {
  it("is one book, Les Fourberies de Scapin", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Les Fourberies de Scapin"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Les Fourberies de Scapin",
      englishTitle: "Scapin the Schemer",
      language: "fr",
      author: "Molière",
      category: "plays-epics",
      format: "play",
      yearLabel: "1671",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Pendant l'absence de leurs pères, Octave a épousé Hyacinte et Léandre s'est épris de Zerbinette, et le valet Scapin soutire aux deux vieillards l'argent qu'il leur faut, jusqu'à rouer de coups Géronte caché dans un sac.",
    );
    // A text read from a public-domain scan asks for no credit; read by OCR and not proofread as a whole, it is flagged.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBe("ocr");
    expect(work.books.map((b) => b.title)).toEqual(["Les Fourberies de Scapin"]);
  });

  it("has the scenes of the three acts in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on Octave's dismay and closes on Scapin carried to the table", () => {
    expect(texts[0].startsWith(`OCTAVE. Ah${NNBSP}! fâcheuses nouvelles pour un cœur amoureux${NNBSP}! Dures extrémités où je me vois réduit${NNBSP}!`)).toBe(true);
    expect(texts.at(-1)!.endsWith("SCAPIN. Et moi, qu’on me porte au bout de la table, en attendant que je meure.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker as the print does, in capitals, at the start of a line", () => {
    for (const text of texts) expect(text, text).toMatch(NAME);
    const named = new Set<string>();
    for (const line of all.split("\n")) {
      const name = /^(\p{Lu}[\p{Lu}\p{M}’ ,-]*)\. /u.exec(line)?.[1];
      if (name) named.add(name);
    }
    expect([...named].sort()).toEqual([...SPEAKERS].sort());
    // A monologue the print heads with no name has the one its cast line gives.
    expect(opening("Acte second, scène II")).toMatch(/^GÉRONTE\. Que pourroit-ce être que cette affaire-ci/);
    expect(opening("Acte second, scène IV")).toMatch(/^LÉANDRE\. Me trahir de cette manière/);
  });

  it("puts back what the OCR lost or the worn page lost, as the page prints it", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA.length).toBeGreaterThan(500);
    expect(all).toContain("SCAPIN. Laisse-moi faire, je trouverai moyen d’apaiser leur courroux, et…");
    expect(all).toContain(`SCAPIN. Ces sortes de périls ne m’ont jamais arrêté${NNBSP};`);
    for (const restored of ["le plus vilain homme du monde", "Je saurai me souvenir, en temps et lieu", "répondez-moi fermement", "SCAPIN. Non. Cinq cents écus."]) {
      expect(all, restored).toContain(restored);
    }
    // The misprints the transcription corrects, and the guillemet the print turns in the scene of the sack.
    expect(all).toContain(`ni belître${NNBSP};`);
    expect(all).toContain(`qu’on offense. «${NNBSP}Est-ce que tu es des amis dé cé Géronte${NNBSP}?${NNBSP}»`);
    for (const misread of ["beîltre", "BCAPIN", "mèlés", "mélé", "rèvez", "honnète"]) expect(all, misread).not.toContain(misread);
    // Carle's name, whose first letter the worn margin loses.
    expect(all).not.toMatch(/^ARLE\./m);
  });

  it("keeps the print's own forms and the spoken words between parentheses", () => {
    for (const kept of ["J’etois bien étonné", "les difficultes qui se mêlent", "invites d’entrer", "Ma chere fille", "badinemente", "cé qué jé té vaille", "Adiusias", "peut-être…"]) {
      expect(all, kept).toContain(kept);
    }
    expect(all).toContain("SCAPIN. (Allons donc.) Tu as l’insolence");
    expect(all).toContain("(car il tient cela de vous, d’être aimé de toutes les femmes)");
    expect(all.match(/\(/g)).toHaveLength(2);
  });

  it("leaves out the notes and their calls, the headings, the directions and the act ends", () => {
    for (const left of ["Louandre", "Aimé Martin", "PERSONNAGES", "SCÈNE", "ACTE", "FIN DU", "[", "]", "à part", "bas, à"]) expect(all, left).not.toContain(left);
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
      expect(wordsOf(spoken), scene.label).toBe(wordsOf(scene.speeches.flatMap((speech) => speech.lines).join(" ")));
    }
  });
});

// Les Femmes savantes, Molière (scripts/works/fr/les-femmes-savantes.mjs): checks the built book file directly
// (public/books/les-femmes-savantes.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=les-femmes-savantes --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "les-femmes-savantes";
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
  SPEC: { verse: { runOn: [string, number][] } };
  sceneList: (source: Source) => Scene[];
};
type Ocr = { ocrSources: (file: string, sha256: string) => Source[] };

/** Passages as cut, before any review. */
const AS_CUT = 396;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
const scenes = (act: string, n: number) => ROMAN.slice(0, n).map((r) => `${act}, scène ${r}`);
/** The sections: the scenes of the five acts. */
const LABELS = [
  ...scenes("Acte premier", 5),
  ...scenes("Acte second", 9),
  ...scenes("Acte troisième", 9),
  ...scenes("Acte quatrième", 8),
  ...scenes("Acte cinquième", 5),
];
/** The speakers, as the print names them, in capitals, with the lines two or three of them speak together. */
const SPEAKERS = [
  "ARMANDE", "HENRIETTE", "CLITANDRE", "BÉLISE", "ARISTE", "CHRYSALE", "MARTINE", "PHILAMINTE", "LÉPINE", "TRISSOTIN", "VADIUS", "JULIEN",
  "LE NOTAIRE", "ARMANDE ET BÉLISE", "PHILAMINTE, ARMANDE ET BÉLISE",
];
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A speaker's name where a line opens, as the cards read it. */
const NAME = new RegExp(`^(?:${[...SPEAKERS].sort((a, b) => b.length - a.length).map(escape).join("|")})\\. `);
/** The first passage of a section. */
const opening = (label: string) => texts[book.passages.findIndex(([section]) => book.sections[section][1] === label)];
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
const NNBSP = "\u202F";

describe("Les Femmes savantes (les-femmes-savantes)", () => {
  it("is one book, Les Femmes savantes", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Les Femmes savantes"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Les Femmes savantes",
      englishTitle: "The Learned Ladies",
      language: "fr",
      author: "Molière",
      category: "plays-epics",
      format: "play",
      yearLabel: "1672",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Philaminte, entichée de science et de bel esprit avec sa fille Armande et sa belle-sœur Bélise, veut marier sa cadette Henriette au pédant Trissotin, quand Henriette aime Clitandre, et seule une fausse nouvelle de ruine montée par Ariste démasque le prétendant.",
    );
    // A text read from a public-domain scan asks for no credit; read by OCR and not proofread as a whole, it is flagged.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBe("ocr");
    expect(work.books.map((b) => b.title)).toEqual(["Les Femmes savantes"]);
  });

  it("has the scenes of the five acts in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on Armande's question and closes on Chrysale's last lines", () => {
    expect(texts[0].startsWith(`ARMANDE. Quoi${NNBSP}! le beau nom de fille est un titre, ma sœur,\nDont vous voulez quitter la charmante douceur${NNBSP}?`)).toBe(true);
    expect(texts.at(-1)!.endsWith("CHRYSALE. Allons, monsieur, suivez l’ordre que j’ai prescrit,\nEt faites le contrat ainsi que je l’ai dit.")).toBe(true);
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
    expect(opening("Acte premier, scène V")).toMatch(/^CLITANDRE\. Diantre soit de la folle avec ses visions/);
    expect(opening("Acte second, scène I")).toMatch(/^ARISTE\. Oui, je vous porterai la réponse au plus tôt/);
  });

  it("sets each line of verse on a line of its own, the letters read out as prose", async () => {
    const lines = all.split("\n").map((line) => line.replace(NAME, ""));
    expect(lines.filter((line) => !/^[\p{Lu}«]/u.test(line))).toEqual([]);
    // Only the letters, and the épigramme's title as Trissotin reads it, run longer than a line of verse.
    const wide = lines.filter((line) => line.length > 62 && !line.startsWith("«"));
    expect(wide).toEqual(["Sur un carrosse de couleur amarante donné à une dame de ses amis."]);
    expect(all).toContain(`Ah${NNBSP}! je leur ferai voir si, pour donner la loi,\nIl est dans ma maison d’autre maître que moi.\nNous allons revenir\u00A0: songez à nous attendre.`);
    expect(all).toContain(`Et prendre assez de cœur pour dire un Je le veux${NNBSP}!\n`);
    expect(all).toContain(`CHRYSALE. Qu’est-ce à dire${NNBSP}? L’affaire est donc considérable${NNBSP}?`);
    const { SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(SPEC.verse.runOn).toHaveLength(150);
  });

  it("puts back what the OCR lost or misread, as the page prints it", async () => {
    const { ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA.length).toBeGreaterThan(500);
    // The two lines of the sonnet the correction took for a note, and a line Surya read as nothing.
    expect(all).toContain("Votre prudence est endormie,\nDe traiter magnifiquement\nEt de loger superbement\nVotre plus cruelle ennemie.");
    expect(all).toContain(`Vous en seriez trop digne${NNBSP}; et les premières flammes\nS’établissent des droits si sacrés sur les ames,`);
    expect(all).toContain(`TRISSOTIN. Attaque votre belle vie.\nPHILAMINTE. Votre belle vie${NNBSP}!\nARMANDE ET BÉLISE. Ah${NNBSP}!`);
    expect(all).toContain("HENRIETTE. Si fait.\nCHRYSALE. Et que j’aurois cette foiblesse d’ame,");
    expect(all).toContain(`ARISTE. Il a tort, en effet${NNBSP};`);
    // The letters, with the guillemets de suite of each line of the print gone.
    expect(all).toContain(`PHILAMINTE. «${NNBSP}Trissotin s’est vanté, madame, qu’il épouseroit votre fille. Je vous donne avis que sa philosophie n’en veut qu’à vos richesses,`);
    expect(all).toContain(`vous avez perdu absolument votre procès, que vous deviez gagner.${NNBSP}»`);
    expect(all).toContain(`et je vous donne avis qu’en même jour ils ont fait tous deux banqueroute.${NNBSP}»\nCHRYSALE. O ciel${NNBSP}! tout à la fois perdre ainsi tout mon bien${NNBSP}!`);
    for (const misread of ["MisTin", "CHRASALL", "CHRYSULE", "TRISSOTIO", "Bi LISE", "Stroit", "Cé monsieur", "Ingrate", "sovtez", "suprème", "tempète", "honnèteté", "méler", "mèle", "interprêtes", "interpréte", "GES FEWMIS"]) {
      expect(all, misread).not.toContain(misread);
    }
    expect(all).not.toMatch(/(?<!\p{L})[Èè]tes(?!\p{L})/u);
  });

  it("keeps the print's own forms", () => {
    for (const kept of ["foiblesse", "connoissances", "poëme", "en epluchant ses herbes", "De preparer sa main", "Ou cette ingrate insolemment", "chimères-là", "Qui ne sache A ne B", "LÉPINE. Je m’en suis aperçu, madame, etant par terre.", "PHILAMINTE. O ciel"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("leaves out the notes and their calls, the cast, the headings, the directions and the act ends", () => {
    for (const left of ["Louandre", "Viardot", "Aimé Martin", "PERSONNAGES", "La scène est à Paris", "SCÈNE", "ACTE", "FIN DU", "FIN DES", "(", ")", "[", "]", "Montrant Trissotin", ", à part", "bas, à"]) {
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

  it("ends every passage on a sentence, where Trissotin's reading is broken in on too, with its guillemets paired", () => {
    // The passage as cut that ends where the reading is broken in on, which the reviews join to the next.
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => text.includes("Elle se prend a votre sang,"))).toHaveLength(1);
    expect(texts.find((text) => text.includes("Elle se prend a votre sang,"))).toContain("TRISSOTIN. Quoi\u202F! sans respecter votre rang,\nElle se prend a votre sang,\nPHILAMINTE, ARMANDE ET BÉLISE. Ah\u202F!\n");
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

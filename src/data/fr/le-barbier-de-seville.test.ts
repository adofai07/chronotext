// Le Barbier de Séville, Beaumarchais (scripts/works/fr/le-barbier-de-seville.mjs): checks the built book file directly
// (public/books/le-barbier-de-seville.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=le-barbier-de-seville --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, a line apart; the checks hold
// before and after them.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-barbier-de-seville";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Source = { source: string; text: string; pages: { page: number; start: number; end: number }[] };
type Scene = { label: string; speeches: { speaker: string; lines: string[] }[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [number, string, string][];
  BREAKS: [string, string][];
  SHA256: string;
  sceneList: (source: Source) => Scene[];
};
type Ocr = { ocrSources: (file: string, sha256: string) => Source[] };

/** Passages as cut, before any review. */
const AS_CUT = 606;
const ROMAN = ["première", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];
const scenes = (act: string, n: number, last = false) => [...ROMAN.slice(0, last ? n - 1 : n), ...(last ? ["dernière"] : [])].map((r) => `${act}, scène ${r}`);
/** The letter, then one section for each scene, as the print heads the acts and the scenes. */
const LABELS = ["Lettre modérée", ...scenes("Acte premier", 6), ...scenes("Acte II", 15), ...scenes("Acte III", 14), ...scenes("Acte IV", 8, true)];
/** The speakers, as the print names them. */
const SPEAKERS = ["LE COMTE", "FIGARO", "BARTHOLO", "ROSINE", "BAZILE", "LA JEUNESSE", "L’ÉVEILLÉ", "LE NOTAIRE", "L’ALCADE", "TOUS LES ACTEURS", "TOUS"];
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A speaker's name where a line opens, as the cards read it. */
const NAME = new RegExp(`^(?:${[...SPEAKERS].sort((a, b) => b.length - a.length).map(escape).join("|")})\\. `);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Le Barbier de Séville (le-barbier-de-seville)", () => {
  it("is one book, Le Barbier de Séville", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Barbier de Séville"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Barbier de Séville",
      englishTitle: "The Barber of Seville",
      language: "fr",
      author: "Pierre-Augustin Caron de Beaumarchais",
      category: "plays-epics",
      format: "play",
      yearLabel: "1775",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Déguisé en bachelier Lindor, en soldat ivre puis en maître de musique, le comte Almaviva s'introduit chez le docteur Bartholo avec l'aide du barbier Figaro pour enlever Rosine, que son tuteur veut épouser, la comédie en quatre actes de Beaumarchais.",
    );
    // A text read from a public-domain scan asks for no credit.
    expect(work.credit).toBeUndefined();
    // Read from the scan by OCR, corrected and settled on the page images, but not proofread as a whole.
    expect(work.caution).toBe("ocr");
  });

  it("has the letter, then the four acts' scenes, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the letter, closes it on its signature, and ends on Bartholo's Précaution inutile", () => {
    expect(texts[0].startsWith("L’AUTEUR, vêtu modestement et courbé, présentant sa Pièce au Lecteur.\nMONSIEUR,\nJ’ai l’honneur de vous offrir un nouvel Opuscule de ma façon.")).toBe(true);
    const letter = book.passages.filter(([section]) => section === 0).map(([, , text]) => text);
    expect(letter.at(-1)!.endsWith("Je suis, avec le plus profond respect,\nMONSIEUR,\nVotre très-humble et très-obéissant serviteur,\nL’AUTEUR.")).toBe(true);
    expect(texts[letter.length].startsWith("LE COMTE. Le jour est moins avancé que je ne croyois.")).toBe(true);
    expect(texts.at(-1)!.endsWith("tout ce qu’il fait pour l’empêcher peut bien s’appeler à bon droit la Précaution inutile.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker of the play as the print does, in capitals, at the start of a line", () => {
    const letter = book.passages.filter(([section]) => section === 0).length;
    for (const text of texts.slice(letter)) expect(text, text).toMatch(NAME);
    const named = new Set<string>();
    for (const line of texts.slice(letter).join("\n").split("\n")) {
      const name = /^(\p{Lu}[\p{Lu}’ ]*)\. /u.exec(line)?.[1];
      if (name) named.add(name);
    }
    expect([...named].sort()).toEqual([...SPEAKERS].sort());
    // The print's BARTHOLO, which the transcription spells BARTOLO; names in small capitals read in lower case, set in capitals.
    expect(all).not.toMatch(/BARTOLO|LE CONTE|Le Coute|BAZILE3/);
    // A monologue has the name its cast line gives.
    expect(passageWith("Quelle humeur\u202F! quelle humeur\u202F!")).toMatch(/^BARTHOLO\. Quelle humeur/);
  });

  it("keeps the songs in their lines and the print's spelling", async () => {
    expect(all).toContain("FIGARO. Bannissons le chagrin,\nIl nous consume\u00A0:\nSans le feu du bon vin,\nQui nous rallume,");
    expect(all).toContain("Non, Docteur, je ne prétends pas\nQue notre art obtienne le pas\nSur Hypocrate et sa brigade.\nVotre savoir, mon camarade,\nEst d’un succès plus général\u00A0:");
    for (const kept of ["croyois", "momens", "Poëte", "légere", "éphémere", "attiroient", "Bâchelier", "siége", "trop-tôt", "long-tems"]) expect(all, kept).toContain(kept);
    const { ERRATA, BREAKS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(ERRATA).toHaveLength(318);
    expect(BREAKS).toHaveLength(38);
    for (const printed of ["naïve", "Moïse", "âpreté", "effaçant", "encore, Messieurs de la cabale", "coiffoit le Barbier", "Monsieur le Soldat", "ah\u202F! ah\u202F! ah\u202F! O ces femmes", "épouse Rosine en secret", "impose quelquefois."]) {
      expect(all, printed).toContain(printed);
    }
  });

  it("leaves out the notes and their calls, the headings, the cast, the running heads and the stage directions", () => {
    for (const left of ["Variante", "Imbroglio", "Tissot (Simon", "PERSONNAGES", "FIN DU", "SCENE", "ACTE ", "LE BARBIER DE SÉVILLE", "Le Théâtre représente", "Sans chanter", "En chantant", "COUPLET", "PETITE REPRISE", "(Il chante.)", "Il tire sa montre"]) {
      expect(all, left).not.toContain(left);
    }
    // No call is left: the figures are the letter's ordinals ("le 1er, le 2e") and couplets ("au 25e Couplet").
    expect(all.match(/\d+\p{L}*/gu)!.every((figure) => /^\d+e(r)?$/.test(figure))).toBe(true);
    expect(all).not.toMatch(/[*"'°|]|\p{L}- \p{L}/u);
    // Parentheses only in the letter, where Beaumarchais sets his own asides.
    const play = book.passages.filter(([section]) => section > 0).map(([, , text]) => text).join("\n");
    expect(play).not.toMatch(/[()]/);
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
    // A closing guillemet stays at the end of its line: one that opens a line carries a quotation on.
    expect(texts.filter((text) => /(?:^|\n)»(?:\n|$)/.test(text))).toEqual([]);
    expect(all).toContain("votre Pièce est la plus grande platitude du monde.\u202F»");
  });

  it("keeps every letter of the play, in order", async () => {
    const { sceneList, SHA256 } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { ocrSources } = await load<Ocr>("../../../scripts/lib/sources/ocr.mjs");
    const zip = fileURLToPath(new URL(`../../../scripts/sources/${ID}/heylli-1869-ocr.zip`, import.meta.url));
    const list = sceneList(ocrSources(zip, SHA256)[0]);
    expect(list.map(({ label }) => label)).toEqual(LABELS.slice(1));
    for (const [s, scene] of list.entries()) {
      const passages = book.passages.filter(([section]) => section === s + 1).map(([, , text]) => text);
      // Each passage names the speaker of each speech it holds, and of the speech it opens inside.
      const spoken = passages.join("\n").split("\n").map((line) => line.replace(NAME, "")).join("\n");
      expect(wordsOf(spoken), scene.label).toBe(wordsOf(scene.speeches.flatMap((speech) => speech.lines).join(" ")));
    }
  });
});

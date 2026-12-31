// Le Malade imaginaire, Molière (scripts/works/fr/le-malade-imaginaire.mjs): checks the built book file directly
// (public/books/le-malade-imaginaire.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=le-malade-imaginaire --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-malade-imaginaire";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Scene = { label: string; speeches?: { speaker: string; lines: string[] }[]; paragraphs?: string[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: { revid: number }[];
  SPEC: { errata: unknown[][] };
  CUT_LIMIT: number;
  LEFT_OUT: string;
  sceneList: (pages: { html: string }[]) => Scene[];
};

/** Passages as cut, before any review. */
const AS_CUT = 511;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII"];
const scenes = (part: string, n: number) => ROMAN.slice(0, n).map((r) => `${part}, scène ${r}`);
/** The sections: the prologue's opening words, the two prologues, the three acts and the intermède after the first two. */
const LABELS = [
  "Prologue",
  ...scenes("Prologue", 4),
  ...scenes("Autre prologue", 1),
  ...scenes("Acte premier", 11),
  ...scenes("Premier intermède", 8),
  ...scenes("Acte second", 12),
  "Second intermède",
  ...scenes("Acte troisième", 23),
];
/** The speakers, as the print names them, in capitals. */
const SPEAKERS = [
  "FLORE", "CLIMÈNE", "DAPHNÉ", "TIRCIS", "DORILAS", "PAN", "CHŒUR", "CLIMÈNE et DAPHNÉ", "TIRCIS et DORILAS", "FLORE et PAN", "CLIMÈNE, DAPHNÉ, TIRCIS, DORILAS", "UNE BERGÈRE",
  "ARGAN", "TOINETTE", "ANGÉLIQUE", "BÉLINE", "MONSIEUR DE BONNEFOI", "POLICHINELLE", "LA VIEILLE", "UN ARCHER", "L’ARCHER", "LES ARCHERS", "ARCHERS",
  "CLÉANTE", "MONSIEUR DIAFOIRUS", "THOMAS DIAFOIRUS", "LOUISON", "BÉRALDE", "PREMIÈRE FEMME MORE", "SECONDE FEMME MORE", "TROISIÈME FEMME MORE", "QUATRIÈME FEMME MORE", "ENSEMBLE",
  "MONSIEUR FLEURANT", "MONSIEUR PURGON",
];
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A speaker's name where a line opens, as the cards read it. */
const NAME = new RegExp(`^(?:${[...SPEAKERS].sort((a, b) => b.length - a.length).map(escape).join("|")})\\. `);
/** The rendered pages as the build caches them (the coverage check is skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Le Malade imaginaire (le-malade-imaginaire)", () => {
  it("is one book, Le Malade imaginaire", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Malade imaginaire"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Malade imaginaire",
      englishTitle: "The Imaginary Invalid",
      language: "fr",
      author: "Molière",
      category: "plays-epics",
      format: "play",
      yearLabel: "1682 / 1910",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Argan, malade imaginaire aux mains de monsieur Purgon, veut marier sa fille Angélique au jeune Thomas Diafoirus jusqu'à ce que Toinette et Béralde le détrompent et lui conseillent de se faire médecin lui-même.",
    );
    // Wikisource asks for no credit, and the validated text, its departures from the print put right, needs no caution.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Le Malade imaginaire"]);
  });

  it("has the prologues, the acts and the intermèdes in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the words before the eclogue and closes on the third act's last line, without the ceremony", () => {
    expect(texts[0].startsWith("Après les glorieuses fatigues et les exploits victorieux de notre auguste monarque,")).toBe(true);
    expect(texts.at(-1)!.endsWith("ANGÉLIQUE. Oui, puisque mon oncle nous conduit.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker as the print does, in capitals, at the start of a line", () => {
    // The Prologue's opening words are no one's.
    const opening = book.passages.filter(([section]) => section === 0).length;
    expect(opening).toBeGreaterThanOrEqual(1);
    for (const text of texts.slice(opening)) expect(text, text).toMatch(NAME);
    const named = new Set<string>();
    for (const line of all.split("\n")) {
      const name = /^(\p{Lu}[\p{Lu}\p{M}’ ,-]*(?: et \p{Lu}[\p{Lu}\p{M}’ ,-]*)*)\. /u.exec(line)?.[1];
      if (name) named.add(name);
    }
    expect([...named].sort()).toEqual([...SPEAKERS].sort());
    // A monologue the print heads with no name has the one its cast line gives.
    expect(texts[book.passages.findIndex(([section]) => book.sections[section][1] === "Acte premier, scène I")]).toMatch(/^ARGAN\. Trois et deux font cinq/);
    expect(passageWith("Ô amour, amour, amour, amour")).toMatch(/^POLICHINELLE\. Ô amour/);
    expect(passageWith("Votre plus haut savoir n’est que pure chimère,\nVains et peu sages médecins\u202F;")).toMatch(/^UNE BERGÈRE\. /);
    expect(passageWith("Ce n’est qu’un mot, un mot, un seul mot que je veux.")).toContain("TIRCIS et DORILAS. Ce n’est qu’un mot");
  });

  it("puts right the transcription's departures from the print", async () => {
    const { SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(SPEC.errata).toHaveLength(86);
    for (const printed of [
      "vous ne sauriez le faire\u00A0:",
      "s’égaient bien sur votre corps",
      "De nous divertir un peu ce soir.",
      "Vous voyez un effet des secrets de mon art",
      "Vous m’obligez beaucoup.",
      "dont je me veux saisir",
      "qu’on vous vît faire ce que vous faites.",
      "Quel est donc votre dessein\u202F?",
      "Hé\u202F! que voulez-vous faire\u202F?",
      "Par ses vastes exploits son bras voit tout soumis.",
      "Que vante l’histoire passée.",
      "Pour chanter de LOUIS l’intrépide courage,",
    ]) expect(all, printed).toContain(printed);
    for (const transcribed of ["bystérique", "comme je le suis", "il y a du plaisir", "De vous divertir", "m’obligerez", "que ce vous faites", "est un impertinent", "voulez vous", "tota compania"]) {
      expect(all, transcribed).not.toContain(transcribed);
    }
  });

  it("takes the corrections of the print's misprints, keeps its spelling, and leaves out Louandre's ceremony", async () => {
    for (const corrected of ["Allons, voyons cela.", "j’ai oublié à lui demander", "un effet des secrets"]) {
      expect(all, corrected).toContain(corrected);
    }
    for (const misprint of ["Allous", "voyous", "Vao Helmon", "Ensnita", "scieutia", "couchamemtum"]) expect(all, misprint).not.toContain(misprint);
    expect(all).toContain("Ah\u202F! la traitresse\u202F!");
    for (const kept of ["connoissez", "avois", "querir", "Notte e dì v’ amo e v’ adoro."]) expect(all, kept).toContain(kept);
    // The Troisième intermède is Magnin's longer ceremony as Louandre prints it, not the text of 1682: it is left out.
    const { LEFT_OUT } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(LEFT_OUT).toBe("Troisième intermède");
    expect(all).not.toMatch(/[[\]]/);
    for (const left of ["PRÆSES", "BACHELIERUS", "Dignus, dignus est intrare", "Proviso quod non displiceat", "Puissent toti anni", "Vivat"]) expect(all, left).not.toContain(left);
  });

  it("leaves out the headings, the stage directions, the ballet's entries and the lines that close an act", () => {
    for (const left of ["ENTRÉE DE BALLET", "Le théâtre change", "les violons commencent", "VIOLONS et DANSEURS", "LES VIOLONS", "N’entendant plus rien", "Ils dansent tous", "Tous les Mores dansent", "fin du", "PERSONNAGES", "ÉCLOGUE", "Scène", "INTERMÈDE", "Louandre"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\uE000-\uF8FF\u0000-\u0009\u000B-\u001F'_]|^\s|\s$| \n|\n |  /;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but where the print's speeches break off, with its guillemets paired", async () => {
    const { CUT_LIMIT } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(Math.floor(CUT_LIMIT * AS_CUT));
    // Argan and Monsieur Diafoirus speak over each other; Monsieur Purgon's curses run on over Argan's cries.
    for (const text of cut) expect(text, text).toMatch(/(MONSIEUR DIAFOIRUS|ARGAN|MONSIEUR PURGON)\. [^\n]*$/);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the play, in order", async (context) => {
    const { sceneList, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!PAGES.every(({ revid }) => existsSync(cached(revid)))) return context.skip();
    const scenes = sceneList(PAGES.map(({ revid }) => ({ html: (JSON.parse(readFileSync(cached(revid), "utf8")) as { parse: { text: string } }).parse.text })));
    expect(scenes.map(({ label }) => label)).toEqual(LABELS);
    for (const [s, scene] of scenes.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      // Each passage names the speaker of each speech it holds, and of the speech it opens inside.
      const spoken = passages.join("\n").split("\n").map((line) => line.replace(NAME, "")).join("\n");
      const source = scene.paragraphs ?? scene.speeches!.flatMap((speech) => speech.lines);
      expect(wordsOf(spoken), scene.label).toBe(wordsOf(source.join(" ")));
    }
  });
});

// Ubu roi, Alfred Jarry (scripts/works/fr/ubu-roi.mjs): checks the built book file directly (public/books/ubu-roi.json),
// so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=ubu-roi --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "ubu-roi";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Speech = { speaker: string; lines: string[] };
type Scene = { label: string; speeches: Speech[] };
type Page = { html: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ROOT: [string, number];
  PAGES: [string, number][];
  ASIDES: string[];
  ERRATA: [string, string, number, number][];
  RELABEL: [string, string, string, string][];
  readDedication: (html: string) => string[];
  readScenes: (pages: Page[]) => { scenes: Scene[]; left: { headings: string[]; names: string[]; stages: string[]; ends: string[] } };
  spacedScenes: (scenes: Scene[]) => Scene[];
};
type Wikisource = { wikisource: (lang: string) => { renderedText: (html: string) => { headings: { title: string }[]; paragraphs: string[] } } };

/** Passages as cut, before any review. */
const AS_CUT = 318;
/** The passages as cut that end inside a sentence: one of Ubu's long periods, cut at a comma. */
const CUT = 1;
const ROMAN = ["première", "II", "III", "IV", "V", "VI", "VII", "VIII"];
const ACTS: [string, number][] = [
  ["Acte premier", 7],
  ["Acte II", 7],
  ["Acte III", 8],
  ["Acte IV", 7],
  ["Acte V", 4],
];
const SCENES = ACTS.flatMap(([act, n]) => ROMAN.slice(0, n).map((scene) => `${act}, scène ${scene}`));
/** The speakers, in capitals, as the print heads them. */
const SPEAKERS = [
  "PÈRE UBU", "MÈRE UBU", "CAPITAINE BORDURE", "TOUS", "LES AUTRES", "LE MESSAGER", "LE ROI", "BORDURE", "LE JEUNE BOUGRELAS", "LA REINE",
  "LA REINE et BOUGRELAS", "BOLESLAS", "BOUGRELAS", "UN SOLDAT", "PLUSIEURS", "L’OMBRE", "PEUPLE", "MICHEL FÉDÉROVITCH", "NOBLES", "LE NOBLE",
  "LE GREFFIER", "PLUSIEURS MAGISTRATS", "MAGISTRATS", "UN MAGISTRAT", "DEUXIÈME", "TROISIÈME", "QUATRIÈME", "FINANCIERS", "PREMIER FINANCIER",
  "DEUXIÈME FINANCIER", "TROISIÈME FINANCIER", "UN PAYSAN", "UN AUTRE", "UNE VOIX", "LE PAYSAN", "STANISLAS", "PAYSANS", "LE CZAR ALEXIS",
  "ALEXIS", "UN CONSEILLER", "LE CONSEILLER", "PREMIER CONSEILLER", "SOLDATS et PALOTINS", "PREMIER GARDE", "DEUXIÈME GARDE", "TROISIÈME GARDE",
  "LE PALOTIN GIRON", "GIRON", "PILE", "COTICE", "RENSKY", "LE GÉNÉRAL LASCY", "L’ARMÉE", "OFFICIERS", "UN CAPITAINE", "UN RUSSE", "LE RUSSE",
  "CAVALIERS RUSSES", "UN POLONAIS", "UN OFFICIER RUSSE", "LE CZAR", "POLONAIS", "PILE et COTICE", "UN ÉCHO", "UBU", "VOIX AU DEHORS",
  "STANISLAS LECZINSKI", "JEAN SOBIESKI", "LE COMMANDANT", "MÈRE UBU et PILE",
];
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const SPEAKER_LABEL = new RegExp(`(^|\\n)(?:${SPEAKERS.map(escape).join("|")})\\. `, "g");
/** The rendered pages as the build caches them (the source checks are skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
const page = (revid: number): Page => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string });
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Ubu roi (ubu-roi)", () => {
  it("is one book, Ubu roi", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Ubu roi"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Ubu roi",
      englishTitle: "Ubu Roi",
      language: "fr",
      author: "Alfred Jarry",
      category: "plays-epics",
      format: "play",
      yearLabel: "1896",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Poussé par la Mère Ubu, le Père Ubu massacre le roi Venceslas, s’empare du trône de Pologne et décervelle nobles, magistrats et financiers, jusqu’à ce que Bougrelas et l’armée russe le chassent vers la France.",
    );
    // Wikisource asks for no credit, and the text was measured against the scan after its errata.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Ubu roi"]);
  });

  it("has the dedication and the thirty-three scenes of the five acts, in order", () => {
    expect(book.sections).toEqual(["Dédicace", ...SCENES].map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(SCENES.length);
  });

  it("opens on the dedication and Merdre, and closes on Poland, without the print's FIN or the table", () => {
    expect(texts[0]).toBe(
      "Ce Livre est dédié à MARCEL SCHWOB\nAdonc le Père Ubu hoscha la poire, dont fut depuis nommé par les Anglois Shakespeare, et avez de lui sous ce nom maintes belles tragœdies par escript.",
    );
    expect(texts[1].startsWith("PÈRE UBU. Merdre.\nMÈRE UBU. Oh\u202F! voilà du joli, Père Ubu, vous estes un fort grand voyou.")).toBe(true);
    expect(texts.at(-1)!.endsWith("PÈRE UBU. Ah\u202F! messieurs\u202F! si beau qu’il soit il ne vaut pas la Pologne. S’il n’y avait pas de Pologne il n’y aurait pas de Polonais\u202F!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FIN.", "Fin du", "TABLE DES MATIÈRES", "ne fait pas partie", "PERSONNAGES", "Drame en cinq Actes", "Mercure", "portrait", "Scène"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("names every speaker in capitals at the start of a line, as the print heads them", () => {
    book.passages.forEach(([section, , text]) => {
      if (section === 0) return;
      expect(text, text).toMatch(new RegExp(`^(?:${SPEAKERS.map(escape).join("|")})\\. `));
      for (const line of text.split("\n")) {
        const speaker = /^(\p{Lu}[\p{Lu}\p{M}’ ]*(?: et \p{Lu}[\p{Lu}\p{M}’ ]*)*)\. /u.exec(line)?.[1];
        if (speaker) expect(SPEAKERS, line).toContain(speaker);
      }
    });
    // Ubu's dream, headed "UBU parle en dormant.", and the speech the print heads "Bordure.", not "Capitaine Bordure.".
    expect(passageWith("Sire Dragon russe")).toMatch(/^UBU\. Ah\u202F! Sire Dragon russe/);
    expect(passageWith("MERDRE. À moi, mes hommes")).toMatch(/\nPÈRE UBU\. MERDRE\. À moi, mes hommes\u202F!\nBORDURE\. Hurrah\u202F! en avant\u202F!$/);
    expect(all).not.toMatch(/&|CAPITAINE BORDURE\. Hurrah/);
  });

  it("leaves out the stage directions, the casts and the settings, and keeps Ubu's own aside", async () => {
    const { ASIDES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(all).not.toMatch(/(?<!\p{L})à part(?!\p{L})/iu);
    for (const left of ["(Haut", "Il s’en va en claquant la porte", "saisissant un poulet", "La scène représente", "Le champ des revues", "LES UBS", "Tous frappent le Roi", "Palotin explose", "Les Âmes", "Éclats de rire", "il l’empoigne", "parle en dormant", "Lascy s’en va"]) {
      expect(all, left).not.toContain(left);
    }
    // The aside is Ubu's words, in roman; it is the only parenthesis the scenes keep.
    expect(ASIDES).toEqual(["(si au moins ça pouvait lui ôter les épines du caractère)"]);
    expect(passageWith("épines du caractère")).toContain("moelle épinière (si au moins ça pouvait lui ôter les épines du caractère), sans oublier");
    expect(all.replace(ASIDES[0], "")).not.toMatch(/[()]/);
    // A direction set inside a speech leaves its words joined, and a comma after it with the words before it.
    expect(passageWith("Mets-toi à genoux devant ton maître")).toContain("Mets-toi à genoux devant ton maître, tu vas subir le dernier supplice.");
    expect(passageWith("Oh\u202F! merdre\u202F! Ainsi tu vas")).toContain("Oh\u202F! merdre\u202F! Ainsi tu vas rester gueux comme un rat, Père Ubu.");
  });

  it("puts right the transcription's departures from the print, and keeps Jarry's spellings", async () => {
    const { ERRATA, RELABEL } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { frenchSpacing } = await load<{ frenchSpacing: (text: string) => string }>("../../../scripts/lib/french-spacing.mjs");
    expect(ERRATA).toHaveLength(45);
    expect(RELABEL).toEqual([["Acte II, scène II", "Hurrah ! en avant !", "CAPITAINE BORDURE", "BORDURE"]]);
    // Passages joined as the scenes read, a speech carried on to a new passage read without its repeated name.
    const scenes = all.replace(SPEAKER_LABEL, "$1");
    for (const [wrong, right] of ERRATA) {
      const [w, r] = [frenchSpacing(wrong), frenchSpacing(right)];
      if (!r.includes(w)) expect(scenes, wrong).not.toContain(w);
      expect(scenes.replace(/\n/g, " "), right).toContain(r);
    }
    for (const kept of ["vous estes", "oneilles", "phynance", "merdre", "Rbue", "conséiquent", "pôche", "ji vous mets", "j’entrevoi", "Père Ub.", "tragœdies", "Monsieuye"]) {
      expect(all, kept).toContain(kept);
    }
    // Mère Ubu's mock verse in the fifth act keeps its three lines.
    expect(passageWith("j’entrevoi")).toContain("Grâce au ciel j’entrevoi\nMonsieur le Père Ubu qui dort\nauprès de moi.");
    expect(all).not.toMatch(/ſ/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F']|^\s|\s$| \n|\n |\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends its passages on a sentence, but for one long period, with its guillemets paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length, cut.map((text) => text.slice(-60)).join(" | ")).toBeLessThanOrEqual(CUT);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
    // "gros P. U." is initials: no passage ends on one.
    expect(texts.filter((text) => /\b\p{Lu}\.$/u.test(text))).toEqual([]);
  });

  it("keeps every word of the dedication and the dialogue, in order", async (context) => {
    const { ROOT, PAGES, readDedication, readScenes, spacedScenes } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (![ROOT, ...PAGES].every(([, revid]) => existsSync(cached(revid)))) return context.skip();
    const { wikisource } = await load<Wikisource>("../../../scripts/lib/sources/wikisource.mjs");
    const { renderedText } = wikisource("fr");
    const acts = PAGES.map(([, revid]) => page(revid));
    // Every letter of the act pages is read: as a speech's, a speaker's, a heading's, a direction's or an act's end.
    const { scenes, left } = readScenes(acts);
    const rendered = acts.flatMap(({ html }) => {
      const { headings, paragraphs } = renderedText(html);
      return [...headings.map(({ title }) => title), ...paragraphs];
    });
    const read = [...scenes.flatMap(({ speeches }) => speeches.flatMap(({ lines }) => lines)), ...left.headings, ...left.names, ...left.stages, ...left.ends];
    expect(wordsOf(read.join(" ")).length).toBe(wordsOf(rendered.join(" ").replace(/ſ/g, "s")).length);
    // The passages, their speakers' names aside, are the reading with its errata, whole and in order.
    const dedication = readDedication(page(ROOT[1]).html);
    const spaced = spacedScenes(readScenes(acts).scenes);
    expect(spaced.map(({ label }) => label)).toEqual(SCENES);
    const reading = [...dedication, ...spaced.flatMap(({ speeches }) => speeches.flatMap(({ lines }) => lines))].join(" ");
    expect(wordsOf(all.replace(SPEAKER_LABEL, "$1"))).toBe(wordsOf(reading));
  });
});

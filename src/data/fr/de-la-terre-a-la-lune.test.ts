// De la Terre à la Lune et Autour de la Lune, Jules Verne (scripts/works/fr/de-la-terre-a-la-lune.mjs): checks the
// built book file directly (public/books/de-la-terre-a-la-lune.json), so it runs before the work is in the catalog.
// Rebuild with
//   node scripts/build-books.mjs --only=de-la-terre-a-la-lune --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "de-la-terre-a-la-lune";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Book = { title: string; gutenberg: number; titles: string[]; html: { name: string } | null };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  BOOKS: Book[];
  sectionsOf: (index: number, body: string, html?: string | null) => [string, string[]][];
};

/** The Gutenberg files the module pins, as the build caches them (the coverage check is skipped without them). */
const FILES = [38674, 46111].map((id) => new URL(`../../../.cache/gutenberg/${id}.txt`, import.meta.url));
const HTML = new URL("../../../.cache/web/fr/gutenberg/pg38674-images.html", import.meta.url);
/** Passages as cut, before any review: each book's. */
const AS_CUT = [1346, 1573];
/** Each book's first passage and its last, as cut. */
const ENDS = [
  [
    "Pendant la guerre fédérale des États-Unis, un nouveau club très-influent s'établit dans la ville de Baltimore, en plein Maryland.",
    "Avec cela on fait ce qu'on veut, et vous verrez qu'ils se tireront d'affaire\u202F!\u202F»",
  ],
  [
    "Pendant le cours de l'année 186., le monde entier fut singulièrement ému par une tentative scientifique sans précédents dans les annales de la science.",
    "l'honorable Harry Troloppe, juge-commissaire, et Francis Dayton, syndic, étaient nommés d'avance\u202F!",
  ],
];
/** Barbicane's two formulas, set as text. */
const FORMULAS = ["1/2 (v² − v₀²) = gr [r/x − 1 + m′/m (r/(d − x) − r/(d − r))]", "v₀² = 2gr [1 − 10r/9d − 1/81 (10r/d − r/(d − r))]"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
const numerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const roman = (n: number) => "X".repeat(Math.floor(n / 10)) + (n % 10 ? numerals[(n % 10) - 1] : "");

describe("De la Terre à la Lune et Autour de la Lune (de-la-terre-a-la-lune)", () => {
  it("is two books, the novel and its sequel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["De la Terre à la Lune", "Autour de la Lune"]);
    for (const [b, asCut] of AS_CUT.entries()) {
      const passages = book.passages.filter(([section]) => book.sections[section][0] === b).length;
      // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
      expect(passages).toBeGreaterThanOrEqual(Math.ceil(asCut * 0.4));
      expect(passages).toBeLessThanOrEqual(asCut);
    }
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "De la Terre à la Lune et Autour de la Lune",
      englishTitle: "From the Earth to the Moon and Around the Moon",
      language: "fr",
      author: "Jules Verne",
      category: "novels",
      yearLabel: "1865 / 1870",
    });
    expect(work.description).toBe(
      "Du projet du Gun-Club de Baltimore jusqu'au retour des trois voyageurs dans le Pacifique, le boulet tiré de Floride vers la Lune avec Barbicane, Nicholl et Michel Ardan à son bord.",
    );
    // Gutenberg texts ask for no credit, and the texts are proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has each book's chapters in order, each cited by its number and its title", async () => {
    const { BOOKS } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(BOOKS.map((b) => b.titles.length)).toEqual([28, 24]);
    const labels = [
      ...BOOKS[0].titles.map((title, i) => [0, `Chapitre ${roman(i + 1)}. ${title}`]),
      ...BOOKS[1].titles.map((title, i) => [1, i === 0 ? `Chapitre préliminaire. ${title}` : `Chapitre ${roman(i)}. ${title}`]),
    ];
    expect(book.sections.map(([b, label]) => [b, label.replace(/\u202F([?!])/g, "$1")])).toEqual(labels);
    expect(book.sections[2][1]).toBe("Chapitre III. Effet de la communication Barbicane");
    expect(book.sections[25][1]).toBe("Chapitre XXVI. Feu\u202F!");
    expect(book.sections[28][1]).toBe("Chapitre préliminaire. Qui résume la première partie de cet ouvrage, pour servir de préface à la seconde");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(51);
  });

  it("opens each book on its first words and closes it on its last, without the editions' apparatus or Verne's notes", () => {
    for (const [b, [first, last]] of ENDS.entries()) {
      const passages = book.passages.filter(([section]) => book.sections[section][0] === b).map(([, , text]) => text);
      expect(passages[0].startsWith(first)).toBe(true);
      expect(passages.at(-1)!.endsWith(last)).toBe(true);
    }
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FIN DE LA", "TABLE DES CHAPITRES", "Liste des modifications", "Au lecteur", "Illustration", "GAUTHIER-VILLARS", "[Grec", "J. V."]) {
      expect(all, left).not.toContain(left);
    }
    // Footnotes go with their calls, and so does the NOTA at the end of chapter IX.
    for (const note of ["École militaire des États-Unis", "Le yard vaut un peu moins que le mètre", "Environ 200 litres", "Il est bien entendu que par ce mot", "Dans cette discussion, le président Barbicane revendique", "Louis Menard"]) {
      expect(all, note).not.toContain(note);
    }
    expect(passageWith("les écoles d'application de West-Point")).toContain("les écoles d'application de West-Point\u202F; ils égalèrent bientôt");
  });

  it("restores œ from the ebook's HTML, and sets the π and the formulas as the print does", () => {
    for (const word of ["œil", "cœur", "manœuvre", "Phœbé", "Mœdler", "œuvre"]) expect(all, word).toContain(word);
    expect(all).not.toMatch(/\b(?:coeur|oeil|oeuvre|manoeuvr)/);
    expect(all).toContain("Doerfel");
    expect(passageWith("des π et des x")).toContain("on vit apparaître sous sa plume des π et des x élevés à la deuxième puissance.");
    expect(passageWith("cette formule générale")).toContain(`cette formule générale\u00A0:\n${FORMULAS[0]}\n«\u202FEt cela signifie`);
    expect(passageWith("v₀² = 2gr")).toContain(`Barbicane écrivit rapidement sur le papier\u00A0:\n${FORMULAS[1]}\nNicholl lut d'un œil avide.`);
  });

  it("sets the letters, the wagers, the accounts, the telegram and the table of mountains on lines of their own", () => {
    expect(passageWith("Baltimore, 3 octobre.")).toContain(
      "libellée en ces termes\u00A0:\nBaltimore, 3 octobre.\n«\u202FLe président du Gun-Club a l'honneur de prévenir ses collègues",
    );
    expect(passageWith("IMPEY BARBICANE")).toContain("la présente.\n»\u202FTrès-cordialement leur\n»\u202FIMPEY BARBICANE, P. G.-C.\u202F»");
    expect(passageWith("Cambridge, 7 octobre.")).toContain(
      "conçue en ces termes\u00A0:\nLe Directeur de l'Observatoire de Cambridge au Président du Gun-Club, à Baltimore.\nCambridge, 7 octobre.\n«\u202FAu reçu de votre honorée",
    );
    expect(passageWith("J.-M. BELFAST")).toContain("»\u202FPour le bureau\u00A0:\nJ.-M. BELFAST,\n»\u202FDirecteur de l'Observatoire de Cambridge.\u202F»");
    expect(passageWith("Que la Columbiad éclaterait")).toContain(
      "Il paria\u00A0:\n1º Que les fonds nécessaires à l'entreprise du Gun-Club ne seraient pas faits, ci 1,000 dollars\n" +
        "2º Que l'opération de la fonte d'un canon de neuf cents pieds était impraticable et ne réussirait pas, ci 2,000\u00A0—\n",
    );
    expect(passageWith("Tenu.")).toContain("«\u202FBaltimore, 18 octobre.\n»\u202FTenu.\n»\u202FBARBICANE.\u202F»");
    expect(passageWith("Souscriptions étrangères")).toContain("Souscription des États-Unis 4,000,000 dollars.\nSouscriptions étrangères 1,446,675\u00A0—\nTotal 5,446,675 dollars.\nC'était donc");
    expect(passageWith("FRANCE, PARIS.")).toContain(
      "«\u202FFRANCE, PARIS.\n»\u202F30 septembre, 4 h. matin.\n»\u202FBarbicane, Tampa, Floride,\n»\u202FÉtats-Unis.\n" +
        "»\u202FRemplacez obus sphérique par projectile cylindro-conique. Partirai dedans. Arriverai par steamer Atlanta.\n»\u202FMICHEL ARDAN.\u202F»",
    );
    expect(passageWith("J. BELFAST.")).toContain("»\u202FJ. BELFAST.\u202F»");
    expect(passageWith("Monts Dœrfel")).toContain("Monts Dœrfel 84° — latitude S. 7603 mètres.\n—\u00A0Leibnitz 65° — — 7600\n—\u00A0Rook 20° à 30° — 1600\n");
    expect(passageWith("—\u00A0Alpes 42° à 49° — 3617")).toContain("—\u00A0Caucase 32° à 41° — 5567\n—\u00A0Alpes 42° à 49° — 3617\nDe ces diverses chaînes");
  });

  it("carries a quotation of several paragraphs on with the guillemet de suite, and puts right the marks that break one", () => {
    expect(passageWith("1º Est-il possible d'envoyer un projectile")).toContain("»\u202F1º Est-il possible d'envoyer un projectile dans la Lune\u202F?\n");
    // A quotation that ends a speech closes with it, each with its own mark, where the print sets one for both.
    expect(passageWith("pénétrera tous")).toContain("«\u202FLa distance est un vain mot, la distance n'existe pas\u202F!\u202F»");
    expect(passageWith("parce que ça n'est pas vrai")).toContain("—\u00A0«\u202FC'est peut-être parce que ça n'est pas vrai\u202F!\u202F»\u202F»");
    expect(passageWith("nécessairement «\u202Fanimalisée")).toMatch(/nécessairement «\u202Fanimalisée\.\u202F»(?:\u202F»$| Enfin, si j'étais théologien)/);
    expect(all).toContain("—\u00A0Hurrah\u202F! hurrah\u202F! pour Michel Ardan\u202F! s'écrièrent");
    expect(passageWith("de ne pas rester en route")).toContain("de ne pas rester en route\u202F!\u202F»");
    expect(passageWith("entre la Terre et nous")).toMatch(/entre la Terre et nous\u202F!\u202F»(?:$| «\u202FHurrah)/);
    expect(passageWith("Hurrah\u202F! Hurrah\u202F!")).toMatch(/(?:^| )«\u202FHurrah\u202F! Hurrah\u202F!\u202F» s'écrièrent d'une commune voix/);
    expect(passageWith("il lui donna le chien")).toMatch(/«\u202FAu commencement, Dieu créa l'homme, et, le voyant si faible, il lui donna le chien\u202F!\u202F»(?:\u202F»$| Viens, Diane\u202F! viens ici\u202F!\u202F»)/);
    expect(passageWith("la Mer du Nectar\u202F», avec")).toContain("«\u202Fla Mer du Nectar\u202F», avec ses flots de tendresse");
    expect(passageWith("Avez-vous jamais vu la Lune")).toContain("«\u202FAvez-vous jamais vu la Lune\u202F? demandait ironiquement");
    expect(passageWith("il surnage")).toContain("«\u202Fil surnage\u202F!\u202F»\u202F»");
    // A passage cut inside Barbicane's speech closes it, and a merge of the two drops the marks the cut added.
    expect(passageWith("regrettable désœuvrement.")).toMatch(/regrettable désœuvrement\.(?: Après une période|\u202F»$)/);
    // A quotation inside another stays whole in its passage.
    expect(passageWith("Tout être intelligent, disait le géomètre")).toContain("«\u202FTout être intelligent, disait le géomètre, doit comprendre la destination scientifique de cette figure. Les Sélénites,");
  });

  it("keeps the text clean, in the printings' spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      // The formulas keep their brackets.
      const plain = FORMULAS.reduce((rest, formula) => rest.replace(formula, ""), text);
      expect(plain, text).not.toMatch(/[_*[\]\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["très-influent", "complétement", "poëte", "dénoûment"]) expect(all, kept).toContain(kept);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but one long one cut at a comma, with French spacing and its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(1);
    for (const text of cut) expect(text, text).toMatch(/,(?:\u202F»)?$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!FILES.every((file) => existsSync(file)) || !existsSync(HTML))("keeps every letter of both novels, in order", async () => {
    const { sectionsOf } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const sections = FILES.flatMap((file, b) => sectionsOf(b, stripGutenbergBoilerplate(readFileSync(file, "utf8")), b === 0 ? readFileSync(HTML, "utf8") : null));
    expect(sections).toHaveLength(52);
    for (const [s, [label, paragraphs]] of sections.entries()) {
      expect(book.sections[s][1]).toBe(label);
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(paragraphs.join(" ")));
    }
  });
});

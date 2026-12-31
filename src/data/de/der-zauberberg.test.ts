// Der Zauberberg, Thomas Mann (scripts/works/de/der-zauberberg.mjs): checks the built book file directly
// (public/books/der-zauberberg.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=der-zauberberg --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a part, with a space between them (or the
// line break a cut took out), never across a scene break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "der-zauberberg";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Section = { label: string; book: string; scenes: { text: string }[][] };
type Volume = { title: string; gutenberg: number; headings: { lines: string[]; label: string }[]; end: string; breaks: number };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  VOLUMES: Volume[];
  CUT_LIMIT: number;
  START_LIMIT: number;
  readVolume: (text: string, volume: Volume) => Section[];
};

/** The Gutenberg files the module pins, as the build caches them (the checks against the source are skipped without them). */
const FILES = [65661, 65662].map((id) => new URL(`../../../.cache/gutenberg/${id}.txt`, import.meta.url));
/** Passages as cut, before any review. */
const AS_CUT = 6949;
/** The rows of asterisks inside the parts: one in the first volume, two in the second. */
const SCENE_BREAKS = 3;
/** The parts of each chapter, in order (the Vorsatz before them). */
const CHAPTERS: [string, string[]][] = [
  ["Erstes", ["Ankunft", "Nr. 34", "Im Restaurant"]],
  ["Zweites", ["Von der Taufschale und vom Großvater in zwiefacher Gestalt", "Bei Tienappels. Und von Hans Castorps sittlichem Befinden"]],
  ["Drittes", ["Ehrbare Verfinsterung", "Frühstück", "Neckerei. Viatikum. Unterbrochene Heiterkeit", "Satana", "Gedankenschärfe", "Ein Wort zuviel", "Natürlich, ein Frauenzimmer!", "Herr Albin", "Satana macht ehrrührige Vorschläge"]],
  [
    "Viertes",
    [
      "Notwendiger Einkauf",
      "Exkurs über den Zeitsinn",
      "Er versucht sich in französischer Konversation",
      "Politisch verdächtig!",
      "Hippe",
      "Analyse",
      "Zweifel und Erwägungen",
      "Tischgespräche",
      "Aufsteigende Angst. Von den beiden Großvätern und der Kahnfahrt im Zwielicht",
      "Das Thermometer",
    ],
  ],
  ["Fünftes", ["Ewigkeitssuppe und plötzliche Klarheit", "„Mein Gott, ich sehe!“", "Freiheit", "Launen des Merkur", "Enzyklopädie", "Humaniora", "Forschungen", "Totentanz", "Walpurgisnacht"]],
  ["Sechstes", ["Veränderungen", "Noch jemand", "Vom Gottesstaat und von übler Erlösung", "Jähzorn. Und noch etwas ganz Peinliches", "Abgewiesener Angriff", "Operationes spirituales", "Schnee", "Als Soldat und brav"]],
  [
    "Siebentes",
    ["Strandspaziergang", "Mynheer Peeperkorn", "Vingt et un", "Mynheer Peeperkorn (Des Weiteren)", "Mynheer Peeperkorn (Schluß)", "Der große Stumpfsinn", "Fülle des Wohllauts", "Fragwürdigstes", "Die große Gereiztheit", "Der Donnerschlag"],
  ],
];
const LABELS = ["Vorsatz", ...CHAPTERS.flatMap(([ordinal, parts]) => parts.map((part) => `${ordinal} Kapitel, ${part}`))];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Der Zauberberg (der-zauberberg)", () => {
  it("is two books, the two volumes of the first edition", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Erster Band", "Zweiter Band"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Der Zauberberg",
      englishTitle: "The Magic Mountain",
      language: "de",
      author: "Thomas Mann",
      category: "novels",
      yearLabel: "1924",
    });
    expect(work.description).toBe(
      "Der junge Hamburger Hans Castorp besucht seinen Vetter Joachim in einem Lungensanatorium bei Davos, bleibt sieben Jahre, verliebt sich in Clawdia Chauchat, lauscht den Streitgesprächen Settembrinis und Naphtas und kehrt erst mit dem Ausbruch des Weltkriegs ins Flachland zurück.",
    );
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the Vorsatz and the parts of the seven chapters, in order, the sixth and seventh in the second volume", async () => {
    const { VOLUMES } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(LABELS).toHaveLength(52);
    expect(VOLUMES.flatMap((volume) => volume.headings.map(({ label }) => label))).toEqual(LABELS);
    const second = LABELS.indexOf("Sechstes Kapitel, Veränderungen");
    expect(book.sections).toEqual(LABELS.map((label, i) => [i < second ? 0 : 1, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the Vorsatz and closes on the question of love, without the volumes' matter", () => {
    expect(texts[0]).toBe(
      "Die Geschichte Hans Castorps, die wir erzählen wollen, – nicht um seinetwillen (denn der Leser wird einen einfachen, wenn auch ansprechenden jungen Menschen in ihm kennenlernen), sondern um der Geschichte willen, die uns in hohem Grade erzählenswert scheint (wobei zu Hans Castorps Gunsten denn doch erinnert werden sollte, daß es seine Geschichte ist, und daß nicht jedem jede Geschichte passiert): diese Geschichte ist sehr lange her, sie ist sozusagen schon ganz mit historischem Edelrost überzogen und unbedingt in der Zeitform der tiefsten Vergangenheit vorzutragen.",
    );
    expect(texts.at(-1)!.endsWith("Wird auch aus diesem Weltfest des Todes, auch aus der schlimmen Fieberbrunst, die rings den regnerischen Abendhimmel entzündet, einmal die Liebe steigen?")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Gesammelte Werke", "Erste bis zehnte Auflage", "Copyright", "Alle Rechte", "FINIS OPERIS", "Hadern-Velin", "Bibliographischen Institut", "Transkription", "vorher/nachher", "Erstes Kapitel"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the print's marks and dashes, and the verse on its lines", () => {
    for (const kept of ["„Mein Gott, ich sehe!“", "Tienappel", "Settembrini", "Peeperkorn", "– dies der Name des jungen Mannes –", "„Ocean steamships“", "zum Herzen mir!“ –"]) {
      expect(all, kept).toContain(kept);
    }
    expect(passageWith("Die Barden sollen")).toMatch(/die Zeilen vorkamen:\n„Die Barden sollen Lieb und Wein,\nDoch öfter Tugend preisen“ –\nsang sie anfangs leise/);
    expect(passageWith("Oft ein Wort von dir")).toContain("der anfing:\n„Wie berührt mich wundersam\nOft ein Wort von dir“,\nund er war im Begriffe, hinzuzusetzen:\n„Das von deiner Lippe kam\nUnd zum Herzen mir!“ –\nals er plötzlich");
    expect(passageWith("„Und sei–ne Zweige")).toMatch(/bewußtlos singend:\n„Und sei–ne Zweige rau–uschten,\nAls rie–fen sie mir zu –“\.\nUnd so, im Getümmel/);
    // The »…« Clawdia's French sets inside a quotation.
    expect(passageWith("il m’aurait fallu te dire")).toContain("te dire »vous«!“");
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_=*`´'"[\]{}<>\u00A0\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F『』「」]|--|^\s|\s$|  | \n|\n /u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but for the periods cut at a comma, its marks paired", async () => {
    const { CUT_LIMIT, START_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).length / AS_CUT).toBeLessThan(CUT_LIMIT);
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).length / AS_CUT).toBeLessThan(START_LIMIT);
    // The Polish declaration's first two points open the quotation of the points again and leave it open, as printed.
    const untracked = [passageWith("‚1. Unter Zugrundelegung"), passageWith("‚2. ziehen die Unterzeichneten")];
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      if (!untracked.includes(text)) expect((text.match(/‚/g) ?? []).length, text).toBe((text.match(/‘/g) ?? []).length);
    }
  });

  it.skipIf(!FILES.every((file) => existsSync(file)))("keeps every letter of the novel, in order, and no passage runs across a scene break", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    let breaks = 0;
    let first = 0;
    module.VOLUMES.forEach((volume, v) => {
      const raw = stripGutenbergBoilerplate(readFileSync(FILES[v], "utf8"));
      // Against the file itself: from the volume's first heading to its end, less the headings' lines.
      const start = raw.indexOf(volume.headings[0].lines[0]);
      const body = raw.slice(start, raw.indexOf(volume.end, start));
      const headingLines = new Set(volume.headings.flatMap(({ lines }) => lines));
      const text = body
        .split("\n")
        .filter((line) => !headingLines.has(line.trim()))
        .join("\n");
      const sections = module.readVolume(raw, volume);
      const passages = book.passages.filter(([s]) => s >= first && s < first + sections.length);
      expect(letters(passages.map(([, , t]) => t).join("")), volume.title).toBe(letters(text));
      // Each row of asterisks falls between two passages of its part.
      sections.forEach((section, k) => {
        const ends = new Set<number>();
        let at = 0;
        for (const [index, , t] of passages) if (index === first + k) ends.add((at += letters(t).length));
        let offset = 0;
        for (const scene of section.scenes.slice(0, -1)) {
          offset += letters(scene.map(({ text: t }) => t).join("")).length;
          expect(ends.has(offset), `${section.label}: a passage runs across a scene break`).toBe(true);
          breaks++;
        }
      });
      first += sections.length;
    });
    expect(breaks).toBe(SCENE_BREAKS);
  });
});

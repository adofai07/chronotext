// Der Golem, Gustav Meyrink (scripts/works/de/der-golem.mjs): checks the built book file directly
// (public/books/der-golem.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=der-golem --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out), never across a scene break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "der-golem";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Sections = { label: string; scenes: { text: string }[][] }[];
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  LABELS: string[];
  UNTRACKED: string[];
  readGolem: (text: string) => Sections;
};
type Gutenberg = { stripGutenbergBoilerplate: (text: string) => string };

/** The Gutenberg file the module pins, as the build caches it (the checks against it are skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/51476.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2028;
/** The rows of dashes inside the chapters that part two scenes. */
const SCENE_BREAKS = 86;
/** The passages that end on no sentence's end: a line of song the print leaves without a stop, and a cut at a comma. */
const RUN_ON = ["Und funkelte im Frührotschein“", "Fürsten Ferri Athenstädt im gemeinsamen,“"];
/** The passages whose quotation marks stay unpaired, as printed (the module's UNTRACKED): two songs, three signatures. */
const UNPAIRED = ["„An Bein-del von Ei-sen", "„Und stok-en sich Aufzug", "Eine Ihnen bekannte Dame.“", "Innocenz Charousek.“", "Dr. Freiherr von Leisetreter.“"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Der Golem (der-golem)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Der Golem"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Der Golem",
      englishTitle: "The Golem",
      language: "de",
      author: "Gustav Meyrink",
      category: "novels",
      yearLabel: "1915",
    });
    expect(work.description).toMatch(/^Unter dem vertauschten Hut eines Fremden träumt der Erzähler das Leben des Gemmenschneiders Athanasius Pernath/);
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the twenty chapters, in order, as the print heads them", async () => {
    const { LABELS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(LABELS).toEqual(["Schlaf", "Tag", "I", "Prag", "Punsch", "Nacht", "Wach", "Schnee", "Spuk", "Licht", "Not", "Angst", "Trieb", "Weib", "List", "Qual", "Mai", "Mond", "Frei", "Schluß"]);
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the moonlight at the foot of the bed and closes on the servant's message, without the book's matter", () => {
    expect(texts[0]).toBe("Das Mondlicht fällt auf das Fußende meines Bettes und liegt dort wie ein großer, heller, flacher Stein.");
    expect(texts.at(-1)).toBe("„Er wolle nur hoffen, daß der seinige Ihnen keine Kopfschmerzen verursacht habe.“");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The title pages, the table of chapters, the printer's line and the transcription's notes.
    for (const left of ["Gesammelte Werke", "Kurt Wolff", "fünfzigstes Tausend", "Kapitelverzeichnis", "Kreysing", "Buchdruckerei", "Anmerkungen zur", "Transkription", "Originaltext"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the print's quotation marks „…“ and ‚…‘ back, and keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      // The print's equals sign stays ("‚Tora‘ = das Gesetz").
      expect(text, text).not.toMatch(/[_^*|{}<>[\]'"–»«›‹\u00A0\u2060『』「」\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| {2}| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
    expect(passageWith("Er will zum ‚Loisitschek‘ zur Tanzmusik")).toContain("„Er will zum ‚Loisitschek‘ zur Tanzmusik“, nahm ihm Vrieslander das Wort vorweg.");
    expect(passageWith("Wie die Krähe, die sich dem Stein genähert")).toContain("wir — wir, die Versucher, — den Aszeten Gotama");
    for (const kept of ["seine linke Seite", "Kravatte", "Majteresse", "Silhubettenschneider", "G’süff", "a’ Räucherl", "K—rl Zott—mann.", "Lischuosècho Kiwisi Adoschem"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("sets the inscriptions, signs, poster, songs and the letters' salutations and signatures on lines of their own", () => {
    expect(passageWith("SALON LOISITSCHEK")).toContain("Schenkenfenster.\n„SALON LOISITSCHEK“.\n„Heinte großes Konzehr“\nstand auf einem Pappendeckel geschrieben");
    expect(passageWith("CHABRAT ZEREH AUR BOCHER")).toContain("\nCHABRAT ZEREH AUR BOCHER\n— — — — — — — — — — — —\nund sich langsam in die mir unbekannten verwandelten.");
    expect(passageWith("1000 fl Belohnung")).toContain("1000 fl Belohnung\n\nÄlterer Herr ...... schwarz gekleidet ...........\n................... Signalement:");
    expect(passageWith("ALOIS OTSCHIN")).toContain("Tür.\nALOIS OTSCHIN\nPolizeirat\nlas ich auf der Porzellantafel.");
    expect(passageWith("Innocenz Charousek.“")).toContain("gedenken Sie zuweilen\nIhres\naufrichtigen und dankbaren\nInnocenz Charousek.“\nTief erschüttert");
    expect(passageWith("Prag im Juli").endsWith("das Verfahren gegen ihn einzustellen.\nPrag im Juli\ngezeichnet\nDr. Freiherr von Leisetreter.“")).toBe(true);
    expect(passageWith("Mein lieber und verehrter Meister Pernath!")).toBe("„Mein lieber und verehrter Meister Pernath!“");
  });

  it("ends every passage on a sentence, but two, and pairs its quotation marks, but where the print leaves them unpaired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).map((text) => RUN_ON.find((end) => text.endsWith(end)))).toEqual(RUN_ON);
    const unpaired = texts.filter((text) => curlyUnpaired(text, "de") || quotesUnpaired(text, "de") || count(text, /‚/g) !== count(text, /‘/g));
    expect(unpaired.map((text) => UNPAIRED.find((snippet) => text.includes(snippet)))).toEqual(UNPAIRED);
    expect(passageWith("„An Bein-del von Ei-sen")).toMatch(/„An Bein-del von Ei-sen\nrecht alt\n„An Stran-zen net gar\na so kalt\n„Messinung, a’ Räucherl\nund Rohn\n„und immerrr nurr putz-en — — —$/);
  });

  it("takes the transcription's corrections of the print's misprints", () => {
    for (const read of ["Das hilflose Opfer", "Nephtali Schaffranek", "freiem", "Intelligenz", "Klaviersaiten", "Gasstäbe", "wallendem, weißem Prophetenbart", "Rabbiner", "Altstädter Ring", "teilnahmslos zu den Wolken", "Wunderbareres", "spuckte", "Blut spucken", "Oder gedenken Sie überhaupt", "Sollte sie es wider Erwarten", "verdächtig gewordenen"]) {
      expect(all, read).toContain(read);
    }
    expect(all).not.toMatch(/hilfslose|Schaffraneck|Intelliganz|Klavierseiten|Glasstäbe|Altstätter|verdächig/);
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novel, in order, and no passage runs across a scene break", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { stripGutenbergBoilerplate } = await load<Gutenberg>("../../../scripts/lib/gutenberg.mjs");
    const raw = readFileSync(FILE, "utf8").replace(/\r/g, "");
    const lines = raw.split("\n");
    const from = lines.findIndex((line) => line.trim() === "Schlaf");
    const to = lines.findIndex((line) => line.trim() === "Gedruckt in der Buchdruckerei");
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    // The text without the chapters' headings (single words on lines of their own) and with the transcription's
    // corrections, which it makes in its text already.
    const body = lines.slice(from, to).filter((line) => !module.LABELS.includes(line.trim()));
    expect(letters(texts.join(""))).toBe(letters(body.join("\n")));
    // Each scene break falls between two passages of its chapter.
    const chapters = module.readGolem(stripGutenbergBoilerplate(readFileSync(FILE, "utf8")));
    let breaks = 0;
    chapters.forEach((chapter, s) => {
      const ends = new Set<number>();
      let at = 0;
      for (const [section, , text] of book.passages) if (section === s) ends.add((at += letters(text).length));
      let offset = 0;
      for (const scene of chapter.scenes.slice(0, -1)) {
        offset += letters(scene.map(({ text }) => text).join("")).length;
        expect(ends.has(offset), `${chapter.label}: a passage runs across a scene break`).toBe(true);
        breaks++;
      }
    });
    expect(breaks).toBe(SCENE_BREAKS);
  });
});

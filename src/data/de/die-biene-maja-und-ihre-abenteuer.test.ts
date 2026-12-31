// Die Biene Maja und ihre Abenteuer, Waldemar Bonsels (scripts/works/de/die-biene-maja-und-ihre-abenteuer.mjs): checks
// the built book file directly (public/books/die-biene-maja-und-ihre-abenteuer.json), so it runs before the work is in
// the catalog. Rebuild with
//   node scripts/build-books.mjs --only=die-biene-maja-und-ihre-abenteuer --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "die-biene-maja-und-ihre-abenteuer";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; LABELS: string[] };

/** The Gutenberg file the module pins, as the build caches it (the checks against it are skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/21021.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 914;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Die Biene Maja und ihre Abenteuer (die-biene-maja-und-ihre-abenteuer)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Die Biene Maja und ihre Abenteuer"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and no credit or caution", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Die Biene Maja und ihre Abenteuer",
      englishTitle: "The Adventures of Maya the Bee",
      language: "de",
      author: "Waldemar Bonsels",
      category: "fairy-tales-kids",
      yearLabel: "1912",
    });
    expect(work.description).toMatch(/^Die junge Biene Maja verlässt neugierig ihren Stock/);
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("has the seventeen chapters, in order, labelled with their ordinal and title", async () => {
    const { LABELS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(LABELS).toHaveLength(17);
    expect(LABELS[0]).toBe("Erstes Kapitel, Majas Flucht aus der Heimatstadt");
    expect(LABELS[11]).toBe("Zwölftes Kapitel, Der Dichter Alois Siebenpunkt");
    expect(LABELS.at(-1)).toBe("Siebzehntes Kapitel, Die Freundin der Königin");
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on Kassandra and closes on Maja telling the young bees her story, without the book's matter", () => {
    expect(texts[0].startsWith("Die ältere Bienendame, die der kleinen Biene Maja behilflich war, als sie zum Leben erwachte und aus ihrer Zelle schlüpfte, hieß Kassandra und hatte großes Ansehen im Stock. Es waren damals sehr aufgeregte Tage, weil im Volk der Bienen eine Empörung ausgebrochen war, die die Königin nicht unterdrücken konnte.")).toBe(true);
    expect(texts.at(-1)!.endsWith("Dort erzählte sie den jungen Bienen, die ihr gerne lauschten, die Geschichten, die wir mit ihr erlebt haben.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The special edition's notice, the title page, the foreign editions, the table of chapters, the closing "Ende" and
    // the transcription's list of corrections.
    for (const left of ["Sonderausgabe", "Hadernpapier", "Auflage", "Loeffler", "Ausgabe", "Kapitelfolge", "Fehler und Unregelm", "Original hat", "Druckfehler"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the print's quotation marks „…“ and ‚…‘ back, and keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_+*=|{}<>[\]'"–»«›‹\u00A0\u2060『』「」\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| {2}| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
    expect(passageWith("Ja, du fliegst")).toContain("„Ja, du fliegst“, sagte die Honigträgerin");
    expect(passageWith("Sage mir, wo du umgehst")).toContain("„‚Sage mir, wo du umgehst, und ich werde dir sagen, wieviel du wert bist‘, sagt ein altes Sprichwort.");
    expect(passageWith("Leb wohl,‘ rief ich")).toContain("‚Leb wohl,‘ rief ich, ‚schlaf gut, mein kleiner Bruder‘, und flog");
    for (const kept of ["genieß’", "glaub’ ich", "hab’ Dank", "Tun Sie’s nur", "stehn", "zumut"]) expect(all, kept).toContain(kept);
  });

  it("sets the songs and poems in their lines and stanzas", () => {
    // The reviews join the song's stanzas, a blank line between them, to the prose around it.
    expect(passageWith("Alles steht in gold und grün")).toContain(
      "erklang:\nAlles steht in gold und grün\nwarm und sommerlich.\nNur solang die Rosen blühn,\nist es schön für mich.\n\nMeine Heimat weiß ich nicht,\nköstlich ist mir dies:\ndaß ich so im Rosenlicht\nmeinen Tag genieß’.\n\n",
    );
    expect(passageWith("Einmal hast du mich entdeckt")).toContain("Der Menschenfinger\n\nEinmal hast du mich entdeckt,\nals ich Glück im Leben hatte.");
  });

  it("ends every passage on a sentence, with its quotation marks paired, the single ones too", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect(count(text, /‚/g), text).toBe(count(text, /‘/g));
    }
  });

  it("takes the transcription's corrections of the print's misprints, and mends the one it leaves", () => {
    expect(all).toContain("und rief ganz begeistert:");
    expect(all).toContain("Überall glitzerte und funkelte es");
    expect(all).toContain("Wir Elfen erscheinen den Menschen nur in ihren Träumen.“");
    expect(all).not.toMatch(/begegeistert|fun\/elte/);
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novel, in order", async () => {
    const { LABELS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const lines = readFileSync(FILE, "utf8").replace(/\r/g, "").split("\n");
    const from = lines.findIndex((line) => line.trim() === "Erstes Kapitel");
    const to = lines.findIndex((line) => line.trim() === "+Ende+");
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    // The chapters' headings: the ordinal's line and the title's.
    const headings = new Set(LABELS.flatMap((label) => [label.split(", ")[0], `+${label.slice(label.indexOf(", ") + 2)}+`]));
    const body = lines.slice(from, to).filter((line) => !headings.has(line.trim()));
    const source = letters(body.join("\n"));
    expect(source.split("begegeistert").length - 1).toBe(1);
    expect(letters(texts.join(""))).toBe(source.replace("begegeistert", "begeistert"));
  });
});

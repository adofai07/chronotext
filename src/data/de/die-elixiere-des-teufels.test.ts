// Die Elixiere des Teufels, E. T. A. Hoffmann (scripts/works/de/die-elixiere-des-teufels.mjs): checks the built book
// file directly (public/books/die-elixiere-des-teufels.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=die-elixiere-des-teufels --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "die-elixiere-des-teufels";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
/** Each volume's passages, by the book of their section. */
const volumeTexts = (volume: number) => book.passages.filter(([section]) => book.sections[section][0] === volume).map(([, , text]) => text);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Volume = { title: string; dirName: string; fixes: [string, string, number?][]; errata: [string, string, number?][] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  VOLUMES: Volume[];
  readVolume: (xml: string, volume: Volume) => { label: string; scenes: { text: string }[][] }[];
};
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2363;
const FIRST_VOLUME = [
  "Vorwort des Herausgebers",
  "Erster Abschnitt, Die Jahre der Kindheit und das Klosterleben",
  "Zweiter Abschnitt, Der Eintritt in die Welt",
  "Dritter Abschnitt, Die Abentheuer der Reise",
  "Vierter Abschnitt, Das Leben am fürstlichen Hofe",
];
const SECOND_VOLUME = [
  "Erster Abschnitt, Der Wendepunkt",
  "Zweiter Abschnitt, Die Buße",
  "Zweiter Abschnitt, Eingeschaltete Anmerkung des Herausgebers",
  "Zweiter Abschnitt, das Pergamentblatt des alten Mahlers",
  "Zweiter Abschnitt, Anmerkung des Herausgebers",
  "Dritter Abschnitt, Die Rückkehr in das Kloster",
  "Dritter Abschnitt, Nachtrag des Paters Spiridion, Bibliothekar des Capuzinerklosters zu B.",
];
/** The passages of a section, by its book and label. */
const sectionTexts = (volume: number, label: string) => book.passages.filter(([s]) => book.sections[s][0] === volume && book.sections[s][1] === label).map(([, , text]) => text);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * One volume's letters as its TEI file has them, read without the DTA helper: the body after the module's fixes (the
 * DTA's corrections it does not take), without the headings, the titles under them, the list of misprints, the running
 * heads, signatures and catchwords and the line that ends the first volume, the DTA's other corrections taken, long s
 * and the small e over a vowel as the module writes them; then the module's errata that change letters, each made
 * once. The heading of the painter's parchment, which ends the sentence before it, is text.
 */
function sourceLetters(xml: string, volume: Volume, ckAtBreaks: (xml: string) => string) {
  // A "ck" the print breaks at a line's end as "k-k" is spelt as within a line, as the module reads it.
  const fixed = ckAtBreaks(volume.fixes.reduce((out, [from, to]) => out.split(from).join(to), xml));
  const text = fixed
    // The last </body>: the letter the first volume quotes has a <body> of its own.
    .slice(fixed.indexOf("<body>"), fixed.lastIndexOf("</body>"))
    .replace(/<div type="corrigenda">[\s\S]*?<\/div>/, "")
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    // A correction that takes a word out (a doubled "ich") is an empty <corr/>.
    .replace(/<corr\/>/g, "<corr></corr>")
    .replace(/<choice><sic>[\s\S]*?<\/sic><corr>([\s\S]*?)<\/corr><\/choice>/g, "$1")
    .replace(/<head\b[^>]*>([\s\S]*?)<\/head>/g, (_, inner: string) => (/Pergamentblatt/.test(inner) ? inner : ""))
    .replace(/<argument\b[^>]*>[\s\S]*?<\/argument>/g, "")
    .replace(/<p\b[^>]*>\s*<hi rendition="#g">(?:Der Wendepunkt|Die Buße|Die Ru\u0364ckkehr in das Kloſter)\.<\/hi><\/p>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/ſ/g, "s")
    .replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"])
    .normalize("NFC")
    .replace("Ende des ersten Theils.", "");
  let out = letters(text);
  for (const [from, to] of volume.errata) {
    const [a, b] = [letters(from), letters(to)];
    if (a === b) continue;
    expect(out.split(a).length - 1, from).toBe(1);
    out = out.replace(a, b);
  }
  return out;
}

describe("Die Elixiere des Teufels (die-elixiere-des-teufels)", () => {
  it("is two books, the novel's two volumes", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Erster Band", "Zweiter Band"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    expect(volumeTexts(0).length).toBeGreaterThan(400);
    expect(volumeTexts(1).length).toBeGreaterThan(400);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Die Elixiere des Teufels",
      englishTitle: "The Devil's Elixirs",
      language: "de",
      author: "E. T. A. Hoffmann",
      category: "novels",
      yearLabel: "1815–1816",
    });
    expect(work.description).toBe(
      "Der Kapuziner Medardus trinkt vom Elixier aus dem Nachlass des heiligen Antonius, flieht aus dem Kloster in die Welt, wird zum Mörder und von seinem Doppelgänger verfolgt, bis er nach der Buße in Rom und Aureliens Tod in sein Kloster zurückkehrt.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/hoffmann_elixiere01_1815" });
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Erster Band", "Zweiter Band"]);
  });

  it("has the editor's preface and the Abschnitte, labelled with the titles under their headings, in order", () => {
    expect(book.sections).toEqual([...FIRST_VOLUME.map((label) => [0, label]), ...SECOND_VOLUME.map((label) => [1, label])]);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on the editor's preface and closes on Pater Spiridion's prayer, without the volumes' matter", () => {
    expect(texts[0].startsWith("Gern möchte ich Dich, günstiger Leser! unter jene dunkle Platanen führen,")).toBe(true);
    expect(volumeTexts(0).at(-1)!.endsWith("die Fürstin trat herein, mit ihr die Fremde. — Ich erkannte Aurelien.")).toBe(true);
    expect(volumeTexts(1)[0].startsWith("In wessen Leben ging nicht einmal das wunderbare, in tiefster Brust bewahrte, Geheimniß der Liebe auf!")).toBe(true);
    expect(texts.at(-1)!.endsWith("der Herr des Himmels lasse ihn dereinst frölich auferstehen und nehme ihn auf in den Chor heiliger Männer, da er sehr fromm gestorben.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Druckfehler", "Ende des ersten Theils", "Duncker", "Bei uns sind", "Der Wendepunkt.", "Die Jahre der Kindheit und das Klosterleben."]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("ends the editor's note with the parchment's heading, and keeps the editor's pieces", () => {
    expect(sectionTexts(1, SECOND_VOLUME[2]).at(-1)!.endsWith("Es folgt nunmehr, statt der Fortsetzung der Geschichte, das Pergamentblatt des alten Mahlers.")).toBe(true);
    expect(sectionTexts(1, SECOND_VOLUME[3])[0]).toMatch(/^— — — Und es begab sich, daß die Republik Genua/);
    expect(sectionTexts(1, SECOND_VOLUME[4]).join(" ")).toBe(
      "Hier wird, günstiger Leser! die halb erloschene Schrift des alten Malers so undeutlich, daß weiter etwas zu entziffern, ganz unmöglich ist. Wir kehren zu dem Manuskript des merkwürdigen Capuziners Medardus zurück.",
    );
    expect(passageWith("Aurelie an die Aebtißin")).toMatch(/des Frevels\.\nAurelie an die Aebtißin des Cisterzienser Nonnenklosters zu \.\.\.\.( Meine theure gute Mutter!|$)/);
  });

  it("makes the first volume's own list of misprints and the errata read on the page images", () => {
    for (const made of ["wie im Purpurschimmer des", "des geistigen Prinzips", "mein Leben feil war", "des Barons F. im Gebürge.“", "um nicht bald wieder einzuschlafen", "indem es entsetzliche heulende", "und die nun der ihr einwohnende", "Vermählungsabende", "Zunge"]) {
      expect(all, made).toContain(made);
    }
    expect(all).not.toMatch(/Purpurhimmel|des geistlichen Prinzips|Leben lieb war|Barons V\.|Vernichtungsabende|Zusge/);
    // The transcription's slips.
    for (const made of ["Sie sind frei!“ — Es schwirrte", "meinen Doppeltgänger", "Bräutigam! ... komm ... komm aufs Dach", "Schönfeld ... „Pietro Belcampo heiße ich", "Dein Appetit ...“ „Halten Sie ein"]) {
      expect(all, made).toContain(made);
    }
    expect(all).not.toMatch(/Doppellgänger|\.\.\.,/);
    // The quotation marks the print leaves out or sets upside down.
    for (const made of ["werden könnte.“ — „Es geziemt", "der heilige Antonius!“ — Als ich", "ohnmächtigen Narren.“ — „Nein", "Leibesbewegungen begleite.“ „Apage", "das ist unerhört,“ erscholl", "der ...“ „Gemach, gemach", "und nun?“ — „Halt ein", "ora pro nobis“ — Ich schaute"]) {
      expect(all, made).toContain(made);
    }
    expect(all).not.toMatch(/Narren\.„|Christus !|Dich !/);
  });

  it("keeps the print's spelling and slips, the DTA's corrections but three forms of the time, and the print's apostrophe", () => {
    for (const kept of ["seyn", "Capuziner", "Mahler", "Riterthum", "augezogen", "schaumt", "aszetischen", "Einzelnheiten", "Das Urtel"]) expect(all, kept).toContain(kept);
    for (const corrected of ["Syrakuser", "asketisch", "Einzelheiten", "Urteil", "Sprakuser"]) {
      if (["Syrakuser"].includes(corrected)) expect(all, corrected).toContain(corrected);
      else expect(all, corrected).not.toContain(corrected);
    }
    expect(all).toContain("hab’ ich geweint");
    expect(all).not.toMatch(/[ſ\u0364¬']/);
    // The "ck" the print breaks at a line's end as "k-k" is spelt as within its lines ("Entdekkung" for "Entdeckung").
    for (const kept of ["Entdeckung", "wacker", "erschrocken", "blicken"]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/Entdekkung|wakker|erschrokken|[Bb]likken/);
    // "No." before a figure ends no sentence: the room keeps its number ("im Saal No. 10. erster Stock").
    expect(all).toContain("im Saal No. 10. erster Stock");
    expect(texts.filter((text) => /^\d+\. /.test(text))).toEqual([]);
  });

  it("takes out the „ the second volume repeats at each line of a long quotation, and keeps the doubled marks of a quotation inside another", () => {
    expect(passageWith("„Haben Sie nie mit Geistlichen")).toContain("„Haben Sie nie mit Geistlichen ... mit Mönchen Umgang gepflogen?“");
    expect(all).toContain("„Es mag wohl seyn, daß man mich eines schweren Verbrechens beschuldigt, ich habe indessen hier unter den Augen des Fürsten und der ganzen Stadt gelebt,");
    expect(all).not.toMatch(/\p{L} „\p{Ll}/u);
    expect(passageWith("„„Mein Freund, ich habe Dir das Heil")).toBeTruthy();
    expect(all).toContain("aus dem Sie mich erretteten.“ “— So erzählte der Mönch");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060»«「」]|^\s|\s$|  | \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but one long period, cut at a comma, with its quotation marks paired but where Aurelie's letter ends", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length).toBeLessThanOrEqual(1);
    for (const text of cut) expect(text, text).toMatch(/aber es ist verfluchtes Diebs- und Raubgesindel,“$/);
    for (const text of texts) expect(quotesUnpaired(text, "de"), text).toBe(false);
    // The print closes Aurelie's letter, whose paragraphs it never opens with „: that mark stays unpaired.
    const unpaired = texts.filter((text) => curlyUnpaired(text, "de"));
    expect(unpaired).toHaveLength(1);
    expect(unpaired[0]).toContain("in ihres Lebens feierlicher, verhängnißvoller Stunde ꝛc.“");
  });

  it.skipIf(!existsSync(ZIP))("keeps every letter of both volumes, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { VOLUMES } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { ckAtBreaks } = await load<{ ckAtBreaks: (xml: string) => string }>("../../../scripts/works/de/_line-breaks.mjs");
    for (const [v, volume] of VOLUMES.entries()) {
      expect(letters(volumeTexts(v).join("")), volume.dirName).toBe(sourceLetters(await dtaTei("kernBelletristik", volume.dirName), volume, ckAtBreaks));
    }
  });

  it.skipIf(!existsSync(ZIP))("ends a passage at each rule between the parchment's pieces, which no review's merge crosses", async () => {
    // The module marks the passage after a rule (`breakBefore`), so that neither review joins it to the one before.
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { VOLUMES, readVolume } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    let breaks = 0;
    for (const [v, volume] of VOLUMES.entries()) {
      for (const { label, scenes } of readVolume(await dtaTei("kernBelletristik", volume.dirName), volume)) {
        const ends = new Set<number>();
        let at = 0;
        for (const text of sectionTexts(v, label)) ends.add((at += letters(text).length));
        let scene = 0;
        for (const blocks of scenes.slice(0, -1)) {
          scene += letters(blocks.map(({ text }) => text).join("")).length;
          expect(ends.has(scene), `${label}: a passage runs across a printed rule`).toBe(true);
          breaks++;
        }
      }
    }
    expect(breaks).toBe(5);
  });
});

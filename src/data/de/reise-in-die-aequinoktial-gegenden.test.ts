// Reise in die Aequinoktial-Gegenden des neuen Kontinents, Alexander von Humboldt in Hermann Hauff's German
// (scripts/works/de/reise-in-die-aequinoktial-gegenden.mjs): checks the built book file directly
// (public/books/reise-in-die-aequinoktial-gegenden.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=reise-in-die-aequinoktial-gegenden --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "reise-in-die-aequinoktial-gegenden";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const labels = book.sections.map(([, label]) => label);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Volume = { title: string; dirName: string; fixes: [string, string, number?][]; errata: [string, string, number?][] };
type Module = { default: Record<string, unknown>; VOLUMES: Volume[]; ORDINALS: string[] };

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_wissenschaft_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 10341;
/** The erratum made in a chapter's summary, which is its label and none of its text. */
const LABEL_ERRATA = ["Abreise von Cacacas"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Reise in die Aequinoktial-Gegenden des neuen Kontinents (reise-in-die-aequinoktial-gegenden)", () => {
  it("is four books, the four volumes, Humboldt's preface and the twenty-seven chapters, in order", async () => {
    const { ORDINALS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Erster Band", "Zweiter Band", "Dritter Band", "Vierter Band"]);
    expect(labels).toHaveLength(28);
    expect(labels[0]).toBe("Vorwort");
    expect(labels.slice(1).map((label) => label.split(" Kapitel, ")[0])).toEqual(ORDINALS);
    expect(labels[1]).toBe("Erstes Kapitel, Vorbereitungen. — Abreise von Spanien. — Aufenthalt auf den Kanarischen Inseln");
    expect(labels).toContain("Fünfzehntes Kapitel, Abreise von Caracas. — Gebirge von San Pedro und Los Teques. — Victoria. — Thäler von Aragua");
    expect(labels.at(-1)).toBe("Siebenundzwanzigstes Kapitel, Allgemeine Bemerkungen über das Verhältnis des neuen zum alten Kontinent. — Ueberfahrt von den Küsten von Venezuela nach der Havana");
    for (const label of labels.slice(1)) expect(label).toMatch(/^\S+ Kapitel, .+[^.]$/);
    expect(book.sections.map(([b]) => b)).toEqual([...Array(9).fill(0), ...Array(9).fill(1), ...Array(6).fill(2), ...Array(4).fill(3)]);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Reise in die Aequinoktial-Gegenden des neuen Kontinents",
      englishTitle: "Personal Narrative of Travels to the Equinoctial Regions of the New Continent",
      language: "de",
      author: "Alexander von Humboldt · deutsch von Hermann Hauff",
      category: "memoirs-letters",
      yearLabel: "1814–1825",
    });
    expect(work.description).toBe(
      "Humboldt erzählt die Reise, die er 1799 mit Bonpland antrat, von Spanien über Teneriffa nach Cumana, durch die Küstengebirge von Venezuela, die Llanos und den Orinoko bis zum Cassiquiare und zurück an die Küste, bis zur Überfahrt nach Havanna.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/humboldt_aequinoktial01_1859" });
    expect(work.caution).toBeUndefined();
  });

  it("opens on Humboldt's preface and closes in the harbour of Havana, without Hauff's preface", () => {
    expect(texts[0].startsWith("Einem wissenschaftlichen Reisenden kann es wohl nicht verargt werden, wenn er eine vollständige Uebersetzung seiner Arbeiten jeder auch noch so geschmackvollen Abkürzung derselben vorzieht.")).toBe(true);
    expect(passageWith("Alexander von Humboldt.")).toMatch(/eine Rechtfertigung gewährt hat\.\nBerlin, 26\. März 1859\.\nAlexander von Humboldt\.$|^Berlin, 26\. März 1859\.\nAlexander von Humboldt\.$/);
    expect(texts.at(-1)).toBe("Wir ankerten im Hafen der Havana am 19. Dezember nach einer 25tägigen Fahrt bei beständig schlechtem Wetter.");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Vorrede des Herausgebers", "Die in den Jahren 1799 bis 1804 in Gesellschaft von", "Inhalts-Verzeichnis", "Gebrüder Kröner"]) expect(all, left).not.toContain(left);
  });

  it("sets the rows of its tables, the items of its list and the verses it quotes on lines of their own", () => {
    expect(passageWith("Tigot")).toContain("Wir führen folgende Beispiele an:\nHimmel, guanchisch Tigo, berberisch Tigot.\nMilch, 〃 Aho, 〃 Acho.\n");
    expect(passageWith("Chaymas. Tamanacu.")).toMatch(/^Chaymas\. Tamanacu\.\nUre, ich\. Ure\.\nTuna, Wasser\. Tuna\.\n/);
    // The ditto marks the print sets as „ in the list of Europe's consumption are the ditto mark.
    expect(passageWith("Thee zu 4 Fr.")).toContain("verzehrt:\n11,5 Mill. kg Kakao zu 120 Fr. den Ztr. 27600000 Fr.\n16 Mill. kg Thee zu 4 Fr. das Pfund 128000000 〃\n70 Mill. kg Kaffee zu 114 Fr. den Ztr. 159600000 〃\n225 Mill. kg Zucker zu 54 Fr. den Ztr. 243000000 〃\n558200000 Fr\nVon diesen vier");
    expect(passageWith("Jo mi volsi")).toMatch(/beziehen:\nJo mi volsi a man destra e posi mente\nAll’ altro polo, e vidi quattro stelle,\nNon viste mai fuor ch’ alla prima gente\.\n\nGoder parea lo ciel di lor fiammelle,\n/);
    expect(passageWith("Noi sem venuti")).toMatch(/geschrieben:\nNoi sem venuti al luogo, ov’i’t’ho detto\nChe tu vedrai le genti dolorose\.$/);
  });

  it("applies the readings of the scans and keeps the printing's spelling", () => {
    for (const read of ["auffallende Aehnlichkeit", "zu den Ansichten gekommen", "aus Glimmerschiefer besteht", "den Reiz des Landes", "unser Nervensystem eben", "harte Körper durchbohrt", "kamen sofort unsere", "teils sumpfigen Landstrich", "San Fernando habe unmittelbar", "der magnetischen Kraft war", "wesentlich zusammengesetzt", "an den östlichen Abhang", "der Schanze San Carlos", "zwischen Uruana und Encaramada", "San Miguel de Iparanna", "Indianern am Marañon und", "diese Geschwindigkeit war"]) {
      expect(all, read).toContain(read);
    }
    for (const left of ["Achnlichkeit", "Anfichten", "Glimmerschieser", "Neiz", "Nervensysten", "burchbohrt", "fofort", "fumpfigen", "magnctischen", "znsammengesetzt", "öftlichen", "oftwärts", "Cartos", "Cacacas", " nnd ", "Jparanna"]) expect(all, left).not.toContain(left);
    for (const kept of ["Teil", "Tier", "Thal", "thun", "Kolonieen", "Kontinent", "Orinoko", "Pater Richler", "aufzuruhen"]) expect(all, kept).toContain(kept);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_'ſ\u0364¬\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060『』]|^\s|\s$| \n|\n |  | [,.;:!?]|\p{L} - \p{L}/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends no passage on \"heil.\" before a saint's name", () => {
    expect(texts.filter((text) => /\bheil\.$/.test(text))).toEqual([]);
    for (const read of ["Die Ehre ward dem heil. Saturnin zu teil", "die Missionäre vom Orden des heil. Franz, deren Lebenswandel"]) expect(all, read).toContain(read);
  });

  it("ends every passage on a sentence but for two periods cut at a comma, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toHaveLength(2);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the preface and the four volumes, in order", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { dtaTei } = await load<{ dtaTei: (key: string, dirName: string) => Promise<string> }>("../../../scripts/works/de/_dta.mjs");
    const { frakturI } = await load<{ frakturI: (text: string) => string }>("../../../scripts/works/de/_fraktur-i.mjs");
    // The TEI files read without the DTA helper: Humboldt's preface (up to Hauff's) and the bodies, without the
    // running heads, the notes, the misreadings the DTA corrects, the headings and the chapters' summaries (the
    // labels), ſ and the small e over a vowel as the module writes them, a J before a consonant an I.
    let expected = "";
    for (const volume of module.VOLUMES) {
      let xml = await dtaTei("kernWissenschaft", volume.dirName);
      for (const [from, to] of volume.fixes) xml = xml.replaceAll(from, to);
      const front = xml.indexOf("Vorwort");
      const preface = front > 0 && front < xml.indexOf("<body>") ? xml.slice(xml.lastIndexOf("<div", front), xml.indexOf("Vorrede des Herausgebers")) : "";
      let plain = [preface, xml.slice(xml.indexOf("<body>"), xml.indexOf("</body>"))]
        .join(" ")
        .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
        .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
        .replace(/<choice><sic>[\s\S]*?<\/sic>(?:<corr>([\s\S]*?)<\/corr>|<corr\/>)<\/choice>/g, (_, corr = "") => corr)
        .replace(/<head\b[^>]*>[\s\S]*?<\/head>|<argument\b[^>]*>[\s\S]*?<\/argument>/g, "")
        .replace(/<lb\/>|<\/?(?:p|div|l|lg|item|list|cell|row)\b[^>]*>/g, " ")
        .replace(/<[^>]+>/g, "");
      // A word broken at a line's end joined, the blanks collapsed, so that the errata are found as they are read.
      plain = frakturI(plain.replace(/ſ/g, "s").replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"]).normalize("NFC"))
        .replace(/(\p{L})[¬-]\s+(?=\p{Ll})/gu, "$1")
        .replace(/\s+/g, " ");
      for (const [from, to, times = 1] of volume.errata) {
        if (wordsOf(from) === wordsOf(to) || LABEL_ERRATA.includes(from)) continue;
        expect(plain.split(from).length - 1, from).toBe(times);
        plain = plain.replaceAll(from, to);
      }
      expected += wordsOf(plain);
    }
    expect(wordsOf(all)).toBe(expected);
  });
});

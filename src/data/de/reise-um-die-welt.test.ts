// Reise um die Welt, Georg Forster (scripts/works/de/reise-um-die-welt.mjs): checks the built book file directly
// (public/books/reise-um-die-welt.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=reise-um-die-welt --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out), never across a break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "reise-um-die-welt";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const labels = book.sections.map(([, label]) => label);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Volume = { title: string; dirName: string; fixes: [string, string, number?][]; errata: [string, string, number?][] };
type Module = { default: Record<string, unknown>; VOLUMES: Volume[]; ORDINALS: string[]; ORPHANS: string[] };

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_wissenschaft_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 8235;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Reise um die Welt (reise-um-die-welt)", () => {
  it("is two books, the two volumes, with the dedication, the preface, the introduction and the chapters, in order", async () => {
    const { ORDINALS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Erster Band", "Zweeter Band"]);
    expect(labels.slice(0, 3)).toEqual(["Widmung", "Vorrede", "Einleitung"]);
    const chapters = labels.slice(3).map((label) => label.split(" Hauptstück, ")[0]);
    expect(chapters).toEqual([...ORDINALS, ...ORDINALS.slice(0, 12)]);
    expect(labels[3]).toBe("Erstes Hauptstück, Abreise — Fahrt von Plymouth nach Madera — Beschreibung dieser Insel");
    // The first chapter of the second volume sets its summary apart, under the heading.
    expect(labels[17]).toBe("Erstes Hauptstück, Reise von Oster-Eyland nach den Marquesas. — Aufenthalt im Haven Madre de Dios auf der Insel Waitahu. — Reise von da über die flachen Inseln nach Tahiti");
    for (const label of labels.slice(3)) expect(label).toMatch(/^\S+ Hauptstück, .+[^.]$/);
    expect(book.sections.map(([b]) => b)).toEqual([...Array(17).fill(0), ...Array(12).fill(1)]);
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
      title: "Reise um die Welt",
      englishTitle: "A Voyage Round the World",
      language: "de",
      author: "Georg Forster",
      category: "memoirs-letters",
      yearLabel: "1778–1780",
    });
    expect(work.description).toBe(
      "Forster beschreibt Cooks zweite Weltumsegelung auf der Resolution, die er von 1772 bis 1775 mit seinem Vater mitmachte, vom Kap ins südliche Eismeer, nach Neuseeland, Tahiti, zur Osterinsel, zu den Neuen Hebriden und nach Neukaledonien und um Kap Hoorn zurück nach England.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/forster_reise01_1778" });
    expect(work.caution).toBeUndefined();
  });

  it("opens on the dedication to the King of Prussia and closes on Petrarch, without the volumes' matter", () => {
    expect(texts[0]).toBe(
      "An Se. Majestät den König von Preussen.\nAllergnädigster, Großmächtigster König und Herr!\nIch wagte mich nicht an den Thron des siegreichen Helden, und tiefschauenden Regenten, wenn ich nicht zugleich in Ihm den Menschenfreund und Weisen verehrte.",
    );
    expect(passageWith("allerunterthänigster")).toMatch(/(?:^|\n)Eurer Majestät\nLondon,\nden 1sten Sept\. 1777\.\nallerunterthänigster, getreuester und gehorsamster\nGeorg Forster\.$/);
    expect(passageWith("London, den 24sten März 1777.")).toMatch(/\nLondon, den 24sten März 1777\.\nGeorg Forster\.$|^London, den 24sten März 1777\.\nGeorg Forster\.$/);
    expect(texts.at(-1)!.endsWith("— Vedi insieme l’uno e l’altro polo,\nLe Stelle vaghe, e lor viaggio torto;\nE vedi, ’l veder nostro quanto è corto!\nPetrarca")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Anzeige einiger Druckfehler", "An den Buchbinder", "Inhalt des ersten Theils", "Mit allergnädigsten Freyheiten", "Haude und Spener"]) expect(all, left).not.toContain(left);
  });

  it("sets its mottoes and songs on their lines, the prose ones on one, each author's name on a line of its own", () => {
    expect(passageWith("Necquicquam Deus")).toMatch(/\nNecquicquam Deus abscidit\nPrudens Oceano dissociabili\nTerras: si tamen impiœ\nNon tangenda rates transiliunt vada\.\nHor\./);
    expect(passageWith("Ubi animus")).toBe(
      "Ubi animus ex multis miseriis atque periculis requievit, — statui res gestas — perscribere; tamen (hoc) imprimis arduum videtur, — quia plerique, quæ delicta reprehenderis, malivolentia et invidia putant, ubi de magna virtute et gloria bonorum memores, quæ sibi quisque facilia factu putat, æquo animo accipit; supra ea, veluti ficta, pro falsis ducit.\nSallust.",
    );
    expect(passageWith("increase of appetite")).toMatch(/exemplarischem Appetit:\nAs if increase of appetite had grown\nBy what it fed on —\nShakespear\.$/);
    expect(passageWith("Quo Musa tendis")).toMatch(/(?:^|\n)Quo Musa tendis\? Desine pervicax\nReferre Sermones Deorum\.$/);
    expect(passageWith("Te-Uwa no te malama")).toMatch(/\nTe-Uwa no te malama\nTe-Uwa te hinàrro\./);
    expect(passageWith("Turrigeros")).toMatch(/^Turrigeros elephantorum miramus humeros, taurorumque colla & truces .* videri supervacaneum\.\nPlin\. Hist\. Nat\. XI\. c\. 2\.$/);
  });

  it("sets the print's quotation marks as German sets them, but for the two it leaves unpaired", async () => {
    const { ORPHANS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    // The repeated marks at the lines' starts are gone, each quotation opens with „ and closes with “.
    expect(passageWith("Malz-Infusion (wort")).toContain("„Ich habe, sagt er, die Malz-Infusion (wort, Würze, Maische,) auf der ganzen Reise, in allen scorbutischen Fällen, äußerst nützlich befunden. Zwar habe ich sie nur selten");
    expect(passageWith("liegt an der südlichen Küste")).toContain("— „liegt an der südlichen Küste derselben");
    expect(passageWith("sagte O-Retti")).toMatch(/Gut, „sagte O-Retti, wenn du meinen Freund siehest, .* bin abzugehen\.“/);
    expect(passageWith("kein Coralchen")).toMatch(/„Ist denn kein Coralchen für das liebe Mütterchen da\?“ Das hieß nun/);
    expect(all).not.toMatch(/[”‟]|“\p{L}/u);
    const unpaired = texts.filter((text) => curlyUnpaired(text, "de"));
    expect(unpaired).toHaveLength(ORPHANS.length);
    ORPHANS.forEach((orphan, i) => expect(unpaired[i]).toContain(orphan));
    for (const text of texts) expect(quotesUnpaired(text, "de"), text).toBe(false);
  });

  it("applies the print's list of misprints and the readings of the scans, and keeps the print's spelling", () => {
    for (const read of ["Seegeflügel; sie ließen sich", "aus würklichem Mangel", "Hofnung sondern", "Landsleute sich bereits", "aufs Verdeck des Hintertheils", "der Wasserstaub mit prismatischen", "bezauberten Insul", "Spuhren von Eisen", "zum Beyspiel itzt schon", "die äußersten Enden", "sandig, und das sind", "Lieutenant Pickersgill", "erregte! – – – Vnde\nHæc tetigit", "den Bashee-Inseln vor Anker"]) {
      expect(all, read).toContain(read);
    }
    for (const left of ["Hofuung", "Lientenant", "Landslente", "Berdeck", "Wasserstanb", "Jusul", "Eifen", " nnd ", " zn ", "Beyspiel ißt", "äußer sten", "hät ten", "Orten Orten", " und und ", "(Inocarpus bestand"]) expect(all, left).not.toContain(left);
    // The words the print sets twice across a page turn, once; the parenthesis a note's call closes, closed.
    for (const read of ["aller Orten viel Wallfische", "mit Federn besetzt, und bey genauerer Untersuchung", "Nußbäumen (Inocarpus) bestand"]) expect(all, read).toContain(read);
    for (const kept of ["Eyland", "Capitain", "Schif ", "seyn", "zween", "folgre ich", "Corpers", "Angrifs"]) expect(all, kept).toContain(kept);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_'ſ\u0364¬\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060『』]|^\s|\s$| \n|\n |  | [,.;:!?]/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends no passage on an abbreviation, an ordinal or a name's full stop that ends no sentence", () => {
    expect(texts.filter((text) => /(?:\b(?:heil|Fig|Min|Sec|Alle)|der XII?)\.$/.test(text))).toEqual([]);
    for (const read of ["Tierra del Espiritu Santo (Land des heil. Geistes) welches", "(Alca Alle. Linn.) genannt ward", "die Fig. 4.) Capitain", "(pag. 13. Fig. 5.) befindlich ist", "auf 20 Grade 17 Min. 39 Sec. südlicher Breite", "wie die Figur 1. auf der XII. Kupfertafel, S. 332. ausweiset.", "auf der XI. Kupfertafel)"]) {
      expect(all, read).toContain(read);
    }
  });

  it("ends every passage on a sentence, but the last on its motto's author", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([texts.at(-1)]);
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the two volumes, in order", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { dtaTei } = await load<{ dtaTei: (key: string, dirName: string) => Promise<string> }>("../../../scripts/works/de/_dta.mjs");
    // The TEI files read without the DTA helper: the dedication and the preface, and the bodies, without the running
    // heads, the notes, the misreadings the DTA corrects, the headings and the summary set apart (the labels), with the
    // module's fixes, ſ and the small e over a vowel as the module writes them.
    let expected = "";
    for (const volume of module.VOLUMES) {
      let xml = await dtaTei("kernWissenschaft", volume.dirName);
      for (const [from, to] of volume.fixes) xml = xml.replaceAll(from, to);
      const dedication = xml.indexOf('<div type="dedication"');
      const front = dedication > 0 ? xml.slice(dedication, xml.indexOf("</front>")) : "";
      let plain = [front, xml.slice(xml.indexOf("<body>"), xml.indexOf("</body>"))]
        .join(" ")
        .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
        .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
        .replace(/<choice><sic>[\s\S]*?<\/sic>(?:<corr>([\s\S]*?)<\/corr>|<corr\/>)<\/choice>/g, (_, corr = "") => corr)
        .replace(/<head\b[^>]*>[\s\S]*?<\/head>|<argument\b[^>]*>[\s\S]*?<\/argument>/g, "")
        .replace(/<lb\/>|<\/?(?:p|div|l|lg|item|list|quote|bibl|cit|closer|opener)\b[^>]*>/g, " ")
        .replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&");
      // A word broken at a line's end joined, the blanks collapsed, so that the errata are found as they are read.
      plain = plain
        .replace(/ſ/g, "s")
        .replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"])
        .normalize("NFC")
        .replace(/(\p{L})[¬-]\s+(?=\p{Ll})/gu, "$1")
        .replace(/\s+/g, " ");
      for (const [from, to, times = 1] of volume.errata) {
        expect(plain.split(from).length - 1, from).toBe(times);
        plain = plain.replaceAll(from, to);
      }
      expected += wordsOf(plain);
    }
    expect(wordsOf(all)).toBe(expected);
  });
});

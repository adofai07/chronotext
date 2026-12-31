// Heidi, Johanna Spyri (scripts/works/de/heidi.mjs), in its two parts as two books: checks the built book file directly
// (public/books/heidi.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=heidi --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "heidi";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const bookOf = (section: number) => book.sections[section][0];
/** The first book's passages and the second's. */
const texts = book.passages.filter(([section]) => bookOf(section) === 0).map(([, , text]) => text);
const texts2 = book.passages.filter(([section]) => bookOf(section) === 1).map(([, , text]) => text);
const all = texts.join(" ");
const all2 = texts2.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; DTA_DIR: string };
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the check against the source is skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** The TextGrid object the second book reads, as the build caches it (the check against it is skipped without it). */
const TEI_2 = new URL("../../../.cache/textgrid/vqmz.0.xml", import.meta.url);
/** Passages as cut, before any review: the first book's and the second's. */
const AS_CUT = 1173;
const AS_CUT_2 = 878;
/** The fourteen chapters, as their headings and titles print them. */
const LABELS = [
  "Capitel I, Zum Alm-Oehi hinauf",
  "Capitel II, Beim Großvater",
  "Capitel III, Auf der Weide",
  "Capitel IV, Bei der Großmutter",
  "Capitel V, Es kommt ein Besuch und dann noch einer, der mehr Folgen hat",
  "Capitel VI, Ein neues Capitel und lauter neue Dinge",
  "Capitel VII, Fräulein Rottenmeier hat einen unruhigen Tag",
  "Capitel VIII, Im Hause Sesemann geht’s unruhig zu",
  "Capitel IX, Der Hausherr hört Allerlei in seinem Hause, das er noch nicht gehört hat",
  "Capitel X, Eine Großmama",
  "Capitel XI, Heidi nimmt auf einer Seite zu und auf der andern ab",
  "Capitel XII, Im Hause Sesemann spukt’s",
  "Capitel XIII, Am Sommerabend die Alm hinan",
  "Capitel XIV, Am Sonntag, wenn’s läutet",
];
/** The second book's nine chapters, as the print heads them. */
const LABELS_2 = [
  "Kapitel I, Reisezurüstungen",
  "Kapitel II, Ein Gast auf der Alm",
  "Kapitel III, Eine Vergeltung",
  "Kapitel IV, Der Winter im Dörfli",
  "Kapitel V, Der Winter dauert noch fort",
  "Kapitel VI, Die fernen Freunde regen sich",
  "Kapitel VII, Wie es auf der Alp weiter geht",
  "Kapitel VIII, Es geschieht, was keiner erwartet hat",
  "Kapitel IX, Es wird Abschied genommen, aber auf Wiedersehen",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = [...texts, ...texts2].filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * The chapters' letters as the TEI file has them, read without the DTA helper: the body without the chapters'
 * headings, the running heads and signatures, the DTA's corrections taken, long s as the module writes it; then the
 * errata that change letters.
 */
function sourceLetters(xml: string) {
  const body = xml.slice(xml.indexOf("<body>"), xml.indexOf("</body>"));
  const text = body
    .replace(/<head\b[\s\S]*?<\/head>/g, "")
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    .replace(/<choice><sic>[\s\S]*?<\/sic><corr>([\s\S]*?)<\/corr><\/choice>/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/ſ/g, "s")
    .normalize("NFC");
  let out = letters(text);
  for (const [from, to] of [["lächeltederJaundsiehst", "lächeltederGroßvaterJaundsiehst"], ["Beitstanz", "Veitstanz"], ["sprachlesvor", "sprachlosvor"], ["HerrCandatstand", "HerrCandidatstand"]]) {
    expect(out.split(from).length - 1, from).toBe(1);
    out = out.replace(from, to);
  }
  return out;
}

/**
 * The second book's letters as the TextGrid object has them, read without the module's reader: the body without
 * Directmedia's titles (<desc>) and the chapters' headings, its tags gone; then the errata that change letters.
 */
function sourceLetters2(xml: string) {
  const body = xml.slice(xml.indexOf("<body>"), xml.indexOf("</body>"));
  const text = body
    .replace(/<desc>[\s\S]*?<\/desc>/g, "")
    .replace(/<head\b[\s\S]*?<\/head>/g, "")
    .replace(/<[^>]+>/g, "")
    .normalize("NFC");
  let out = letters(text);
  for (const [from, to] of [["dennHeidiwußte", "denndasHeidiwußte"], ["müsseerzurück", "müsseeszurück"], ["Wennauchdasallesim", "Wennauchdaallesim"], ["wiedasalleszuging", "wiedaalleszuging"]]) {
    expect(out.split(from).length - 1, from).toBe(1);
    out = out.replace(from, to);
  }
  return out;
}

describe("Heidi (heidi)", () => {
  it("is two books, the two parts of Heidi", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Heidis Lehr- und Wanderjahre", "Heidi kann brauchen, was es gelernt hat"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(texts.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(texts.length).toBeLessThanOrEqual(AS_CUT);
    expect(texts2.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT_2 * 0.4));
    expect(texts2.length).toBeLessThanOrEqual(AS_CUT_2);
  });

  it("has German metadata, with the English title only for search, and credits both sources", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Heidi",
      englishTitle: "Heidi",
      language: "de",
      author: "Johanna Spyri",
      category: "fairy-tales-kids",
      yearLabel: "1880 / 1881",
    });
    expect(work.description).toBe(
      "Die verwaiste Heidi wächst beim grimmigen Alm-Oehi in den Bündner Bergen auf, wird als Gespielin der gelähmten Klara nach Frankfurt geholt, kehrt krank vor Heimweh auf die Alm zurück und lehrt im zweiten Teil die Freundin, die sie dort besucht, wieder gehen.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv · TextGrid Repository" });
    expect(work.caution).toBeUndefined();
  });

  it("has the fourteen chapters and then the nine in order, labelled by heading and title", () => {
    expect(book.sections).toEqual([...LABELS.map((label) => [0, label]), ...LABELS_2.map((label) => [1, label])]);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(new Set(order).size).toBe(LABELS.length + LABELS_2.length);
  });

  it("opens on the path up from Mayenfeld and closes on the Großmama's coming, without the book's matter", () => {
    expect(texts[0].startsWith("Vom freundlichen Dorfe Mayenfeld führt ein Fußweg durch grüne, baumreiche Fluren bis zum Fuße der Höhen, die von dieser Seite groß und ernst auf das Thal herniederschauen.")).toBe(true);
    expect(texts.at(-1)!.endsWith("da kommen alle Dinge bald in die erwünschte Ordnung und Richtigkeit, nach außen wie nach innen.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    // The title page, the table of contents, the series' signature line and the printer's line.
    for (const left of ["Lehr- und Wanderjahre", "Eine Geschichte für Kinder", "Inhalt.", "Capitel I.", "Kleine Geschichten", "Perthes", "Gotha"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("takes the DTA's corrections and the errata, and keeps the print's spelling", () => {
    expect(all).toContain("unter seinen buschigen Augenbraunen hervor");
    expect(all).toContain("oder Veitstanz in solchen Verhältnissen");
    expect(all).toContain("„Meinst du“, lächelte der Großvater. „Ja, und siehst du, Heidi,");
    expect(all).toContain("Fräulein Rottenmeier saß erst sprachlos vor Entsetzen");
    expect(passageWith("stand sehr verlegen am Tisch")).toContain("Der Herr Candidat stand sehr verlegen am Tisch");
    expect(all).not.toMatch(/Beitstanz|sprachles|Candat\b|Srafe|Nnn/);
    for (const kept of ["Mayenfeld", "Alm-Oehi", "Gaißenpeter", "Thür", "Brod", "„Hör auf zu hopfen", "„Nu, Sebastian", "fiel ihn um den Hals", "in’s Dörfli", "Wart’ einen Augenblick"]) {
      expect(all, kept).toContain(kept);
    }
    expect(all).not.toMatch(/[ſ¬'–]/);
    // A quotation inside another opens with ‚ and closes with ‘, never with a comma or an apostrophe.
    expect(all).toContain("hieß er eben nur noch der ‚Alm-Oehi‘.“");
    expect(all).toContain("und sagt: ‚Es ist mir zu hart‘; das habe ich selbst gesehen");
    expect(all).not.toMatch(/(?<=[\s„(]),(?=\p{L})|‚[^‘’]*’(?=[.;,]?[“\s])/u);
  });

  it("sets the hymn in the last chapter on its lines, a quotation the passages close and reopen", () => {
    expect(passageWith("Die güldne Sonne")).toMatch(/während es las:\n„Die güldne Sonne\nVoll Freud’ und Wonne\nBringt unsern Gränzen\nMit ihrem Glänzen\nEin herzerquickendes, liebliches Licht\.“$/);
    expect(all).toContain("Freude die Fülle\nUnd selige Stille\nDarf ich erwarten\nIm himmlischen Garten,\nDahin sind meine Gedanken gericht’t.“");
  });

  it("opens the second book on the doctor's walk to the Sesemanns' and closes on the grandmother's hymn", () => {
    expect(texts2[0].startsWith("Der freundliche Herr Doktor, der den Entscheid gegeben hatte, daß das Kind Heidi wieder in seine Heimat zurückgebracht werden sollte, ging eben durch die breite Straße dem Hause Sesemann zu. Es war ein sonniger Septembermorgen, so licht und lieblich, daß man hätte denken können, alle Menschen müßten sich darüber freuen.")).toBe(true);
    expect(texts2.at(-1)!.endsWith("Zuletzt aber sagte die Großmutter: „Heidi, lies mir ein Lob- und Danklied! Es ist mir, als könne ich nur noch loben und preisen und unserem Gott im Himmel Dank sagen für alles, was er an uns getan hat.“")).toBe(true);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // Directmedia's additions: the "Erstdruck" line and the printer's line, which the keyed text does not have.
    for (const left of ["Erstdruck", "Diogenes", "Perthes", "Gotha"]) expect(all2, left).not.toContain(left);
  });

  it("sets the edition's marks as the print sets them and keeps the edition's spelling", () => {
    expect(all2).not.toMatch(/[»«›‹–']/);
    expect(all2).toContain("„Alles beim alten, Sebastian?“ fragte der Herr Doktor");
    expect(all2).toContain("ruft schon unter der Tür: ‚Fort! fort! — Auf die Alp!‘");
    expect(all2).toContain("O, wie freu’ ich mich, das alles zu sehen");
    for (const kept of ["Tür", "Doktor", "Alm-Öhi", "Sizilien", "zum drittenmale"]) expect(all2, kept).toContain(kept);
  });

  it("makes the second book's errata, each read on the print of 1883", () => {
    for (const [wrong, right] of [
      ["denn Heidi wußte", "denn das Heidi wußte nun recht gut"],
      ["nun müsse er zurückkehren", "nun müsse es zurückkehren"],
      ["„Nein, nein Kind“", "„Nein, nein, Kind“, beruhigte die Alte"],
      ["welch eine Wirkung", "welch’ eine Wirkung"],
      ["„Wart, ich will", "„Wart’, ich will dir jetzt noch die anderen Sprüche lesen“"],
      ["„wart nur", "„wart’ nur, ich will ihn geschwind fragen"],
      ["„Wart!“", "„Wart’“, schrie jetzt der Peter"],
      ["heißt: Gott will’s machen.“", "heißt: ‚Gott will’s machen.‘“"],
      ["Wenn auch das alles im", "Wenn auch da alles im gewohnten Geleise"],
      ["Tag dort oben!“", "bleiben den ganzen Tag dort oben.“"],
      ["wie das alles zuging", "wie da alles zuging"],
    ]) {
      expect(all2, wrong).not.toContain(wrong);
      expect(all2, right).toContain(right);
    }
    // The print's slips the edition put right stay as it has them.
    expect(all2).toContain("und voller Freude rief es aus:");
    expect(all2).toContain("wenn man ihn herausnimmt");
  });

  it("quotes the verses Heidi reads and Klara's letter as the print does, each line on a line of its own", () => {
    expect(passageWith("Ihn, ihn laß tun und walten")).toMatch(/Jetzt begann das Heidi:\n„Ihn, ihn laß tun und walten,\nEr ist ein weiser Fürst\n/);
    expect(all2).toContain("Die du zu keinem Bösen\nBisher getragen hast.“");
    expect(passageWith("Wird mein Auge dunkler")).toContain("„Wird mein Auge dunkler, trüber,\nDann erleuchte meinen Geist,\nDaß ich fröhlich zieh’ hinüber,\nWie man nach der Heimat reist“, —\nda wiederholte sie die Großmutter");
    expect(passageWith("Geht heut’ das A B C")).toContain("„Geht heut’ das A B C noch nicht,\nKommst morgen du vors Schulgericht.“");
    expect(passageWith("D E F G muß")).toContain("„D E F G muß fließend sein,\nSonst kommt ein Unglück hintendrein.");
    expect(all2).toContain("Stehst du noch an bei R S T,\nKommt etwas nach, das tut dir weh.“");
    expect(passageWith("Wer noch das U in V")).toContain("„Wer noch das U in V verdreht,\nKommt dahin, wo er nicht gern geht“, —\nda knurrte der Peter");
    expect(passageWith("Wer zweifelnd noch")).toContain("„Wer zweifelnd noch beim Z bleibt stehn,\nMuß zu den Hottentotten gehn!“\nda höhnte der Peter");
    expect(passageWith("Gott will’s machen,\n")).toContain("„Gott will’s machen,\nDaß die Sachen\nGehen, wie es heilsam ist.\nLaß die Wellen\nImmer schwellen,\nDenk, wie du so sicher bist!“");
    expect(passageWith("Liebes Heidi!")).toMatch(/seinen Brief herunterlas:\n„Liebes Heidi!“?$/);
    expect(passageWith("Deine treue Freundin")).toBe("„Lebe wohl, liebes Heidi, die Großmama läßt Dich tausendmal grüßen.\nDeine treue Freundin\nKlara.“");
  });

  it.skipIf(!existsSync(TEI_2))("keeps every letter of the second book, in order", () => {
    expect(letters(texts2.join(""))).toBe(sourceLetters2(readFileSync(TEI_2, "utf8")));
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of [...texts, ...texts2]) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060『』‹›]|^\s|\s$|  | \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set([...texts, ...texts2]).size).toBe(texts.length + texts2.length);
  });

  it("ends every passage but one on a sentence, the second book's all, with its quotation marks paired", () => {
    // One sentence longer than a card is cut at a comma (Klara's account of the lessons, chapter VI).
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([expect.stringMatching(/ergriffen von Etwas, das wir lesen,“$/)]);
    expect(texts2.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([]);
    for (const text of [...texts, ...texts2]) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every letter of the chapters, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { DTA_DIR } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(letters(texts.join(""))).toBe(sourceLetters(await dtaTei("kernBelletristik", DTA_DIR)));
  });
});

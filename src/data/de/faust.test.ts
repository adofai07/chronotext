// Faust, Johann Wolfgang von Goethe (scripts/works/de/faust.mjs): checks the built book file directly
// (public/books/faust.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=faust --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/faust.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
/** Each part's passages, by the book of their section. */
const partTexts = (part: number) => book.passages.filter(([section]) => book.sections[section][0] === part).map(([, , text]) => text);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] } };
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIPs the module reads, as the build caches them (the coverage check is skipped without them). */
const ZIPS = ["dta_kernkorpus_belletristik_2026-02-10.zip", "dta_komplett_belletristik_2026-02-10.zip"].map((file) => new URL(`../../../.cache/dta/${file}`, import.meta.url));
/** Passages as cut, before any review. */
const AS_CUT = 1991;
const FIRST_PART = [
  "Zueignung", "Vorspiel auf dem Theater", "Prolog im Himmel", "Nacht I", "Vor dem Thor", "Studirzimmer I", "Studirzimmer II", "Auerbachs Keller in Leipzig",
  "Hexenküche", "Straße I", "Abend", "Spazirgang", "Der Nachbarinn Haus", "Straße II", "Garten", "Ein Gartenhäuschen", "Wald und Höhle", "Gretchens Stube",
  "Marthens Garten", "Am Brunnen", "Zwinger", "Nacht II", "Dom. Amt, Orgel und Gesang", "Walpurgisnacht",
  "Walpurgisnachtstraum oder Oberons und Titanias goldne Hochzeit. Intermezzo", "Trüber Tag. Feld", "Nacht, offen Feld", "Kerker",
];
const SECOND_PART = [
  "Erster Act, Anmuthige Gegend", "Erster Act, Kaiserliche Pfalz", "Erster Act, Weitläufiger Saal", "Erster Act, Lustgarten", "Erster Act, Finstere Gallerie",
  "Erster Act, Hell erleuchtete Säle", "Erster Act, Rittersaal", "Zweyter Act, Hochgewölbtes, enges, gothisches Zimmer", "Zweyter Act, Laboratorium",
  "Zweyter Act, Classische Walpurgisnacht", "Zweyter Act, Peneios", "Zweyter Act, Am obern Peneios wie zuvor", "Zweyter Act, Felsbuchten des Aegäischen Meers",
  "Dritter Act, Vor dem Palaste des Menelas zu Sparta", "Vierter Act, Hochgebirg", "Vierter Act, Auf dem Vorgebirg",
  "Vierter Act, Des Gegenkaisers Zelt, Thron, reiche Umgebung", "Fünfter Act, Offene Gegend", "Fünfter Act, Im Gärtchen", "Fünfter Act, Palast",
  "Fünfter Act, Tiefe Nacht", "Fünfter Act, Mitternacht", "Fünfter Act, Großer Vorhof des Palasts", "Fünfter Act, Grablegung",
  "Fünfter Act, Bergschluchten, Wald, Fels, Einöde",
];
/**
 * A speaker's name at a line's start, as the cards read it (SPEAKER_RE in src/components/SortableCard.tsx): capitals
 * with spaces, commas, hyphens and "und", an ordinal before them, and a direction in parentheses after them.
 */
const SPEAKER = /^((?:\d+(?:\.|er|re|e) )?\p{Lu}[\p{Lu}\p{M}ß’', -]*(?:(?: und | et )\p{Lu}[\p{Lu}\p{M}ß’', -]*)*(?:\p{Lu}|\p{M}|ß|\d\.?º))(?:\. | (?=\([^()\n]*\)\.? ))/u;
/** The penitents' references in parentheses, after their names in the passages and after their headings in the TEI. */
const REFERENCE = /\((?:St\. [^()]*|Acta Sanctorum)\)\.?/g;
/** The text without whitespace and quotation marks (a cut may close and reopen a quotation). */
const bare = (text: string) => text.replace(/[\s„“”»«]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/**
 * The words of one part as its TEI file has them, read without the DTA helper: the body's text without the stage
 * directions, speakers' headings, scene headings, cast lists, running heads and notes, the second part's "Finis." and
 * printer's line, the corrections the DTA marks taken, long s and the small e over a vowel as the module writes them,
 * the second part's dashes as the first part's, and a word broken at a line's end joined.
 */
function sourceWords(xml: string) {
  const body = xml.slice(xml.indexOf("<body>"));
  const text = body
    .replace(/<div type="imprint">[\s\S]*?<\/div>/g, "")
    .replace(/<p>Finis\.<\/p>/g, "")
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
    .replace(/<choice><sic>[\s\S]*?<\/sic><corr>([\s\S]*?)<\/corr><\/choice>/g, "$1")
    .replace(/<(stage|speaker|head|castList)\b[^>]*>[\s\S]*?<\/\1>/g, " ")
    .replace(/<(lb|pb)\b[^>]*\/>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/ſ/g, "s")
    .replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"])
    .replace(/–/g, "—")
    .normalize("NFC")
    // The stage direction the DTA keys as a line of verse.
    .replace("Er stellt das Kästchen in den Schrein und drückt das Schloß wieder zu.", "")
    .replace(/[-¬]\s*\n\s*(?=\p{Ll})/gu, "");
  return bare(text.replace(REFERENCE, ""));
}

describe("Faust (faust)", () => {
  it("is two books, the tragedy's two parts", () => {
    expect(book.id).toBe("faust");
    expect(book.books).toEqual(["Der Tragödie erster Teil", "Der Tragödie zweiter Teil"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
    expect(partTexts(0).length).toBeGreaterThan(300);
    expect(partTexts(1).length).toBeGreaterThan(300);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>("../../../scripts/works/de/faust.mjs")).default;
    expect(work).toMatchObject({
      id: "faust",
      title: "Faust",
      englishTitle: "Faust",
      language: "de",
      author: "Johann Wolfgang von Goethe",
      category: "plays-epics",
      format: "play",
      yearLabel: "1808 / 1832",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Von der Zueignung und der Wette im Himmel über Gretchen, die Walpurgisnacht, den Kaiserhof und Helena bis zum Chorus mysticus in den Bergschluchten, die Tragödie in ihren beiden Teilen.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/goethe_faust01_1808" });
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Der Tragödie erster Teil", "Der Tragödie zweiter Teil"]);
  });

  it("has the scenes in order as the prints head them, a heading set over two scenes numbered", () => {
    expect(book.sections).toEqual([...FIRST_PART.map((label) => [0, label]), ...SECOND_PART.map((label) => [1, label])]);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(FIRST_PART.length + SECOND_PART.length - 1);
  });

  it("opens on the Zueignung, turns from the dungeon to Ariel's song, and closes on the Chorus mysticus", () => {
    expect(texts[0]).toBe(
      "Ihr naht euch wieder, schwankende Gestalten!\nDie früh sich einst dem trüben Blick gezeigt.\nVersuch’ ich wohl euch diesmal fest zu halten?\nFühl’ ich mein Herz noch jenem Wahn geneigt?\nIhr drängt euch zu! nun gut, so mögt ihr walten,\nWie ihr aus Dunst und Nebel um mich steigt;\nMein Busen fühlt sich jugendlich erschüttert\nVom Zauberhauch der euren Zug umwittert.",
    );
    expect(partTexts(0).at(-1)!.endsWith("MEPHISTOPHELES. Her zu mir!\nSTIMME. Heinrich! Heinrich!")).toBe(true);
    expect(partTexts(1)[0].startsWith("ARIEL. Wenn der Blüthen Frühlings-Regen\nUeber Alle schwebend sinkt,")).toBe(true);
    expect(texts.at(-1)!.endsWith("CHORUS MYSTICUS. Alles Vergängliche\nIst nur ein Gleichniß;\nDas Unzulängliche\nHier wird’s Ereigniß;\nDas Unbeschreibliche\nHier ist es gethan;\nDas Ewig-Weibliche\nZieht uns hinan.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker as the cards read a name, at the start of a line", () => {
    // Every passage but the Zueignung's four stanzas opens with a speaker's name.
    const zueignung = book.passages.filter(([section]) => section === 0).length;
    expect(zueignung).toBe(4);
    for (const text of texts.slice(zueignung)) expect(text, text).toMatch(SPEAKER);
    for (const line of all.split("\n")) {
      // A line that opens with a word in capitals and a full stop is a speaker's name the cards set apart.
      if (/^(?:\d+\. )?\p{Lu}{2,}[\p{Lu} ,-]*\. /u.test(line)) expect(line, line).toMatch(SPEAKER);
    }
    expect(passageWith("Habe nun, ach! Philosophie,")).toMatch(/^FAUST\. Habe nun, ach! Philosophie,/m);
    expect(passageWith("In die Traum- und Zaubersphäre")).toMatch(/^FAUST, MEPHISTOPHELES, IRRLICHT\. In die Traum- und Zaubersphäre/);
    expect(passageWith("Von Vater Erebus melde")).toMatch(/(^|\n)1\. CHORETIDE\. Von Vater Erebus melde, melde von Mutter Nacht\./);
    expect(all).toMatch(/(^|\n)6\. CHORETIDE\. /);
    expect(passageWith("Laß mich im düstern Reich")).toMatch(/(^|\n)EUPHORIONS \(Stimme aus der Tiefe\)\. Laß mich im düstern Reich/);
    expect(passageWith("Mädchen als du kamst an’s Licht")).toMatch(/^MUTTER\. Mädchen als du kamst an’s Licht/);
    expect(passageWith("Eile nur den Tisch zu decken,")).toMatch(/(^|\n)PHILEMON\. Eile nur den Tisch zu decken,/);
    expect(passageWith("Bei der Liebe, die den Füßen")).toMatch(/(^|\n)MAGNA PECCATRIX \(St\. Lucae VII, 36\)\. Bei der Liebe, die den Füßen/);
    expect(all).not.toMatch(/CHORETIDE \d|MUTTER UND TOCHTER|ZU BAUCIS/);
    // Those who speak together: each name in capitals, the "und" between them in lower case.
    expect(all).toMatch(/(^|\n)HELENA und FAUST\. /);
    expect(all).toMatch(/(^|\n)HELENA, FAUST und CHOR\. /);
    expect(all).not.toMatch(/\p{Lu} UND \p{Lu}/u);
  });

  it("keeps each line of verse, a line the second part's print wraps whole again", () => {
    expect(passageWith("Tret’ ich schwankend aus der Oede")).toContain("HELENA. Tret’ ich schwankend aus der Oede die im Schwindel mich umgab,\n");
    expect(passageWith("Denn Ruf und Schicksal")).toContain("\nDenn Ruf und Schicksal bestimmten fürwahr die Unsterblichen\n");
    expect(passageWith("als des dreyköpfigen Hundes Rachen.")).toContain("\nMir ist er weit schrecklicher als des dreyköpfigen Hundes Rachen.");
    expect(passageWith("Umhang und zeltartigen Schmuck,")).toBeTruthy();
    // A line shared by two speakers stays on each speaker's own line.
    expect(passageWith("Ich weiß nicht, soll ich?")).toContain("FAUST. Ich weiß nicht, soll ich?\nMEPHISTOPHELES. Fragt ihr viel?\nMeint ihr vielleicht den Schatz zu wahren?");
    // Only lines the print opens in lower case: the Rosenknospen's speech, which opens inside the challenge before it,
    // and a short line of the Lemuren's song.
    const lower = all.split("\n").map((line) => line.replace(SPEAKER, "")).filter((line) => /^\p{Ll}/u.test(line));
    expect(lower).toEqual(["halten uns versteckt,", "widerlich Gesicht;"]);
  });

  it("gives the prose scene as prose and the Zueignung as its four stanzas", () => {
    // The speech as prose, which the reviews join where it was cut, with a space.
    expect(passageWith("Im Elend! Verzweifelnd!")).toMatch(
      /^FAUST\. Im Elend! Verzweifelnd! Erbärmlich auf der Erde lange verirrt und nun gefangen! Als Missethäterinn im Kerker zu entsetzlichen Qualen eingesperrt das holde unselige Geschöpf! Bis dahin! dahin! — Verräthrischer, nichtswürdiger Geist, und das hast du mir verheimlicht! — Steh nur, steh! [^\n]*$/,
    );
    expect(texts[3].endsWith("Was ich besitze seh’ ich wie im weiten,\nUnd was verschwand wird mir zu Wirklichkeiten.")).toBe(true);
  });

  it("leaves out the stage directions, the title pages, the table of contents and the end", () => {
    for (const left of ["Er stellt das Kästchen", "Director, Theaterdichter", "In einem hochgewölbten, engen, gothischen Zimmer", "Faust auf blumigen Rasen gebettet", "Inhalt.", "Finis.", "Gedruckt: Augsburg", "Telchinen von Rhodus", "im Wechselgesang", "Cotta"]) {
      expect(all, left).not.toContain(left);
    }
    // The only parentheses are Goethe's references: Mephistopheles' to the Bible, the penitents' after their names, and
    // the direction that makes Euphorion's name.
    const parentheses = all.match(/\([^()]*\)/g) ?? [];
    expect(parentheses).toEqual(["(Stimme aus der Tiefe)", "(Ephes. 6. 12.)", "(Matth. 4.)", "(Regum I. 21.)", "(St. Lucae VII, 36)", "(St. Joh. IV.)", "(Acta Sanctorum)"]);
  });

  it("takes the DTA's corrections, keeps the prints' spelling and sets the second part's dashes as dashes", () => {
    for (const corrected of ["Apollen hält ein froh Verweilen", "Aengstlich Flügelflatterschlagen!", "„Die Reiche der Welt und ihre Herrlichkeiten.“", "Laßt die reichen Körbe sehen"]) {
      expect(all, corrected).toContain(corrected);
    }
    for (const kept of ["Heut schau’ ich euch im Schwedenkopf.", "in’s Todtenreich gestoßen!", "Welch ein Rink von Wölkchen", "seyn", "Faß es nur gleich\nEs will sich heben,"]) expect(all, kept).toContain(kept);
    expect(passageWith("bequemen,\nDen Spaten in die Hand zu nehmen,")).toBeTruthy();
    expect(all).not.toMatch(/[–ſ\u0364¬]/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n |  /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
  });

  it("ends every passage on a sentence but two, with its quotation marks paired", () => {
    // The spirits' song in the first Studirzimmer runs on past a card and is cut where a line ends; Faust's speech in
    // the Finstere Gallerie breaks off unpunctuated, as the print has it. The reviews join both passages to the next.
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut).toEqual([]);
    expect(passageWith("Lassen die Höhen\nHinter sich liegen,")).toContain("Lassen die Höhen\nHinter sich liegen,\nBreiten zu Seen\n");
    expect(passageWith("Geschwind an’s Werk!")).toContain("Geschwind an’s Werk! ich darf mein Wort nicht brechen\nMEPHISTOPHELES. Unsinnig war’s");
    // The first part quotes in “…”, opening each line of a quotation again with “: the wise man's words Faust reads
    // out in the first Nacht run over two passages, the first leaving them open, the second carrying them on with the
    // print's own mark (a review may join the two, which then read as the print does).
    const sage = (text: string) => text.includes("“Dein Sinn ist zu, dein Herz ist todt!") || text.includes("“Auf bade, Schüler, unverdrossen,");
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      if (!sage(text)) expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
    expect(texts.filter(sage).length).toBeLessThanOrEqual(2);
    // groupPlayLines reads a German “ as closing a „, but the first part sets no „, and none is added.
    expect(passageWith("Bin ich ein Gott? Mir wird so licht!")).toMatch(/^FAUST\. Bin ich ein Gott\?/);
    expect(passageWith("Auf bade, Schüler, unverdrossen,")).toMatch(/(^FAUST\. |\n)“Auf bade, Schüler, unverdrossen,\n“Die ird’sche Brust im Morgenroth!”\n/);
    expect(passageWith("Mich drängt’s den Grundtext aufzuschlagen,")).toMatch(/^FAUST\. Mich drängt’s/);
    expect(passageWith("Sagt wie heißt der steife Mann?")).toMatch(/(?:^|\n)NEUGIERIGER REISENDER\. Sagt wie heißt/);
    expect(all).not.toContain("„„");
    expect(new Set(texts).size).toBe(texts.length);
  });

  it.skipIf(!ZIPS.every((zip) => existsSync(zip)))("keeps every word of both parts, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const parts: [string, string][] = [["kernBelletristik", "goethe_faust01_1808"], ["komplettBelletristik", "goethe_faust02_1832"]];
    for (const [part, [zip, dirName]] of parts.entries()) {
      const source = sourceWords(await dtaTei(zip, dirName));
      // Each passage names the speaker of each speech it holds, and of the speech it opens inside; Euphorion's name
      // keeps a direction the TEI sets as one.
      const words = partTexts(part)
        .join("\n")
        .split("\n")
        .map((line) => line.replace(SPEAKER, "").replace(/^\(Stimme aus der Tiefe\)\. /, ""))
        .join("\n");
      expect(bare(words.replace(REFERENCE, "")), dirName).toBe(source);
    }
  });
});

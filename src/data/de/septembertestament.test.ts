// Das Newe Testament Deutzsch (Septembertestament), Martin Luther (scripts/works/de/septembertestament.mjs): checks the
// built book file directly (public/books/septembertestament.json), so it runs before the work is in the catalog.
// Rebuild with
//   node scripts/build-books.mjs --only=septembertestament --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "septembertestament";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  BOOKS: string[];
  CHAPTERS: number[];
  PREFACED: number[];
  PREFACE: string;
  FIXES: [string, string, number?][];
  LINE_JOINS: [string, string, string, number?][];
  CUT_LIMIT: number;
  START_LIMIT: number;
  loadTei: () => Promise<string>;
};
const loadModule = () => load<Module>(`../../../scripts/works/de/${ID}.mjs`);

/** The DTA's ZIP the module reads, as the build caches it (the check against the source is skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_komplett_gebrauchsliteratur_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 3223;
/** The passages as cut that end inside a sentence: after a virgule (246), or where the print sets no stop (14). */
const CUT = 260;
/** The passages as cut that open in lower case: after a cut at a virgule (119), or on a line of Luke's genealogy (3). */
const LOWER = 122;

/** Each passage with its book and section label. */
const passages = book.passages.map(([section, , text]) => ({ book: book.books[book.sections[section][0]], label: book.sections[section][1], text }));
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = passages.filter((p) => p.text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/**
 * A text's letters and figures alone: small letters without their marks, ſ as s, i for j and u for v (the capitals
 * after an initial are set small, a J an i and a V a u, and a capital J before a consonant is an I).
 */
const wordsOf = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/ſ/g, "s")
    .replace(/j/g, "i")
    .replace(/v/g, "u")
    .replace(/[^\p{L}\p{N}]/gu, "");

describe("Das Newe Testament Deutzsch (septembertestament)", () => {
  it("is the preface and the 27 books, each titled as the print's list of them names it", async () => {
    const { BOOKS, PREFACE } = await loadModule();
    expect(book.id).toBe(ID);
    expect(BOOKS).toHaveLength(27);
    expect(book.books).toEqual([PREFACE, ...BOOKS]);
    expect(book.books.slice(0, 6)).toEqual([
      "Voꝛrhede",
      "Euangelion Sanct Matthes",
      "Euangelion Sanct Marcus",
      "Euangelion Sanct Lucas",
      "Euangelion Sanct Johannis",
      "Der Apostel geschicht beschꝛieben von Sanct Lucas",
    ]);
    expect(book.books.slice(-4)).toEqual(["Die Epistel zu den Ebꝛeern", "Die Epistel Jacobus", "Die Epistel Judas", "Die offinbarung Johannis"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await loadModule()).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Das Newe Testament Deutzsch (Septembertestament)",
      englishTitle: "Luther's September Testament",
      language: "de",
      author: "Martin Luther",
      category: "series-canons",
      yearLabel: "1522",
    });
    expect(work.description).toBe(
      "Vom Matthäusevangelium bis zur Offenbarung die 27 Bücher des Neuen Testaments in Luthers erster Übersetzung aus dem Griechischen, auf der Wartburg entstanden und im September 1522 in Wittenberg gedruckt, mit seinen Vorreden.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/luther_septembertestament_1522" });
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the preface's two parts, then each book's preface and its chapters, in order", async () => {
    const { BOOKS, CHAPTERS, PREFACED } = await loadModule();
    expect(CHAPTERS.reduce((n, c) => n + c, 0)).toBe(260);
    expect(book.sections).toHaveLength(2 + PREFACED.length + 260);
    const labels = (title: string) => book.sections.filter(([b]) => book.books[b] === title).map(([, label]) => label);
    expect(labels("Voꝛrhede")).toEqual(["Voꝛrhede", "wilchs die rechten vnd Edlisten bucher des newen testaments sind"]);
    BOOKS.forEach((title, b) => {
      const own = labels(title);
      const prefaced = PREFACED.includes(b);
      expect(own, title).toHaveLength(CHAPTERS[b] + (prefaced ? 1 : 0));
      expect(new Set(own).size, title).toBe(own.length);
      if (prefaced) expect(own[0], title).toMatch(/^Voꝛr?h?ede (?:auff|der) /);
      const chapters = own.slice(prefaced ? 1 : 0);
      if (CHAPTERS[b] === 1) expect(chapters, title).toEqual([title]);
      else for (const label of chapters) expect(label, title).toMatch(/^Das .+ Capitel$/);
    });
    expect(labels("Euangelion Sanct Matthes").slice(0, 3)).toEqual(["Das erst Capitel", "Das ander Capitel", "Das dꝛitt Capitel"]);
    expect(labels("Euangelion Sanct Matthes").at(-1)).toBe("Das acht vnd zwentzigst Capitel");
    expect(labels("Euangelion Sanct Lucas")[0]).toBe("Das erst Capitel");
    expect(labels("Epistel Sanct Paulus zu den Romern")[0]).toBe("Voꝛrhede auff die Epistel Sanct Paulus zu den Romern");
    expect(labels("Die erste Epistel Sanct Johannis")[0]).toBe("Voꝛrede auff die dꝛey Episteln sanct Johannis");
    expect(labels("Die Epistel Jacobus")[0]).toBe("Voꝛrhede auff die Episteln Sanct Jacobi vnnd Judas");
    expect(labels("Die offinbarung Johannis").at(-1)).toBe("Das zwey vnd zwentzigst Capitel");
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(book.sections.length - 1);
  });

  it("opens on Luther's preface and closes on the last words of the Revelation", () => {
    expect(texts[0]).toMatch(/^Es were wol recht vnd billich\/ das dis buch on alle voꝛrhede vnnd frembden namen auszgieng\//);
    expect(texts.at(-1)).toMatch(/Es spꝛicht der solchs zeuget\/ ia\/ ich kome bald\/ Amen\/ ia\/ kom herr Ihesu\/ Die gnad vnsers herrn Ihesu Chꝛist sey mit euch allen\/ Amen\.$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(passageWith("eyn rechte stroern Epistel").label).toBe("wilchs die rechten vnd Edlisten bucher des newen testaments sind");
    expect(passageWith("Dis ist das buch von der gepurt Ihesu Chꝛisti")).toMatchObject({ book: "Euangelion Sanct Matthes", label: "Das erst Capitel" });
    expect(passageWith("Im anfang war dz woꝛt.")).toMatchObject({ book: "Euangelion Sanct Johannis", label: "Das erst Capitel" });
  });

  it("keeps the print's spelling, abbreviations and marks, with the I the DTA keys as J", () => {
    expect(passageWith("Vnser vater yñ dem hymel.").text).toContain("Vnser vater yñ dem hymel. Deyn name sey heylig. Deyn reych kome.");
    for (const kept of ["Chꝛistus", "pꝛopheten", "vñ", "dẽ", "Euãgelion", "dz", "d\u0315", "Ihesꝰ", "¶ Sunde heyst", "Item", "Israel", "zihist", "mitternaht", "redliher"]) expect(all, kept).toContain(kept);
    for (const left of ["ſ", "ď", "Jch ", "Jtem", "Jheſus", "Jhesus", "UNnd", "DJs", "ZV der", "A M E N", "\u0303\u0303"]) expect(all, left).not.toContain(left);
    // The capitals after a decorated initial set small, and the initial as the text's type spells its letter at a
    // word's start: the woodcuts' U (as the DTA keys it) a V, an I before a vowel a J.
    for (const opening of ["Vnnd er rieff seyne tzwelff iungere", "Zu der zeyt kam Johannes der teuffer", "Syntemal sichs viel vnterwunden haben", "Aus disem allen kanstu nu recht", "Von den geystlichen gaben aber/", "Jacobus eyn knecht", "Judas eyn knecht Ihesu Chꝛisti", "Im anfang war dz woꝛt."]) expect(all, opening).toContain(opening);
    for (const left of ["Unnd ", "Und ", "Uon ", "Uber ", "Iacobus", "Iudas"]) expect(all, left).not.toContain(left);
    expect(all).not.toMatch(/(?<![\p{L}\p{M}])(?:U|I[aeiou])/u);
  });

  it("joins the words the print breaks at a line's end without a hyphen", async () => {
    const { LINE_JOINS } = await loadModule();
    expect(LINE_JOINS).toHaveLength(61);
    for (const joined of ["eyn buch des newen testaments/", "heymlich tzuuerlassen", "den hauszvatter Beelzebub", "Darumb", "glewbtten", "Gottis", "rechtschaffne", "Elffenbeyn", "selbigen stunde"]) expect(all, joined).toContain(joined);
    for (const parted of ["testa ments", "heym lich", "Got tis", "wur de ", "zey chen", "Gallile er"]) expect(all, parted).not.toContain(parted);
  });

  it("puts right the DTA's garbled and lost lines, its slips, and the print's own erratum", () => {
    expect(passageWith("erhuben yhꝛe stymm/ vnnd spꝛachen/ Ihesu lieber meyster/ erbarm dich vnser.").label).toBe("Das Siebentzehend Capitel");
    expect(all).toContain("als er vns die schꝛifft offnet? vnd sie stunden zu der selbigen stunde auff/ kereten widder gen Jerusalem/ vnnd funden die eylffe versamlet/ vnnd die bey yhn waren/ wilche spꝛachen/");
    expect(all).toContain("da er das bꝛod bꝛach.");
    expect(all).toContain("die von anfang selbsichtige vnd diener des woꝛtts gewesen sind/ hab ichs auch fur gutt angesehen");
    expect(all).toContain("vnnd sie vermochten nit widdertzustehen der weyszheyt vnd geyst/ aus wilchem er redet");
    for (const read of ["Meyn haus ist eyn bett haus", "diser welt freyen", "der grossist vnter euch", "o yhꝛ thoꝛen", "vnd er spꝛang auff", "wie grosse zeychen", "lieben bꝛuder/ ich byn", "von Chꝛisto nicht/ denn", "vmb sonst geglewbet", "das bild des hymelischen", "auszwendig streyt", "sondern auch das wollen", "Ihesu Chꝛisti seyn/ auffertzogen", "mit solchem ernst", "fride von got vnserem vater", "dꝛynnẽ offinbart", "der barmhertzigkeyt"]) expect(all, read).toContain(read);
    for (const left of ["dievnd", "ſt dich vnſer", "st dich vnser", "bꝛach.das", "Johannnes", "spꝛrach", "haus it ", "grofsist", "thoꝛem", "sprꝛang", "grossse", "bsuder", "eebꝛrechen", "sosnt", "sreyt", "fondern", "Cꝛristi", "ernt angenomen", "weyszheyden", "dꝛynnen offinbart"]) expect(all, left).not.toContain(left);
  });

  it("leaves out Luther's glosses, the references in the margins, the lines that end a book and the list of errata", () => {
    for (const left of ["werdenn furnemlich antzogen", "Luce. 3.", "Matthäus 1,1", "Das ist das ende des Euangeli", "Das ende des Euangeli", "End des Euangelion", "Finis", "Correctur", "lies/ drey hundert", "Die Bucher des newen testaments", "Vuittemberg"]) expect(all, left).not.toContain(left);
  });

  it("keeps the subscriptions after the epistles, each sentence a line, with the epistle's last words", () => {
    expect(all).toContain("sey pꝛeysz durch Ihesu Chꝛist ynn ewickeyt Amen.\nZu den Romern.\nGesand von Coꝛintho durch Pheben/ die am dienst war der gemeyne zu Kenchꝛea.");
    expect(all).toContain("Lieben bꝛuder AMEN.\nZu den Galatern.\nGesand von Rom.");
    expect(all).toContain("Die gnade sey mit euch allen/ Amen.\nGeschꝛieben aus welschland durch Timotheon.");
    expect(texts.filter((text) => /\n(?:Zu den|Gesand|Geschꝛieben|Die (?:Erste|Ander) zu den)/.test(text))).toHaveLength(12);
  });

  it("sets Luke's genealogy in the print's lines", () => {
    const genealogy = passages.filter((p) => p.book === "Euangelion Sanct Lucas" && p.label === "Das dꝛitte Capitel" && p.text.includes("der war eyn son"));
    const lines = genealogy.flatMap((p) => p.text.split("\n")).filter((line) => /^der w[ae]r /.test(line) || line.startsWith("Vnd Ihesus war/"));
    expect(lines[0]).toBe("Vnd Ihesus war/ bey dꝛeyssig iaren/ do er anfieng/ vnnd er wartt gehalten fur eyn son Joseph/ wilcher war eyn son Eli.");
    expect(lines).toHaveLength(75);
    expect(lines.at(-1)).toBe("der war Gottis.");
  });

  it("keeps the text clean: no markup, NFC, a card's length, every passage once", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_'"ſ\u0364¬\u2015\u2063\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060<>]|^\s|\s$| \n|\n |  |\S-\s/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
    const lengths = texts.map((text) => text.length).sort((a, b) => a - b);
    expect(lengths[Math.floor(lengths.length / 2)]).toBeLessThanOrEqual(378);
  });

  it("ends every passage on a sentence but where a period runs longer than a card or the print sets no stop", async () => {
    const { CUT_LIMIT, START_LIMIT } = await loadModule();
    const lower = texts.filter((text) => /^\p{Ll}/u.test(text));
    expect(lower.length).toBeLessThanOrEqual(LOWER);
    expect(lower.length / AS_CUT).toBeLessThanOrEqual(START_LIMIT);
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    expect(cut.filter((text) => !text.endsWith("/")).length).toBeLessThanOrEqual(14);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the TEI file's text, in order", async () => {
    const module = await loadModule();
    let xml = await module.loadTei();
    for (const [from, to, times = 1] of module.FIXES) {
      expect(xml.split(from).length - 1, from).toBe(times);
      xml = xml.replaceAll(from, to);
    }
    // The text read without the module: without the title page, the list of the books, the running heads,
    // signatures and catchwords, the notes (Luther's glosses, the references in the margins, the DTA's verse marks),
    // the headings (titles and labels) and the lines that end a book; a choice read as the print has it (the
    // correction of a misprint, the abbreviation, the reading with its ꝛv a w, but for the s set at both sides of a
    // break), innermost first.
    let source = xml
      .slice(xml.indexOf("<text>"), xml.lastIndexOf("</text>"))
      .replace(/<titlePage\b[\s\S]*?<\/titlePage>/g, "")
      .replace(/<div type="contents"[^>]*>[\s\S]*?<\/div>/g, "")
      .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
      .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
      .replace(/<head\b[^>]*>[\s\S]*?<\/head>/g, "");
    const ends = source.match(/<closer\b[^>]*>(?:Das iſt das ende|Ende des|End des|Das ende des|Finis\.|Ende\.)[\s\S]*?<\/closer>/g) ?? [];
    expect(ends).toHaveLength(6);
    for (const end of ends) source = source.replace(end, "");
    const pick = (inner: string, name: string) => new RegExp(`<${name}>([\\s\\S]*?)</${name}>|<${name}/>`).exec(inner);
    while (source.includes("<choice>")) {
      source = source.replace(/<choice>((?:(?!<choice>)[\s\S])*?)<\/choice>/g, (_, inner: string) => {
        const corr = pick(inner, "corr");
        if (corr) return corr[1] ?? "";
        const abbr = pick(inner, "abbr");
        if (abbr) return abbr[1] ?? "";
        const orig = pick(inner, "orig")?.[1] ?? "";
        if (orig === "Chꝛiſ" && pick(inner, "reg")?.[1] === "Chꝛi-") return "Chꝛi";
        return orig.replaceAll("ꝛv", "w");
      });
    }
    source = source.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&");
    expect(wordsOf(all)).toBe(wordsOf(source));
  });
});

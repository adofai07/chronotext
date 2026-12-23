// Tests for the USFM reader, scripts/works/es/_usfm.mjs, on small books written as eBible.org writes
// the Reina-Valera 1909 (every word in \w … |strong="…"\w*, supplied words in \add … \add*), with the
// notes and headings other USFM Bibles carry.

import { describe, expect, it } from "vitest";
import { BIBLE_CANON } from "../../lib/canon.mjs";
import { textSha256 } from "./_pin.mjs";
import { USFM_CODES, loadUsfmZip, usfmBible, usfmBook } from "./_usfm.mjs";

const GENESIS = [
  "\\id GEN  Genesis ",
  "\\h Génesis",
  "\\toc1 Génesis ",
  "\\mt1 Génesis  ",
  "\\c 1",
  "\\p  ",
  '\\v 1  \\w EN el principio|strong="H7225"\\w* \\w crió|strong="H1254"\\w* \\w Dios|strong="H0430"\\w* \\w los cielos|strong="H8064"\\w* \\w y la tierra|strong="H0776"\\w*. ',
  '\\v 2  \\w Y dijo|strong="H0559"\\w* \\w Dios|strong="H0430"\\w*: \\w Sea|strong="H1961"\\w* \\w la luz|strong="H0216"\\w* que \\add están\\add* \\w debajo|strong="H8478"\\w*. ',
  "\\c 2",
  "\\p",
  '\\v 1 \\w Estas|strong="H0428"\\w* \\add \\+w son las medidas|strong="H4055"\\+w* \\+w de que|strong="H0834"\\+w*\\add* \\w Salomón|strong="H8010"\\w*.',
].join("\r\n");

describe("usfmBook", () => {
  it("reads the book's code, its printed name and each verse's words", () => {
    expect(usfmBook(`\uFEFF${GENESIS}`)).toEqual({
      code: "GEN",
      name: "Génesis",
      chapters: [
        [
          { verse: 1, text: "EN el principio crió Dios los cielos y la tierra." },
          { verse: 2, text: "Y dijo Dios: Sea la luz que están debajo." },
        ],
        [{ verse: 1, text: "Estas son las medidas de que Salomón." }],
      ],
      empty: [],
    });
  });

  it("takes the one space after an opening character marker for the marker's, so a word split over two runs prints whole", () => {
    // As the RV1909 file sets Josué 13:17, Deuteronomio 3:14 and Génesis 25:33, and the ¿, ¡ and ( before a word.
    const joshua = [
      "\\id JOS",
      "\\h Josué",
      "\\c 1",
      "\\p",
      '\\v 1 \\w y Beth-baal|strong="H1120"\\w*-\\w meón|strong="H1010"\\w*; \\w de Gessur|strong="H1651"\\w*\\w i y Machâti|strong="H4602"\\w*. \\w Júrame|strong="H7650"\\w*\\add lo\\add*.',
      '\\v 2 ¿\\w Dónde|strong="H0335"\\w* \\w estás|strong="H0859"\\w*? ¡\\add Cuán\\add* \\w terrible|strong="H3372"\\w*! (\\+w Selah|strong="H5542"\\+w*.)',
      // The space after a closing marker is the text's, and so is a second one after an opening marker.
      '\\v 3 \\w X|strong="H1"\\w*-\\w y|strong="H2"\\w* \\w z|strong="H3"\\w*. \\w X|strong="H1"\\w*-\\w  y|strong="H2"\\w*.',
    ].join("\n");
    expect(usfmBook(joshua).chapters).toEqual([
      [
        { verse: 1, text: "y Beth-baal-meón; de Gessuri y Machâti. Júramelo." },
        { verse: 2, text: "¿Dónde estás? ¡Cuán terrible! (Selah.)" },
        { verse: 3, text: "X-y z. X- y." },
      ],
    ]);
  });

  it("drops a verse with no text and lists its reference, the verses after it keeping their numbers", () => {
    // A bare \v line, as eBible pads a chapter out to the KJV's count (Jonah 1:17), and a verse that holds only a note.
    const jonah = ["\\id JON", "\\h Jonás", "\\c 1", "\\p", "\\v 1 Y fué palabra.", "\\v 2 \\f + \\ft Una nota.\\f*", "\\v 3 Y Jonás se levantó.", "\\v 4  ", "\\c 2", "\\v 1 Y oró Jonás."].join("\n");
    expect(usfmBook(jonah)).toMatchObject({
      chapters: [
        [
          { verse: 1, text: "Y fué palabra." },
          { verse: 3, text: "Y Jonás se levantó." },
        ],
        [{ verse: 1, text: "Y oró Jonás." }],
      ],
      empty: ["JON 1:2", "JON 1:4"],
    });
  });

  it("drops notes and headings, and lets paragraph and poetry markers run on inside a verse", () => {
    const psalm = [
      "\\id PSA",
      "\\h Salmos",
      "\\c 1",
      "\\ms LIBRO PRIMERO",
      "\\s1 El justo y el impío",
      "\\q1",
      "\\v 1 Bienaventurado el varón\\f + \\fr 1.1 \\ft Una nota.\\f*",
      "\\q2 que no anduvo en consejo de malos,\\x - \\xo 1.1 \\xt Jer 17.8\\x*",
      "\\s2 Un encabezado a mitad de verso",
      "\\q1 ni estuvo en camino de pecadores.",
      "\\b",
      "\\v 2 Antes en la ley de \\nd Jehová\\nd* \\wj es su voluntad\\wj*.",
    ].join("\n");
    expect(usfmBook(psalm).chapters).toEqual([
      [
        { verse: 1, text: "Bienaventurado el varón que no anduvo en consejo de malos, ni estuvo en camino de pecadores." },
        { verse: 2, text: "Antes en la ley de Jehová es su voluntad." },
      ],
    ]);
  });

  it("falls back to \\toc1 for the name and keeps a header line's words out of the verses", () => {
    expect(usfmBook("\\id RUT  Ruth\n\\toc1 Rut \n\\toc2 Rut\n\\c 1\n\\v 1 Y aconteció.").name).toBe("Rut");
    expect(() => usfmBook("\\h Rut\n\\c 1\n\\v 1 Y aconteció.")).toThrow(/no \\id line/);
  });

  it("throws on text outside a verse, an unknown marker and an open note", () => {
    expect(() => usfmBook("\\id RUT\n\\c 1\n\\p Y aconteció.")).toThrow(/text outside a verse/);
    expect(() => usfmBook("\\id PSA\n\\c 1\n\\d Salmo de David.\n\\v 1 Oh Jehová.")).toThrow(/unknown marker \\d/);
    expect(() => usfmBook("\\id RUT\n\\c 1\n\\v 1 Y aconteció\\f + \\ft nota")).toThrow(/\\f is never closed/);
    expect(() => usfmBook("\\id RUT\n\\c 1\n\\v 1 Y aconteció\\f*")).toThrow(/\\f\* closes no note/);
  });

  it("throws unless chapters and verses run 1, 2, 3 …", () => {
    expect(() => usfmBook("\\id RUT\n\\c 2\n\\v 1 a")).toThrow(/chapter 2 after chapter 0/);
    expect(() => usfmBook("\\id RUT\n\\c 1\n\\v 1 a\n\\v 3 b")).toThrow(/^USFM RUT: 1:3 after verse 1$/);
    expect(() => usfmBook("\\id RUT\n\\c 1\n\\v 1-2 a")).toThrow(/whose number is not a whole number/);
    expect(() => usfmBook("\\id RUT\n\\v 1 a")).toThrow(/verse 1 before any chapter/);
  });
});

/** A minimal file for book b of the canon: its chapters, one verse each. */
const book = (b, chapters = BIBLE_CANON[b].chapters) =>
  [`\\id ${USFM_CODES[b]}`, `\\h Libro ${b + 1}`, ...Array.from({ length: chapters }, (_, c) => `\\c ${c + 1}\n\\p\n\\v 1 Verso ${c + 1}.`)].join("\n");
const bible = () => new Map(USFM_CODES.map((code, b) => [`${String(b + 2).padStart(2, "0")}-${code}spaRV1909.usfm`, Buffer.from(book(b))]));

describe("usfmBible", () => {
  it("gives the 66 books in canon order, numbered, whatever order the files come in", () => {
    const files = new Map([...bible()].reverse());
    files.set("copr.htm", Buffer.from("<html></html>"));
    const books = usfmBible(files);
    expect(books).toHaveLength(66);
    expect(books.map((b) => b.code)).toEqual(USFM_CODES);
    expect(books[0]).toMatchObject({ code: "GEN", name: "Libro 1", number: 1 });
    expect(books[65].chapters).toHaveLength(22);
    expect(books[18].chapters[149]).toEqual([{ verse: 1, text: "Verso 150." }]);
    expect(books.every((b) => b.empty.length === 0)).toBe(true);
  });

  it("drops the empty verses the module names, lists them by book, and throws on any it does not name", () => {
    const files = bible();
    files.set("33-JONspaRV1909.usfm", Buffer.from(book(31).replace("\\v 1 Verso 1.", "\\v 1 Verso 1.\n\\v 2")));
    files.set("05-NUMspaRV1909.usfm", Buffer.from(book(3).replace("\\v 1 Verso 12.", "\\v 1 Verso 12.\n\\v 2 \\v 3")));
    expect(() => usfmBible(files)).toThrow(/^USFM: verses with no text that the module does not name: NUM 12:2, NUM 12:3, JON 1:2$/);
    expect(() => usfmBible(files, { empty: ["NUM 12:2", "JON 1:2"] })).toThrow(/does not name: NUM 12:3$/);
    const books = usfmBible(files, { empty: ["JON 1:2", "NUM 12:2", "NUM 12:3"] });
    expect(books[3].empty).toEqual(["NUM 12:2", "NUM 12:3"]);
    expect(books[3].chapters[11]).toEqual([{ verse: 1, text: "Verso 12." }]);
    expect(books[31].empty).toEqual(["JON 1:2"]);
    expect(books[0].empty).toEqual([]);
  });

  it("throws on a verse named as empty that has text or does not exist", () => {
    expect(() => usfmBible(bible(), { empty: ["GEN 1:1", "GEN 1:2"] })).toThrow(/^USFM: named as empty but not dropped: GEN 1:1, GEN 1:2$/);
  });

  it("throws on a missing or doubled book, a wrong chapter count, an unknown book and bad UTF-8", () => {
    const missing = bible();
    missing.delete("67-REVspaRV1909.usfm");
    expect(() => usfmBible(missing)).toThrow(/no REV \(Revelation\)/);
    const doubled = bible();
    doubled.set("extra.usfm", Buffer.from(book(0)));
    expect(() => usfmBible(doubled)).toThrow(/GEN twice/);
    const short = bible();
    short.set("67-REVspaRV1909.usfm", Buffer.from(book(65, 21)));
    expect(() => usfmBible(short)).toThrow(/REV has 21 chapters, expected 22/);
    const apocrypha = bible();
    apocrypha.set("41-TOBspaRV1909.usfm", Buffer.from("\\id TOB\n\\c 1\n\\v 1 Tobías."));
    expect(() => usfmBible(apocrypha)).toThrow(/is TOB, not one of the 66 books/);
    const latin1 = bible();
    latin1.set("02-GENspaRV1909.usfm", Buffer.from([0x5c, 0x69, 0x64, 0x20, 0x47, 0x45, 0x4e, 0x0a, 0xe9]));
    expect(() => usfmBible(latin1)).toThrow();
  });
});

describe("loadUsfmZip", () => {
  it("returns the bytes fetchBytes gives when they have the pinned SHA-256, and throws otherwise", async () => {
    const bytes = Buffer.from("PK\u0003\u0004 a zip");
    const asked = [];
    const helpers = { fetchBytes: async (url, name) => (asked.push([url, name]), bytes) };
    const url = "https://ebible.org/Scriptures/spaRV1909_usfm.zip";
    expect(await loadUsfmZip(helpers, url, textSha256(bytes), "es/ebible/spaRV1909_usfm.zip")).toBe(bytes);
    expect(asked).toEqual([[url, "es/ebible/spaRV1909_usfm.zip"]]);
    await expect(loadUsfmZip(helpers, url, "0".repeat(64), "es/ebible/spaRV1909_usfm.zip")).rejects.toThrow(/sha256 [0-9a-f]{64}, expected 0{64}/);
  });
});

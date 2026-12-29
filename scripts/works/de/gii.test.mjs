// Tests for the gesetze-im-internet.de reader, scripts/works/de/_gii.mjs.
//
// Nothing here touches the network: the XML is a small law shaped as GII's files are (gii-norm 1.01: the law's
// header with its Stand lines and a <noindex> note, the Inhaltsübersicht, headings of two levels, the Eingangsformel,
// units with Absätze, lists inside lists, a table, a footnote, repealed units and parts, an Anhang EV note), and the
// ZIP is built here and served by a fake fetch into a temporary folder.

import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { splitSentences } from "../../lib/chunker.mjs";
import { groupStatute } from "../ko/_lawgo.mjs";
import { FIRST_ITEM, ITEM, REPEALED_LINE, builddateOf, giiBlocks, giiZip, lawUnits, parseGii, unitLabel } from "./_gii.mjs";

const tmp = mkdtempSync(join(tmpdir(), "de-gii-"));
const textSha256 = (text) => createHash("sha256").update(text).digest("hex");
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const norm = (doknr, meta, text = "<Content><P/></Content>") =>
  `<norm builddate="20261222215511" doknr="${doknr}"><metadaten><jurabk>PrG</jurabk>${meta}</metadaten><textdaten><text format="XML">${text}</text><fussnoten/></textdaten></norm>`;

const XML = `<?xml version="1.0" encoding="UTF-8" ?><!DOCTYPE dokumente SYSTEM "http://www.gesetze-im-internet.de/dtd/1.01/gii-norm.dtd">
<dokumente builddate="20261222215511" doknr="BJNR000000001">${[
  `<norm builddate="20261222215511" doknr="BJNR000000001"><metadaten><jurabk>PrG</jurabk><langue>Probegesetz</langue><standangabe checked="ja"><standtyp>Stand</standtyp><standkommentar>zuletzt geändert durch Art. 1 G v. 1.12.2026 I Nr. 1</standkommentar></standangabe></metadaten><textdaten><text format="XML"><Content><P><noindex>Dieses Gesetz dient der Umsetzung folgender Richtlinien: <DL Type="arabic"><DT>1.</DT><DD><LA>Richtlinie 1/2000</LA></DD></DL></noindex></P></Content></text><fussnoten><Content><P>(+++ Textnachweis +++)</P></Content></fussnoten></textdaten></norm>`,
  norm("BJNR000000001BJNE000000001", "<enbez>Inhaltsübersicht</enbez>", "<TOC><Ident>Buch 1</Ident><Title>Allgemeines</Title></TOC>"),
  norm("BJNR000000001BJNE000000002", "<enbez>Eingangsformel</enbez>", "<Content><P>Der Bundestag hat das folgende Gesetz beschlossen:<BR/>Es tritt heute in Kraft.</P></Content>"),
  norm("BJNR000000001BJNG000100000", "<gliederungseinheit><gliederungskennzahl>010</gliederungskennzahl><gliederungsbez>Buch 1</gliederungsbez><gliederungstitel>Allgemeines <FnR ID=\"f1\"/></gliederungstitel></gliederungseinheit>", "<Content/><Footnotes><Footnote ID=\"f1\">Amtlicher Hinweis: dient der Umsetzung.</Footnote></Footnotes>"),
  norm("BJNR000000001BJNG000200000", "<gliederungseinheit><gliederungskennzahl>010010</gliederungskennzahl><gliederungsbez>Abschnitt 1</gliederungsbez><gliederungstitel>Personen</gliederungstitel></gliederungseinheit>"),
  norm(
    "BJNR000000001BJNE000100000",
    '<enbez>§ 1</enbez><titel format="parat">Begriffe</titel>',
    '<Content><P>(1) Im Sinne dieses Gesetzes sind <SP>Personen</SP>: <DL Type="arabic"><DT>1.</DT><DD Font="normal"><LA Size="normal">natürliche Personen,</LA></DD><DT>1a.</DT><DD><LA>(weggefallen)</LA></DD><DT>2.</DT><DD><LA>juristische Personen, und zwar <DL Type="alpha"><DT>a)</DT><DD><LA>Vereine,</LA></DD><DT>b)</DT><DD><LA>Stiftungen.</LA></DD></DL></LA></DD></DL>Satz 1 gilt entsprechend.</P><P>(2) (weggefallen)</P><P>(3) Die Tabelle:<table><tgroup><tbody><row><entry>Spalte A</entry><entry>Spalte B</entry></row></tbody></tgroup></table></P></Content>',
  ),
  norm("BJNR000000001BJNE000200000", "<enbez>§ 2</enbez>", "<Content><P>-</P></Content>"),
  norm("BJNR000000001BJNE000300000", "<enbez>(XXXX) §§ 3 bis 5</enbez>"),
  norm("BJNR000000001BJNE000600000", "<enbez>§ 6</enbez>", "<Content><P>(weggefallen)</P></Content>"),
  norm("BJNR000000001BJNE000700000", '<enbez>Anhang EV</enbez><titel format="parat">Auszug aus EinigVtr</titel>', "<Content><P>Anlage I Kapitel III …</P></Content>"),
].join("\n")}
</dokumente>`;

describe("parseGii", () => {
  const law = parseGii(XML);

  it("reads the law's abbreviation, title, build and Stand lines", () => {
    expect(law).toMatchObject({ jurabk: "PrG", title: "Probegesetz", builddate: "20261222215511", doknr: "BJNR000000001" });
    expect(law.stand).toEqual([{ typ: "Stand", text: "zuletzt geändert durch Art. 1 G v. 1.12.2026 I Nr. 1" }]);
    expect(law.units.map((u) => u.kind)).toEqual(["header", "toc", "norm", "heading", "heading", "norm", "norm", "norm", "norm", "annex"]);
    expect(builddateOf(XML)).toBe("20261222215511");
  });

  it("gives headings their level and text, without footnote calls", () => {
    expect(law.units.filter((u) => u.kind === "heading").map(({ level, bez, titel }) => [level, bez, titel])).toEqual([
      [1, "Buch 1", "Allgemeines"],
      [2, "Abschnitt 1", "Personen"],
    ]);
  });

  it("gives a unit's Absätze, the items of its lists a level deeper each, its table rows and a <BR>'s new line", () => {
    const [eingang, section1] = law.units.filter((u) => u.kind === "norm");
    expect(eingang.lines).toEqual([
      { text: "Der Bundestag hat das folgende Gesetz beschlossen:", depth: 0 },
      { text: "Es tritt heute in Kraft.", depth: 0 },
    ]);
    expect(section1).toMatchObject({ enbez: "§ 1", titel: "Begriffe", repealed: false });
    expect(section1.lines).toEqual([
      { text: "(1) Im Sinne dieses Gesetzes sind Personen:", depth: 0 },
      { text: "1. natürliche Personen,", depth: 1 },
      { text: "1a. (weggefallen)", depth: 1 },
      { text: "2. juristische Personen, und zwar", depth: 1 },
      { text: "a) Vereine,", depth: 2 },
      { text: "b) Stiftungen.", depth: 2 },
      { text: "Satz 1 gilt entsprechend.", depth: 0 },
      { text: "(2) (weggefallen)", depth: 0 },
      { text: "(3) Die Tabelle:", depth: 0 },
      { text: "Spalte A Spalte B", depth: 0 },
    ]);
  });

  it("marks units that read only (weggefallen) or -, and juris's ranges of repealed units, as repealed", () => {
    expect(law.units.filter((u) => u.kind === "norm").map((u) => [u.enbez, u.repealed])).toEqual([
      ["Eingangsformel", false],
      ["§ 1", false],
      ["§ 2", true],
      ["(XXXX) §§ 3 bis 5", true],
      ["§ 6", true],
    ]);
  });

  it("refuses a file that is not a GII document", () => {
    expect(() => parseGii("<foo/>")).toThrow(/not <dokumente>/);
    expect(() => parseGii('<dokumente builddate="1"></dokumente>')).toThrow(/no <norm>/);
  });
});

describe("lawUnits", () => {
  it("keeps the headings and the units in force, without the header, the contents, the Anhang EV and repealed parts", () => {
    const units = lawUnits(parseGii(XML));
    expect(units.map((u) => (u.kind === "heading" ? u.bez : u.enbez))).toEqual(["Eingangsformel", "Buch 1", "Abschnitt 1", "§ 1"]);
    expect(units[3].lines.map((l) => l.text)).not.toContain("1a. (weggefallen)");
    expect(units[3].lines.map((l) => l.text)).not.toContain("(2) (weggefallen)");
    expect(lawUnits(parseGii(XML), { repealedLines: "keep" })[3].lines).toHaveLength(10);
    expect(lawUnits(parseGii(XML), { keep: (u) => u.kind === "annex" }).at(-1).enbez).toBe("Anhang EV");
  });

  it("reads a repealed line with or without its label", () => {
    expect(["(5) (weggefallen)", "1a. (weggefallen)", "a) weggefallen", "(weggefallen)"].every((l) => REPEALED_LINE.test(l))).toBe(true);
    expect(REPEALED_LINE.test("(5) Die Vorschrift ist weggefallen, soweit …")).toBe(false);
  });
});

describe("giiBlocks, ITEM and FIRST_ITEM", () => {
  const units = lawUnits(parseGii(XML));

  it("gives each unit as a block: the headings it is the first under, its own heading, and its lines", () => {
    expect(giiBlocks(units)).toEqual([
      { section: [], headings: ["Eingangsformel"], lines: ["Der Bundestag hat das folgende Gesetz beschlossen:", "Es tritt heute in Kraft."], enbez: "Eingangsformel", doknr: "BJNR000000001BJNE000000002" },
      {
        section: [],
        headings: ["Buch 1 Allgemeines", "Abschnitt 1 Personen", "§ 1 Begriffe"],
        lines: ["(1) Im Sinne dieses Gesetzes sind Personen:", "1. natürliche Personen,", "2. juristische Personen, und zwar", "a) Vereine,", "b) Stiftungen.", "Satz 1 gilt entsprechend.", "(3) Die Tabelle:", "Spalte A Spalte B"],
        enbez: "§ 1",
        doknr: "BJNR000000001BJNE000100000",
      },
    ]);
    // The top level as the work's citation label; a heading of the same level replaces the one before.
    const second = { kind: "norm", enbez: "Art 2", titel: null, lines: [{ text: "Text.", depth: 0 }], doknr: "x" };
    const book2 = { kind: "heading", level: 1, bez: "Buch 2", titel: "Besonderes", doknr: "y" };
    expect(giiBlocks([...units, book2, second], { depth: 1 }).map(({ section, headings }) => [section, headings])).toEqual([
      [[], ["Eingangsformel"]],
      [["Buch 1 Allgemeines"], ["Abschnitt 1 Personen", "§ 1 Begriffe"]],
      [["Buch 2 Besonderes"], ["Art. 2"]],
    ]);
    expect(() => giiBlocks([{ ...second, lines: [] }])).toThrow(/a unit with no text/);
  });

  it("cites a unit as German law does", () => {
    expect(["§ 823", "Art 1", "Art 143h", "Präambel"].map(unitLabel)).toEqual(["§ 823", "Art. 1", "Art. 143h", "Präambel"]);
  });

  it("knows GII's list labels as items, the first of each list apart, and an Absatz's number as none", () => {
    const items = ["1. natürliche Personen,", "1a. (weggefallen)", "12. die", "a) Vereine,", "aa) die", "aaa) der", "I. Allgemeines", "A. Kosten"];
    expect(items.filter((line) => !ITEM.test(line))).toEqual([]);
    expect(["(1) Im Sinne", "Satz 1 gilt entsprechend.", "Art. 1", "§ 1", "Abs. 2 gilt"].filter((line) => ITEM.test(line))).toEqual([]);
    expect(items.filter((line) => FIRST_ITEM.test(line))).toEqual(["1. natürliche Personen,", "a) Vereine,", "aa) die", "aaa) der", "I. Allgemeines", "A. Kosten"]);
    // groupStatute takes them, and the blocks as giiBlocks gives them.
    const passages = groupStatute(giiBlocks(units), { splitSentences: (text) => splitSentences(text, { lang: "de" }), lang: "de", item: ITEM, firstItem: FIRST_ITEM });
    expect(passages.map((p) => p.text).join(" ")).toContain("1. natürliche Personen,");
  });
});

/** A ZIP holding one stored file, as GII packs a law's XML. */
function zipOf(name, content) {
  const data = Buffer.from(content);
  const nameBytes = Buffer.from(name);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt32LE(data.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(nameBytes.length, 26);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt32LE(data.length, 20);
  central.writeUInt32LE(data.length, 24);
  central.writeUInt16LE(nameBytes.length, 28);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(1, 8);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(central.length + nameBytes.length, 12);
  end.writeUInt32LE(local.length + nameBytes.length + data.length, 16);
  return Buffer.concat([local, nameBytes, data, central, nameBytes, end]);
}

describe("giiZip", () => {
  const pin = { builddate: "20261222215511", sha256: textSha256(XML) };
  const serving = (xml) => {
    const calls = [];
    return { calls, fetchImpl: async (url, { headers }) => (calls.push([url, headers["User-Agent"]]), new Response(zipOf("BJNR000000001.xml", xml), { status: 200 })) };
  };

  it("downloads the pinned build once, keeps it under its builddate, and reads it from the cache after", async () => {
    const cacheDir = join(tmp, "ok");
    const { calls, fetchImpl } = serving(XML);
    expect(await giiZip("prg", pin, { cacheDir, fetchImpl })).toBe(XML);
    expect(existsSync(join(cacheDir, "prg-20261222215511.zip"))).toBe(true);
    expect(await giiZip("prg", pin, { cacheDir, fetchImpl })).toBe(XML);
    expect(calls).toEqual([["https://www.gesetze-im-internet.de/prg/xml.zip", "Mozilla/5.0 (compatible; text-corpus-fetch/1.0)"]]);
  });

  it("throws, keeping the new build, when GII serves another build, and on a changed text", async () => {
    const cacheDir = join(tmp, "newer");
    const newer = XML.replaceAll("20261222215511", "20261230215500");
    await expect(giiZip("prg", pin, { cacheDir, ...serving(newer) })).rejects.toThrow(/now serves the build of 20261230215500, not the pinned 20261222215511/);
    expect(existsSync(join(cacheDir, "prg-20261230215500.zip"))).toBe(true);
    await expect(giiZip("prg", { ...pin, sha256: "0".repeat(64) }, { cacheDir: join(tmp, "ok") })).rejects.toThrow(/has SHA-256 [0-9a-f]{64}, expected 0{64}/);
    await expect(giiZip("prg", { builddate: "2026" }, { cacheDir })).rejects.toThrow(/pin a builddate and a SHA-256/);
    await expect(giiZip("../x", pin, { cacheDir })).rejects.toThrow(/bad abbreviation/);
  });
});

// Tests for the TextGrid reader, scripts/works/de/_textgrid.mjs.
//
// Nothing here touches the network: the TEI is a small text shaped as the Digitale Bibliothek's are (its header
// naming the printing it was keyed from, Directmedia's "Erstdruck" note, a collected work's <desc> block, page numbers,
// milestones and a footnote with its anchor), served by a fake fetch into a temporary folder.

import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { sections } from "./_dta.mjs";
import { aggregates, editionCheck, textgridData, textgridDocument, textgridEdition, textgridMetadata } from "./_textgrid.mjs";

const tmp = mkdtempSync(join(tmpdir(), "de-textgrid-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const TEI = `<?xml version="1.0" encoding="UTF-8"?>
<TEI xmlns="http://www.tei-c.org/ns/1.0" n="/Literatur/M/Hoffmann, E. T. A./Probe">
  <teiHeader><fileDesc><titleStmt><title>Probe</title></titleStmt>
    <publicationStmt><idno type="TextGridUri">textgrid:q5rm.0</idno><availability><p>CC BY 3.0 DE</p></availability></publicationStmt>
    <notesStmt><note>
      Erstdruck in: Kinder-Märchen, Berlin (Reimer) 1816.
    </note></notesStmt>
    <sourceDesc><biblFull><titleStmt><title>E.T.A. Hoffmann: Poetische Werke in sechs Bänden, Band 3, Berlin: Aufbau, 1963.</title></titleStmt>
      <publicationStmt><date when="1963"/><pubPlace>Berlin</pubPlace></publicationStmt></biblFull></sourceDesc>
  </fileDesc></teiHeader>
  <text><body>
    <div subtype="work:no"><div><desc><title>Probe</title><desc rend="zenoPLm8n8">Entstanden 1815. Erstdruck: Berlin 1816.</desc></desc></div>
      <div type="text"><div type="h4">
        <head type="h4"><pb n="249"/>Der Weihnachtsabend</head>
        <milestone unit="sigel" n="Hoffmann-PW Bd. 3"/>
        <p rend="zenoPLm4n0">Am vierundzwanzigsten Dezember<ref type="noteAnchor" target="#n1"><anchor/></ref><note xml:id="n1">Eine Anmerkung.</note> durften die Kinder nicht hinein.</p>
        <lg><l>Erste Zeile,</l><l>zweite Zeile.</l></lg>
      </div></div>
    </div>
  </body></text>
</TEI>`;

describe("textgridEdition and editionCheck", () => {
  it("reads the printing the text was keyed from, and Directmedia's note on it", () => {
    expect(textgridEdition(TEI)).toEqual({
      title: "E.T.A. Hoffmann: Poetische Werke in sechs Bänden, Band 3, Berlin: Aufbau, 1963.",
      year: 1963,
      years: [1963],
      place: "Berlin",
      notes: ["Erstdruck in: Kinder-Märchen, Berlin (Reimer) 1816."],
      uri: "textgrid:q5rm.0",
    });
  });

  it("takes the latest year a multi-year edition names", () => {
    const multi = TEI.replace("Band 3, Berlin: Aufbau, 1963.", "Berlin: Aufbau, 1958–1961.").replace('<date when="1963"/>', '<date notBefore="1958" notAfter="1961"/>');
    expect(textgridEdition(multi)).toMatchObject({ year: 1961, years: [1958, 1961] });
  });

  it("passes an edition of the author's text up to 2001 and an editor's reconstruction up to 1970", () => {
    expect(editionCheck({ year: 1978 })).toEqual({ year: 1978, limit: 2001, passes: true });
    expect(editionCheck({ year: 1978 }, { reconstruction: true })).toEqual({ year: 1978, limit: 1970, passes: false });
    expect(editionCheck({ year: 2005 })).toMatchObject({ passes: false });
    expect(() => editionCheck({ title: "Ohne Jahr", year: null })).toThrow(/no year for the edition "Ohne Jahr"/);
    expect(() => textgridEdition("<TEI><teiHeader/><text/></TEI>")).toThrow(/names no printing/);
  });
});

describe("textgridDocument", () => {
  it("reads the text as the DTA reader does, with Directmedia's additions, page numbers and notes gone", () => {
    const doc = textgridDocument(TEI);
    expect(doc.edition.year).toBe(1963);
    const [part] = sections(doc.body);
    expect(part.path).toEqual(["Der Weihnachtsabend"]);
    expect(part.blocks).toEqual([
      { kind: "p", tag: "p", text: "Am vierundzwanzigsten Dezember durften die Kinder nicht hinein.", within: [] },
      { kind: "lg", lines: ["Erste Zeile,", "zweite Zeile."], within: [] },
    ]);
    expect(JSON.stringify(doc)).not.toMatch(/Erstdruck: Berlin 1816|Anmerkung|Hoffmann-PW/);
  });
});

describe("fetching", () => {
  const sha256 = createHash("sha256").update(TEI).digest("hex");
  const calls = [];
  const fetchImpl = async (url, { headers }) => {
    calls.push([url, headers["User-Agent"]]);
    return new Response(url.endsWith("/metadata") ? "<MetadataContainerType/>" : TEI, { status: 200 });
  };

  it("downloads an object once, checks its SHA-256, and fetches its metadata unpinned", async () => {
    const options = { cacheDir: tmp, fetchImpl };
    expect(await textgridData("textgrid:q5rm.0", { sha256 }, options)).toBe(TEI);
    expect(await textgridData("textgrid:q5rm.0", { sha256 }, options)).toBe(TEI);
    expect(await textgridMetadata("textgrid:q5rm.0", options)).toBe("<MetadataContainerType/>");
    expect(calls).toEqual([
      ["https://textgridlab.org/1.0/tgcrud-public/rest/textgrid:q5rm.0/data", "Mozilla/5.0 (compatible; text-corpus-fetch/1.0)"],
      ["https://textgridlab.org/1.0/tgcrud-public/rest/textgrid:q5rm.0/metadata", "Mozilla/5.0 (compatible; text-corpus-fetch/1.0)"],
    ]);
  });

  it("refuses a changed object, a missing pin and a malformed URI", async () => {
    await expect(textgridData("textgrid:q5rm.0", { sha256: "0".repeat(64) }, { cacheDir: tmp, fetchImpl })).rejects.toThrow(/SHA-256 [0-9a-f]{64}, expected 0{64}/);
    await expect(textgridData("textgrid:q5rm.0", {}, { cacheDir: tmp, fetchImpl })).rejects.toThrow(/pin a SHA-256/);
    await expect(textgridData("textgrid:../x", { sha256 }, { cacheDir: tmp, fetchImpl })).rejects.toThrow(/bad URI/);
  });

  it("lists an aggregation's objects in order", () => {
    const rdf = '<rdf:RDF><rdf:Description rdf:about="textgrid:n102.0"><ore:aggregates rdf:resource="textgrid:n100.0"/><ore:aggregates rdf:resource="textgrid:n101.0"/></rdf:Description></rdf:RDF>';
    expect(aggregates(rdf)).toEqual(["textgrid:n100.0", "textgrid:n101.0"]);
    expect(() => aggregates("<rdf:RDF/>")).toThrow(/not an aggregation/);
  });
});

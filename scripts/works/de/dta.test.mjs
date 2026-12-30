// Tests for the Deutsches Textarchiv reader, scripts/works/de/_dta.mjs.
//
// Nothing here touches the network: the TEI is a small file shaped as the DTA's are (its header, a title page, a
// preface, a chapter with line and page breaks, signatures and catchwords, a note, a correction and a gap, a poem,
// and a play's act, scene, stage directions and speeches), and the ZIPs are built here and "downloaded" from a fake
// fetch into a temporary folder. One test reads Werther from the real ZIP, when the build machine has it cached.

import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { deflateRawSync } from "node:zlib";
import { afterAll, describe, expect, it } from "vitest";
import { DTA_CACHE_DIR, DTA_ZIPS, dtaDirNames, dtaTei, ensureDtaZip, normalizeDta, parseXml, sections, teiDocument, teiHeaderInfo, zipEntry } from "./_dta.mjs";

const tmp = mkdtempSync(join(tmpdir(), "de-dta-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const TEI = `<?xml version="1.0" encoding="UTF-8"?>
<TEI xmlns="http://www.tei-c.org/ns/1.0"><teiHeader><fileDesc><titleStmt><title type="main">Probe</title></titleStmt>
<publicationStmt><idno><idno type="DTADirName">probe_text_1800</idno></idno><availability><licence target="https://creativecommons.org/licenses/by-sa/4.0/"><p>CC BY-SA</p></licence></availability></publicationStmt>
<sourceDesc><biblFull><titleStmt><title level="m" type="main">Probe</title><author><persName><surname>Muster</surname><forename>Max</forename></persName></author></titleStmt>
<editionStmt><edition n="1"/></editionStmt><extent><measure type="pages">10 S.</measure></extent>
<publicationStmt><publisher><name>Verlag</name></publisher><pubPlace>Berlin</pubPlace><date type="publication">1800</date></publicationStmt></biblFull>
<msDesc><physDesc><typeDesc><p>Fraktur</p></typeDesc></physDesc></msDesc></sourceDesc></fileDesc></teiHeader>
<text><front><pb n="[1]"/><titlePage><docTitle><titlePart>Probe</titlePart></docTitle></titlePage>
<div type="preface"><head>Vorrede.</head><p>Die Vor-<lb/>
rede.</p></div></front>
<body><div type="chapter" n="1"><head>Erſtes <hi rendition="#g">Kapitel</hi>.</head><lb/>
<p>Es war ein&#x2014;mahl ein Ko\u0364nig, der ſeine To\u0364ch-<lb/>
ter liebte; er ſprach zum Nord-<lb/>
Wind und zu Oſt¬<lb/>
indien, vom Ein-<lb/>
und Ausgang<note place="foot" n="*)">Eine Note.</note>. Der <choice><sic>Konig</sic><corr>König</corr></choice> ging fort-<lb/>
<fw type="sig" place="bottom">A</fw><fw type="catch" place="bottom">ge-</fw><lb/>
<pb n="2"/>
<fw type="header" place="top">Probe</fw><lb/>
gangen.</p><lb/>
<milestone unit="section" rendition="#hr"/><lb/>
<lg type="poem"><head>Lied</head><lg n="1"><l>Erſte Zeile,</l><lb/><l>zweite Zeile.</l></lg><lg n="2"><l>Dritte, die der Druck bra¬</l><lb/><l>chen mußte.</l></lg></lg>
<figure><figDesc>Ein Bild</figDesc></figure>
<p>Am Ende<gap reason="illegible"/> ſteht dies.</p>
</div>
<div type="act" n="1"><head>Erſter Aufzug.</head><div type="scene" n="2"><head>Erſter Auftritt.</head>
<stage>Ein Saal.</stage>
<sp who="#a"><speaker>Franz.</speaker> <p>Ich will zu euch reden, <stage>halb vor ſich.</stage> dieſe Zeitung iſt nichts.</p></sp>
<sp who="#b"><speaker>Moor</speaker> <stage>weint.</stage><p>O Karl!<lb/>
Mein Sohn!</p><l>Ein Vers.</l><l>Noch einer.</l></sp>
</div></div></body></text></TEI>`;

describe("normalizeDta and parseXml", () => {
  it("writes ſ as s and the combining e over a, o and u as ä, ö and ü", () => {
    expect(normalizeDta("Ko\u0364nig ſcho\u0364n A\u0364pfel U\u0364bel Mu\u0364he\u00ADn")).toBe("König schön Äpfel Übel Mühen");
    expect(normalizeDta("Ko\u0364nig").length).toBe(5);
  });

  it("reads elements, attributes, text and entities, and refuses what is not well formed", () => {
    const root = parseXml('<?xml version="1.0"?><!-- c --><a x="1 &amp; 2"><b/>T&#228;xt<![CDATA[<raw>]]></a>');
    expect(root).toEqual({ name: "a", attrs: { x: "1 & 2" }, children: [{ name: "b", attrs: {}, children: [] }, "Täxt", "<raw>"] });
    expect(() => parseXml("<a><b></a>")).toThrow(/<\/a> closes <b>/);
    expect(() => parseXml("<a>&nbsp;</a>")).toThrow(/unknown entity &nbsp;/);
    expect(() => parseXml("<a>")).toThrow(/<a> is never closed/);
  });
});

describe("teiHeaderInfo", () => {
  it("gives the text's DTA name, its print and its licence", () => {
    expect(teiHeaderInfo(TEI)).toEqual({
      dirName: "probe_text_1800",
      title: "Probe",
      volume: null,
      author: "Max Muster",
      date: "1800",
      place: "Berlin",
      publisher: "Verlag",
      licence: "https://creativecommons.org/licenses/by-sa/4.0/",
      edition: "1",
      pages: "10 S.",
      typeface: "Fraktur",
    });
  });
});

describe("teiDocument", () => {
  const doc = teiDocument(TEI);
  const [preface] = sections(doc.front);
  const [chapter, act] = sections(doc.body);

  it("leaves out the title page and gives the preface under its heading", () => {
    expect(preface).toMatchObject({ path: ["Vorrede."], type: "preface" });
    expect(preface.blocks).toEqual([{ kind: "p", tag: "p", text: "Die Vorrede.", within: [] }]);
  });

  it("joins words broken at a line's end, across a page break too, and keeps a hyphen before a capital or und", () => {
    expect(chapter.path).toEqual(["Erstes Kapitel."]);
    expect(chapter.blocks[0].text).toBe("Es war ein—mahl ein König, der seine Töchter liebte; er sprach zum Nord-Wind und zu Ostindien, vom Ein- und Ausgang. Der König ging fortgangen.");
  });

  it("drops signatures, catchwords, running heads, notes, figures, gaps and rules, counting what it dropped or chose", () => {
    expect(chapter.blocks.map((b) => b.kind)).toEqual(["p", "head", "lg", "lg", "p"]);
    expect(chapter.blocks.at(-1).text).toBe("Am Ende steht dies.");
    expect(doc.stats).toEqual({ gaps: 1, corrections: 1, supplied: 0, notes: 1, strayHyphens: 0, lineQuotes: 0, joinedWords: 0, ckBreaks: 0 });
  });

  it("gives a poem's heading and each stanza's lines, a line the print broke at a word joined again", () => {
    expect(chapter.blocks.slice(1, 4)).toEqual([
      { kind: "head", text: "Lied", within: [] },
      { kind: "lg", lines: ["Erste Zeile,", "zweite Zeile."], within: [] },
      { kind: "lg", lines: ["Dritte, die der Druck brachen mußte."], within: [] },
    ]);
  });

  it("gives a play's stage directions and speeches, a direction inside a line in parentheses", () => {
    expect(act.path).toEqual(["Erster Aufzug.", "Erster Auftritt."]);
    expect(act.blocks).toEqual([
      { kind: "stage", text: "Ein Saal.", within: [] },
      { kind: "sp", speaker: "Franz.", who: ["a"], parts: [{ kind: "p", text: "Ich will zu euch reden, (halb vor sich.) diese Zeitung ist nichts." }], within: [] },
      { kind: "sp", speaker: "Moor", who: ["b"], parts: [{ kind: "stage", text: "weint." }, { kind: "p", text: "O Karl! Mein Sohn!" }, { kind: "lg", lines: ["Ein Vers.", "Noch einer."] }], within: [] },
    ]);
  });

  it("keeps line breaks for verse set in paragraphs, printed rules as breaks, and the DTA's spelling on request", () => {
    const verse = sections(teiDocument(TEI, { lineBreaks: "keep" }).body)[1];
    expect(verse.blocks[2].parts[1].text).toBe("O Karl!\nMein Sohn!");
    expect(sections(teiDocument(TEI, { milestones: "break" }).body)[0].blocks.map((b) => b.kind)).toEqual(["p", "break", "head", "lg", "lg", "p"]);
    expect(sections(teiDocument(TEI, { normalize: false }).body)[0].path).toEqual(["Erſtes Kapitel."]);
    expect(() => teiDocument(TEI, { lineBreaks: "wrap" })).toThrow(/lineBreaks must be/);
  });
});

describe("teiDocument on words broken at a line's end before noch or wie, and on k-k", () => {
  // Lines shaped as the DTA keys them: Undine's "Nek-" / "kereien" and "den-" / "noch", Werther's "gleich-" / "wie",
  // Eckermann's "ſo-" / "wie", a running head between the halves, and the suspended hyphens that stay.
  const tei = (body) => `<TEI xmlns="http://www.tei-c.org/ns/1.0"><teiHeader/><text><body><div>${body}</div></body></text></TEI>`;
  const read = (p, options) => {
    const doc = teiDocument(tei(`<p>${p}</p>`), options);
    return [doc.body.items[0].div.items[0].text, doc.stats];
  };

  it("reads dennoch, dannoch, jedennoch, gleichwie and sowie broken at a line's end as one word", () => {
    const [text, stats] = read(
      'ob sie nicht den-<lb/>\nnoch einmal; Den¬<lb/>\nnoch, sagt’ er, dan¬<lb/>\n<fw place="bottom" type="sig">A 2</fw>\n<pb n="4"/>\n<fw place="top" type="header">Erstes Buch.</fw><lb/>\nnoch! jeden¬<lb/>\nnoch herumtaumeln, gleich-<lb/>\nwie jene, ſo¬<lb/>\nwie die Zeit',
    );
    expect(text).toBe("ob sie nicht dennoch einmal; Dennoch, sagt’ er, dannoch! jedennoch herumtaumeln, gleichwie jene, sowie die Zeit");
    expect(stats.joinedWords).toBe(6);
  });

  it("keeps the hyphen of a word left for the next to finish, of a word that only ends in those letters, and on request", () => {
    expect(read("weder in Oſt-<lb/>\nnoch Weſt-Indien, Kriegs-<lb/>\nals Friedenszeiten, ein Garten-<lb/>\nnoch, al¬<lb/>\nſo-<lb/>\nwie")[0]).toBe(
      "weder in Ost- noch West-Indien, Kriegs- als Friedenszeiten, ein Garten- noch, also- wie",
    );
    const [kept, stats] = read("ob sie nicht den-<lb/>\nnoch einmal", { joinWords: false });
    expect([kept, stats.joinedWords]).toEqual(["ob sie nicht den- noch einmal", 0]);
  });

  it("joins them across two verse lines the print broke at the word, as other broken words", () => {
    const doc = teiDocument(tei("<lg><l>Und den¬</l><lb/><l>noch blieb er.</l><l>Gleich¬</l><lb/><l>wie der Wind.</l></lg>"));
    expect(doc.body.items[0].div.items[0].lines).toEqual(["Und dennoch blieb er.", "Gleichwie der Wind."]);
  });

  it("spells ck where the print breaks it as k-k, with ck, across a page's end too, but after a c", () => {
    const p = 'ihre Nek-<lb/>\nkereien und ihr Stük¬<lb/>\nken, zu druk¬<lb/>\n<fw place="bottom" type="sig">A 2</fw>\n<pb n="4"/>\n<fw place="top" type="header">Erstes Buch.</fw><lb/>\nken, zurück¬<lb/>\nkehren';
    const [text, stats] = read(p, { ck: true });
    expect(text).toBe("ihre Neckereien und ihr Stücken, zu drucken, zurückkehren");
    expect(stats.ckBreaks).toBe(3);
    expect(read(p)[0]).toBe("ihre Nekkereien und ihr Stükken, zu drukken, zurückkehren");
    const doc = teiDocument(tei("<lg><l>ein Blik¬</l><lb/><l>ken nur</l></lg>"), { ck: true });
    expect(doc.body.items[0].div.items[0].lines).toEqual(["ein Blicken nur"]);
  });
});

describe("teiDocument on an older print's repeated quotation marks and shortened speaker names", () => {
  // Lines of the DTA's Die Räuber (schiller_raeuber_1781: its cast list, and Amalia reading Genesis 37 with „ at the
  // start of every line) and Flegeljahre IV (paul_flegeljahre04_1805, p. 3–4), as the ZIPs have them.
  const OLD = `<TEI><teiHeader><fileDesc><titleStmt><title>Probe</title></titleStmt></fileDesc></teiHeader><text><body><div type="act">
<castList><castItem><role xml:id="MOOR"><hi rendition="#fr">Maximilian,</hi></role> <roleDesc>regierender Graf von Moor.</roleDesc></castItem><lb/>
<castItem><role xml:id="AMA"><hi rendition="#fr">Amalia</hi>, von Edelreich</role></castItem><lb/></castList>
<sp who="#AMA"><speaker><hi rendition="#b">Amalia.</hi></speaker> <p>„ſagen: Dieſen haben wir funden, ſiehe, obs dei-<lb/>
„nes Sohnes Rock ſey, oder nicht? <stage>Franz geht ploͤz-<lb/>
„lich hinweg.</stage> Er kannte ihn aber und ſprach: Es<lb/>
„iſt meines Sohnes Rock</p></sp><lb/>
<sp who="#MOOR"><speaker><hi rendition="#b">D. a. Moor.</hi></speaker> <stage>faͤllt aufs Kiſſen zuruͤck.</stage> <p>Ein reiſſend<lb/>
Thier hat Joſeph zerriſſen!</p></sp>
<p>indem er ſag¬<lb/>
te: Bruder, ich habe dir Sachen zu melden, in<lb/>
der That Sachen — „Auch unterbrach Vult<lb/>
<pb n="4" facs="#f0010"/>
„bin mit einigen ſieben Wundern der Welt verſe¬<lb/>
„hen und kann erſtaunen laſſen. Nur erſt das<lb/>
„erſte! Flitte genaß! Noch ſtaunt und ſtarret<lb/>
„die Stadt.“ — „Unter dem Lazarus-Thor ſah<lb/>
„ich ihn ſchon am Schallloch ſtehen,“ ver¬<lb/>
ſetzte Walt eilig wegredend. — „Das iſt ganz<lb/>
„natuͤrlich, fuhr jener fort.</p>
</div></body></text></TEI>`;

  it("takes the mark out of a broken word always, and those inside an open quotation with lineQuotes drop", () => {
    const kept = teiDocument(OLD);
    const [cast, amalia, moor, flegel] = sections(kept.body)[0].blocks;
    expect(amalia.parts).toEqual([{ kind: "p", text: "„sagen: Diesen haben wir funden, siehe, obs deines Sohnes Rock sey, oder nicht? (Franz geht plözlich hinweg.) Er kannte ihn aber und sprach: Es „ist meines Sohnes Rock" }]);
    expect(flegel.text).toBe(
      "indem er sagte: Bruder, ich habe dir Sachen zu melden, in der That Sachen — „Auch unterbrach Vult „bin mit einigen sieben Wundern der Welt versehen und kann erstaunen lassen. Nur erst das „erste! Flitte genaß! Noch staunt und starret „die Stadt.“ — „Unter dem Lazarus-Thor sah „ich ihn schon am Schallloch stehen,“ versetzte Walt eilig wegredend. — „Das ist ganz „natürlich, fuhr jener fort.",
    );
    // Three in broken words, always taken out; six inside open quotations, left in but counted.
    expect(kept.stats.lineQuotes).toBe(9);
    const dropped = teiDocument(OLD, { lineQuotes: "drop" });
    const blocks = sections(dropped.body)[0].blocks;
    expect(blocks[1].parts[0].text).toBe("„sagen: Diesen haben wir funden, siehe, obs deines Sohnes Rock sey, oder nicht? (Franz geht plözlich hinweg.) Er kannte ihn aber und sprach: Es ist meines Sohnes Rock");
    expect(blocks[3].text).toBe(
      "indem er sagte: Bruder, ich habe dir Sachen zu melden, in der That Sachen — „Auch unterbrach Vult bin mit einigen sieben Wundern der Welt versehen und kann erstaunen lassen. Nur erst das erste! Flitte genaß! Noch staunt und starret die Stadt.“ — „Unter dem Lazarus-Thor sah ich ihn schon am Schallloch stehen,“ versetzte Walt eilig wegredend. — „Das ist ganz natürlich, fuhr jener fort.",
    );
    expect(dropped.stats.lineQuotes).toBe(9);
    expect([cast.kind, moor.speaker]).toEqual(["cast", "D. a. Moor."]);
    expect(() => teiDocument(OLD, { lineQuotes: "strip" })).toThrow(/lineQuotes must be/);
  });

  it("gives each speech its speakers' ids and the cast list each role's id, for a module to name a shortened speaker", () => {
    const [cast, amalia, moor] = sections(teiDocument(OLD).body)[0].blocks;
    expect(cast.roles).toEqual([
      { id: "MOOR", name: "Maximilian," },
      { id: "AMA", name: "Amalia, von Edelreich" },
    ]);
    expect([amalia.who, moor.who]).toEqual([["AMA"], ["MOOR"]]);
  });
});

/** A ZIP of [name, content] entries, deflated, as the DTA packs its folders of TEI files. */
function zipOf(entries) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const [name, content] of entries) {
    const data = Buffer.from(content);
    const packed = deflateRawSync(data);
    const nameBytes = Buffer.from(name, "utf8");
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(8, 8);
    local.writeUInt32LE(packed.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBytes.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(8, 10);
    central.writeUInt32LE(packed.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBytes.length, 28);
    central.writeUInt32LE(offset, 42);
    locals.push(local, nameBytes, packed);
    centrals.push(central, nameBytes);
    offset += local.length + nameBytes.length + packed.length;
  }
  const directory = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, directory, end]);
}

describe("the bulk ZIPs", () => {
  const zip = zipOf([["dta_probe/", ""], ["dta_probe/probe_text_1800.TEI-P5.xml", TEI], ["dta_probe/zweite_1801.TEI-P5.xml", "<TEI/>"]]);
  const sha256 = createHash("sha256").update(zip).digest("hex");
  const zips = { probe: { file: "dta_probe.zip", url: "https://dta.example/dta_probe.zip", bytes: zip.length, sha256 } };
  const fetches = [];
  const fetchImpl = async (url, { headers }) => {
    fetches.push([url, headers["User-Agent"]]);
    return new Response(zip, { status: 200 });
  };

  it("downloads a ZIP once, checks it, lists its texts and inflates only the one asked for", async () => {
    const options = { cacheDir: join(tmp, "zips"), fetchImpl, zips };
    expect(await dtaDirNames("probe", options)).toEqual(["probe_text_1800", "zweite_1801"]);
    expect(await dtaTei("probe", "probe_text_1800", options)).toBe(TEI);
    expect(fetches).toEqual([["https://dta.example/dta_probe.zip", "Mozilla/5.0 (compatible; text-corpus-fetch/1.0)"]]);
    expect(zipEntry(join(tmp, "zips", "dta_probe.zip"), "keine.xml")).toBeNull();
    await expect(dtaTei("probe", "fehlt_1900", options)).rejects.toThrow(/has no fehlt_1900/);
  });

  it("removes and refuses a ZIP whose size or SHA-256 is not the pinned one", async () => {
    const cacheDir = join(tmp, "bad");
    const wrong = { probe: { ...zips.probe, sha256: "0".repeat(64) } };
    await expect(ensureDtaZip("probe", { cacheDir, fetchImpl, zips: wrong })).rejects.toThrow(/SHA-256 [0-9a-f]{64}; expected .* \(the file was removed\)/);
    expect(existsSync(join(cacheDir, "dta_probe.zip"))).toBe(false);
    writeFileSync(join(tmp, "short.zip"), zip.subarray(0, 10));
    await expect(ensureDtaZip("probe", { cacheDir: tmp, fetchImpl, zips: { probe: { ...zips.probe, file: "short.zip" } } })).rejects.toThrow(/is 10 bytes/);
    await expect(ensureDtaZip("nope", { zips })).rejects.toThrow(/no ZIP "nope"/);
  });
});

describe("the real core corpus", () => {
  const cached = existsSync(resolve(DTA_CACHE_DIR, DTA_ZIPS.kernBelletristik.file));
  it.skipIf(!cached)("reads Werther's first letter from the pinned ZIP", async () => {
    const xml = await dtaTei("kernBelletristik", "goethe_werther01_1774");
    const doc = teiDocument(xml);
    expect(doc.header).toMatchObject({ dirName: "goethe_werther01_1774", date: "1774", publisher: "Weygand" });
    const letter = sections(doc.body)[0];
    expect(letter.blocks[0]).toMatchObject({ tag: "dateline", text: "am 4. May. 1771." });
    expect(letter.blocks[1].text).toMatch(/^Wie froh bin ich, daß ich weg bin! Bester Freund, was ist das Herz des Menschen!/);
    expect(readFileSync(resolve(DTA_CACHE_DIR, DTA_ZIPS.kernBelletristik.file)).length).toBe(DTA_ZIPS.kernBelletristik.bytes);
  });
});

// Tests for the de.wikisource dump reader, scripts/lib/sources/wsdump.mjs.
//
// Nothing here touches the network. The bzip2 fixtures were made with Python's bz2 module: a short text, a text of
// three blocks (bzip2 -1), two streams back to back, and a fake dump of two streams of <page>s with its index, which a
// fake fetch serves by byte range from a cache in a temporary folder. The pages are shaped as the real dump's are: a
// main page with a Textdaten header that transcludes a DjVu's Seite: pages with <pages> and an image's page with
// {{SeitePR}}, each Seite: page in ProofreadPage's <noinclude> header, body and footer.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import {
  BREAK,
  apiRevision,
  bunzip2,
  cleanDeWikitext,
  dumpPages,
  expandWork,
  indexPageTitles,
  joinPageBodies,
  loadIndex,
  normalizeTitle,
  paragraphs,
  sectionText,
  seiteParts,
  splitHeadings,
  transclusions,
  untable,
  wsPage,
} from "./wsdump.mjs";

const tmp = mkdtempSync(join(tmpdir(), "wsdump-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const SMALL =
  "QlpoOTFBWSZTWWXO+JEAAARXgAAQQAAAQACAIgSEACAAIr/VRpo9CDJiIjinVvIjemC7kinChIMud8SI";

const MULTI_BLOCK =
  "QlpoMTFBWSZTWR7YY7UAE4cBAD/wIABwQAwClUMJnFQVHlUFR6qCo+VBUYVBUZVBUaVBUbVBUfqgqOKgqOmKCskymst9hr3AAThw" +
  "CAH/gQADggBgFKoYTOKgqPFQVHtUFR8qCowqCoyqCo0qCo2qCo/VBUcVBUdMUFZJlNZZusS1AA6lQEAP/AgAHBADAKVQwmcVBUeK" +
  "gqPVQVH1UFRhUFRlUFRpUFRtUFR+qCo4qCo6YoKyTKazyBmVbgAADwIAf+BAAGIAYCKE0MxISUmk4Nj0fD8cHRdyRThQkGHarFY=";

const TWO_STREAMS =
  "QlpoOTFBWSZTWS+iRn8AAAGXgEABAgAIAAICnAAgACIGhiEAMKPCGsQIb8XckU4UJAvokZ/AQlpoOTFBWSZTWXu9KJwAAAGTgEAB" +
  "CBACIpSAIAAxANNNBAAepuPAaY8HHi7kinChIPd6UTg=";

const DUMP_FILE =
  "QlpoOTFBWSZTWapp1e4AAGPfnFAQUQP9/zat3lo////+BAAABAgAQAKCdtlKjBJKno0Uyepiep6JhNNGTQA02po0zJGjTQCKSaNC" +
  "p+inqPNTT1TymnqBmoB6h6gAA00DmBMTQYTJkyZGEwTTTIxMAQwCKkU8mp6ZCaGT0AI0ANAABoAHCS3WwQNDNo9O6eMQkPBBTLIZ" +
  "oRTmta5Ge6CP6Ntx6HxGy+sDYkVkwpL7hMMWgtl6pZOLVhVlTG1ULnlrqUyAt8GEEyqkLZBY76ZwyGlrJytQKAdTHFjtM7OWjW1M" +
  "whn2yVrH8tN+vM3b4JNHa/Z0/mETa10ppiVdpXMxeh8OR8Xovp4howw2sMhhuNoxGSw+0D367Z39ETOyu6wa7ytTKyMbI4StqMBk" +
  "9QKIiTPxT4aVNU4HFQ0Xs5G5o3tnog3V6pIaoqDTTZ8xaXvO1/OeeXCrNI4XXaM++swddhqGfWDj4y7ZkSKgwO0QU6TxrDnHzyxm" +
  "bb/Y6IOF0tdlAzxnODLIBwDKVvVklh9tIEcZpPhiKGMYMWgh8m8B9E5ONhZhBcdPC8zYkHUWzm0tbnnyGBw0ExlWJPYZGX0fVqLN" +
  "63fUx41MJRgZiR8GgaB1renXagvxDHbAr1DgGlaeEmGomMlhsFwNUvsAIphpLpdUxA7BPC8bR9zyPI3rg0GxCUZHtKBBDRrLFkZi" +
  "8BQzjAxYxlWp0ldoaWQzczoLSE5A3Nzc6JkDxLLCaVGmUEPZHdUVOkfSyWsgNUGti+Ti8wQwsJLcQ5DyoyjXgkyDpdTi1YsGeTNh" +
  "hqHZQuKiXeeoxdAH9gr5i4wdQG1gMCsWFDEmSISsmzJY8sxvMTuMpdP0ds+CE8z7Sif8nqav4Ls1w/xdyRThQkKpp1e4QlpoOTFB" +
  "WSZTWdCN4H4AAF/frFAQUYP/nzOJXNo////uAACABAgAQAJdYYaWbCSVR+pkbVPFPU02nqEyNDTQ0aMCAwj0gbSgKmIaMJiBpk0A" +
  "ANDQAAcwmATACYTCaYAABMmmgYKlIJk1D0oyeSempggAND1NBmiZPU0VpJoIaKkSLSHvuUlaa/jk6us7m3LHY4dDXbciHpkZ+JDN" +
  "AYkCFkbAm22bhyKZWjen88VF8sLIkaiTQ2kUJyLJkRjIK+Ja9CBgkSFjOcgSwqBChQa2lHLGGkWaSTf3CFqRCMCBdW6aySNBW9mT" +
  "xVVLCsXjKYNx9h56FwooMZUZBDMSuYU3mVsVbVsUyRvDKnqe5QmRJm0qyGmUJFVUdPwamG5VSq6ta18uNFjacM86vDfWS1ulp0Oh" +
  "+jfmZRH8cCdPclUYzZOp68uqGmWrCYDvS35zzDcnM/cqYStKSrUqo+zGTvW5WVMiteuc7F251VcyF02Z0+szLEtRnZXg/M6Zob1r" +
  "yoq6yQHQkGWRbHieKUpnKg/E4XKBttivCmROxN6l6aF2V2TeznPg2U1SgsmCbcjicRNIsYJcnbNM0y9NxmTIPTSjWuKPCqXy54kv" +
  "cg3WBMdgoOiFSthInqUx1ojGqNK0FAp5x73GBSpypjndRnVVGL2HNk04pl1EFAvonnIhNMwlmcDgN4TEwaUMSZeRgBaumkrHwXC+" +
  "SujTIjGVJeoz4+DMOWjNzK22+6cA5JjjLpYi97J90ydB+sVaCO6cDfuKx7m4UdR9Fj+WKk/xdyRThQkNCN4H4A==";

const DUMP_INDEX =
  "QlpoOTFBWSZTWQqISqkAAAnbgAAQQAH/MAyAHvxfgCAAaDJJo0PSaHqBoABVUmnppGATQGnpoTFUNBmOthG7wKJCJWTAucj0RA84" +
  "g0FiyrDCYV2qF0zB6jJ7VFMD7xD9QmkSWFjVum/7ojYgQp4d0V/Iu5IpwoSAVEJVSA==";

const DUMP_INDEX_SHA256 = "5fffcf541a84800738a123f0f5566fb1c300e4bffbca0395378553e5b1bc7b3c";


const bytes = (b64) => Buffer.from(b64, "base64");

describe("bunzip2", () => {
  it("decodes a stream, a stream of several blocks and streams back to back", () => {
    expect(bunzip2(bytes(SMALL)).toString()).toBe("Hallo Welt\n".repeat(3));
    expect(bunzip2(bytes(MULTI_BLOCK)).toString()).toBe("abcdefghij".repeat(30000));
    expect(bunzip2(bytes(TWO_STREAMS)).toString()).toBe("Erster Strom. Zweiter Strom.");
  });

  it("throws on data that is not bzip2, on a damaged block and on a cut stream", () => {
    expect(() => bunzip2(Buffer.from("not bzip2"))).toThrow(/not a bzip2 stream/);
    const damaged = bytes(SMALL);
    damaged[20] ^= 0x10;
    expect(() => bunzip2(damaged)).toThrow(/bunzip2/);
    expect(() => bunzip2(bytes(SMALL).subarray(0, 30))).toThrow(/bunzip2/);
  });
});

/** The fake dump, its index and a fetch that serves them (the dump by byte range), counting the requests. */
function fakeDump() {
  const file = bytes(DUMP_FILE);
  const requests = [];
  const dump = {
    url: "https://dumps.example/dewikisource-test-pages-articles-multistream.xml.bz2",
    size: file.length,
    index: { url: "https://dumps.example/index.txt.bz2", file: "test-index.txt.bz2", sha256: DUMP_INDEX_SHA256 },
  };
  const later = { query: { pages: [{ pageid: 10, ns: 0, title: "Testwerk", revisions: [{ revid: 2001, timestamp: "2026-12-20T00:00:00Z", slots: { main: { contentmodel: "wikitext", content: "Neuere Fassung." } } }] }] } };
  const fetchImpl = async (url, { headers = {} } = {}) => {
    requests.push({ url, range: headers.Range ?? null, agent: headers["User-Agent"] });
    let body;
    let status = 200;
    if (url === dump.index.url) body = bytes(DUMP_INDEX);
    else if (url === dump.url) {
      const [, from, to] = /bytes=(\d+)-(\d+)/.exec(headers.Range);
      body = file.subarray(Number(from), Number(to) + 1);
      status = 206;
    } else if (url.startsWith("https://de.wikisource.org/w/api.php")) {
      const revid = Number(new URL(url).searchParams.get("revids"));
      body = Buffer.from(JSON.stringify(revid === 2001 ? later : { error: { code: "nosuchrevid", info: "no such revision" } }));
    } else {
      status = 404;
      body = Buffer.alloc(0);
    }
    return { status, ok: status < 300, arrayBuffer: async () => body.buffer.slice(body.byteOffset, body.byteOffset + body.length) };
  };
  return { dump, fetchImpl, requests, options: (name) => ({ dump, fetchImpl, cacheDir: join(tmp, name) }) };
}

describe("the dump", () => {
  it("reads the index once, finds a page's stream by its title and fetches only that stream's bytes", async () => {
    const { options, requests } = fakeDump();
    const index = await loadIndex(options("index"));
    expect(index.lookup("Seite:Testbild_003.jpg")).toEqual({ offset: 669, pageid: 13, end: 1264 });
    expect(index.lookup("Testwerk")).toEqual({ offset: 0, pageid: 10, end: 669 });
    expect(index.lookup("Kein Werk")).toBeNull();
    const pages = await dumpPages(["Testwerk", "Seite:Testbuch.djvu/1", "Kein Werk"], options("index"));
    expect(pages.get("Testwerk")).toMatchObject({ title: "Testwerk", ns: 0, id: 10, revid: 1001, model: "wikitext" });
    expect(pages.get("Seite:Testbuch.djvu/1").text).toContain('<pagequality level="4" user="Prüfer" />');
    expect(pages.get("Kein Werk")).toBeNull();
    // The index once, then the one stream both pages are in, by its range, with the generic User-Agent.
    expect(requests.map((r) => r.range)).toEqual([null, "bytes=0-668"]);
    expect(requests.every((r) => /^Mozilla\/5\.0 \(compatible; text-corpus-fetch/.test(r.agent))).toBe(true);
    await dumpPages(["Testwerk"], options("index"));
    expect(requests).toHaveLength(2);
  });

  it("refuses an index whose SHA-256 is not the pinned one", async () => {
    const { dump, fetchImpl } = fakeDump();
    const wrong = { ...dump, index: { ...dump.index, sha256: "0".repeat(64) } };
    await expect(loadIndex({ dump: wrong, fetchImpl, cacheDir: join(tmp, "wrong") })).rejects.toThrow(/has SHA-256 5fffcf54/);
  });

  it("gives a pinned revision from the dump, a later one from the API, and throws when neither has it", async () => {
    const { options } = fakeDump();
    expect((await wsPage("Testwerk", { revid: 1001, ...options("rev") })).text).toContain("{{Textdaten");
    expect(await wsPage("Testwerk", { revid: 2001, ...options("rev") })).toMatchObject({ revid: 2001, text: "Neuere Fassung." });
    await expect(wsPage("Testwerk", { revid: 3001, ...options("rev") })).rejects.toThrow(/is revid 1001 in the dump, not 3001, and the API did not give it \(.*no such revision/);
    await expect(apiRevision(2001, { title: "Anderes Werk", ...options("rev") })).rejects.toThrow(/revid 2001 is "Testwerk"/);
  });
});

describe("Seite: pages and transclusion", () => {
  it("splits a Seite: page into its quality, header, body and footer", () => {
    const parts = seiteParts('<noinclude><pagequality level="3" user="X" />{{Seitenstatus2|a}}</noinclude>Text<noinclude><references/></noinclude>');
    expect(parts).toMatchObject({ quality: 3, user: "X", body: "Text", footer: "<references/>" });
    expect(seiteParts("Nur Text").quality).toBeNull();
  });

  it("lists <pages>, the page templates and {{:Seite:…}} in order", () => {
    const text = [
      "{{SeitePR|5|DE Schnitzler Else 005.png}}",
      '<pages index="Schnitzler Traumnovelle.djvu" from=5 to="7" exclude=6 />',
      "{{PoemPR|194|Georg Büchner - Franzos-Werkausgabe 194.jpg}}",
      "{{SeiteLST|147|Posse Band 5 0148.jpg|1}}",
      "{{:Seite:A.jpg}}",
    ].join("\n");
    expect(transclusions(text).map(({ start, end, ...t }) => t)).toEqual([
      { kind: "seite", title: "Seite:DE Schnitzler Else 005.png", label: "5", section: null, poem: false },
      { kind: "pages", index: "Schnitzler Traumnovelle.djvu", from: "5", to: "7", include: null, exclude: "6", fromsection: null, tosection: null, onlysection: null },
      { kind: "seite", title: "Seite:Georg Büchner - Franzos-Werkausgabe 194.jpg", label: "194", section: null, poem: true },
      { kind: "seite", title: "Seite:Posse Band 5 0148.jpg", label: "147", section: "1", poem: false },
      { kind: "seite", title: "Seite:A.jpg", label: null, section: null, poem: false },
    ]);
  });

  it("reads an index of images from its links, and needs the page count of a multi-page file", () => {
    expect(indexPageTitles("|SEITEN=[[Seite:De_Kafka_Schloß_I.jpg|I]]\n[[Seite:De_Kafka_Schloß_001.jpg|1]]", "Index:Das Schloß (Kafka)")).toEqual(["Seite:De Kafka Schloß I.jpg", "Seite:De Kafka Schloß 001.jpg"]);
    expect(indexPageTitles("<pagelist />", "Index:X.djvu", { pages: 2 })).toEqual(["Seite:X.djvu/1", "Seite:X.djvu/2"]);
    expect(() => indexPageTitles("<pagelist />", "Index:X.djvu")).toThrow(/give its page count/);
  });

  it("joins pages as ProofreadPage does: on one paragraph, across a broken word, and apart after {{PRZU}}", () => {
    expect(joinPageBodies(["über die Sei-", "te hinaus", "== Kapitel ==\nText"])).toBe("über die Seite hinaus\n== Kapitel ==\nText");
    expect(joinPageBodies(["Ende.{{PRZU}}", "Neuer Absatz"])).toBe("Ende.\n\nNeuer Absatz");
    expect(joinPageBodies(["Ost-", "Indien"])).toBe("Ost-\nIndien");
  });

  it("takes a labelled section of a page", () => {
    expect(sectionText("a<section begin=2 />Zwei<section end=2 />b", "2")).toBe("Zwei");
    expect(() => sectionText("ohne", "3", "Seite:X")).toThrow(/Seite:X has no section "3"/);
  });

  it("expands a work at its pinned revisions, and cleans it to headings and paragraphs", async () => {
    const { options } = fakeDump();
    const work = await expandWork("Testwerk", { revid: 1001, ...options("expand") });
    expect(work.pages).toEqual([
      { title: "Seite:Testbuch.djvu/1", revid: 1002, quality: 4 },
      { title: "Seite:Testbuch.djvu/2", revid: 1003, quality: 4 },
      { title: "Seite:Testbild 003.jpg", revid: 1004, quality: 3 },
    ]);
    expect(work.revisions[0]).toEqual(["Testwerk", 1001]);
    const text = cleanDeWikitext(work.wikitext);
    expect(splitHeadings(text).map((s) => [s.title, paragraphs(s.body)])).toEqual([
      ["", ["Der erste Absatz läuft über die Seite hinaus & endet hier."]],
      ["Kapitel", ["Gesperrt und kursiv."]],
    ]);
  });

  it("refuses a page below the quality floor unless the module accepts it, and a work with no pinned revision", async () => {
    const { options } = fakeDump();
    await expect(expandWork("Schlechtes Werk", { revid: 1006, ...options("floor") })).rejects.toThrow(/"Seite:Testbild 004.jpg" has quality 1, below 3/);
    const accepted = await expandWork("Schlechtes Werk", { revid: 1006, accept: ["Seite:Testbild 004.jpg"], ...options("floor") });
    expect(cleanDeWikitext(accepted.wikitext)).toBe("Nicht korrigiert.");
    await expect(expandWork("Testwerk", { ...options("floor") })).rejects.toThrow(/pin a revid/);
  });
});

describe("cleanDeWikitext", () => {
  it("renders the typography templates to their words and drops the furniture", () => {
    const text = cleanDeWikitext(
      [
        "{{Textdaten\n|AUTOR=A\n}}",
        "{{BlockSatzStart}}",
        "{{LineCenterSize|130|25|Erstes Kapitel}}",
        "",
        "{{Seite|12||X 012.jpg}}{{SperrSchrift|Gesperrt|0.2}} und {{Kapitälchen|Klein}} {{SIC|Drukfehler|Druckfehler}}{{Anker|a}}.",
        "{{BlockSatzEnd}}",
        "{{SORTIERUNG:Test}}",
      ].join("\n"),
    );
    expect(paragraphs(text)).toEqual(["Erstes Kapitel", "Gesperrt und Klein Druckfehler."]);
  });

  it("drops links into files and categories, keeps a link's label, and reads a poem's lines and a rule", () => {
    const text = cleanDeWikitext("[[Datei:Bild.jpg|thumb|Ein [[Bild]]]]Vor [[Johann Wolfgang von Goethe|Goethe]].\n----\n<poem>\n{{Zeile|5}}Erste Zeile,\nzweite Zeile.\n\nNeue Strophe.\n</poem>\n[[Kategorie:Test]]");
    expect(paragraphs(text, { wrap: "keep" })).toEqual(["Vor Goethe.", BREAK, "Erste Zeile,\nzweite Zeile.", "Neue Strophe."]);
  });

  it("reads a wiki table's cells, a paragraph per row", () => {
    expect(untable('Vor\n{|\n| width="100%" | Zelle eins || Zelle zwei\n|-\n|Zwei\n|}\nNach').split("\n").filter(Boolean)).toEqual(["Vor", "Zelle eins Zelle zwei", "Zwei", "Nach"]);
  });

  it("throws on a template it has not decided on, unless the module renders it", () => {
    expect(() => cleanDeWikitext("{{Unbekannt|x}}")).toThrow(/unknown template\(s\) \{\{Unbekannt\}\}/);
    expect(cleanDeWikitext("{{Unbekannt|x}}", { templates: { unbekannt: (t) => t.positional[0] } })).toBe("x");
  });

  it("normalises titles as the wiki stores them", () => {
    expect(normalizeTitle("seite:de_Kafka  Schloß 001.jpg")).toBe("Seite:De Kafka Schloß 001.jpg");
    expect(normalizeTitle("fräulein_Else")).toBe("Fräulein Else");
  });
});

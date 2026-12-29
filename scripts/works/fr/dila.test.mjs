// Tests for the DILA archive helper, scripts/works/fr/_dila.mjs.
//
// The tar suites build their archives here (tarGzBytes, or by hand where a header the writer never makes is
// needed: GNU long names, pax paths, a POSIX prefix), so nothing is downloaded. The "cached stocks" suite reads the
// stocks in .cache/dila when they are there and is skipped otherwise (a fresh clone).

import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { afterAll, describe, expect, it } from "vitest";
import { ROOT } from "../ko/_http.mjs";
import { cleanText, contentLines, decodeXml, dilaCredit, frenchDate, loadVendored, readTarGz, tarFiles, tarGzBytes, vendorArchive } from "./_dila.mjs";

const tmp = mkdtempSync(join(tmpdir(), "fr-dila-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

/** A raw tar header (512 bytes) with a valid checksum: `magic` "gnu" ("ustar  \0") or "posix" ("ustar\000"). */
function header(name, size, { type = "0", magic = "gnu", prefix = "" } = {}) {
  const h = Buffer.alloc(512);
  h.write(name, 0, "utf8");
  h.write("0000644\0", 100, "latin1");
  h.write(`${size.toString(8).padStart(11, "0")}\0`, 124, "latin1");
  h.write("00000000000\0", 136, "latin1");
  h.write("        ", 148, "latin1");
  h.write(type, 156, "latin1");
  h.write(magic === "gnu" ? "ustar  \0" : "ustar\x0000", 257, "latin1");
  if (prefix) h.write(prefix, 345, "utf8");
  let sum = 0;
  for (const byte of h) sum += byte;
  h.write(`${sum.toString(8).padStart(6, "0")}\0 `, 148, "latin1");
  return h;
}
/** One entry: its header and its data padded to the block. */
const entry = (name, data, options) => {
  const bytes = Buffer.from(data);
  return [header(name, bytes.length, options), bytes, Buffer.alloc((512 - (bytes.length % 512)) % 512)];
};
const END = Buffer.alloc(1024);

describe("tarGzBytes and tarFiles", () => {
  it("write files that read back in order, byte for byte", () => {
    const files = [
      ["a/one.xml", Buffer.from("<A/>")],
      ["b/two.xml", Buffer.alloc(1300, 0x41)],
      ["empty.txt", Buffer.alloc(0)],
    ];
    const read = tarFiles(tarGzBytes(files));
    expect([...read.keys()]).toEqual(["a/one.xml", "b/two.xml", "empty.txt"]);
    expect(read.get("b/two.xml").equals(files[1][1])).toBe(true);
    expect(read.get("empty.txt").length).toBe(0);
  });

  it("give the same bytes for the same files", () => {
    const files = [["x.xml", Buffer.from("same")]];
    expect(tarGzBytes(files).equals(tarGzBytes(files))).toBe(true);
  });

  it("refuse a name twice and a name too long for a ustar header", () => {
    expect(() => tarGzBytes([["x", Buffer.alloc(1)], ["x", Buffer.alloc(1)]])).toThrow(/twice/);
    expect(() => tarGzBytes([["n".repeat(101), Buffer.alloc(1)]])).toThrow(/101 bytes/);
  });

  it("read GNU long names, pax paths and POSIX prefixes, and skip folders", () => {
    const long = `20261225-201430/legi/global/code_et_TNC_en_vigueur/code_en_vigueur/LEGI/TEXT/00/00/06/07/20/LEGITEXT000006072050/article/LEGI/ARTI/00/00/54/33/55/LEGIARTI000054335512.xml`;
    const tar = Buffer.concat([
      ...entry("legi/", "", { type: "5" }),
      ...entry("././@LongLink", `${long}\0`, { type: "L" }),
      ...entry(long.slice(0, 99), "<ARTICLE/>"),
      ...entry("PaxHeaders/x", `${String(" path=pax/very/long/name.xml\n".length + 2).padStart(2)} path=pax/very/long/name.xml\n`, { type: "x" }),
      ...entry("short-name", "pax"),
      ...entry("name.xml", "posix", { magic: "posix", prefix: "some/prefix" }),
      ...entry("gnu.xml", "gnu", { prefix: "not-a-prefix" }),
      END,
    ]);
    const files = tarFiles(gzipSync(tar));
    expect([...files.keys()]).toEqual([long, "pax/very/long/name.xml", "some/prefix/name.xml", "gnu.xml"]);
    expect(files.get(long).toString()).toBe("<ARTICLE/>");
  });

  it("throws on a header whose checksum fails", () => {
    const tar = Buffer.concat([...entry("a.xml", "x"), END]);
    tar[0] = "b".charCodeAt(0);
    expect(() => tarFiles(tar)).toThrow(/checksum/);
  });
});

describe("readTarGz", () => {
  // Bytes that do not compress, so that half the archive holds about half its files.
  let seed = 7;
  const noise = (length) => Buffer.from(Array.from({ length }, () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) >> 16) & 0xff));
  const files = Array.from({ length: 40 }, (_, i) => [`dir/${String(i).padStart(3, "0")}.xml`, noise(3000 + i * 37)]);
  const bytes = tarGzBytes(files);
  const file = join(tmp, "stock.tar.gz");
  writeFileSync(file, bytes);

  it("streams the files `want` accepts, with the file's SHA-256 and the count of all files", async () => {
    const seen = [];
    const result = await readTarGz(file, { want: (name) => name.endsWith("7.xml"), onEntry: (name, data) => seen.push([name, data.length]) });
    expect(result).toEqual({ sha256: createHash("sha256").update(bytes).digest("hex"), truncated: false, files: 40 });
    expect(seen).toEqual([
      ["dir/007.xml", 3000 + 7 * 37],
      ["dir/017.xml", 3000 + 17 * 37],
      ["dir/027.xml", 3000 + 27 * 37],
      ["dir/037.xml", 3000 + 37 * 37],
    ]);
  });

  it("throws on a truncated archive, or with `partial` keeps what it read", async () => {
    const cut = join(tmp, "cut.tar.gz");
    writeFileSync(cut, bytes.subarray(0, Math.floor(bytes.length / 2)));
    await expect(readTarGz(cut)).rejects.toThrow(/truncated/);
    const seen = [];
    const result = await readTarGz(cut, { partial: true, onEntry: (name) => seen.push(name) });
    expect(result.truncated).toBe(true);
    expect(result.sha256).toBe(null);
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.length).toBeLessThan(40);
  });

  it("passes on an error onEntry throws", async () => {
    await expect(readTarGz(file, { onEntry: () => { throw new Error("bad file"); } })).rejects.toThrow(/bad file/);
  });
});

describe("vendorArchive and loadVendored", () => {
  it("write the manifest first and read it back apart from the files, checking the SHA-256", () => {
    const file = join(tmp, "work", "legi.tar.gz");
    const { sha256 } = vendorArchive(file, { stock: "x.tar.gz", asOf: "2026-11-08" }, [["article/A.xml", Buffer.from("<A/>")]]);
    const { manifest, files } = loadVendored(file, sha256);
    expect(manifest).toEqual({ stock: "x.tar.gz", asOf: "2026-11-08" });
    expect([...files.keys()]).toEqual(["article/A.xml"]);
    expect(() => loadVendored(file, "0".repeat(64))).toThrow(/SHA-256/);
  });
});

describe("decodeXml", () => {
  it("decodes the XML entities, numeric references, and 128–159 as Windows-1252", () => {
    expect(decodeXml("a &amp; b &lt;c&gt; &quot;d&quot; &apos;e&apos; &#233;t&#xE9;")).toBe("a & b <c> \"d\" 'e' été");
    expect(decodeXml("l&#146;arr&#234;t&#133; &#156;uvre &#128;")).toBe("l\u2019arrêt\u2026 \u0153uvre \u20AC");
  });

  it("throws on an HTML entity and an undefined Windows-1252 reference", () => {
    expect(() => decodeXml("a&nbsp;b")).toThrow(/unknown entity/);
    expect(() => decodeXml("&#129;")).toThrow(/undefined/);
  });
});

describe("cleanText", () => {
  it("collapses blanks, keeps a no-break space where the source sets one, drops invisible marks", () => {
    expect(cleanText("  \tLe   Conseil\n constitutionnel  ")).toBe("Le Conseil constitutionnel");
    expect(cleanText("droits\u00A0 ; et \u202F\u00A0: «\u00A0oui\u00A0»")).toBe("droits\u00A0; et\u202F: «\u00A0oui\u00A0»");
    expect(cleanText("ré\u00ADpu\u200Bblique\u200E")).toBe("république");
  });

  it("throws on a character no text may hold, naming where", () => {
    expect(() => cleanText("l'adoption d'un texte\uFDD3 identique", "CONSTEXT1")).toThrow(/CONSTEXT1: the character U\+FDD3/);
    expect(() => cleanText("a\uFFFDb")).toThrow(/U\+FFFD/);
    expect(() => cleanText("a\u0085b")).toThrow(/U\+0085/);
  });
});

describe("contentLines", () => {
  it("makes each <br/> and paragraph a line, with no empty lines", () => {
    const html = "\n<br/>   Toute personne qui méconnaît les dispositions : <br/>\n<br/>1° Au paiement des impôts ; <br/>\n<br/>2° Le cas échéant, au remboursement.<br/>\n";
    expect(contentLines(html)).toEqual(["Toute personne qui méconnaît les dispositions :", "1° Au paiement des impôts ;", "2° Le cas échéant, au remboursement."]);
    expect(contentLines("<p>Pour la recherche : </p>\n<br/>\n<p>1° Les documents ;</p><p align=\"left\">2° Les devis.</p>")).toEqual(["Pour la recherche :", "1° Les documents ;", "2° Les devis."]);
  });

  it("keeps the words of formatting and links, and raises figures in <sup> and <sub>", () => {
    expect(contentLines('Le <font size="2"><b>1<sup>er</sup></b></font> alinéa de l\'<a href="x">article 3</a>, 10 m<sup>2</sup>, CO<sub>2</sub>')).toEqual(["Le 1er alinéa de l'article 3, 10 m\u00B2, CO\u2082"]);
  });

  it("keeps the line breaks of <pre> and decodes the text's references", () => {
    expect(contentLines("<pre>Ligne une\nLigne   deux</pre>Suite &#146;fin&#146;")).toEqual(["Ligne une", "Ligne deux", "Suite \u2019fin\u2019"]);
  });

  it("hands a table to the module's table option, cells closed where </td> is left out", () => {
    const html = "Avant :<table border=\"1\"><tbody><tr><td>Taux</td><td>Montant</td></tr><tr><td>1<sup>er</sup> <p>palier</p><td>10 &#128;</tr></tbody></table>Après.";
    expect(() => contentLines(html, { where: "LEGIARTI1" })).toThrow(/LEGIARTI1: a table of 2 rows/);
    const lines = contentLines(html, { table: (rows) => rows.map((row) => row.join(" : ")) });
    expect(lines).toEqual(["Avant :", "Taux : Montant", "1er palier : 10 \u20AC", "Après."]);
  });

  it("throws on an unknown tag and a stray <", () => {
    expect(() => contentLines("a <blink>b</blink>")).toThrow(/unknown tag <blink>/);
    expect(() => contentLines("a < b")).toThrow(/stray "<"/);
  });
});

describe("frenchDate and dilaCredit", () => {
  it("write a date as French does", () => {
    expect(frenchDate("1975-01-15")).toBe("15 janvier 1975");
    expect(frenchDate("20240301")).toBe("1er mars 2024");
    expect(() => frenchDate("2024-13-01")).toThrow(/bad date/);
  });

  it("credit the DILA with the base, the file, its date and its URL, not opening with Source", () => {
    expect(dilaCredit("LEGI", "Freemium_legi_global_20261108-140000.tar.gz")).toEqual({
      text: "DILA, base LEGI, fichier Freemium_legi_global_20261108-140000.tar.gz du 8 novembre 2026 (Licence Ouverte 2.0)",
      url: "https://echanges.dila.gouv.fr/OPENDATA/LEGI/Freemium_legi_global_20261108-140000.tar.gz",
    });
    expect(dilaCredit("CONSTIT", "Freemium_constit_global_20261108-140000.tar.gz").text).not.toMatch(/^Source/);
  });
});

const CONSTIT = resolve(ROOT, ".cache/dila/Freemium_constit_global_20261108-140000.tar.gz");
const DELTA = resolve(ROOT, ".cache/dila/legi-delta/LEGI_20261225-201430.tar.gz");

describe.skipIf(!existsSync(CONSTIT))("cached stocks: CONSTIT", () => {
  it("streams the whole stock, every decision's text reading but one with a lost character", async () => {
    let decisions = 0;
    const failures = [];
    const result = await readTarGz(CONSTIT, {
      want: (name) => name.endsWith(".xml"),
      onEntry: (name, data) => {
        decisions++;
        const content = /<BLOC_TEXTUEL>\s*<CONTENU>([\s\S]*?)<\/CONTENU>/.exec(data.toString("utf8"))?.[1] ?? "";
        try {
          contentLines(content, { where: name.split("/").at(-1) });
        } catch (error) {
          failures.push(error.message.slice(0, 50));
        }
      },
    });
    expect(result).toEqual({ sha256: "5b918b5a6648f8dbd18f00f4ee0b873b955b1fdb56fa240dbb8de3058a4d116f", truncated: false, files: 7423 });
    expect(decisions).toBe(7423);
    expect(failures).toEqual([expect.stringMatching(/the character U\+FDD3/)]);
    // The whole 13 MB stock takes about five seconds alone, more beside the other tests: past vitest's default limit.
  }, 60_000);
});

describe.skipIf(!existsSync(DELTA))("cached stocks: a LEGI increment", () => {
  it("reads the GNU long names of the DILA's deep paths", async () => {
    const names = [];
    const result = await readTarGz(DELTA, { want: (name) => name.includes("LEGIARTI000054335512"), onEntry: (name) => names.push(name) });
    expect(result.sha256).toBe("7a958da677a43de6901f2001ea97eaf1f9fac4d01623cbf0ee59ce95ecb6dabb");
    expect(names).toEqual(["20261225-201430/legi/global/code_et_TNC_en_vigueur/code_en_vigueur/LEGI/TEXT/00/00/06/07/20/LEGITEXT000006072050/article/LEGI/ARTI/00/00/54/33/55/LEGIARTI000054335512.xml"]);
  });
});

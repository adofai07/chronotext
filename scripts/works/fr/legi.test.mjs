// Tests for the LEGI reader, scripts/works/fr/_legi.mjs.
//
// The files here are shaped as the LEGI stock writes them (a code's struct, its sections, its article versions,
// trimmed of what the reader does not read), for a small code with two parts, an article in two versions, one not
// yet in force and one in a part not taken; the extraction suite packs them into a stock laid out as the DILA's,
// with the GNU long names its deep paths need. The "cached increment" suite reads a daily LEGI increment in
// .cache/dila when it is there, and is skipped otherwise.

import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { afterAll, describe, expect, it } from "vitest";
import { ROOT } from "../ko/_http.mjs";
import { loadVendored, readTarGz } from "./_dila.mjs";
import {
  FIRST_ITEM,
  ITEM,
  LEGI_EXTRACTS,
  articleLabel,
  extractLegi,
  itemLine,
  legiBlocks,
  legiNames,
  legiText,
  legiWork,
  parseArticle,
  parseSection,
  parseStruct,
  parseVersion,
} from "./_legi.mjs";

const tmp = mkdtempSync(join(tmpdir(), "fr-legi-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const CODE = "LEGITEXT000000000001";
const id = (kind, n) => `LEGI${kind}${String(n).padStart(12, "0")}`;
const XML = '<?xml version="1.0" encoding="UTF-8"?>\n';
/** The names of section and article n in a vendored archive. */
const S = (n) => legiNames.section(id("SCTA", n));
const A = (n) => legiNames.article(id("ARTI", n));

const sectionLink = (n, title, { debut = "2008-05-01", fin = "2999-01-01", niv = 1 } = {}) =>
  `<LIEN_SECTION_TA cid="${id("SCTA", n)}" debut="${debut}" etat="${fin === "2999-01-01" ? "VIGUEUR" : "ABROGE"}" fin="${fin}" id="${id("SCTA", n)}" niv="${niv}" url="/LEGI/SCTA/x.xml">${title}  </LIEN_SECTION_TA>`;
const articleLink = (n, num, { debut = "2008-05-01", fin = "2999-01-01" } = {}) =>
  `<LIEN_ART debut="${debut}" etat="VIGUEUR" fin="${fin}" id="${id("ARTI", n)}" num="${num}" origine="LEGI"/>`;

const struct = (text, links) =>
  `${XML}<TEXTELR>\n<META>\n<META_COMMUN>\n<ID>${text}</ID>\n<ANCIEN_ID>CX</ANCIEN_ID>\n<ORIGINE>LEGI</ORIGINE>\n<NATURE>CODE</NATURE>\n</META_COMMUN>\n</META>\n<VERSIONS>\n<VERSION etat="VIGUEUR">\n<LIEN_TXT debut="1973-01-03" fin="2999-01-01" id="${text}" num=""/>\n</VERSION>\n</VERSIONS>\n<STRUCT>\n${links.join("\n")}\n</STRUCT>\n</TEXTELR>\n`;
const version = (text, title, { visas = "", signataires = "" } = {}) =>
  `${XML}<TEXTE_VERSION>\n<META>\n<META_COMMUN>\n<ID>${text}</ID>\n<NATURE>CODE</NATURE>\n</META_COMMUN>\n<META_SPEC>\n<META_TEXTE_VERSION>\n<TITRE>${title}</TITRE>\n<TITREFULL>${title}</TITREFULL>\n<ETAT>VIGUEUR</ETAT>\n<DATE_DEBUT>1973-01-03</DATE_DEBUT>\n<DATE_FIN>2999-01-01</DATE_FIN>\n</META_TEXTE_VERSION>\n</META_SPEC>\n</META>\n<VISAS>\n${visas ? `<CONTENU>${visas}</CONTENU>` : "<CONTENU/>"}\n</VISAS>\n<SIGNATAIRES>\n${signataires ? `<CONTENU>${signataires}</CONTENU>` : "<CONTENU/>"}\n</SIGNATAIRES>\n</TEXTE_VERSION>\n`;
const section = (n, title, links) =>
  `${XML}<SECTION_TA>\n<ID>${id("SCTA", n)}</ID>\n<TITRE_TA>${title}</TITRE_TA>\n<STRUCTURE_TA>\n${links.join("\n")}\n</STRUCTURE_TA>\n<CONTEXTE>\n<TEXTE cid="${CODE}" nature="CODE">\n<TITRE_TXT c_titre_court="Code d'essai" debut="1973-01-03" fin="2999-01-01" id_txt="${CODE}">Code d'essai</TITRE_TXT>\n<TM>\n<TITRE_TM debut="2008-05-01" fin="2999-01-01" id="${id("SCTA", 1)}">Partie législative</TITRE_TM>\n</TM>\n</TEXTE>\n</CONTEXTE>\n</SECTION_TA>\n`;
const article = (n, num, content, { debut = "2008-05-01", fin = "2999-01-01", etat = "VIGUEUR" } = {}) =>
  `${XML}<ARTICLE>\n<META>\n<META_COMMUN>\n<ID>${id("ARTI", n)}</ID>\n<ANCIEN_ID/>\n<ORIGINE>LEGI</ORIGINE>\n<URL>article/LEGI/ARTI/x.xml</URL>\n<NATURE>Article</NATURE>\n</META_COMMUN>\n<META_SPEC>\n<META_ARTICLE>\n\n<NUM>${num}</NUM>\n\n<ETAT>${etat}</ETAT>\n\n<DATE_DEBUT>${debut}</DATE_DEBUT>\n<DATE_FIN>${fin}</DATE_FIN>\n\n<TYPE>AUTONOME</TYPE>\n</META_ARTICLE>\n</META_SPEC>\n</META>\n<VERSIONS>\n<VERSION etat="${etat}">\n<LIEN_ART debut="${debut}" etat="${etat}" fin="${fin}" id="${id("ARTI", n)}" num="${num}" origine="LEGI"/>\n</VERSION>\n</VERSIONS>\n<NOTA>\n<CONTENU>\n<p>Conformément à l'article 9 de la loi n° 2008-67, ces dispositions entrent en vigueur le 1er mai 2008.</p>\n</CONTENU>\n</NOTA>\n<BLOC_TEXTUEL>\n<CONTENU>\n${content}\n</CONTENU>\n</BLOC_TEXTUEL>\n<LIENS>\n<LIEN cidtexte="" id="" sens="source" typelien="CITATION">Loi 2008-67</LIEN>\n</LIENS>\n</ARTICLE>\n`;

/** The small code: its files by the names legiNames gives, as a vendored archive holds them. */
function codeFiles() {
  const files = new Map();
  const put = (name, xml) => files.set(name, Buffer.from(xml, "utf8"));
  put(legiNames.struct(CODE), struct(CODE, [sectionLink(1, "Partie législative"), sectionLink(2, "Partie réglementaire"), sectionLink(3, "Annexes", { debut: "1977-12-10", fin: "2008-05-01" })]));
  put(legiNames.version(CODE), version(CODE, "Code d'essai"));
  put(S(1), section(1, "Partie législative", [articleLink(1, "L1"), sectionLink(11, "Livre Ier : Dispositions générales", { niv: 2 }), sectionLink(12, "Livre II : Contrôle", { niv: 2 })]));
  put(S(11), section(11, "Livre Ier : Dispositions générales", [sectionLink(111, "Titre Ier : Champ d'application&#13;\n&#13;\n", { niv: 3 })]));
  put(
    S(111),
    section(111, "Titre Ier : Champ d'application", [
      articleLink(3, "L111-1", { debut: "2020-01-01" }),
      articleLink(2, "L111-1", { fin: "2020-01-01" }),
      articleLink(4, "L111-2", { debut: "2027-01-01" }),
      articleLink(5, "L111-3"),
    ]),
  );
  put(S(12), section(12, "Livre II : Contrôle", [articleLink(6, "L211-1")]));
  put(S(2), section(2, "Partie réglementaire", [articleLink(7, "R111-1")]));
  put(S(3), section(3, "Annexes", [articleLink(8, "Annexe", { debut: "1977-12-10", fin: "2008-05-01" })]));
  put(A(1), article(1, "L1", "<p>Le présent code régit les relations d&apos;essai.</p>"));
  put(A(2), article(2, "L111-1", "\n<br/>   L'ancienne rédaction.<br/>\n", { fin: "2020-01-01", etat: "MODIFIE" }));
  put(A(3), article(3, "L111-1", "\n<br/>Le présent livre s'applique :<br/>\n<br/>1° Aux employeurs ;<br/>\n<br/>2° Aux salariés.<br/>\n", { debut: "2020-01-01" }));
  put(A(4), article(4, "L111-2", "<p>Une rédaction à venir.</p>", { debut: "2027-01-01", etat: "VIGUEUR_DIFF" }));
  put(A(5), article(5, "L111-3", "<p>I.-Les dispositions du titre II s'appliquent.</p>\n<p>II. ― Elles s'appliquent aussi :</p><p>a) Aux agents ;</p>"));
  put(A(6), article(6, "L211-1", "<p>L'inspection du travail veille au respect du 1<sup>er</sup> alinéa.</p>"));
  put(A(7), article(7, "R111-1", "<p>Un décret.</p>"));
  put(A(8), article(8, "Annexe", "<p>Une annexe abrogée.</p>", { debut: "1977-12-10", fin: "2008-05-01", etat: "ABROGE" }));
  return files;
}

describe("parsing one file", () => {
  const files = codeFiles();
  const xml = (name) => files.get(name).toString("utf8");

  it("reads a struct's links in order, with their dates and the titles they give", () => {
    const { id: text, nature, links } = parseStruct(xml(legiNames.struct(CODE)));
    expect([text, nature]).toEqual([CODE, "CODE"]);
    expect(links.map((l) => [l.kind, l.id, l.title, l.debut, l.fin])).toEqual([
      ["section", id("SCTA", 1), "Partie législative", "2008-05-01", "2999-01-01"],
      ["section", id("SCTA", 2), "Partie réglementaire", "2008-05-01", "2999-01-01"],
      ["section", id("SCTA", 3), "Annexes", "1977-12-10", "2008-05-01"],
    ]);
  });

  it("reads a section's links, articles among sections, with a title's carriage returns collapsed", () => {
    expect(parseSection(xml(S(11))).links[0].title).toBe("Titre Ier : Champ d'application");
    const { title, links } = parseSection(xml(S(1)));
    expect(title).toBe("Partie législative");
    expect(links.map((l) => l.kind)).toEqual(["article", "section", "section"]);
    expect(links[0]).toMatchObject({ id: id("ARTI", 1), num: "L1" });
  });

  it("reads an article's number, state, dates and text, but not the DILA's note", () => {
    const a = parseArticle(xml(A(3)));
    expect(a).toMatchObject({ id: id("ARTI", 3), num: "L111-1", etat: "VIGUEUR", type: "AUTONOME", debut: "2020-01-01", fin: "2999-01-01" });
    expect(a.content).toContain("1° Aux employeurs");
    expect(a.content).not.toContain("Conformément");
  });

  it("applies the module's errata to an article's text, each having to match", () => {
    const errata = { [id("ARTI", 1)]: [["d&apos;essai", "d&apos;épreuve"]] };
    expect(parseArticle(xml(A(1)), { errata }).content).toContain("d&apos;épreuve");
    expect(() => parseArticle(xml(A(1)), { errata: { [id("ARTI", 1)]: [["absent", "x"]] } })).toThrow(/found 0 time/);
  });

  it("reads a text's version: its title, visas and signatures", () => {
    const v = parseVersion(version(CODE, "Constitution du 4 octobre 1958", { visas: "Le Gouvernement de la République a proposé,<br/>Le peuple français a adopté,", signataires: "René COTY" }));
    expect(v).toMatchObject({ id: CODE, title: "Constitution du 4 octobre 1958", visas: "Le Gouvernement de la République a proposé,<br/>Le peuple français a adopté,", signataires: "René COTY" });
  });

  it("refuses a file of another kind", () => {
    expect(() => parseArticle(xml(S(1)))).toThrow(/not an article file/);
    expect(() => parseSection(xml(legiNames.struct(CODE)))).toThrow(/not a section file/);
  });
});

describe("legiText", () => {
  it("reads the parts named, through the links in force on the day, each article in its version then", () => {
    const text = legiText(codeFiles(), { text: CODE, asOf: "2026-11-08", parts: ["Partie législative"] });
    expect(text.title).toBe("Code d'essai");
    expect(text.articles.map((a) => [a.id, a.label, a.path.map((s) => s.title)])).toEqual([
      [id("ARTI", 1), "Article L1", ["Partie législative"]],
      [id("ARTI", 3), "Article L111-1", ["Partie législative", "Livre Ier : Dispositions générales", "Titre Ier : Champ d'application"]],
      [id("ARTI", 5), "Article L111-3", ["Partie législative", "Livre Ier : Dispositions générales", "Titre Ier : Champ d'application"]],
      [id("ARTI", 6), "Article L211-1", ["Partie législative", "Livre II : Contrôle"]],
    ]);
    expect(text.articles[1].lines).toEqual(["Le présent livre s'applique :", "1° Aux employeurs ;", "2° Aux salariés."]);
    expect(text.articles[2].lines).toEqual(["I. – Les dispositions du titre II s'appliquent.", "II. – Elles s'appliquent aussi :", "a) Aux agents ;"]);
    expect(text.articles[3].lines).toEqual(["L'inspection du travail veille au respect du 1er alinéa."]);
    expect(text.sections).toEqual([id("SCTA", 1), id("SCTA", 11), id("SCTA", 111), id("SCTA", 12)]);
  });

  it("reads an earlier day's text: the article's former version, and every part then in force", () => {
    const text = legiText(codeFiles(), { text: CODE, asOf: "2015-06-30" });
    expect(text.articles.map((a) => a.id)).toEqual([id("ARTI", 1), id("ARTI", 2), id("ARTI", 5), id("ARTI", 6), id("ARTI", 7)]);
    expect(text.articles[1].lines).toEqual(["L'ancienne rédaction."]);
  });

  it("throws on a part not in force, naming the parts there are", () => {
    expect(() => legiText(codeFiles(), { text: CODE, asOf: "2026-11-08", parts: ["Annexes"] })).toThrow(/no part "Annexes" in force on 2026-11-08 \(it has "Partie législative", "Partie réglementaire"\)/);
  });

  it("labels an article with no article number only as the module says", () => {
    expect(() => legiText(codeFiles(), { text: CODE, asOf: "2000-01-01" })).toThrow(/no label for the article number "Annexe"/);
    const text = legiText(codeFiles(), { text: CODE, asOf: "2000-01-01", labels: { Annexe: "Annexe" } });
    expect(text.articles.map((a) => a.label)).toEqual(["Annexe"]);
  });

  it("leaves a table to the module's table option, and with content: false only walks the tree", () => {
    const files = codeFiles();
    files.set(A(6), Buffer.from(article(6, "L211-1", "<p>Les taux sont :</p><table><tr><td>Premier</td><td>10 %</td></tr></table>")));
    const options = { text: CODE, asOf: "2026-11-08", parts: ["Partie législative"] };
    expect(() => legiText(files, options)).toThrow(/LEGIARTI000000000006: a table of 1 rows/);
    expect(legiText(files, { ...options, table: (rows) => rows.map((row) => row.join(" : ")) }).articles[3].lines).toEqual(["Les taux sont :", "Premier : 10 %"]);
    const tree = legiText(files, { ...options, content: false });
    expect(tree.articles.map((a) => [a.num, a.table, a.lines])).toEqual([
      ["L1", false, undefined],
      ["L111-1", false, undefined],
      ["L111-3", false, undefined],
      ["L211-1", true, undefined],
    ]);
  });

  it("throws on a missing file, a version whose own dates disagree with its link, and a number twice", () => {
    const files = codeFiles();
    files.delete(A(6));
    expect(() => legiText(files, { text: CODE, asOf: "2026-11-08" })).toThrow(new RegExp(`article/${id("ARTI", 6)}.xml is missing`));
    const wrong = codeFiles();
    wrong.set(A(6), Buffer.from(article(6, "L211-1", "<p>x</p>", { fin: "2026-01-01" })));
    expect(() => legiText(wrong, { text: CODE, asOf: "2026-11-08" })).toThrow(/linked as in force on 2026-11-08, but the version's own dates are 2008-05-01 to 2026-01-01/);
    const twice = codeFiles();
    twice.set(A(6), Buffer.from(article(6, "L1", "<p>x</p>")));
    expect(() => legiText(twice, { text: CODE, asOf: "2026-11-08" })).toThrow(/the number L1 is also/);
  });
});

describe("legiBlocks", () => {
  it("sets each heading once, before the first article under it, and the article's label after them", () => {
    const { articles } = legiText(codeFiles(), { text: CODE, asOf: "2026-11-08", parts: ["Partie législative"] });
    expect(legiBlocks(articles, { depth: 1 }).map(({ section, headings }) => [section, headings])).toEqual([
      [["Partie législative"], ["Article L1"]],
      [["Partie législative"], ["Livre Ier : Dispositions générales", "Titre Ier : Champ d'application", "Article L111-1"]],
      [["Partie législative"], ["Article L111-3"]],
      [["Partie législative"], ["Livre II : Contrôle", "Article L211-1"]],
    ]);
    expect(legiBlocks(articles, { depth: 2 })[3]).toMatchObject({ section: ["Partie législative", "Livre II : Contrôle"], headings: ["Article L211-1"] });
  });

  it("throws on an article with no text", () => {
    expect(() => legiBlocks([{ id: "X", label: "Article 1", path: [], lines: [] }])).toThrow(/no text/);
  });
});

describe("labels and items", () => {
  it("labels the codes' article numbers", () => {
    expect(["L121-1", "R*15-33-29-1", "LO121-1", "D1", "A1-2", "1240", "2 bis"].map((n) => articleLabel(n))).toEqual([
      "Article L121-1",
      "Article R*15-33-29-1",
      "Article LO121-1",
      "Article D1",
      "Article A1-2",
      "Article 1240",
      "Article 2 bis",
    ]);
    expect(articleLabel("PREAMBULE", { PREAMBULE: "Préambule" })).toBe("Préambule");
    expect(() => articleLabel("Annexe II")).toThrow(/no label/);
  });

  it("sets every form of a roman or capital item's dash as the Journal officiel does", () => {
    expect(["I.-Le", "II. - Les", "III. ― La", "IV.- Un", "V. – Le", "II bis.-Les", "A.-Par", "I.-1. Le"].map(itemLine)).toEqual(["I. – Le", "II. – Les", "III. – La", "IV. – Un", "V. – Le", "II bis. – Les", "A. – Par", "I. – 1. Le"]);
    expect(["I. à III. – Supprimés", "c.-à-d. ceci", "Le présent code"].map(itemLine)).toEqual(["I. à III. – Supprimés", "c.-à-d. ceci", "Le présent code"]);
  });

  it("knows the items of a list and the first one", () => {
    const items = ["1° Aux employeurs", "2° bis Les autres", "a) Aux agents", "aa) Les uns", "b bis) Les autres", "I. – Les dispositions", "II bis. – Elles", "A. – Par", "1. Le", "- Les uns", "• Les autres"];
    expect(items.filter((line) => ITEM.test(line))).toEqual(items);
    expect(["Le présent code", "Article 1", "L. 121-1 dispose", "1er janvier"].filter((line) => ITEM.test(line))).toEqual([]);
    expect(["1° A", "a) A", "I. – A", "A. – A", "1. A", "2° A", "b) A", "II. – A"].filter((line) => FIRST_ITEM.test(line))).toEqual(["1° A", "a) A", "I. – A", "A. – A", "1. A"]);
    // As French spacing leaves them: a no-break space after the en dash.
    expect(["I. –\u00A0Les", "II bis. –\u00A0Les", "A. –\u00A0Les"].filter((line) => ITEM.test(line))).toHaveLength(3);
    expect(["I. –\u00A0Les", "A. –\u00A0Les", "II. –\u00A0Les"].filter((line) => FIRST_ITEM.test(line))).toEqual(["I. –\u00A0Les", "A. –\u00A0Les"]);
    expect(ITEM.global || FIRST_ITEM.global).toBe(false);
  });
});

// ── Extraction from a stock laid out as the DILA's ───────────────────────────

/** A raw GNU tar entry, with a long-name entry before it where the name passes 100 bytes. */
function gnuEntry(name, data) {
  const head = (n, size, type) => {
    const h = Buffer.alloc(512);
    h.write(n.slice(0, 100), 0, "utf8");
    h.write("0000644\0", 100, "latin1");
    h.write(`${size.toString(8).padStart(11, "0")}\0`, 124, "latin1");
    h.write("00000000000\0", 136, "latin1");
    h.write("        ", 148, "latin1");
    h.write(type, 156, "latin1");
    h.write("ustar  \0", 257, "latin1");
    let sum = 0;
    for (const byte of h) sum += byte;
    h.write(`${sum.toString(8).padStart(6, "0")}\0 `, 148, "latin1");
    return h;
  };
  const pad = (n) => Buffer.alloc((512 - (n % 512)) % 512);
  const parts = [];
  if (Buffer.byteLength(name) > 100) {
    const long = Buffer.from(`${name}\0`);
    parts.push(head("././@LongLink", long.length, "L"), long, pad(long.length));
  }
  parts.push(head(name, data.length, "0"), data, pad(data.length));
  return parts;
}

const CONSTITUTION = "LEGITEXT000000000002";
const JORF = "JORFTEXT000000000003";

/** A stock: the code under code_en_vigueur, a constitution under the JORFTEXT of its publication, another text. */
function stockBytes() {
  const codeDir = `legi/global/code_et_TNC_en_vigueur/code_en_vigueur/LEGI/TEXT/00/00/00/00/00/${CODE}`;
  const deep = (name) => {
    const [kind, file] = name.split(/\/(?=[^/]+$)/);
    const fileId = file.replace(".xml", "");
    if (kind === "article") return `article/LEGI/ARTI/00/00/00/00/00/${file}`;
    if (kind === "section_ta") return `section_ta/LEGI/SCTA/00/00/00/00/00/${file}`;
    return `${kind}/${fileId}.xml`;
  };
  const parts = [];
  for (const [name, data] of codeFiles()) parts.push(...gnuEntry(`${codeDir}/${deep(name)}`, data));
  const tncDir = `legi/global/code_et_TNC_en_vigueur/TNC_en_vigueur/JORF/TEXT/00/00/00/00/00/${JORF}`;
  parts.push(
    ...gnuEntry(`${tncDir}/article/LEGI/ARTI/00/00/00/00/00/${id("ARTI", 21)}.xml`, Buffer.from(article(21, "1", "<p>La France est une République indivisible.</p>"))),
    ...gnuEntry(`${tncDir}/texte/struct/${CONSTITUTION}.xml`, Buffer.from(struct(CONSTITUTION, [articleLink(21, "1", { debut: "1958-10-05" })]))),
    ...gnuEntry(`${tncDir}/texte/version/${CONSTITUTION}.xml`, Buffer.from(version(CONSTITUTION, "Constitution du 4 octobre 1958"))),
    ...gnuEntry(`legi/global/code_et_TNC_en_vigueur/code_en_vigueur/LEGI/TEXT/00/00/00/00/09/LEGITEXT000000000009/article/LEGI/ARTI/${id("ARTI", 99)}.xml`, Buffer.from(article(99, "L9", "<p>Un autre code.</p>"))),
    Buffer.alloc(1024),
  );
  return gzipSync(Buffer.concat(parts));
}

describe("extractLegi and legiWork", () => {
  const stock = join(tmp, "Freemium_legi_global_20261108-140000.tar.gz");
  writeFileSync(stock, stockBytes());
  const outDir = join(tmp, "sources");
  const extracts = [
    { work: "code-d-essai", text: CODE, parts: ["Partie législative"] },
    { work: "constitution-d-essai", text: CONSTITUTION, dir: JORF },
  ];
  const run = extractLegi(stock, extracts, { asOf: "2026-11-08", outDir });

  it("vendors, for each text, only the files it reads on the day, after a manifest naming the stock", async () => {
    const [code, constitution] = await run;
    expect(code).toMatchObject({ work: "code-d-essai", file: join(outDir, "code-d-essai", `legi-${CODE}.tar.gz`), sections: 4, articles: 4 });
    const { manifest, files } = loadVendored(code.file, code.sha256);
    expect(manifest).toMatchObject({ base: "LEGI", stock: "Freemium_legi_global_20261108-140000.tar.gz", asOf: "2026-11-08", text: CODE, dir: CODE, parts: ["Partie législative"], title: "Code d'essai", sections: 4, articles: 4 });
    expect(manifest.stockSha256).toMatch(/^[0-9a-f]{64}$/);
    expect([...files.keys()]).toEqual([
      legiNames.struct(CODE),
      legiNames.version(CODE),
      S(1),
      S(11),
      S(111),
      S(12),
      A(1),
      A(3),
      A(5),
      A(6),
    ]);
    expect(constitution).toMatchObject({ work: "constitution-d-essai", sections: 0, articles: 1 });
  });

  it("gives back, through legiWork, the text legiText reads from all the files", async () => {
    const [code, constitution] = await run;
    const options = { text: CODE, asOf: "2026-11-08", parts: ["Partie législative"] };
    expect(legiWork(code.file, code.sha256, options).articles).toEqual(legiText(codeFiles(), options).articles);
    const read = legiWork(constitution.file, constitution.sha256, { text: CONSTITUTION, asOf: "2026-11-08" });
    expect(read).toMatchObject({ title: "Constitution du 4 octobre 1958", articles: [{ label: "Article 1", lines: ["La France est une République indivisible."], path: [] }] });
  });

  it("refuses an archive taken for another day or other parts, or with another digest", async () => {
    const [code] = await run;
    expect(() => legiWork(code.file, code.sha256, { text: CODE, asOf: "2026-11-08" })).toThrow(/not .* \(parts null\)/);
    expect(() => legiWork(code.file, code.sha256, { text: CODE, asOf: "2026-12-01", parts: ["Partie législative"] })).toThrow(/on 2026-11-08/);
    expect(() => legiWork(code.file, "0".repeat(64), { text: CODE, parts: ["Partie législative"] })).toThrow(/SHA-256/);
  });

  it("throws on a text the stock does not hold, and on a stock with another SHA-256", async () => {
    await expect(extractLegi(stock, [{ work: "x", text: "LEGITEXT000000000007" }], { outDir })).rejects.toThrow(/no struct file for LEGITEXT000000000007/);
    await expect(extractLegi(stock, extracts, { outDir, stockSha256: "0".repeat(64) })).rejects.toThrow(/SHA-256/);
  });

  it("names the LEGI texts the French works take, in their folders", () => {
    expect(LEGI_EXTRACTS.map((e) => [e.work, e.text, e.parts ?? null])).toEqual([
      ["code-de-procedure-penale", "LEGITEXT000006071154", ["Partie législative"]],
      ["code-penal", "LEGITEXT000006070719", null],
      ["code-de-procedure-civile", "LEGITEXT000006070716", null],
      ["code-du-travail", "LEGITEXT000006072050", ["Partie législative"]],
      ["constitution-de-1958", "LEGITEXT000006071192", null],
      ["constitution-de-1958", "LEGITEXT000006071194", null],
    ]);
  });
});

const DELTA = resolve(ROOT, ".cache/dila/legi-delta/LEGI_20261225-201430.tar.gz");

describe.skipIf(!existsSync(DELTA))("cached increment: LEGI_20261225-201430", () => {
  it("parses every struct, section and article of the Code du travail it holds", async () => {
    const kinds = {};
    const read = {};
    await readTarGz(DELTA, {
      want: (name) => name.includes("/LEGITEXT000006072050/"),
      onEntry: (name, data) => {
        const xml = data.toString("utf8");
        const kind = name.includes("/article/") ? "article" : name.includes("/section_ta/") ? "section" : name.includes("/struct/") ? "struct" : "version";
        kinds[kind] = (kinds[kind] ?? 0) + 1;
        const parsed = { article: parseArticle, section: parseSection, struct: parseStruct, version: parseVersion }[kind](xml);
        read[`${kind} ${parsed.id}`] = parsed;
      },
    });
    expect(kinds).toEqual({ article: 6, section: 8, struct: 1, version: 1 });
    expect(read["struct LEGITEXT000006072050"].links.map((l) => l.title)).toEqual([
      "Partie législative",
      "Partie réglementaire",
      "Partie législative ancienne",
      "Partie réglementaire ancienne - Décrets en Conseil d'Etat",
      "Partie réglementaire ancienne - Décrets simples",
      "Annexes",
    ]);
    expect(read["section LEGISCTA000006112874"].links[0].title).toBe("Chapitre préliminaire : Dialogue social.");
    expect(read["article LEGIARTI000054335512"]).toMatchObject({ num: "L8222-1-1", etat: "VIGUEUR", debut: "2026-12-26", fin: "2999-01-01" });
  });
});

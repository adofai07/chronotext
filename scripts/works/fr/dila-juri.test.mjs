// Tests for the CONSTIT and CASS reader, scripts/works/fr/_dila-juri.mjs.
//
// The decisions here are shaped as the stocks write them (trimmed): a Conseil constitutionnel decision with its
// referral and observations, the same decision under a second CONSTEXT id as the base holds some, and a Cour de
// cassation judgment with its headnote. The "cached stocks" suite reads the CONSTIT stock in .cache/dila when it is
// there, and is skipped otherwise.

import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { ROOT } from "../ko/_http.mjs";
import { tarGzBytes } from "./_dila.mjs";
import { CONSTIT_STOCK, decisionLabel, decisionMeta, dedupeDecisions, extractDecisions, loadDecisions, parseDecision, scanDecisions } from "./_dila-juri.mjs";

const tmp = mkdtempSync(join(tmpdir(), "fr-juri-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const constit = (id, { ancienId = "", ecli = "ECLI:FR:CC:1975:74.54.DC", body = "Le Conseil constitutionnel,<br/>Saisi le 20 décembre 1974, par MM. Jean Foyer et autres, dans les conditions prévues à l'article 61 de la Constitution, du texte de la loi relative à l'interruption volontaire de la grossesse,<br/>Décide :<br/>Article premier. - Les dispositions de la loi relative à l'interruption volontaire de la grossesse, déférée au Conseil constitutionnel, ne sont pas contraires à la Constitution." } = {}) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<TEXTE_JURI_CONSTIT>
<META>
<META_COMMUN>
<ID>${id}</ID>
${ancienId ? `<ANCIEN_ID>${ancienId}</ANCIEN_ID>` : "<ANCIEN_ID/>"}
<ORIGINE>CONSTIT</ORIGINE>
<URL>texte/juri/constit/CONS/TEXT/00/00/17/66/56/${id}.xml</URL>
<NATURE>DC</NATURE>
</META_COMMUN>
<META_SPEC>
<META_JURI>
<TITRE>Loi relative à l'interruption volontaire de la grossesse </TITRE>
<DATE_DEC>1975-01-15</DATE_DEC>
<JURIDICTION>Conseil constitutionnel</JURIDICTION>
<NUMERO>74-54</NUMERO>
<SOLUTION>Conformité</SOLUTION>
</META_JURI>
<META_JURI_CONSTIT>
<NOR/>
<NATURE_QUALIFIEE>DC04</NATURE_QUALIFIEE>
<LOI_DEF date="1975-01-17" nor="SUPPRIME" num="75-17">Loi relative à l'interruption volontaire de la grossesse</LOI_DEF>
<TITRE_JO>Journal officiel du 16 janvier 1975, page 671</TITRE_JO>
<URL_CC>http://www.conseil-constitutionnel.fr/decision/1975/7454DC.htm</URL_CC>



<ECLI>${ecli}</ECLI>
</META_JURI_CONSTIT>
</META_SPEC>
</META>
<TEXTE>
<BLOC_TEXTUEL>
<CONTENU>${body}</CONTENU>
</BLOC_TEXTUEL>
<SAISINES>
<CONTENU>Monsieur le Président, nous avons l'honneur de déférer au Conseil constitutionnel…</CONTENU>
</SAISINES>
<OBSERVATIONS>
<CONTENU/>
</OBSERVATIONS>
</TEXTE>
</TEXTE_JURI_CONSTIT>
`;

const CASS = `<?xml version="1.0" encoding="UTF-8"?>
<TEXTE_JURI_JUDI>
<META>
<META_COMMUN>
<ID>JURITEXT000006994625</ID>
<ANCIEN_ID>CXCXMX1975X05X0MX00004X000</ANCIEN_ID>
<ORIGINE>JURI</ORIGINE>
<URL>texte/juri/judi/JURI/TEXT/00/00/06/99/46/JURITEXT000006994625.xml</URL>
<NATURE>ARRET</NATURE>
</META_COMMUN>
<META_SPEC>
<META_JURI>
<TITRE>Cour de Cassation, Chambre mixte, du 24 mai 1975, 73-13.556, Publié au bulletin</TITRE>
<DATE_DEC>1975-05-24</DATE_DEC>
<JURIDICTION>Cour de cassation</JURIDICTION>
<NUMERO>73-13556</NUMERO>
<SOLUTION>Rejet</SOLUTION>
</META_JURI>
<META_JURI_JUDI>
<NUMEROS_AFFAIRES>
<NUMERO_AFFAIRE>73-13.556</NUMERO_AFFAIRE>
</NUMEROS_AFFAIRES>
<PUBLI_BULL publie="oui">Bulletin des arrêts Cour de Cassation Chambre mixte N. 4 P. 6</PUBLI_BULL>
<FORMATION>CHAMBRE_MIXTE</FORMATION>

<FORM_DEC_ATT>Cour d'appel Paris 1973-07-07</FORM_DEC_ATT>
<DATE_DEC_ATT>1973-07-07</DATE_DEC_ATT>
</META_JURI_JUDI>
</META_SPEC>
</META>
<TEXTE>
<BLOC_TEXTUEL>
<CONTENU>SUR LE PREMIER MOYEN, PRIS EN SES DEUX BRANCHES :<br/>
<br/>
 ATTENDU QU&#146;IL RESULTE DES ENONCIATIONS DE L&#146;ARRET DEFERE &#133;<br/>
\t PAR CES MOTIFS : REJETTE LE POURVOI.<br/>
</CONTENU>
</BLOC_TEXTUEL>
<SOMMAIRE>
<SCT ID="1A" TYPE="PRINCIPAL">CONSTITUTION - Traité - Primauté.</SCT>
<ANA ID="1A">Le traité du 25 mars 1957 a une autorité supérieure à celle de la loi.</ANA>
</SOMMAIRE>
<CITATION_JP/>
</TEXTE>
</TEXTE_JURI_JUDI>
`;

const FIRST = "CONSTEXT000017665674";
const SECOND = "CONSTEXT000049184150";

describe("parseDecision", () => {
  it("reads a Conseil constitutionnel decision's metadata and its text alone", () => {
    const d = parseDecision(constit(FIRST, { ancienId: "CCO75DC04054" }));
    expect(d).toMatchObject({
      id: FIRST,
      ancienId: "CCO75DC04054",
      base: "CONSTIT",
      nature: "DC",
      title: "Loi relative à l'interruption volontaire de la grossesse",
      date: "1975-01-15",
      court: "Conseil constitutionnel",
      number: "74-54",
      solution: "Conformité",
      ecli: "ECLI:FR:CC:1975:74.54.DC",
      urlCc: "http://www.conseil-constitutionnel.fr/decision/1975/7454DC.htm",
      journal: "Journal officiel du 16 janvier 1975, page 671",
    });
    expect(d.lines).toHaveLength(4);
    expect(d.lines[0]).toBe("Le Conseil constitutionnel,");
    expect(d.lines.join(" ")).not.toContain("Monsieur le Président");
  });

  it("reads a Cour de cassation judgment: chamber, case numbers, Bulletin, its text without the headnote", () => {
    const d = parseDecision(CASS);
    expect(d).toMatchObject({ id: "JURITEXT000006994625", base: "CASS", nature: "ARRET", formation: "CHAMBRE_MIXTE", cases: ["73-13.556"], bulletin: "Bulletin des arrêts Cour de Cassation Chambre mixte N. 4 P. 6", appealed: "Cour d'appel Paris 1973-07-07", ecli: "" });
    expect(d.lines).toEqual(["SUR LE PREMIER MOYEN, PRIS EN SES DEUX BRANCHES :", "ATTENDU QU\u2019IL RESULTE DES ENONCIATIONS DE L\u2019ARRET DEFERE \u2026", "PAR CES MOTIFS : REJETTE LE POURVOI."]);
    expect(d.lines.join(" ")).not.toContain("Primauté");
  });

  it("applies the module's errata to the text, and throws on a character the record lost", () => {
    const xml = constit(FIRST, { body: "l'adoption d'un texte\uFDD3 identique" });
    expect(() => parseDecision(xml)).toThrow(/CONSTEXT000017665674: the character U\+FDD3/);
    expect(parseDecision(xml, { errata: { [FIRST]: [["texte\uFDD3", "texte"]] } }).lines).toEqual(["l'adoption d'un texte identique"]);
  });

  it("refuses a file that is not a decision", () => {
    expect(() => decisionMeta('<?xml version="1.0"?>\n<ARTICLE><ID>LEGIARTI000000000001</ID></ARTICLE>')).toThrow(/not a CONSTIT or CASS decision/);
  });

  it("labels a Conseil decision as the Conseil cites it", () => {
    expect(decisionLabel(parseDecision(constit(FIRST)))).toBe("Décision n°\u00A074-54 DC du 15 janvier 1975");
    expect(() => decisionLabel(parseDecision(CASS))).toThrow(/not a numbered CONSTIT decision/);
  });
});

describe("dedupeDecisions", () => {
  const first = parseDecision(constit(FIRST, { ancienId: "CCO75DC04054" }));
  const second = parseDecision(constit(SECOND, { ecli: "ECLI:FR:CC:1975:1974.54.DC" }));

  it("keeps the record the base began with where the texts are the same", () => {
    const { decisions, dropped } = dedupeDecisions([second, first, parseDecision(CASS)]);
    expect(decisions.map((d) => d.id)).toEqual([FIRST, "JURITEXT000006994625"]);
    expect(dropped).toEqual([{ key: "CONSTIT DC 74-54 1975-01-15", kept: FIRST, dropped: SECOND }]);
  });

  it("throws where the texts differ, unless the module names the one to keep", () => {
    const other = parseDecision(constit(SECOND, { body: "Un autre texte." }));
    expect(() => dedupeDecisions([first, other])).toThrow(/different texts \(CONSTEXT000017665674, CONSTEXT000049184150\)/);
    expect(dedupeDecisions([first, other], { prefer: { "CONSTIT DC 74-54 1975-01-15": SECOND } }).decisions.map((d) => d.id)).toEqual([SECOND]);
  });

  it("never merges two decisions without a number", () => {
    const a = { ...parseDecision(CASS), id: "JURITEXT000000000001", cases: [] };
    const b = { ...a, id: "JURITEXT000000000002" };
    expect(dedupeDecisions([a, b]).decisions).toHaveLength(2);
  });
});

describe("scanDecisions, extractDecisions and loadDecisions", () => {
  // A stock laid out as CONSTIT's (constit/global/CONS/TEXT/…), names short enough for a plain ustar header.
  const stock = join(tmp, "constit.tar.gz");
  writeFileSync(
    stock,
    tarGzBytes([
      [`constit/global/CONS/TEXT/00/00/17/66/56/${FIRST}.xml`, Buffer.from(constit(FIRST, { ancienId: "CCO75DC04054" }))],
      [`constit/global/CONS/TEXT/00/00/49/18/41/${SECOND}.xml`, Buffer.from(constit(SECOND))],
      ["constit/global/CONS/TEXT/00/00/06/99/46/JURITEXT000006994625.xml", Buffer.from(CASS)],
    ]),
  );

  it("scans a stock's decisions by their metadata", async () => {
    const { decisions, truncated, files } = await scanDecisions(stock, { want: (meta) => meta.number === "74-54" });
    expect(decisions.map((d) => d.id)).toEqual([FIRST, SECOND]);
    expect([truncated, files]).toEqual([false, 3]);
  });

  it("vendors the decisions named, in that order, and reads them back", async () => {
    const file = join(tmp, "sources", "decisions", "constit.tar.gz");
    const { sha256 } = await extractDecisions(stock, [SECOND, FIRST], file);
    const decisions = loadDecisions(file, sha256);
    expect(decisions.map((d) => d.id)).toEqual([SECOND, FIRST]);
    expect(decisions[1].lines[0]).toBe("Le Conseil constitutionnel,");
    expect(() => loadDecisions(file, "0".repeat(64))).toThrow(/SHA-256/);
  });

  it("throws on a decision the stock lacks, and on a stock with another SHA-256", async () => {
    await expect(extractDecisions(stock, ["CONSTEXT000000000009"], join(tmp, "x.tar.gz"))).rejects.toThrow(/no CONSTEXT000000000009/);
    await expect(extractDecisions(stock, [FIRST], join(tmp, "x.tar.gz"), { stockSha256: "0".repeat(64) })).rejects.toThrow(/SHA-256/);
  });
});

const CONSTIT = resolve(ROOT, ".cache/dila", CONSTIT_STOCK.file);
/** The eighteen decisions of the Conseil constitutionnel the French corpus takes, by number. */
const LANDMARKS = ["62-20", "71-44", "74-54", "81-132", "84-181", "85-197", "92-308", "93-325", "94-343/344", "99-412", "99-419", "2004-505", "2010-1", "2010-14/22", "2013-669", "2018-717/718", "2023-849", "2023-863"];

describe.skipIf(!existsSync(CONSTIT))("cached stocks: CONSTIT", () => {
  it("holds the corpus's eighteen decisions once each, after the twice-held ones are deduplicated", async () => {
    const { decisions, sha256 } = await scanDecisions(CONSTIT, { want: (meta) => LANDMARKS.includes(meta.number) && ["DC", "QPC"].includes(meta.nature) });
    expect(sha256).toBe(CONSTIT_STOCK.sha256);
    const { decisions: unique, dropped } = dedupeDecisions(decisions);
    expect(unique.map((d) => d.number).sort()).toEqual([...LANDMARKS].sort());
    expect(dropped.map((d) => [d.kept, d.dropped]).sort()).toEqual([
      ["CONSTEXT000017665674", "CONSTEXT000049184150"],
      ["CONSTEXT000017667969", "CONSTEXT000052372181"],
    ]);
    const ivg = unique.find((d) => d.number === "74-54");
    expect(decisionLabel(ivg)).toBe("Décision n°\u00A074-54 DC du 15 janvier 1975");
    expect(ivg.lines[0]).toBe("Le Conseil constitutionnel,");
    // Scanning the whole 13 MB stock takes about five seconds alone, more beside the other tests.
  }, 60_000);
});

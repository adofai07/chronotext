// Tests for the Bundesverfassungsgericht reader, scripts/works/de/_bverfg.mjs.
//
// The pages are small ones shaped as the court's are: rows of a margin (the Randnummer) and the text, wrapped in
// <div class="absatz"> on most pages and bare on the older ones, with the Leitsätze, the Rubrum (parties, judges, the
// formula), the Tenor, the Gründe, the signatures and a dissent, then the panels outside the decision. The nine
// vendored decisions are read too, checked against what they hold.

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { DECISIONS, decisionBlocks, decisionHtml, decisionParts } from "./_bverfg.mjs";

const tmp = mkdtempSync(join(tmpdir(), "de-bverfg-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

/** A row as the court sets one: the margin and the text, in a <div class="absatz"> unless `bare`. */
const row = (rn, inner, bare = false) => {
  const cells = `<div class="rechts">${rn ? `<p class="--link"><a name="abs${rn}" title="Absatz">${rn} </a></p>` : " "}</div><div class="links">${inner}</div>`;
  return bare ? cells : `<div class="absatz">${cells}</div>`;
};

const PAGE = `<html><body><nav><a href="#content">Inhalt</a></nav><main><div class="entscheidung"><div class="text showAdler"><div>
${row(null, '<p class="lszb"><span>Leitsätze </span></p>')}
${row(null, '<p class="lsz"><span>- 1 BvR 1/99 - </span></p>')}
${row(null, '<ol class="ls" start="1"><li class="auto" data-aufz="1. ">Erster Leitsatz.</li></ol>')}
${row(null, '<p class="az1"><p><span><strong>BUNDESVERFASSUNGSGERICHT </strong></span></p></p>')}
${row(null, '<h1 class="p--heading-0"><span><strong>IM NAMEN DES VOLKES </strong></span></h1>')}
${row(null, '<table class="vb"><tbody><tr><td class="vb1"> </td><td class="vb2">des Herrn F…, </td></tr></tbody></table>')}
${row(null, '<p class="rr1"><span>hat das Bundesverfassungsgericht - Erster Senat - unter Mitwirkung</span></p>')}
${row(null, '<p class="bf"><span>für Recht erkannt:</span></p>')}
${row(null, '<ol class="bs" start="1"><li class="bs">Die Verfassungsbeschwerde wird zurückgewiesen.</li></ol>')}
${row(null, '<ol class="bs" start="2"><li class="bs">Von Rechts wegen</li></ol>')}
${row(null, '<div class="inhvz"><h2 class="p--heading-2">Gliederung</h2><p>A. Sachbericht 1</p></div>')}
${row(null, '<h3 class="p--heading-2"><span>G r ü n d e : </span></h3>')}
${row(null, '<h5 class="p--heading-4"><span>A. </span></h5>')}
${row(1, '<p class="std"><span>Der Beschwerdeführer&nbsp;rügt die Verletzung von Art.&#160;2 GG.<br/>Weiter. </span></p>')}
${row(2, '<p class="et std"><span>„Ein Zitat.“</span></p>')}
${row(null, '<table class="st" summary="Unterschriften der Richter"><tbody><tr><td class="st">Henschel </td><td class="st">Haas </td></tr></tbody></table>')}
${row(null, '<h2 class="p--heading-2">Abweichende Meinung der Richterin Dr. Haas</h2>')}
${row(3, '<p class="std">Der Auffassung der Mehrheit folge ich nicht.</p>')}
${row(null, '<table class="st"><tbody><tr><td class="st">Haas </td></tr></tbody></table>')}
</div></div></div><div class="l-widget"><h2>European Case Law Identifier (ECLI):</h2><p>ECLI:DE:BVerfG:1999</p></div></main><footer>…</footer></body></html>`;

describe("decisionBlocks", () => {
  it("gives each row's Randnummer and blocks, the court's headings with their level, and leaves the panels out", () => {
    const blocks = decisionBlocks(PAGE);
    expect(blocks.map((b) => [b.rn, b.kind, b.text])).toEqual([
      [null, "p", "Leitsätze"],
      [null, "p", "- 1 BvR 1/99 -"],
      [null, "item", "Erster Leitsatz."],
      [null, "p", "BUNDESVERFASSUNGSGERICHT"],
      [null, "heading", "IM NAMEN DES VOLKES"],
      [null, "table", "des Herrn F…,"],
      [null, "p", "hat das Bundesverfassungsgericht - Erster Senat - unter Mitwirkung"],
      [null, "p", "für Recht erkannt:"],
      [null, "item", "Die Verfassungsbeschwerde wird zurückgewiesen."],
      [null, "item", "Von Rechts wegen"],
      [null, "contents", "Gliederung A. Sachbericht 1"],
      [null, "heading", "G r ü n d e :"],
      [null, "heading", "A."],
      [1, "p", "Der Beschwerdeführer rügt die Verletzung von Art. 2 GG. Weiter."],
      [2, "p", "„Ein Zitat.“"],
      [null, "table", "Henschel Haas"],
      [null, "heading", "Abweichende Meinung der Richterin Dr. Haas"],
      [3, "p", "Der Auffassung der Mehrheit folge ich nicht."],
      [null, "table", "Haas"],
    ]);
    expect(blocks[2]).toMatchObject({ label: "1.", n: 1 });
    expect(blocks[4].level).toBe(0);
    expect(() => decisionBlocks("<html><body>Nichts</body></html>")).toThrow(/no decision text/);
  });
});

describe("decisionParts", () => {
  it("sorts the blocks into Leitsätze, Rubrum, Tenor, Gründe, signatures and dissents", () => {
    const parts = decisionParts(decisionBlocks(PAGE));
    expect(parts.leitsaetze.map((b) => b.text)).toEqual(["Leitsätze", "- 1 BvR 1/99 -", "Erster Leitsatz."]);
    expect(parts.rubrum.map((b) => b.text)).toEqual(["BUNDESVERFASSUNGSGERICHT", "IM NAMEN DES VOLKES", "des Herrn F…,", "hat das Bundesverfassungsgericht - Erster Senat - unter Mitwirkung", "für Recht erkannt:"]);
    expect(parts.tenor.map((b) => b.text)).toEqual(["Die Verfassungsbeschwerde wird zurückgewiesen.", "Von Rechts wegen"]);
    expect(parts.gruende.map((b) => b.text)).toEqual(["A.", "Der Beschwerdeführer rügt die Verletzung von Art. 2 GG. Weiter.", "„Ein Zitat.“"]);
    expect(parts.signatures).toEqual(["Henschel", "Haas"]);
    expect(parts.sondervoten).toEqual([{ title: "Abweichende Meinung der Richterin Dr. Haas", blocks: [expect.objectContaining({ rn: 3 })], signatures: ["Haas"] }]);
  });

  it("reads an older page: bare rows, the Tenor as paragraphs under Entscheidungsformel, and no signatures", () => {
    const old = `<div class="text"><div>${[
      row(null, '<p class="lszb">BVerfGE 7,198 ff.</p><ol class="ls"><li class="ls">Ein Leitsatz.</li></ol>', true),
      row(null, '<h2 class="p--heading-1">Urteil des Ersten Senats vom 15. Januar 1958</h2>', true),
      row(null, '<h2 class="p--heading-2">Entscheidungsformel</h2>', true),
      row(null, '<p class="bs">Das Urteil wird aufgehoben.</p>', true),
      row(null, '<h2 class="p--heading-2">Gründe:</h2>', true),
      row(1, '<p class="std">Erster Absatz.</p>', true),
    ].join("")}</div></div><div class="l-widget">ECLI</div>`;
    const parts = decisionParts(decisionBlocks(old));
    expect(parts.leitsaetze.map((b) => b.text)).toEqual(["BVerfGE 7,198 ff.", "Ein Leitsatz."]);
    expect(parts.tenor.map((b) => b.text)).toEqual(["Das Urteil wird aufgehoben."]);
    expect(parts.gruende.map((b) => b.text)).toEqual(["Erster Absatz."]);
    expect(parts).toMatchObject({ signatures: null, sondervoten: [] });
  });

  it("throws on a page with no Gründe, no Tenor, or text after the signatures that opens no dissent", () => {
    expect(() => decisionParts([{ kind: "p", cls: "std", text: "Nur Text" }])).toThrow(/no "Gründe:" heading/);
    expect(() => decisionParts([{ kind: "heading", cls: "", text: "Gründe:" }])).toThrow(/no Tenor/);
    const stray = PAGE.replace('<h2 class="p--heading-2">Abweichende Meinung der Richterin Dr. Haas</h2>', '<p class="std">Nachtrag.</p>');
    expect(() => decisionParts(decisionBlocks(stray))).toThrow(/text after the signatures that opens no dissent: Nachtrag/);
  });
});

describe("the vendored decisions", () => {
  it("checks a vendored file's SHA-256", () => {
    writeFileSync(join(tmp, "x.html"), "anders");
    expect(() => decisionHtml("x", { sourceDir: tmp, decisions: { x: { file: "x.html", sha256: "0".repeat(64) } } })).toThrow(/x\.html has SHA-256 [0-9a-f]{64}, expected 0{64}/);
    expect(() => decisionHtml("nope")).toThrow(/no decision "nope"/);
  });

  it("reads all nine into their parts, the Gründe numbered from 1 without a gap", () => {
    const summary = Object.fromEntries(
      Object.keys(DECISIONS).map((key) => {
        const parts = decisionParts(decisionBlocks(decisionHtml(key)));
        const numbers = parts.gruende.map((b) => b.rn).filter((n) => n !== null);
        const gaps = numbers.filter((n, i) => i > 0 && n !== numbers[i - 1] && n !== numbers[i - 1] + 1);
        return [key, { tenor: parts.tenor.length, last: numbers.at(-1), gaps: gaps.length, dissents: parts.sondervoten.length, signed: parts.signatures?.length ?? 0 }];
      }),
    );
    expect(summary).toEqual({
      elfes: { tenor: 2, last: 36, gaps: 0, dissents: 0, signed: 9 },
      lueth: { tenor: 1, last: 75, gaps: 0, dissents: 0, signed: 0 },
      volkszaehlung: { tenor: 5, last: 215, gaps: 0, dissents: 0, signed: 8 },
      soldaten: { tenor: 10, last: 180, gaps: 0, dissents: 1, signed: 8 },
      mauerschuetzen: { tenor: 1, last: 163, gaps: 0, dissents: 0, signed: 8 },
      luftsicherheitsgesetz: { tenor: 2, last: 156, gaps: 0, dissents: 0, signed: 8 },
      lissabon: { tenor: 6, last: 421, gaps: 0, dissents: 0, signed: 8 },
      npd: { tenor: 3, last: 1010, gaps: 0, dissents: 0, signed: 7 },
      klimaschutz: { tenor: 5, last: 270, gaps: 0, dissents: 0, signed: 8 },
    });
  });
});

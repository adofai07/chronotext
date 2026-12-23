// Tests for the Spanish statute helper, scripts/works/es/_statute.mjs: grouping a run of articles into passages that
// rebuild it, the rule for where such a passage ends, and the readers of BOE's paragraphs and expired blocks.

import { describe, expect, it } from "vitest";
import { detectQuoteStyle, groupProse, splitSentences } from "../../lib/chunker.mjs";
import { PASSAGE_END, TITLE_LINE, boeLines, curlyQuotes, expiredBlocks, fold, groupArticles, uniqueUnits } from "./_statute.mjs";

/** The units helpers a Spanish work module gets from the build. */
const helpers = {
  lang: "es",
  splitSentences: (text, options = {}) => splitSentences(text, { lang: "es", ...options }),
  groupProse: (paragraphs, options = {}) => groupProse(paragraphs, { quoteStyle: detectQuoteStyle(paragraphs.join(" ")), lang: "es", ...options }),
  detectQuoteStyle,
};
/** The units joined back as the build joins them, each with its seam. */
const rebuild = (units) => units.map((unit, i) => `${i ? unit.joinBefore : ""}${unit.text}`).join("");
const article = (n, words = 30) => ({
  headings: [`Artículo ${n}.`],
  lines: [`${Array.from({ length: words }, (_, i) => (i ? "palabra" : "Esta")).join(" ")} del artículo ${n}.`],
});

describe("PASSAGE_END", () => {
  it("ends a passage on a sentence or clause, or on a constitution's title a decree ends on, but not on a comma", () => {
    for (const text of ["Art. 1. La Nación española es libre.", "Son españoles:", "…sus haberes;", "«¡Vamos!»", "…sancionan la siguiente\nCONSTITUCIÓN DE LA MONARQUÍA ESPAÑOLA", "…ratifica la siguiente\nCONSTITUCIÓN"]) {
      expect(PASSAGE_END.test(text), text).toBe(true);
    }
    for (const text of ["…a los principios de especialidad,", "c) la intensificación de las actuaciones,", "…\nAntonio Fontán Pérez", "…la CONSTITUCIÓN"]) expect(PASSAGE_END.test(text), text).toBe(false);
    expect(TITLE_LINE.test("CONSTITUCIÓN POLÍTICA DE LA MONARQUÍA ESPAÑOLA")).toBe(true);
  });
});

describe("fold and curlyQuotes", () => {
  it("folds a heading for comparison with a label", () => {
    expect(fold("TITULO VI - DEL REY")).toBe(fold("Título VI. Del Rey"));
    expect(fold("TÍTULO PRIMERO - DE LOS ESPAÑOLES")).toBe("titulo primero de los espanoles");
  });

  it("sets a line's straight quotation marks as “ ” and refuses one left open", () => {
    expect(curlyQuotes('se cantará un solemne "Te Deum", llevando')).toBe("se cantará un solemne “Te Deum”, llevando");
    expect(curlyQuotes('"Publíquese como ley."')).toBe("“Publíquese como ley.”");
    expect(() => curlyQuotes('bajo la fórmula: "N. (aquí su nombre)')).toThrow(/left open/);
  });
});

describe("boeLines and expiredBlocks", () => {
  it("sorts a block's paragraphs by class, drops soft hyphens and refuses a class it does not know", () => {
    const version = { paragraphs: [{ class: "articulo", text: "Artículo 1." }, { class: "parrafo", text: "el artícu\u00ADlo 384 bis" }, { class: "firma_rey", text: "ALFONSO" }] };
    expect(boeLines(version, "t")).toEqual([
      { kind: "heading", class: "articulo", text: "Artículo 1." },
      { kind: "text", class: "parrafo", text: "el artículo 384 bis" },
      { kind: "signature", class: "firma_rey", text: "ALFONSO" },
    ]);
    expect(() => boeLines({ paragraphs: [{ class: "cita_con_pleca", text: "(*) Nota" }] }, "t")).toThrow(/cita_con_pleca/);
  });

  it("reads the blocks BOE marks as no longer part of the law", () => {
    const xml = '<bloque id="a1" tipo="precepto" titulo="Artículo 1"></bloque><bloque id="tiii-4" tipo="encabezado" fecha_caducidad="20021028" titulo="TÍTULO III"></bloque>';
    expect(expiredBlocks(xml)).toEqual(new Map([["tiii-4", "20021028"]]));
    expect(() => expiredBlocks('<bloque id="x" fecha_caducidad="2002"></bloque>')).toThrow(/malformed/);
  });
});

describe("groupArticles", () => {
  it("groups articles into passages that rebuild the run, a heading and a label kept with the line after them", () => {
    const blocks = [{ headings: ["CAPÍTULO I", "Disposiciones generales"], lines: article(1).lines }, ...[2, 3, 4, 5, 6].map((n) => article(n))];
    const units = groupArticles(blocks, helpers);
    expect(rebuild(units)).toBe(blocks.flatMap((b) => [...b.headings, ...b.lines]).join("\n"));
    expect(units.length).toBeGreaterThan(1);
    for (const unit of units) {
      expect(unit.text.length).toBeLessThanOrEqual(715);
      expect(PASSAGE_END.test(unit.text)).toBe(true);
      expect(/(?:^|\n)(?:Artículo \d+\.|CAPÍTULO I|Disposiciones generales)$/.test(unit.text)).toBe(false);
    }
  });

  it("cuts a sentence longer than a card at a semicolon rather than a comma", () => {
    const clause = (n) => `en el caso ${n}, con arreglo a lo que la ley disponga para los procesos de esta clase y sus incidencias`;
    const sentence = `${Array.from({ length: 9 }, (_, i) => clause(i + 1)).join("; ")}.`;
    expect(sentence.length).toBeGreaterThan(715);
    const units = groupArticles([{ headings: ["Artículo 1."], lines: [`Se procederá ${sentence}`] }], helpers);
    expect(rebuild(units)).toBe(`Artículo 1.\nSe procederá ${sentence}`);
    expect(units.slice(0, -1).every((unit) => unit.text.endsWith(";"))).toBe(true);
    expect(units.slice(1).every((unit) => unit.joinBefore === " ")).toBe(true);
  });

  it("cuts an opening line whose headings leave it no room, so the passage still fits on a card", () => {
    const heading = `Disposiciones comunes a ${Array.from({ length: 18 }, () => "la interceptación").join(", ")}`;
    const line = `1. Durante la instrucción de las causas, siempre que medie autorización judicial, ${Array.from({ length: 22 }, () => "de las causas").join(" ")} con plena sujeción a los principios de la medida.`;
    const blocks = [{ headings: ["CAPÍTULO IV", heading, "Artículo 588 bis a. Principios rectores."], lines: [line] }];
    expect(blocks[0].headings.join("\n").length + line.length).toBeGreaterThan(715);
    const units = groupArticles(blocks, helpers);
    expect(rebuild(units)).toBe([...blocks[0].headings, line].join("\n"));
    expect(units).toHaveLength(2);
    expect(units[0].text.startsWith("CAPÍTULO IV\n")).toBe(true);
    expect(units[1].joinBefore).toBe(" ");
  });

  it("closes a quotation a cut leaves open and reopens it in the next passage, recording the marks", () => {
    const long = Array.from({ length: 40 }, (_, i) => `cláusula ${i + 1} de la fórmula`).join(", ");
    const lines = ["Los poderes estarán concebidos en estos términos:", `«En la ciudad de Cádiz, ${long}: de que doy fe.»`];
    const units = groupArticles([{ headings: ["Art. 100."], lines }], helpers);
    expect(units.length).toBeGreaterThan(1);
    expect(units[0].closes).toBe("»");
    expect(units[1].opens).toBe("«");
    for (const unit of units) expect((unit.text.match(/«/g) ?? []).length).toBe((unit.text.match(/»/g) ?? []).length);
    const raw = units.map((unit) => ({ ...unit, text: unit.text.slice(unit.opens?.length ?? 0, unit.text.length - (unit.closes?.length ?? 0)) }));
    expect(rebuild(raw)).toBe(["Art. 100.", ...lines].join("\n"));
  });

  it("refuses helpers bound to another language and lines that are not single lines", () => {
    expect(() => groupArticles([article(1)], { ...helpers, lang: "en" })).toThrow(/not Spanish/);
    expect(() => groupArticles([{ headings: [], lines: ["dos\nlíneas."] }], helpers)).toThrow(/not one line/);
  });
});

describe("uniqueUnits", () => {
  it("joins a repeated passage to a neighbour where both fit, or cuts the two again at another sentence end", () => {
    const repeated = "El auto de sobreseimiento será comunicado a las víctimas del delito.";
    const long = (n) => `${Array.from({ length: 12 }, (_, i) => `Frase ${n}.${i + 1} del artículo con su texto propio.`).join(" ")}`;
    const units = [
      { section: "A", text: "Artículo 1.\nTexto." },
      { section: "A", text: repeated, joinBefore: "\n" },
      { section: "B", text: long(1) },
      { section: "B", text: repeated, joinBefore: "\n" },
      { section: "B", text: long(2), joinBefore: "\n" },
    ];
    const out = uniqueUnits(units, { headings: new Set(["Artículo 1."]), splitSentences: helpers.splitSentences });
    const texts = out.map((unit) => unit.text);
    expect(new Set(texts).size).toBe(texts.length);
    expect(texts[0]).toBe(`Artículo 1.\nTexto.\n${repeated}`);
    for (const unit of out) expect(unit.text.length).toBeLessThanOrEqual(715);
    // Each section's text is as it was.
    for (const section of ["A", "B"]) {
      const join = (list) => rebuild(list.filter((unit) => unit.section === section).map((unit, i) => (i ? unit : { ...unit, joinBefore: undefined })));
      expect(join(out)).toBe(join(units));
    }
  });
});

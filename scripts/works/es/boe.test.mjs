// Tests for the BOE consolidated-legislation helper, scripts/works/es/_boe.mjs.
//
// Nothing here touches the network: the fetching suite gives the helper a fake API, either as
// helpers.boeFetch directly or behind a paced fetcher with a fake fetch and a cache in a temporary
// folder. The XML is shaped as the API answers for the Constitution and the Ley de Enjuiciamiento
// Criminal (blocks, their versions, BOE's notes in <blockquote>).

import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { createPacedFetcher } from "../ko/_http.mjs";
import { BOE_API, boeIndex, boeMetadata, boeText, consolidationBaseline, firstPublished, latestVersion, parseBoeText, versionAt } from "./_boe.mjs";

const tmp = mkdtempSync(join(tmpdir(), "es-boe-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const answer = (data, code = 200, text = "ok") => `<?xml version="1.0" encoding="utf-8"?>\n<response>\n  <status>\n    <code>${code}</code>\n    <text>${text}</text>\n  </status>\n  <data>${data}</data>\n</response>`;

const TEXT = answer(`
    <texto>
      <bloque id="preambulo" tipo="preambulo">
        <version id_norma="BOE-A-1978-31229" fecha_publicacion="19781229" fecha_vigencia="19781229">
          <p class="parrafo_2">DON JUAN CARLOS I, REY DE ESPAÑA,</p>
          <p class="centro_redonda">PREÁMBULO</p>
        </version>
      </bloque>
      <bloque id="a13" tipo="precepto" titulo="Artículo 13">
        <version id_norma="BOE-A-1992-20403" fecha_publicacion="19920828" fecha_vigencia="19920828">
          <p class="articulo">Artículo 13</p>
          <p class="parrafo">2. … el derecho de sufragio activo y pasivo en las elecciones municipales.</p>
          <blockquote>
            <p class="nota_pie">Se modifica el apartado 2 por el art. único de la Reforma de 27 de agosto de 1992. <a class="refPost">Ref. BOE-A-1992-20403</a></p>
          </blockquote>
        </version>
        <version id_norma="BOE-A-1978-31229" fecha_publicacion="19781229" fecha_vigencia="19781229">
          <p class="articulo">Artículo 13</p>
          <p class="parrafo">2. … el derecho de sufragio activo en las elecciones municipales.</p>
        </version>
      </bloque>
      <bloque id="a14" tipo="precepto" titulo="Artículo 14">
        <version id_norma="BOE-A-2015-3439" fecha_publicacion="20150331" fecha_vigencia="20150701">
          <p class="articulo">Artículo 14.</p>
          <p class="parrafo">
            <span class="parrafo">Fuera de los casos que expresa la Constitución, serán competentes:</span>
          </p>
          <p class="parrafo_2">1. Para el conocimiento y fallo de los juicios por delito leve, el Juez de Instrucci&#243;n &amp; otros.</p>
          <blockquote class="noDesde20150701">
            <p class="cita_con_pleca">Redacción anterior:</p>
            <p class="parrafo">"1. Para el conocimiento y fallo de los juicios de faltas…"</p>
          </blockquote>
          <p> </p>
        </version>
      </bloque>
    </texto>`);

describe("parseBoeText", () => {
  it("gives each block's versions in the order they came into force, with paragraphs and notes apart", () => {
    const [preamble, a13, a14] = parseBoeText(TEXT);
    expect(preamble).toMatchObject({ id: "preambulo", tipo: "preambulo", titulo: "" });
    expect(a13.titulo).toBe("Artículo 13");
    expect(a13.versions.map((v) => [v.norma, v.published, v.inForce])).toEqual([
      ["BOE-A-1978-31229", "19781229", "19781229"],
      ["BOE-A-1992-20403", "19920828", "19920828"],
    ]);
    expect(a13.versions[0]).toMatchObject({ paragraphs: [{ class: "articulo", text: "Artículo 13" }, { class: "parrafo", text: "2. … el derecho de sufragio activo en las elecciones municipales." }], notes: [] });
    expect(a13.versions[1].notes).toEqual([{ class: "nota_pie", text: "Se modifica el apartado 2 por el art. único de la Reforma de 27 de agosto de 1992. Ref. BOE-A-1992-20403", block: "" }]);
  });

  it("keeps the words of inline markup, decodes entities and leaves out empty paragraphs", () => {
    const a14 = parseBoeText(TEXT)[2];
    expect(a14.versions[0].paragraphs).toEqual([
      { class: "articulo", text: "Artículo 14." },
      { class: "parrafo", text: "Fuera de los casos que expresa la Constitución, serán competentes:" },
      { class: "parrafo_2", text: "1. Para el conocimiento y fallo de los juicios por delito leve, el Juez de Instrucción & otros." },
    ]);
    expect(a14.versions[0].notes.map((n) => [n.class, n.block])).toEqual([
      ["cita_con_pleca", "noDesde20150701"],
      ["parrafo", "noDesde20150701"],
    ]);
  });

  it("throws on an element it does not know, a version without dates and an error answer", () => {
    const table = TEXT.replace('<p class="centro_redonda">PREÁMBULO</p>', "<table><tr><td>1</td></tr></table>");
    expect(() => parseBoeText(table)).toThrow(/BOE block preambulo: unexpected <table>/);
    expect(() => parseBoeText(TEXT.replace('fecha_vigencia="19781229">\n          <p class="parrafo_2">', 'fecha_vigencia="">\n          <p class="parrafo_2">'))).toThrow(/a version without dates/);
    expect(() => parseBoeText(answer("", 404, "No se encontraron resultados"))).toThrow(/BOE API error 404: No se encontraron resultados/);
  });
});

describe("versionAt and latestVersion", () => {
  const a13 = parseBoeText(TEXT)[1];

  it("picks the version in force on a day: the text as first published, or the latest", () => {
    expect(versionAt(a13, "19781229").norma).toBe("BOE-A-1978-31229");
    expect(versionAt(a13, "20000101").norma).toBe("BOE-A-1992-20403");
    expect(latestVersion(a13).norma).toBe("BOE-A-1992-20403");
  });

  it("gives null before a block existed and refuses a malformed day", () => {
    expect(versionAt(parseBoeText(TEXT)[2], "20150630")).toBeNull();
    expect(() => versionAt(a13, "1978-12-29")).toThrow(/bad date/);
  });

  it("gives null from the day BOE marks a block as no longer part of the law, its last version still read", () => {
    const xml = TEXT.replace('<bloque id="a13" tipo="precepto" titulo="Artículo 13">', '<bloque id="a13" tipo="precepto" fecha_caducidad="20091104" titulo="Artículo 13">');
    const [preamble, expired] = parseBoeText(xml);
    expect([preamble.expires, expired.expires]).toEqual([null, "20091104"]);
    expect(expired.versions.map((v) => v.norma)).toEqual(["BOE-A-1978-31229", "BOE-A-1992-20403"]);
    expect(versionAt(expired, "20091103").norma).toBe("BOE-A-1992-20403");
    expect(versionAt(expired, "20091104")).toBeNull();
    expect(versionAt(expired, "20261223")).toBeNull();
    expect(latestVersion(expired)).toBeNull();
    expect(latestVersion(preamble).norma).toBe("BOE-A-1978-31229");
    // The text as first published is the text of its day, whatever expired later.
    expect(firstPublished(parseBoeText(xml), CE).map((b) => b.id)).toEqual(["preambulo", "a13"]);
    expect(() => firstPublished(parseBoeText(xml.replace('fecha_caducidad="20091104"', 'fecha_caducidad="19781229"')), CE)).toThrow(/block a13: no longer part of the law from 19781229/);
    expect(() => parseBoeText(xml.replace('fecha_caducidad="20091104"', 'fecha_caducidad="2009"'))).toThrow(/block a13: a malformed fecha_caducidad "2009"/);
  });
});

/** The Constitution's metadata, as boeMetadata gives it. */
const CE = { identificador: "BOE-A-1978-31229", fecha_publicacion: "19781229", fecha_vigencia: "19781229" };
/** The Ley de Enjuiciamiento Criminal's: published in 1882, consolidated from its wording of 1997. */
const LECRIM = { identificador: "BOE-A-1882-6036", fecha_publicacion: "18820917", fecha_vigencia: "18830103" };
/** Its text as the API serves it: the law's own versions carry the baseline's day, not 1882's. */
const LECRIM_TEXT = answer(`
    <texto>
      <bloque id="no" tipo="nota_inicial">
        <version id_norma="BOE-A-1882-6036" fecha_publicacion="19970601" fecha_vigencia="19970601">
          <p class="textoCompleto">La primera versión consolidada, que se ofrece como texto original, se corresponde con la de fecha 1 de junio de 1997, aunque el texto original se publicó en la Gaceta de Madrid el 17 de septiembre de 1882.</p>
        </version>
      </bloque>
      <bloque id="a1" tipo="precepto" titulo="Artículo 1">
        <version id_norma="BOE-A-1882-6036" fecha_publicacion="19970601" fecha_vigencia="19970601">
          <p class="articulo">Artículo 1.</p>
          <p class="parrafo">No se impondrá pena alguna por consecuencia de actos punibles cuya represión incumba a la jurisdicción ordinaria…</p>
        </version>
      </bloque>
    </texto>`);

describe("consolidationBaseline and firstPublished", () => {
  it("gives the text as first published, without the blocks later acts added, when BOE's text starts from it", () => {
    const blocks = parseBoeText(TEXT);
    expect(consolidationBaseline(blocks, CE)).toBeNull();
    expect(firstPublished(blocks, CE).map((b) => [b.id, b.titulo, b.version.norma, b.version.published])).toEqual([
      ["preambulo", "", "BOE-A-1978-31229", "19781229"],
      ["a13", "Artículo 13", "BOE-A-1978-31229", "19781229"],
    ]);
    expect(firstPublished(blocks, CE)[1].version).toBe(blocks[1].versions[0]);
  });

  it("finds a consolidation baseline, before which versionAt has nothing, and refuses it as the first text", () => {
    const blocks = parseBoeText(LECRIM_TEXT);
    expect(consolidationBaseline(blocks, LECRIM)).toBe("19970601");
    expect(blocks.map((b) => versionAt(b, LECRIM.fecha_vigencia))).toEqual([null, null]);
    expect(() => firstPublished(blocks, LECRIM)).toThrow(/^BOE BOE-A-1882-6036: the consolidated text starts from 19970601, not from the law's publication on 18820917/);
  });

  it("throws on an amendment in force when the law came into force, and on a block of the law's own that comes later", () => {
    const blocks = parseBoeText(TEXT);
    expect(() => firstPublished(blocks, { ...CE, fecha_vigencia: "19930101" })).toThrow(/block a13: in force on 19930101 in the wording of BOE-A-1992-20403, not the law's own/);
    expect(() => firstPublished(blocks, { ...CE, fecha_vigencia: "19781228" })).toThrow(/block preambulo: the law's own wording comes into force after 19781228/);
  });

  it("throws on missing metadata, another law's text and a version of the law's own older than the law", () => {
    const blocks = parseBoeText(TEXT);
    expect(() => consolidationBaseline(blocks, {})).toThrow(/give the law's metadata/);
    expect(() => firstPublished(blocks, { ...CE, fecha_vigencia: undefined })).toThrow(/no fecha_vigencia/);
    expect(() => consolidationBaseline(blocks, LECRIM)).toThrow(/BOE-A-1882-6036: no block has a version of the law's own/);
    expect(() => consolidationBaseline(blocks, { ...CE, fecha_publicacion: "19781230" })).toThrow(/published 19781229, before the law \(19781230\)/);
  });
});

const METADATA = answer(`
    <metadatos>
      <identificador>BOE-A-1882-6036</identificador>
      <departamento codigo="4835">Ministerio de Gracia y Justicia</departamento>
      <titulo>Real Decreto de 14 de septiembre de 1882 por el que se aprueba la Ley de Enjuiciamiento Criminal.</titulo>
      <fecha_publicacion>18820917</fecha_publicacion>
      <diario_numero>260</diario_numero>
    </metadatos>`);

const INDEX = answer(`
    <bloque>
      <id>preambulo</id>
      <titulo/>
      <fecha_actualizacion>19970601</fecha_actualizacion>
    </bloque>
    <bloque>
      <id>a1</id>
      <titulo>Artículo 1</titulo>
      <fecha_actualizacion>20151006</fecha_actualizacion>
    </bloque>`);

/** helpers whose boeFetch answers by path and records each request. */
function fakeHelpers() {
  const requests = [];
  const boeFetch = async (helpers, url, name, { headers, validate } = {}) => {
    requests.push({ url, name, headers });
    const text = url.endsWith("/metadatos") ? METADATA : url.endsWith("/texto/indice") ? INDEX : TEXT;
    validate?.(text);
    return text;
  };
  return { helpers: { boeFetch }, requests };
}

describe("fetching", () => {
  it("asks for XML and caches each answer under es/boe by id and kind", async () => {
    const { helpers, requests } = fakeHelpers();
    expect(await boeText(helpers, "BOE-A-1978-31229")).toBe(TEXT);
    expect(await boeMetadata(helpers, "BOE-A-1882-6036")).toEqual({
      identificador: "BOE-A-1882-6036",
      departamento: "Ministerio de Gracia y Justicia",
      titulo: "Real Decreto de 14 de septiembre de 1882 por el que se aprueba la Ley de Enjuiciamiento Criminal.",
      fecha_publicacion: "18820917",
      diario_numero: "260",
    });
    expect(await boeIndex(helpers, "BOE-A-1882-6036")).toEqual([
      { id: "preambulo", titulo: "", updated: "19970601" },
      { id: "a1", titulo: "Artículo 1", updated: "20151006" },
    ]);
    expect(requests.map((r) => [r.url, r.name, r.headers.Accept])).toEqual([
      [`${BOE_API}/BOE-A-1978-31229/texto`, "es/boe/BOE-A-1978-31229-texto.xml", "application/xml"],
      [`${BOE_API}/BOE-A-1882-6036/metadatos`, "es/boe/BOE-A-1882-6036-metadatos.xml", "application/xml"],
      [`${BOE_API}/BOE-A-1882-6036/texto/indice`, "es/boe/BOE-A-1882-6036-indice.xml", "application/xml"],
    ]);
  });

  it("refuses a malformed id and never caches an error answer", async () => {
    await expect(boeText(fakeHelpers().helpers, "BOE-A-1882")).rejects.toThrow(/bad id/);
    const cacheDir = join(tmp, "error");
    const boeFetch = createPacedFetcher({ cacheDir, interval: 0, sleep: async () => {}, stampFile: join(tmp, "stamp"), fetchImpl: async () => ({ ok: true, status: 200, headers: { get: () => null }, text: async () => answer("", 400, "Bad Request") }) });
    await expect(boeText({ boeFetch }, "BOE-A-1882-6036")).rejects.toThrow(/BOE API error 400: Bad Request/);
    expect(existsSync(join(cacheDir, "es/boe/BOE-A-1882-6036-texto.xml"))).toBe(false);
  });
});

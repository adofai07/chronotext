// Tests for the Spanish Wikisource helper, scripts/works/es/_wikisource.mjs.
//
// Nothing here touches the network: the fetching suites give the helper a fake Wikimedia API, either
// as helpers.wsFetch directly or behind the shared paced fetcher with a fake fetch and a cache in a
// temporary folder. The HTML is shaped as es.wikisource renders its pages (the header box, a scan's
// transcluded pages with their page numbers, a poem, a red link to a page nobody has typed).

import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { createPacedFetcher } from "../ko/_http.mjs";
import { BREAK, WS_API, pageLinks, pinned, renderedText, textSha256, wsLatest, wsRendered, wsRenderedPages, wsRevision } from "./_wikisource.mjs";

const tmp = mkdtempSync(join(tmpdir(), "es-wikisource-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

function fakeResponse(status, body = "") {
  return { ok: status >= 200 && status < 300, status, headers: { get: () => null }, text: async () => body };
}

/**
 * A fake API over `pages` ({ title, pageid, revisions: [{ revid, content, html }] }, plus
 * `redirectFrom`): answers prop=revisions by revids or titles and action=parse by oldid, as MediaWiki
 * does with formatversion=2.
 */
function fakeApi(pages) {
  const requests = [];
  const answer = (url) => {
    const q = Object.fromEntries(new URL(url).searchParams);
    requests.push(q);
    if (q.action === "parse") {
      const page = pages.find((p) => p.revisions.some((r) => r.revid === Number(q.oldid)));
      if (!page) return JSON.stringify({ error: { code: "nosuchrevid", info: `There is no revision with ID ${q.oldid}.` } });
      const rev = page.revisions.find((r) => r.revid === Number(q.oldid));
      return JSON.stringify({ parse: { title: page.title, pageid: page.pageid, revid: rev.revid, text: rev.html, displaytitle: page.title } });
    }
    const query = {};
    if (q.revids) {
      query.pages = [];
      for (const id of q.revids.split("|").map(Number)) {
        const page = pages.find((p) => p.revisions.some((r) => r.revid === id));
        if (!page) (query.badrevids ??= {})[id] = { revid: id, missing: true };
        else query.pages.push({ pageid: page.pageid, ns: 0, title: page.title, revisions: page.revisions.filter((r) => r.revid === id).map((r) => ({ revid: r.revid, timestamp: "2023-08-26T23:41:25Z", slots: { main: { content: r.content } } })) });
      }
    } else {
      query.normalized = [];
      query.redirects = [];
      query.pages = [];
      for (const asked of q.titles.split("|")) {
        let title = asked.replace(/_/g, " ");
        if (title !== asked) query.normalized.push({ from: asked, to: title });
        const redirect = pages.find((p) => p.redirectFrom === title);
        if (redirect) {
          query.redirects.push({ from: title, to: redirect.title });
          title = redirect.title;
        }
        const page = pages.find((p) => p.title === title);
        query.pages.push(page ? { pageid: page.pageid, ns: 0, title, revisions: [{ revid: page.revisions.at(-1).revid, timestamp: "2026-11-19T01:46:52Z" }] } : { ns: 0, title, missing: true });
      }
    }
    return JSON.stringify({ batchcomplete: true, query });
  };
  return { requests, answer };
}

const PAGES = [
  { title: "Rinconete y Cortadillo (1825)", pageid: 59311, revisions: [{ revid: 1350452, content: "En la venta del Molinillo…", html: '<div class="mw-parser-output"><p>En la venta del Molinillo…</p></div>' }], redirectFrom: "Rinconete y Cortadillo 1825" },
  { title: "Doña Perfecta", pageid: 7012, revisions: [{ revid: 1674813, content: "{{encabezado}}", html: '<div class="mw-parser-output"><p><a href="/wiki/Do%C3%B1a_Perfecta/I" title="Doña Perfecta/I">I</a></p></div>' }] },
  ...Array.from({ length: 52 }, (_, i) => ({ title: `Capítulo ${i + 1}`, pageid: 100 + i, revisions: [{ revid: 1000 + i, content: `Texto ${i + 1}`, html: "" }] })),
];

/** helpers whose wsFetch answers from the fake API and records each cache name it was given. */
function fakeHelpers(pages = PAGES) {
  const api = fakeApi(pages);
  const names = [];
  const wsFetch = async (helpers, url, name, { validate } = {}) => {
    names.push(name);
    const text = api.answer(url);
    validate?.(text);
    return text;
  };
  return { helpers: { wsFetch }, requests: api.requests, names };
}

describe("wsLatest", () => {
  it("maps titles as given through normalisation and redirects to their current revision", async () => {
    const { helpers, requests, names } = fakeHelpers();
    const latest = await wsLatest(helpers, ["Rinconete y Cortadillo 1825", "Doña_Perfecta"]);
    expect([...latest.keys()]).toEqual(["Rinconete y Cortadillo 1825", "Doña_Perfecta"]);
    expect(latest.get("Rinconete y Cortadillo 1825")).toEqual({ title: "Rinconete y Cortadillo (1825)", pageid: 59311, revid: 1350452, timestamp: "2026-11-19T01:46:52Z" });
    expect(latest.get("Doña_Perfecta").revid).toBe(1674813);
    expect(requests[0]).toMatchObject({ action: "query", prop: "revisions", rvprop: "ids|timestamp", redirects: "1", format: "json", formatversion: "2" });
    expect(names[0]).toMatch(/^es\/ws\/latest-[0-9a-f]{12}\.json$/);
  });

  it("asks for at most 50 titles at a time and throws on a missing page", async () => {
    const { helpers, requests } = fakeHelpers();
    const titles = Array.from({ length: 52 }, (_, i) => `Capítulo ${i + 1}`);
    expect((await wsLatest(helpers, titles)).size).toBe(52);
    expect(requests.map((q) => q.titles.split("|").length)).toEqual([50, 2]);
    await expect(wsLatest(helpers, ["Capítulo 1", "No existe"])).rejects.toThrow(/missing "No existe"/);
    await expect(wsLatest(helpers, [])).rejects.toThrow(/give titles/);
  });

  it("keeps the request ASCII", async () => {
    let url;
    const helpers = { wsFetch: async (h, u) => ((url = u), fakeApi(PAGES).answer(u)) };
    await wsLatest(helpers, ["Doña Perfecta"]);
    expect(url.startsWith(`${WS_API}?`)).toBe(true);
    expect(url).not.toMatch(/[^\x20-\x7e]/);
  });
});

describe("wsRevision", () => {
  it("fetches the wikitext of one pinned revision, cached by its revid", async () => {
    const { helpers, requests, names } = fakeHelpers();
    const page = await wsRevision(helpers, 1350452, { title: "Rinconete y Cortadillo (1825)" });
    expect(page).toEqual({ title: "Rinconete y Cortadillo (1825)", pageid: 59311, revid: 1350452, timestamp: "2023-08-26T23:41:25Z", content: "En la venta del Molinillo…" });
    expect(requests[0]).toMatchObject({ prop: "revisions", rvprop: "content|ids|timestamp", rvslots: "main", revids: "1350452" });
    expect(names).toEqual(["es/ws/rev-1350452.json"]);
  });

  it("throws on a revid of another page, a missing revid and a bad one", async () => {
    const { helpers } = fakeHelpers();
    await expect(wsRevision(helpers, 1350452, { title: "Doña Perfecta" })).rejects.toThrow(/is "Rinconete y Cortadillo \(1825\)", not "Doña Perfecta"/);
    await expect(wsRevision(helpers, 999)).rejects.toThrow(/missing revid 999/);
    await expect(wsRevision(helpers, "abc")).rejects.toThrow(/bad revid/);
  });
});

describe("wsRendered", () => {
  it("renders one pinned revision through action=parse, cached by its revid", async () => {
    const { helpers, requests, names } = fakeHelpers();
    const page = await wsRendered(helpers, 1674813, { title: "Doña Perfecta" });
    expect(page).toEqual({ title: "Doña Perfecta", pageid: 7012, revid: 1674813, html: PAGES[1].revisions[0].html });
    expect(requests[0]).toMatchObject({ action: "parse", oldid: "1674813", prop: "text|revid|displaytitle", disableeditsection: "1", disablelimitreport: "1", format: "json", formatversion: "2" });
    expect(names).toEqual(["es/ws/parse-1674813.json"]);
  });

  it("throws on a revid of another page and on an API error, which is never cached", async () => {
    const { helpers } = fakeHelpers();
    await expect(wsRendered(helpers, 1674813, { title: "Rinconete y Cortadillo (1825)" })).rejects.toThrow(/is "Doña Perfecta"/);
    await expect(wsRendered(helpers, 5)).rejects.toThrow(/Wikisource API error nosuchrevid/);
    const cacheDir = join(tmp, "error");
    const wsFetch = createPacedFetcher({ cacheDir, interval: 0, sleep: async () => {}, stampFile: join(tmp, "stamp"), fetchImpl: async (url) => fakeResponse(200, fakeApi(PAGES).answer(url)) });
    await expect(wsRendered({ wsFetch }, 5)).rejects.toThrow(/nosuchrevid/);
    expect(existsSync(join(cacheDir, "es/ws/parse-5.json"))).toBe(false);
  });

  it("serves a second call from the cache, and renders several in order", async () => {
    let calls = 0;
    const api = fakeApi(PAGES);
    const wsFetch = createPacedFetcher({ cacheDir: join(tmp, "cache"), interval: 0, sleep: async () => {}, stampFile: join(tmp, "stamp"), fetchImpl: async (url) => (calls++, fakeResponse(200, api.answer(url))) });
    const first = await wsRendered({ wsFetch }, 1350452);
    expect(await wsRendered({ wsFetch }, 1350452)).toEqual(first);
    expect(calls).toBe(1);
    const pages = await wsRenderedPages({ wsFetch }, [[1674813, "Doña Perfecta"], 1350452]);
    expect(pages.map((p) => p.title)).toEqual(["Doña Perfecta", "Rinconete y Cortadillo (1825)"]);
    expect(calls).toBe(2);
  });
});

/** A rendered page: the header box es.wikisource puts over every text, then `body`. */
const page = (body) =>
  `<div class="mw-content-ltr mw-parser-output" lang="es" dir="ltr"><style>.x{}</style>` +
  `<div class="noprint ws-noexport" id="headertemplate"><div class="wsbox-main"><div id="headerprevious"><a href="/wiki/El_amante_liberal_(1825)" title="El amante liberal (1825)">El amante liberal</a></div>` +
  `<a href="/wiki/Autor:Miguel_de_Cervantes" title="Autor:Miguel de Cervantes">Miguel de Cervantes</a></div></div>` +
  `<div id="ws-data" class="ws-noexport" style="display:none"><span class="ws-title">Rinconete</span></div>${body}</div>`;

describe("renderedText", () => {
  it("drops the header, hidden boxes, styles, page numbers and footnotes", () => {
    const html = page(
      `<p><span class="interwiki-extra" style="display:none;"><a href="/wiki/Rinconete_y_Cortadillo_(1883)" title="Rinconete y Cortadillo (1883)">1883</a></span>` +
        `<span><span class="pagenum ws-pagenum" id="5" title="Página:X.djvu/5"></span></span>En la venta del Molinillo<sup id="cite_ref-1" class="reference"><a href="#cite_note-1">[1]</a></sup>, que está puesta&#160;en los fines.</p>` +
        `<div class="mw-references-wrap"><ol class="references"><li id="cite_note-1">Una nota del editor.</li></ol></div>`,
    );
    expect(renderedText(html)).toEqual({ headings: [], paragraphs: ["En la venta del Molinillo, que está puesta en los fines."], missingPages: [] });
  });

  it("makes each block a paragraph, keeps a poem's lines apart and records headings", () => {
    const html = page(
      `<h2><span class="mw-headline" id="Jornada">JORNADA PRIMERA</span></h2>` +
        `<p>A un lado monte fragoso.</p>` +
        `<div class="poem"><p>ROS. Hipogrifo violento<br />\nQue corriste parejas con el viento,<br />¿Dónde, rayo sin llama,</p></div>` +
        `<p>*&#160;&#160;*&#160;&#160;*</p><center>⁂</center>` +
        `<h3>ESCENA II</h3><p>Clarín.</p>`,
    );
    expect(renderedText(html)).toEqual({
      headings: [
        { level: 2, title: "JORNADA PRIMERA", index: 0 },
        { level: 3, title: "ESCENA II", index: 4 },
      ],
      paragraphs: ["A un lado monte fragoso.", "ROS. Hipogrifo violento\nQue corriste parejas con el viento,\n¿Dónde, rayo sin llama,", BREAK, BREAK, "Clarín."],
      missingPages: [],
    });
  });

  it("keeps the lines of verse set in <pre> apart, and makes each stanza a paragraph", () => {
    // As La Celestina's closing octaves render: a title, then stanzas parted by blank lines (one, or
    // several with blanks on them), each line ending as the source ends it; outside the <pre> a
    // newline is still a space.
    const html = page(
      `<p>Aplicando la obra\nal propósito</p>\n<div class="verse">\n` +
        `<pre>Al lector\n\nLa harpa de Orpheo e dulce armonía   \nforçaua las piedras venir a su s&#243;n,\n \t\n\n\n` +
        `Prosigue e aplica\n\nPues mucho más puede tu lengua hazer,\r\n<i>lector</i>, con la obra que aquí te refiero,\n</pre>\n</div>\n` +
        `<pre>* * *\n</pre>`,
    );
    expect(renderedText(html).paragraphs).toEqual([
      "Aplicando la obra al propósito",
      "Al lector",
      "La harpa de Orpheo e dulce armonía\nforçaua las piedras venir a su són,",
      "Prosigue e aplica",
      "Pues mucho más puede tu lengua hazer,\nlector, con la obra que aquí te refiero,",
      BREAK,
    ]);
  });

  it("reads every run of transcluded pages, and a decorated initial as its letter", () => {
    const html = page(
      `<div class="prp-pages-output"><p>Primera parte.</p></div><hr /><div class="prp-pages-output"><p>Segunda parte.</p></div>` +
        `<p><span><a href="/wiki/Archivo:InicialD.svg"><img alt="D" src="x.png" /></a></span>on Fernando Séptimo<img alt="Escudo de España" src="y.png" />, por la gracia de Dios.</p>`,
    );
    expect(renderedText(html).paragraphs).toEqual(["Primera parte.", "Segunda parte.", "Don Fernando Séptimo, por la gracia de Dios."]);
  });

  it("lists the scan pages a range names that nobody has typed, and leaves them out of the text", () => {
    const html = page(
      `<div class="prp-pages-output"><p>Mio Cid Ruy Diaz por las puertas entraba.</p>` +
        `<span><span class="pagenum" id="347" title="Página:Poema del Cid - Antonio de Sancha - 1779.djvu/427"></span></span>` +
        `<a href="/w/index.php?title=P%C3%A1gina:Poema_del_Cid_-_Antonio_de_Sancha_-_1779.djvu/427&amp;action=edit&amp;redlink=1" class="new" title="Página:Poema del Cid - Antonio de Sancha - 1779.djvu/427 (la página no existe)">Página:Poema del Cid - Antonio de Sancha - 1779.djvu/427</a>&#32;</div>`,
    );
    expect(renderedText(html)).toEqual({ headings: [], paragraphs: ["Mio Cid Ruy Diaz por las puertas entraba."], missingPages: ["Página:Poema del Cid - Antonio de Sancha - 1779.djvu/427"] });
  });

  it("removes soft hyphens and zero-width characters, collapses blanks and composes to NFC", () => {
    const decomposed = `Mari${String.fromCharCode(0x61, 0x301)}`; // a + combining acute
    expect(renderedText(page(`<p>  fa\u00ADmo\u200Bso   y  ${decomposed} </p>`)).paragraphs).toEqual(["famoso y Mariá"]);
  });
});

describe("pageLinks", () => {
  it("lists the main-namespace pages the text links to, in order, without the header's", () => {
    const html = page(
      `<div class="toc"><a href="#Índice">Índice</a></div><p>` +
        `<a href="/wiki/Do%C3%B1a_Perfecta/I" title="Doña Perfecta/I">I</a> - ` +
        `<a href="/wiki/Do%C3%B1a_Perfecta/II" title="Doña Perfecta/II"><b>II</b></a> - ` +
        `<a href="/w/index.php?title=Do%C3%B1a_Perfecta/III&amp;action=edit&amp;redlink=1" class="new" title="Doña Perfecta/III (la página no existe)">III</a> - ` +
        `<a href="/wiki/Categor%C3%ADa:Novelas" title="Categoría:Novelas">Novelas</a> ` +
        `<a href="/wiki/%C3%8Dndice:Do%C3%B1a_Perfecta_(1876).pdf" title="Índice:Doña Perfecta (1876).pdf">scan</a> ` +
        `<a href="https://es.wikipedia.org/wiki/Do%C3%B1a_Perfecta" class="extiw" title="w:Doña Perfecta">Wikipedia</a> ` +
        `<a href="#Índice" title="Índice">arriba</a></p>`,
    );
    expect(pageLinks(html)).toEqual([
      { title: "Doña Perfecta/I", text: "I", missing: false },
      { title: "Doña Perfecta/II", text: "II", missing: false },
      { title: "Doña Perfecta/III", text: "III", missing: true },
    ]);
  });
});

describe("pinned", () => {
  it("returns the text when its digest matches and names the new digest when it does not", () => {
    const paragraphs = ["En la venta del Molinillo…", "Saliéronse los dos a sestear…"];
    expect(pinned(paragraphs, textSha256(paragraphs), "rinconete")).toBe(paragraphs);
    expect(() => pinned([...paragraphs, "más"], textSha256(paragraphs), "rinconete")).toThrow(/^rinconete: the text has changed \(sha256 [0-9a-f]{64}\)$/);
  });
});

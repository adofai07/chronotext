// Tests for the Wikisource helpers, scripts/lib/sources/wikisource.mjs, as each wiki is configured. The Spanish names
// (scripts/works/es/_wikisource.mjs) have their own tests beside them; these are about what the wikis change: hosts and
// cache folders, namespaces, the words of a red link, a decorated initial set as text, the scan pages a text comes
// from and their proofreading, and a wiki's own pacing.
//
// Nothing here touches the network: the helpers get a fake Wikimedia API as helpers.wsFetch, or, for the pacing, a
// fetcher of the wiki's own over a fake fetch, a fake clock and a cache in a temporary folder. The French HTML is
// shaped as fr.wikisource renders a chapter (Madame Bovary, première partie, chapitre I, revision 10429205).

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import * as spanish from "../../works/es/_wikisource.mjs";
import { BREAK, PROOFREAD, WIKISOURCES, createWikisource, wikisource } from "./wikisource.mjs";

const tmp = mkdtempSync(join(tmpdir(), "wikisource-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

const fr = wikisource("fr");
const de = wikisource("de");
const SCAN = "Page:Flaubert - Madame Bovary, Conard, 1910.djvu";

/** A chapter as fr.wikisource renders it: header and footer boxes, page numbers, a lettrine, a {{corr}}, a note, a red link. */
const CHAPTER = `<div class="mw-content-ltr mw-parser-output" lang="fr" dir="ltr"><p><br />
</p>
<div class="prp-pages-output" lang="fr">
<div itemscope="" itemtype="http&#58;//schema.org/Chapter"><div id="headertemplate" class="ws-noexport"><div class="headertemplate"><div class="headertemplate-author"><a href="/wiki/Auteur:Gustave_Flaubert" title="Auteur:Gustave Flaubert">Gustave Flaubert</a></div><div class="headertemplate-title"><a href="/wiki/Madame_Bovary" title="Madame Bovary">Madame Bovary</a></div></div></div>
<div class="footertemplate ws-noexport"><span id="headernext"><a href="/wiki/Madame_Bovary/Premi%C3%A8re_partie/2" title="Madame Bovary/Première partie/2">Chapitre II</a></span></div>
<div id="ws-data" class="ws-noexport" style="display:none;speak:none"><span class="ws-scan">Flaubert - Madame Bovary, Conard, 1910.djvu</span><span class="ws-progress">T</span></div>
<p><span><span class="pagenum ws-pagenum" id="1" title="${SCAN}/26"></span></span>
</p><p><br />
</p>
<h3 id="I" class="tmp mw-html-heading" style=""> I</h3>
<p><br />
<span style="font-size:0; line-height:0; display:block" class="lettrine"><br /></span><span class="dropinitial" style="text-indent:0; display: block; font-size: 3em; float: left;">N </span><span class="sc">ous</span> étions à l’étude, quand le Proviseur entra<sup id="cite_ref-1" class="reference"><a href="#cite_note-1">1</a></sup>.
</p><p>— Levez-vous, reprit le professeur, et dites-moi votre nom.
</p><p>Le <i>nouveau</i> articula, d’une <span class="coquille" title="voie">voix</span> bredouillante, un nom inintelligible.
</p><p>— Répétez&#160;!
</p><p>Le <i>nouveau</i> lança à&#32;<span><span class="pagenum ws-pagenum" id="4" title="${SCAN}/29"></span></span>pleins poumons ce mot&#160;: <i>Charbovari</i>.
</p><p style="text-align:center">* * *
</p><p><a href="/w/index.php?title=Page:Flaubert_-_Madame_Bovary,_Conard,_1910.djvu/30&amp;action=edit&amp;redlink=1" class="new" title="${SCAN}/30 (page inexistante)">${SCAN}/30</a>
</p>
<div class="mw-references-wrap"><ol class="references"><li id="cite_note-1">Note de l’éditeur.</li></ol></div>
</div></div></div>`;

/** An index page: its chapters, with the links that are never one. */
const INDEX = `<div class="mw-parser-output"><ul>
<li><a href="/wiki/Madame_Bovary/Premi%C3%A8re_partie/1" title="Madame Bovary/Première partie/1">Chapitre I</a></li>
<li><a href="/wiki/Auteur:Gustave_Flaubert" title="Auteur:Gustave Flaubert">Flaubert</a></li>
<li><a href="/wiki/Livre:Flaubert_-_Madame_Bovary,_Conard,_1910.djvu" title="Livre:Flaubert - Madame Bovary, Conard, 1910.djvu">le livre</a></li>
<li><a href="/wiki/Discussion_Livre:X" title="Discussion Livre:X">discussion</a></li>
<li><a href="/wiki/Cat%C3%A9gorie:Romans" title="Catégorie:Romans">Romans</a></li>
<li><a href="#Notes" title="Notes">notes</a></li>
<li><a href="/w/index.php?title=Madame_Bovary/Troisi%C3%A8me_partie/12&amp;redlink=1" class="new" title="Madame Bovary/Troisième partie/12 (page inexistante)">Chapitre XII</a></li>
</ul></div>`;

function fakeResponse(status, body = "", headers = {}) {
  return { ok: status >= 200 && status < 300, status, headers: { get: (k) => headers[k.toLowerCase()] ?? null }, text: async () => body };
}

/**
 * A fake API over `pages` ({ title, pageid, revisions: [{ revid, content, html }] }) and `qualities` (scan page title
 * → quality): answers action=parse by oldid, prop=revisions by revids or titles and prop=proofread by titles, as
 * MediaWiki does with formatversion=2.
 */
function fakeApi(pages, qualities = {}) {
  const requests = [];
  const answer = (url) => {
    const q = Object.fromEntries(new URL(url).searchParams);
    requests.push({ host: new URL(url).host, ...q });
    if (q.action === "parse") {
      const page = pages.find((p) => p.revisions.some((r) => r.revid === Number(q.oldid)));
      if (!page) return JSON.stringify({ error: { code: "nosuchrevid", info: `There is no revision with ID ${q.oldid}.` } });
      const rev = page.revisions.find((r) => r.revid === Number(q.oldid));
      return JSON.stringify({ parse: { title: page.title, pageid: page.pageid, revid: rev.revid, text: rev.html } });
    }
    if (q.prop === "proofread") {
      const normalized = [];
      const answered = q.titles.split("|").map((asked) => {
        const title = asked.replace(/_/g, " ");
        if (title !== asked) normalized.push({ from: asked, to: title });
        if (!title.includes(":")) return { pageid: 1, ns: 0, title };
        return title in qualities ? { pageid: 2, ns: 104, title, proofread: { quality: qualities[title], quality_text: "…" } } : { ns: 104, title, missing: true };
      });
      return JSON.stringify({ batchcomplete: true, query: { ...(normalized.length ? { normalized } : {}), pages: answered } });
    }
    const page = pages.find((p) => p.revisions.some((r) => r.revid === Number(q.revids)));
    const rev = page.revisions.find((r) => r.revid === Number(q.revids));
    return JSON.stringify({ query: { pages: [{ pageid: page.pageid, ns: 0, title: page.title, revisions: [{ revid: rev.revid, timestamp: "2026-12-03T19:48:06Z", slots: { main: { content: rev.content } } }] }] } });
  };
  return { requests, answer };
}

/** helpers whose wsFetch answers from the fake API and records each cache name it was given. */
function fakeHelpers(pages, qualities) {
  const api = fakeApi(pages, qualities);
  const names = [];
  const wsFetch = async (helpers, url, name, { validate } = {}) => {
    names.push(name);
    const text = api.answer(url);
    validate?.(text);
    return text;
  };
  return { helpers: { wsFetch }, names, requests: api.requests };
}

const BOVARY = [{ title: "Madame Bovary/Première partie/1", pageid: 1685, revisions: [{ revid: 10429205, content: '<pages index="Flaubert - Madame Bovary, Conard, 1910.djvu" from=26 to=30 />', html: CHAPTER }] }];

describe("WIKISOURCES and wikisource(lang)", () => {
  it("configures es.wikisource as the Spanish modules read it, and fr and de beside it", () => {
    expect(Object.keys(WIKISOURCES).sort()).toEqual(["de", "es", "fr"]);
    expect([WIKISOURCES.es.host, WIKISOURCES.es.cache, WIKISOURCES.es.page, WIKISOURCES.es.redLink]).toEqual(["https://es.wikisource.org", "es/ws", "Página", "(la página no existe)"]);
    expect([fr.host, fr.api, fr.cache, fr.page, fr.index]).toEqual(["https://fr.wikisource.org", "https://fr.wikisource.org/w/api.php", "fr/ws", "Page", "Livre"]);
    expect([de.host, de.cache, de.page, de.index]).toEqual(["https://de.wikisource.org", "de/ws", "Seite", "Index"]);
    expect([WIKISOURCES.fr.redLink, WIKISOURCES.de.redLink]).toEqual(["(page inexistante)", "(Seite nicht vorhanden)"]);
    // Each wiki's helpers are made once, and the Spanish names are es.wikisource's.
    expect(wikisource("fr")).toBe(fr);
    expect(spanish.renderedText).toBe(wikisource("es").renderedText);
    expect([spanish.WS_HOST, spanish.WS_API]).toEqual(["https://es.wikisource.org", "https://es.wikisource.org/w/api.php"]);
    expect(() => wikisource("it")).toThrow(/no settings for "it"/);
  });

  it("asks each wiki's own host and caches its answers in its own folder", async () => {
    const { helpers, names, requests } = fakeHelpers(BOVARY);
    const rendered = await fr.wsRendered(helpers, 10429205, { title: "Madame Bovary/Première partie/1" });
    expect(rendered).toMatchObject({ title: "Madame Bovary/Première partie/1", pageid: 1685, revid: 10429205 });
    expect((await fr.wsRevision(helpers, 10429205)).content).toMatch(/^<pages index=/);
    expect(names).toEqual(["fr/ws/parse-10429205.json", "fr/ws/rev-10429205.json"]);
    expect(requests.map((r) => r.host)).toEqual(["fr.wikisource.org", "fr.wikisource.org"]);
    await de.wsRendered(helpers, 10429205);
    expect(names.at(-1)).toBe("de/ws/parse-10429205.json");
    expect(requests.at(-1).host).toBe("de.wikisource.org");
  });
});

describe("renderedText, pageLinks and scanPages on fr.wikisource", () => {
  it("reads a chapter without its furniture, its lettrine as one word, and lists the page nobody has typed", () => {
    const { headings, paragraphs, missingPages } = fr.renderedText(CHAPTER);
    expect(headings).toEqual([{ level: 3, title: "I", index: 0 }]);
    expect(paragraphs).toEqual([
      "Nous étions à l’étude, quand le Proviseur entra.",
      "— Levez-vous, reprit le professeur, et dites-moi votre nom.",
      "Le nouveau articula, d’une voix bredouillante, un nom inintelligible.",
      "— Répétez !",
      "Le nouveau lança à pleins poumons ce mot : Charbovari.",
      BREAK,
    ]);
    expect(missingPages).toEqual([`${SCAN}/30`]);
  });

  it("lists the scan pages a text is transcluded from, typed or not, in order", () => {
    expect(fr.scanPages(CHAPTER)).toEqual([`${SCAN}/26`, `${SCAN}/29`, `${SCAN}/30`]);
    // A page of another wiki's namespace is none of this one's.
    expect(de.scanPages(CHAPTER)).toEqual([]);
  });

  it("lists an index page's chapters, never a page of the wiki's other namespaces", () => {
    expect(fr.pageLinks(INDEX)).toEqual([
      { title: "Madame Bovary/Première partie/1", text: "Chapitre I", missing: false },
      { title: "Madame Bovary/Troisième partie/12", text: "Chapitre XII", missing: true },
    ]);
    // The chapter's own links are all furniture or scan pages.
    expect(fr.pageLinks(CHAPTER)).toEqual([]);
  });
});

describe("renderedText and pageLinks on de.wikisource", () => {
  const html = `<div class="mw-parser-output"><p><span class="pagenum ws-pagenum" title="Seite:Die Gartenlaube (1853) 001.jpg"></span>Es war einmal ein König.</p>
<p><a href="/w/index.php?title=Seite:Die_Gartenlaube_(1853)_002.jpg&amp;redlink=1" class="new" title="Seite:Die Gartenlaube (1853) 002.jpg (Seite nicht vorhanden)">[2]</a></p>
<ul><li><a href="/wiki/Johann_Wolfgang_von_Goethe" title="Johann Wolfgang von Goethe">Goethe</a></li>
<li><a href="/wiki/Kategorie:M%C3%A4rchen" title="Kategorie:Märchen">Märchen</a></li>
<li><a href="/wiki/Index:Die_Gartenlaube_(1853)" title="Index:Die Gartenlaube (1853)">Index</a></li>
<li><a href="/wiki/Benutzer_Diskussion:X" title="Benutzer Diskussion:X">X</a></li></ul></div>`;

  it("takes a red link to a Seite: page as a missing scan page, without the words MediaWiki adds", () => {
    const { paragraphs, missingPages } = de.renderedText(html);
    expect(paragraphs[0]).toBe("Es war einmal ein König.");
    expect(missingPages).toEqual(["Seite:Die Gartenlaube (1853) 002.jpg"]);
    expect(de.scanPages(html)).toEqual(["Seite:Die Gartenlaube (1853) 001.jpg", "Seite:Die Gartenlaube (1853) 002.jpg"]);
  });

  it("keeps a link to an author, whose page de.wikisource keeps in the main namespace, and drops the other namespaces", () => {
    expect(de.pageLinks(html).map((link) => link.title)).toEqual(["Johann Wolfgang von Goethe"]);
  });
});

describe("pageQualities and checkQuality", () => {
  const qualities = { [`${SCAN}/26`]: 4, [`${SCAN}/27`]: 3, [`${SCAN}/28`]: 1, [`${SCAN}/29`]: 0, [`${SCAN}/31`]: 2 };

  it("gives each scan page ProofreadPage's quality, by the title as given, and a missing page as missing", async () => {
    const { helpers, names, requests } = fakeHelpers([], qualities);
    const found = await fr.pageQualities(helpers, [`${SCAN}/26`, `${SCAN}/28`, `${SCAN.replaceAll(" ", "_")}/29`, `${SCAN}/30`]);
    expect([...found]).toEqual([
      [`${SCAN}/26`, { quality: 4, text: "validated" }],
      [`${SCAN}/28`, { quality: 1, text: "not proofread" }],
      [`${SCAN.replaceAll(" ", "_")}/29`, { quality: 0, text: "without text" }],
      [`${SCAN}/30`, { quality: null, text: "missing" }],
    ]);
    expect(requests).toMatchObject([{ host: "fr.wikisource.org", action: "query", prop: "proofread" }]);
    expect(names[0]).toMatch(/^fr\/ws\/quality-[0-9a-f]{12}\.json$/);
  });

  it("asks at most 50 titles at a time, and only for scan pages", async () => {
    const { helpers, requests } = fakeHelpers([], Object.fromEntries(Array.from({ length: 60 }, (_, i) => [`${SCAN}/${i + 1}`, 3])));
    const found = await fr.pageQualities(helpers, Array.from({ length: 60 }, (_, i) => `${SCAN}/${i + 1}`));
    expect(found.size).toBe(60);
    expect(requests.map((r) => r.titles.split("|").length)).toEqual([50, 10]);
    await expect(fr.pageQualities(helpers, ["Madame Bovary"])).rejects.toThrow(/"Madame Bovary" is not a Page: page/);
    await expect(de.pageQualities(helpers, [`${SCAN}/26`])).rejects.toThrow(/is not a Seite: page/);
  });

  it("throws for a page below proofread the module has not accepted, and for one it accepts that is proofread now", async () => {
    expect(PROOFREAD).toBe(3);
    const { helpers } = fakeHelpers([], qualities);
    const pages = [`${SCAN}/26`, `${SCAN}/27`, `${SCAN}/28`, `${SCAN}/29`, `${SCAN}/30`];
    await expect(fr.checkQuality(helpers, pages, { what: "madame-bovary" })).rejects.toThrow(
      `madame-bovary: scan pages not proofread: ${SCAN}/28 (not proofread), ${SCAN}/29 (without text), ${SCAN}/30 (missing)`,
    );
    const accepted = await fr.checkQuality(helpers, pages, { accept: [`${SCAN}/28`, `${SCAN}/29`, `${SCAN}/30`] });
    expect(accepted.get(`${SCAN}/27`)).toEqual({ quality: 3, text: "proofread" });
    await expect(fr.checkQuality(helpers, [`${SCAN}/26`, `${SCAN}/31`], { accept: [`${SCAN}/26`, `${SCAN}/31`] })).rejects.toThrow(`accepted but proofread now: ${SCAN}/26 (validated)`);
  });
});

describe("a wiki's own pacing", () => {
  function fakeClock() {
    let t = 1_000_000;
    const sleeps = [];
    return { now: () => t, sleep: async (ms) => (sleeps.push(ms), (t += ms)), sleeps };
  }

  it("spaces fr.wikisource's requests 3.5 s apart and waits out a 429's Retry-After, as createPacedFetcher does", async () => {
    const clock = fakeClock();
    const replies = [fakeResponse(200, JSON.stringify({ parse: { title: "A", pageid: 1, revid: 1, text: "<p>a</p>" } })), fakeResponse(429, "", { "retry-after": "30" }), fakeResponse(200, JSON.stringify({ parse: { title: "B", pageid: 2, revid: 2, text: "<p>b</p>" } }))];
    const seen = [];
    const cacheDir = join(tmp, "paced");
    const paced = { cacheDir, stampFile: join(cacheDir, "stamp"), sleep: clock.sleep, now: clock.now, fetchImpl: async (url) => (seen.push(new URL(url).host), replies.shift()) };
    const own = createWikisource(WIKISOURCES.fr, { ...paced, interval: 1, retries: 0 });
    expect((await own.wsRendered({}, 1)).html).toBe("<p>a</p>");
    expect((await own.wsRendered({}, 2)).html).toBe("<p>b</p>");
    // The wiki's interval and retries hold whatever the options say: 3.5 s before the second request, then the 30 s
    // the 429 asked for, which leaves no more of the interval to wait before the retry.
    expect(clock.sleeps).toEqual([3500, 30000]);
    expect(seen).toEqual(["fr.wikisource.org", "fr.wikisource.org", "fr.wikisource.org"]);
    // Cached from then on.
    expect((await own.wsRendered({}, 1)).html).toBe("<p>a</p>");
    expect(seen).toHaveLength(3);
  });
});

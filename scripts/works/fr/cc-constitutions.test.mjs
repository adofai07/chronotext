// Tests for the Conseil constitutionnel pages helper, scripts/works/fr/_cc-constitutions.mjs.
//
// The page here is shaped as the site's (its title, a sidebar, the text block with its field, a picture block),
// trimmed. The "cached pages" suite reads the pages in .cache/web/fr/cc when they are there (it never downloads),
// and is skipped otherwise.

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ROOT } from "../ko/_http.mjs";
import { CC_CREDIT, CC_PAGES, ccArticleLabel, ccArticleStart, ccPage, ccText, ccUrl } from "./_cc-constitutions.mjs";

/** A page as the site sets one, around `field` (the text field's inner HTML). */
const page = (field, title = "Constitution de 1791") => `<!DOCTYPE html>
<html lang="fr"><head><title>${title} | Conseil constitutionnel</title></head><body>
<main role="main"><article class="node node--type-page node--view-mode-full"><div class="node__content">
<header ><div  class="right"><h1 class="title">${title}</h1><div class="social-network-buttons"><a href="" class="print">Imprimer</a></div></div></header>
<div  class="container"><aside class="sidebar"><div class="toc-summary"><h2>Sommaire</h2><ul><li><a href="#titre_premier">Titre Premier</a></li></ul></div></aside>
<div  class="content">
<div class="field field--name-field-reference-paragraph field__items">
<div class="field__item">  <div class="paragraph paragraph--type--texte paragraph--view-mode--default">
<div class="clearfix text-formatted field field--name-field-texte field--type-text-long field--label-hidden field__item">${field}</div>
</div></div>
<div class="field__item">  <div class="paragraph paragraph--type--diaporama paragraph--view-mode--default">
<div class="field field--name-field-legende">Une image et sa légende</div>
</div></div>
</div></div></div></div></article></main></body></html>`;

const FIELD = `<p>L'Assemblée nationale voulant établir la Constitution française&nbsp;:</p>
<h2 id="titre_premier" data-summary="Titre Premier - Dispositions fondamentales">Titre Premier - Dispositions fondamentales</h2>
<p>La Constitution garantit, comme droits naturels et civils&nbsp;:</p>
<p>1&nbsp;° Que tous les citoyens sont admissibles aux places&nbsp;;</p>
<h2 id="titre_ii" data-summary="Titre II">Titre II - De la division du royaume</h2>
<p><strong>Article 1.</strong> - Le Royaume est un et indivisible.</p>
<p><strong>Article 2.</strong> - Sont citoyens français&nbsp;: <br>
- Ceux qui sont nés en France d'un père français&nbsp;; <br>
- Ceux qui, nés en pays étranger, viennent demeurer en France.</p>
<h3 id="section_premiere" data-summary="Section première">Section première. - Nombre des représentants.</h3>
<p>Article 1. Le nombre des représentants est de sept cent quarante-cinq, <strong>sauf</strong> ce qui suit.</p>
<h2 id="article_1er" data-summary="Article 1er">Article 1<sup>er</sup></h2>`;

describe("ccText", () => {
  it("reads the title and the text field alone, as headings and paragraphs, with an opening <strong> as a lead", () => {
    const { title, blocks, dropped } = ccText(page(FIELD));
    expect(title).toBe("Constitution de 1791");
    expect(dropped).toEqual([]);
    expect(blocks).toEqual([
      { type: "paragraph", lines: ["L'Assemblée nationale voulant établir la Constitution française\u00A0:"], lead: null },
      { type: "heading", level: 2, text: "Titre Premier - Dispositions fondamentales" },
      { type: "paragraph", lines: ["La Constitution garantit, comme droits naturels et civils\u00A0:"], lead: null },
      { type: "paragraph", lines: ["1° Que tous les citoyens sont admissibles aux places\u00A0;"], lead: null },
      { type: "heading", level: 2, text: "Titre II - De la division du royaume" },
      { type: "paragraph", lines: ["Article 1. - Le Royaume est un et indivisible."], lead: "Article 1." },
      { type: "paragraph", lines: ["Article 2. - Sont citoyens français\u00A0:", "- Ceux qui sont nés en France d'un père français\u00A0;", "- Ceux qui, nés en pays étranger, viennent demeurer en France."], lead: "Article 2." },
      { type: "heading", level: 3, text: "Section première. - Nombre des représentants." },
      { type: "paragraph", lines: ["Article 1. Le nombre des représentants est de sept cent quarante-cinq, sauf ce qui suit."], lead: null },
      { type: "heading", level: 2, text: "Article 1er" },
    ]);
    expect(JSON.stringify(blocks)).not.toMatch(/Sommaire|légende|Imprimer/);
  });

  it("drops the 1958 page's furniture inside its field, and lists it", () => {
    const { blocks, dropped } = ccText(page('<p>Texte intégral en vigueur à jour de la révision constitutionnelle du 8 mars 2024</p>\n<p><a href="/node/1/pdf">Version PDF</a></p>\n<h2 id="p" data-summary="PRÉAMBULE">PRÉAMBULE</h2>'));
    expect(dropped).toEqual(["Texte intégral en vigueur à jour de la révision constitutionnelle du 8 mars 2024", "Version PDF"]);
    expect(blocks).toEqual([{ type: "heading", level: 2, text: "PRÉAMBULE" }]);
  });

  it("throws on markup the page broke, and reads it once the module's errata mend it", () => {
    const broken = page("<p>Article 1. - Le peuple français sera consulté sur cette question&nbsp;:<br>\n«&nbsp;em>Napoléon Bonaparte sera-t-il Consul à vie&nbsp;?</em&nbsp;»</p>");
    expect(() => ccText(broken)).toThrow(/a stray "<"/);
    const errata = [
      ["«&nbsp;em>Napoléon", "«&nbsp;<em>Napoléon"],
      ["</em&nbsp;»", "</em>&nbsp;»"],
    ];
    expect(ccText(broken, { errata }).blocks[0].lines).toEqual(["Article 1. - Le peuple français sera consulté sur cette question\u00A0:", "«\u00A0Napoléon Bonaparte sera-t-il Consul à vie\u00A0?\u00A0»"]);
    expect(() => ccText(page("<p>«&nbsp;em>Napoléon</p>"))).toThrow(/markup left in the text/);
  });

  it("throws on an unknown tag or entity, and on a page with no text block or several", () => {
    expect(() => ccText(page("<p>a <table>b</table></p>"))).toThrow(/unexpected tag <table>/);
    expect(() => ccText(page("<p>a&eacute;</p>"))).toThrow(/unknown entity &eacute;/);
    expect(() => ccText(page("<p>a</p>").replace("paragraph--type--texte ", "paragraph--type--autre "))).toThrow(/0 text blocks/);
  });
});

describe("article labels", () => {
  it("label an article's heading or lead as the corpus does, or give null", () => {
    expect(["Article 1.", "ARTICLE PREMIER.", "ARTICLE 72-2.", "Article 1er", "Art. 5", "ART. 11.", "Article 2 bis."].map(ccArticleLabel)).toEqual([
      "Article 1",
      "Article premier",
      "Article 72-2",
      "Article 1er",
      "Article 5",
      "Article 11",
      "Article 2 bis",
    ]);
    expect(["Titre II - Du Parlement", "PRÉAMBULE", "Article", "Articles 1 à 5"].map(ccArticleLabel)).toEqual([null, null, null, null]);
  });

  it("split a paragraph that opens with its article's number", () => {
    expect(ccArticleStart("Article 10. - Les règles que les officiers municipaux…")).toEqual({ label: "Article 10", text: "Les règles que les officiers municipaux…" });
    expect(ccArticleStart("Article 1. Le nombre des représentants…")).toEqual({ label: "Article 1", text: "Le nombre des représentants…" });
    expect(ccArticleStart("Art. 1er. – La France est une République.")).toEqual({ label: "Article 1er", text: "La France est une République." });
    expect(ccArticleStart("Le Royaume est un et indivisible.")).toBe(null);
  });
});

describe("pages and credit", () => {
  it("list the sixteen pages in date order, each pinned, the 1958 page last", () => {
    expect(CC_PAGES).toHaveLength(16);
    expect(CC_PAGES[0].slug).toBe("declaration-des-droits-de-l-homme-et-du-citoyen-de-1789");
    expect(CC_PAGES.at(-1).slug).toBe("texte-integral-de-la-constitution-du-4-octobre-1958-en-vigueur");
    expect(CC_PAGES.every((p) => /^[0-9a-f]{64}$/.test(p.sha256))).toBe(true);
    expect(ccUrl(CC_PAGES[1])).toBe("https://www.conseil-constitutionnel.fr/les-constitutions-dans-l-histoire/constitution-de-1791");
    expect(CC_CREDIT.text).not.toMatch(/^Source/);
  });

  it("fetch a page through fetchBytes and refuse one that is not the pinned page", async () => {
    const asked = [];
    const helpers = { fetchBytes: async (url, name) => (asked.push([url, name]), Buffer.from("<html>autre</html>")) };
    await expect(ccPage(helpers, "constitution-de-1791")).rejects.toThrow(/SHA-256 .*the page has changed/);
    expect(asked).toEqual([["https://www.conseil-constitutionnel.fr/les-constitutions-dans-l-histoire/constitution-de-1791", "fr/cc/constitution-de-1791.html"]]);
    await expect(ccPage(helpers, "constitution-de-1792")).rejects.toThrow(/no page/);
  });
});

const CACHE = resolve(ROOT, ".cache/web/fr/cc");
const cached = CC_PAGES.every((p) => existsSync(resolve(CACHE, `${p.slug}.html`)));
/** What the an X page broke ("«&nbsp;em>…</em&nbsp;»"), mended as a module will. */
const ERRATA = { "constitution-du-16-thermidor-an-x": [["«&nbsp;em>Napoléon", "«&nbsp;<em>Napoléon"], ["</em&nbsp;»", "</em>&nbsp;»"]] };

describe.skipIf(!cached)("cached pages", () => {
  it("are the pinned pages, and each reads with its title and some text", async () => {
    const helpers = { fetchBytes: async (url, name) => readFileSync(resolve(ROOT, ".cache/web", name)) };
    for (const p of CC_PAGES) {
      const html = await ccPage(helpers, p.slug);
      expect(createHash("sha256").update(html, "utf8").digest("hex")).toBe(p.sha256);
      const { title, blocks } = ccText(html, { errata: ERRATA[p.slug] ?? [], where: p.slug });
      expect(title).toBe(p.title);
      expect(blocks.length).toBeGreaterThan(10);
    }
  });

  it("set the DDHC's seventeen articles as headings, and the 1958 page's furniture apart", async () => {
    const read = (slug) => ccText(readFileSync(resolve(CACHE, `${slug}.html`), "utf8"), { where: slug });
    const ddhc = read("declaration-des-droits-de-l-homme-et-du-citoyen-de-1789");
    expect(ddhc.blocks.filter((b) => b.type === "heading").map((b) => ccArticleLabel(b.text))).toEqual(["Article 1er", ...Array.from({ length: 16 }, (_, i) => `Article ${i + 2}`)]);
    const c1958 = read("texte-integral-de-la-constitution-du-4-octobre-1958-en-vigueur");
    expect(c1958.dropped).toEqual(["Texte intégral en vigueur à jour de la révision constitutionnelle du 8 mars 2024", "Version PDF"]);
    expect(c1958.blocks.slice(0, 2).map((b) => b.text ?? b.lines[0].slice(0, 40))).toEqual(["PRÉAMBULE", "Le peuple français proclame solennelleme"]);
  });
});

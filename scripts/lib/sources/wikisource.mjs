// Wikisource fetching and text extraction for the work modules, one set of helpers per wiki (WIKISOURCES: es, fr, de).
//
//   wikisource(lang) → the helpers below, bound to that wiki: its host, its namespaces, the words it adds to a red
//                      link's title, the folder its answers are cached in and how far apart its requests go
//
// Most Wikisource texts are transcluded from the pages of a scan (<pages index=… from=… to=…/>, or include=…), in the
// wiki's page namespace (Página:, Page:, Seite:), whose wikitext lives on those pages and uses the scan's own
// templates, so a work's text is read from the page as MediaWiki renders it (action=parse) rather than from its
// wikitext; a text typed straight into its page renders the same way, and one reader serves both.
//
// Fetching (paced and cached through the fetchers of scripts/works/ko/_http.mjs, which space requests to every
// Wikimedia host alike, through one stamp file shared across build processes, and retry on HTTP 429 and 503 after the
// Retry-After the wiki asks for):
//   wsLatest(helpers, titles)              → Map(title as given → { title, pageid, revid, timestamp }), to pin
//   wsRevision(helpers, revid, { title })  → { title, pageid, revid, timestamp, content }: the wikitext
//   wsRendered(helpers, revid, { title })  → { title, pageid, revid, html }: the revision as rendered
//   wsRenderedPages(helpers, revids)       → the same for several, in order
//   pageQualities(helpers, titles)         → Map(scan page → { quality, text }): ProofreadPage's status of each
//   checkQuality(helpers, titles, options) → the same, after throwing for any page not proofread the module has not
//                                            accepted
// Reading the rendered HTML:
//   renderedText(html) → { headings, paragraphs, missingPages }, the page's text without its furniture
//   pageLinks(html)    → the pages its text links to, in order (an index page's chapters)
//   scanPages(html)    → the scan pages its text is transcluded from, in order
// Pinning: textSha256 and pinned, from pin.mjs (re-exported).
//
// Rendering a pinned revision renders the scan pages it transcludes as they stand on the day it is fetched, so the
// revid pins the page but not the scan's pages under it. The cache holds the text fixed from then on, and a module pins
// the digest of the paragraphs it takes (`pinned`), so that a refreshed cache that brings a proofreader's later change
// fails loudly instead of changing the book quietly.
//
// Proofreading: ProofreadPage gives each scan page a quality, 0 (without text), 1 (not proofread), 2 (problematic),
// 3 (proofread) or 4 (validated). A text is only as good as its pages, so a module checks the pages it takes
// (scanPages, and renderedText's missingPages, which have no quality at all) with checkQuality, which throws for a
// page below 3 (PROOFREAD) unless the module accepts it by title, as an edition fact someone has looked at: a blank
// page marked "without text", or a page whose remaining fault the module puts right itself.

import { decodeEntities } from "../html.mjs";
import { createPacedFetcher, shortHash, wsFetch } from "../../works/ko/_http.mjs";
import { BREAK, normalizeTitle } from "../../works/ko/_wikisource.mjs";

export { BREAK, isBreak, normalizeTitle } from "../../works/ko/_wikisource.mjs";
export { pinned, textSha256 } from "./pin.mjs";

/** The API's limit for titles per query (anonymous). */
export const WS_BATCH_LIMIT = 50;
/** The lowest ProofreadPage quality a scan page passes checkQuality with unless the module accepts it: proofread. */
export const PROOFREAD = 3;
/** ProofreadPage's qualities by number, for messages (the wiki's own words for them are in its language). */
const QUALITY_NAMES = ["without text", "not proofread", "problematic", "proofread", "validated"];

/**
 * Each wiki's settings:
 * - `host`, and `cache`, the folder under .cache/web its answers are cached in;
 * - `page` and `index`, its namespaces for a scan's pages and for the scan's index;
 * - `redLink`, the words MediaWiki adds to the title of a link to a page that does not exist, in the wiki's language;
 * - `namespaces`, those whose links are never a chapter of a work (pageLinks), by their names and the English
 *   canonical ones, talk pages included through the words that may follow a name ("Usuario discusión:",
 *   "Discussion Livre:", "Benutzer Diskussion:");
 * - `dropInitial`, the class of the span a decorated initial is set in as text, whose space after the letter is
 *   layout (fr.wikisource's {{Lettrine}}: "N " before "ous étions");
 * - `interval` and `retries`, for a wiki that answers HTTP 429 readily: fr.wikisource answered requests about 3.5 s
 *   apart, honouring Retry-After, where 1.5 s (the shared fetcher's) brought 429s. A wiki without them uses the
 *   shared Wikimedia fetcher.
 * es is as the Spanish work modules have read it from the start: its cache names and its namespaces may not change, or
 * a cached text would be fetched again.
 */
export const WIKISOURCES = {
  es: {
    host: "https://es.wikisource.org",
    cache: "es/ws",
    page: "Página",
    index: "Índice",
    redLink: "(la página no existe)",
    namespaces: ["Autor", "Archivo", "File", "Imagen", "Categoría", "Category", "Wikisource", "Ayuda", "Help", "Especial", "Special", "Plantilla", "Template", "Portal", "Índice", "Página", "Usuario", "Discusión", "Anexo", "MediaWiki", "Módulo"],
  },
  fr: {
    host: "https://fr.wikisource.org",
    cache: "fr/ws",
    page: "Page",
    index: "Livre",
    redLink: "(page inexistante)",
    namespaces: ["Auteur", "Fichier", "File", "Image", "Catégorie", "Category", "Wikisource", "Aide", "Help", "Spécial", "Special", "Modèle", "Template", "Portail", "Portal", "Livre", "Page", "Utilisateur", "User", "Discussion", "Talk", "Transwiki", "MediaWiki", "Module"],
    dropInitial: "dropinitial",
    interval: 3500,
    retries: 5,
  },
  de: {
    host: "https://de.wikisource.org",
    cache: "de/ws",
    page: "Seite",
    index: "Index",
    redLink: "(Seite nicht vorhanden)",
    namespaces: ["Datei", "File", "Bild", "Image", "Kategorie", "Category", "Wikisource", "Hilfe", "Help", "Spezial", "Special", "Vorlage", "Template", "Portal", "Index", "Seite", "Benutzer", "User", "Diskussion", "Talk", "MediaWiki", "Modul", "Module"],
  },
};

const bound = new Map();

/** The helpers of the wiki of `lang` (WIKISOURCES), made once per process, so a wiki's own fetcher paces all its requests. */
export function wikisource(lang) {
  if (!bound.has(lang)) {
    const config = WIKISOURCES[lang];
    if (!config) throw new Error(`wikisource: no settings for "${lang}" (WIKISOURCES in scripts/lib/sources/wikisource.mjs)`);
    bound.set(lang, createWikisource(config));
  }
  return bound.get(lang);
}

/** Escapes a string for a RegExp. */
const literal = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Rejects (and so never caches) a JSON API response that is not JSON or carries an error. */
function validateApi(text) {
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`Wikisource API: not JSON: ${text.slice(0, 120)}`);
  }
  if (json.error) throw new Error(`Wikisource API error ${json.error.code}: ${json.error.info}`);
}

const checkRevid = (revid, what) => {
  if (!Number.isInteger(Number(revid)) || Number(revid) <= 0) throw new Error(`${what}: bad revid ${revid}`);
};

/**
 * The helpers for one wiki's settings (see WIKISOURCES); wikisource(lang) gives those of a configured wiki. `paced`
 * are createPacedFetcher's options for a fetcher of the wiki's own (tests give a fake fetch, clock and cache folder),
 * under the wiki's `interval` and `retries`, which they cannot change; without them, a wiki that sets neither uses the
 * shared Wikimedia fetcher.
 */
export function createWikisource({ host, cache, page, index, redLink, namespaces, dropInitial, interval, retries }, paced) {
  const api = `${host}/w/api.php`;
  const apiUrl = (params) => `${api}?${new URLSearchParams(params)}`;
  const ownFetch = paced || interval || retries ? createPacedFetcher({ ...paced, ...(interval ? { interval } : {}), ...(retries ? { retries } : {}) }) : wsFetch;
  /** The fetcher to use: helpers.wsFetch when given (tests inject one), else the wiki's paced one. */
  const fetcher = (helpers) => helpers?.wsFetch ?? ownFetch;
  /** One api.php request as JSON (formatversion 2), cached under `name`. */
  const apiGet = async (helpers, params, name) => JSON.parse(await fetcher(helpers)(helpers, apiUrl({ ...params, format: "json", formatversion: "2" }), name, { validate: validateApi }));
  /** A red link's title without the words MediaWiki adds to it. */
  const RED_LINK = new RegExp(`\\s*${literal(redLink)}$`);
  /** Namespaces whose links are never a chapter of a work. */
  const OTHER_NAMESPACE = new RegExp(`^(${namespaces.join("|")})(\\s+[^:]*)?:`, "i");
  const isPageTitle = (title) => title.startsWith(`${page}:`);

  /**
   * The current revision of each title, without its text: a Map from each title exactly as given to
   * { title (normalised, after redirects), pageid, revid, timestamp }, in request order. Use it to find
   * the revids to pin, never in a build: it is cached under .cache/web/<cache>/<name>-<hash>.json like
   * everything else, so it answers for the day it was first asked until the build refreshes.
   */
  async function wsLatest(helpers, titles, { name = "latest" } = {}) {
    if (!Array.isArray(titles) || titles.length === 0) throw new Error("wsLatest: give titles");
    const result = new Map();
    for (let i = 0; i < titles.length; i += WS_BATCH_LIMIT) {
      const chunk = titles.slice(i, i + WS_BATCH_LIMIT);
      const params = { action: "query", prop: "revisions", rvprop: "ids|timestamp", titles: chunk.join("|"), redirects: "1" };
      const { query = {} } = await apiGet(helpers, params, `${cache}/${name}-${shortHash(JSON.stringify(params))}.json`);
      const aliases = new Map();
      for (const n of [...(query.normalized ?? []), ...(query.redirects ?? [])]) aliases.set(normalizeTitle(n.from), normalizeTitle(n.to));
      const pages = new Map((query.pages ?? []).map((p) => [normalizeTitle(p.title), p]));
      for (const key of chunk) {
        let title = normalizeTitle(key);
        for (let hops = 0; aliases.has(title) && aliases.get(title) !== title && hops < 5; hops++) title = aliases.get(title);
        const found = pages.get(title);
        const rev = found?.revisions?.[0];
        if (!found || found.missing || found.invalid || !rev) throw new Error(`Wikisource: missing "${key}"`);
        result.set(key, { title, pageid: found.pageid, revid: rev.revid, timestamp: rev.timestamp });
      }
    }
    return result;
  }

  /**
   * The wikitext of one pinned revision: { title, pageid, revid, timestamp, content }, cached under
   * .cache/web/<cache>/rev-<revid>.json (a revision never changes, so the cache cannot drift). With
   * `title`, throws unless the revision belongs to that page, which catches a mistyped revid.
   */
  async function wsRevision(helpers, revid, { title } = {}) {
    checkRevid(revid, "wsRevision");
    const params = { action: "query", prop: "revisions", rvprop: "content|ids|timestamp", rvslots: "main", revids: String(revid) };
    const { query = {} } = await apiGet(helpers, params, `${cache}/rev-${revid}.json`);
    if (query.badrevids) throw new Error(`Wikisource: missing revid ${revid}`);
    const found = (query.pages ?? []).find((p) => p.revisions?.some((r) => r.revid === Number(revid)));
    const rev = found?.revisions.find((r) => r.revid === Number(revid));
    const content = rev?.slots?.main?.content ?? rev?.content;
    if (typeof content !== "string") throw new Error(`Wikisource: no text for revid ${revid}${rev?.slots?.main?.texthidden ? " (hidden)" : ""}`);
    const result = { title: normalizeTitle(found.title), pageid: found.pageid, revid: rev.revid, timestamp: rev.timestamp, content };
    if (title != null && result.title !== normalizeTitle(title)) throw new Error(`Wikisource: revid ${revid} is "${result.title}", not "${normalizeTitle(title)}"`);
    return result;
  }

  /**
   * One pinned revision as MediaWiki renders it: { title, pageid, revid, html }, cached under
   * .cache/web/<cache>/parse-<revid>.json. The scan pages it transcludes come as they are when it is first
   * fetched (see the header). With `title`, throws unless the revision belongs to that page.
   */
  async function wsRendered(helpers, revid, { title } = {}) {
    checkRevid(revid, "wsRendered");
    const params = { action: "parse", oldid: String(revid), prop: "text|revid|displaytitle", disableeditsection: "1", disablelimitreport: "1" };
    const { parse } = await apiGet(helpers, params, `${cache}/parse-${revid}.json`);
    if (typeof parse?.text !== "string") throw new Error(`Wikisource: no rendered text for revid ${revid}`);
    const result = { title: normalizeTitle(parse.title), pageid: parse.pageid, revid: parse.revid, html: parse.text };
    if (result.revid !== Number(revid)) throw new Error(`Wikisource: asked to render revid ${revid}, got ${result.revid}`);
    if (title != null && result.title !== normalizeTitle(title)) throw new Error(`Wikisource: revid ${revid} is "${result.title}", not "${normalizeTitle(title)}"`);
    return result;
  }

  /** wsRendered for each [revid, title] or bare revid, in order, each a request and a cache entry of its own. */
  async function wsRenderedPages(helpers, revids) {
    const pages = [];
    for (const entry of revids) {
      const [revid, title] = Array.isArray(entry) ? entry : [entry];
      pages.push(await wsRendered(helpers, revid, { title }));
    }
    return pages;
  }

  /**
   * ProofreadPage's status of each scan page (titles in the wiki's page namespace): a Map from each title exactly as
   * given to { quality, text }, `quality` 0 to 4 (see the header) and `text` what it means, or { quality: null, text:
   * "missing" } for a page that does not exist. Asked WS_BATCH_LIMIT titles at a time and cached under
   * .cache/web/<cache>/<name>-<hash>.json, so the answer holds as long as the cache, as the rendered pages do. Throws
   * for a title outside the page namespace, which has no quality.
   */
  async function pageQualities(helpers, titles, { name = "quality" } = {}) {
    const result = new Map();
    for (let i = 0; i < titles.length; i += WS_BATCH_LIMIT) {
      const chunk = titles.slice(i, i + WS_BATCH_LIMIT);
      const outside = chunk.find((title) => !isPageTitle(normalizeTitle(title)));
      if (outside !== undefined) throw new Error(`pageQualities: "${outside}" is not a ${page}: page`);
      const params = { action: "query", prop: "proofread", titles: chunk.join("|") };
      const { query = {} } = await apiGet(helpers, params, `${cache}/${name}-${shortHash(JSON.stringify(params))}.json`);
      const aliases = new Map((query.normalized ?? []).map((n) => [normalizeTitle(n.from), normalizeTitle(n.to)]));
      const pages = new Map((query.pages ?? []).map((p) => [normalizeTitle(p.title), p]));
      for (const key of chunk) {
        const title = aliases.get(normalizeTitle(key)) ?? normalizeTitle(key);
        const found = pages.get(title);
        if (!found) throw new Error(`pageQualities: no answer for "${key}"`);
        if (found.missing) result.set(key, { quality: null, text: "missing" });
        else if (!Number.isInteger(found.proofread?.quality)) throw new Error(`pageQualities: "${key}" has no quality`);
        else result.set(key, { quality: found.proofread.quality, text: QUALITY_NAMES[found.proofread.quality] ?? `quality ${found.proofread.quality}` });
      }
    }
    return result;
  }

  /**
   * pageQualities for the scan pages a module takes, after checking them: throws, listing each page and its status,
   * unless every page is proofread or validated (PROOFREAD) or named in `accept`, and unless every page `accept` names
   * among them is still below that, so that the list stays the pages someone has looked at. `what` names the work in
   * the message.
   */
  async function checkQuality(helpers, titles, { accept = [], what = "Wikisource", name } = {}) {
    const qualities = await pageQualities(helpers, titles, name ? { name } : {});
    const accepted = new Set(accept.map(normalizeTitle));
    const below = [...qualities].filter(([title, { quality }]) => !(quality >= PROOFREAD) && !accepted.has(normalizeTitle(title)));
    if (below.length) throw new Error(`${what}: scan pages not proofread: ${below.map(([title, { text }]) => `${title} (${text})`).join(", ")}`);
    const stale = [...qualities].filter(([title, { quality }]) => quality >= PROOFREAD && accepted.has(normalizeTitle(title)));
    if (stale.length) throw new Error(`${what}: accepted but proofread now: ${stale.map(([title, { text }]) => `${title} (${text})`).join(", ")}`);
    return qualities;
  }

  /** A red link to a scan page: what ProofreadPage renders for a page of the range nobody has typed yet. */
  const isMissingScanPage = (node) => node.tag === "a" && hasClass(node, "new") && isPageTitle(decodeEntities(node.attrs.title ?? ""));
  /** The title of a scan page a red link points to, without the words MediaWiki adds to it. */
  const missingTitle = (node) => normalizeTitle(decodeEntities(node.attrs.title).replace(RED_LINK, ""));

  /**
   * The text of a rendered page: { headings: [{ level, title, index }], paragraphs, missingPages },
   * where `index` is the number of paragraphs before the heading. Everything under div.mw-parser-output
   * counts, so a page that transcludes several runs of scan pages (several prp-pages-output) gives them
   * all, in order. Furniture goes (SKIP_CLASS, SKIP_ID, anything the page hides with display:none, style
   * and script); every block (p, div, li, td, a poem's div …) is a paragraph of its own; <br> is a "\n"
   * inside its paragraph, so the lines of a poem or a play stay apart. Inside <pre>, where the source's
   * own line breaks are the layout (es.wikisource sets some verse as <div class="verse"><pre>…</pre>,
   * La Celestina's closing octaves among it), a newline is a "\n" too and a blank line ends the
   * paragraph, so each stanza is one. A paragraph of nothing but asterisks or an asterism is a BREAK.
   * A picture whose alt text is one capital letter is a decorated initial and reads as that letter;
   * other pictures read as nothing. A decorated initial set as text (`dropInitial`) reads as its letter,
   * without the space the template sets after it. Soft hyphens and zero-width characters go, blanks
   * collapse to one space and the result is NFC. A scan page the range names but nobody has typed renders
   * as a red link: it is left out of the text and listed in `missingPages` by title, and a module that
   * finds any there has an incomplete text.
   */
  function renderedText(html) {
    const headings = [];
    const paragraphs = [];
    const missingPages = [];
    let current = "";
    let pre = 0; // how many <pre> elements the walk is inside
    const flush = () => {
      const text = current
        .normalize("NFC")
        .replace(/[\u00AD\u200B\u200C\u200D\u2060\uFEFF]/g, "")
        .split("\n")
        .map((line) => line.replace(/[ \t\r\u00A0\u2009\u202F]+/g, " ").trim())
        .filter(Boolean)
        .join("\n");
      if (text) paragraphs.push(ORNAMENT.test(text) ? BREAK : text);
      current = "";
    };
    const walk = (node) => {
      if (typeof node === "string") {
        if (!pre) current += textOf(node);
        else
          decodeEntities(node)
            .split(PRE_BLANK_LINE)
            .forEach((part, i) => {
              if (i) flush();
              current += part;
            });
        return;
      }
      if (skipped(node)) return;
      if (isMissingScanPage(node)) {
        missingPages.push(missingTitle(node));
        return;
      }
      const heading = /^h([1-6])$/.exec(node.tag);
      if (heading) {
        flush();
        const saved = paragraphs.length;
        node.children.forEach(walk);
        const title = current.normalize("NFC").replace(/\s+/g, " ").trim();
        current = "";
        paragraphs.length = saved;
        if (title) headings.push({ level: Number(heading[1]), title, index: paragraphs.length });
        return;
      }
      if (node.tag === "br") {
        current += "\n";
        return;
      }
      // A decorated initial ({{Inicial}}) is a picture of the letter, with the letter as its alt text.
      if (node.tag === "img") {
        if (/^\p{Lu}$/u.test(node.attrs.alt ?? "")) current += node.attrs.alt;
        return;
      }
      if (dropInitial && hasClass(node, dropInitial)) {
        current += words(node).trim();
        return;
      }
      const block = BLOCK.has(node.tag);
      if (block) flush();
      if (node.tag === "pre") pre++;
      node.children.forEach(walk);
      if (node.tag === "pre") pre--;
      if (block) flush();
    };
    walk(body(html));
    flush();
    return { headings, paragraphs, missingPages };
  }

  /**
   * The pages a rendered page's text links to, in the order of the text: [{ title, text, missing }],
   * the header's previous and next links and the author's page left out with the rest of the furniture.
   * `title` is MediaWiki's (normalised; a red link's without the words it adds, `redLink`), `text` the
   * link's words, `missing` true for a red link. Only main-namespace pages count (none of `namespaces`),
   * and a link to a section of the page itself (#…) does not. For an index page this is its list of
   * chapters.
   */
  function pageLinks(html) {
    const links = [];
    const walk = (node) => {
      if (typeof node === "string" || skipped(node)) return;
      if (node.tag === "a" && node.attrs.title && !/^#/.test(node.attrs.href ?? "") && !/(^|\s)(extiw|external)(\s|$)/.test(node.attrs.class ?? "")) {
        const missing = hasClass(node, "new");
        const title = normalizeTitle(decodeEntities(node.attrs.title).replace(RED_LINK, ""));
        if (!OTHER_NAMESPACE.test(title)) links.push({ title, text: words(node).normalize("NFC").replace(/\s+/g, " ").trim(), missing });
        return;
      }
      node.children.forEach(walk);
    };
    walk(body(html));
    return links;
  }

  /**
   * The scan pages a rendered page's text is transcluded from, in order, each once: the pages ProofreadPage marks
   * with their numbers (span.pagenum, whose title is the page's), and those of the range nobody has typed (red links,
   * renderedText's missingPages). For checkQuality.
   */
  function scanPages(html) {
    const pages = [];
    const walk = (node) => {
      if (typeof node === "string") return;
      // A page number is furniture to the text, but it names the page; the rest of the furniture names none.
      if (/(^|\s)(pagenum|ws-pagenum)(\s|$)/.test(node.attrs.class ?? "") && isPageTitle(decodeEntities(node.attrs.title ?? ""))) {
        pages.push(normalizeTitle(decodeEntities(node.attrs.title)));
        return;
      }
      if (skipped(node)) return;
      if (isMissingScanPage(node)) {
        pages.push(missingTitle(node));
        return;
      }
      node.children.forEach(walk);
    };
    walk(body(html));
    return [...new Set(pages)];
  }

  return { host, api, cache, page, index, wsLatest, wsRevision, wsRendered, wsRenderedPages, pageQualities, checkQuality, renderedText, pageLinks, scanPages };
}

// ── Rendered HTML ────────────────────────────────────────────────────────────

const VOID = new Set(["br", "hr", "img", "link", "meta", "input", "wbr", "col", "area", "base", "source", "track", "embed", "param"]);
const SKIP_TAGS = new Set(["style", "script", "link", "meta", "noscript"]);
/**
 * Page furniture, by class: the header box and the download links (noprint, ws-noexport), the
 * ProofreadPage page numbers (pagenum, ws-pagenum), footnote markers and lists (reference,
 * references, mw-references-wrap), the table of contents and the other versions of a text
 * (interwiki-extra, which the page hides).
 */
const SKIP_CLASS = /(^|\s)(noprint|ws-noexport|mw-editsection|pagenum|ws-pagenum|reference|references|mw-references-wrap|mw-cite-backlink|catlinks|toc|interwiki-extra|mw-empty-elt)(\s|$)/;
const SKIP_ID = /^(headertemplate|toc|ws-data|nofooter)$/;
const HIDDEN = /display\s*:\s*none/i;
const BLOCK = new Set(["p", "div", "dd", "dt", "li", "blockquote", "center", "pre", "tr", "table", "ul", "ol", "dl", "section", "td", "th", "hr"]);
/** A paragraph of nothing but these marks is a scene break: asterisks, a dinkus, an asterism. */
const ORNAMENT = /^[\s*＊⁂·•]+$/u;

/** A small HTML tree: { tag, attrs, children } with strings for text, as MediaWiki's output needs. */
function parseHtml(html) {
  const root = { tag: "#root", attrs: {}, children: [] };
  const stack = [root];
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|([^<]+)|</g;
  for (let m; (m = re.exec(html)); ) {
    if (m[0].startsWith("<!--")) continue;
    if (m[5] !== undefined || m[0] === "<") {
      stack.at(-1).children.push(m[0]);
      continue;
    }
    const [, closing, rawTag, rawAttrs, selfClosing] = m;
    const tag = rawTag.toLowerCase();
    if (closing) {
      const at = stack.findLastIndex((node) => node.tag === tag);
      if (at > 0) stack.length = at;
      continue;
    }
    const attrs = {};
    for (const a of rawAttrs.matchAll(/([^\s=>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4] ?? "";
    const node = { tag, attrs, children: [] };
    stack.at(-1).children.push(node);
    if (!VOID.has(tag) && !selfClosing) stack.push(node);
  }
  return root;
}

const hasClass = (node, name) => new RegExp(`(^|\\s)${name}(\\s|$)`).test(node.attrs?.class ?? "");
const skipped = (node) => SKIP_TAGS.has(node.tag) || SKIP_CLASS.test(node.attrs.class ?? "") || SKIP_ID.test(node.attrs.id ?? "") || HIDDEN.test(node.attrs.style ?? "");

/** The node holding the page's own output (div.mw-parser-output), or the whole tree. */
function body(html) {
  const root = parseHtml(String(html));
  const find = (node) => {
    if (typeof node === "string") return null;
    if (hasClass(node, "mw-parser-output")) return node;
    for (const child of node.children) {
      const hit = find(child);
      if (hit) return hit;
    }
    return null;
  };
  return find(root) ?? root;
}

/** Text of an HTML text run outside <pre>: entities decoded, a newline in the source is a space. */
const textOf = (raw) => decodeEntities(raw).replace(/\n/g, " ");
/** The words of a node outside <pre>, its furniture left out. */
const words = (node) => (typeof node === "string" ? textOf(node) : skipped(node) ? "" : node.children.map(words).join(""));
/** A blank line inside <pre>: a newline, then nothing but blanks up to the next newline. */
const PRE_BLANK_LINE = /\n[^\S\n]*\n/;

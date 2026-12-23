// Spanish Wikisource (es.wikisource.org) fetching and text extraction for the Spanish work modules
// (a helper, not a work: the name starts with "_").
//
// Most es.wikisource texts are transcluded from the Página: pages of a scan (<pages index=… from=…
// to=…/>, or include=…), whose wikitext lives on those pages and uses the scan's own templates, so a
// work's text is read from the page as MediaWiki renders it (action=parse) rather than from its
// wikitext; a text typed straight into its page renders the same way, and one reader serves both.
//
// Fetching (paced and cached through the Wikimedia fetcher of scripts/works/ko/_http.mjs, which spaces
// requests to every Wikimedia host alike):
//   wsLatest(helpers, titles)              → Map(title as given → { title, pageid, revid, timestamp }), to pin
//   wsRevision(helpers, revid, { title })  → { title, pageid, revid, timestamp, content }: the wikitext
//   wsRendered(helpers, revid, { title })  → { title, pageid, revid, html }: the revision as rendered
//   wsRenderedPages(helpers, revids)       → the same for several, in order
// Reading the rendered HTML:
//   renderedText(html) → { headings, paragraphs, missingPages }, the page's text without its furniture
//   pageLinks(html)    → the pages its text links to, in order (an index page's chapters)
// Pinning: textSha256 and pinned, from _pin.mjs (re-exported).
//
// Rendering a pinned revision renders the Página: pages it transcludes as they stand on the day it is
// fetched, so the revid pins the page but not the scan's pages under it. The cache holds the text fixed
// from then on, and a module pins the digest of the paragraphs it takes (`pinned`), so that a refreshed
// cache that brings a proofreader's later change fails loudly instead of changing the book quietly.

import { decodeEntities } from "../../lib/html.mjs";
import { shortHash, wsFetch } from "../ko/_http.mjs";
import { BREAK, normalizeTitle } from "../ko/_wikisource.mjs";

export { BREAK, isBreak, normalizeTitle } from "../ko/_wikisource.mjs";
export { pinned, textSha256 } from "./_pin.mjs";

export const WS_HOST = "https://es.wikisource.org";
export const WS_API = `${WS_HOST}/w/api.php`;
/** The API's limit for titles per query (anonymous). */
export const WS_BATCH_LIMIT = 50;

const apiUrl = (params) => `${WS_API}?${new URLSearchParams(params)}`;
/** The fetcher to use: helpers.wsFetch when given (tests inject one), else the shared paced one. */
const fetcher = (helpers) => helpers?.wsFetch ?? wsFetch;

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

/** One api.php request as JSON (formatversion 2), cached under `name`. */
async function apiGet(helpers, params, name) {
  return JSON.parse(await fetcher(helpers)(helpers, apiUrl({ ...params, format: "json", formatversion: "2" }), name, { validate: validateApi }));
}

const checkRevid = (revid, what) => {
  if (!Number.isInteger(Number(revid)) || Number(revid) <= 0) throw new Error(`${what}: bad revid ${revid}`);
};

/**
 * The current revision of each title, without its text: a Map from each title exactly as given to
 * { title (normalised, after redirects), pageid, revid, timestamp }, in request order. Use it to find
 * the revids to pin, never in a build: it is cached under .cache/web/es/ws/<name>-<hash>.json like
 * everything else, so it answers for the day it was first asked until the build refreshes.
 */
export async function wsLatest(helpers, titles, { name = "latest" } = {}) {
  if (!Array.isArray(titles) || titles.length === 0) throw new Error("wsLatest: give titles");
  const result = new Map();
  for (let i = 0; i < titles.length; i += WS_BATCH_LIMIT) {
    const chunk = titles.slice(i, i + WS_BATCH_LIMIT);
    const params = { action: "query", prop: "revisions", rvprop: "ids|timestamp", titles: chunk.join("|"), redirects: "1" };
    const { query = {} } = await apiGet(helpers, params, `es/ws/${name}-${shortHash(JSON.stringify(params))}.json`);
    const aliases = new Map();
    for (const n of [...(query.normalized ?? []), ...(query.redirects ?? [])]) aliases.set(normalizeTitle(n.from), normalizeTitle(n.to));
    const pages = new Map((query.pages ?? []).map((p) => [normalizeTitle(p.title), p]));
    for (const key of chunk) {
      let title = normalizeTitle(key);
      for (let hops = 0; aliases.has(title) && aliases.get(title) !== title && hops < 5; hops++) title = aliases.get(title);
      const page = pages.get(title);
      const rev = page?.revisions?.[0];
      if (!page || page.missing || page.invalid || !rev) throw new Error(`Wikisource: missing "${key}"`);
      result.set(key, { title, pageid: page.pageid, revid: rev.revid, timestamp: rev.timestamp });
    }
  }
  return result;
}

/**
 * The wikitext of one pinned revision: { title, pageid, revid, timestamp, content }, cached under
 * .cache/web/es/ws/rev-<revid>.json (a revision never changes, so the cache cannot drift). With
 * `title`, throws unless the revision belongs to that page, which catches a mistyped revid.
 */
export async function wsRevision(helpers, revid, { title } = {}) {
  checkRevid(revid, "wsRevision");
  const params = { action: "query", prop: "revisions", rvprop: "content|ids|timestamp", rvslots: "main", revids: String(revid) };
  const { query = {} } = await apiGet(helpers, params, `es/ws/rev-${revid}.json`);
  if (query.badrevids) throw new Error(`Wikisource: missing revid ${revid}`);
  const page = (query.pages ?? []).find((p) => p.revisions?.some((r) => r.revid === Number(revid)));
  const rev = page?.revisions.find((r) => r.revid === Number(revid));
  const content = rev?.slots?.main?.content ?? rev?.content;
  if (typeof content !== "string") throw new Error(`Wikisource: no text for revid ${revid}${rev?.slots?.main?.texthidden ? " (hidden)" : ""}`);
  const found = { title: normalizeTitle(page.title), pageid: page.pageid, revid: rev.revid, timestamp: rev.timestamp, content };
  if (title != null && found.title !== normalizeTitle(title)) throw new Error(`Wikisource: revid ${revid} is "${found.title}", not "${normalizeTitle(title)}"`);
  return found;
}

/**
 * One pinned revision as MediaWiki renders it: { title, pageid, revid, html }, cached under
 * .cache/web/es/ws/parse-<revid>.json. The scan pages it transcludes come as they are when it is first
 * fetched (see the header). With `title`, throws unless the revision belongs to that page.
 */
export async function wsRendered(helpers, revid, { title } = {}) {
  checkRevid(revid, "wsRendered");
  const params = { action: "parse", oldid: String(revid), prop: "text|revid|displaytitle", disableeditsection: "1", disablelimitreport: "1" };
  const { parse } = await apiGet(helpers, params, `es/ws/parse-${revid}.json`);
  if (typeof parse?.text !== "string") throw new Error(`Wikisource: no rendered text for revid ${revid}`);
  const found = { title: normalizeTitle(parse.title), pageid: parse.pageid, revid: parse.revid, html: parse.text };
  if (found.revid !== Number(revid)) throw new Error(`Wikisource: asked to render revid ${revid}, got ${found.revid}`);
  if (title != null && found.title !== normalizeTitle(title)) throw new Error(`Wikisource: revid ${revid} is "${found.title}", not "${normalizeTitle(title)}"`);
  return found;
}

/** wsRendered for each [revid, title] or bare revid, in order, each a request and a cache entry of its own. */
export async function wsRenderedPages(helpers, revids) {
  const pages = [];
  for (const entry of revids) {
    const [revid, title] = Array.isArray(entry) ? entry : [entry];
    pages.push(await wsRendered(helpers, revid, { title }));
  }
  return pages;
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
/** Namespaces whose links are never a chapter of a work. */
const OTHER_NAMESPACE = /^(Autor|Archivo|File|Imagen|Categoría|Category|Wikisource|Ayuda|Help|Especial|Special|Plantilla|Template|Portal|Índice|Página|Usuario|Discusión|Anexo|MediaWiki|Módulo)(\s+[^:]*)?:/i;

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
/** A blank line inside <pre>: a newline, then nothing but blanks up to the next newline. */
const PRE_BLANK_LINE = /\n[^\S\n]*\n/;

/** A red link to a scan page: what ProofreadPage renders for a page of the range nobody has typed yet. */
const isMissingScanPage = (node) => node.tag === "a" && hasClass(node, "new") && /^Página:/.test(decodeEntities(node.attrs.title ?? ""));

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
 * other pictures read as nothing. Soft hyphens and zero-width characters go, blanks collapse to one
 * space and the result is NFC. A scan page the range names but nobody has typed renders as a red
 * link: it is left out of the text and listed in `missingPages` by title, and a module that finds any
 * there has an incomplete text.
 */
export function renderedText(html) {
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
      missingPages.push(normalizeTitle(decodeEntities(node.attrs.title).replace(/\s*\(la página no existe\)$/, "")));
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
 * `title` is MediaWiki's (normalised; a red link's without "(la página no existe)"), `text` the link's
 * words, `missing` true for a red link. Only main-namespace pages count (no Autor:, Categoría:,
 * Índice: …), and a link to a section of the page itself (#…) does not. For an index page this is its
 * list of chapters.
 */
export function pageLinks(html) {
  const links = [];
  const words = (node) => (typeof node === "string" ? textOf(node) : skipped(node) ? "" : node.children.map(words).join(""));
  const walk = (node) => {
    if (typeof node === "string" || skipped(node)) return;
    if (node.tag === "a" && node.attrs.title && !/^#/.test(node.attrs.href ?? "") && !/(^|\s)(extiw|external)(\s|$)/.test(node.attrs.class ?? "")) {
      const missing = hasClass(node, "new");
      const title = normalizeTitle(decodeEntities(node.attrs.title).replace(/\s*\(la página no existe\)$/, ""));
      if (!OTHER_NAMESPACE.test(title)) links.push({ title, text: words(node).normalize("NFC").replace(/\s+/g, " ").trim(), missing });
      return;
    }
    node.children.forEach(walk);
  };
  walk(body(html));
  return links;
}

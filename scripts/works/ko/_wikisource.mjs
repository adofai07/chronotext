// Korean Wikisource (ko.wikisource.org) fetching and wikitext cleaning for the Korean work modules
// (a helper, not a work: the name starts with "_").
//
// Fetching (all paced and cached through wsFetch; pin revisions so the cache cannot drift):
//   wsBatch(helpers, { titles } | { revids })  → Map(request key → { title, pageid, revid, timestamp, content })
//   wsRaw(helpers, { title } | { oldid })      → wikitext
//   wsParse(helpers, { page } | { oldid })     → rendered HTML; extractTransclusion(html) → { headings, paragraphs }
//   wsPages(helpers, prefix, from, to)         → Page-namespace pages of a scan, numerically sorted
//   joinPages(pages)                           → their wikitext joined across page breaks ({{upe}} aware)
//   wsSubpages(helpers, prefix)                → titles under a prefix
// Cleaning:
//   cleanWikitext(text, opts) → plain text with headings ('== … ==' lines) and BREAK paragraphs
//   templateParams(text, name) → the parameters of the first {{name …}} (e.g. 머리말's 설명 date)
//   splitHeadings(text) → [{ level, title, body }]
//   paragraphs(body, { wrap }) → string[] (BREAK kept as its own element)

import { decodeEntities } from "../../lib/html.mjs";
import { shortHash, wsFetch } from "./_http.mjs";
import { BREAK, angleQuotes } from "./_ko-text.mjs";
import { rejoinWraps } from "./_align.mjs";

export { BREAK, isBreak, splitScenes, groupSceneUnits, groupScenes } from "./_ko-text.mjs";

export const WS_HOST = "https://ko.wikisource.org";
export const WS_API = `${WS_HOST}/w/api.php`;
export const WS_INDEX = `${WS_HOST}/w/index.php`;
/** The API's limit for titles or revids per query (anonymous). */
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

/** MediaWiki's title normalisation for lookups: '_' → ' ', collapsed spaces, NFC. */
export const normalizeTitle = (title) => String(title).normalize("NFC").replace(/_/g, " ").replace(/\s+/g, " ").trim();

/** Runs a query with every continuation; returns the responses' query objects in order. */
async function queryAll(helpers, params, name) {
  const queries = [];
  let cont = {};
  for (let i = 0; ; i++) {
    if (i > 50) throw new Error(`Wikisource API: too many continuations for ${name}`);
    const url = apiUrl({ ...params, ...cont });
    const json = JSON.parse(await fetcher(helpers)(helpers, url, i === 0 ? name : name.replace(/\.json$/, `-c${i}.json`), { validate: validateApi }));
    if (json.query) queries.push(json.query);
    if (!json.continue) return queries;
    cont = json.continue;
  }
}

/** The api.php requests (≤ 50 titles or revids each) and cache names for one wsBatch call. */
function batchRequests({ titles, revids }, name) {
  const byRevid = Array.isArray(revids);
  const keys = byRevid ? revids : titles;
  if (!Array.isArray(keys) || keys.length === 0) throw new Error("wsBatch: give titles or revids");
  const requests = [];
  for (let i = 0; i < keys.length; i += WS_BATCH_LIMIT) {
    const chunk = keys.slice(i, i + WS_BATCH_LIMIT);
    const params = {
      action: "query",
      prop: "revisions",
      rvprop: "content|ids|timestamp",
      rvslots: "main",
      format: "json",
      formatversion: "2",
      ...(byRevid ? { revids: chunk.join("|") } : { titles: chunk.join("|"), redirects: "1" }),
    };
    requests.push({ chunk, params, cacheName: `ko/ws/${name}-${shortHash(JSON.stringify(params))}.json` });
  }
  return { byRevid, requests };
}

/** The cache names wsBatch(helpers, request, { name }) reads and writes (first page of each chunk). */
export const wsBatchCacheNames = (request, { name = "batch" } = {}) => batchRequests(request, name).requests.map((r) => r.cacheName);

/**
 * Current or pinned revisions in batches of at most 50: wsBatch(helpers, { titles: [...] }) or
 * wsBatch(helpers, { revids: [...] }). Returns a Map from each request key (the title or revid
 * exactly as given) to { title (normalised), pageid, revid, timestamp, content }, in request order.
 * Pages come back from the API in arbitrary order, so they are matched by title (following
 * normalisation and redirects) or revid; any missing title or bad revid throws. Cached under
 * .cache/web/ko/ws/<name>-<hash>.json; titles fetch whatever is current the first time, so record the
 * revids (page.revid) and switch to { revids } to pin them.
 */
export async function wsBatch(helpers, request, { name = "batch" } = {}) {
  const { byRevid, requests } = batchRequests(request, name);
  const result = new Map();
  for (const { chunk, params, cacheName } of requests) {
    const queries = await queryAll(helpers, params, cacheName);
    const pages = new Map(); // pageid → page with every revision seen
    const aliases = new Map(); // title as sent/normalised/redirected → final title
    const bad = [];
    for (const q of queries) {
      for (const n of q.normalized ?? []) aliases.set(normalizeTitle(n.from), normalizeTitle(n.to));
      for (const r of q.redirects ?? []) aliases.set(normalizeTitle(r.from), normalizeTitle(r.to));
      for (const b of Object.values(q.badrevids ?? {})) bad.push(`revid ${b.revid}`);
      for (const p of q.pages ?? []) {
        if (p.missing || p.invalid) {
          bad.push(`"${p.title}"${p.invalid ? ` (${p.invalidreason})` : ""}`);
          continue;
        }
        const seen = pages.get(p.pageid) ?? { ...p, revisions: [] };
        seen.revisions.push(...(p.revisions ?? []));
        pages.set(p.pageid, seen);
      }
    }
    if (bad.length) throw new Error(`Wikisource: missing ${bad.join(", ")}`);
    const pageOf = (p, rev) => ({ title: normalizeTitle(p.title), pageid: p.pageid, revid: rev.revid, timestamp: rev.timestamp, content: rev.slots?.main?.content ?? rev.content });
    for (const key of chunk) {
      let found;
      if (byRevid) {
        for (const p of pages.values()) {
          const rev = p.revisions.find((r) => r.revid === Number(key));
          if (rev) found = pageOf(p, rev);
        }
      } else {
        let title = normalizeTitle(key);
        for (let hops = 0; aliases.has(title) && aliases.get(title) !== title && hops < 5; hops++) title = aliases.get(title);
        const p = [...pages.values()].find((page) => normalizeTitle(page.title) === title);
        if (p?.revisions.length) found = pageOf(p, p.revisions[0]);
      }
      if (!found || typeof found.content !== "string") throw new Error(`Wikisource: no content for ${byRevid ? `revid ${key}` : `"${key}"`}`);
      result.set(key, found);
    }
  }
  return result;
}

/** Looks a title up in a wsBatch result by its request key or by its normalised title. */
export function wsGet(batch, key) {
  if (batch.has(key)) return batch.get(key);
  const title = normalizeTitle(key);
  for (const page of batch.values()) if (page.title === title) return page;
  throw new Error(`Wikisource: "${key}" is not in this batch`);
}

/** Raw wikitext of one page through index.php?action=raw, by { oldid } (pinned) or { title }. */
export async function wsRaw(helpers, { title, oldid }) {
  if (oldid == null && !title) throw new Error("wsRaw: give a title or an oldid");
  const params = { action: "raw", ...(title ? { title } : {}), ...(oldid != null ? { oldid: String(oldid) } : {}) };
  const name = oldid != null ? `ko/ws/raw-oldid-${oldid}.wiki` : `ko/ws/raw-title-${shortHash(normalizeTitle(title), 16)}.wiki`;
  return fetcher(helpers)(helpers, `${WS_INDEX}?${new URLSearchParams(params)}`, name, {
    validate: (text) => {
      if (!text.trim()) throw new Error(`Wikisource: empty page ${title ?? oldid}`);
    },
  });
}

/** Rendered HTML (action=parse) of a page or revision, for scan transclusions: { page } or { oldid }. */
export async function wsParse(helpers, { page, oldid }) {
  if (oldid == null && !page) throw new Error("wsParse: give a page or an oldid");
  const params = {
    action: "parse",
    prop: "text",
    format: "json",
    formatversion: "2",
    disableeditsection: "1",
    disablelimitreport: "1",
    ...(oldid != null ? { oldid: String(oldid) } : { page, redirects: "1" }),
  };
  const name = oldid != null ? `ko/ws/parse-oldid-${oldid}.json` : `ko/ws/parse-page-${shortHash(normalizeTitle(page), 16)}.json`;
  const json = JSON.parse(await fetcher(helpers)(helpers, apiUrl(params), name, { validate: validateApi }));
  return json.parse.text;
}

/**
 * Page-namespace pages (ns 250) of a scan, e.g. wsPages(helpers, "Sky, Wind, Star and Poem (1955).djvu/",
 * 7, 169) → [{ n, title, pageid, revid, quality, content }] sorted by page number n and limited to
 * from…to. `quality` is ProofreadPage's level (0 without text … 4 validated). The listing follows the
 * current revisions; record the revids and use wsBatch({ revids }) to pin them.
 */
export async function wsPages(helpers, prefix, from = 1, to = Infinity, { name = "pages" } = {}) {
  const params = {
    action: "query",
    generator: "allpages",
    gapnamespace: "250",
    gapprefix: prefix,
    gaplimit: "50",
    prop: "revisions|proofread",
    rvprop: "content|ids",
    rvslots: "main",
    format: "json",
    formatversion: "2",
  };
  const queries = await queryAll(helpers, params, `ko/ws/${name}-${shortHash(JSON.stringify(params))}.json`);
  const byId = new Map();
  for (const q of queries) {
    for (const p of q.pages ?? []) {
      const seen = byId.get(p.pageid) ?? { pageid: p.pageid, title: p.title, revisions: [], proofread: null };
      seen.revisions.push(...(p.revisions ?? []));
      seen.proofread ??= p.proofread ?? null;
      byId.set(p.pageid, seen);
    }
  }
  return [...byId.values()]
    .map((p) => ({ n: Number(/\/(\d+)$/.exec(p.title)?.[1]), title: p.title, pageid: p.pageid, revid: p.revisions[0]?.revid, quality: p.proofread?.quality ?? null, content: p.revisions[0]?.slots?.main?.content ?? "" }))
    .filter((p) => Number.isFinite(p.n) && p.n >= from && p.n <= to)
    .sort((a, b) => a.n - b.n);
}

/**
 * Joins Page-namespace contents (wsPages results or strings) into one wikitext, in the order given.
 * Each page loses its <noinclude> header and footer. The glue to the next page: nothing after
 * {{upe}} (a word running on across the page break); a newline after a page ending in <br />, a
 * template or a tag (a poem line or a block ends there); otherwise a space (a paragraph runs on).
 */
export function joinPages(pages) {
  let out = "";
  let glue = "";
  for (const page of pages) {
    let body = String(typeof page === "string" ? page : page.content)
      .replace(/<noinclude>[\s\S]*?(<\/noinclude>|$)/gi, "")
      .replace(/\s+$/, "");
    const runsOn = /\{\{\s*upe\s*\}\}$/i.test(body);
    body = body.replace(/\{\{\s*upe\s*\}\}$/i, "");
    if (!body.trim()) continue;
    out += (out ? glue : "") + body;
    glue = runsOn ? "" : /(<br\s*\/?\s*>|\}\}|>|\n)$/i.test(body) || /\n\s*$/.test(body) ? "\n" : " ";
  }
  return out;
}

/** Titles of the pages under a prefix (namespace 0 by default), e.g. wsSubpages(helpers, "칠칠단의 비밀/"). */
export async function wsSubpages(helpers, prefix, { namespace = 0, name = "allpages" } = {}) {
  const params = { action: "query", list: "allpages", apprefix: prefix, apnamespace: String(namespace), aplimit: "max", format: "json", formatversion: "2" };
  const queries = await queryAll(helpers, params, `ko/ws/${name}-${shortHash(JSON.stringify(params))}.json`);
  return queries.flatMap((q) => (q.allpages ?? []).map((p) => normalizeTitle(p.title)));
}

// ── Templates ────────────────────────────────────────────────────────────────

/** Index just past the "}}" closing the template that opens at `start`, or -1. */
function templateEnd(text, start) {
  let depth = 0;
  for (let i = start; i < text.length; ) {
    if (text.startsWith("{{", i)) {
      depth++;
      i += 2;
    } else if (text.startsWith("}}", i)) {
      depth--;
      i += 2;
      if (depth === 0) return i;
    } else i++;
  }
  return -1;
}

/** Splits at top-level '|' (outside nested {{…}} and [[…]]). */
function splitPipes(inner) {
  const parts = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < inner.length; i++) {
    const two = inner.slice(i, i + 2);
    if (two === "{{" || two === "[[") {
      depth++;
      i++;
    } else if ((two === "}}" || two === "]]") && depth > 0) {
      depth--;
      i++;
    } else if (inner[i] === "|" && depth === 0) {
      parts.push(inner.slice(from, i));
      from = i + 1;
    }
  }
  parts.push(inner.slice(from));
  return parts;
}

/** Template name for matching: no "틀:"/"Template:" prefix, '_' → ' ', Latin lower-cased. */
export const templateName = (name) =>
  name.replace(/^\s*:?\s*(틀|Template)\s*:/i, "").replace(/_/g, " ").replace(/\s+/g, " ").trim().replace(/[A-Z]/g, (c) => c.toLowerCase());

/** Parses "{{name|a|k=v}}" → { name, positional: [a], named: { k: v }, params: { 1: a, k: v } }. */
function parseTemplate(raw) {
  const [head, ...rest] = splitPipes(raw.slice(2, -2));
  const positional = [];
  const named = {};
  const params = {};
  for (const part of rest) {
    const eq = /^([^=\[\]{}]*?)=([\s\S]*)$/.exec(part);
    if (eq && eq[1].trim()) {
      named[eq[1].trim()] = eq[2].trim();
      params[eq[1].trim()] = eq[2].trim();
    } else {
      positional.push(part);
      params[positional.length] = part;
    }
  }
  return { name: templateName(head), rawName: head.trim(), positional, named, params };
}

/** The parameters of the first {{name …}} in `text` (values trimmed, raw wikitext), or null. */
export function templateParams(text, name) {
  const want = templateName(name);
  for (let i = text.indexOf("{{"); i >= 0; i = text.indexOf("{{", i + 2)) {
    const end = templateEnd(text, i);
    if (end < 0) return null;
    const t = parseTemplate(text.slice(i, end));
    if (t.name === want) return Object.fromEntries(Object.entries(t.params).map(([k, v]) => [k, v.trim()]));
  }
  return null;
}

const REMOVE_TEMPLATES = new Set(
  [
    "머리말", "꼬리말", "글쓴이", "목차숨김", "비슷한 제목", "다른 뜻", "위키백과", "위키백과 인용", "정리 필요", "스캔으로 이동",
    "다른 판본", "분류 필요", "목차오른쪽", "목차", "각주", "글로벌 인용", "듣기", "옛한글 알림", "옛한글/시작", "옛한글/끝",
    "블록 왼쪽/시작", "블록 왼쪽/끝", "블록 가운데/시작", "블록 가운데/끝", "내어쓰기/시작", "내어쓰기/끝", "break", "dhr", "gap",
    "nop", "clear", "reflist", "references", "주석", "toc", "notoc", "-", "upe", "여백", "빈칸", "공백",
  ].map(templateName),
);
const UNWRAP_TEMPLATES = new Set(
  [
    "드러냄표", "larger", "large", "x-larger", "xx-larger", "크게", "더 크게", "더크게", "더더크게", "big", "bigger", "c", "center", "가운데",
    "right", "오른쪽", "왼쪽", "left", "가늘게", "smaller", "small", "작게", "더 작게", "더작게", "옛한글", "u", "underline", "밑줄", "굵게",
    "sc", "nowrap", "fine", "숨은 글", "글자 간격",
  ].map(templateName),
);

/**
 * How cleanWikitext rewrites one template: a string (the replacement, cleaned further), or
 * undefined for "unknown". `opts.templates` entries (name → (t) => string) take precedence.
 */
function rewriteTemplate(t, opts) {
  const custom = opts.templates?.[t.rawName] ?? opts.templates?.[t.name];
  if (custom) return custom(t);
  const { name } = t;
  if (name === "문단 그림" || name === "***" || name === "*") return `\n\n${BREAK}\n\n`;
  // Letter spacing: {{자간|0.5em|text}}.
  if (name === "자간") return t.positional[1] ?? t.positional[0] ?? "";
  if (REMOVE_TEMPLATES.has(name) || /^pd-/.test(name) || /^defaultsort:/.test(name) || /^(저작권|라이선스|cc-|gfdl)/.test(name)) return "";
  if (name === "sic") return (opts.sic === "corrected" ? t.positional[1] ?? t.positional[0] : t.positional[0]) ?? "";
  if (name === "긴 줄표") return "――";
  if (name === "lang" || name === "언어") return t.positional[1] ?? "";
  // Ruby: keep the printed base, drop the reading above it.
  if (name === "윗주" || name === "ruby" || name === "루비") return t.positional[0] ?? "";
  if (UNWRAP_TEMPLATES.has(name)) return t.positional[0] ?? t.named.text ?? t.named["1"] ?? "";
  return undefined;
}

function expandTemplates(text, opts, unknown) {
  let out = "";
  let from = 0;
  for (let i = text.indexOf("{{"); i >= 0; i = text.indexOf("{{", from)) {
    const end = templateEnd(text, i);
    if (end < 0) break;
    out += text.slice(from, i);
    const t = parseTemplate(text.slice(i, end));
    let replacement = rewriteTemplate(t, opts);
    if (replacement === undefined) {
      unknown.add(t.rawName);
      replacement = opts.unknownTemplates === "keep-text" ? t.positional.join(" ") : "";
    }
    out += expandTemplates(replacement, opts, unknown);
    from = end;
  }
  return out + text.slice(from);
}

// ── Links ────────────────────────────────────────────────────────────────────

const DROP_LINK = /^:?\s*(분류|category|파일|file|그림|image|미디어|media)\s*:/i;

function rewriteLinks(text) {
  let out = "";
  let from = 0;
  for (let i = text.indexOf("[["); i >= 0; i = text.indexOf("[[", from)) {
    let depth = 0;
    let end = -1;
    for (let j = i; j < text.length - 1; j++) {
      if (text.startsWith("[[", j)) {
        depth++;
        j++;
      } else if (text.startsWith("]]", j)) {
        depth--;
        j++;
        if (depth === 0) {
          end = j + 1;
          break;
        }
      }
    }
    if (end < 0) break;
    out += text.slice(from, i);
    const parts = splitPipes(text.slice(i + 2, end - 2));
    const target = parts[0].trim();
    if (DROP_LINK.test(target)) out += "";
    else if (parts.length > 1) out += rewriteLinks(parts.slice(1).join("|").trim() || target.replace(/^:?[^:]*:/, ""));
    else if (/^[a-z]{2,3}(-[a-z]+)?:/.test(target)) out += ""; // interlanguage link
    else out += target.replace(/^:/, "").replace(/^w:/, "");
    from = end;
  }
  out += text.slice(from);
  // External links: [http://… label] → label, [http://…] → nothing.
  return out.replace(/\[(?:https?:)?\/\/[^\s\]]+(?:\s+([^\]]*))?\]/g, (_, label) => label ?? "");
}

// ── cleanWikitext ────────────────────────────────────────────────────────────

/** Headings whose section, and everything after it, is not the work (licence, notes, links). */
export const TAIL_HEADING = /^=+\s*(라이선스|라이센스|저작권|주석|각주|주해|바깥\s*고리|외부\s*링크|참고(\s*(문헌|자료))?|같이\s*보기|원문\s*정보)\s*=*\s*$/m;

const STRIP_TAGS = ["ref", "references", "div", "center", "poem", "br", "big", "small", "blockquote", "nowiki", "span", "sup", "sub", "includeonly", "noinclude", "onlyinclude", "u", "s", "strike", "pages", "font", "p", "i", "b", "em", "strong", "section"];
const TAG_RE = new RegExp(`<\\/?(?:${STRIP_TAGS.join("|")})(?:\\s[^<>]*)?\\/?>`, "gi");
const ORNAMENT_LINE = /^[\s*＊⁂🙝🙟❧☙]+$/u;
const EXTRA_ENTITIES = { bull: "•", middot: "·", laquo: "«", raquo: "»", lsaquo: "‹", rsaquo: "›", thinsp: " ", ensp: " ", emsp: " ", zwj: "", zwnj: "", shy: "", times: "×", ndash: "–", sim: "∼", hairsp: " " };

/**
 * Wikitext → plain text. Removes the {{머리말 …}} header (brace-depth aware) and {{꼬리말}}, licence
 * and other page furniture templates, magic words, everything from a 라이선스/저작권/주석/각주/주해/
 * 바깥 고리/참고 heading on, [[분류:…]], <ref>…</ref>, <references/>, HTML comments and <noinclude>
 * content. Unwraps [[a|b]] → b, [[a]] → a, [url label] → label, display templates ({{드러냄표|x}},
 * {{larger|x}}, {{c|x}}, {{right|x}} …) → x, {{sic|a|b}} → a. Drops ''' and '', turns <br> into a
 * newline, strips leading ':' ';' '*' '#', decodes entities, and converts the ASCII <…> left over
 * (inner speech, titles) to 〈…〉. Only whitelisted tags are stripped. Scene-break markers
 * ({{문단 그림}}, a line of only '*' / 🙝🙟 / ⁂, e.g. <center>*</center>) become BREAK paragraphs.
 * Heading lines ('== … ==') are kept for splitHeadings. Lines keep a single trailing space when
 * the source had one (paragraphs' 'repair' mode uses it); runs of blanks become one space.
 *
 * Options:
 *   sic: "printed" (default) | "corrected"
 *   templates: { name: (t) => string } overrides/additions; t = { name, rawName, positional, named, params }
 *   unknownTemplates: "throw" (default) | "drop" | "keep-text" (positional params joined)
 *   br: "line" (default) | "paragraph" | "space"
 *   poem: "paragraph" (default: each line of a <poem> becomes its own paragraph) | "line" (keep newlines)
 *   indent: "paragraph" (default: each ':'/'*'/'#'/';' line becomes its own paragraph) | "line" | "keep" (leave the markers)
 *   noinclude: "drop" (default) | "keep"
 *   tail: true (default) cuts at TAIL_HEADING
 *   angle: true (default) converts leftover ASCII <…> to 〈…〉
 */
export function cleanWikitext(text, opts = {}) {
  const { br = "line", poem = "paragraph", indent = "paragraph", noinclude = "drop", tail = true, angle = true, unknownTemplates = "throw" } = opts;
  let t = String(text).replace(/\r\n?/g, "\n").replace(/[\uFEFF\u200B]/g, "");
  t = t.replace(/<!--[\s\S]*?(-->|$)/g, "");
  if (tail) {
    const cut = t.search(TAIL_HEADING);
    if (cut >= 0) t = t.slice(0, cut);
  }
  t = t
    .replace(/<ref\b[^>]*\/>/gi, "")
    .replace(/<ref\b[^>]*>[\s\S]*?<\/ref\s*>/gi, "")
    .replace(/<references\b[^>]*\/>/gi, "")
    .replace(/<references\b[^>]*>[\s\S]*?<\/references\s*>/gi, "");
  if (noinclude === "drop") t = t.replace(/<noinclude>[\s\S]*?(<\/noinclude>|$)/gi, "").replace(/<includeonly>[\s\S]*?<\/includeonly>/gi, "");
  const unknown = new Set();
  t = expandTemplates(t, opts, unknown);
  if (unknown.size && unknownTemplates === "throw") {
    throw new Error(`cleanWikitext: unknown template(s) ${[...unknown].map((n) => `{{${n}}}`).join(", ")}; pass opts.templates or unknownTemplates`);
  }
  t = t.replace(/__[A-Z]+__/g, "");
  t = rewriteLinks(t);
  // <poem>: newlines inside are line breaks.
  t = t.replace(/<poem\b[^>]*>([\s\S]*?)<\/poem\s*>/gi, (_, inner) => `\n\n${poem === "paragraph" ? inner.trim().replace(/\n+/g, "\n\n") : inner.trim()}\n\n`);
  const brTo = br === "paragraph" ? "\n\n" : br === "space" ? " " : "\n";
  // A newline right after <br /> is a soft wrap in wikitext: "a<br />\nb" is one line break.
  t = t.replace(/(?:<br\s*\/?\s*>|<\/br\s*>)[ \t]*\n?/gi, brTo);
  t = t.replace(TAG_RE, "");
  t = t.replace(/'{5}|'{3}|'{2}/g, "");
  const lines = t.split("\n").map((line) => {
    if (ORNAMENT_LINE.test(line) && /[^\s]/.test(line)) return `\n${BREAK}\n`;
    if (indent === "keep" || /^=/.test(line)) return line;
    const m = /^\s*([:;*#]+)\s*/.exec(line);
    if (!m) return line;
    const rest = line.slice(m[0].length);
    if (!rest.trim()) return "";
    return indent === "paragraph" ? `\n${rest}\n` : rest;
  });
  t = lines.join("\n");
  t = t.replace(/&([a-z]+);/gi, (entity, name) => EXTRA_ENTITIES[name.toLowerCase()] ?? entity);
  t = decodeEntities(t);
  if (angle) t = angleQuotes(t);
  return t
    .replace(/[\u200B\uFEFF]/g, "")
    .split("\n")
    .map((line) => line.replace(/[ \t\u00A0\u3000]+/g, " ").replace(/^ /, ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// ── Headings and paragraphs ──────────────────────────────────────────────────

const HEADING = /^(={1,6})[ \t]*(.*?)[ \t]*=*[ \t]*$/;

/**
 * Splits cleaned text at heading lines ('== Title ==', tolerating '==Title ==', '==7 ==' and a
 * missing closing '='): [{ level, title, body }] in order. Text before the first heading comes first
 * as { level: 0, title: "" } when it is not blank.
 */
export function splitHeadings(text) {
  const sections = [{ level: 0, title: "", lines: [] }];
  for (const line of String(text).split("\n")) {
    const m = HEADING.exec(line);
    if (m && m[2] && !/^=+$/.test(m[2])) sections.push({ level: m[1].length, title: m[2].replace(/=+$/, "").trim(), lines: [] });
    else sections.at(-1).lines.push(line);
  }
  return sections
    .map(({ level, title, lines }) => ({ level, title, body: lines.join("\n").trim() }))
    .filter((s, i) => i > 0 || s.body !== "");
}

/**
 * Splits text into paragraphs at blank lines and joins each paragraph's lines by `wrap`:
 *   "space"  (default) hard wraps at word boundaries: join with a space
 *   "none"   an unspaced source wrapped mid-word: join with nothing
 *   "repair" decide each wrap with rejoinWraps(lines, vocab) (a trailing space in the source means a space)
 *   "lines"  every line is its own paragraph
 *   "keep"   keep the lines inside a paragraph, joined with "\n" (poems, with the work's joiner "\n")
 * BREAK paragraphs stay as BREAK elements. Blanks inside a line collapse to one space.
 */
export function paragraphs(body, { wrap = "space", vocab } = {}) {
  const out = [];
  for (const block of String(body).split(/\n[ \t]*\n/)) {
    const raw = block.split("\n").filter((line) => line.trim() !== "");
    if (raw.length === 0) continue;
    const lines = raw.map((line) => line.replace(/[ \t\u00A0\u3000]+/g, " "));
    if (lines.some((line) => line.trim() === BREAK)) {
      // A break inside a block: split around it.
      let current = [];
      for (const line of lines) {
        if (line.trim() === BREAK) {
          if (current.length) out.push(...paragraphs(current.join("\n"), { wrap, vocab }));
          out.push(BREAK);
          current = [];
        } else current.push(line);
      }
      if (current.length) out.push(...paragraphs(current.join("\n"), { wrap, vocab }));
      continue;
    }
    if (wrap === "lines") out.push(...lines.map((line) => line.trim()));
    else if (wrap === "keep") out.push(lines.map((line) => line.trim()).join("\n"));
    else if (wrap === "none") out.push(lines.map((line) => line.trim()).join(""));
    else if (wrap === "repair") out.push(rejoinWraps(lines, vocab).trim());
    else out.push(lines.map((line) => line.trim()).join(" "));
  }
  return out.filter((p) => p !== "");
}

// ── Rendered HTML (scan transclusions) ───────────────────────────────────────

const VOID = new Set(["br", "hr", "img", "link", "meta", "input", "wbr", "col", "area", "base", "source", "track", "embed", "param"]);
const SKIP_TAGS = new Set(["style", "script", "link", "meta", "noscript"]);
const SKIP_CLASS = /\b(pagenum|ws-noexport|mw-editsection|noprint|licenseContainer|licenseBanner|ws-header|headertemplate|mw-references-wrap|references|reference|mw-cite-backlink|catlinks|toc|mw-empty-elt|ws-pagenum)\b/;
const SKIP_ID = /^(headertemplate|toc|nofooter|licenseContainer)$/;
const BLOCK = new Set(["p", "div", "dd", "dt", "li", "blockquote", "center", "pre", "tr", "table", "ul", "ol", "dl", "section", "poem", "td", "th"]);

function parseHtml(html) {
  const root = { tag: "#root", attrs: {}, children: [] };
  const stack = [root];
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|([^<]+)|</g;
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
    for (const a of rawAttrs.matchAll(/([^\s=>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4] ?? "";
    const node = { tag, attrs, children: [] };
    stack.at(-1).children.push(node);
    if (!VOID.has(tag) && !selfClosing) stack.push(node);
  }
  return root;
}

function findNode(node, test) {
  if (typeof node === "string") return null;
  if (test(node)) return node;
  for (const child of node.children) {
    const hit = findNode(child, test);
    if (hit) return hit;
  }
  return null;
}

const hasClass = (node, name) => new RegExp(`(^|\\s)${name}(\\s|$)`).test(node.attrs?.class ?? "");

/**
 * Text of rendered Wikisource HTML: takes div.prp-pages-output (the transcluded scan pages), or
 * div.mw-parser-output, or the whole document. Drops style/script, span.pagenum, .ws-noexport,
 * .mw-editsection, header and licence boxes, footnote markers and lists; keeps the displayed text
 * of everything else (wst-tooltip spans included). Returns { headings: [{ level, title, index }],
 * paragraphs }, where `index` is the number of paragraphs before the heading. <br> becomes "\n"
 * inside a paragraph; zero-width spaces go and blanks collapse.
 */
export function extractTransclusion(html) {
  const root = parseHtml(String(html));
  const body = findNode(root, (n) => hasClass(n, "prp-pages-output")) ?? findNode(root, (n) => hasClass(n, "mw-parser-output")) ?? root;
  const headings = [];
  const paras = [];
  let current = "";
  const flush = () => {
    const text = current
      .replace(/[\u200B\uFEFF]/g, "")
      .split("\n")
      .map((line) => line.replace(/[ \t\r\u00A0]+/g, " ").trim())
      .filter(Boolean)
      .join("\n");
    if (text) paras.push(text);
    current = "";
  };
  const walk = (node) => {
    if (typeof node === "string") {
      current += decodeEntities(node.replace(/&([a-z]+);/gi, (e, name) => EXTRA_ENTITIES[name.toLowerCase()] ?? e)).replace(/\n/g, " ");
      return;
    }
    if (SKIP_TAGS.has(node.tag) || SKIP_CLASS.test(node.attrs.class ?? "") || SKIP_ID.test(node.attrs.id ?? "")) return;
    const heading = /^h([1-6])$/.exec(node.tag);
    if (heading) {
      flush();
      const saved = paras.length;
      node.children.forEach(walk);
      const title = current.replace(/\s+/g, " ").trim();
      current = "";
      paras.length = saved;
      if (title) headings.push({ level: Number(heading[1]), title, index: paras.length });
      return;
    }
    if (node.tag === "br") {
      current += "\n";
      return;
    }
    const block = BLOCK.has(node.tag);
    if (block) flush();
    node.children.forEach(walk);
    if (block) flush();
  };
  walk(body);
  flush();
  return { headings, paragraphs: paras };
}

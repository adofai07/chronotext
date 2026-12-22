// Japanese Wikisource (ja.wikisource.org) fetching and wikitext cleaning for the Japanese work modules
// (a helper, not a work: the name starts with "_").
//
// Fetching (paced and cached through the Wikimedia fetcher of scripts/works/ko/_http.mjs, which spaces
// requests to every Wikimedia host alike):
//   wsLatest(helpers, titles)              → Map(title as given → { title, pageid, revid, timestamp }), to pin
//   wsRevision(helpers, revid, { title })  → { title, pageid, revid, timestamp, content } at a pinned revision
//   wsRevisions(helpers, revids)           → the same for several, in order
// Cleaning:
//   cleanJaWikitext(text, opts) → plain text with headings ('== … ==' lines) and BREAK paragraphs
//   jaParagraphs(body, { wrap })  → string[], keeping the full-width spaces inside a line
//   splitHeadings, templateParams: the Korean helpers, re-exported (nothing in them is Korean)

import { shortHash, wsFetch } from "../ko/_http.mjs";
import { BREAK, cleanWikitext, normalizeTitle } from "../ko/_wikisource.mjs";

export { BREAK, isBreak, normalizeTitle, splitHeadings, templateParams } from "../ko/_wikisource.mjs";

export const WS_HOST = "https://ja.wikisource.org";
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

/**
 * The current revision of each title, without its text: a Map from each title exactly as given to
 * { title (normalised, after redirects), pageid, revid, timestamp }, in request order. Use it to find
 * the revids to pin, never in a build: it is cached under .cache/web/ja/ws/<name>-<hash>.json like
 * everything else, so it answers for the day it was first asked until the build refreshes.
 */
export async function wsLatest(helpers, titles, { name = "latest" } = {}) {
  if (!Array.isArray(titles) || titles.length === 0) throw new Error("wsLatest: give titles");
  const result = new Map();
  for (let i = 0; i < titles.length; i += WS_BATCH_LIMIT) {
    const chunk = titles.slice(i, i + WS_BATCH_LIMIT);
    const params = { action: "query", prop: "revisions", rvprop: "ids|timestamp", titles: chunk.join("|"), redirects: "1" };
    const { query = {} } = await apiGet(helpers, params, `ja/ws/${name}-${shortHash(JSON.stringify(params))}.json`);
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
 * .cache/web/ja/ws/rev-<revid>.json (a revision never changes, so the cache cannot drift). With
 * `title`, throws unless the revision belongs to that page, which catches a mistyped revid.
 */
export async function wsRevision(helpers, revid, { title } = {}) {
  if (!Number.isInteger(Number(revid)) || Number(revid) <= 0) throw new Error(`wsRevision: bad revid ${revid}`);
  const params = { action: "query", prop: "revisions", rvprop: "content|ids|timestamp", rvslots: "main", revids: String(revid) };
  const { query = {} } = await apiGet(helpers, params, `ja/ws/rev-${revid}.json`);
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
 * wsRevision for each [revid, title] or bare revid, in order. Each revision is a request and a cache
 * entry of its own rather than one of a batch, so that pinning a newer revid of one page fetches that
 * page alone (a 口語訳 book runs to 350 KB of wikitext).
 */
export async function wsRevisions(helpers, revids) {
  const pages = [];
  for (const entry of revids) {
    const [revid, title] = Array.isArray(entry) ? entry : [entry];
    pages.push(await wsRevision(helpers, revid, { title }));
  }
  return pages;
}

// ── Cleaning ─────────────────────────────────────────────────────────────────

/** Headings whose section, and everything after it, is not the work (notes, sources, links, licence). */
export const JA_TAIL_HEADING = /^=+\s*(脚注|注釈|註釈?|出典|参考(文献|資料)?|関連項目|外部リンク|ライセンス|著作権)\s*=*\s*$/m;

/** Links into namespaces that are page furniture, which the Korean cleaner knows only by their English names. */
const JA_DROP_LINK = /\[\[\s*:?\s*(カテゴリ|ファイル|画像|メディア)\s*:[^\]]*\]\]/g;

const ruby = (t) => t.positional[0] ?? t.named.rb ?? "";
const remove = () => "";

/**
 * How cleanJaWikitext rewrites Japanese Wikisource's own templates, by the name templateName gives
 * (prefix gone, Latin lower-cased). Ruby keeps the printed base and drops the reading (the repo's
 * policy). The くの字点 templates draw the two-line repeat mark, which a horizontal line writes as the
 * pair 〳〵 or 〴〵 (with a dakuten), as the templates themselves do in their horizontal form. Page
 * furniture (the header, version and navigation boxes, the deletion notice) goes.
 */
export const JA_TEMPLATES = {
  r: ruby,
  ruby: ruby,
  ルビ: ruby,
  く: () => "〳〵",
  "〱": () => "〳〵",
  ku: () => "〳〵",
  ぐ: () => "〴〵",
  "〲": () => "〴〵",
  gu: () => "〴〵",
  header: remove,
  ヘッダ: remove,
  "other versions": remove,
  他の版: remove,
  pathnav: remove,
  textquality: remove,
  copyrights: remove,
  "sakujo/本体": remove,
  ウィキペディア: remove,
  ウィキブックス: remove,
  wikipedia: remove,
};

/**
 * Stands in for a full-width space inside a line while the Korean cleaner runs, whose last step turns
 * the space itself into " ". It is U+205F MEDIUM MATHEMATICAL SPACE, which Japanese text has no use
 * for and which, unlike a private-use character, \s matches, so the cleaner's other steps treat it as
 * they would the full-width space: a line of '＊　＊　＊' is still a scene break, and a link's label or
 * a named template value is still trimmed of it.
 */
const HELD_SPACE = "\u205F";

/**
 * Wikitext → plain text, through the Korean cleanWikitext (see there for what it removes and
 * unwraps) with Japanese Wikisource's differences:
 *   - its templates (JA_TEMPLATES, under opts.templates, which take precedence) and the テンプレート:
 *     prefix;
 *   - its namespaces in links ([[カテゴリ:…]], [[ファイル:…]], [[画像:…]] go);
 *   - its tail headings (JA_TAIL_HEADING: 脚注, 出典, 関連項目, 外部リンク …), unless opts.tail is false;
 *   - full-width spaces: a line's indentation goes, but one inside a line (after ！ or ？) stays as it
 *     is, where the Korean cleaner would make it an ASCII space; blanks at a line's end go too, and a
 *     line of scene-break marks spaced with them ('＊　＊　＊') is a BREAK paragraph, as there;
 *   - ASCII <…> is left alone (opts.angle defaults to false): Japanese prints its own 〈〉;
 *   - the result is NFC (never NFKC, which would turn full-width marks into ASCII).
 * Unknown templates throw, as there, unless opts.unknownTemplates says otherwise.
 */
export function cleanJaWikitext(text, opts = {}) {
  const { tail = true, templates = {}, ...rest } = opts;
  let t = String(text)
    .replace(/\r\n?/g, "\n")
    .replace(/\{\{\s*(?:テンプレート|Template)\s*:/gi, "{{")
    .replace(JA_DROP_LINK, "");
  if (tail) {
    const cut = t.search(JA_TAIL_HEADING);
    if (cut >= 0) t = t.slice(0, cut);
  }
  t = t
    .split("\n")
    .map((line) => line.replace(/^[ \t\u3000]+/, "").replace(/\u3000/g, HELD_SPACE))
    .join("\n");
  const cleaned = cleanWikitext(t, { angle: false, ...rest, tail: false, templates: { ...JA_TEMPLATES, ...templates } });
  return cleaned
    .split("\n")
    .map((line) => line.replace(/^[ \u205F]+|[ \u205F]+$/g, "").replaceAll(HELD_SPACE, "\u3000"))
    .join("\n")
    .normalize("NFC");
}

/**
 * Splits cleaned text into paragraphs at blank lines, as the Korean paragraphs does, but for
 * Japanese: a paragraph's wrapped lines join with nothing by default (wrap "none"; "lines" makes each
 * line a paragraph, "keep" keeps them joined by "\n" for poems), and a full-width space inside a
 * line stays, where the Korean helper turns it into " ". Blanks at either end of a line go and runs
 * of other blanks become one space. BREAK paragraphs stay as BREAK elements.
 */
export function jaParagraphs(body, { wrap = "none" } = {}) {
  const out = [];
  for (const block of String(body).split(/\n[ \t\u3000]*\n/)) {
    const lines = block
      .split("\n")
      .map((line) => line.replace(/^[ \t\u3000]+|[ \t\u3000]+$/g, "").replace(/[ \t\u00A0]+/g, " "))
      .filter((line) => line !== "");
    let current = [];
    const flush = () => {
      if (!current.length) return;
      if (wrap === "lines") out.push(...current);
      else out.push(current.join(wrap === "keep" ? "\n" : ""));
      current = [];
    };
    for (const line of lines) {
      if (line === BREAK) {
        flush();
        out.push(BREAK);
      } else current.push(line);
    }
    flush();
  }
  return out;
}

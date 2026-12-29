// Spanish Wikisource (es.wikisource.org) fetching and text extraction for the Spanish work modules (a helper, not a
// work: the name starts with "_"). The helpers live in scripts/lib/sources/wikisource.mjs, one set per wiki; these are
// es.wikisource's (`wikisource("es")`), under the names the Spanish modules import, with their cache names
// (.cache/web/es/ws/…) as they have always been.
//
// Most es.wikisource texts are transcluded from the Página: pages of a scan, so a work's text is read from the page
// as MediaWiki renders it (action=parse):
//   wsLatest(helpers, titles)              → Map(title as given → { title, pageid, revid, timestamp }), to pin
//   wsRevision(helpers, revid, { title })  → { title, pageid, revid, timestamp, content }: the wikitext
//   wsRendered(helpers, revid, { title })  → { title, pageid, revid, html }: the revision as rendered
//   wsRenderedPages(helpers, revids)       → the same for several, in order
//   pageQualities, checkQuality            → ProofreadPage's status of the Página: pages a module takes
// Reading the rendered HTML:
//   renderedText(html) → { headings, paragraphs, missingPages }, the page's text without its furniture
//   pageLinks(html)    → the pages its text links to, in order (an index page's chapters)
//   scanPages(html)    → the Página: pages its text is transcluded from, in order
// Pinning: textSha256 and pinned (re-exported).

import { wikisource } from "../../lib/sources/wikisource.mjs";

export { BREAK, WS_BATCH_LIMIT, isBreak, normalizeTitle, pinned, textSha256 } from "../../lib/sources/wikisource.mjs";

const es = wikisource("es");

export const WS_HOST = es.host;
export const WS_API = es.api;
export const { wsLatest, wsRevision, wsRendered, wsRenderedPages, pageQualities, checkQuality, renderedText, pageLinks, scanPages } = es;

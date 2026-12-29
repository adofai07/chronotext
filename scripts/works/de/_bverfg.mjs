// Decisions of the Bundesverfassungsgericht, as the court publishes them in HTML, for the German work modules (a helper,
// not a work: the name starts with "_").
//
// bundesverfassungsgericht.de does not answer the build machine, so the court's own HTML files come from C-BVerfGE
// (Seán Fobbe, Zenodo record 16898303, version 2025-08-20, CC0), which holds them byte for byte. The nine decisions
// the German corpus takes (DECISIONS) are vendored unchanged under scripts/sources/bverfg/ and checked by SHA-256 on
// every read; vendorDecisions() extracts them once from the dataset's HTML ZIP (pinned by SHA-256, downloaded to
// .cache/bverfg/). Decisions and their Leitsätze are amtliche Werke (§ 5 UrhG) and government edicts in the US.
//
// The court sets a decision as a run of rows, each a margin (the Randnummer, from the first paragraph of the Gründe on)
// and the text: decisionBlocks gives them as blocks { rn, kind, cls, text, label, level }, kind "heading" (the court's
// p--heading-N, level N), "p", "item" (a numbered Leitsatz or a line of the Tenor, with its label), "table" (the
// parties, the representatives, the judges' signatures: its cells' text) or "contents" (the Gliederung a long decision
// opens its Gründe with, which is the court's table of contents). decisionParts sorts them into the decision's parts:
//   leitsaetze   the Leitsätze, before the court's name;
//   rubrum       the court's name, the docket numbers, "IM NAMEN DES VOLKES", the parties and their representatives,
//                the judges and the formula that introduces the Tenor ("… für Recht erkannt:", "… beschlossen:");
//   tenor        the Tenor (the decision's operative lines, "Von Rechts wegen" with them);
//   gruende      from "Gründe:" to the judges' signatures, headings (A., I., 1.) and numbered paragraphs;
//   signatures   the judges' names under the Gründe (null where the page prints none);
//   sondervoten  each dissent ("Abweichende Meinung …"), its own paragraphs and signatures.
// Outside the decision's text, and left out: the site's navigation, the PDF and English links, and the panels after
// it (ECLI, the citation in the official reports, a suggested citation).
//
//   DECISIONS, decisionHtml(key), vendorDecisions(options)
//   decisionBlocks(html) → blocks, decisionParts(blocks) → parts

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { decodeEntities } from "../../lib/html.mjs";
import { downloadToFile, fileSha256, zipEntry } from "./_dta.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
export const BVERFG_SOURCE_DIR = resolve(ROOT, "scripts/sources/bverfg");
export const BVERFG_CACHE_DIR = resolve(ROOT, ".cache/bverfg");

/** C-BVerfGE's HTML dataset (version 2025-08-20), from which the decisions are vendored. */
export const DATASET = {
  url: "https://zenodo.org/api/records/16898303/files/C-BVerfGE_2025-08-20_DE_HTML_Datensatz.zip/content",
  file: "C-BVerfGE_2025-08-20_DE_HTML_Datensatz.zip",
  bytes: 39887012,
  sha256: "b6b267466cdd834c8e1dd899335469bed5c0c00a479327b80b4b7622f98b9827",
};

/** The nine decisions, by key: the court's file name (its ECLI's last part), the official citation and SHA-256. */
export const DECISIONS = {
  elfes: { file: "rs19570116_1bvr025356.html", bverfge: "6, 32", sha256: "95ce467baecf9560a3cfacd1d641474c21e75a33fe3ce33dc43e182be739a762" },
  lueth: { file: "rs19580115_1bvr040051.html", bverfge: "7, 198", sha256: "d047013825e0a0455ca4a74031ded3ed30c8b8908312d5fa4d59e288653fdd63" },
  volkszaehlung: { file: "rs19831215_1bvr020983.html", bverfge: "65, 1", sha256: "51851fc03c4e5bd719d305f4ec9452c058b9d5b33f406f738d4b0ba46db1532e" },
  soldaten: { file: "rs19951010_1bvr147691.html", bverfge: "93, 266", sha256: "0db02a71ee55cba28966fd8795381653739c725cc5cf2f4bebd72d47b01b0e6b" },
  mauerschuetzen: { file: "rs19961024_2bvr185194.html", bverfge: "95, 96", sha256: "8ddcee1b13b056f9d00598fd5234d335e81cd56c06b6b6d08d3de0cc16269727" },
  luftsicherheitsgesetz: { file: "rs20060215_1bvr035705.html", bverfge: "115, 118", sha256: "e16830733f569d5aeb8fefcd07e25c9e71896c66bbf333cac4591c753ec512f3" },
  lissabon: { file: "es20090630_2bve000208.html", bverfge: "123, 267", sha256: "09c1b05e6ed3ad5a8692b186fdc97d0c94b9adc6f5fd56ebcac86379e5d1e2dc" },
  npd: { file: "bs20170117_2bvb000113.html", bverfge: "144, 20", sha256: "991b7e2b780e0c1c48907f737591e6c3992e672f58a61001366454321535c39f" },
  klimaschutz: { file: "rs20210324_1bvr265618.html", bverfge: "157, 30", sha256: "1d522ed71abe5fee63cb2e5c573aacc43d81c9e7f1563c4f80204b8e3c0a9100" },
};

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

/** A vendored decision's HTML, checked against its SHA-256. */
export function decisionHtml(key, { sourceDir = BVERFG_SOURCE_DIR, decisions = DECISIONS } = {}) {
  const decision = decisions[key];
  if (!decision) throw new Error(`BVerfG: no decision "${key}"`);
  const bytes = readFileSync(resolve(sourceDir, decision.file));
  const actual = sha256(bytes);
  if (actual !== decision.sha256) throw new Error(`BVerfG ${key}: ${decision.file} has SHA-256 ${actual}, expected ${decision.sha256}`);
  return bytes.toString("utf8");
}

/**
 * Writes the decisions, unchanged, from the dataset's ZIP (downloaded to .cache/bverfg/ when missing, checked by
 * SHA-256) to scripts/sources/bverfg/, and returns { file → SHA-256 } for DECISIONS. Run once, by hand; a build only
 * reads the vendored files.
 */
export async function vendorDecisions({ cacheDir = BVERFG_CACHE_DIR, sourceDir = BVERFG_SOURCE_DIR, fetchImpl, dataset = DATASET, decisions = DECISIONS } = {}) {
  const zip = resolve(cacheDir, dataset.file);
  if (!existsSync(zip)) await downloadToFile(dataset.url, zip, { fetchImpl });
  const actual = fileSha256(zip);
  if (actual !== dataset.sha256) throw new Error(`BVerfG: ${dataset.file} has SHA-256 ${actual}, expected ${dataset.sha256}`);
  mkdirSync(sourceDir, { recursive: true });
  const digests = {};
  for (const { file } of Object.values(decisions)) {
    const data = zipEntry(zip, file);
    if (!data) throw new Error(`BVerfG: the dataset has no ${file}`);
    writeFileSync(resolve(sourceDir, file), data);
    digests[file] = sha256(data);
  }
  return digests;
}

// ── HTML ─────────────────────────────────────────────────────────────────────

const VOID = new Set(["br", "img", "hr", "meta", "input", "link", "wbr", "col", "area", "base", "source", "embed", "param", "track"]);

/**
 * The element tree of an HTML fragment that is well formed but for void elements: { name, attrs, children }, text
 * as strings with entities decoded. An end tag that closes no open element is ignored; elements left open close at
 * the end.
 */
function parseHtml(html) {
  const root = { name: "#root", attrs: {}, children: [] };
  const stack = [root];
  const token = /<!--[\s\S]*?-->|<(script|style|svg)\b[^>]*>[\s\S]*?<\/\1\s*>|<\/([a-zA-Z][\w:-]*)\s*>|<([a-zA-Z][\w:-]*)((?:\s+[^\s=/>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|([^<]+)|</g;
  for (let m; (m = token.exec(html)); ) {
    const [whole, skipped, close, open, rawAttrs, selfClosing, text] = m;
    const top = stack.at(-1);
    if (text !== undefined) top.children.push(decodeEntities(text));
    else if (whole === "<") top.children.push("<");
    else if (skipped !== undefined || whole.startsWith("<!--")) continue;
    else if (close !== undefined) {
      const at = stack.map((e) => e.name).lastIndexOf(close.toLowerCase());
      if (at > 0) stack.length = at;
    } else if (open !== undefined) {
      const attrs = {};
      for (const [, k, v1, v2, v3] of rawAttrs.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) attrs[k.toLowerCase()] = decodeEntities(v1 ?? v2 ?? v3 ?? "");
      const element = { name: open.toLowerCase(), attrs, children: [] };
      top.children.push(element);
      if (!selfClosing && !VOID.has(element.name)) stack.push(element);
    }
  }
  return root;
}

const isElement = (node) => typeof node !== "string";
const classes = (node) => (node.attrs?.class ?? "").split(/\s+/).filter(Boolean);
const hasClass = (node, name) => classes(node).includes(name);

/** Elements that set their text apart from what is beside them. */
const BLOCK_TAGS = new Set(["p", "div", "h1", "h2", "h3", "h4", "h5", "h6", "li", "ol", "ul", "table", "tr", "td", "th"]);

/** All the text under a node, a <br> and the edge of a block a space, blanks (and no-break spaces) collapsed. */
function textOf(node) {
  const walk = (n) => (typeof n === "string" ? n : n.name === "br" ? " " : BLOCK_TAGS.has(n.name) ? ` ${n.children.map(walk).join("")} ` : n.children.map(walk).join(""));
  return walk(node).replace(/[\s\u00A0]+/g, " ").trim();
}

/** The first element, depth first, for which `test` holds. */
function findNode(node, test) {
  for (const c of node.children) {
    if (!isElement(c)) continue;
    if (test(c)) return c;
    const hit = findNode(c, test);
    if (hit) return hit;
  }
  return null;
}

/** The row's content blocks: its text element and what it holds. */
function rowBlocks(links, rn) {
  const out = [];
  const visit = (node) => {
    for (const c of node.children) {
      if (!isElement(c)) {
        if (c.trim()) out.push({ rn, kind: "p", cls: "", text: c.replace(/[\s\u00A0]+/g, " ").trim(), label: null, level: null });
        continue;
      }
      const cls = classes(c).join(" ");
      const heading = /^p--heading-(\d)$/.exec(classes(c).find((k) => k.startsWith("p--heading-")) ?? "");
      if (hasClass(c, "inhvz")) out.push({ rn, kind: "contents", cls, text: textOf(c), label: null, level: null });
      else if (heading) out.push({ rn, kind: "heading", cls, text: textOf(c), label: null, level: Number(heading[1]) });
      else if (c.name === "ol" || c.name === "ul") {
        let n = Number(c.attrs.start ?? 1);
        for (const li of c.children.filter((x) => isElement(x) && x.name === "li")) {
          const label = li.attrs["data-aufz"]?.trim() || null;
          out.push({ rn, kind: "item", cls: [cls, ...classes(li)].join(" "), text: textOf(li), label, level: null, n: n++ });
        }
      } else if (c.name === "table") {
        const cells = [];
        const collect = (x) => x.children.forEach((y) => isElement(y) && (y.name === "td" || y.name === "th" ? cells.push(textOf(y)) : collect(y)));
        collect(c);
        out.push({ rn, kind: "table", cls, text: cells.filter(Boolean).join(" "), cells: cells.filter(Boolean), label: null, level: null });
      } else if (c.name === "p" || /^h\d$/.test(c.name)) {
        // A paragraph that holds paragraphs (the court's name, nested in its az1 paragraph) gives its own text once.
        const text = textOf(c);
        if (text) out.push({ rn, kind: "p", cls, text, label: null, level: null });
      } else visit(c);
    }
  };
  visit(links);
  return out.filter((b) => b.text);
}

/**
 * A decision's blocks in reading order, from its text container (<div class="text …">): each row's Randnummer (a
 * number, or null where the margin is empty) and its blocks (see the header). Throws when the page has no decision.
 */
export function decisionBlocks(html) {
  const start = html.search(/<div class="text[\s"]/);
  if (start < 0) throw new Error("BVerfG: no decision text (<div class=\"text\">) on the page");
  const end = html.indexOf('<div class="l-widget"', start);
  const root = parseHtml(html.slice(start, end < 0 ? undefined : end));
  const blocks = [];
  let rn = null;
  const walk = (node) => {
    for (const c of node.children) {
      if (!isElement(c)) continue;
      if (hasClass(c, "rechts")) {
        const t = textOf(c);
        rn = /^\d+$/.test(t) ? Number(t) : null;
      } else if (hasClass(c, "links")) {
        blocks.push(...rowBlocks(c, rn));
        rn = null;
      } else walk(c);
    }
  };
  walk(root);
  if (!blocks.length) throw new Error("BVerfG: the decision text has no rows");
  return blocks;
}

/** "Gründe:" as the court sets it, letter-spaced or not. */
const GRUENDE = /^G\s*r\s*ü\s*n\s*d\s*e\s*:?$/;
/** The heading of a dissent. */
const DISSENT = /^(Abweichende Meinung|Sondervotum)\b/i;
const isSignatures = (b) => b.kind === "table" && /(^|\s)st(\s|$)/.test(b.cls);
/** A line of the Tenor: an item of the court's "bs" list, or (in the older pages, Lüth) a "bs" paragraph. */
const isTenor = (b) => (b.kind === "item" || b.kind === "p") && /(^|\s)bs(\s|$)/.test(b.cls);

/**
 * The parts of a decision (see the header): { leitsaetze, rubrum, tenor, gruende, signatures, sondervoten:
 * [{ title, blocks, signatures }] }, each a run of blocks; `contents` (the Gliederung) are left out. A page that
 * prints no signatures (the older ones, Lüth) has `signatures` null and no dissents. Throws when the decision has no
 * "Gründe:" heading or no Tenor before it, or text after the signatures that opens no dissent.
 */
export function decisionParts(blocks) {
  const all = blocks.filter((b) => b.kind !== "contents");
  const gruende = all.findIndex((b) => b.kind === "heading" && GRUENDE.test(b.text));
  if (gruende < 0) throw new Error("BVerfG: no \"Gründe:\" heading");
  let tenorStart = gruende;
  while (tenorStart > 0 && (isTenor(all[tenorStart - 1]) || (all[tenorStart - 1].kind === "heading" && /^Entscheidungsformel$/.test(all[tenorStart - 1].text)))) tenorStart--;
  const tenor = all.slice(tenorStart, gruende).filter(isTenor);
  if (!tenor.length) throw new Error("BVerfG: no Tenor before the Gründe");
  const court = all.findIndex((b) => /(^|\s)az1(\s|$)/.test(b.cls) || b.kind === "heading");
  const leitsaetze = all.slice(0, Math.min(court < 0 ? tenorStart : court, tenorStart));
  const rubrum = all.slice(leitsaetze.length, tenorStart);
  const signed = all.findIndex((b, i) => i > gruende && isSignatures(b));
  // The older pages (Lüth) print no signatures: the Gründe run to the end, and there is no dissent.
  if (signed < 0) return { leitsaetze, rubrum, tenor, gruende: all.slice(gruende + 1), signatures: null, sondervoten: [] };
  const sondervoten = [];
  for (let i = signed + 1; i < all.length; i++) {
    const b = all[i];
    if (b.kind === "heading" && (DISSENT.test(b.text) || !sondervoten.length)) sondervoten.push({ title: b.text, blocks: [], signatures: null });
    else if (!sondervoten.length) throw new Error(`BVerfG: text after the signatures that opens no dissent: ${b.text.slice(0, 60)}`);
    else if (isSignatures(b)) sondervoten.at(-1).signatures = b.cells;
    else sondervoten.at(-1).blocks.push(b);
  }
  return { leitsaetze, rubrum, tenor, gruende: all.slice(gruende + 1, signed), signatures: all[signed].cells, sondervoten };
}

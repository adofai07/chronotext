// The Conseil constitutionnel's pages of France's constitutions, for the French work modules (a helper, not a work:
// the name starts with "_"): the Déclaration des droits de l'homme et du citoyen of 1789, the fourteen texts of its
// rubric "Les Constitutions dans l'histoire" (1791 to 1946, each with the decrees and declarations the Conseil sets
// with it), and its text of the 1958 Constitution in force, the cross-check of the one read from LEGI (_legi.mjs).
//
// Each page sets its text in one Drupal field (the "field--name-field-texte" of its "paragraph--type--texte"):
// <h2> and <h3> for the titles, chapters and sections (and, on the 1958 page, the articles: "ARTICLE 2."), and a <p>
// for each paragraph, with <br> between the lines of a list, and an article's number often in <strong> at the start
// of its paragraph ("<strong>Article 1.</strong> - Le Royaume est un…"). Around it are the site's furniture (menus,
// a table of contents, pictures with their captions, links to related pages), which the text field leaves out; on
// the 1958 page, two lines of furniture sit inside it, a note of the revision it is up to date with and a link to
// a PDF, which ccText drops (FURNITURE). The pages are typed transcriptions, set with no-break spaces before
// ; : ! ? and inside « » as French typography does, and before the ° of "1°", which ccText takes out.
//
// The site's terms (mentions légales) let anyone reproduce its texts, citing the site as their source with what
// tells the nature and origin of each document, and keeping their integrity (CC_CREDIT; the works' modules say
// which page each book comes from).
//
// Pages are fetched through the build's fetchBytes and cached under .cache/web/fr/cc/<slug>.html; each is pinned by
// the SHA-256 of its bytes (CC_PAGES: the pages fetched on 29 December 2026, the same as the research's copies of
// earlier that day), so that a page the Conseil edits fails loudly instead of changing a book quietly.
//
//   CC_PAGES                    → [{ slug, path, title, sha256 }], in date order, the 1958 page last
//   ccPage(helpers, slug)       → the page's HTML, checked against its pin
//   ccText(html, { errata })    → { title, blocks, dropped }: the text field as headings and paragraphs
//   ccArticleLabel(text)        → "Article 1", "Article premier", or null: an article's label as the corpus sets it
//   ccArticleStart(line)        → { label, text } for a paragraph that opens with its article's number, or null
//   CC_CREDIT                   → { text, url }: the credit the site's terms ask for

import { createHash } from "node:crypto";
import { applyErrata } from "../ko/_ko-text.mjs";
import { cleanText, raised } from "./_dila.mjs";

export const CC_HOST = "https://www.conseil-constitutionnel.fr";
const HISTORY = "/les-constitutions-dans-l-histoire";
const BLOC = "/le-bloc-de-constitutionnalite";

/** The pages, in date order (the 1958 page last), each with its path on the site, its title and its SHA-256. */
export const CC_PAGES = [
  { slug: "declaration-des-droits-de-l-homme-et-du-citoyen-de-1789", path: BLOC, title: "Déclaration des Droits de l'Homme et du Citoyen de 1789", sha256: "3a54a4d8f14684c92ca9d82d05ee2d132c9d24db992eb6f3d10c517d21e3ac95" },
  { slug: "constitution-de-1791", path: HISTORY, title: "Constitution de 1791", sha256: "3f810a0f9aa2a68b15f04b65255d7967e8f6d2af59d2451c43ddb0f224696c44" },
  { slug: "constitution-du-24-juin-1793", path: HISTORY, title: "Constitution du 24 juin 1793", sha256: "3a9e164f23ed26caf664fe46947a7b7eb41cf65c5a07007860b26b202ff03b4a" },
  { slug: "constitution-du-5-fructidor-an-iii", path: HISTORY, title: "Constitution du 5 Fructidor An III", sha256: "d0e327056f4b0c499d061e027bda9756b2c4494cdedffd9908cd4d4fd9d9ac70" },
  { slug: "constitution-du-22-frimaire-an-viii", path: HISTORY, title: "Constitution du 22 Frimaire An VIII", sha256: "9219ca8c32c053aa4eaea99a4465fc678d36f114683d8cdbce967eae675a14ae" },
  { slug: "constitution-du-16-thermidor-an-x", path: HISTORY, title: "Constitution du 16 thermidor An X", sha256: "4b88cbb3a427cb67e5361da6917078d8617f3270528f0bfcdf5b607c7d9a90c3" },
  { slug: "constitution-de-l-an-xii-empire-28-floreal-an-xii", path: HISTORY, title: "Constitution de l'An XII - Empire - 28 floréal An XII", sha256: "11dc6402428e6747ab9db38c257771cd3aec27a0543e33ff603ee80c384def70" },
  { slug: "charte-constitutionnelle-du-4-juin-1814", path: HISTORY, title: "Charte constitutionnelle du 4 juin 1814", sha256: "0c7b24793468fa54a55a899cf11f3cc8cf81cb5611d7124ca56306405d9ead3e" },
  { slug: "acte-additionnel-aux-constitutions-de-l-empire-du-22-avril-1815", path: HISTORY, title: "Acte additionnel aux Constitutions de l'Empire du 22 avril 1815", sha256: "5f3d006e7eff06555c81e13fa7346ba091f9b872b6d95bb4ddd09eeba2815bca" },
  { slug: "charte-constitutionnelle-du-14-aout-1830", path: HISTORY, title: "Charte constitutionnelle du 14 août 1830", sha256: "2d548a8cb036d1ad5b0d76ddae67547f840b99c1daeffa9ebd704ffe56b988a5" },
  { slug: "constitution-de-1848-iie-republique", path: HISTORY, title: "Constitution de 1848, IIe République", sha256: "eeac00387b09431dd51129b723c09c7e08742b9359021b743960e87be48d99d2" },
  { slug: "constitution-de-1852-second-empire", path: HISTORY, title: "Constitution de 1852, Second Empire", sha256: "e75e3e010142df954d5b0391d15acd68f1b4167046e21387db97d08d62f049cd" },
  { slug: "constitution-de-1875-iiie-republique", path: HISTORY, title: "Constitution de 1875, IIIe République", sha256: "3684fb9bb75d6d10a38db6027df1776e16ea4e8418c5a75d67d5a67b62c2b169" },
  { slug: "loi-du-2-novembre-1945-portant-organisation-provisoire-des-pouvoirs-publics", path: HISTORY, title: "Loi du 2 novembre 1945 portant organisation provisoire des pouvoirs publics", sha256: "6e30c05c77cf4452460a004bc18a7d515ca43fb962a8eace7d6efebb46288502" },
  { slug: "constitution-de-1946-ive-republique", path: HISTORY, title: "Constitution de 1946, IVe République", sha256: "a02c8dfb6fc6174d03fc34e5620b0ef281bb3937c985168777358781833d3307" },
  { slug: "texte-integral-de-la-constitution-du-4-octobre-1958-en-vigueur", path: BLOC, title: "Texte intégral de la Constitution du 4 octobre 1958 en vigueur", sha256: "7103cf364e7a7b6dae4bd3e86e45cf48b648ad588718c38218ff2e208b2c4c87" },
];

/** A page's URL. */
export const ccUrl = (page) => `${CC_HOST}${page.path}/${page.slug}`;

/**
 * The credit the site's terms ask for: the site, named as its source, linked to the rubric of the historical
 * constitutions. It does not open with "Source", which the interface already sets before a credit (see "Credits" in
 * the French conventions of scripts/works/README.md).
 */
export const CC_CREDIT = { text: "Conseil constitutionnel, www.conseil-constitutionnel.fr", url: `${CC_HOST}/rubrique-principale${HISTORY}` };

/**
 * A page's HTML, through the build's fetchBytes (cached as .cache/web/fr/cc/<slug>.html), decoded as UTF-8 (a byte
 * sequence that is not throws). Throws unless the page has its pinned SHA-256.
 */
export async function ccPage(helpers, slug) {
  const page = CC_PAGES.find((p) => p.slug === slug);
  if (!page) throw new Error(`ccPage: no page ${slug}`);
  const bytes = await helpers.fetchBytes(ccUrl(page), `fr/cc/${slug}.html`);
  const actual = createHash("sha256").update(bytes).digest("hex");
  if (actual !== page.sha256) throw new Error(`${ccUrl(page)}: SHA-256 ${actual}, expected ${page.sha256} (the page has changed: read it again before pinning)`);
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

const HTML_ENTITIES = { nbsp: "\u00A0", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

/** HTML text → characters: the entities these pages use and numeric references; any other entity throws. */
function decodeHtml(text, where) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, name) => {
    if (name[0] === "#") return String.fromCodePoint(name[1].toLowerCase() === "x" ? parseInt(name.slice(2), 16) : Number(name.slice(1)));
    if (!Object.hasOwn(HTML_ENTITIES, name)) throw new Error(`${where}: an unknown entity ${whole}`);
    return HTML_ENTITIES[name];
  });
}

/** The inner HTML of the text field of a page's "paragraph--type--texte", the one block of its text. */
function textField(html, where) {
  const blocks = [...html.matchAll(/<div class="paragraph paragraph--type--texte paragraph--view-mode--default">/g)];
  if (blocks.length !== 1) throw new Error(`${where}: ${blocks.length} text blocks, expected 1`);
  const open = /<div class="clearfix text-formatted field field--name-field-texte[^"]*">/g;
  open.lastIndex = blocks[0].index;
  const start = open.exec(html);
  if (!start) throw new Error(`${where}: no text field`);
  let depth = 1;
  const tag = /<(\/?)div\b[^>]*>/g;
  tag.lastIndex = start.index + start[0].length;
  for (let m; (m = tag.exec(html)); ) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) return html.slice(start.index + start[0].length, m.index);
  }
  throw new Error(`${where}: the text field never closes`);
}

/** Lines of the 1958 page's text field that are the site's, not the Constitution's. */
const FURNITURE = [/^Texte intégral en vigueur à jour de la révision constitutionnelle du \d{1,2}(?:er)? [a-zéû]+ \d{4}$/u, /^Version PDF$/];

/** Tags the text field uses; any other throws, as a sign that the page's layout has changed. */
const TAGS = new Set(["p", "br", "h2", "h3", "strong", "b", "em", "i", "sup", "a", "span"]);
/** A tag the page broke, left in the text as letters ("«&nbsp;em>Napoléon…</em&nbsp;»" on the an X page). */
const BROKEN_TAG = /<|(?:^|[^\p{L}])\/?(?:p|br|h[1-6]|strong|em|sup|a|span|div)>/u;

/**
 * A page's title and text: { title, blocks, dropped }, `title` its <h1>, `blocks` the text field in order, each
 * { type: "heading", level: 2 | 3, text } or { type: "paragraph", lines, lead }, `lines` the paragraph's lines
 * (split at its <br>) and `lead` the words of the <strong> it opens with, if it does (an article's number,
 * "Article 1."; null otherwise), still in its first line; `dropped` the furniture left out (FURNITURE). Each line is
 * cleanText's, with "1&nbsp;°" set as "1°", and a <sup> raised (Article 1<sup>er</sup> is "Article 1er").
 * `errata` (entries for applyErrata, each matching or throwing) are applied to the field's raw HTML first, to
 * mend what the page broke; a stray "<" or a broken tag left in the text throws, as does an unknown tag or entity.
 */
export function ccText(html, { errata = [], where = "Conseil constitutionnel" } = {}) {
  const title = cleanText(decodeHtml(/<h1 class="title">([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? "", where), where);
  if (!title) throw new Error(`${where}: no title`);
  const field = applyErrata(textField(html, where), errata, `${where} errata`);
  const blocks = [];
  const dropped = [];
  let block = null;
  let line = "";
  let lead = null;
  let strong = null;
  let sup = null;
  const finishLine = () => {
    const text = cleanText(line, where).replace(/(\d)[ \u00A0]°/g, "$1°");
    line = "";
    if (!text) return;
    if (BROKEN_TAG.test(text)) throw new Error(`${where}: markup left in the text: "${text.slice(0, 80)}"`);
    if (FURNITURE.some((re) => re.test(text))) dropped.push(text);
    else if (block) block.lines.push(text);
    else blocks.push({ type: "paragraph", lines: [text], lead: null });
  };
  const finishBlock = () => {
    finishLine();
    if (block?.type === "heading") {
      if (block.lines.length !== 1) throw new Error(`${where}: a heading of ${block.lines.length} lines`);
      blocks.push({ type: "heading", level: block.level, text: block.lines[0] });
    } else if (block?.lines.length) blocks.push({ type: "paragraph", lines: block.lines, lead });
    block = null;
    lead = null;
  };
  for (const [whole, closing, rawName] of field.matchAll(/<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b(?:\s[^<>]*)?\/?>|[^<]+|</g)) {
    if (rawName === undefined) {
      if (whole === "<") throw new Error(`${where}: a stray "<" in the text`);
      const text = decodeHtml(whole, where);
      if (sup !== null) sup += text;
      else {
        if (strong !== null) strong += text;
        line += text;
      }
      continue;
    }
    const name = rawName.toLowerCase();
    if (!TAGS.has(name)) throw new Error(`${where}: an unexpected tag <${closing}${name}>`);
    if (name === "p" || name === "h2" || name === "h3") {
      finishBlock();
      if (!closing) block = name === "p" ? { type: "paragraph", lines: [] } : { type: "heading", level: Number(name[1]), lines: [] };
    } else if (name === "br") finishLine();
    else if (name === "sup") {
      if (!closing) sup = "";
      else {
        const text = raised(cleanText(sup ?? "", where), "sup");
        sup = null;
        if (strong !== null) strong += text;
        line += text;
      }
    } else if (name === "strong" || name === "b") {
      // Only a <strong> that opens its paragraph is a lead (an article's number); others are emphasis.
      if (!closing && block?.type === "paragraph" && !block.lines.length && !cleanText(line, where)) strong = "";
      else if (closing && strong !== null) {
        lead = cleanText(strong, where) || null;
        strong = null;
      }
    }
  }
  finishBlock();
  return { title, blocks, dropped };
}

/**
 * An article's label as the corpus sets it ("Article 1240": README, French conventions), from the way a page
 * writes one, or null when `text` is not an article's number: "Article 1." and "Art. 1er." are "Article 1" and
 * "Article 1er", "ARTICLE PREMIER." is "Article premier", "ARTICLE 72-2." is "Article 72-2". The page's own words
 * stay (premier, 1er), as the official texts print them.
 */
export function ccArticleLabel(text) {
  const m = new RegExp(`^${ARTICLE.source}\\s*\\.?$`, "u").exec(text.trim());
  return m ? label(m[1]) : null;
}

/** "Article", its abbreviation or capitals, and the article's number (premier, unique, 1er, 72-2, 2 bis). */
const ARTICLE = /(?:ARTICLE|Article|ART\.|Art\.)\s+(PREMIER|premier|UNIQUE|unique|\d+(?:er)?(?:-\d+)*(?: (?:bis|ter|quater))?)/u;
const label = (number) => `Article ${/^[A-Z]+$/.test(number) ? number.toLowerCase() : number}`;

/**
 * An article's label and its text when a paragraph opens with its number, as most of the historical pages set an
 * article ("Article 10. - Les règles que…", "Article 1. Le nombre des représentants…"): { label, text }, `label` as
 * ccArticleLabel sets it and `text` the line after the number, its stop and its dash; null for a line that does not
 * open so.
 */
export function ccArticleStart(line) {
  const m = new RegExp(`^${ARTICLE.source}\\s*\\.?\\s*(?:[-–—]\\s*)?(\\S.*)$`, "u").exec(line);
  return m ? { label: label(m[1]), text: m[2] } : null;
}

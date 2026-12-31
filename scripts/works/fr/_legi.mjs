// The DILA's LEGI base (the consolidated codes and laws Légifrance serves) for the French work modules (a helper,
// not a work: the name starts with "_"): the four codes (Code de procédure pénale, Code pénal, Code de procédure
// civile, Code du travail), the Déclaration des droits de l'homme et du citoyen of 1789 and the Constitution of 4
// October 1958.
//
// LEGI holds every version every article has had. A text is a tree: its struct file (texte/struct/<LEGITEXT>.xml)
// links its top sections and articles, each section file (section_ta/<LEGISCTA>.xml) links its own, and each
// article file (article/<LEGIARTI>.xml) is one version of one article, with the days it was in force (DATE_DEBUT,
// DATE_FIN; "2999-01-01" for none yet) and its text in BLOC_TEXTUEL/CONTENU. Every link is dated too, and a section
// links each version of an article in turn, so the text in force on a day is the tree walked through the links in
// force that day (debut <= day < fin), each reaching the article version in force then. The DILA's notes on an
// article (NOTA: when a change comes into force, what it was transferred from) are not the article's text and are
// left out. Files and links are read with regular expressions, like the BOE's XML: the DILA writes them in one
// regular layout.
//
// Sources: the full stock (Freemium_legi_global_20261108-140000.tar.gz, 1.2 GB, LEGI_STOCK) is read once, streamed,
// and each text's files reached on AS_OF (the stock's own date, LEGI_AS_OF) are vendored unchanged under
// scripts/sources/<work id>/legi-<text>.tar.gz (extractLegi; run this file, see the end), with a manifest naming
// the stock, its SHA-256, the day and the parts taken. A module reads its archive with legiWork, which checks the
// archive's SHA-256 and the manifest against what the module asks for, so a book changes only when the archive is
// extracted again and its new digest pinned.
//
//   extractLegi(stock, extracts, { asOf, outDir }) → [{ work, file, sha256, sections, articles, tables }]: one pass
//   legiWork(file, sha256, options)                → legiText of a vendored archive, checked against its manifest
//   legiArchive(work, text)                        → that archive's path: scripts/sources/<work>/legi-<text>.tar.gz
//   legiText(files, { text, asOf, parts, labels, errata, table, content })
//                                                  → { id, title, visas, signataires, articles: [{ id, num, label,
//                                                     path: [{ id, title }], lines }] }: the text in force on asOf
//   legiBlocks(articles, { depth })                → [{ section, headings, lines, id }]: blocks for groupStatute
//   articleLabel(num, labels)                      → "Article L121-1"
//   itemLine(line)                                 → a line whose item opens "I. – " as the Journal officiel sets it
//   ITEM, FIRST_ITEM                               → what opens an item of a list, and the first one, for groupStatute
//   parseStruct, parseSection, parseArticle, parseVersion → one file's fields

import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { applyErrata } from "../ko/_ko-text.mjs";
import { cleanText, contentLines, decodeXml, loadVendored, readTarGz, vendorArchive } from "./_dila.mjs";

const ROOT = resolve(fileURLToPath(new URL("../../..", import.meta.url)));

/** The LEGI stock the vendored archives come from: its name (it carries its date), and its SHA-256 once read whole. */
export const LEGI_STOCK = { base: "LEGI", file: "Freemium_legi_global_20261108-140000.tar.gz", sha256: null };
/**
 * The day the vendored texts are read on: the stock's own date. Later days would need the daily increments too,
 * and a version the stock already holds that comes into force later (VIGUEUR_DIFF) is not in force on it.
 */
export const LEGI_AS_OF = "2026-11-08";

/**
 * The texts the French works take from LEGI: the work's folder under scripts/sources/, the text's LEGITEXT id, the
 * folder the stock keeps it in (a code's is its own id; a text that is not a code sits under the JORFTEXT of its
 * publication), and the parts taken, by their headings (all, where none are named). The French corpus takes the Code
 * de procédure pénale and the Code du travail in their parties législatives, the codes as Parliament enacts them
 * (their parties réglementaires, the decrees, would double them), and the Code pénal and the Code de procédure civile
 * whole; and, for one work, the Déclaration des droits de l'homme et du citoyen of 26 August 1789 and the Constitution
 * of 4 October 1958, each under the JORFTEXT of its publication.
 */
export const LEGI_EXTRACTS = [
  { work: "code-de-procedure-penale", text: "LEGITEXT000006071154", parts: ["Partie législative"] },
  { work: "code-penal", text: "LEGITEXT000006070719" },
  { work: "code-de-procedure-civile", text: "LEGITEXT000006070716" },
  { work: "code-du-travail", text: "LEGITEXT000006072050", parts: ["Partie législative"] },
  { work: "constitution-de-1958", text: "LEGITEXT000006071192", dir: "JORFTEXT000000697056" },
  { work: "constitution-de-1958", text: "LEGITEXT000006071194", dir: "JORFTEXT000000571356" },
];

// ── One file ─────────────────────────────────────────────────────────────────

const attributes = (raw) => Object.fromEntries([...raw.matchAll(/([a-z_]+)="([^"]*)"/g)].map(([, key, value]) => [key, decodeXml(value)]));
/** The text of the first <TAG> element, decoded, or null where there is none (an empty <TAG/> is ""). */
function element(xml, tag) {
  const m = new RegExp(`<${tag}(?:\\s[^>]*)?(?:/>|>([\\s\\S]*?)</${tag}>)`).exec(xml);
  return m ? decodeXml(m[1] ?? "") : null;
}
/** A heading as it reads: blanks collapsed, no blank at either end. */
const heading = (text) => cleanText(text ?? "", "LEGI heading");
const checkDate = (date, where) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) throw new Error(`${where}: a bad date ${JSON.stringify(date)}`);
  return date;
};

/** Whether something dated [debut, fin) is in force on `date`. */
export const inForce = (debut, fin, date) => debut <= date && date < fin;

/**
 * The links of a struct's <STRUCT> or a section's <STRUCTURE_TA>, in order: sections as { kind: "section", id,
 * cid, debut, fin, etat, niv, title } (the title the link gives, as it read while the link was in force) and
 * articles as { kind: "article", id, num, debut, fin, etat }.
 */
function links(inner, where) {
  const out = [];
  for (const m of inner.matchAll(/<LIEN_SECTION_TA\b([^>]*?)(?:\/>|>([\s\S]*?)<\/LIEN_SECTION_TA>)|<LIEN_ART\b([^>]*?)\/?>/g)) {
    const a = attributes(m[1] ?? m[3]);
    if (!/^LEGI(?:SCTA|ARTI)\d{12}$/.test(a.id ?? "")) throw new Error(`${where}: a link with a bad id ${JSON.stringify(a.id)}`);
    const dates = { debut: checkDate(a.debut, `${where} ${a.id}`), fin: checkDate(a.fin, `${where} ${a.id}`), etat: a.etat ?? "" };
    if (m[1] !== undefined) out.push({ kind: "section", id: a.id, cid: a.cid ?? a.id, niv: Number(a.niv ?? 0), ...dates, title: heading(decodeXml(m[2] ?? "")) });
    else out.push({ kind: "article", id: a.id, num: a.num ?? "", ...dates });
  }
  return out;
}

/** A text's struct file: { id, nature, links } (see links). */
export function parseStruct(xml) {
  const id = element(xml, "ID");
  if (!/^<\?xml[^>]*>\s*<TEXTELR>/.test(xml) || !/^LEGITEXT\d{12}$/.test(id ?? "")) throw new Error(`LEGI: not a text's struct file (${id})`);
  const struct = /<STRUCT>([\s\S]*?)<\/STRUCT>/.exec(xml)?.[1] ?? "";
  return { id, nature: element(xml, "NATURE"), links: links(struct, id) };
}

/** A section file: { id, title, links }, `title` the section's current heading (a link's title is the dated one). */
export function parseSection(xml) {
  const id = element(xml, "ID");
  if (!/^<\?xml[^>]*>\s*<SECTION_TA>/.test(xml) || !/^LEGISCTA\d{12}$/.test(id ?? "")) throw new Error(`LEGI: not a section file (${id})`);
  const structure = /<STRUCTURE_TA>([\s\S]*?)<\/STRUCTURE_TA>/.exec(xml)?.[1] ?? "";
  return { id, title: heading(element(xml, "TITRE_TA")), links: links(structure, id) };
}

/**
 * An article file: { id, num, etat, type, debut, fin, content }, `content` the raw HTML of its BLOC_TEXTUEL's
 * CONTENU (for contentLines), with the module's errata for it applied first (applyErrata: each entry must match).
 */
export function parseArticle(xml, { errata = {} } = {}) {
  const id = element(xml, "ID");
  if (!/^<\?xml[^>]*>\s*<ARTICLE>/.test(xml) || !/^LEGIARTI\d{12}$/.test(id ?? "")) throw new Error(`LEGI: not an article file (${id})`);
  const meta = /<META_ARTICLE>([\s\S]*?)<\/META_ARTICLE>/.exec(xml)?.[1];
  if (meta === undefined) throw new Error(`LEGI ${id}: no META_ARTICLE`);
  const block = /<BLOC_TEXTUEL>\s*(?:<CONTENU\/>|<CONTENU>([\s\S]*?)<\/CONTENU>)\s*<\/BLOC_TEXTUEL>/.exec(xml);
  if (!block) throw new Error(`LEGI ${id}: no BLOC_TEXTUEL`);
  const content = block[1] ?? "";
  return {
    id,
    num: heading(element(meta, "NUM")),
    etat: element(meta, "ETAT") ?? "",
    type: element(meta, "TYPE") ?? "",
    debut: checkDate(element(meta, "DATE_DEBUT"), id),
    fin: checkDate(element(meta, "DATE_FIN"), id),
    content: errata[id] ? applyErrata(content, errata[id], `LEGI ${id} errata`) : content,
  };
}

/**
 * A text's version file: { id, title, titleFull, etat, debut, fin, visas, signataires }: its headings, and the
 * raw HTML of its VISAS and SIGNATAIRES (the Constitution's promulgation and its signatures), for contentLines.
 */
export function parseVersion(xml) {
  const id = element(xml, "ID");
  if (!/^<\?xml[^>]*>\s*<TEXTE_VERSION>/.test(xml) || !/^LEGITEXT\d{12}$/.test(id ?? "")) throw new Error(`LEGI: not a text's version file (${id})`);
  const contenu = (tag) => new RegExp(`<${tag}>\\s*(?:<CONTENU/>|<CONTENU>([\\s\\S]*?)</CONTENU>)`).exec(xml)?.[1] ?? "";
  return {
    id,
    title: heading(element(xml, "TITRE")),
    titleFull: heading(element(xml, "TITREFULL")),
    etat: element(xml, "ETAT") ?? "",
    debut: element(xml, "DATE_DEBUT"),
    fin: element(xml, "DATE_FIN"),
    visas: contenu("VISAS"),
    signataires: contenu("SIGNATAIRES"),
  };
}

// ── A text on a day ──────────────────────────────────────────────────────────

/** Names of a text's files in a vendored archive, as extractLegi writes them. */
export const legiNames = {
  struct: (id) => `texte/struct/${id}.xml`,
  version: (id) => `texte/version/${id}.xml`,
  section: (id) => `section_ta/${id}.xml`,
  article: (id) => `article/${id}.xml`,
};

/**
 * An article number as the codes write one: a figure, after the letter of the part it belongs to (L, LO, R, D, A)
 * and the asterisks of an article decreed in the Conseil des ministres (R*), if any.
 */
const NUMBERED = /^(?:LO|[LRDA])?\*{0,2}\s?\d/;

/**
 * The label of an article by its number, as the codes cite one: "Article L121-1", "Article R*15-33", "Article 2
 * bis", "Article 1240". A number that is no article number ("Annexe", "PREAMBULE") takes the label the module
 * gives in `labels` ({ number: label }), which may also replace any other; with none it throws.
 */
export function articleLabel(num, labels = {}) {
  if (Object.hasOwn(labels, num)) return labels[num];
  if (NUMBERED.test(num)) return `Article ${num}`;
  throw new Error(`LEGI: no label for the article number ${JSON.stringify(num)} (give one in labels)`);
}

/**
 * Walks a text's tree through the links in force on `asOf` and returns the text it reads in order: { id, title,
 * visas, signataires, articles, sections, reached }, `articles` [{ id, num, label, path, lines }] with `path` the
 * sections above the article from the top ({ id, title }) and `lines` its text (contentLines, each alinéa and item
 * a line, items as itemLine sets them); `visas` and `signataires` the version file's lines; `sections` and
 * `reached` the ids of the section and article files read (extractLegi vendors those).
 *
 * `files` is a Map(name → Buffer) named as legiNames does. `parts` names the top sections taken, by their headings
 * ("Partie législative"); every one must be in force, and with none every top section is taken. `labels`, `errata`
 * ({ article id: entries }) and `table` (contentLines's) pass through. With `content: false` only the tree is
 * walked: articles are { id, num, path, table } (`table` whether the article holds one), with no label or lines and
 * no visas or signatures, as extractLegi needs, so that how an article reads is left to the module. Throws on a
 * file the walk needs that is missing, on an article version the link says is in force that its own dates say is
 * not, on an article reached twice, and on two articles with one number, which a consolidated text never has.
 */
export function legiText(files, { text, asOf, parts = null, labels = {}, errata = {}, table, content = true } = {}) {
  checkDate(asOf, "legiText asOf");
  const read = (name) => {
    const data = files.get(name);
    if (!data) throw new Error(`LEGI ${text}: ${name} is missing`);
    return data.toString("utf8");
  };
  const struct = parseStruct(read(legiNames.struct(text)));
  const version = files.has(legiNames.version(text)) ? parseVersion(read(legiNames.version(text))) : null;
  const where = (id) => `LEGI ${text} ${id}`;
  const articles = [];
  const sections = new Set();
  const reached = new Set();
  const numbers = new Map();
  const walk = (linkList, path) => {
    for (const link of linkList) {
      if (!inForce(link.debut, link.fin, asOf)) continue;
      if (link.kind === "section") {
        const section = parseSection(read(legiNames.section(link.id)));
        sections.add(link.id);
        walk(section.links, [...path, { id: link.id, title: link.title || section.title }]);
        continue;
      }
      if (reached.has(link.id)) throw new Error(`${where(link.id)}: the article is reached twice`);
      reached.add(link.id);
      const article = parseArticle(read(legiNames.article(link.id)), { errata });
      if (!inForce(article.debut, article.fin, asOf)) {
        throw new Error(`${where(link.id)}: linked as in force on ${asOf}, but the version's own dates are ${article.debut} to ${article.fin}`);
      }
      const num = article.num || heading(link.num);
      if (num) {
        if (numbers.has(num)) throw new Error(`${where(link.id)}: the number ${num} is also ${numbers.get(num)}'s`);
        numbers.set(num, link.id);
      }
      if (!content) articles.push({ id: link.id, num, path, table: /<table\b/i.test(article.content) });
      else articles.push({ id: link.id, num, label: articleLabel(num, labels), path, lines: contentLines(article.content, { where: where(link.id), table }).map(itemLine) });
    }
  };
  let top = struct.links;
  if (parts) {
    const present = top.filter((link) => link.kind === "section" && inForce(link.debut, link.fin, asOf)).map((link) => link.title);
    const missing = parts.filter((part) => !present.includes(part));
    if (missing.length) throw new Error(`LEGI ${text}: no part ${missing.map((p) => JSON.stringify(p)).join(", ")} in force on ${asOf} (it has ${present.map((p) => JSON.stringify(p)).join(", ")})`);
    top = top.filter((link) => link.kind === "section" && parts.includes(link.title));
  }
  walk(top, []);
  const lines = (html, what) => contentLines(html, { where: where(what), table });
  return {
    id: text,
    title: version?.title ?? null,
    visas: version && content ? lines(version.visas, "VISAS") : [],
    signataires: version && content ? lines(version.signataires, "SIGNATAIRES") : [],
    articles,
    sections: [...sections],
    reached: [...reached],
  };
}

/**
 * Blocks for groupStatute ({ headings, lines }), one per article in order: `section` the headings of the article's
 * first `depth` sections (the work's citation label, for the module to join), `headings` the deeper headings the
 * article is the first under (each set once, before the first article under it), then its label, and `lines` its
 * text. An article with no text throws: a module leaves such articles out first, knowingly.
 */
export function legiBlocks(articles, { depth = 0 } = {}) {
  let previous = [];
  return articles.map((article) => {
    if (!article.lines.length) throw new Error(`LEGI ${article.id} (${article.label}): an article with no text`);
    const path = article.path;
    let same = 0;
    while (same < path.length && same < previous.length && path[same].id === previous[same].id) same++;
    previous = path;
    const opened = path.slice(Math.max(same, depth)).map((section) => section.title);
    return { id: article.id, section: path.slice(0, depth).map((s) => s.title), headings: [...opened, article.label], lines: article.lines };
  });
}

// ── Items ────────────────────────────────────────────────────────────────────

/** The Latin suffixes of an inserted number (2 bis, 1° ter, I quater). */
const LATIN = "(?:bis|ter|quater|quinquies|sexies|septies|octies|nonies|novies|decies)";
const ROMAN = "(?:[IVXLC]+|[A-Z])";

/**
 * What opens an item of a list in a French statute, tested against a line's start (groupStatute's `item`): "1° ",
 * "2° bis ", "a) ", "aa) ", "b bis) ", "I. – ", "II bis. – ", "A. – ", "1. ", or a dash or bullet ("- ", "– ",
 * "• ") as the older texts mark items.
 */
export const ITEM = new RegExp(`^(?:\\d+°(?: ${LATIN})?(?:\\s|$)|[a-z]{1,2}(?: ${LATIN})?\\)\\s|${ROMAN}(?: ${LATIN})?\\. –[ \\u00A0]|\\d+\\.\\s|[-–—•]\\s)`, "u");
/** The first item of a list ("1° ", "a) ", "I. – ", "A. – ", "1. "), which stays with what introduces it (`firstItem`). */
export const FIRST_ITEM = /^(?:1°(?:\s|$)|a\)\s|[IA]\. –[ \u00A0]|1\.\s)/u;

/**
 * A line whose roman or capital item opens with the dash LEGI sets in any of its forms ("I.-", "I. -", "II. ―",
 * "A.-") with the en dash and spaces the Journal officiel prints ("I. – "), so that every item of the corpus reads
 * alike, as the corpus normalises typography. Anything else is left as it is.
 */
export function itemLine(line) {
  return line.replace(new RegExp(`^(${ROMAN}(?: ${LATIN})?)\\.\\s*[-\\u2010-\\u2015\\u2212]\\s*(?=[\\p{Lu}\\d«"(])`, "u"), "$1. – ");
}

// ── Vendored archives ────────────────────────────────────────────────────────

/** The vendored archive of a work's text: scripts/sources/<work>/legi-<text>.tar.gz. */
export const legiArchive = (work, text, root = ROOT) => resolve(root, "scripts/sources", work, `legi-${text}.tar.gz`);

/**
 * legiText of a vendored archive (see extractLegi), after checking it: the archive's SHA-256 (loadVendored), and
 * that its manifest holds the text, the day and the parts the module asks for, so that a module cannot read an
 * archive taken for another day or other parts.
 */
export function legiWork(file, sha256, { text, asOf = LEGI_AS_OF, parts = null, ...options } = {}) {
  const { manifest, files } = loadVendored(file, sha256);
  const same = manifest.text === text && manifest.asOf === asOf && JSON.stringify(manifest.parts ?? null) === JSON.stringify(parts);
  if (!same) throw new Error(`${file}: holds ${manifest.text} on ${manifest.asOf} (parts ${JSON.stringify(manifest.parts)}), not ${text} on ${asOf} (parts ${JSON.stringify(parts)})`);
  return legiText(files, { text, asOf, parts, ...options });
}

/** The folder segment of a stock path a file sits under, and the rest of its path ("article/LEGI/ARTI/…/X.xml"). */
const STOCK_PATH = /\/((?:LEGI|JORF)TEXT\d{12})\/((?:article|section_ta|texte)\/.+\.xml)$/;

/**
 * Takes each text of `extracts` (LEGI_EXTRACTS's shape) out of a LEGI stock, in one pass, and vendors what the
 * text reads on `asOf` (legiText's sections and articles, with its struct and version files) as
 * `<outDir>/<work>/legi-<text>.tar.gz`, each file unchanged, named as legiNames does, after a manifest: { base,
 * stock, stockSha256, asOf, text, dir, parts, title, sections, articles }. While streaming it keeps every section
 * file under the texts' folders and the article versions in force on `asOf` by their own dates, then walks each
 * text's tree (legiText with `content: false`, so that a tree that does not hold together throws here rather than
 * in the build, while how an article's text reads is left to the module). Returns, for each, the archive's file,
 * its SHA-256 for the module to pin, what it holds, and in `tables` the articles that hold a table, which the
 * module's legiWork must give a `table` option for. `stockSha256`, when given, must be the stock's. A truncated
 * stock throws (readTarGz).
 */
export async function extractLegi(stock, extracts, { asOf = LEGI_AS_OF, outDir = resolve(ROOT, "scripts/sources"), stockSha256 = null, log = () => {} } = {}) {
  checkDate(asOf, "extractLegi asOf");
  const byDir = new Map();
  for (const extract of extracts) {
    const dir = extract.dir ?? extract.text;
    if (!byDir.has(dir)) byDir.set(dir, []);
    byDir.get(dir).push(extract);
  }
  const kept = new Map([...byDir.keys()].map((dir) => [dir, new Map()]));
  const dates = new Map();
  const result = await readTarGz(stock, {
    want: (name) => {
      const m = STOCK_PATH.exec(name);
      return Boolean(m && byDir.has(m[1]));
    },
    onEntry: (name, data) => {
      const [, dir, rest] = STOCK_PATH.exec(name);
      const id = rest.slice(rest.lastIndexOf("/") + 1, -".xml".length);
      const kind = rest.startsWith("article/") ? "article" : rest.startsWith("section_ta/") ? "section" : rest.startsWith("texte/struct/") ? "struct" : rest.startsWith("texte/version/") ? "version" : null;
      if (!kind) throw new Error(`LEGI stock: an unexpected file ${name}`);
      const files = kept.get(dir);
      if (kind === "article") {
        const xml = data.toString("utf8");
        const debut = checkDate(element(xml, "DATE_DEBUT"), id);
        const fin = checkDate(element(xml, "DATE_FIN"), id);
        dates.set(id, `${debut} to ${fin}`);
        if (!inForce(debut, fin, asOf)) return;
      }
      const target = legiNames[kind](id);
      // A folder may sit both among the texts in force and among the others; one file twice must be the same file.
      if (files.has(target) && !files.get(target).equals(data)) throw new Error(`LEGI stock: two different ${target} under ${dir}`);
      files.set(target, data);
    },
  });
  if (stockSha256 && result.sha256 !== stockSha256) throw new Error(`${stock}: SHA-256 ${result.sha256}, expected ${stockSha256}`);
  log(`${stock}: ${result.files} files, SHA-256 ${result.sha256}`);
  const written = [];
  for (const [dir, list] of byDir) {
    const files = kept.get(dir);
    for (const extract of list) {
      if (!files.has(legiNames.struct(extract.text))) {
        const structs = [...files.keys()].filter((name) => name.startsWith("texte/struct/"));
        throw new Error(`LEGI stock: no struct file for ${extract.text} under ${dir} (there: ${structs.join(", ") || "none"})`);
      }
      let read;
      try {
        read = legiText(files, { text: extract.text, asOf, parts: extract.parts ?? null, content: false });
      } catch (error) {
        const id = /(LEGIARTI\d{12})/.exec(error.message)?.[1];
        throw new Error(`${error.message}${id && dates.has(id) && !files.has(legiNames.article(id)) ? ` (its dates: ${dates.get(id)})` : ""}`);
      }
      const names = [legiNames.struct(extract.text), ...(files.has(legiNames.version(extract.text)) ? [legiNames.version(extract.text)] : []), ...read.sections.map(legiNames.section), ...read.reached.map(legiNames.article)];
      const manifest = {
        base: "LEGI",
        stock: stock.split(/[\\/]/).at(-1),
        stockSha256: result.sha256,
        asOf,
        text: extract.text,
        dir,
        parts: extract.parts ?? null,
        title: read.title,
        sections: read.sections.length,
        articles: read.reached.length,
      };
      const file = resolve(outDir, extract.work, `legi-${extract.text}.tar.gz`);
      const { sha256, bytes } = vendorArchive(file, manifest, names.map((name) => [name, files.get(name)]));
      // The articles that hold a table, which the module's legiWork must give a `table` option to set.
      const tables = read.articles.filter((a) => a.table).map((a) => `${a.num} (${a.id})`);
      log(`${file}: ${read.title}, ${read.sections.length} sections, ${read.reached.length} articles, ${bytes.length} bytes, SHA-256 ${sha256}`);
      if (tables.length) log(`  articles with a table: ${tables.join(", ")}`);
      written.push({ work: extract.work, file, sha256, sections: read.sections.length, articles: read.reached.length, tables, bytes: bytes.length });
    }
  }
  return written;
}

// ── Running this file ────────────────────────────────────────────────────────
//
//   node scripts/works/fr/_legi.mjs [--stock=<file>] [--as-of=YYYY-MM-DD] [--only=<work>,…] [--out=<folder>]
//
// extracts LEGI_EXTRACTS (or the works named) from the stock (by default .cache/dila/<LEGI_STOCK.file>, which must
// be complete) into scripts/sources/, and prints each archive's SHA-256 for its module to pin, and the articles that
// hold a table, for which the module gives legiWork a `table` option (see contentLines).

async function main(args) {
  const option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
  const stock = resolve(option("stock") ?? resolve(ROOT, ".cache/dila", LEGI_STOCK.file));
  const only = option("only")?.split(",");
  const extracts = only ? LEGI_EXTRACTS.filter((e) => only.includes(e.work)) : LEGI_EXTRACTS;
  // A work may have more than one extract (constitution-de-1958 has two), so a name is checked, not a count.
  const missing = only?.filter((w) => !LEGI_EXTRACTS.some((e) => e.work === w)) ?? [];
  if (missing.length) throw new Error(`--only: no extract for ${missing.join(", ")}`);
  await extractLegi(stock, extracts, { asOf: option("as-of") ?? LEGI_AS_OF, outDir: resolve(option("out") ?? resolve(ROOT, "scripts/sources")), stockSha256: LEGI_STOCK.sha256, log: console.log });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

// Court decisions from the DILA's CONSTIT and CASS bases, for the French work modules (a helper, not a work: the
// name starts with "_"): the decisions of the Conseil constitutionnel and the Cour de cassation.
//
// Each base is a stock of XML files, one per decision (CONSTEXT… for CONSTIT, JURITEXT… for CASS), with the
// decision's metadata (META_JURI: title, date, court, number, outcome; then each base's own: the nature DC, QPC …,
// the ECLI and the Conseil's URL for CONSTIT; the chamber, the case numbers and the Bulletin for CASS) and its text
// in BLOC_TEXTUEL/CONTENU. Only that text is the decision. CONSTIT keeps the referrals (SAISINES) and the
// government's observations (OBSERVATIONS) apart, written by members of Parliament and the government; CASS adds
// the Court's headnotes and abstracts (SOMMAIRE: SCT, ANA) and cross-references (CITATION_JP). All are left out: a
// work holds the decisions alone, not what others wrote about them.
//
// CONSTIT holds some decisions twice, under two CONSTEXT ids: the record the base began with (with an ANCIEN_ID,
// "CCO75DC04054") and a newer one made from it (74-54 DC, 99-419 DC and some sixty others; their texts are the
// same), so dedupeDecisions keeps one of each.
//
// As for LEGI (_legi.mjs), the stocks are read once and the decisions a work takes are vendored unchanged under
// scripts/sources/<work id>/ (extractDecisions; run this file, see the end), with a manifest naming the stock and
// its SHA-256, and a module reads its archive with loadDecisions, checked against the SHA-256 it pins.
//
//   parseDecision(xml, { errata, table })         → { id, ancienId, base, nature, title, date, court, number, solution,
//                                                    ecli, … , lines }
//   decisionMeta(xml)                             → the same without the text (for scanning a stock quickly)
//   scanDecisions(stock, { want, partial })       → { decisions, sha256, truncated }: every decision whose metadata
//                                                    `want` accepts, read whole
//   extractDecisions(stock, ids, file, options)   → { sha256, … }: vendors the decisions named, in that order
//   loadDecisions(file, sha256, { errata, table }) → the vendored decisions, parsed, in the manifest's order
//   dedupeDecisions(decisions, { prefer })        → { decisions, dropped }: one of each decision a base holds twice
//   decisionLabel(decision)                       → "Décision n° 74-54 DC du 15 janvier 1975"
//   CONSTIT_STOCK, CASS_STOCK                     → the stocks: name and SHA-256

import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { applyErrata } from "../ko/_ko-text.mjs";
import { cleanText, contentLines, decodeXml, frenchDate, loadVendored, readTarGz, vendorArchive } from "./_dila.mjs";

const ROOT = resolve(fileURLToPath(new URL("../../..", import.meta.url)));

/** The CONSTIT stock (13 MB, complete): 7,423 decisions from 22 November 1958 to 16 October 2026. */
export const CONSTIT_STOCK = { base: "CONSTIT", file: "Freemium_constit_global_20261108-140000.tar.gz", sha256: "5b918b5a6648f8dbd18f00f4ee0b873b955b1fdb56fa240dbb8de3058a4d116f" };
/** The CASS stock (251 MB): its SHA-256 is pinned once it is downloaded whole. */
export const CASS_STOCK = { base: "CASS", file: "Freemium_cass_global_20261108-140000.tar.gz", sha256: null };

const ROOTS = { TEXTE_JURI_CONSTIT: "CONSTIT", TEXTE_JURI_JUDI: "CASS" };
const ID = /^(?:CONSTEXT|JURITEXT)\d{12}$/;

/** The text of the first <TAG> element, decoded and with its blanks collapsed, or "" where it is empty or absent. */
function element(xml, tag) {
  const m = new RegExp(`<${tag}(?:\\s[^>]*)?(?:/>|>([\\s\\S]*?)</${tag}>)`).exec(xml);
  return m ? cleanText(decodeXml(m[1] ?? ""), `DILA <${tag}>`) : "";
}

/**
 * A decision's metadata, without its text: { id, ancienId, base, nature, title, date, court, number, solution,
 * ecli, … }. CONSTIT adds `urlCc` (the decision's page on the Conseil's site) and `journal` (where the Journal
 * officiel printed it); CASS adds `formation` (the chamber: CHAMBRE_CIVILE_1, ASSEMBLEE_PLENIERE …), `cases` (the
 * case numbers, "73-13.556"), `bulletin` (where the Bulletin printed it, "" if it did not) and `appealed` (the
 * decision appealed against). Throws on a file that is neither base's decision.
 */
export function decisionMeta(xml) {
  const root = /^(?:<\?xml[^>]*>\s*)?<([A-Z_]+)>/.exec(xml)?.[1];
  const base = ROOTS[root];
  const id = element(xml, "ID");
  if (!base || !ID.test(id)) throw new Error(`DILA: not a CONSTIT or CASS decision (${root}, ${id})`);
  const meta = {
    id,
    ancienId: element(xml, "ANCIEN_ID"),
    base,
    nature: element(xml, "NATURE"),
    title: element(xml, "TITRE"),
    date: element(xml, "DATE_DEC"),
    court: element(xml, "JURIDICTION"),
    number: element(xml, "NUMERO"),
    solution: element(xml, "SOLUTION"),
    ecli: element(xml, "ECLI"),
  };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date)) throw new Error(`DILA ${id}: a bad DATE_DEC ${JSON.stringify(meta.date)}`);
  if (base === "CONSTIT") return { ...meta, urlCc: element(xml, "URL_CC"), journal: element(xml, "TITRE_JO") };
  const bulletin = /<PUBLI_BULL\b([^>]*)>([\s\S]*?)<\/PUBLI_BULL>|<PUBLI_BULL\b([^>]*)\/>/.exec(xml);
  return {
    ...meta,
    formation: element(xml, "FORMATION"),
    cases: [...xml.matchAll(/<NUMERO_AFFAIRE>([^<]*)<\/NUMERO_AFFAIRE>/g)].map((m) => cleanText(decodeXml(m[1]), id)).filter(Boolean),
    bulletin: bulletin && /publie="oui"/.test(bulletin[1] ?? bulletin[3] ?? "") ? cleanText(decodeXml(bulletin[2] ?? ""), id) : "",
    appealed: element(xml, "FORM_DEC_ATT"),
  };
}

/**
 * A decision, metadata and text: decisionMeta's fields and `lines`, the lines of its BLOC_TEXTUEL/CONTENU and of
 * nothing else (contentLines: each line a <br/> or a paragraph ends, empty ones left out). `errata` ({ id: entries
 * for applyErrata }) are applied to the CONTENU's raw HTML first, each entry matching or throwing; `table` passes
 * to contentLines.
 */
export function parseDecision(xml, { errata = {}, table } = {}) {
  const meta = decisionMeta(xml);
  const block = /<BLOC_TEXTUEL>\s*(?:<CONTENU\/>|<CONTENU>([\s\S]*?)<\/CONTENU>)\s*<\/BLOC_TEXTUEL>/.exec(xml);
  if (!block) throw new Error(`DILA ${meta.id}: no BLOC_TEXTUEL`);
  const content = errata[meta.id] ? applyErrata(block[1] ?? "", errata[meta.id], `DILA ${meta.id} errata`) : block[1] ?? "";
  return { ...meta, lines: contentLines(content, { where: `DILA ${meta.id}`, table }) };
}

/** A decision's id from a stock path or a vendored name ("…/CONSTEXT000017665674.xml"), or null. */
const idOf = (name) => /((?:CONSTEXT|JURITEXT)\d{12})\.xml$/.exec(name)?.[1] ?? null;

/**
 * Every decision of a stock whose metadata `want(meta)` accepts, read whole (parseDecision), in the stock's order,
 * with the stock's SHA-256: { decisions, sha256, truncated, files }. For finding the decisions a work takes (by
 * date, chamber, number); `partial` reads a stock still downloading, as far as it goes (readTarGz). `errata` and
 * `table` pass to parseDecision.
 */
export async function scanDecisions(stock, { want = () => true, partial = false, errata, table } = {}) {
  const decisions = [];
  const result = await readTarGz(stock, {
    partial,
    want: (name) => idOf(name) !== null,
    onEntry: (name, data) => {
      const xml = data.toString("utf8");
      if (want(decisionMeta(xml))) decisions.push(parseDecision(xml, { errata, table }));
    },
  });
  return { decisions, ...result };
}

/**
 * Vendors the decisions `ids` names, in that order, from a complete stock: `file` (a .tar.gz) holds manifest.json
 * ({ base, stock, stockSha256, ids }) and each decision's file unchanged, as <id>.xml. Throws on an id the stock
 * lacks, and when `stockSha256` is given and is not the stock's. Each decision is parsed on the way (parseDecision,
 * with `errata` and `table`), so that one that does not read throws here. Returns { file, sha256, bytes }.
 */
export async function extractDecisions(stock, ids, file, { stockSha256 = null, errata, table, log = () => {} } = {}) {
  const bad = ids.filter((id) => !ID.test(id));
  if (bad.length || new Set(ids).size !== ids.length) throw new Error(`extractDecisions: bad or repeated ids: ${bad.join(", ") || "repeated"}`);
  const wanted = new Set(ids);
  const found = new Map();
  let base = null;
  const result = await readTarGz(stock, {
    want: (name) => wanted.has(idOf(name)),
    onEntry: (name, data) => {
      const decision = parseDecision(data.toString("utf8"), { errata, table });
      if (decision.id !== idOf(name)) throw new Error(`${name}: holds ${decision.id}`);
      if (found.has(decision.id) && !found.get(decision.id).equals(data)) throw new Error(`${stock}: two different files for ${decision.id}`);
      if (base && base !== decision.base) throw new Error(`${stock}: decisions of two bases`);
      base = decision.base;
      found.set(decision.id, data);
    },
  });
  if (stockSha256 && result.sha256 !== stockSha256) throw new Error(`${stock}: SHA-256 ${result.sha256}, expected ${stockSha256}`);
  const missing = ids.filter((id) => !found.has(id));
  if (missing.length) throw new Error(`${stock}: no ${missing.join(", ")}`);
  const manifest = { base, stock: stock.split(/[\\/]/).at(-1), stockSha256: result.sha256, ids };
  const written = vendorArchive(file, manifest, ids.map((id) => [`${id}.xml`, found.get(id)]));
  log(`${file}: ${ids.length} decisions, ${written.bytes.length} bytes, SHA-256 ${written.sha256}`);
  return { file, sha256: written.sha256, bytes: written.bytes.length };
}

/**
 * The decisions of a vendored archive (extractDecisions), parsed, in the order its manifest lists them, after
 * checking its SHA-256 (loadVendored) and that it holds those decisions and nothing else.
 */
export function loadDecisions(file, sha256, { errata, table } = {}) {
  const { manifest, files } = loadVendored(file, sha256);
  const names = manifest.ids.map((id) => `${id}.xml`);
  if (names.length !== files.size || names.some((name) => !files.has(name))) throw new Error(`${file}: its files are not the decisions its manifest lists`);
  return manifest.ids.map((id) => parseDecision(files.get(`${id}.xml`).toString("utf8"), { errata, table }));
}

/**
 * The key two records of one decision share: the base, the nature, the number and the date (CONSTIT), or the
 * base, the chamber, the case numbers and the date (CASS). A decision with no number has no key, since two
 * different decisions of one day may both lack one.
 */
function decisionKey(decision) {
  if (decision.base === "CONSTIT") return decision.number ? `CONSTIT ${decision.nature} ${decision.number} ${decision.date}` : null;
  return decision.cases.length ? `CASS ${decision.formation} ${decision.cases.join(",")} ${decision.date}` : null;
}

/**
 * One record of each decision a base holds twice (decisionKey). Where the records' texts are the same, the one the
 * base began with is kept (the one with an ANCIEN_ID, else the lower id); where they differ, `prefer` ({ key: id })
 * must name the one to keep, or this throws, naming both. Returns { decisions, dropped: [{ key, kept, dropped }] },
 * the decisions in their order.
 */
export function dedupeDecisions(decisions, { prefer = {} } = {}) {
  const groups = new Map();
  for (const decision of decisions) {
    const key = decisionKey(decision) ?? decision.id;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(decision);
  }
  const keep = new Set();
  const dropped = [];
  for (const [key, group] of groups) {
    if (group.length === 1) {
      keep.add(group[0].id);
      continue;
    }
    let kept;
    if (Object.hasOwn(prefer, key)) {
      kept = group.find((d) => d.id === prefer[key]);
      if (!kept) throw new Error(`dedupeDecisions: ${prefer[key]} is not one of ${key}'s records (${group.map((d) => d.id).join(", ")})`);
    } else {
      const text = JSON.stringify(group[0].lines);
      if (group.some((d) => JSON.stringify(d.lines) !== text)) throw new Error(`dedupeDecisions: ${key} has records with different texts (${group.map((d) => d.id).join(", ")}): name the one to keep in prefer`);
      kept = [...group].sort((a, b) => Number(!a.ancienId) - Number(!b.ancienId) || a.id.localeCompare(b.id))[0];
    }
    keep.add(kept.id);
    for (const d of group) if (d !== kept) dropped.push({ key, kept: kept.id, dropped: d.id });
  }
  return { decisions: decisions.filter((d) => keep.has(d.id)), dropped };
}

/**
 * A Conseil constitutionnel decision as the Conseil cites it: "Décision n° 74-54 DC du 15 janvier 1975". The space
 * after "n°" is a no-break space, as French typography sets it.
 */
export function decisionLabel(decision) {
  if (decision.base !== "CONSTIT" || !decision.number) throw new Error(`decisionLabel: ${decision.id} is not a numbered CONSTIT decision`);
  return `Décision n°\u00A0${decision.number} ${decision.nature} du ${frenchDate(decision.date)}`;
}

// ── Running this file ────────────────────────────────────────────────────────
//
//   node scripts/works/fr/_dila-juri.mjs scan --stock=<file> [--date=YYYY-MM-DD,…] [--number=74-54,…] [--partial]
//   node scripts/works/fr/_dila-juri.mjs extract --stock=<file> --ids=<id>,… --out=<file>
//
// `scan` lists the decisions of the dates or numbers given (id, date, nature, number, title, words), to find a
// work's decisions; `extract` vendors them (extractDecisions) and prints the archive's SHA-256 for the module to pin.
// The stock's SHA-256 is checked against CONSTIT_STOCK's or CASS_STOCK's when its name is theirs and they pin one.

async function main([command, ...args]) {
  const option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
  const stock = option("stock");
  if (!stock) throw new Error("--stock=<file> is required");
  const pinned = [CONSTIT_STOCK, CASS_STOCK].find((s) => stock.endsWith(s.file))?.sha256 ?? null;
  if (command === "scan") {
    const dates = option("date")?.split(",");
    const numbers = option("number")?.split(",");
    const { decisions, sha256, truncated } = await scanDecisions(stock, {
      partial: args.includes("--partial"),
      want: (meta) => (!dates || dates.includes(meta.date)) && (!numbers || numbers.includes(meta.number) || meta.cases?.some((c) => numbers.includes(c))),
      table: (rows) => rows.map((row) => row.join(" ")),
    });
    for (const d of decisions) console.log([d.id, d.date, d.nature, d.number || d.cases?.join(","), d.formation ?? "", d.title, `${d.lines.join(" ").split(/\s+/).length} words`].join("\t"));
    console.log(truncated ? "(the stock is truncated)" : `stock SHA-256 ${sha256}${pinned && pinned !== sha256 ? ` (pinned ${pinned})` : ""}`);
  } else if (command === "extract") {
    const ids = option("ids")?.split(",");
    const out = option("out");
    if (!ids || !out) throw new Error("--ids=<id>,… and --out=<file> are required");
    await extractDecisions(stock, ids, resolve(ROOT, out), { stockSha256: pinned, log: console.log });
  } else throw new Error(`unknown command ${command} (scan or extract)`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

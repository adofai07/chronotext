// The TextGrid Repository's Digitale Bibliothek for the German work modules (a helper, not a work: the name starts with
// "_").
//
// The Digitale Bibliothek is Directmedia's (Zeno.org's) keyed collection of German literature, given to TextGrid and
// published as TEI. Each text is keyed from a modern printing, which its header names (sourceDesc: "E.T.A. Hoffmann:
// Poetische Werke in sechs Bänden, Band 3, Berlin: Aufbau, 1963."), so a module may use it only when that printing
// qualifies (see "Editions" in the German conventions of scripts/works/README.md): an edition that prints the author's
// text may be the source if it was published in 2001 or earlier (its § 70 right has run out at home, and the US does
// not protect editing that is not original); an edition whose text is an editor's reconstruction (fragments, critical
// texts) only if published in 1970 or earlier.
// editionCheck reads the year from the header and says which; the module records the edition and year in its header.
//
// Objects come from the public tgcrud REST endpoint, one request per object, downloaded once to .cache/textgrid/ and
// pinned by the SHA-256 of their data: tgcrud serves a fixed revision of each URI ("textgrid:q5rm.0"), but a module
// still checks that what it reads is what it was written against. Directmedia's own additions are stripped: the
// "Erstdruck …", "Entstanden …" lines (the header's notesStmt, and the <desc> blocks before each part of a collected
// work), its milestones, anchors and page numbers, and the notes (footnotes are left out, as everywhere in the corpus).
//
//   textgridData(uri, { sha256 }, options)   → the object's data (TEI, or an aggregation's RDF), checked
//   textgridMetadata(uri, options)           → its metadata XML (title, format, MD5 fixity), unpinned, for finding objects
//   aggregates(rdf)                          → the URIs an aggregation (an edition, a collection) holds, in order
//   textgridEdition(tei)                     → { title, year, years, place, notes, uri }: the printing it was keyed from
//   editionCheck(edition, { reconstruction }) → { year, limit, passes }: whether the printing may be the source
//   textgridDocument(tei, options)           → teiDocument (see _dta.mjs) of the text with Directmedia's additions gone
//
// Licence: TextGrid's markup is CC BY 3.0 DE ("by-Nennung TextGrid"), the public-domain texts themselves are excluded
// from it; the modules credit "TextGrid Repository" (`credit`).

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { downloadToFile, find, findAll, parseXml, plain, teiDocument } from "./_dta.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
export const TEXTGRID_CACHE_DIR = resolve(ROOT, ".cache/textgrid");
export const TGCRUD = "https://textgridlab.org/1.0/tgcrud-public/rest";

/** "textgrid:q5rm.0" → "q5rm.0"; throws on anything else, so that a URI never reaches a file name unchecked. */
function objectId(uri) {
  const m = /^textgrid:([a-z0-9]+(?:\.\d+)?)$/.exec(String(uri));
  if (!m) throw new Error(`TextGrid: bad URI ${uri}`);
  return m[1];
}

/**
 * The data of one object: TEI for a text, RDF for an aggregation. Downloaded once to .cache/textgrid/<id>.xml and
 * checked against the pinned SHA-256 (of the bytes as served). Options: `cacheDir`, `fetchImpl` (tests).
 */
export async function textgridData(uri, { sha256 } = {}, { cacheDir = TEXTGRID_CACHE_DIR, fetchImpl } = {}) {
  const id = objectId(uri);
  if (!/^[0-9a-f]{64}$/.test(sha256 ?? "")) throw new Error(`TextGrid ${uri}: pin a SHA-256`);
  const file = resolve(cacheDir, `${id}.xml`);
  if (!existsSync(file)) await downloadToFile(`${TGCRUD}/textgrid:${id}/data`, file, { fetchImpl });
  const bytes = readFileSync(file);
  const actual = createHash("sha256").update(bytes).digest("hex");
  if (actual !== sha256) throw new Error(`TextGrid ${uri}: SHA-256 ${actual}, expected ${sha256}`);
  return bytes.toString("utf8");
}

/** The metadata of one object (cached as .cache/textgrid/<id>.meta.xml), for finding objects, never pinned. */
export async function textgridMetadata(uri, { cacheDir = TEXTGRID_CACHE_DIR, fetchImpl } = {}) {
  const id = objectId(uri);
  const file = resolve(cacheDir, `${id}.meta.xml`);
  if (!existsSync(file)) await downloadToFile(`${TGCRUD}/textgrid:${id}/metadata`, file, { fetchImpl });
  return readFileSync(file, "utf8");
}

/** The URIs an aggregation's RDF lists (<ore:aggregates rdf:resource="textgrid:…"/>), in order. */
export function aggregates(rdf) {
  const uris = [...String(rdf).matchAll(/<ore:aggregates\s+rdf:resource="(textgrid:[^"]+)"\s*\/>/g)].map(([, uri]) => uri);
  if (!uris.length) throw new Error("TextGrid: not an aggregation, or an empty one");
  return uris;
}

/**
 * The printing a text was keyed from, as its header names it: { title (sourceDesc's citation), year (the latest year
 * it names, the conservative one for a multi-year edition), years, place, notes (Directmedia's notesStmt lines),
 * uri }. Throws when the header names no printing, which editionCheck could not judge.
 */
export function textgridEdition(tei) {
  const tree = typeof tei === "string" ? parseXml(tei) : tei;
  const header = find(tree, "teiHeader");
  const bibl = header && find(find(header, "sourceDesc") ?? header, "biblFull");
  if (!bibl) throw new Error("TextGrid: the header names no printing (no sourceDesc/biblFull)");
  const title = plain(find(bibl, "title") ?? { children: [] });
  const date = find(bibl, "date");
  const years = new Set([...title.matchAll(/(?<!\d)(1[5-9]\d\d|20\d\d)(?!\d)/g)].map(([, y]) => Number(y)));
  for (const key of ["when", "notAfter", "notBefore"]) if (/^\d{4}/.test(date?.attrs[key] ?? "")) years.add(Number(date.attrs[key].slice(0, 4)));
  const idno = findAll(header, "idno").find((i) => i.attrs.type === "TextGridUri");
  return {
    title,
    year: years.size ? Math.max(...years) : null,
    years: [...years].sort((a, b) => a - b),
    place: find(bibl, "pubPlace") ? plain(find(bibl, "pubPlace")) : null,
    notes: findAll(find(header, "notesStmt") ?? { children: [] }, "note").map(plain),
    uri: idno ? plain(idno) : null,
  };
}

/**
 * The rule for a modern printing as a source: an edition of the author's text passes when published in 2001 or
 * earlier, an editor's reconstruction (`reconstruction: true`) when published in 1970 or earlier. Throws when the
 * edition's year is unknown.
 */
export function editionCheck(edition, { reconstruction = false } = {}) {
  if (!Number.isInteger(edition?.year)) throw new Error(`TextGrid: no year for the edition "${edition?.title ?? ""}"`);
  const limit = reconstruction ? 1970 : 2001;
  return { year: edition.year, limit, passes: edition.year <= limit };
}

/** Directmedia's additions and the furniture, removed from the tree in place: see the header. */
const DIRECTMEDIA = new Set(["desc", "milestone", "anchor", "ptr", "note", "pb", "index"]);

function strip(node) {
  node.children = node.children.filter((c) => {
    if (typeof c === "string") return true;
    if (DIRECTMEDIA.has(c.name)) return false;
    if (c.name === "ref" && c.attrs.type === "noteAnchor") return false;
    strip(c);
    return true;
  });
  return node;
}

/**
 * A TextGrid text as teiDocument reads a DTA one (see _dta.mjs for the blocks and the options), after removing
 * Directmedia's additions, with its printing as `edition`. Its spelling is the modern printing's, so ſ and the
 * DTA's combining e do not arise; normalisation is harmless and stays on.
 */
export function textgridDocument(tei, options = {}) {
  const tree = typeof tei === "string" ? parseXml(tei) : tei;
  const edition = textgridEdition(tree);
  const doc = teiDocument(strip(tree), options);
  return { ...doc, edition };
}

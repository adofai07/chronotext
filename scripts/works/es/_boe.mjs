// The Boletín Oficial del Estado's consolidated legislation (www.boe.es, datos abiertos) for the
// Spanish work modules (a helper, not a work: the name starts with "_").
//
// The open-data API gives a law as blocks (its preamble, each heading, each article, the signature),
// and each block as every version it has had: the first consolidated text, then the wording after each
// amendment, each dated by its publication and by the day it came into force. For most laws the first
// consolidated text is the text as first published; BOE consolidated some older laws from a later
// state of their text instead (the Ley de Enjuiciamiento Criminal of 1882 from its wording on 1 June
// 1997, its own versions dated that day), and the API then does not hold the first text at all. A block
// that is no longer part of the law carries the day from which it is not (fecha_caducidad): a heading of
// a chapter a later act restructured away, an article a later act replaced with blocks of its own. Its
// last version still reads as when it was in force, so the block keeps that day (`expires`), from
// which versionAt gives it no version.
//   boeText(helpers, id)                → the /texto XML: every block with every version
//   boeMetadata(helpers, id)            → the /metadatos fields: { titulo, fecha_publicacion, diario_numero … }
//   boeIndex(helpers, id)               → the /texto/indice blocks: [{ id, titulo, updated }]
//   parseBoeText(xml)                   → [{ id, tipo, titulo, expires, versions: [{ norma, published, inForce, paragraphs, notes }] }]
//   versionAt(block, date)              → the version in force on a day (YYYYMMDD), or null if none was
//   latestVersion(block)                → the version in force last, or null for a block that expires
//   consolidationBaseline(blocks, meta) → the later day BOE's text starts from, or null
//   firstPublished(blocks, meta)        → [{ id, tipo, titulo, version }]: the text as first published
//
// Requests ask for XML (the API answers HTTP 400 to a request without an Accept it serves), go one at
// a time a second apart across build processes, and are cached under .cache/web/es/boe/. The API serves
// the law as it stands today, so a later amendment adds versions to the same file: the cache holds a
// build's text fixed, and a module pins the digest of the text it takes (_pin.mjs).
//
// Reuse: the BOE's terms (www.boe.es/informacion/aviso_legal) allow reuse with the source cited, and ask
// that a consolidated text say it is informative only, which a module's credit line can carry.

import { resolve } from "node:path";
import { decodeEntities } from "../../lib/html.mjs";
import { createPacedFetcher, WEB_CACHE_DIR } from "../ko/_http.mjs";

export const BOE_API = "https://www.boe.es/datosabiertos/api/legislacion-consolidada/id";

const boeFetch = createPacedFetcher({ interval: 1000, stampFile: resolve(WEB_CACHE_DIR, "es/.boe-last-request") });
/** The fetcher to use: helpers.boeFetch when given (tests inject one), else the shared paced one. */
const fetcher = (helpers) => helpers?.boeFetch ?? boeFetch;

/** Rejects (and so never caches) an answer whose <status> is not 200. */
function validateXml(text) {
  const code = /<status>\s*<code>(\d+)<\/code>(?:\s*<text>([^<]*)<\/text>)?/.exec(text);
  if (!code) throw new Error(`BOE API: not an API answer: ${text.slice(0, 120)}`);
  if (code[1] !== "200") throw new Error(`BOE API error ${code[1]}: ${code[2] ?? ""}`);
}

const checkId = (id) => {
  if (!/^BOE-[A-Z]-\d{4}-\d+$/.test(id)) throw new Error(`BOE: bad id ${id}`);
};

async function apiXml(helpers, id, path, suffix) {
  checkId(id);
  return fetcher(helpers)(helpers, `${BOE_API}/${id}${path}`, `es/boe/${id}-${suffix}.xml`, { headers: { Accept: "application/xml" }, validate: validateXml });
}

/** The full text of a law, every block with every version, as the API's XML. */
export const boeText = (helpers, id) => apiXml(helpers, id, "/texto", "texto");

/** The fields of a law's /metadatos record, by element name, as text: { titulo, fecha_publicacion, … }. */
export async function boeMetadata(helpers, id) {
  const xml = await apiXml(helpers, id, "/metadatos", "metadatos");
  const record = /<metadatos>([\s\S]*?)<\/metadatos>/.exec(xml)?.[1];
  if (!record) throw new Error(`BOE ${id}: no metadata`);
  return Object.fromEntries([...record.matchAll(/<([a-z_]+)(?:\s[^>]*)?>([^<]*)<\/\1>/g)].map(([, key, value]) => [key, decodeXml(value).trim()]));
}

/** The blocks of a law's latest version, in order: [{ id, titulo, updated }]. */
export async function boeIndex(helpers, id) {
  const xml = await apiXml(helpers, id, "/texto/indice", "indice");
  return [...xml.matchAll(/<bloque>([\s\S]*?)<\/bloque>/g)].map(([, inner]) => ({
    id: decodeXml(/<id>([^<]*)<\/id>/.exec(inner)?.[1] ?? ""),
    titulo: decodeXml(/<titulo>([^<]*)<\/titulo>/.exec(inner)?.[1] ?? ""),
    updated: /<fecha_actualizacion>(\d+)<\/fecha_actualizacion>/.exec(inner)?.[1] ?? null,
  }));
}

// ── Parsing ──────────────────────────────────────────────────────────────────

/** XML text → characters: the five XML entities, numeric references and the HTML ones BOE uses. */
const decodeXml = (text) => decodeEntities(text.replace(/&apos;/g, "'"));

const attributes = (raw) => Object.fromEntries([...raw.matchAll(/([a-z_:-]+)="([^"]*)"/gi)].map(([, k, v]) => [k, decodeXml(v)]));

/** The words of an element's inner XML: tags gone (a <br/> a space), entities decoded, blanks collapsed. */
const words = (inner) =>
  decodeXml(inner.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, ""))
    .replace(/[\s\u00A0]+/g, " ")
    .trim();

/**
 * The paragraphs of one version: its <p> elements in order as { class, text }, and in `notes` those
 * of its <blockquote>s, which are BOE's own: what amended the block and when ("Se modifica por…"), and
 * the wording it replaced ("Redacción anterior:"), as { class, text, block } (`block` the blockquote's
 * class, e.g. "soloTexto"). A paragraph's inline markup (<span>, <strong>, <sup>, <a>) keeps its words.
 * Empty paragraphs are left out. Anything else at the top of a version throws.
 */
function versionBody(inner, where) {
  const paragraphs = [];
  const notes = [];
  const top = /\s+|<p\b[^>]*\/>|<p\b([^>]*)>([\s\S]*?)<\/p>|<blockquote\b([^>]*)>([\s\S]*?)<\/blockquote>|<[^>]*>|[^<]+/gi;
  for (let m; (m = top.exec(inner)); ) {
    const [whole, pAttrs, pBody, quoteAttrs, quoteBody] = m;
    if (!whole.trim() || /^<p\b[^>]*\/>$/i.test(whole)) continue;
    if (pBody !== undefined) {
      const text = words(pBody);
      if (text) paragraphs.push({ class: attributes(pAttrs).class ?? "", text });
    } else if (quoteBody !== undefined) {
      const block = attributes(quoteAttrs).class ?? "";
      for (const p of quoteBody.matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/gi)) {
        const text = words(p[2]);
        if (text) notes.push({ class: attributes(p[1]).class ?? "", text, block });
      }
    } else throw new Error(`BOE ${where}: unexpected ${whole.trim().slice(0, 60)}`);
  }
  return { paragraphs, notes };
}

/**
 * The API's /texto XML → its blocks in order: [{ id, tipo, titulo, expires, versions }], `expires` the
 * day (YYYYMMDD) from which BOE marks the block as no longer part of the law (its fecha_caducidad), or
 * null, and each version { norma (the act that gave it this wording), published, inForce (YYYYMMDD),
 * paragraphs, notes } (see versionBody), sorted by the day it came into force and then by publication.
 * Throws on a block with no versions, a version with no dates or a malformed fecha_caducidad.
 */
export function parseBoeText(xml) {
  validateXml(xml);
  const blocks = [];
  for (const [, rawBlock, innerBlock] of String(xml).matchAll(/<bloque\b([^>]*)>([\s\S]*?)<\/bloque>/g)) {
    const { id, tipo, titulo = "", fecha_caducidad: expires = null } = attributes(rawBlock);
    if (expires !== null && !/^\d{8}$/.test(expires)) throw new Error(`BOE block ${id}: a malformed fecha_caducidad "${expires}"`);
    const versions = [];
    for (const [, rawVersion, innerVersion] of innerBlock.matchAll(/<version\b([^>]*)>([\s\S]*?)<\/version>/g)) {
      const a = attributes(rawVersion);
      if (!/^\d{8}$/.test(a.fecha_publicacion ?? "") || !/^\d{8}$/.test(a.fecha_vigencia ?? "")) throw new Error(`BOE block ${id}: a version without dates`);
      versions.push({ norma: a.id_norma, published: a.fecha_publicacion, inForce: a.fecha_vigencia, ...versionBody(innerVersion, `block ${id}`) });
    }
    if (!versions.length) throw new Error(`BOE block ${id}: no versions`);
    versions.sort((x, y) => x.inForce.localeCompare(y.inForce) || x.published.localeCompare(y.published));
    blocks.push({ id, tipo, titulo, expires, versions });
  }
  if (!blocks.length) throw new Error("BOE: no blocks in the text");
  return blocks;
}

/**
 * The version of a block in force on `date` (YYYYMMDD): the last to come into force on or before it,
 * or null when the API has no version for that day. On or after the day the consolidated text starts
 * from, null means the block did not exist yet (an article an amendment added later) or was no longer
 * part of the law (from the day it `expires`, if it does); before a consolidation baseline (see
 * consolidationBaseline) every block is null, whether the law had it then or not. For the text as first
 * published use firstPublished, which checks for a baseline.
 */
export function versionAt(block, date) {
  if (!/^\d{8}$/.test(date)) throw new Error(`versionAt: bad date ${date}`);
  if (block.expires && block.expires <= date) return null;
  return block.versions.filter((v) => v.inForce <= date).at(-1) ?? null;
}

/** The law's own versions (those whose norma is the law's identificador), checked against `metadata`. */
function ownVersions(blocks, { identificador, fecha_publicacion } = {}) {
  if (!identificador || !/^\d{8}$/.test(fecha_publicacion ?? "")) throw new Error("BOE: give the law's metadata (identificador, fecha_publicacion)");
  const own = blocks.flatMap((block) => block.versions.filter((v) => v.norma === identificador));
  if (!own.length) throw new Error(`BOE ${identificador}: no block has a version of the law's own: is this its text?`);
  return own;
}

/**
 * The day BOE's consolidated text of a law starts from when that is later than the law's publication,
 * else null. `metadata` is the law's boeMetadata (identificador, fecha_publicacion). The test is the
 * earliest publication date among the law's own versions: the text as first published carries the
 * law's own fecha_publicacion, and a consolidation baseline carries its own later day (19970601 for
 * BOE-A-1882-6036, published 18820917; BOE's opening note says so too: "La primera versión
 * consolidada, que se ofrece como texto original, se corresponde con la de fecha 1 de junio de 1997").
 */
export function consolidationBaseline(blocks, metadata) {
  const first = ownVersions(blocks, metadata).reduce((min, v) => (v.published < min ? v.published : min), "99999999");
  if (first < metadata.fecha_publicacion) throw new Error(`BOE ${metadata.identificador}: a version of the law's own published ${first}, before the law (${metadata.fecha_publicacion})`);
  return first > metadata.fecha_publicacion ? first : null;
}

/**
 * The text of a law as first published: [{ id, tipo, titulo, version }] for each block it had then, in
 * order, `version` the one in force on the law's fecha_vigencia (metadata as for consolidationBaseline,
 * with fecha_vigencia). Throws when BOE's text starts from a consolidation baseline, which is not the
 * text as first published and would otherwise read as a law with no blocks at all; when a block is in
 * force that day in another act's wording, an amendment made before the law came into force; and when
 * a block of the law's own comes into force only later, which would otherwise drop it unseen.
 */
export function firstPublished(blocks, metadata) {
  const baseline = consolidationBaseline(blocks, metadata);
  const { identificador, fecha_publicacion, fecha_vigencia } = metadata;
  if (baseline) throw new Error(`BOE ${identificador}: the consolidated text starts from ${baseline}, not from the law's publication on ${fecha_publicacion}, so the API does not hold the text as first published`);
  if (!/^\d{8}$/.test(fecha_vigencia ?? "")) throw new Error(`BOE ${identificador}: no fecha_vigencia in the metadata`);
  return blocks.flatMap((block) => {
    const { id, tipo, titulo, expires, versions } = block;
    const version = versionAt(block, fecha_vigencia);
    if (!version) {
      // Nothing of the text as first published was gone the day it came into force.
      if (expires && expires <= fecha_vigencia) throw new Error(`BOE ${identificador} block ${id}: no longer part of the law from ${expires}, before it came into force on ${fecha_vigencia}`);
      // A block with no version that day was added by a later act, so none of its versions is the law's own.
      if (versions.some((v) => v.norma === identificador)) throw new Error(`BOE ${identificador} block ${id}: the law's own wording comes into force after ${fecha_vigencia}`);
      return [];
    }
    if (version.norma !== identificador) throw new Error(`BOE ${identificador} block ${id}: in force on ${fecha_vigencia} in the wording of ${version.norma}, not the law's own`);
    return [{ id, tipo, titulo, version }];
  });
}

/**
 * The last version of a block to come into force: the consolidated text as the API serves it, or null for a block
 * BOE marks as no longer part of the law (`expires`), which that text no longer holds.
 */
export const latestVersion = (block) => (block.expires ? null : block.versions.at(-1));

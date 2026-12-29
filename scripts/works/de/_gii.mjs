// Federal statutes from gesetze-im-internet.de (GII) for the German work modules (a helper, not a work: the name starts
// with "_").
//
// GII, run by the Federal Office of Justice with juris, publishes each law's consolidated text as one XML file in a
// ZIP (https://www.gesetze-im-internet.de/<abbreviation>/xml.zip, DTD gii-norm 1.01). It is the only consolidation
// there is, and GII calls it "nicht amtlich"; statutes are free of copyright (§ 5 UrhG; government edicts in the US).
// GII rebuilds a file whenever the law changes (the `builddate` on its root), and serves only its latest build, so a
// module pins the build it was written against by its builddate and the SHA-256 of the XML: the ZIP is kept as
// .cache/gii/<abbreviation>-<builddate>.zip, and a download that brings another build fails loudly instead of changing
// the book quietly.
//
// The XML is a run of <norm>s: the law's own header, the headings of its structure (<gliederungseinheit>: "Buch 1",
// "Allgemeiner Teil", nested by the length of their key), and its units (<enbez> "§ 1", "Art 1", "Präambel",
// "Eingangsformel", with a <titel>), each unit's text as Absätze (<P>) holding lists (<DL>: 1., a), aa) …) and tables.
// Left out, as juris's furniture rather than the law: the Inhaltsübersicht, the "Anhang EV" notes on the Unification
// Treaty, footnotes (<Footnote>, the calls <FnR>, the <fussnoten> of each unit), text marked <noindex> (the directives
// a law transposes) and the header's Stand lines (kept apart, as `stand`). Units that read only "(weggefallen)" or
// "-" (and the ranges juris lists as "(XXXX) §§ 3 bis 6") are repealed and left out; so are Absätze and list items
// that read only "(weggefallen)" inside a unit still in force.
//
//   GII_BUILDS                                     → the researched builds' pins, by abbreviation
//   giiZip(abbrev, { builddate, sha256 }, options) → the pinned build's XML as text (downloaded once, then cached)
//   parseGii(xml)                                  → { jurabk, title, builddate, stand, units }, every <norm> read
//   lawUnits(parsed, options)                      → the headings and units that are the law in force, in order
//   giiBlocks(units, { depth })                    → [{ section, headings, lines, enbez, doknr }]: blocks for groupStatute
//   unitLabel(enbez)                               → a unit as German law cites it: "§ 823", "Art. 1", "Präambel"
//   ITEM, FIRST_ITEM                               → what opens an item of a list, and the first one, for groupStatute
//
// A unit is { kind: "norm", enbez, titel, lines: [{ text, depth }], repealed, doknr }: each Absatz, list item or table
// row a line, `depth` 0 for an Absatz and 1, 2 … for the items of a list and of a list inside one, an item's text
// opening with its label ("1. Verträge …", "a) die …"). A heading is { kind: "heading", level, bez, titel, doknr }.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, renameSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readZip } from "../../lib/zip.mjs";
import { downloadToFile, parseXml } from "./_dta.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
/** The SHA-256 of a text as UTF-8, as the pins are written. */
const textSha256 = (text) => createHash("sha256").update(text).digest("hex");
export const GII_CACHE_DIR = resolve(ROOT, ".cache/gii");
export const GII_HOST = "https://www.gesetze-im-internet.de";

/**
 * The builds the German statutes were researched on (downloaded 29 December 2026; the Grundgesetz's and the WRV's are
 * older, as GII rebuilds a law only when it changes), for the modules to pin: { builddate, sha256 } by abbreviation.
 * The WRV's file holds the articles Art. 140 GG makes part of the Grundgesetz.
 */
export const GII_BUILDS = {
  gg: { builddate: "20260506174650", sha256: "68b3a55f7d63d0315d5f6e41a6236088c1129c356b32235ba63baeb3b10ad42c" },
  wrv: { builddate: "20120625152447", sha256: "6f8b832a021a8f92cd6e0c12561ae60529a6ab1e047644d9f1d8ed0206150acd" },
  bgb: { builddate: "20261222215511", sha256: "3ad14cc923e726f594dec554a0429c3226ec3c8bd6e21111626f72559be6ad20" },
  stgb: { builddate: "20261221215502", sha256: "64a3b3c8bd03938fa6f077b3fd028e77040a4a15b7baf20239db6fca74cb1277" },
  stpo: { builddate: "20261228215510", sha256: "23d35deac896865b928cf39c25d9aae50565b584dc3099fc9d026148636ad03b" },
  zpo: { builddate: "20261223215504", sha256: "23583088cd31018d116c6f8c9fd4b0766f08675e4d211568def4fe4eba6d65e1" },
  hgb: { builddate: "20261222215517", sha256: "a4952ef1bced8bf633982a8da3c531c0353a3ac4648cbd4aa00e26e293f536c8" },
  vwvfg: { builddate: "20261216215504", sha256: "d42c34325683effa34759906002d0c7d10af7a55780be5b8b4e79b4a55b4e9c8" },
};

/** The XML file a law's ZIP holds (one per ZIP; its name is the law's document number, BJNR…). */
function zipXml(bytes, what) {
  const xml = [...readZip(bytes)].filter(([name]) => name.endsWith(".xml"));
  if (xml.length !== 1) throw new Error(`GII ${what}: the ZIP holds ${xml.length} XML files`);
  return xml[0][1].toString("utf8");
}

/** The builddate on a GII document's root element. */
export const builddateOf = (xml) => {
  const m = /<dokumente\b[^>]*\bbuilddate="(\d{14})"/.exec(xml);
  if (!m) throw new Error("GII: no builddate on <dokumente>");
  return m[1];
};

/**
 * The XML of a law at its pinned build: `abbrev` as GII's URLs write it ("bgb", "stpo", "gg"), `builddate`
 * (YYYYMMDDhhmmss) and `sha256` (of the XML as text). Reads .cache/gii/<abbrev>-<builddate>.zip, downloading the ZIP
 * when it is not there; a download of another build is kept under its own builddate and throws, naming it, since
 * GII does not serve older builds. Options: `cacheDir`, `fetchImpl` (tests).
 */
export async function giiZip(abbrev, { builddate, sha256 } = {}, { cacheDir = GII_CACHE_DIR, fetchImpl } = {}) {
  if (!/^[\w.-]+$/.test(abbrev)) throw new Error(`GII: bad abbreviation ${abbrev}`);
  if (!/^\d{14}$/.test(builddate ?? "") || !/^[0-9a-f]{64}$/.test(sha256 ?? "")) throw new Error(`GII ${abbrev}: pin a builddate and a SHA-256`);
  const file = resolve(cacheDir, `${abbrev}-${builddate}.zip`);
  if (!existsSync(file)) {
    const fresh = resolve(cacheDir, `${abbrev}-download.zip`);
    await downloadToFile(`${GII_HOST}/${abbrev}/xml.zip`, fresh, { fetchImpl });
    const served = builddateOf(zipXml(readFileSync(fresh), abbrev));
    renameSync(fresh, resolve(cacheDir, `${abbrev}-${served}.zip`));
    if (served !== builddate) throw new Error(`GII ${abbrev}: GII now serves the build of ${served}, not the pinned ${builddate}, which is not cached (the new build is kept as ${abbrev}-${served}.zip)`);
  }
  const xml = zipXml(readFileSync(file), abbrev);
  if (builddateOf(xml) !== builddate) throw new Error(`GII ${abbrev}: ${file} holds the build of ${builddateOf(xml)}`);
  const actual = textSha256(xml);
  if (actual !== sha256) throw new Error(`GII ${abbrev}: the XML of ${builddate} has SHA-256 ${actual}, expected ${sha256}`);
  return xml;
}

// ── Reading ──────────────────────────────────────────────────────────────────

const isElement = (node) => typeof node !== "string";
const child = (node, name) => node?.children.find((c) => isElement(c) && c.name === name) ?? null;
const children = (node, name) => (node?.children ?? []).filter((c) => isElement(c) && c.name === name);

/** Elements whose content is never the law's text. */
const DROP = new Set(["FnR", "Footnotes", "Footnote", "noindex", "fussnoten", "TOC", "colspec"]);

/** Inline text of a node: markup (spaced <SP>, <B>, <I>, <U>, <SUP>, <SUB>, <NB>, <ABWFORMAT> …) keeps its words. */
function inlineText(node) {
  let out = "";
  for (const c of node.children) {
    if (!isElement(c)) out += c;
    else if (c.name === "BR") out += " ";
    else if (!DROP.has(c.name)) out += inlineText(c);
  }
  return out;
}

const tidy = (text) => text.replace(/[\s\u00A0]+/g, " ").trim();

/**
 * The lines of one block of a unit's text: inline text gathers into a line; a list (<DL>) puts each item on a line of
 * its own one level deeper, its label first; a table puts each row on a line, its cells joined by a space; a <BR>
 * inside an Absatz starts a new line at the same depth (the Eingangsformel's sentences). `label` opens the first
 * line (a list item's "1."); an item with no text of its own (its content a list) is a line of its label alone.
 */
function blockLines(node, depth, out, label = "") {
  let current = "";
  let pending = label;
  const flush = ({ alone = false } = {}) => {
    const text = tidy(current);
    current = "";
    if (text) out.push({ text: tidy(`${pending} ${text}`), depth });
    else if (alone && pending.trim()) out.push({ text: tidy(pending), depth });
    else return;
    pending = "";
  };
  for (const c of node.children) {
    if (!isElement(c)) {
      current += c;
      continue;
    }
    if (DROP.has(c.name)) continue;
    if (c.name === "BR") flush();
    else if (c.name === "DL") {
      flush({ alone: true });
      listLines(c, depth + 1, out);
    } else if (c.name === "table") {
      flush({ alone: true });
      for (const row of findRows(c)) {
        const cells = children(row, "entry").map((e) => tidy(inlineText(e))).filter(Boolean);
        if (cells.length) out.push({ text: cells.join(" "), depth });
      }
    } else if (c.name === "P" || c.name === "LA" || c.name === "Content") {
      flush();
      const before = out.length;
      blockLines(c, depth, out, pending);
      if (out.length > before) pending = "";
    } else current += inlineText(c);
  }
  flush({ alone: true });
}

/** A table's rows, wherever its <tgroup> and <tbody> put them. */
function findRows(node, out = []) {
  for (const c of node.children) {
    if (!isElement(c)) continue;
    if (c.name === "row") out.push(c);
    else findRows(c, out);
  }
  return out;
}

/** The items of a list: each <DT> label with the content of the <DD> after it. */
function listLines(dl, depth, out) {
  let label = null;
  for (const c of dl.children) {
    if (!isElement(c)) continue;
    if (c.name === "DT") label = tidy(inlineText(c));
    else if (c.name === "DD") {
      blockLines(c, depth, out, label ?? "");
      label = null;
    }
  }
}

/** A line that reads only "(weggefallen)", after its label if it has one: "(5) (weggefallen)", "1a. (weggefallen)". */
export const REPEALED_LINE = /^(?:\(\w+\)|\w+[.)])?\s*\(?weggefallen\)?\.?$/;
/** A unit's whole text when the unit is repealed. */
const REPEALED_TEXT = /^(?:-|–|\(weggefallen\)|weggefallen|\(aufgehoben\))$/;

/**
 * Every <norm> of a GII document read: { jurabk, title (the long title), builddate, doknr, stand: [{ typ, text }],
 * units }, units in order: { kind: "header" } for the law's own first norm, "heading" for a <gliederungseinheit>,
 * "toc" for the Inhaltsübersicht, "annex" for the Anhang EV notes, and "norm" for each unit, with `repealed` true for
 * one that reads only "(weggefallen)" or "-" or that juris lists as "(XXXX) …".
 */
export function parseGii(xml) {
  const root = parseXml(xml);
  if (root.name !== "dokumente") throw new Error(`GII: the root is <${root.name}>, not <dokumente>`);
  const norms = children(root, "norm");
  if (!norms.length) throw new Error("GII: no <norm>");
  const head = child(norms[0], "metadaten");
  const units = norms.map((norm, i) => {
    const meta = child(norm, "metadaten");
    const text = child(child(norm, "textdaten"), "text");
    const doknr = norm.attrs.doknr;
    const enbez = child(meta, "enbez") ? tidy(inlineText(child(meta, "enbez"))) : null;
    const unit = child(meta, "gliederungseinheit");
    if (i === 0 && !enbez && !unit) return { kind: "header", doknr };
    if (unit) {
      const key = tidy(inlineText(child(unit, "gliederungskennzahl") ?? { children: [] }));
      return {
        kind: "heading",
        level: Math.max(1, Math.round(key.length / 3)),
        key,
        bez: tidy(inlineText(child(unit, "gliederungsbez") ?? { children: [] })),
        titel: child(unit, "gliederungstitel") ? tidy(inlineText(child(unit, "gliederungstitel"))) : "",
        doknr,
      };
    }
    if (enbez === "Inhaltsübersicht" || (text && child(text, "TOC"))) return { kind: "toc", enbez, doknr };
    if (/^Anhang EV\b/.test(enbez ?? "")) return { kind: "annex", enbez, doknr };
    const lines = [];
    if (text) blockLines(text, 0, lines);
    const titel = child(meta, "titel") ? tidy(inlineText(child(meta, "titel"))) : null;
    const whole = tidy(lines.map((l) => l.text).join(" "));
    const repealed = /^\(XXXX\)/.test(enbez ?? "") || REPEALED_TEXT.test(whole) || (!whole && /^(§|Art)/.test(enbez ?? ""));
    return { kind: "norm", enbez, titel, lines, repealed, doknr };
  });
  return {
    jurabk: tidy(inlineText(child(head, "jurabk") ?? { children: [] })),
    title: child(head, "langue") ? tidy(inlineText(child(head, "langue"))) : null,
    builddate: root.attrs.builddate,
    doknr: root.attrs.doknr,
    stand: children(head, "standangabe").map((s) => ({ typ: tidy(inlineText(child(s, "standtyp") ?? { children: [] })), text: tidy(inlineText(child(s, "standkommentar") ?? { children: [] })) })),
    units,
  };
}

/**
 * The law in force, in order: its headings and its units, without the header, the Inhaltsübersicht, the Anhang EV
 * notes and the repealed units, and each unit without its lines that read only "(weggefallen)". Options:
 * `repealedLines: "keep"` keeps those lines; `keep(unit)` → true keeps a unit the rules would leave out.
 */
export function lawUnits(parsed, { repealedLines = "drop", keep = () => false } = {}) {
  const out = [];
  for (const unit of parsed.units) {
    if (keep(unit)) {
      out.push(unit);
      continue;
    }
    if (unit.kind === "heading") out.push(unit);
    else if (unit.kind === "norm" && !unit.repealed) {
      const lines = repealedLines === "keep" ? unit.lines : unit.lines.filter((l) => !REPEALED_LINE.test(l.text));
      if (lines.length) out.push({ ...unit, lines });
    }
  }
  return out;
}

// ── Blocks for groupStatute ──────────────────────────────────────────────────

/**
 * What opens an item of a list in a federal statute, tested against a line's start (groupStatute's `item` in
 * scripts/works/ko/_lawgo.mjs): the labels GII's lists give their items, "1. ", "1a. ", "a) ", "aa) ", "aaa) ", and the
 * rarer "I. " and "A. ". An Absatz's "(1) " is no item: it opens a paragraph of the unit, as a Korean 항 does.
 */
export const ITEM = /^(?:\d+[a-z]?\.|[a-z]{1,3}\)|[IVX]+\.|[A-Z]\.)\s/u;
/** The first item of a list ("1. ", "a) ", "aa) ", "aaa) ", "I. ", "A. "), which stays with what introduces it (`firstItem`). */
export const FIRST_ITEM = /^(?:1\.|a{1,3}\)|I\.|A\.)\s/u;

/** A unit as German law cites it: GII writes "Art 1", the citation "Art. 1"; "§ 823" and "Präambel" stay as they are. */
export const unitLabel = (enbez) => (enbez ?? "").replace(/^Art\s+/, "Art. ");

/** A heading of the law's structure as one line: its designation and its title ("Buch 1 Allgemeiner Teil"). */
const headingLine = (heading) => [heading.bez, heading.titel].filter(Boolean).join(" ");
/** A unit's own heading line: its label and its title ("§ 823 Schadensersatzpflicht", "Art. 1"). */
const unitHeadingLine = (unit) => [unitLabel(unit.enbez), unit.titel].filter(Boolean).join(" ");

/**
 * Blocks for groupStatute ({ headings, lines }), one per unit of `units` (lawUnits' list) in order: `section` the
 * headings of the unit's first `depth` levels of structure (the work's citation label, for the module to join),
 * `headings` the deeper headings the unit is the first under (each set once, before the first unit under it), then
 * the unit's own heading ("§ 823 Schadensersatzpflicht"), and `lines` the text of its lines, each item opening with
 * its label, as groupStatute takes them with ITEM and FIRST_ITEM. A heading's level comes from the length of its key,
 * and a heading replaces any of its level or deeper. A unit with no lines throws: lawUnits leaves none. Options:
 * `headingText(heading)` and `unitHeading(unit)` set those lines otherwise.
 */
export function giiBlocks(units, { depth = 0, headingText = headingLine, unitHeading = unitHeadingLine } = {}) {
  const path = [];
  let previous = [];
  const blocks = [];
  for (const unit of units) {
    if (unit.kind === "heading") {
      path.length = Math.min(path.length, unit.level - 1);
      path[unit.level - 1] = unit;
      continue;
    }
    if (unit.kind !== "norm") continue;
    if (!unit.lines.length) throw new Error(`GII ${unit.doknr} (${unit.enbez}): a unit with no text`);
    const current = path.filter(Boolean);
    let same = 0;
    while (same < current.length && same < previous.length && current[same] === previous[same]) same++;
    previous = current;
    blocks.push({
      section: current.slice(0, depth).map(headingText),
      headings: [...current.slice(Math.max(same, depth)).map(headingText), unitHeading(unit)],
      lines: unit.lines.map((line) => line.text),
      enbez: unit.enbez,
      doknr: unit.doknr,
    });
  }
  return blocks;
}

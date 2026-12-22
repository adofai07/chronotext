// JIS X 0213:2004 by 面-区-点 (plane-row-cell), the positions 青空文庫 names a character by when Shift_JIS
// cannot encode it (※［＃「てへん＋劣」、第3水準1-84-77］); scripts/works/ja/_aozora.mjs resolves them here.
// The table, scripts/lib/jisx0213.json, is generated from Python's euc_jis_2004 codec by
// scripts/lib/jisx0213.py, which describes its layout.
//
// - jisChar("1-84-77") → "挘": the Unicode text of a position (two code points for 25 of them, "1-4-87" →
//   "か゚"), or undefined where the standard assigns nothing

import { readFileSync } from "node:fs";

/** The placeholder the table keeps for a cell that is unassigned or under `pairs`. */
const EMPTY = "\uFFFD";

let table;
/** Each row's cells, split by code point on first use (a row holds characters beyond the BMP). */
const rows = new Map();

/**
 * The text at a JIS X 0213 position written 面-区-点 ("1-84-77", "2-12-1"), or undefined where the
 * standard assigns nothing (cells in rows 1-4 to 1-13, the rows plane 2 lacks). Throws on anything that
 * is not a position (a plane other than 1 or 2, a row or cell outside 1–94).
 */
export function jisChar(code) {
  const m = /^([12])-(\d{1,2})-(\d{1,2})$/.exec(code);
  if (!m || Number(m[2]) < 1 || Number(m[2]) > 94 || Number(m[3]) < 1 || Number(m[3]) > 94) throw new Error(`jisChar: "${code}" is not a JIS X 0213 面-区-点`);
  table ??= JSON.parse(readFileSync(new URL("./jisx0213.json", import.meta.url), "utf8"));
  const [, plane, row, cell] = m.map(Number);
  const key = `${plane}-${row}-${cell}`;
  if (table.pairs[key]) return table.pairs[key];
  const rowKey = `${plane}-${row}`;
  if (!rows.has(rowKey)) rows.set(rowKey, table.rows[rowKey] ? [...table.rows[rowKey]] : []);
  const char = rows.get(rowKey)[cell - 1];
  return char === undefined || char === EMPTY ? undefined : char;
}

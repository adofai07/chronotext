#!/usr/bin/env python3
"""Writes scripts/lib/jisx0213.json, the JIS X 0213:2004 table that scripts/lib/jisx0213.mjs reads: every 面-区-点
(plane-row-cell) position of the standard and the Unicode text it stands for.

青空文庫 describes a character it cannot encode in Shift_JIS by its JIS X 0213 position (※［＃「てへん＋劣」、第3水準
1-84-77］), so its reader (scripts/works/ja/_aozora.mjs) needs the whole table. Python's euc_jis_2004 codec carries it:
plane 1 is the two bytes 0xA0+row, 0xA0+cell, and plane 2 the three bytes 0x8F, 0xA0+row, 0xA0+cell. Plane 2 has only
rows 1, 3–5, 8, 12–15 and 78–94; the codec also decodes its other rows, with JIS X 0212 (the older supplement EUC-JP
put behind the same 0x8F byte), so those rows are skipped. Twenty-five positions stand for two code points (1-4-87 か゚
is U+304B U+309A, 1-11-69 ˩˥ is U+02E9 U+02E5). For the few JIS X 0208 symbols whose mapping varies between vendors,
the table follows the codec (1-1-17 ￣ is U+FFE3, 1-1-29 ― is U+2015, 1-1-35 ｜ is U+FF5C).

The JSON keeps one string per row: "1-84" holds the 94 cells of plane 1, row 84, one code point each, with U+FFFD for a
cell that is unassigned or stands for two code points; those are listed under "pairs" by 面-区-点. Regenerate with

    python scripts/lib/jisx0213.py

It checks the standard's counts (8,797 characters in plane 1, 2,436 in plane 2) before writing.
"""

import json
from pathlib import Path

OUT = Path(__file__).resolve().parent / "jisx0213.json"
EMPTY = "�"
PLANE_2_ROWS = {1, 3, 4, 5, 8, 12, 13, 14, 15, *range(78, 95)}


def decode(plane, row, cell):
    """The text at a 面-区-点 position, or None where the standard assigns nothing."""
    data = bytes([0xA0 + row, 0xA0 + cell]) if plane == 1 else bytes([0x8F, 0xA0 + row, 0xA0 + cell])
    try:
        return data.decode("euc_jis_2004")
    except UnicodeDecodeError:
        return None


def main():
    rows, pairs, counts = {}, {}, {1: 0, 2: 0}
    for plane in (1, 2):
        for row in range(1, 95):
            if plane == 2 and row not in PLANE_2_ROWS:
                continue
            cells = []
            for cell in range(1, 95):
                text = decode(plane, row, cell)
                if text is None:
                    cells.append(EMPTY)
                    continue
                counts[plane] += 1
                if len(text) == 1:
                    cells.append(text)
                else:
                    pairs[f"{plane}-{row}-{cell}"] = text
                    cells.append(EMPTY)
            if any(c != EMPTY for c in cells) or any(k.startswith(f"{plane}-{row}-") for k in pairs):
                rows[f"{plane}-{row}"] = "".join(cells)
    if counts != {1: 8797, 2: 2436} or len(pairs) != 25:
        raise SystemExit(f"unexpected table: {counts[1]} + {counts[2]} characters, {len(pairs)} pairs")
    table = {"rows": rows, "pairs": pairs}
    OUT.write_text(json.dumps(table, ensure_ascii=False, indent=0) + "\n", encoding="utf-8", newline="\n")
    print(f"wrote {OUT.name}: {counts[1]} + {counts[2]} characters, {len(pairs)} of them two code points")


if __name__ == "__main__":
    main()

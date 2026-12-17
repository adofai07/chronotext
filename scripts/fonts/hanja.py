#!/usr/bin/env python3
"""Builds "Chrono Hanja", the fallback for the Han characters and CJK symbols that the app's Noto Sans KR lacks.

The app sets Korean in Noto Sans KR from @fontsource-variable/noto-sans-kr: Unicode-range slices of Google Fonts'
Noto Sans KR that hold the KS X 1001 Hanja. Variant forms (国 髙 徃 為) and rarer characters, common in the 漢文
works, fall outside them, and a browser then draws them from whatever system font has them, in another design and
weight. Chrono Hanja draws them in the same design, with the same wght axis:

- from the full Noto Sans KR variable font (google/fonts at a pinned commit), every character it has;
- from Noto Sans CJK KR (the variable OTF of notofonts/noto-cjk at a pinned commit, Korean forms), the rest.

The two are different outline formats (TrueType and CFF2), so each is its own file under one family. It covers the
characters in the CJK blocks that the built books (every string in public/books/*.json) or the interface sources
(src, not tests) use and no fontsource slice draws (a slice draws what its unicode-range lists and its cmap has),
and writes to src/assets/fonts:

- hanja.woff2 (from Noto Sans KR) and hanja-cjk.woff2 (from Noto Sans CJK KR);
- hanja.css, their @font-face rules, each with a unicode-range of exactly its characters, so a file downloads
  only when one of them is on screen (src/styles/theme.css imports it and lists "Chrono Hanja" after Noto Sans KR);
- hanja.json, the characters each file covers and those neither font has, which the corpus tests check the books
  against.

Both fonts are Adobe's, under the SIL Open Font License 1.1 with the same copyright (src/assets/fonts/OFL-hanja.txt
is google/fonts' ofl/notosanskr/OFL.txt at the pinned commit). The licence reserves "Source" and Noto is Google's
trademark, so the subset is renamed and neither name identifies it; the copyright and description (name IDs 0 and
10) credit the sources. No GSUB or GPOS rule changes these characters in Korean text, so the subset keeps none;
HarfBuzz checks that each character shapes to the full font's glyph and advance at weights 100, 400, 700 and 900.

Rerun it after a work is (re)built, so new characters are covered:

    python scripts/fonts/hanja.py

Needs fontTools with WOFF2 support and uharfbuzz (`pip install "fonttools[woff]" uharfbuzz`). The fonts are
downloaded once into .cache/web/fonts and checked against pinned SHA-256s.
"""

import hashlib
import io
import json
import re
import sys
import urllib.request
from dataclasses import dataclass
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

try:
    import uharfbuzz as hb
except ImportError:
    raise SystemExit('uharfbuzz is needed to check the subsets: pip install "fonttools[woff]" uharfbuzz')

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "src/assets/fonts"
FONTSOURCE = ROOT / "node_modules/@fontsource-variable/noto-sans-kr"

FAMILY = "Chrono Hanja"
LICENSE = "This Font Software is licensed under the SIL Open Font License, Version 1.1. This license is available with a FAQ at: https://openfontlicense.org"
LICENSE_URL = "https://openfontlicense.org"
# The licence's Reserved Font Name and Google's trademark: only the copyright and description records may carry them.
RESERVED = re.compile(r"\bSource\b|Noto", re.IGNORECASE)


@dataclass
class Source:
    file: str  # the subset, in src/assets/fonts
    url: str
    sha256: str
    cache: str  # the download, in .cache/web/fonts
    family: str  # as the credit names it
    renames: list  # (source name, Chrono Hanja name) pairs for the name table


SOURCES = [
    Source(
        "hanja.woff2",
        "https://raw.githubusercontent.com/google/fonts/4efc2774c63917927efe769ca845def6bd6debae/ofl/notosanskr/NotoSansKR%5Bwght%5D.ttf",
        "194018e6b2b293a7964f037b25c0249ce1418bc9ab3c971060a03aa57861e252",
        "NotoSansKR[wght]-4efc2774c63917927efe769ca845def6bd6debae.ttf",
        "Noto Sans KR (google/fonts)",
        [("Noto Sans KR", FAMILY), ("NotoSansKR", "ChronoHanja")],
    ),
    Source(
        "hanja-cjk.woff2",
        "https://raw.githubusercontent.com/notofonts/noto-cjk/165c01b46ea533872e002e0785ff17e44f6d97d8/Sans/Variable/OTF/NotoSansCJKkr-VF.otf",
        "828d8415c3e601d1b7b94c2a86f8609ce4f78abebb92773724f3f004269059e8",
        "NotoSansCJKkr-VF-165c01b46ea533872e002e0785ff17e44f6d97d8.otf",
        "Noto Sans CJK KR (notofonts/noto-cjk)",
        [("Noto Sans CJK KR", FAMILY), ("NotoSansCJKkr", "ChronoHanjaCJK")],
    ),
]

# Han characters and the other CJK blocks (radicals, symbols and punctuation, kana, strokes, enclosed and
# compatibility forms, full-width forms); Hangul is Noto Sans KR's, and Old Hangul the Old Hangul font's.
CJK = [
    (0x2E80, 0x2FFF), (0x3000, 0x303F), (0x3040, 0x312F), (0x3190, 0x33FF), (0x3400, 0x4DBF), (0x4E00, 0x9FFF),
    (0xF900, 0xFAFF), (0xFE10, 0xFE1F), (0xFE30, 0xFE4F), (0xFF00, 0xFFEF), (0x20000, 0x3FFFF),
]
WEIGHTS = [100, 400, 700, 900]


def download(source):
    """A source font's bytes, downloaded once into .cache/web/fonts and hash-checked."""
    cache = ROOT / ".cache/web/fonts" / source.cache
    if not cache.exists():
        cache.parent.mkdir(parents=True, exist_ok=True)
        request = urllib.request.Request(source.url, headers={"User-Agent": "chrono-text font build"})
        cache.write_bytes(urllib.request.urlopen(request).read())
    data = cache.read_bytes()
    if hashlib.sha256(data).hexdigest() != source.sha256:
        raise SystemExit(f"{cache}: SHA-256 does not match the pinned file; check the new file before updating it")
    return data


def strings(value):
    if isinstance(value, str):
        yield value
    elif isinstance(value, (list, dict)):
        for item in value.values() if isinstance(value, dict) else value:
            yield from strings(item)


def used():
    """The CJK characters of the built books and the interface."""
    chars = set()
    for path in sorted((ROOT / "public/books").glob("*.json")):
        chars.update(ch for text in strings(json.loads(path.read_text(encoding="utf-8"))) for ch in text)
    for path in [*(ROOT / "src").rglob("*.ts"), *(ROOT / "src").rglob("*.tsx"), ROOT / "index.html"]:
        if ".test." not in path.name:
            chars.update(path.read_text(encoding="utf-8"))
    return sorted(cp for cp in map(ord, chars) if any(lo <= cp <= hi for lo, hi in CJK))


def fontsource_covers():
    """The code points Noto Sans KR's fontsource slices draw: each slice's unicode-range that its cmap has."""
    css = (FONTSOURCE / "index.css").read_text(encoding="utf-8")
    covered = set()
    for file, ranges in re.findall(r"src: url\(\./files/([^)]+)\)[^;]*;\s*unicode-range: ([^;]+);", css):
        listed = set()
        for part in ranges.split(","):
            lo, _, hi = part.strip().removeprefix("U+").partition("-")
            listed.update(range(int(lo, 16), int(hi or lo, 16) + 1))
        covered |= listed & set(TTFont(FONTSOURCE / "files" / file).getBestCmap())
    return covered


def rename(font, source):
    """Renames the subset: the source's names become Chrono Hanja's, and only IDs 0 and 10 credit the source."""
    name = font["name"]
    copyright = name.getDebugName(0)
    credit = f"{FAMILY} is a subset of {source.family}, renamed as the licence requires."
    # The trademark notice (ID 7) is for the name the subset no longer has.
    name.names = [record for record in name.names if record.nameID != 7]
    for record in name.names:
        if record.nameID != 0:
            value = record.toUnicode()
            for old, new in source.renames:
                value = value.replace(old, new)
            record.string = value
    for name_id, value in {0: f"{copyright} {credit}", 3: name.getDebugName(6), 10: credit, 13: LICENSE, 14: LICENSE_URL}.items():
        name.setName(value, name_id, 3, 1, 0x409)
    reserved = [f"{record.nameID}: {record.toUnicode()}" for record in name.names if record.nameID not in (0, 10) and RESERVED.search(record.toUnicode())]
    if reserved:
        raise SystemExit(f"{source.file}: a reserved name is still in the font's names: {reserved}")
    # OFL fonts may be embedded and installed freely.
    font["OS/2"].fsType = 0


def shaper(data, weight):
    font = hb.Font(hb.Face(hb.Blob(data)))
    font.set_variations({"wght": weight})
    return font


def shape(font, text):
    buffer = hb.Buffer()
    buffer.add_str(text)
    buffer.guess_segment_properties()
    buffer.language = "ko"
    hb.shape(font, buffer, {})
    return [(info.codepoint, pos.x_advance, pos.x_offset, pos.y_offset) for info, pos in zip(buffer.glyph_infos, buffer.glyph_positions)]


def verify(full_data, full_order, subset_data, kept, chars):
    """Shapes each character as Korean text in both fonts at several weights: the same glyph (by name) and position."""
    font = TTFont(io.BytesIO(subset_data))
    font.flavor = None
    plain = io.BytesIO()
    font.save(plain)
    for weight in WEIGHTS:
        full, small = shaper(full_data, weight), shaper(plain.getvalue(), weight)
        for cp in chars:
            expected = [(full_order[glyph], *rest) for glyph, *rest in shape(full, chr(cp))]
            if [(kept[glyph], *rest) for glyph, *rest in shape(small, chr(cp))] != expected or expected[0][0] == ".notdef":
                raise SystemExit(f"{chr(cp)} U+{cp:04X} at weight {weight}: the subset draws it differently from the full font")


def unicode_range(cps):
    """CSS unicode-range for the code points, with consecutive runs as ranges."""
    runs = []
    for cp in cps:
        if runs and runs[-1][1] == cp - 1:
            runs[-1][1] = cp
        else:
            runs.append([cp, cp])
    return ", ".join(f"U+{lo:X}" if lo == hi else f"U+{lo:X}-{hi:X}" for lo, hi in runs)


def main():
    # The list of missing characters must print on any console.
    sys.stdout.reconfigure(errors="backslashreplace")
    covered = fontsource_covers()
    wanted = [cp for cp in used() if cp not in covered]
    print(f"{len(wanted):,} CJK characters the books or the interface use are not in Noto Sans KR's slices")
    rules, characters, sources = [], {}, {}
    for source in SOURCES:
        data = download(source)
        font = TTFont(io.BytesIO(data))
        full_order = font.getGlyphOrder()
        cmap = font.getBestCmap()
        chars = [cp for cp in wanted if cp in cmap]
        wanted = [cp for cp in wanted if cp not in cmap]
        out_path = OUT / source.file
        if not chars:
            out_path.unlink(missing_ok=True)
            continue
        options = subset.Options()
        # No GSUB or GPOS rule applies to these characters in Korean text (verify() checks it).
        options.layout_features = []
        options.hinting = False
        options.glyph_names = False
        subsetter = subset.Subsetter(options)
        subsetter.populate(unicodes=chars)
        subsetter.subset(font)
        rename(font, source)
        # The source's timestamps stay, so the same input gives the same file.
        font.recalcTimestamp = False
        font.flavor = "woff2"
        kept = font.getGlyphOrder()
        out = io.BytesIO()
        font.save(out)
        verify(data, full_order, out.getvalue(), kept, chars)
        out_path.write_bytes(out.getvalue())
        characters[source.file] = "".join(map(chr, chars))
        sources[source.file] = source.url
        rules.append(
            "@font-face {\n"
            f'  font-family: "{FAMILY}";\n'
            "  font-style: normal;\n"
            "  font-weight: 100 900;\n"
            "  font-display: swap;\n"
            f'  src: url("./{source.file}") format("woff2");\n'
            f"  unicode-range: {unicode_range(chars)};\n"
            "}\n"
        )
        print(f"{out_path}: {len(out.getvalue()):,} bytes, {len(chars):,} characters from {source.family}; each shapes as in the full font at weights {', '.join(map(str, WEIGHTS))}")
    header = "/* Generated by scripts/fonts/hanja.py: Chrono Hanja, the Han characters and CJK symbols the books and the\n   interface use that Noto Sans KR's slices lack. Each file downloads only when one of its characters is on screen. */\n"
    (OUT / "hanja.css").write_text(header + "\n".join(rules), encoding="utf-8", newline="\n")
    meta = {"sources": sources, "characters": characters, "missing": "".join(map(chr, wanted))}
    (OUT / "hanja.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    if wanted:
        print(f"In neither font ({len(wanted)}): {' '.join(f'{chr(cp)} U+{cp:04X}' for cp in wanted)}")


if __name__ == "__main__":
    main()

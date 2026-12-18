#!/usr/bin/env python3
"""Builds "Chrono Hanja", the fallback for the characters the app's web fonts lack: Han characters and CJK symbols
above all, and the odd punctuation mark, accented Greek letter or symbol.

The app sets Latin in Allo and Korean in Noto Sans KR from @fontsource-variable/noto-sans-kr: Unicode-range slices of
Google Fonts' Noto Sans KR that hold the KS X 1001 Hanja. Variant forms (国 髙 徃 為) and rarer characters, common in the
漢文 works, fall outside them, as do marks such as ‧ ․ ∼ in Korean prose and the accented Greek beside the plain Greek
of the slices, and a browser then draws them from whatever system font has them, in another design and weight.
Chrono Hanja draws each from the first of these that has it, in the same or a matching sans design, keeping the wght
axis where the source has one (any other axis, such as Noto Sans' width, is pinned at its default):

- the full Noto Sans KR variable font (google/fonts at a pinned commit);
- Noto Sans CJK KR (the variable OTF of notofonts/noto-cjk at a pinned commit, Korean forms);
- Source Sans 3, the design Noto Sans KR's Latin and Greek follow;
- Noto Sans, Noto Sans Math and Noto Sans Symbols (google/fonts at a pinned commit), for the rest. Noto Sans Math has
  no wght axis, so what it draws (∼ ⋅) keeps its one weight;
- Plangothic P1 (the Plangothic Project's release V2.9.5795), a companion to Source Han Sans, Noto Sans CJK's design,
  that draws every Han character of the CJK extensions from B on: the rarest variants of the 漢文 works (𠕅 𤨏 𨘢).
  It has one weight, like Noto Sans Math, and Mainland Chinese forms, the only ones it has.

The sources differ in outline format (TrueType and CFF2) and axes, so each is its own file under one family. It
covers the characters the built books (every string in public/books/*.json) or the interface sources (src, not tests)
use and no web font draws: neither Allo, first in every font stack, nor a fontsource slice (a slice draws what its
unicode-range lists and its cmap has). Hangul jamo are the Old Hangul font's, combining marks are drawn with their base
letter, format controls not at all, and right-to-left scripts (a Hebrew or Arabic word in a PEP) by the system's fonts
for them, as joining needs layout rules the subsets drop; none of them is looked for. It writes to src/assets/fonts:

- hanja.woff2 (from Noto Sans KR), hanja-cjk.woff2 (Noto Sans CJK KR), hanja-latin.woff2 (Source Sans 3),
  hanja-sans.woff2 (Noto Sans), hanja-math.woff2 (Noto Sans Math), hanja-symbols.woff2 (Noto Sans Symbols) and
  hanja-ext.woff2 (Plangothic P1), each only if one of its characters is wanted;
- hanja.css, their @font-face rules, each with a unicode-range of exactly its characters, so a file downloads
  only when one of them is on screen (src/styles/theme.css imports it and lists "Chrono Hanja" after Noto Sans KR).
  The URLs end in ?no-inline, or Vite would inline the files under 4 KB into the app's stylesheet, which every page
  loads. Every rule declares the weights 100 to 900, even a static font's: a browser picks a family's faces by weight
  before it looks at unicode-range, so a face declaring another weight would be passed over;
- hanja.json, the characters each file covers and those no source has, which the corpus tests check the books
  against;
- OFL-hanja.txt, the copyright notice of each source used and the licence they share.

All of them are under the SIL Open Font License 1.1 (Noto Sans KR and Noto Sans CJK KR with the same Adobe copyright,
whose notice is google/fonts' ofl/notosanskr/OFL.txt at the pinned commit; Plangothic's licence file has no notice, so
its notice is the font's own copyright record). The licences reserve "Source", "Plangothic" and "遍黑", and Noto is
Google's trademark, so the subsets are renamed and none of these names identifies them; the copyright and description
(name IDs 0 and 10) credit the sources. No GSUB or GPOS rule changes these characters in Korean text, so the subsets keep
none; HarfBuzz checks that each character shapes to the full font's glyph and advance at weights 100, 400, 700 and 900.

Rerun it after a work is (re)built, so new characters are covered:

    python scripts/fonts/hanja.py

Needs fontTools with WOFF2 support and uharfbuzz (`pip install "fonttools[woff]" uharfbuzz`). The fonts and their
licences are downloaded once into .cache/web/fonts and checked against pinned SHA-256s.
"""

import hashlib
import io
import json
import re
import sys
import unicodedata
import urllib.request
from dataclasses import dataclass
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

try:
    import uharfbuzz as hb
except ImportError:
    raise SystemExit('uharfbuzz is needed to check the subsets: pip install "fonttools[woff]" uharfbuzz')

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "src/assets/fonts"
FONTSOURCE = ROOT / "node_modules/@fontsource-variable/noto-sans-kr"
# Allo's upright and obliques have the same cmap.
ALLO = ROOT / "node_modules/allo-font/fonts/webfonts/AlloVariable.woff2"

FAMILY = "Chrono Hanja"
LICENSE = "This Font Software is licensed under the SIL Open Font License, Version 1.1. This license is available with a FAQ at: https://openfontlicense.org"
LICENSE_URL = "https://openfontlicense.org"
# The licences' Reserved Font Names (Plangothic's also in its Japanese name) and Google's trademark: only the copyright
# and description records may carry them.
RESERVED = re.compile(r"\bSource\b|Noto|Plangothic|遍黑|プランゴシック", re.IGNORECASE)


@dataclass
class Download:
    url: str
    sha256: str
    cache: str  # the file, in .cache/web/fonts


@dataclass
class Source:
    file: str  # the subset, in src/assets/fonts
    font: Download
    licence: Download  # its OFL.txt
    family: str  # as the credit names it
    renames: list  # (source name, Chrono Hanja name) pairs for the name table
    notice: str = ""  # the copyright notice, where the licence file has none of its own


# The google/fonts commit the later sources are pinned to, the one that added Noto Sans 2.015 (a variable font).
GOOGLE_FONTS = "https://raw.githubusercontent.com/google/fonts/2984c575fdce412ee02b2baaba67672b9a9434d8/ofl"
PLANGOTHIC = "https://github.com/Fitzgerald-Porthmouth-Koenigsegg/Plangothic_Project"
# Noto Sans KR and Noto Sans CJK KR have the same Adobe copyright and licence.
ADOBE = Download(
    "https://raw.githubusercontent.com/google/fonts/4efc2774c63917927efe769ca845def6bd6debae/ofl/notosanskr/OFL.txt",
    "1c05c68c34f9708415aada51f17e1b0092d2cea709bf4a94cd38114f9e73d7d9",
    "OFL-notosanskr-4efc2774c63917927efe769ca845def6bd6debae.txt",
)
SOURCES = [
    Source(
        "hanja.woff2",
        Download(
            "https://raw.githubusercontent.com/google/fonts/4efc2774c63917927efe769ca845def6bd6debae/ofl/notosanskr/NotoSansKR%5Bwght%5D.ttf",
            "194018e6b2b293a7964f037b25c0249ce1418bc9ab3c971060a03aa57861e252",
            "NotoSansKR[wght]-4efc2774c63917927efe769ca845def6bd6debae.ttf",
        ),
        ADOBE,
        "Noto Sans KR (google/fonts)",
        [("Noto Sans KR", FAMILY), ("NotoSansKR", "ChronoHanja")],
    ),
    Source(
        "hanja-cjk.woff2",
        Download(
            "https://raw.githubusercontent.com/notofonts/noto-cjk/165c01b46ea533872e002e0785ff17e44f6d97d8/Sans/Variable/OTF/NotoSansCJKkr-VF.otf",
            "828d8415c3e601d1b7b94c2a86f8609ce4f78abebb92773724f3f004269059e8",
            "NotoSansCJKkr-VF-165c01b46ea533872e002e0785ff17e44f6d97d8.otf",
        ),
        ADOBE,
        "Noto Sans CJK KR (notofonts/noto-cjk)",
        [("Noto Sans CJK KR", FAMILY), ("NotoSansCJKkr", "ChronoHanjaCJK")],
    ),
    Source(
        "hanja-latin.woff2",
        Download(
            f"{GOOGLE_FONTS}/sourcesans3/SourceSans3%5Bwght%5D.ttf",
            "042fe2cc0b933e328410d7acbd0aa6a1873dca5aef81875f4bc214b08825c7b9",
            "SourceSans3[wght]-2984c575fdce412ee02b2baaba67672b9a9434d8.ttf",
        ),
        Download(
            f"{GOOGLE_FONTS}/sourcesans3/OFL.txt",
            "09746787287a289323b0ec3cff4d1a4a801331b82b7207c1e186f5d26619a392",
            "OFL-sourcesans3-2984c575fdce412ee02b2baaba67672b9a9434d8.txt",
        ),
        "Source Sans 3 (google/fonts)",
        [("Source Sans 3", FAMILY), ("SourceSans3", "ChronoHanjaLatin")],
    ),
    Source(
        "hanja-sans.woff2",
        Download(
            f"{GOOGLE_FONTS}/notosans/NotoSans%5Bwdth,wght%5D.ttf",
            "bfb7bb691513f12e734dc346c03a03f784912432d7e3fa8e56efcf906fe86b3d",
            "NotoSans[wdth,wght]-2984c575fdce412ee02b2baaba67672b9a9434d8.ttf",
        ),
        Download(
            f"{GOOGLE_FONTS}/notosans/OFL.txt",
            "cee9892f9f0cc8fe882c9e9537ee6a89621d86ee7ceaf70b02e2b2b1c25c061a",
            "OFL-notosans-2984c575fdce412ee02b2baaba67672b9a9434d8.txt",
        ),
        "Noto Sans (google/fonts)",
        [("Noto Sans", FAMILY), ("NotoSans", "ChronoHanjaSans")],
    ),
    Source(
        "hanja-math.woff2",
        Download(
            f"{GOOGLE_FONTS}/notosansmath/NotoSansMath-Regular.ttf",
            "3f495fe933c06786e4d5f6d86b8ee70b6753a68ee3b9d87528726de0f6e2c47d",
            "NotoSansMath-Regular-2984c575fdce412ee02b2baaba67672b9a9434d8.ttf",
        ),
        Download(
            f"{GOOGLE_FONTS}/notosansmath/OFL.txt",
            "403a95275b469061b7d4371c328e0ada3bc7d63328abe2e88aad5cd243b2fe21",
            "OFL-notosansmath-2984c575fdce412ee02b2baaba67672b9a9434d8.txt",
        ),
        "Noto Sans Math (google/fonts)",
        [("Noto Sans Math", FAMILY), ("NotoSansMath", "ChronoHanjaMath")],
    ),
    Source(
        "hanja-symbols.woff2",
        Download(
            f"{GOOGLE_FONTS}/notosanssymbols/NotoSansSymbols%5Bwght%5D.ttf",
            "f7e7e04b4a24b6c78893d50cbfd2b2f6cae49617ab047bfef668d252adb128f7",
            "NotoSansSymbols[wght]-2984c575fdce412ee02b2baaba67672b9a9434d8.ttf",
        ),
        Download(
            f"{GOOGLE_FONTS}/notosanssymbols/OFL.txt",
            "b118dd41337806a5d4797052c77caf3bd096aed783e5eb21b4d11154351e1ac0",
            "OFL-notosanssymbols-2984c575fdce412ee02b2baaba67672b9a9434d8.txt",
        ),
        "Noto Sans Symbols (google/fonts)",
        [("Noto Sans Symbols", FAMILY), ("NotoSansSymbols", "ChronoHanjaSymbols")],
    ),
    Source(
        "hanja-ext.woff2",
        Download(
            f"{PLANGOTHIC}/releases/download/V2.9.5795/PlangothicP1-Regular.ttf",
            "550b5d0775b15405946b18f4843df439a51e69508d7e6778d94c1f7a53dc5ad6",
            "PlangothicP1-Regular-V2.9.5795.ttf",
        ),
        # The licence file at the release's commit.
        Download(
            "https://raw.githubusercontent.com/Fitzgerald-Porthmouth-Koenigsegg/Plangothic_Project/51485203670f18b6f5fa40913ffcde55027ddcb1/LICENSE-OFL.txt",
            "e564f06d018e7b95bc3594c96a17f1d41865af4038c375e7aa974dd69df38602",
            "OFL-plangothic-51485203670f18b6f5fa40913ffcde55027ddcb1.txt",
        ),
        "Plangothic P1 (Plangothic Project)",
        [("Plangothic P1", FAMILY), ("PlangothicP1", "ChronoHanjaExt"), ("プランゴシックP1", FAMILY), ("遍黑體P1", FAMILY), ("遍黑体P1", FAMILY)],
        # The font's copyright record, and the names the project's README reserves.
        f"Copyright (c) 2024 by Fitzgerald P. Köeingsegg. All rights reserved. Reserved Font Names: \"Plangothic\" and \"遍黑\" ({PLANGOTHIC}).",
    ),
]

# Hangul jamo, which only the Old Hangul works use, in their own font.
JAMO = [(0x1100, 0x11FF), (0xA960, 0xA97F), (0xD7B0, 0xD7FF)]
WEIGHTS = [100, 400, 700, 900]


def download(file):
    """A file's bytes, downloaded once into .cache/web/fonts and hash-checked."""
    cache = ROOT / ".cache/web/fonts" / file.cache
    if not cache.exists():
        cache.parent.mkdir(parents=True, exist_ok=True)
        request = urllib.request.Request(file.url, headers={"User-Agent": "chrono-text font build"})
        cache.write_bytes(urllib.request.urlopen(request).read())
    data = cache.read_bytes()
    if hashlib.sha256(data).hexdigest() != file.sha256:
        raise SystemExit(f"{cache}: SHA-256 does not match the pinned file; check the new file before updating it")
    return data


def strings(value):
    if isinstance(value, str):
        yield value
    elif isinstance(value, (list, dict)):
        for item in value.values() if isinstance(value, dict) else value:
            yield from strings(item)


def used():
    """The characters of the built books and the interface that a font must draw: every non-ASCII one but the Hangul
    jamo, combining marks (drawn in their base letter's font), format controls (drawn as nothing) and right-to-left
    letters and digits (left to the system's fonts for their script: Arabic joining needs the layout rules a subset
    drops)."""
    chars = set()
    for path in sorted((ROOT / "public/books").glob("*.json")):
        chars.update(ch for text in strings(json.loads(path.read_text(encoding="utf-8"))) for ch in text)
    for path in [*(ROOT / "src").rglob("*.ts"), *(ROOT / "src").rglob("*.tsx"), ROOT / "index.html"]:
        if ".test." not in path.name:
            chars.update(path.read_text(encoding="utf-8"))
    return sorted(
        cp for cp in map(ord, chars)
        if cp > 0x7F
        and unicodedata.category(chr(cp))[0] not in "MC"
        and unicodedata.bidirectional(chr(cp)) not in ("R", "AL", "AN")
        and not any(lo <= cp <= hi for lo, hi in JAMO)
    )


def web_fonts_cover():
    """The code points a web font draws before Chrono Hanja: Allo's, and those of Noto Sans KR's fontsource slices
    (each slice's unicode-range that its cmap has)."""
    css = (FONTSOURCE / "index.css").read_text(encoding="utf-8")
    covered = set(TTFont(ALLO).getBestCmap())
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


def licence(sources):
    """OFL-hanja.txt: the copyright notices of the sources, then the licence text they share (the same in each OFL.txt
    but for line breaks and the address of the FAQ)."""
    notices, texts = [], {}
    for file, notice in {source.licence.cache: (source.licence, source.notice) for source in sources}.values():
        content = download(file).decode("utf-8").replace("\r\n", "\n").strip()
        # A licence file with no notice of its own (Plangothic's) is the licence text alone.
        own, _, text = ("", "", content) if notice else content.partition("\n\n")
        notices.append(notice or own)
        texts.setdefault(re.sub(r"\s+", " ", re.sub(r"https?://\S+", "", text)), text)
    if len(texts) > 1:
        raise SystemExit("the sources' OFL.txt files differ in more than their notices; check them before shipping one licence text")
    return "\n".join(notices) + "\n\n" + next(iter(texts.values())) + "\n"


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
    covered = web_fonts_cover()
    wanted = [cp for cp in used() if cp not in covered]
    print(f"{len(wanted):,} characters the books or the interface use are in neither Allo nor Noto Sans KR's slices")
    rules, characters, sources, shipped = [], {}, {}, []
    for source in SOURCES:
        data = download(source.font)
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
        if "fvar" in font:
            # Only weight varies in the app's text, so any other axis is pinned at its default, where verify() shapes
            # the full font.
            pins = {axis.axisTag: axis.defaultValue for axis in font["fvar"].axes if axis.axisTag != "wght"}
            if pins:
                instancer.instantiateVariableFont(font, pins, inplace=True)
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
        sources[source.file] = source.font.url
        shipped.append(source)
        rules.append(
            "@font-face {\n"
            f'  font-family: "{FAMILY}";\n'
            "  font-style: normal;\n"
            "  font-weight: 100 900;\n"
            "  font-display: swap;\n"
            f'  src: url("./{source.file}?no-inline") format("woff2");\n'
            f"  unicode-range: {unicode_range(chars)};\n"
            "}\n"
        )
        print(f"{out_path}: {len(out.getvalue()):,} bytes, {len(chars):,} characters from {source.family}; each shapes as in the full font at weights {', '.join(map(str, WEIGHTS))}")
    header = "/* Generated by scripts/fonts/hanja.py: Chrono Hanja, the Han characters, CJK symbols and other marks the books\n   and the interface use that neither Allo nor Noto Sans KR's slices draw. Each file downloads only when one of its\n   characters is on screen. */\n"
    (OUT / "hanja.css").write_text(header + "\n".join(rules), encoding="utf-8", newline="\n")
    meta = {"sources": sources, "characters": characters, "missing": "".join(map(chr, wanted))}
    (OUT / "hanja.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    (OUT / "OFL-hanja.txt").write_text(licence(shipped), encoding="utf-8", newline="\n")
    if wanted:
        print(f"In no source ({len(wanted)}): {' '.join(f'{chr(cp)} U+{cp:04X}' for cp in wanted)}")


if __name__ == "__main__":
    main()

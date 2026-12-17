#!/usr/bin/env python3
"""Builds src/assets/fonts/old-hangul.woff2, the font Old Hangul works (`oldHangul: true`) set their passages in.

It is a subset of NAVER's NanumBarunGothic YetHangul (SIL Open Font License 1.1, see src/assets/fonts/OFL.txt),
renamed "Chrono Old Hangul": the licence reserves the name "Nanum" for the unmodified font. The subset keeps:

- every character of the built book files of Old Hangul works (public/books/manifest.json lists them),
  plus any --text files (a source text, before its work is built),
- all conjoining jamo (U+1100-11FF, U+A960-A97F, U+D7B0-D7FF) and the tone marks U+302E-302F,
- with --all-syllables, all 11,172 modern syllables (U+AC00-D7A3),
- the GSUB features that compose jamo sequences into syllables (ccmp, liga, ljmo, vjmo, tjmo) and the
  glyphs they reach. The font's private-use (PUA) code points are left out: text uses standard jamo.

The source is the release's CFF (.otf) cut: it composes exactly like the .ttf (checked on every ligature and
20,000 random jamo sequences with HarfBuzz) at half the size. old-hangul.json beside the font lists the
characters it covers, which the corpus tests check against the Old Hangul works' passages.

Rerun it after an Old Hangul work is (re)built, so new characters are covered:

    python scripts/fonts/old-hangul.py [--all-syllables] [--text FILE ...] [--source FONT.otf]

Needs fontTools with WOFF2 support (`pip install "fonttools[woff]"`); with uharfbuzz installed it also
checks that the subset still composes Old Hangul. The font is downloaded once from NAVER into
.cache/web/fonts and checked against a pinned SHA-256.
"""

import argparse
import hashlib
import io
import json
import unicodedata
import urllib.request
import zipfile
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[2]
SOURCE_URL = "https://hangeul.naver.com/hangeul_static/webfont/zips/NanumBarunGothicYetHangul.zip"
SOURCE_SHA256 = "ed5c9fae914b093b641b0ebbef8d33fbb25f6109115bbc9fbe8d1cc6d69f380f"
SOURCE_MEMBER = "NanumBarunGothic-YetHangul.otf"
CACHE = ROOT / ".cache/web/fonts/NanumBarunGothicYetHangul.zip"
OUT = ROOT / "src/assets/fonts/old-hangul.woff2"

FAMILY = "Chrono Old Hangul"
POSTSCRIPT = "ChronoOldHangul-Regular"
LICENSE = (
    "This Font Software is licensed under the SIL Open Font License, Version 1.1. It is a Modified Version "
    "(a subset) of NanumBarunGothic YetHangul by NAVER Corporation, renamed as the licence requires."
)
LICENSE_URL = "https://openfontlicense.org"

JAMO = [(0x1100, 0x11FF), (0xA960, 0xA97F), (0xD7B0, 0xD7FF), (0x302E, 0x302F)]
SYLLABLES = (0xAC00, 0xD7A3)
FEATURES = ["ccmp", "liga", "ljmo", "vjmo", "tjmo", "kern"]
# (text, spacing glyphs): one per syllable, plus one per tone mark (shaped in front of its syllable).
CHECKS = [("ᄒᆞᆫ", 1), ("ᄆᆞᄋᆞᆷ", 2), ("ᄯᅳᆮ", 1), ("ᄒᆞᆫ〮", 2), (unicodedata.normalize("NFC", "가ᇫ"), 1), ("ꥸᅡ", 1)]


def source_font(path):
    """The font to subset: a local file, or NAVER's official zip (cached, hash-checked, read in memory)."""
    if path:
        return TTFont(path)
    if not CACHE.exists():
        CACHE.parent.mkdir(parents=True, exist_ok=True)
        request = urllib.request.Request(SOURCE_URL, headers={"User-Agent": "chrono-text font build"})
        CACHE.write_bytes(urllib.request.urlopen(request).read())
    data = CACHE.read_bytes()
    if hashlib.sha256(data).hexdigest() != SOURCE_SHA256:
        raise SystemExit(f"{CACHE}: SHA-256 does not match the pinned release; check the new file before updating SOURCE_SHA256")
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        return TTFont(io.BytesIO(archive.read(SOURCE_MEMBER)))


def book_texts():
    """Passage texts of every built Old Hangul work."""
    manifest = ROOT / "public/books/manifest.json"
    if not manifest.exists():
        return []
    texts = []
    for work in json.loads(manifest.read_text(encoding="utf-8")):
        if work.get("oldHangul"):
            book = json.loads((ROOT / "public" / work["file"]).read_text(encoding="utf-8"))
            texts.extend(passage[2] for passage in book["passages"])
            print(f"{work['id']}: {len(book['passages'])} passages")
    return texts


def codepoints(texts, all_syllables):
    # NFC as the build normalises (precomposed syllables, a modern syllable followed by an old final),
    # and NFD too, so a syllable is covered in either form.
    chars = {ord(ch) for text in texts for form in ("NFC", "NFD") for ch in unicodedata.normalize(form, text)}
    for lo, hi in JAMO + ([SYLLABLES] if all_syllables else []):
        chars.update(range(lo, hi + 1))
    return sorted(cp for cp in chars if cp >= 0x20 and not 0xE000 <= cp <= 0xF8FF)


def rename(font):
    """No name the font presents may be a Reserved Font Name: the name table's and, in a CFF font, its own."""
    name = font["name"]
    name.names = [record for record in name.names if record.nameID in (0, 2, 5)]
    for name_id, value in {1: FAMILY, 3: f"{POSTSCRIPT}; subset of NanumBarunGothic YetHangul", 4: FAMILY, 6: POSTSCRIPT, 13: LICENSE, 14: LICENSE_URL}.items():
        name.setName(value, name_id, 3, 1, 0x409)
    if "CFF " in font:
        cff = font["CFF "].cff
        cff.fontNames = [POSTSCRIPT]
        top = cff.topDictIndex[0]
        top.FullName = top.FamilyName = FAMILY
        for fd in getattr(top, "FDArray", []):
            fd.FontName = POSTSCRIPT
    # OFL fonts may be embedded and installed freely.
    font["OS/2"].fsType = 0


def check(data):
    """Shapes CHECKS with HarfBuzz: each syllable must come out as one spacing glyph."""
    try:
        import uharfbuzz as hb
    except ImportError:
        print("uharfbuzz not installed: composition not checked")
        return
    font = TTFont(io.BytesIO(data))
    cmap = font.getBestCmap()
    font.flavor = None
    plain = io.BytesIO()
    font.save(plain)
    shaper = hb.Font(hb.Face(hb.Blob(plain.getvalue())))
    # A sample with a modern syllable the subset leaves out (no text given) cannot be checked.
    checks = [(text, expected) for text, expected in CHECKS if all(ord(ch) in cmap for ch in unicodedata.normalize("NFC", text))]
    for text, expected in checks:
        buffer = hb.Buffer()
        buffer.add_str(text)
        buffer.guess_segment_properties()
        hb.shape(shaper, buffer, {})
        spacing = [info.codepoint for info, pos in zip(buffer.glyph_infos, buffer.glyph_positions) if pos.x_advance > 0]
        if len(spacing) != expected or 0 in spacing:
            raise SystemExit(f"{text!r} shapes to {len(spacing)} spacing glyph(s), expected {expected}: composition is broken")
    print(f"HarfBuzz: {len(checks)} Old Hangul samples compose")


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--source", help="a local NanumBarunGothic-YetHangul.otf instead of the download")
    parser.add_argument("--text", action="append", default=[], help="a text file whose characters to keep (repeatable)")
    parser.add_argument("--all-syllables", action="store_true", help="keep all 11,172 modern syllables")
    parser.add_argument("--out", default=str(OUT))
    args = parser.parse_args()

    texts = book_texts() + [Path(file).read_text(encoding="utf-8") for file in args.text]
    font = source_font(args.source)
    options = subset.Options()
    options.layout_features = FEATURES
    options.hinting = False
    options.glyph_names = False
    options.flavor = "woff2"
    options.drop_tables += ["FFTM"]
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=codepoints(texts, args.all_syllables))
    subsetter.subset(font)
    rename(font)
    # The source's timestamps stay, so the same input gives the same file.
    font.recalcTimestamp = False
    out = io.BytesIO()
    font.save(out)
    data = out.getvalue()
    check(data)
    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(data)
    cmap = font.getBestCmap()
    covered = "".join(chr(cp) for cp in sorted(cmap))
    meta = {"source": f"{SOURCE_URL} ({SOURCE_MEMBER})", "characters": covered}
    out_path.with_suffix(".json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    print(f"{out_path}: {len(data):,} bytes, {len(cmap):,} characters, {len(font.getGlyphOrder()):,} glyphs")


if __name__ == "__main__":
    main()

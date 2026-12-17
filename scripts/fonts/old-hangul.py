#!/usr/bin/env python3
"""Builds src/assets/fonts/old-hangul.woff2, the font Old Hangul works (`oldHangul: true`) set their passages in.

It is a subset of NAVER's NanumBarunGothic YetHangul (SIL Open Font License 1.1, see src/assets/fonts/OFL.txt),
renamed "Chrono Old Hangul": the licence reserves "Nanum" and "NanumBarunGothic", so no name that identifies the
font (name IDs 1, 3, 4, 6, 16, 17 and the CFF names) has them; the copyright and description (IDs 0 and 10) credit
the source.

The subset is cut to the works, not to Unicode blocks. Every passage of every built Old Hangul work
(public/books/manifest.json lists them), plus any --text files (a source text, before its work is built), is shaped
with HarfBuzz in the full font, precomposed (NFC, as the build normalises) and decomposed (NFD). The subset keeps the
characters the texts use and exactly the glyphs that shaping passes through (the jamo variants ljmo/vjmo/tjmo pick,
the syllables ccmp and liga compose them into), with the GSUB, GPOS and kern rules among them and no layout closure,
and must then shape every text to the same glyphs and positions as the full font.

The trade-off: an Old Hangul syllable no work uses would come out as loose jamo, and a modern syllable none uses
falls back to Noto Sans KR. Only those works' passages are set in the font, so that is safe, and the font is about
56 KB instead of the 320 KB that whole jamo blocks with full closure take. Rerun it after an Old Hangul work is
(re)built:

    python scripts/fonts/old-hangul.py [--all-syllables] [--text FILE ...] [--source FONT.otf]

The source is the release's CFF (.otf) cut: it composes exactly like the .ttf (checked on every ligature and
20,000 random jamo sequences with HarfBuzz) at half the size. old-hangul.json beside the font lists the characters
it covers, which the corpus tests check against the Old Hangul works' passages.

Needs fontTools with WOFF2 support and uharfbuzz (`pip install "fonttools[woff]" uharfbuzz`). The font is downloaded
once from NAVER into .cache/web/fonts and checked against a pinned SHA-256.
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

try:
    import uharfbuzz as hb
except ImportError:
    raise SystemExit('uharfbuzz is needed to shape the works: pip install "fonttools[woff]" uharfbuzz')

ROOT = Path(__file__).resolve().parents[2]
SOURCE_URL = "https://hangeul.naver.com/hangeul_static/webfont/zips/NanumBarunGothicYetHangul.zip"
SOURCE_SHA256 = "ed5c9fae914b093b641b0ebbef8d33fbb25f6109115bbc9fbe8d1cc6d69f380f"
SOURCE_MEMBER = "NanumBarunGothic-YetHangul.otf"
CACHE = ROOT / ".cache/web/fonts/NanumBarunGothicYetHangul.zip"
OUT = ROOT / "src/assets/fonts/old-hangul.woff2"

FAMILY = "Chrono Old Hangul"
POSTSCRIPT = "ChronoOldHangul-Regular"
CREDIT = f"{FAMILY} is a subset of NanumBarunGothic YetHangul by NAVER Corporation, renamed as the licence requires."
LICENSE = "This Font Software is licensed under the SIL Open Font License, Version 1.1. This license is available with a FAQ at: https://openfontlicense.org"
LICENSE_URL = "https://openfontlicense.org"
# Names the licence reserves; only the copyright and description records (IDs 0 and 10) may carry them.
RESERVED = ("nanum", "나눔")

SYLLABLES = (0xAC00, 0xD7A3)
FEATURES = ["ccmp", "liga", "ljmo", "vjmo", "tjmo", "kern"]


def source_font(path):
    """The font to subset, as bytes: a local file, or NAVER's official zip (cached, hash-checked, read in memory)."""
    if path:
        return Path(path).read_bytes()
    if not CACHE.exists():
        CACHE.parent.mkdir(parents=True, exist_ok=True)
        request = urllib.request.Request(SOURCE_URL, headers={"User-Agent": "chrono-text font build"})
        CACHE.write_bytes(urllib.request.urlopen(request).read())
    data = CACHE.read_bytes()
    if hashlib.sha256(data).hexdigest() != SOURCE_SHA256:
        raise SystemExit(f"{CACHE}: SHA-256 does not match the pinned release; check the new file before updating SOURCE_SHA256")
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        return archive.read(SOURCE_MEMBER)


def book_texts():
    """Passage texts of every built Old Hangul work, and the works' ids."""
    manifest = ROOT / "public/books/manifest.json"
    if not manifest.exists():
        return [], []
    texts, works = [], []
    for work in json.loads(manifest.read_text(encoding="utf-8")):
        if work.get("oldHangul"):
            book = json.loads((ROOT / "public" / work["file"]).read_text(encoding="utf-8"))
            texts.extend(passage[2] for passage in book["passages"])
            works.append(work["id"])
            print(f"{work['id']}: {len(book['passages'])} passages")
    return texts, works


def forms(texts):
    # NFC as the build normalises (precomposed syllables, a modern syllable followed by an old final),
    # and NFD too, so a syllable is covered in either form.
    return [unicodedata.normalize(form, text) for text in texts for form in ("NFC", "NFD")]


def codepoints(texts):
    """The characters the texts use, less controls and private-use code points (text uses standard jamo)."""
    return sorted({ord(ch) for text in texts for ch in text if ord(ch) >= 0x20 and not 0xE000 <= ord(ch) <= 0xF8FF})


def shaper(data):
    return hb.Font(hb.Face(hb.Blob(data)))


def shape(font, text, reached=None):
    """HarfBuzz's run for text, as (glyph, cluster, advance, offset) tuples. With `reached`, every glyph the buffer
    holds from GSUB on is added to it: the jamo variants and partial ligatures between the characters and the result."""
    buffer = hb.Buffer()
    buffer.add_str(text)
    buffer.guess_segment_properties()
    # As the passages are tagged.
    buffer.language = "ko"
    if reached is not None:
        mapped = False

        def collect(message):
            nonlocal mapped
            # Until GSUB starts, the buffer holds code points rather than glyphs.
            mapped = mapped or message.startswith("start table GSUB")
            if mapped:
                reached.update(info.codepoint for info in buffer.glyph_infos)
            return True

        buffer.set_message_func(collect)
    hb.shape(font, buffer, {})
    run = [(info.codepoint, info.cluster, pos.x_advance, pos.x_offset, pos.y_offset) for info, pos in zip(buffer.glyph_infos, buffer.glyph_positions)]
    if reached is not None:
        reached.update(glyph for glyph, *_ in run)
    return run


def rename(font):
    """No name the font presents may be a Reserved Font Name: the name table's and, in a CFF font, its own."""
    name = font["name"]
    copyright = name.getDebugName(0)
    name.names = [record for record in name.names if record.nameID in (0, 2, 5)]
    for name_id, value in {0: f"{copyright} {CREDIT}", 1: FAMILY, 3: POSTSCRIPT, 4: FAMILY, 6: POSTSCRIPT, 10: CREDIT, 13: LICENSE, 14: LICENSE_URL}.items():
        name.setName(value, name_id, 3, 1, 0x409)
    names = [(record.nameID, record.toUnicode()) for record in name.names if record.nameID not in (0, 10)]
    if "CFF " in font:
        cff = font["CFF "].cff
        cff.fontNames = [POSTSCRIPT]
        top = cff.topDictIndex[0]
        top.FullName = top.FamilyName = FAMILY
        for fd in getattr(top, "FDArray", []):
            fd.FontName = POSTSCRIPT
        names += [("CFF", value) for value in [*cff.fontNames, top.FullName, top.FamilyName]]
    reserved = [f"{where}: {value}" for where, value in names if any(word in value.lower() for word in RESERVED)]
    if reserved:
        raise SystemExit(f"a Reserved Font Name is still in the font's names: {reserved}")
    # OFL fonts may be embedded and installed freely.
    font["OS/2"].fsType = 0


def verify(subset_data, kept, full_order, runs):
    """Shapes every text with the subset: each must give the full font's glyphs (compared by name), clusters and positions."""
    font = TTFont(io.BytesIO(subset_data))
    font.flavor = None
    plain = io.BytesIO()
    font.save(plain)
    small = shaper(plain.getvalue())
    for text, expected in runs:
        got = [(kept[glyph], *rest) for glyph, *rest in shape(small, text)]
        if got != [(full_order[glyph], *rest) for glyph, *rest in expected]:
            raise SystemExit(f"{text[:40]!r}: the subset shapes it differently from the full font")
    print(f"HarfBuzz: all {len(runs):,} texts (precomposed and decomposed) shape to the same glyph runs as in the full font")


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--source", help="a local NanumBarunGothic-YetHangul.otf instead of the download")
    parser.add_argument("--text", action="append", default=[], help="a text file to cover, like a work's passages (repeatable)")
    parser.add_argument("--all-syllables", action="store_true", help="keep all 11,172 modern syllables")
    parser.add_argument("--out", default=str(OUT))
    args = parser.parse_args()

    texts, works = book_texts()
    texts += [Path(file).read_text(encoding="utf-8") for file in args.text]
    if args.all_syllables:
        texts.append("".join(map(chr, range(SYLLABLES[0], SYLLABLES[1] + 1))))
    texts = forms(texts)

    data = source_font(args.source)
    full = shaper(data)
    reached = set()
    runs = [(text, shape(full, text, reached)) for text in texts]
    font = TTFont(io.BytesIO(data))
    full_order = font.getGlyphOrder()
    if 0 in {glyph for _, run in runs for glyph, *_ in run}:
        raise SystemExit("the full font has no glyph for a character the works use")

    unicodes = codepoints(texts)
    options = subset.Options()
    options.layout_features = FEATURES
    options.layout_closure = False
    # HarfBuzz kerns Hangul with the legacy kern table (the GPOS kern feature is only for Latin).
    options.legacy_kern = True
    options.hinting = False
    # Plain charstrings compress better in WOFF2 than subroutines do (56 KB instead of 61).
    options.desubroutinize = True
    options.glyph_names = False
    options.drop_tables += ["FFTM"]
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=unicodes, glyphs=[full_order[glyph] for glyph in reached])
    subsetter.subset(font)
    # The glyphs kept bring along any code points mapped to them (private-use ones): the cmap keeps only the texts'.
    wanted = set(unicodes)
    for table in font["cmap"].tables:
        if table.format != 14:
            table.cmap = {cp: glyph for cp, glyph in table.cmap.items() if cp in wanted}
    rename(font)
    # The source's timestamps stay, so the same input gives the same file.
    font.recalcTimestamp = False
    font.flavor = "woff2"
    kept = font.getGlyphOrder()
    out = io.BytesIO()
    font.save(out)
    data = out.getvalue()
    verify(data, kept, full_order, runs)
    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(data)
    cmap = font.getBestCmap()
    covered = "".join(chr(cp) for cp in sorted(cmap))
    meta = {"source": f"{SOURCE_URL} ({SOURCE_MEMBER})", "works": works, "characters": covered}
    out_path.with_suffix(".json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    print(f"{out_path}: {len(data):,} bytes, {len(cmap):,} characters, {len(kept):,} glyphs")


if __name__ == "__main__":
    main()

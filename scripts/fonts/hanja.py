#!/usr/bin/env python3
"""Builds the fallbacks for the characters the app's web fonts lack: Han characters and CJK symbols above all, and the
odd punctuation mark, accented Greek letter or symbol. There are two, one for each font stack of src/styles/theme.css:

- "Chrono Hanja", for all text but Japanese. The app sets Latin in Allo and Korean in Noto Sans KR from
  @fontsource-variable/noto-sans-kr: Unicode-range slices of Google Fonts' Noto Sans KR that hold the KS X 1001 Hanja.
  Variant forms (国 髙 徃 為) and rarer characters, common in the 漢文 works, fall outside them, as do marks such as
  ‧ ․ ∼ in Korean prose and the accented Greek beside the plain Greek of the slices;
- "Chrono Kanji", for Japanese text, which has a stack of its own so that its kanji take Japanese forms: Latin in Allo
  (through "Allo Latin", an alias that draws nothing else) and the rest in Noto Sans JP from
  @fontsource-variable/noto-sans-jp, whose slices hold the kana and the JIS kanji. Rarer kanji fall outside them.

A browser would draw what falls outside from whatever system font has it, in another design and weight. Each fallback
draws it from the first of its sources that has it, in the same or a matching sans design, keeping the wght axis where
the source has one (any other axis, such as Noto Sans' width, is pinned at its default):

- the full Noto Sans KR, or Noto Sans JP, variable font (google/fonts at a pinned commit);
- Noto Sans CJK KR, or JP (the variable OTF of notofonts/noto-cjk at a pinned commit, in Korean or Japanese forms);
- for Chrono Hanja, Source Sans 3, the design Noto Sans KR's Latin and Greek follow;
- Noto Sans, Noto Sans Math and Noto Sans Symbols (google/fonts at a pinned commit), for the rest. Noto Sans Math has
  no wght axis, so what it draws (∼ ⋅) keeps its one weight;
- Plangothic P1 (the Plangothic Project's release V2.9.5795), a companion to Source Han Sans, Noto Sans CJK's design,
  that draws every Han character of the CJK extensions from B on: the rarest variants of the 漢文 works (𠕅 𤨏 𨘢).
  It has one weight, like Noto Sans Math, and Mainland Chinese forms, the only ones it has, so it comes last, and the
  Latin, Greek and symbols it also has are left to the others.

The sources differ in outline format (TrueType and CFF2) and axes, so each is its own file under one family. A fallback
covers the characters its text uses and no web font before it draws: neither Allo (in the Japanese stack, only the
Latin "Allo Latin" takes from it), first in every font stack, nor a fontsource slice (a slice draws what its
unicode-range lists and its cmap has). Chrono Kanji's text is that of the Japanese works (their passages, in
public/books/*.json, and their catalog entries), the Japanese strings of src/i18n/strings.ts (its dictionary and its
label in the language menu) and the marks the interface sources draw whatever the language (· … ← →). Chrono Hanja's is
all the rest: the other works and every interface source (src, not tests). The sources' comments never reach a page, so
they are left out. Hangul jamo are the Old Hangul font's, combining marks are drawn with their base letter, format
controls not at all, and right-to-left scripts (a Hebrew or Arabic word in a PEP) by the system's fonts for them, as
joining needs layout rules the subsets drop; none of them is looked for.

The works in Latin script (LATIN_LANGUAGES: English, Spanish, German, French and the rest) set their text in Allo, which
has every letter of the modern languages but not those of medieval and early printed texts: the e with cedilla, r
rotunda, Tironian et, yogh and the Latin abbreviation signs (ȩ ꝛ ⁊ ȝ ꝯ ꝑ), punctuation such as ‛ ‟ ⸗, and the small
letters and other marks printed over a letter (combining U+0364–036F, U+1DC0–1DFF, the double acute U+030B, and the
comma above right U+0315, an early print's sign for -er over a d). Of those such a work uses, Chrono Hanja draws the
ones Noto Sans KR's slices lack too (they have ― and ⁂) from Noto Sans before any other source, even where the full
Noto Sans KR or Source Sans 3 has one, so that a medieval word takes all its rarer letters from one design, and from
the one source with all of them. Those combining marks are looked for when such a work uses one, as Allo has none of
them to draw over a letter; the corpus test src/data/latin-fonts.test.ts checks that every character of those works
has a font. It writes to src/assets/fonts, for Chrono Hanja (and the same with "kanji" for Chrono Kanji):

- hanja.woff2 (from Noto Sans KR), hanja-cjk.woff2 (Noto Sans CJK KR), hanja-latin.woff2 (Source Sans 3),
  hanja-sans.woff2 (Noto Sans), hanja-math.woff2 (Noto Sans Math), hanja-symbols.woff2 (Noto Sans Symbols) and
  hanja-ext.woff2 (Plangothic P1), each only if one of its characters is wanted;
- hanja.css, their @font-face rules, each with a unicode-range of exactly its characters, so a file downloads
  only when one of them is on screen (src/styles/theme.css imports it and lists "Chrono Hanja" after Noto Sans KR,
  and "Chrono Kanji" after Noto Sans JP). The URLs end in ?no-inline, or Vite would inline the files under 4 KB into
  the app's stylesheet, which every page loads. Every rule declares the weights 100 to 900, even a static font's: a
  browser picks a family's faces by weight before it looks at unicode-range, so a face declaring another weight
  would be passed over;
- hanja.json, the characters each file covers and those no source has, which the corpus tests check the books
  against;
- OFL-hanja.txt, the copyright notice of each source used and the licence they share.

All of them are under the SIL Open Font License 1.1 (Noto Sans KR and Noto Sans CJK KR with the same Adobe copyright,
whose notice is google/fonts' ofl/notosanskr/OFL.txt at the pinned commit, and Noto Sans JP and Noto Sans CJK JP
likewise with ofl/notosansjp/OFL.txt; noto-cjk's own licence file has no notice. Plangothic's licence file has none
either, so its notice is the font's own copyright record). The licences reserve "Source", "Plangothic" and "遍黑", and
Noto is Google's trademark, so the subsets are renamed and none of these names identifies them; the copyright and
description (name IDs 0 and 10) credit the sources. No GSUB or GPOS rule changes these characters in Korean or Japanese
text, so the subsets keep none; HarfBuzz checks that each character, shaped as text in its fallback's language, gets the
full font's glyph and advance at weights 100, 400, 700 and 900.

Rerun it after a work is (re)built or the interface strings change, so new characters are covered:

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
# Allo's upright and obliques have the same cmap.
ALLO = ROOT / "node_modules/allo-font/fonts/webfonts/AlloVariable.woff2"
# Declares "Allo Latin", the alias of Allo the Japanese stack sets Latin in.
THEME = ROOT / "src/styles/theme.css"
STRINGS = ROOT / "src/i18n/strings.ts"
# Holds the entries of public/books/manifest.json again, so they are read once, from there, by language.
CATALOG = ROOT / "src/data/catalog.ts"

LICENSE = "This Font Software is licensed under the SIL Open Font License, Version 1.1. This license is available with a FAQ at: https://openfontlicense.org"
LICENSE_URL = "https://openfontlicense.org"
# The licences' Reserved Font Names (Plangothic's also in its Japanese name) and Google's trademark: only the copyright
# and description records may carry them.
RESERVED = re.compile(r"\bSource\b|Noto|Plangothic|遍黑|プランゴシック", re.IGNORECASE)
# The Japanese strings of src/i18n/strings.ts: its dictionary (const ja … };) and its label in the language menu, which
# the menu sets in the Japanese stack in every interface.
JAPANESE_STRINGS = re.compile(r'^(?:export )?const ja\b.*?^\};$|\{ *id: "ja", *label: "[^"]*" *\}', re.MULTILINE | re.DOTALL)
# The comments of an interface source, which never reach a page: /* */ (JSX's {/* */} among them) and a // comment on a
# line of its own, as every one in src is. A // after code is left alone, because in JSX text (the header's
# CHRONO // TEXT) it is text. String and template literals are matched whole (the first group, which stays), so that a
# // or /* inside one, as in a glob or a URL, starts no comment.
SCRIPT_COMMENTS = re.compile(r'''("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|^[ \t]*//[^\n]*|/\*.*?\*/''', re.MULTILINE | re.DOTALL)
HTML_COMMENTS = re.compile(r"<!--.*?-->", re.DOTALL)


@dataclass
class Download:
    url: str
    sha256: str
    cache: str  # the file, in .cache/web/fonts


@dataclass
class Source:
    # Names the subset: <stem>-<part>.woff2 (<stem>.woff2 for a fallback's first source, whose part is ""), and
    # <Family><Part> in its PostScript names.
    part: str
    font: Download
    licence: Download  # its OFL.txt
    family: str  # as the credit names it
    names: list  # its family names (localised ones too), which become the fallback's
    postscript: str  # the start of its PostScript names, which becomes the fallback's with the part after it
    notice: str = ""  # the copyright notice, where the licence file has none of its own


@dataclass
class Fallback:
    family: str
    japanese: bool  # whether it is for the Japanese text, or for all the rest
    fontsource: Path  # the package of the slices the stack lists before it
    sources: list
    header: str  # the comment its CSS starts with

    @property
    def stem(self):
        """Its files' names: hanja.css, hanja-cjk.woff2 and so on."""
        return self.family.split()[-1].lower()

    @property
    def language(self):
        """The language HarfBuzz shapes its characters in."""
        return "ja" if self.japanese else "ko"

    def file(self, source):
        return f"{self.stem}-{source.part.lower()}.woff2" if source.part else f"{self.stem}.woff2"

    def renames(self, source):
        """(source name, fallback name) pairs for the name table."""
        return [(name, self.family) for name in source.names] + [(source.postscript, self.family.replace(" ", "") + source.part)]


# The google/fonts commit the later sources are pinned to, the one that added Noto Sans 2.015 (a variable font).
GOOGLE_FONTS = "https://raw.githubusercontent.com/google/fonts/2984c575fdce412ee02b2baaba67672b9a9434d8/ofl"
# The google/fonts commit Noto Sans KR and Noto Sans JP are pinned to.
GOOGLE_FONTS_CJK = "https://raw.githubusercontent.com/google/fonts/4efc2774c63917927efe769ca845def6bd6debae/ofl"
NOTO_CJK = "https://raw.githubusercontent.com/notofonts/noto-cjk/165c01b46ea533872e002e0785ff17e44f6d97d8/Sans/Variable/OTF"
PLANGOTHIC = "https://github.com/Fitzgerald-Porthmouth-Koenigsegg/Plangothic_Project"
# Noto Sans KR and Noto Sans CJK KR have the same Adobe copyright and licence, as have Noto Sans JP and Noto Sans CJK JP
# (the two OFL.txt files are the same).
ADOBE_KR = Download(
    f"{GOOGLE_FONTS_CJK}/notosanskr/OFL.txt",
    "1c05c68c34f9708415aada51f17e1b0092d2cea709bf4a94cd38114f9e73d7d9",
    "OFL-notosanskr-4efc2774c63917927efe769ca845def6bd6debae.txt",
)
ADOBE_JP = Download(
    f"{GOOGLE_FONTS_CJK}/notosansjp/OFL.txt",
    "1c05c68c34f9708415aada51f17e1b0092d2cea709bf4a94cd38114f9e73d7d9",
    "OFL-notosansjp-4efc2774c63917927efe769ca845def6bd6debae.txt",
)
# The sources both fallbacks end with.
NOTO_SANS = Source(
    "Sans",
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
    ["Noto Sans"],
    "NotoSans",
)
NOTO_SANS_MATH = Source(
    "Math",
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
    ["Noto Sans Math"],
    "NotoSansMath",
)
NOTO_SANS_SYMBOLS = Source(
    "Symbols",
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
    ["Noto Sans Symbols"],
    "NotoSansSymbols",
)
PLANGOTHIC_P1 = Source(
    "Ext",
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
    ["Plangothic P1", "プランゴシックP1", "遍黑體P1", "遍黑体P1"],
    "PlangothicP1",
    # The font's copyright record, and the names the project's README reserves.
    f"Copyright (c) 2024 by Fitzgerald P. Köeingsegg. All rights reserved. Reserved Font Names: \"Plangothic\" and \"遍黑\" ({PLANGOTHIC}).",
)
FALLBACKS = [
    Fallback(
        "Chrono Hanja",
        False,
        ROOT / "node_modules/@fontsource-variable/noto-sans-kr",
        [
            Source(
                "",
                Download(
                    f"{GOOGLE_FONTS_CJK}/notosanskr/NotoSansKR%5Bwght%5D.ttf",
                    "194018e6b2b293a7964f037b25c0249ce1418bc9ab3c971060a03aa57861e252",
                    "NotoSansKR[wght]-4efc2774c63917927efe769ca845def6bd6debae.ttf",
                ),
                ADOBE_KR,
                "Noto Sans KR (google/fonts)",
                ["Noto Sans KR"],
                "NotoSansKR",
            ),
            Source(
                "CJK",
                Download(
                    f"{NOTO_CJK}/NotoSansCJKkr-VF.otf",
                    "828d8415c3e601d1b7b94c2a86f8609ce4f78abebb92773724f3f004269059e8",
                    "NotoSansCJKkr-VF-165c01b46ea533872e002e0785ff17e44f6d97d8.otf",
                ),
                ADOBE_KR,
                "Noto Sans CJK KR (notofonts/noto-cjk)",
                ["Noto Sans CJK KR"],
                "NotoSansCJKkr",
            ),
            Source(
                "Latin",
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
                ["Source Sans 3"],
                "SourceSans3",
            ),
            NOTO_SANS,
            NOTO_SANS_MATH,
            NOTO_SANS_SYMBOLS,
            PLANGOTHIC_P1,
        ],
        "/* Generated by scripts/fonts/hanja.py: Chrono Hanja, the Han characters, CJK symbols and other marks the books\n"
        "   and the interface use that neither Allo nor Noto Sans KR's slices draw. Each file downloads only when one of its\n"
        "   characters is on screen. */\n",
    ),
    Fallback(
        "Chrono Kanji",
        True,
        ROOT / "node_modules/@fontsource-variable/noto-sans-jp",
        [
            Source(
                "",
                Download(
                    f"{GOOGLE_FONTS_CJK}/notosansjp/NotoSansJP%5Bwght%5D.ttf",
                    "c2f3b4d463500a2ddcd3849cded1fceeb9fd6d1c32e6cbecd568453ba50fc68f",
                    "NotoSansJP[wght]-4efc2774c63917927efe769ca845def6bd6debae.ttf",
                ),
                ADOBE_JP,
                "Noto Sans JP (google/fonts)",
                ["Noto Sans JP"],
                "NotoSansJP",
            ),
            Source(
                "CJK",
                Download(
                    f"{NOTO_CJK}/NotoSansCJKjp-VF.otf",
                    "ab2728702f90d2ae900309f299dc3c2b075010888a1a8a67fbd5b4c6aff713a0",
                    "NotoSansCJKjp-VF-165c01b46ea533872e002e0785ff17e44f6d97d8.otf",
                ),
                ADOBE_JP,
                "Noto Sans CJK JP (notofonts/noto-cjk)",
                ["Noto Sans CJK JP"],
                "NotoSansCJKjp",
            ),
            NOTO_SANS,
            NOTO_SANS_MATH,
            NOTO_SANS_SYMBOLS,
            PLANGOTHIC_P1,
        ],
        "/* Generated by scripts/fonts/hanja.py: Chrono Kanji, the kanji, CJK symbols and other marks the Japanese books\n"
        "   and interface use that neither Allo's Latin nor Noto Sans JP's slices draw. Each file downloads only when one of\n"
        "   its characters is on screen. */\n",
    ),
]

# Hangul jamo, which only the Old Hangul works use, in their own font.
JAMO = [(0x1100, 0x11FF), (0xA960, 0xA97F), (0xD7B0, 0xD7FF)]
WEIGHTS = [100, 400, 700, 900]

# The languages of the catalog (Language in src/data/types.ts) written in Latin script, whose works take the Latin
# characters Allo lacks from Noto Sans first. src/data/latin-fonts.test.ts reads this list, LATIN_BLOCKS and
# MEDIEVAL_MARKS from here (keep them literals), and checks that every language of the catalog is either in this list
# or known to be in another script.
LATIN_LANGUAGES = {"en", "fr", "de", "es", "it", "cs", "pl"}
# The Latin characters such a work takes from Noto Sans first: the blocks of the script's letters and of its texts'
# punctuation. Superscript digits and letterlike symbols (ⁿ ℌ) are math more than letters, and the ligatures of
# Alphabetic Presentation Forms (ﬁ) typesetting, so they keep the sources' order.
LATIN_BLOCKS = [
    (0x00A0, 0x024F),  # Latin-1 Supplement, Latin Extended-A and B (ȩ ǣ ǫ ȝ Ʒ)
    (0x0250, 0x02FF),  # IPA Extensions, Spacing Modifier Letters (the ʳ and ˡ of a French "1ᵉʳ" or "Mˡˡᵉ")
    (0x1D00, 0x1DBF),  # Phonetic Extensions and their Supplement (ᵉ ᵐ ᵹ)
    (0x1E00, 0x1EFF),  # Latin Extended Additional
    (0x2000, 0x206F),  # General Punctuation (⁊ ‛ ‟)
    (0x2C60, 0x2C7F),  # Latin Extended-C
    (0x2E00, 0x2E7F),  # Supplemental Punctuation (⸗)
    (0xA720, 0xA7FF),  # Latin Extended-D (ꝛ ꝯ ꝑ ꝓ ꝗ ꝙ ꝰ)
    (0xAB30, 0xAB6F),  # Latin Extended-E
]
# The combining marks of medieval and early printed Latin that Allo lacks, which such a work's text keeps as its source
# prints them (Old French, Middle High German and Early New High German texts): the double acute, the comma above right
# (U+0315, the sign for -er over a d in Luther's September Testament), the small letters printed over a letter
# (U+0364–036F, the e, o and u over a vowel among them) and the Combining Diacritical Marks Supplement (U+1DC0–1DFF, the
# r rotunda and s over a letter, the us and ur signs). Any other combining mark is drawn with its base letter, as in the
# other works. They are written as code points here, as a mark alone in a comment would sit on the character before it.
MEDIEVAL_MARKS = [(0x030B, 0x030B), (0x0315, 0x0315), (0x035C, 0x0362), (0x0364, 0x036F), (0x1DC0, 0x1DFF)]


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


def language(work, catalog):
    """A work's language: the catalog's, or for a book built without the catalog (--no-catalog), its module's folder."""
    if work in catalog:
        return catalog[work]
    modules = list((ROOT / "scripts/works").glob(f"*/{work}.mjs"))
    if len(modules) != 1:
        raise SystemExit(f"public/books/{work}.json: neither the catalog nor a module in scripts/works gives its language; rebuild the catalog")
    return modules[0].parent.name


def page_text(path):
    """An interface source without its comments: what of it can reach a page."""
    text = path.read_text(encoding="utf-8")
    if path.suffix == ".html":
        return HTML_COMMENTS.sub("", text)
    return SCRIPT_COMMENTS.sub(lambda match: match.group(1) or "", text)


def stack_text(japanese):
    """The text set in the Japanese stack (the Japanese works and interface strings, and the marks every interface
    draws), or all the rest: the books and their catalog entries, and the interface sources (their comments left
    out). Each comes as (language, text): its work's language, or None for an interface source."""
    entries = json.loads((ROOT / "public/books/manifest.json").read_text(encoding="utf-8"))
    catalog = {entry["id"]: entry["language"] for entry in entries}
    for entry in entries:
        if (entry["language"] == "ja") == japanese:
            yield from ((entry["language"], text) for text in strings(entry))
    for path in sorted((ROOT / "public/books").glob("*.json")):
        work = language(path.stem, catalog) if path.name != "manifest.json" else None
        if work and (work == "ja") == japanese:
            yield from ((work, text) for text in strings(json.loads(path.read_text(encoding="utf-8"))))
    for path in [*(ROOT / "src").rglob("*.ts"), *(ROOT / "src").rglob("*.tsx"), ROOT / "index.html"]:
        if ".test." in path.name or path == CATALOG:
            continue
        text = page_text(path)
        own = "".join(match.group() for match in JAPANESE_STRINGS.finditer(text)) if path == STRINGS else ""
        rest = JAPANESE_STRINGS.sub("", text) if path == STRINGS else text
        if japanese:
            yield None, own
            # The components' own marks (the · between author and year, the … of a placeholder) show in Japanese too.
            yield None, "".join(ch for ch in rest if unicodedata.category(ch)[0] in "PS")
        else:
            yield None, rest


def in_ranges(cp, ranges):
    return any(lo <= cp <= hi for lo, hi in ranges)


def used(fallback):
    """The characters of the fallback's text that a font must draw, and those of them that are the Latin of a work in
    Latin script (LATIN_BLOCKS and MEDIEVAL_MARKS), which Noto Sans draws first. A font must draw every non-ASCII
    character but the Hangul jamo, combining marks (drawn in their base letter's font, but for the medieval marks of a
    Latin-script work, which Allo has none of), format controls (drawn as nothing) and right-to-left letters and digits
    (left to the system's fonts for their script: Arabic joining needs the layout rules a subset drops)."""
    chars, latin_text = set(), set()
    for work, text in stack_text(fallback.japanese):
        chars.update(text)
        if work in LATIN_LANGUAGES:
            latin_text.update(text)
    latin = {cp for cp in map(ord, latin_text) if in_ranges(cp, LATIN_BLOCKS) or in_ranges(cp, MEDIEVAL_MARKS)}
    drawn = sorted(
        cp for cp in map(ord, chars)
        if cp > 0x7F
        and (unicodedata.category(chr(cp))[0] not in "MC" or (cp in latin and in_ranges(cp, MEDIEVAL_MARKS)))
        and unicodedata.bidirectional(chr(cp)) not in ("R", "AL", "AN")
        and not in_ranges(cp, JAMO)
    )
    return drawn, latin


def code_points(ranges):
    """The code points a CSS unicode-range lists."""
    listed = set()
    for part in ranges.split(","):
        lo, _, hi = part.strip().removeprefix("U+").partition("-")
        listed.update(range(int(lo, 16), int(hi or lo, 16) + 1))
    return listed


def web_fonts_cover(fallback):
    """The code points a web font draws before the fallback: Allo's (in the Japanese stack, those in the unicode-range
    of "Allo Latin" in src/styles/theme.css), and those of the fontsource slices (each slice's unicode-range that its
    cmap has)."""
    covered = set(TTFont(ALLO).getBestCmap())
    if fallback.japanese:
        alias = re.search(r'font-family: "Allo Latin";[^}]*?unicode-range: ([^;]+);', THEME.read_text(encoding="utf-8"))
        if not alias:
            raise SystemExit(f'{THEME}: no "Allo Latin" @font-face with a unicode-range')
        covered &= code_points(alias.group(1))
    css = (fallback.fontsource / "index.css").read_text(encoding="utf-8")
    for file, ranges in re.findall(r"src: url\(\./files/([^)]+)\)[^;]*;\s*unicode-range: ([^;]+);", css):
        covered |= code_points(ranges) & set(TTFont(fallback.fontsource / "files" / file).getBestCmap())
    return covered


def rename(font, source, fallback):
    """Renames the subset: the source's names become the fallback's, and only IDs 0 and 10 credit the source."""
    name = font["name"]
    copyright = name.getDebugName(0)
    credit = f"{fallback.family} is a subset of {source.family}, renamed as the licence requires."
    # The trademark notice (ID 7) is for the name the subset no longer has.
    name.names = [record for record in name.names if record.nameID != 7]
    for record in name.names:
        if record.nameID != 0:
            value = record.toUnicode()
            for old, new in fallback.renames(source):
                value = value.replace(old, new)
            record.string = value
    for name_id, value in {0: f"{copyright} {credit}", 3: name.getDebugName(6), 10: credit, 13: LICENSE, 14: LICENSE_URL}.items():
        name.setName(value, name_id, 3, 1, 0x409)
    reserved = [f"{record.nameID}: {record.toUnicode()}" for record in name.names if record.nameID not in (0, 10) and RESERVED.search(record.toUnicode())]
    if reserved:
        raise SystemExit(f"{fallback.file(source)}: a reserved name is still in the font's names: {reserved}")
    # OFL fonts may be embedded and installed freely.
    font["OS/2"].fsType = 0


def shaper(data, weight):
    font = hb.Font(hb.Face(hb.Blob(data)))
    font.set_variations({"wght": weight})
    return font


def shape(font, text, language):
    buffer = hb.Buffer()
    buffer.add_str(text)
    buffer.guess_segment_properties()
    buffer.language = language
    hb.shape(font, buffer, {})
    return [(info.codepoint, pos.x_advance, pos.x_offset, pos.y_offset) for info, pos in zip(buffer.glyph_infos, buffer.glyph_positions)]


def verify(full_data, full_order, subset_data, kept, chars, language):
    """Shapes each character as text in `language` in both fonts at several weights: the same glyph (by name) and
    position."""
    font = TTFont(io.BytesIO(subset_data))
    font.flavor = None
    plain = io.BytesIO()
    font.save(plain)
    for weight in WEIGHTS:
        full, small = shaper(full_data, weight), shaper(plain.getvalue(), weight)
        for cp in chars:
            expected = [(full_order[glyph], *rest) for glyph, *rest in shape(full, chr(cp), language)]
            if [(kept[glyph], *rest) for glyph, *rest in shape(small, chr(cp), language)] != expected or expected[0][0] == ".notdef":
                raise SystemExit(f"{chr(cp)} U+{cp:04X} at weight {weight}: the subset draws it differently from the full font")


def licence(sources):
    """The OFL-*.txt file: the copyright notices of the sources, then the licence text they share (the same in each
    OFL.txt but for line breaks and the address of the FAQ)."""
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


def choose_sources(fallback, wanted, latin):
    """Each wanted character's source: the first of the fallback's sources that has it, Noto Sans first for the Latin
    of a Latin-script work. Characters no source has are left out."""
    cmaps = [(source, set(TTFont(io.BytesIO(download(source.font))).getBestCmap())) for source in fallback.sources]
    latin_order = sorted(cmaps, key=lambda pair: pair[0] is not NOTO_SANS)
    chosen = {}
    for cp in wanted:
        for source, cmap in latin_order if cp in latin else cmaps:
            if cp in cmap:
                chosen[cp] = source
                break
    return chosen


def build(fallback):
    """Writes the fallback's subsets, its CSS and JSON, and their licence."""
    covered = web_fonts_cover(fallback)
    drawn, latin = used(fallback)
    wanted = [cp for cp in drawn if cp not in covered]
    print(f"{fallback.family}: {len(wanted):,} characters its text uses are in no web font before it")
    chosen = choose_sources(fallback, wanted, latin)
    rules, characters, sources, shipped = [], {}, {}, []
    for source in fallback.sources:
        data = download(source.font)
        font = TTFont(io.BytesIO(data))
        full_order = font.getGlyphOrder()
        chars = [cp for cp in wanted if chosen.get(cp) is source]
        file = fallback.file(source)
        out_path = OUT / file
        if not chars:
            out_path.unlink(missing_ok=True)
            continue
        options = subset.Options()
        # No GSUB or GPOS rule applies to these characters in the fallback's language (verify() checks it).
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
        rename(font, source, fallback)
        # The source's timestamps stay, so the same input gives the same file.
        font.recalcTimestamp = False
        font.flavor = "woff2"
        kept = font.getGlyphOrder()
        out = io.BytesIO()
        font.save(out)
        verify(data, full_order, out.getvalue(), kept, chars, fallback.language)
        out_path.write_bytes(out.getvalue())
        characters[file] = "".join(map(chr, chars))
        sources[file] = source.font.url
        shipped.append(source)
        rules.append(
            "@font-face {\n"
            f'  font-family: "{fallback.family}";\n'
            "  font-style: normal;\n"
            "  font-weight: 100 900;\n"
            "  font-display: swap;\n"
            f'  src: url("./{file}?no-inline") format("woff2");\n'
            f"  unicode-range: {unicode_range(chars)};\n"
            "}\n"
        )
        print(f"{out_path}: {len(out.getvalue()):,} bytes, {len(chars):,} characters from {source.family}; each shapes as in the full font at weights {', '.join(map(str, WEIGHTS))}")
    (OUT / f"{fallback.stem}.css").write_text(fallback.header + "\n".join(rules), encoding="utf-8", newline="\n")
    missing = [cp for cp in wanted if cp not in chosen]
    meta = {"sources": sources, "characters": characters, "missing": "".join(map(chr, missing))}
    (OUT / f"{fallback.stem}.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    # With no subset, there is no font to license.
    if shipped:
        (OUT / f"OFL-{fallback.stem}.txt").write_text(licence(shipped), encoding="utf-8", newline="\n")
    else:
        (OUT / f"OFL-{fallback.stem}.txt").unlink(missing_ok=True)
    if missing:
        print(f"In no source ({len(missing)}): {' '.join(f'{chr(cp)} U+{cp:04X}' for cp in missing)}")


def main():
    # The list of missing characters must print on any console.
    sys.stdout.reconfigure(errors="backslashreplace")
    for fallback in FALLBACKS:
        build(fallback)


if __name__ == "__main__":
    main()

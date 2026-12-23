#!/usr/bin/env python3
"""Reads scanned pages with Surya and writes each source as one plain-text file with a page map.

A source is a PDF, a folder of page images or a ZIP of them (archive.org's *_jp2.zip). Its pages are rendered twice,
at 96 DPI for Surya's layout pass and line detector and at --dpi (192 by default) for its recogniser, as Surya's own
command line does. Both are first whitened in grey: the levels are stretched so that everything lighter than a point a
third of the way from Otsu's threshold (between ink and paper) to the paper's median turns white. Old paper shows the
facing page through it, and without this the line detector stretches short lines (verse) across the show-through and
the recogniser reads words into it. The layout pass returns blocks (text, section header, page header, footnote,
picture...) in reading order, which is what keeps a two-column page in order: every detected line goes to the block it
overlaps most, the blocks follow the layout's order and the lines in a block go top to bottom.

What Surya returns for a page is kept under OUT/<source>/pages/<n>.json, written as soon as the page is read, so a run
that stops picks up at the first page without one; the text is then put together again from those files alone, and a
rerun with every page read does not load Surya at all. Putting it together:

- Furniture goes. Lines the layout calls a page header or footer, at the page's top or foot, are dropped, and so are
  lines of a page's first and last rows that hold a page number or a running head (the same words, numbers aside, at
  the top of at least a quarter of the pages) when white space sets the row apart, a printer's signature mark (A 2,
  Bb iij) or a catchword (a lone word at the right of a column's foot that the text after it begins with). Rules and
  ornaments (lines without a letter or digit), the text of pictures and figures and lines the recogniser read in a
  loop (a run of words five times over) go too.
- Footnotes go to the page map, not the text, and their calls (a superscript or a bracketed number matching a note on
  the page) leave the text. A note is what the layout calls a footnote, and, in a source where it found any, also a
  run of lines in smaller type at the foot of a page, set apart by white space (a note running on from the page before
  has no call to tell it by).
- Lines are joined. A line that ends in a hyphen with a lower-case word on the next line loses the hyphen; a full line
  runs on into the next with a space, across columns and pages too. A paragraph breaks (a blank line) where a line ends
  short of its column, where the next one is indented (or, in a block set with hanging indents, outdented), at a gap
  wider than a line and around section headers. Three or more short lines in a row (verse, lists of names) keep their
  line breaks, but for an indented one, which starts a paragraph. A break after a line that ends without a stop,
  before one that starts in lower case, is taken for a wrap.
- Blank pages and pages of nothing but furniture add no text, and neither does a page whose lines were read with a
  median confidence under 0.85 (a manuscript facsimile, a plate), which the page map marks illegible, or one left
  unread by --skip-unlettered. Text runs on over such pages.

OUT/<source>/text.txt is UTF-8 with LF line ends. OUT/<source>/pages.json maps every page to the span of text.txt it
gave (code point offsets, end exclusive), its printed number where one was dropped, its footnotes and the furniture
dropped from it, and, to be looked at, any line that sat across two side-by-side blocks (two columns run together) and
any kept line holding a character no Spanish text should (another script, a symbol). Characters are kept as Surya read
them (long s, old abbreviations), in Unicode NFC.

Run it with the Python of the OCR environment (see README.md):

    .cache/ocr/venv/Scripts/python.exe scripts/ocr/ocr.py --out .cache/ocr/out/cortes .cache/ocr/dl/cortes/*.pdf
    .cache/ocr/venv/Scripts/python.exe scripts/ocr/ocr.py --out .cache/ocr/out --ppi 400 --pages 41-43 book_jp2.zip

Surya's checkpoints are read from .cache/ocr/models unless MODEL_CACHE_DIR says otherwise.
"""

import argparse
import glob
import html
import io
import json
import os
import re
import statistics
import sys
import time
import unicodedata
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
os.environ.setdefault("MODEL_CACHE_DIR", str(ROOT / ".cache" / "ocr" / "models"))
os.environ.setdefault("DISABLE_TQDM", "true")

LAYOUT_DPI = 96
IMAGE_SUFFIXES = {".jp2", ".jpg", ".jpeg", ".png", ".tif", ".tiff", ".webp"}
HEADINGS = {"SectionHeader"}
# Measured in line heights: a line is short when it stops this far before its column's right edge, indented when it
# starts this far in from the left one, and a gap this wide between two lines of a column breaks the paragraph.
SHORT = 1.5
INDENT = 0.8
GAP = 1.0
# A run of short lines this long is set line by line (verse, lists) rather than being paragraph ends.
VERSE_RUN = 3
# Footnotes the layout missed are set smaller than this share of the page's usual line height.
SMALL_TYPE = 0.8
# A page whose lines the recogniser reads with a median confidence below this is not print it can read (a manuscript
# facsimile, a plate) and gives no text.
LEGIBLE = 0.85
HYPHENS = "-\u2010\u00ad\u00ac"
DASHES = "\u2014\u2013"
STOPS = ".:;!?)]\u00bb\u201d\"'\u2026"
ROMAN = re.compile(r"^[ivxlcdmj]+$", re.I)
SIGNATURE = re.compile(r"^(?:[A-Z]{1,3}\s*(?:\d{1,2}|[ivxj]{1,5})|[A-Z])\.?$")
# The call a footnote begins with: a superscript, a bracketed number or asterisk, or a dagger, at the start of a line
# or after a space (two short notes may share a line), or a bare number at the start of a line.
NOTE_MARK = re.compile(r"(?:^|(?<=\s))(?:<sup>\s*([^<\s]{1,4})\s*</sup>|\(\s*(\d{1,3}|\*)\s*\)|([*\u2020\u2021]+))"
                       r"\s*(?=\S)|^\s*(\d{1,3})\s")


def page_numbers(spec, count):
    """The 1-based page numbers a --pages spec ("5-8,12") names, or every page."""
    if not spec:
        return list(range(1, count + 1))
    pages = set()
    for part in spec.split(","):
        first, _, last = part.strip().partition("-")
        pages.update(range(int(first), int(last or first) + 1))
    if min(pages) < 1 or max(pages) > count:
        raise SystemExit(f"--pages {spec}: the source has {count} pages")
    return sorted(pages)


class Source:
    """The pages of a PDF, an image folder or an image ZIP, rendered at a given DPI."""

    def __init__(self, path, ppi):
        self.path = Path(path)
        self.ppi = ppi
        self.pdf = self.zip = None
        if self.path.is_dir():
            self.name = self.path.name
            self.files = sorted(p for p in self.path.iterdir() if p.suffix.lower() in IMAGE_SUFFIXES)
            self.count = len(self.files)
        elif zipfile.is_zipfile(self.path):
            self.name = self.path.stem
            self.zip = zipfile.ZipFile(self.path)
            self.files = sorted(n for n in self.zip.namelist() if Path(n).suffix.lower() in IMAGE_SUFFIXES)
            self.count = len(self.files)
        else:
            import pypdfium2

            self.name = self.path.stem
            self.pdf = pypdfium2.PdfDocument(str(self.path))
            self.count = len(self.pdf)
        if not self.count:
            raise SystemExit(f"{self.path}: no pages")

    def letters(self, page):
        """How many letters the PDF's own text layer holds on page `page` (1-based), or None for an image source."""
        if self.pdf is None:
            return None
        layer = self.pdf[page - 1].get_textpage()
        return sum(c.isalpha() for c in layer.get_text_bounded())

    def render(self, page, dpis):
        """Page `page` (1-based) as one RGB image per DPI in `dpis`."""
        from PIL import Image

        if self.pdf is not None:
            pdf_page = self.pdf[page - 1]
            return [pdf_page.render(scale=dpi / 72, draw_annots=False).to_pil().convert("RGB") for dpi in dpis]
        name = self.files[page - 1]
        image = Image.open(io.BytesIO(self.zip.read(name)) if self.zip else name).convert("RGB")
        out = []
        for dpi in dpis:
            size = (max(1, round(image.width * dpi / self.ppi)), max(1, round(image.height * dpi / self.ppi)))
            out.append(image.resize(size, Image.LANCZOS) if size != image.size else image)
        return out


def whiten(image):
    """The page in grey with the paper, and anything as light as the show-through of the facing page, made white."""
    import numpy as np
    from PIL import Image

    grey = np.asarray(image.convert("L"))
    p = np.bincount(grey.ravel(), minlength=256) / grey.size
    levels = np.arange(256)
    w = np.cumsum(p)
    mu = np.cumsum(p * levels)
    with np.errstate(divide="ignore", invalid="ignore"):
        between = np.nan_to_num((mu[-1] * w - mu) ** 2 / (w * (1 - w)))
    threshold = int(np.argmax(between))
    paper = float(np.median(grey[grey >= threshold])) if (grey >= threshold).any() else 255.0
    white = max(threshold + (paper - threshold) / 3, 1.0)
    out = np.clip(grey.astype(np.float32) * (255.0 / white), 0, 255).astype(np.uint8)
    return Image.fromarray(out).convert("RGB")


class Reader:
    """Surya's layout pass, line detector and recogniser, loaded once for every source of a run."""

    def __init__(self, batch):
        import torch
        from surya.detection import DetectionPredictor
        from surya.foundation import FoundationPredictor
        from surya.layout import LayoutPredictor
        from surya.recognition import RecognitionPredictor
        from surya.settings import settings

        if not torch.cuda.is_available():
            print("warning: no CUDA device; Surya will run on the CPU, far more slowly", file=sys.stderr)
        self.batch = batch
        self.layout = LayoutPredictor(FoundationPredictor(checkpoint=settings.LAYOUT_MODEL_CHECKPOINT))
        self.detector = DetectionPredictor()
        self.recogniser = RecognitionPredictor(FoundationPredictor())

    def read(self, low, high):
        """Layout blocks and text lines for each page, as plain dicts in the coordinates of the low-resolution image."""
        layouts = self.layout(low, batch_size=len(low))
        results = self.recogniser(
            low,
            det_predictor=self.detector,
            highres_images=high,
            detection_batch_size=len(low),
            recognition_batch_size=self.batch,
            math_mode=False,
            drop_repeated_text=True,
        )
        return [
            {
                "size": layout.image_bbox[2:],
                "blocks": [
                    {"label": b.label, "position": b.position, "bbox": rounded(b.bbox), "confidence": b.confidence}
                    for b in layout.bboxes
                ],
                "lines": [
                    {"text": line.text, "bbox": rounded(line.bbox), "confidence": line.confidence}
                    for line in result.text_lines
                ],
            }
            for layout, result in zip(layouts, results)
        ]


def rounded(box):
    return [round(v, 1) for v in box]


def versions():
    from importlib.metadata import version

    import torch

    return {"surya-ocr": version("surya-ocr"), "torch": torch.__version__, "transformers": version("transformers")}


def write_json(path, data):
    """Writes through a temporary file, so a run killed mid-write never leaves a page that looks read."""
    tmp = path.with_name(path.name + ".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    os.replace(tmp, path)


def read_pages(source, out, numbers, args, reader):
    """Reads every page in `numbers` that has no saved result yet; returns the Reader, loaded if any page needed it."""
    todo = [n for n in numbers if not (out / "pages" / f"{n:04d}.json").exists()]
    if not todo:
        return reader
    if reader is None:
        reader = Reader(args.batch)
    meta = {**versions(), "dpi": args.dpi, "layout_dpi": LAYOUT_DPI, "whitened": not args.no_whiten}
    started = time.time()
    for i in range(0, len(todo), args.chunk):
        chunk = todo[i:i + args.chunk]
        t0 = time.time()
        rendered = [source.render(n, (LAYOUT_DPI, args.dpi)) for n in chunk]
        if not args.no_whiten:
            rendered = [[whiten(image) for image in pair] for pair in rendered]
        try:
            pages = reader.read([r[0] for r in rendered], [r[1] for r in rendered])
        except RuntimeError as error:
            # A crowded page can outgrow a small card's memory when read with others; read the chunk page by page.
            if "out of memory" not in str(error).lower() or len(chunk) == 1:
                raise
            import torch

            torch.cuda.empty_cache()
            pages = [reader.read([low], [high])[0] for low, high in rendered]
        seconds = (time.time() - t0) / len(chunk)
        for n, page in zip(chunk, pages):
            write_json(out / "pages" / f"{n:04d}.json", {"page": n, **page, "seconds": round(seconds, 2), **meta})
        done = i + len(chunk)
        rate = (time.time() - started) / done
        print(f"{source.name}: {done}/{len(todo)} pages, {rate:.1f} s a page, "
              f"{rate * (len(todo) - done) / 60:.0f} min left", flush=True)
    return reader


# Putting the text together.

def clean(text):
    """A recognised line as plain text: Surya's inline HTML (bold, italics, superscripts) and entities resolved."""
    text = re.sub(r"<br\s*/?>", " ", text)
    text = html.unescape(re.sub(r"<[^>]+>", "", text))
    return re.sub(r"\s+", " ", unicodedata.normalize("NFC", text)).strip()


def fold(text):
    """Lower case without accents, long s as s: for comparing running heads and catchwords."""
    text = unicodedata.normalize("NFD", text.replace("\u017f", "s").lower())
    return "".join(c for c in text if not unicodedata.combining(c))


def head_key(text):
    """The words of a line with numbers and punctuation taken out, folded."""
    return " ".join(re.sub(r"[\W\d_]+", " ", fold(text)).split())


def is_page_number(text):
    bare = re.sub(r"[\s\[\]().,_\u2014\u2013-]", "", text)
    return bool(bare) and (bare.isdigit() or (len(bare) <= 8 and bool(ROMAN.match(bare))))


def overlap(a, b):
    w = min(a[2], b[2]) - max(a[0], b[0])
    h = min(a[3], b[3]) - max(a[1], b[1])
    return w * h if w > 0 and h > 0 else 0.0


def area(box):
    return max(box[2] - box[0], 0.1) * max(box[3] - box[1], 0.1)


def distance(a, b):
    dx = max(a[0] - b[2], b[0] - a[2], 0)
    dy = max(a[1] - b[3], b[1] - a[3], 0)
    return dx * dx + dy * dy


def side_by_side(a, b):
    return min(a[2], b[2]) - max(a[0], b[0]) < 0.5 * min(a[2] - a[0], b[2] - b[0])


def centre(line):
    return (line["box"][1] + line["box"][3]) / 2


def height(line):
    return line["box"][3] - line["box"][1]


def layout_lines(page):
    """The page's lines in reading order, each with its block's place and label; a row split in two is rejoined."""
    blocks = sorted(page["blocks"], key=lambda b: b["position"])
    lines, straddling = [], []
    for raw in page["lines"]:
        if not clean(raw["text"]):
            continue
        box = raw["bbox"]
        shares = [overlap(box, b["bbox"]) / area(box) for b in blocks]
        if not blocks:
            k = -1
        elif max(shares) > 0.3:
            k = max(range(len(blocks)), key=shares.__getitem__)
            held = [blocks[j]["bbox"] for j, s in enumerate(shares) if s > 0.25]
            if any(side_by_side(a, b) for n, a in enumerate(held) for b in held[n + 1:]):
                straddling.append(clean(raw["text"]))
        else:
            k = min(range(len(blocks)), key=lambda j: distance(box, blocks[j]["bbox"]))
        lines.append({"raw": raw["text"], "box": list(box), "block": k,
                      "label": blocks[k]["label"] if k >= 0 else "Text"})
    if not lines:
        return [], straddling
    typical = statistics.median(height(l) for l in lines)
    ordered = []
    for k in sorted({l["block"] for l in lines}):
        rows = []
        for line in sorted((l for l in lines if l["block"] == k), key=centre):
            if rows and abs(centre(line) - centre(rows[-1][0])) < 0.5 * typical:
                rows[-1].append(line)
            else:
                rows.append([line])
        for row in rows:
            row.sort(key=lambda l: l["box"][0])
            box = [min(l["box"][0] for l in row), min(l["box"][1] for l in row),
                   max(l["box"][2] for l in row), max(l["box"][3] for l in row)]
            raw = " ".join(l["raw"] for l in row)
            ordered.append({**row[0], "raw": raw, "text": clean(raw), "box": box})
    return ordered, straddling


def outer_rows(lines, typical):
    """The page's first and last rows of lines, each with whether white space sets it apart from the rest."""
    def row(sign):
        edge = min(lines, key=lambda l: sign * centre(l))
        members = [l for l in lines if abs(centre(l) - centre(edge)) < 0.6 * typical]
        rest = [l for l in lines if l not in members]
        if not rest:
            return members, True
        if sign > 0:
            gap = min(l["box"][1] for l in rest) - max(l["box"][3] for l in members)
        else:
            gap = min(l["box"][1] for l in members) - max(l["box"][3] for l in rest)
        return members, gap > 0.6 * typical

    top, top_apart = row(1)
    foot, foot_apart = row(-1)
    return top, top_apart, [l for l in foot if l not in top], foot_apart


def find_footnotes(pages):
    """Labels as footnotes the runs of small type at the foot of a page, in a source the layout found footnotes in."""
    if not any(l["label"] == "Footnote" for page in pages for l in page["lines"]):
        return
    for page in pages:
        body = [l for l in page["lines"] if l["label"] not in ("PageHeader", "PageFooter", "Footnote")
                and not is_page_number(l["text"]) and not SIGNATURE.match(l["text"])
                and any(c.isalnum() for c in l["text"])]
        if len(body) < 4:
            continue
        typical = page["height"]
        run = []
        for line in sorted(body, key=lambda l: -l["box"][3]):
            if height(line) >= SMALL_TYPE * typical:
                break
            run.append(line)
        above = [l for l in body if l not in run]
        if not run or not above or len(run) == len(body):
            continue
        gap = min(l["box"][1] for l in run) - max(l["box"][3] for l in above)
        if gap > 0.8 * typical and any(len(l["text"].split()) >= 3 for l in run):
            for line in run:
                line["label"] = "Footnote"


def strip_furniture(pages):
    """Marks each line that is not part of the text with the reason ("running head", "footnote"...) under "drop"."""
    counts = {}
    for page in pages:
        top, apart = page["rows"][:2]
        for key in {head_key(l["text"]) for l in top} if apart else ():
            counts[key] = counts.get(key, 0) + 1
    heads = {k for k, n in counts.items() if k and n >= max(2, len(pages) / 4)}
    for page in pages:
        top, top_apart, foot, foot_apart = page["rows"]
        size_h = page["size"][1]
        for line in page["lines"]:
            label = line["label"]
            if label in ("PageHeader", "PageFooter"):
                if line in top or line in foot or line["box"][3] < 0.15 * size_h or line["box"][1] > 0.85 * size_h:
                    line["drop"] = "page number" if is_page_number(line["text"]) else label
                else:
                    line["label"] = "Text"
            elif label in ("Footnote", "Picture", "Figure"):
                line["drop"] = label.lower()
            elif not any(c.isalnum() for c in line["text"]):
                line["drop"] = "rule"
            elif loops(line["text"]):
                line["drop"] = "repetition"
        for line in top if top_apart else ():
            if is_page_number(line["text"]):
                line["drop"] = "page number"
            elif head_key(line["text"]) in heads:
                line["drop"] = "running head"
        # A bare number at the foot is the page number when set apart on a page with none at the head, and otherwise a
        # sheet number like the Diario de Sesiones' (its pages are numbered at the head).
        numbered = any(l.get("drop") == "page number" for l in top)
        for line in foot:
            line["foot"] = True
            if is_page_number(line["text"]):
                line["drop"] = "page number" if foot_apart and not numbered else "signature"
            elif SIGNATURE.match(line["text"]):
                line["drop"] = "signature"
        numbers = [re.sub(r"[\W_]", "", l["text"]) for l in top + foot if l.get("drop") == "page number"]
        # A page number read into the running head ("NUMERO 49 1399") stands first or last in it.
        for line in (l for l in top if l.get("drop") == "running head"):
            m = re.match(r"\s*(\d+)\b", line["text"]) or re.search(r"\b(\d+)\s*$", line["text"])
            if m:
                numbers.append(m.group(1))
        if numbers:
            page["label"] = numbers[0]


def loops(text):
    """Whether a run of one to four words comes five times in a row: the recogniser caught in a loop."""
    words = text.split()
    for size in range(1, 5):
        for i in range(len(words) - 5 * size + 1):
            if all(words[i + k * size:i + (k + 1) * size] == words[i:i + size] for k in range(1, 5)):
                return True
    return False


def odd(text):
    """Whether a line holds a character a Spanish text of any age should not: another script, an emoji, a box."""
    return any(not (ord(c) < 0x250 or 0x1E00 <= ord(c) < 0x1F00 or 0x2000 <= ord(c) < 0x2070) for c in text)


def take_notes(page):
    """The page's footnotes as text, and its body lines with the calls to them taken out."""
    notes, marks = [], set()
    for line in (l for l in page["lines"] if l.get("drop") == "footnote"):
        raw = plain_but_sup(line["raw"])
        cuts = list(NOTE_MARK.finditer(raw))
        pieces = [(None, raw[:cuts[0].start()] if cuts else raw)]
        for m, after in zip(cuts, cuts[1:] + [None]):
            pieces.append((next(g for g in m.groups() if g), raw[m.start():after.start() if after else len(raw)]))
        for mark, piece in pieces:
            text = clean(piece)
            if mark:
                marks.add(mark)
            if not text:
                continue
            if mark or not notes:
                notes.append(text)
            else:
                notes[-1] = join(notes[-1], text, "wrap")
    for line in (l for l in page["lines"] if not l.get("drop")):
        raw = plain_but_sup(line["raw"])
        for mark in marks:
            raw = re.sub(r"<sup>\s*" + re.escape(mark) + r"\s*</sup>", "", raw)
            raw = re.sub(r"\s?\(\s*" + re.escape(mark) + r"\s*\)", "", raw)
        if raw != plain_but_sup(line["raw"]):
            line["text"] = clean(raw)
    return notes


def plain_but_sup(raw):
    """A line's HTML with every tag but superscripts taken out (a note's call may be set in bold)."""
    return re.sub(r"</?(?!sup\b)[a-z]+[^>]*>", "", raw)


def columns(lines, typical):
    """The column each of a page's kept lines sits in, as a key shared by the lines of one column.

    Columns are found from the layout's blocks rather than from gaps in x, which a skewed scan closes: blocks of three
    lines or more go together when they overlap and are of a like width (so a heading over two columns joins neither),
    and a smaller block joins the narrowest such column it lies within. A block of three lines or more spans from where
    most of its lines start to where the longest fifth end, so that a line run across two columns does not widen it.
    """
    blocks = {}
    for line in lines:
        blocks.setdefault(line["block"], []).append(line)
    extent = {}
    for k, ls in blocks.items():
        rights = sorted(l["box"][2] for l in ls)
        if len(ls) >= 3:
            extent[k] = (statistics.median(l["box"][0] for l in ls), rights[int(0.8 * (len(rights) - 1))])
        else:
            extent[k] = (min(l["box"][0] for l in ls), rights[-1])
    parent = {k: k for k in blocks}

    def root(k):
        while parent[k] != k:
            k = parent[k]
        return k

    big = [k for k, ls in blocks.items() if len(ls) >= 3]
    for n, a in enumerate(big):
        for b in big[n + 1:]:
            (a0, a1), (b0, b1) = extent[a], extent[b]
            narrow, wide = sorted((a1 - a0, b1 - b0))
            if min(a1, b1) - max(a0, b0) > 0.5 * narrow and narrow > 0.6 * wide:
                parent[root(a)] = root(b)
    spans = {}
    for k in big:
        x0, x1 = spans.get(root(k), extent[k])
        spans[root(k)] = (min(x0, extent[k][0]), max(x1, extent[k][1]))
    for k in blocks:
        if k in big:
            continue
        x0, x1 = extent[k]
        homes = [c for c, (c0, c1) in spans.items() if c0 - typical <= x0 and x1 <= c1 + typical]
        if homes:
            parent[k] = min(homes, key=lambda c: spans[c][1] - spans[c][0])
    return {id(l): root(l["block"]) for l in lines}


def measure(pages):
    """Marks each kept line as short, indented or outdented against its column and block.

    A column's left edge is where most of its lines start and its right edge where the longest fifth end. A block of
    three lines or more is measured against where most of its own lines start, so that a block set with hanging indents
    (the Diario de Sesiones' summaries) reads its outdented first lines as the paragraph starts.
    """
    widths, columns_by_page = [], []
    for page in pages:
        kept = [l for l in page["lines"] if not l.get("drop")]
        keys = columns(kept, page["height"])
        groups = {}
        for line in kept:
            groups.setdefault(keys[id(line)], []).append(line)
        for key, members in groups.items():
            rights = sorted(l["box"][2] for l in members)
            left = statistics.median(l["box"][0] for l in members)
            right = rights[int(0.8 * (len(rights) - 1))]
            groups[key] = {"lines": members, "left": left, "right": right}
            if len(members) >= 5:
                widths.append(right - left)
        columns_by_page.append(groups)
    # A page of verse has no full line to measure its column by, so a column much narrower than the source's full one
    # (the widest tenth of its columns) is taken at that width.
    full = sorted(widths)[round(0.9 * (len(widths) - 1))] if widths else 0
    for page, groups in zip(pages, columns_by_page):
        h = page["height"]
        starts = {}
        for column in groups.values():
            for line in column["lines"]:
                starts.setdefault(line["block"], []).append(line["box"][0])
        for key, column in groups.items():
            right = column["right"]
            if right - column["left"] < 0.85 * full:
                right = column["left"] + full
            for line in column["lines"]:
                own = starts[line["block"]]
                left = statistics.median(own) if len(own) >= 3 else column["left"]
                line["indented"] = line["box"][0] - left > INDENT * h
                line["outdented"] = left - line["box"][0] > INDENT * h
                line["short"] = line["box"][2] < right - SHORT * h
                line["right_half"] = line["box"][0] > (column["left"] + right) / 2
                line["column"] = (page["page"], key)
                line["page"], line["height"] = page["page"], h


def drop_catchwords(stream):
    """Takes out each catchword: a lone word at the right of a column's foot that the next column begins with."""
    kept = []
    for n, line in enumerate(stream):
        word = head_key(line["text"])
        following = head_key(stream[n + 1]["text"].split()[0]) if n + 1 < len(stream) else ""
        if line.get("foot") and line["right_half"] and " " not in line["text"] and word and \
                following.startswith(word) and stream[n + 1]["column"] != line["column"]:
            line["drop"] = "catchword"
        else:
            kept.append(line)
    return kept


def ends_in_hyphen(text):
    return len(text) > 1 and text[-1] in HYPHENS and text[-2].isalpha()


def starts_lower(text):
    m = re.match(r"[\W\d_]*?([^\W\d_])", text)
    return bool(m) and m.group(1).islower()


def join(a, b, kind):
    """Text `a` followed by line `b` across a wrap, a line break or a paragraph break."""
    if kind == "line":
        return a + "\n" + b
    if kind == "para":
        return a + "\n\n" + b
    if ends_in_hyphen(a) and starts_lower(b):
        return a[:-1] + b
    # A dash, or a hyphen after a stop (the Diario de Sesiones' ".-" between items), runs straight on.
    if a[-1] in HYPHENS or a[-1] in DASHES:
        return a + b
    return a + " " + b


def boundary(a, b, runs, read):
    """How line `a` and the line `b` after it join: "wrap", "line" or "para".

    Text runs on over pages that gave none (blank, illegible), but not over pages left out of the run (`read` holds
    the pages put together).
    """
    if a["label"] in HEADINGS or b["label"] in HEADINGS:
        return "wrap" if a["block"] == b["block"] and a["page"] == b["page"] else "para"
    if any(n not in read for n in range(a["page"] + 1, b["page"])):
        return "para"
    stacked = a["page"] == b["page"] and min(a["box"][2], b["box"][2]) > max(a["box"][0], b["box"][0])
    if stacked and b["box"][1] - a["box"][3] > GAP * b["height"]:
        kind = "para"
    elif a["short"]:
        # Verse sits at its block's left edge, with at most the first line of a stanza indented; an indented short
        # line after a short one is a paragraph of its own ("El Sr. PRESIDENTE: La tiene S. S.", a line of dialogue).
        kind = "line" if min(runs[id(a)], runs[id(b)]) >= VERSE_RUN and not b["indented"] else "para"
    elif b["indented"] or b["outdented"]:
        kind = "para"
    else:
        kind = "wrap"
    if kind == "para" and (ends_in_hyphen(a["text"]) or a["text"][-1] not in STOPS) and starts_lower(b["text"]):
        return "wrap"
    return kind


def short_runs(stream):
    """For each line, the length of the run of short lines it belongs to (0 for a full line).

    A run goes on across blocks and pages, as a stanza can break over a page; white space between stanzas still breaks
    the paragraph (see boundary).
    """
    runs, n = {}, 0
    while n < len(stream):
        m = n + 1
        if stream[n]["short"]:
            while m < len(stream) and stream[m]["short"] and stream[m]["label"] == stream[m - 1]["label"]:
                m += 1
        for line in stream[n:m]:
            runs[id(line)] = m - n if line["short"] else 0
        n = m
    return runs


def assemble(pages):
    """The source's text and its page map, from the saved page results."""
    for page in pages:
        page["confidence"] = statistics.median(l["confidence"] for l in page["lines"]) if page["lines"] else 1.0
        if page["confidence"] < LEGIBLE:
            page["lines"] = []
        page["lines"], page["straddling"] = layout_lines(page)
        page["height"] = statistics.median(height(l) for l in page["lines"]) if page["lines"] else 0
        page["rows"] = outer_rows(page["lines"], page["height"]) if page["lines"] else ([], False, [], False)
    find_footnotes(pages)
    strip_furniture(pages)
    for page in pages:
        page["notes"] = take_notes(page)
    measure(pages)
    stream = drop_catchwords([l for page in pages for l in page["lines"] if not l.get("drop")])
    runs = short_runs(stream)
    read = {page["page"] for page in pages}
    text, spans = "", {}
    for n, line in enumerate(stream):
        text = join(text, line["text"], boundary(stream[n - 1], line, runs, read)) if n else line["text"]
        start = len(text) - len(line["text"])
        if line["page"] not in spans and n:
            # Joining across a hyphen took the previous page's last character.
            previous = spans[stream[n - 1]["page"]]
            previous[1] = min(previous[1], start)
        spans.setdefault(line["page"], [start, 0])[1] = len(text)
    page_map = []
    for page in pages:
        entry = {"page": page["page"]}
        if "label" in page:
            entry["label"] = page["label"]
        if page["page"] in spans:
            entry["start"], entry["end"] = spans[page["page"]]
        elif "skipped" in page:
            entry["skipped"] = page["skipped"]
        elif page["confidence"] < LEGIBLE:
            entry["illegible"] = round(page["confidence"], 3)
        else:
            entry["blank"] = True
        if page["notes"]:
            entry["notes"] = page["notes"]
        dropped = [{"text": l["text"], "why": l["drop"]} for l in page["lines"]
                   if l.get("drop") and l["drop"] != "footnote"]
        if dropped:
            entry["dropped"] = dropped
        if page["straddling"]:
            entry["straddling"] = page["straddling"]
        strange = [l["text"] for l in page["lines"] if not l.get("drop") and odd(l["text"])]
        if strange:
            entry["odd"] = strange
        page_map.append(entry)
    return text + "\n", page_map


def main():
    parser = argparse.ArgumentParser(description="Read scanned pages with Surya into one text file per source.")
    parser.add_argument("sources", nargs="+", help="PDFs, image folders or image ZIPs (wildcards allowed)")
    parser.add_argument("--out", required=True, help="output folder; each source gets OUT/<its name>/")
    parser.add_argument("--pages", help="1-based pages to read and put together, as 5-8,12 (default: all)")
    parser.add_argument("--ppi", type=int, default=300, help="resolution of the scans in an image source")
    parser.add_argument("--dpi", type=int, default=192, help="resolution the recogniser reads at")
    parser.add_argument("--batch", type=int, default=64, help="lines the recogniser reads at once")
    parser.add_argument("--chunk", type=int, default=2, help="pages read together")
    parser.add_argument("--no-whiten", action="store_true", help="read the pages as rendered")
    parser.add_argument("--skip-unlettered", type=int, default=0, metavar="N",
                        help="leave out PDF pages whose own text layer holds fewer than N letters (plates, facsimiles)")
    args = parser.parse_args()
    reader = None
    # PowerShell and cmd hand wildcards over as they are.
    paths = [p for a in args.sources for p in (sorted(glob.glob(a)) if any(c in a for c in "*?[") else [a])]
    for path in paths:
        source = Source(path, args.ppi)
        out = Path(args.out) / source.name
        (out / "pages").mkdir(parents=True, exist_ok=True)
        numbers = page_numbers(args.pages, source.count)
        # A scan's own text layer finds next to nothing on a manuscript facsimile or a plate, which Surya would spend
        # many times a printed page's time misreading (the 1873 Teresa sets two facsimile pages after every two).
        skipped = {}
        if args.skip_unlettered and source.pdf is not None:
            skipped = {n: c for n in numbers if (c := source.letters(n)) < args.skip_unlettered}
        reader = read_pages(source, out, [n for n in numbers if n not in skipped], args, reader)
        pages = [
            {"page": n, "skipped": skipped[n], "size": [0, 0], "blocks": [], "lines": []} if n in skipped
            else json.loads((out / "pages" / f"{n:04d}.json").read_text(encoding="utf-8"))
            for n in numbers
        ]
        text, page_map = assemble(pages)
        (out / "text.txt").write_text(text, encoding="utf-8", newline="\n")
        write_json(out / "pages.json", {"source": source.path.name, "pages": page_map})
        blank = sum(1 for p in page_map if p.get("blank"))
        illegible = sum(1 for p in page_map if "illegible" in p)
        print(f"{source.name}: {len(text):,} characters from {len(page_map)} pages "
              f"({blank} blank, {illegible} illegible, {len(skipped)} skipped) -> {out}")


if __name__ == "__main__":
    main()

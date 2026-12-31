#!/usr/bin/env python3
"""Reads scanned pages with Surya (or PaddleOCR-VL) and writes each source as one plain-text file with a page map.

There are three readers (--reader), each with its output root: Surya 0.17.1 runs with the Python of .cache/ocr/venv,
the other two with that of .cache/ocr/s25/venv (README.md, "Readers"; Fraktur is read by ocr_fraktur.py, with Kraken):

- surya-0.17.1: Surya 0.17.1 in this process, on torch, with its layout pass, line detector and recogniser, and the
  text put together from the geometry of its lines (below). The texts vendored so far were read so (.cache/ocr/out/).
- surya-2.5: Surya 2.5's full-page reading, through the surya-ocr 0.24.1 client, from a llama-server that servers.mjs
  started (--server names the file it wrote). Each page comes back as blocks in reading order, each with its layout
  label and its text in HTML (see "Surya 2.5 and Paddle" below).
- paddle-1.8: PaddleOCR-VL 1.8's whole-page reading (its prompt "OCR:") from its own llama-server, the German works'
  second reading: plain text, without labels.

A source is a PDF, a folder of page images or a ZIP of them (archive.org's *_jp2.zip). Page n of a folder whose images
are all named p0001.jpg… is p<n> (run-queue.mjs names the pages it fetches from Commons by the file's page numbers,
which may start at p0006); of any other folder or ZIP, its n-th image in name order.

Surya 0.17.1. A source's pages are rendered twice, at 96 DPI for Surya's layout pass and line detector and at --dpi (192
by default) for its recogniser, as Surya's own command line does. Both are first whitened in grey: the levels are
stretched so that everything lighter than a point a third of the way from Otsu's threshold (between ink and paper) to
the paper's median turns white. Old paper shows the facing page through it, and without this the line detector stretches
short lines (verse) across the show-through and the recogniser reads words into it. The layout pass returns blocks
(text, section header, page header, footnote, picture...) in reading order, which is what keeps a two-column page in
order: every detected line goes to the block it overlaps most, the blocks follow the layout's order and the lines in a
block go top to bottom.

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

Surya 2.5 and Paddle. A PDF page is rendered at the resolution of its own scan (its finest image's, 400 ppi in
archive.org's PDFs, or 300 for a page without one), and an image is sent as it is, neither of them whitened: the client
and the server scale the page to what the model reads. A page whose reading holds U+FFFD (a character the decoding
broke), a block the client could not read, or a reading cut short by the token cap, fails: its reading is kept as
pages/<n>.failed.json, the other pages are read, and the run ends with an error, so that a run started again reads it
again. So does a page the server left without its answers: the surya-ocr client takes in a request that fails, and
gives back a page whose full-page reading and the layout pass it falls back on both failed as a page with no blocks,
so a page fails where no request came back whole, where its layout pass failed, or where it has no blocks and its
full-page reading failed. A run stops at once when the server no longer answers /health after such a page, or when
UNANSWERED_RUN pages in a row went unanswered. Each page's JSON records the reader, the client's version, the
llama.cpp build, the GGUFs' SHA-256s, the server's slots, the resolution and every request the client made; the page
map marks a page the client read again at a higher temperature (its reading looped) or by blocks after a failed
full-page reading. Putting the text together:

- Surya's page headers and footers are the furniture, its footnotes the notes, and its pictures go; every other block
  is text, a section header a paragraph of its own. A block below the text that begins with a superscript the text
  above calls is a footnote too (the layout labels some of them text). Paddle's text is cut so: its first or last line
  is furniture when it is a page number, a signature mark (foot) or a running head (the same words at the head of a
  quarter of the pages, or a line in capitals with a number at either end), and its notes are the lines at the foot
  from the first that begins with a call made in the text above; its LaTeX calls (\\(^{1}\\)) are read as superscripts.
- The calls to the notes found on a page leave its text, with the space before them; other superscripts stay, as plain
  characters.
- Every paragraph of a block (in Paddle's text, every line) is a paragraph, and every <br> a line break. The last
  paragraph of a page runs on into the first of the next where it ends without a stop or that one begins in lower
  case (most pages break a paragraph, and a German one may go on with a noun); two paragraphs of one page, only where
  both hold (a column broke it). The hyphen of a word broken there goes. Surya leaves none there ("une mé" /
  "chante"), and its halves are one word if the source has it more often than the two as words in a row, but for a
  second half elided before an apostrophe ("il" / "s'est"), which joins only a first half the source has nowhere else
  ("jus" / "qu'ici"). Paddle keeps the hyphen, and its halves are joined by that alone (assemble_served). Where either
  paragraph holds line breaks (verse), they run on with a line break, not a space, and so do two that both hold them
  across a page (verse going on over the page). Section headers never run on.

The page map has the same form whichever the reader.

Run it with the Python of the reader's environment (see README.md):

    .cache/ocr/venv/Scripts/python.exe scripts/ocr/ocr.py --out .cache/ocr/out/cortes .cache/ocr/dl/cortes/*.pdf
    .cache/ocr/venv/Scripts/python.exe scripts/ocr/ocr.py --out .cache/ocr/out --ppi 400 --pages 41-43 book_jp2.zip
    .cache/ocr/s25/venv/Scripts/python.exe scripts/ocr/ocr.py --reader surya-2.5 \\
        --server .cache/ocr/s25/run/surya-2.5.json --out .cache/ocr/out-s25/fr-plays/dom-juan \\
        --pages 70-139 .cache/ocr/dl/fr-plays/uvrescompltesd02moliuoft.pdf

Surya 0.17.1's checkpoints are read from .cache/ocr/models unless MODEL_CACHE_DIR says otherwise.
"""

import argparse
import base64
import glob
import html
import io
import json
import os
import re
import statistics
import sys
import threading
import time
import unicodedata
import urllib.request
import zipfile
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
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
APOSTROPHES = "'\u2019\u02bc"
STOPS = ".:;!?)]\u00bb\u201d\"'\u2026"
ROMAN = re.compile(r"^[ivxlcdmj]+$", re.I)
SIGNATURE = re.compile(r"^(?:[A-Z]{1,3}\s*(?:\d{1,2}|[ivxj]{1,5})|[A-Z])\.?$")
# The call a footnote begins with: a superscript, a bracketed number or asterisk, or a dagger, at the start of a line
# or after a space (two short notes may share a line), or a bare number at the start of a line.
NOTE_MARK = re.compile(r"(?:^|(?<=\s))(?:<sup>\s*([^<\s]{1,4})\s*</sup>|\(\s*(\d{1,3}|\*)\s*\)|([*\u2020\u2021]+))"
                       r"\s*(?=\S)|^\s*(\d{1,3})\s")

READERS = ("surya-0.17.1", "surya-2.5", "paddle-1.8")
# The surya-ocr release each Surya reader is read with; the servers' build and GGUFs are pinned in servers.mjs.
CLIENTS = {"surya-0.17.1": "0.17.1", "surya-2.5": "0.24.1"}
# Surya 2.5's labels for a page's furniture; its other blocks are the text, but for footnotes and pictures.
FURNITURE = {"PageHeader", "PageFooter"}
# The surya-ocr client's prompts for a full-page reading and for the layout pass it falls back on (surya.inference's
# PROMPT_TYPE_HIGH_ACCURACY_BBOX and PROMPT_TYPE_LAYOUT).
FULL_PAGE_PROMPT = "high_accuracy_bbox"
LAYOUT_PROMPT = "layout"
# A served reader whose requests go unanswered on this many pages in a row stops the run.
UNANSWERED_RUN = 4
# A PDF page without an image of its own is rendered at this resolution for Surya 2.5 and Paddle, and no page larger
# than this many pixels (the server reads a page at about 1.7 million).
DEFAULT_PPI = 300
MAX_PIXELS = 40_000_000
PADDLE_PROMPT = "OCR:"
PADDLE_MAX_TOKENS = 8192
# A note's call as Paddle writes it, in LaTeX: \(^{1}\) or $^{1}$.
LATEX_CALL = re.compile(r"\\\(\s*\^\s*\{?\s*([^\s{}\\$]{1,4})\s*\}?\s*\\\)"
                        r"|\$\s*\^\s*\{?\s*([^\s{}\\$]{1,4})\s*\}?\s*\$")
SUP = re.compile(r"<sup>\s*([^<\s]{1,4})\s*</sup>")
# Or as superscript digits.
SUPERSCRIPTS = "\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079"
FROM_SUPERSCRIPT = str.maketrans(SUPERSCRIPTS, "0123456789")
HTML_BLOCKS = {"p", "div", "h1", "h2", "h3", "h4", "h5", "h6", "li", "ul", "ol", "table", "tr", "pre", "blockquote",
               "section", "header", "footer", "caption", "figcaption", "math"}


def page_numbers(spec, source):
    """The 1-based page numbers a --pages spec ("5-8,12") names, or every page the source has."""
    if not spec:
        return source.numbers()
    pages = set()
    for part in spec.split(","):
        first, _, last = part.strip().partition("-")
        pages.update(range(int(first), int(last or first) + 1))
    if min(pages) < 1 or max(pages) > source.count:
        raise SystemExit(f"--pages {spec}: the source has {source.count} pages")
    missing = [n for n in sorted(pages) if not source.has(n)]
    if missing:
        raise SystemExit(f"--pages {spec}: {source.path} has no image of page {missing[0]}"
                         f"{f' (nor of {len(missing) - 1} more)' if len(missing) > 1 else ''}")
    return sorted(pages)


# A folder whose every image is named so (p0006.jpg) holds the pages of those numbers: run-queue.mjs saves the pages
# fetched from Commons by the file's own page numbers, and the Fraktur folders by the PDF's.
NUMBERED_IMAGE = re.compile(r"p(\d{4,})")


class Source:
    """The pages of a PDF, an image folder or an image ZIP, rendered at a given DPI.

    Page n of a ZIP, or of a folder of images named otherwise, is its n-th image in name order; page n of a folder of
    images named p0001.jpg… is p<n>, so that a folder that starts at p0006 (the pages of a Commons file from its sixth)
    or lacks a page keeps every page at its own number."""

    def __init__(self, path, ppi):
        self.path = Path(path)
        self.ppi = ppi
        self.pdf = self.zip = None
        if self.path.is_dir():
            self.name = self.path.name
            files = sorted(p for p in self.path.iterdir() if p.suffix.lower() in IMAGE_SUFFIXES)
            numbered = [NUMBERED_IMAGE.fullmatch(p.stem) for p in files]
            if files and all(numbered):
                self.files = {int(m.group(1)): p for m, p in zip(numbered, files)}
                if len(self.files) < len(files):
                    raise SystemExit(f"{self.path}: two images of one page")
            else:
                self.files = dict(enumerate(files, 1))
            self.count = max(self.files, default=0)
        elif zipfile.is_zipfile(self.path):
            self.name = self.path.stem
            self.zip = zipfile.ZipFile(self.path)
            self.files = dict(enumerate(sorted(n for n in self.zip.namelist()
                                               if Path(n).suffix.lower() in IMAGE_SUFFIXES), 1))
            self.count = len(self.files)
        else:
            import pypdfium2

            self.name = self.path.stem
            self.pdf = pypdfium2.PdfDocument(str(self.path))
            self.count = len(self.pdf)
        if not self.count:
            raise SystemExit(f"{self.path}: no pages")

    def has(self, page):
        """Whether the source holds page `page` (1-based)."""
        return 1 <= page <= self.count if self.pdf is not None else page in self.files

    def numbers(self):
        """Every page the source holds."""
        return list(range(1, self.count + 1)) if self.pdf is not None else sorted(self.files)

    def file(self, page):
        """The image file (or the ZIP's member) of page `page`."""
        if page not in self.files:
            raise SystemExit(f"{self.path}: no image of page {page}")
        return self.files[page]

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
        name = self.file(page)
        image = Image.open(io.BytesIO(self.zip.read(name)) if self.zip else name).convert("RGB")
        out = []
        for dpi in dpis:
            size = (max(1, round(image.width * dpi / self.ppi)), max(1, round(image.height * dpi / self.ppi)))
            out.append(image.resize(size, Image.LANCZOS) if size != image.size else image)
        return out

    def own_scale(self, page):
        """Pixels per point of PDF page `page`'s own scan: its finest image's that covers a quarter of it or more."""
        import pypdfium2.raw as pdfium_c

        pdf_page = self.pdf[page - 1]
        width, height = pdf_page.get_size()
        best = None
        for obj in pdf_page.get_objects(filter=(pdfium_c.FPDF_PAGEOBJ_IMAGE,), max_depth=2):
            px_width = (obj.get_px_size() if hasattr(obj, "get_px_size") else obj.get_size())[0]
            left, bottom, right, top = obj.get_bounds() if hasattr(obj, "get_bounds") else obj.get_pos()
            if right > left and (right - left) * (top - bottom) >= 0.25 * width * height:
                best = max(best or 0, px_width / (right - left))
        return best

    def render_own(self, page, dpi=None):
        """Page `page` as one RGB image at its scan's own resolution (or at `dpi`), and that resolution in ppi."""
        from PIL import Image

        if self.pdf is not None:
            pdf_page = self.pdf[page - 1]
            width, height = pdf_page.get_size()
            scale = dpi / 72 if dpi else self.own_scale(page) or DEFAULT_PPI / 72
            scale = min(scale, (MAX_PIXELS / (width * height)) ** 0.5)
            # pdfium rounds the page's size in pixels up: a hair under the scale keeps a float's error (1536.00006
            # pixels) from adding a row or a column, which would shift the page off its scan's own pixel grid.
            image = pdf_page.render(scale=scale * (1 - 1e-6), draw_annots=False).to_pil().convert("RGB")
            return image, round(scale * 72, 1)
        name = self.file(page)
        image = Image.open(io.BytesIO(self.zip.read(name)) if self.zip else name).convert("RGB")
        if dpi and dpi != self.ppi:
            size = (max(1, round(image.width * dpi / self.ppi)), max(1, round(image.height * dpi / self.ppi)))
            return image.resize(size, Image.LANCZOS), dpi
        return image, self.ppi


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


def check_client(reader):
    """Exits unless this Python has the surya-ocr release the reader is pinned to (Paddle needs none)."""
    from importlib.metadata import PackageNotFoundError, version

    if reader not in CLIENTS:
        return
    try:
        have = version("surya-ocr")
    except PackageNotFoundError:
        have = None
    if have != CLIENTS[reader]:
        venv = ".cache/ocr/venv" if reader == "surya-0.17.1" else ".cache/ocr/s25/venv"
        raise SystemExit(f"{reader} reads with surya-ocr {CLIENTS[reader]} ({venv}); this Python has {have or 'none'}")


def load_server(path, reader):
    """The state servers.mjs wrote for the reader's server, checked against what the server answers."""
    if not path:
        raise SystemExit(f"--reader {reader} needs --server, the file servers.mjs writes "
                         f"(.cache/ocr/s25/run/{reader}.json)")
    if not Path(path).exists():
        raise SystemExit(f"no {path}: start {reader}'s server with node scripts/ocr/servers.mjs start {reader}")
    server = json.loads(Path(path).read_text(encoding="utf-8"))
    if server.get("reader") != reader:
        raise SystemExit(f"{path} is the server of {server.get('reader')}, not of {reader}")
    try:
        with urllib.request.urlopen(server["url"] + "/props", timeout=10) as response:
            props = json.loads(response.read().decode("utf-8"))
    except OSError as error:
        raise SystemExit(f"{reader}'s server at {server['url']} does not answer ({error}); start it with servers.mjs")
    for key, expected in (("build_info", server["build"]), ("model_alias", server["alias"]),
                          ("total_slots", server["parallel"])):
        if props.get(key) != expected:
            raise SystemExit(f"the server at {server['url']} has {key} {props.get(key)!r}, {path} says {expected!r}")
    return server


class Served:
    """A reader whose model a llama-server holds: reads the pages of a chunk at once, one request a page."""

    def __init__(self, server):
        from importlib.metadata import version

        self.server = server
        self.slots = server["parallel"]
        self.meta = {"reader": self.reader, **({"surya-ocr": version("surya-ocr")} if self.reader in CLIENTS else {}),
                     "pillow": version("pillow"), "pypdfium2": version("pypdfium2"), "llama.cpp": server["build"],
                     "gguf": server["gguf"], "slots": server["parallel"], "ctx": server["ctx"], "whitened": False}

    def read(self, images):
        """The readings of `images`, each a dict; a page that could not be read has "error"."""
        def one(image):
            started = time.time()
            try:
                page = self.read_one(image)
            except Exception as error:  # the server gone, say: the caller stops
                page = {"error": f"{type(error).__name__}: {error}"}
            return {"size": list(image.size), **page, "seconds": round(time.time() - started, 2)}

        with ThreadPoolExecutor(max_workers=len(images)) as pool:
            return list(pool.map(one, images))


class Surya25(Served):
    """Surya 2.5's full-page reading through the surya-ocr client (RecognitionPredictor, full_page=True)."""

    reader = "surya-2.5"

    def __init__(self, server):
        super().__init__(server)
        # The client's settings are read from the environment when it is imported: its defaults, but for the server.
        for key in [k for k in os.environ if k.startswith(("SURYA_", "LLAMA_CPP_"))]:
            del os.environ[key]
        os.environ.update({"SURYA_INFERENCE_BACKEND": "llamacpp", "SURYA_INFERENCE_URL": server["url"] + "/v1",
                           "SURYA_INFERENCE_PARALLEL": str(server["parallel"]), "DISABLE_TQDM": "true"})
        from surya.inference import SuryaInferenceManager
        from surya.inference.backends import openai_client
        from surya.recognition import RecognitionPredictor
        from surya.settings import settings

        if settings.SURYA_MODEL_CHECKPOINT != server["alias"] or settings.SURYA_FULLPAGE_REGEN \
                or settings.SURYA_MAX_TOKENS_FULL_PAGE != 12288:
            raise SystemExit("surya-ocr's settings are not its defaults (a local.env?)")
        # Every request the client makes is noted under its item, and handed to the page whose reading made it.
        self.calls = {}
        self.local = threading.local()
        generate_one = openai_client._generate_one

        def noted(item, *args, **kwargs):
            result = generate_one(item, *args, **kwargs)
            call = {"prompt": item.prompt_type, "tokens": result.token_count, "finish": result.finish_reason,
                    "temperature": item.temperature if item.temperature is not None else kwargs.get("temperature")}
            if result.error:
                call["error"] = True
            self.calls.setdefault(id(item), []).append(call)
            return result

        openai_client._generate_one = noted
        self.manager = SuryaInferenceManager(method="llamacpp")
        self.manager.start()
        self.predictor = RecognitionPredictor(_Noting(self))

    def read_one(self, image):
        self.local.calls = calls = []
        try:
            page = self.predictor([image], full_page=True)[0]
        finally:
            self.local.calls = None
        blocks = []
        for b in page.blocks:
            block = {"label": b.label, "raw_label": b.raw_label, "bbox": rounded(b.bbox),
                     "confidence": round(b.confidence, 4), "html": b.html}
            if b.skipped:
                block["skipped"] = True
            if b.error:
                block["error"] = True
            blocks.append(block)
        return {"blocks": blocks, "requests": calls}


class _Noting:
    """The client's inference manager, handing the requests of each call to the page the calling thread reads."""

    def __init__(self, reader):
        self._reader = reader

    def generate(self, batch):
        out = self._reader.manager.generate(batch)
        calls = getattr(self._reader.local, "calls", None)
        for item in batch:
            made = self._reader.calls.pop(id(item), [])
            if calls is not None:
                calls.extend(made)
        return out

    def __getattr__(self, name):
        return getattr(self._reader.manager, name)


class Paddle18(Served):
    """PaddleOCR-VL 1.8's whole-page reading, as its GGUF card says: the page and the prompt "OCR:", temperature 0."""

    reader = "paddle-1.8"

    def read_one(self, image):
        buffer = io.BytesIO()
        image.save(buffer, format="PNG", compress_level=1)
        body = {"model": self.server["alias"], "temperature": 0, "max_tokens": PADDLE_MAX_TOKENS, "messages": [
            {"role": "user", "content": [
                {"type": "image_url",
                 "image_url": {"url": "data:image/png;base64," + base64.b64encode(buffer.getvalue()).decode("ascii")}},
                {"type": "text", "text": PADDLE_PROMPT}]}]}
        request = urllib.request.Request(self.server["url"] + "/v1/chat/completions", data=json.dumps(body).encode(),
                                         headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(request, timeout=900) as response:
            reply = json.loads(response.read().decode("utf-8"))
        choice = reply["choices"][0]
        usage = reply.get("usage") or {}
        return {"text": choice["message"].get("content") or "", "finish": choice.get("finish_reason"),
                "tokens": usage.get("completion_tokens"), "prompt_tokens": usage.get("prompt_tokens")}


def unanswered(page):
    """Why a served page's reading is not whole for want of the server's answers, or None.

    The surya-ocr client takes in every request that fails (it tries each four times) and goes on: a page whose
    full-page reading and the layout pass it falls back on both went unanswered comes back with no blocks, as a blank
    page would, and only its requests tell. A page makes one full-page request and at most one layout request, each
    tried again after a failure, so the last call of each prompt is how it ended."""
    if "error" in page:
        return page["error"]
    if "blocks" not in page:
        return None
    requests = page.get("requests", [])
    last = {call["prompt"]: call for call in requests}
    if not any(call.get("finish") == "stop" for call in requests):
        return "no request of the client's was answered in full"
    if last.get(LAYOUT_PROMPT, {}).get("error"):
        return "the layout pass the client fell back on was not answered"
    if not page["blocks"] and last.get(FULL_PAGE_PROMPT, {}).get("error"):
        return "no blocks, and the full-page reading was not answered"
    return None


def answers(server):
    """Whether the server at server["url"] answers /health."""
    try:
        with urllib.request.urlopen(server["url"] + "/health", timeout=10) as response:
            return response.status == 200
    except OSError:
        return False


def failure(page):
    """Why a served page's reading cannot be kept, or None."""
    why = unanswered(page)
    if why:
        return why
    if "blocks" in page:
        if any(b.get("error") for b in page["blocks"]):
            return "a block the client could not read"
        if any("\ufffd" in b.get("html", "") for b in page["blocks"]):
            return "U+FFFD in the reading"
        return None
    if page.get("finish") != "stop":
        return f"the reading stopped by {page.get('finish')!r}, not at its end"
    if "\ufffd" in page.get("text", ""):
        return "U+FFFD in the reading"
    return None


def read_served(source, out, todo, args, reader):
    """Reads the pages in `todo` with Surya 2.5 or Paddle, as many at once as the server has slots (or --chunk)."""
    if reader is None:
        check_client(args.reader)
        reader = (Surya25 if args.reader == "surya-2.5" else Paddle18)(load_server(args.server, args.reader))
    chunk = args.chunk or reader.slots
    started, failed, quiet = time.time(), [], 0
    for i in range(0, len(todo), chunk):
        part = todo[i:i + chunk]
        rendered = [source.render_own(n, args.dpi) for n in part]
        pages = reader.read([image for image, _ in rendered])
        for n, (_, ppi), page in zip(part, rendered, pages):
            record = {"page": n, **page, "ppi": ppi, **reader.meta}
            why = failure(record)
            path = out / "pages" / f"{n:04d}.json"
            if why:
                write_json(path.with_name(f"{n:04d}.failed.json"), {**record, "failed": why})
                failed.append(n)
                print(f"{source.name}: page {n} failed: {why}", flush=True)
            else:
                write_json(path, record)
                path.with_name(f"{n:04d}.failed.json").unlink(missing_ok=True)
            quiet = quiet + 1 if unanswered(record) else 0
        broken = [n for n, page in zip(part, pages) if "error" in page]
        if broken:
            raise SystemExit(f"{source.name}: stopped at page {broken[0]}, which the server did not read")
        # A server gone (a crash, or stopped) or failing every request would leave every page after it unread: stop.
        if quiet:
            down = not answers(reader.server)
            if down or quiet >= UNANSWERED_RUN:
                state = "does not answer" if down else f"left {quiet} pages in a row unanswered"
                raise SystemExit(f"{source.name}: stopped after page {part[-1]}: the server at {reader.server['url']} "
                                 f"{state}; the pages it left are in {out / 'pages'}/<n>.failed.json")
        done = i + len(part)
        rate = (time.time() - started) / done
        print(f"{source.name}: {done}/{len(todo)} pages, {rate:.1f} s a page, "
              f"{rate * (len(todo) - done) / 60:.0f} min left", flush=True)
    if failed:
        raise SystemExit(f"{source.name}: {len(failed)} page(s) failed ({', '.join(map(str, failed))}); "
                         f"their readings are in {out / 'pages'}/<n>.failed.json")
    return reader


def read_pages(source, out, numbers, args, reader):
    """Reads every page in `numbers` that has no saved result yet; returns the Reader, loaded if any page needed it."""
    todo = [n for n in numbers if not (out / "pages" / f"{n:04d}.json").exists()]
    if not todo:
        return reader
    if args.reader != "surya-0.17.1":
        return read_served(source, out, todo, args, reader)
    if reader is None:
        check_client(args.reader)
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


# Putting together what Surya 2.5 and Paddle read.

class _HtmlText(HTMLParser):
    """Collects a block's HTML as text: a blank line around each paragraph, a line break for <br>, a tab after a
    table cell, and superscripts kept as <sup>…</sup>."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag == "br":
            self.parts.append("\n")
        elif tag in HTML_BLOCKS:
            self.parts.append("\n\n")
        elif tag == "sup":
            self.parts.append("<sup>")

    def handle_endtag(self, tag):
        if tag in HTML_BLOCKS:
            self.parts.append("\n\n")
        elif tag in ("td", "th"):
            self.parts.append("\t")
        elif tag == "sup":
            self.parts.append("</sup>")

    def handle_data(self, data):
        self.parts.append(data)


def html_text(markup):
    """A block's HTML as its paragraphs (separated by a blank line) of lines, in NFC; superscripts as <sup>…</sup>."""
    parser = _HtmlText()
    parser.feed(markup or "")
    parser.close()
    text = re.sub(r"<sup>\s*</sup>", "", "".join(parser.parts))
    paragraphs = []
    for chunk in re.split(r"\n\s*\n", text):
        lines = [re.sub(r"\s+", " ", line).strip() for line in chunk.split("\n")]
        if any(lines):
            paragraphs.append("\n".join(line for line in lines if line))
    return unicodedata.normalize("NFC", "\n\n".join(paragraphs))


def flat(text):
    """Text with its superscripts as plain characters."""
    return re.sub(r"\s+", " ", SUP.sub(r"\1", text).replace("<sup>", "").replace("</sup>", "")).strip()


def numbered_head(text):
    """Whether a line is a running head in capitals with the page number at one end ("ACTE I, SCÈNE II. 63")."""
    plain = flat(text)
    return len(plain.split()) <= 8 and not any(c.islower() for c in plain) and \
        bool(re.match(r"\d+\b", plain) or re.search(r"\b\d+\.?$", plain))


def paddle_heads(pages):
    """The running heads of a source Paddle read: the words of a first line found at the head of a quarter of its
    pages, two at the least."""
    counts = {}
    for page in pages:
        lines = [l.strip() for l in page.get("text", "").split("\n") if l.strip()]
        if lines:
            key = head_key(lines[0])
            counts[key] = counts.get(key, 0) + 1
    return {k for k, n in counts.items() if k and n >= max(2, len(pages) / 4)}


def paddle_blocks(text, heads):
    """Paddle's reading of a page as blocks with Surya's labels: furniture, a block for each line, notes."""
    text = LATEX_CALL.sub(lambda m: f"<sup>{m.group(1) or m.group(2)}</sup>", text.replace("\r\n", "\n"))
    text = re.sub(f"[{SUPERSCRIPTS}]+", lambda m: f"<sup>{m.group().translate(FROM_SUPERSCRIPT)}</sup>", text)
    lines = [re.sub(r"\s+", " ", line).strip() for line in unicodedata.normalize("NFC", text).split("\n")]
    lines = [line for line in lines if line]
    top, foot = [], []
    for _ in range(2):
        if len(lines) > 1 and (is_page_number(flat(lines[0])) or head_key(lines[0]) in heads
                               or (not top and numbered_head(lines[0]))):
            top.append(lines.pop(0))
    for _ in range(2):
        if len(lines) > 1 and (is_page_number(flat(lines[-1])) or SIGNATURE.match(flat(lines[-1]))):
            foot.insert(0, lines.pop())
    notes = len(lines)
    for i, line in enumerate(lines):
        m = re.match(r"<sup>\s*([^<\s]{1,4})\s*</sup>", line)
        if i and m and any(calls(above, m.group(1)) for above in lines[:i]):
            notes = i
            break
    blocks = [{"label": "PageHeader", "text": line} for line in top]
    blocks += [{"label": "Text" if i < notes else "Footnote", "text": line} for i, line in enumerate(lines)]
    blocks += [{"label": "PageFooter", "text": line} for line in foot]
    return blocks


def calls(text, mark):
    """Whether `text` calls note `mark`: a superscript after a word."""
    return bool(re.search(r"[^\s>][ \t]*<sup>\s*" + re.escape(mark) + r"\s*</sup>", text))


def surya_blocks(page):
    """Surya 2.5's reading of a page as blocks: a skipped one (a picture, a figure) labelled a picture."""
    return [{"label": "Picture" if b.get("skipped") else b["label"], "text": html_text(b.get("html", ""))}
            for b in page["blocks"]]


def page_parts(blocks):
    """A page's text as paragraphs ({"text", "heading"}), its notes, the furniture dropped, and its printed number as
    (whether it was found at the foot, the number, its place among the furniture dropped), or None."""
    kinds = []
    for block in blocks:
        if not block["text"]:
            kinds.append(None)
        elif block["label"] == "Picture":
            kinds.append("picture")
        elif block["label"] in FURNITURE:
            kinds.append("furniture")
        elif block["label"] == "Footnote":
            kinds.append("note")
        else:
            kinds.append("body")
    # A footnote the layout took for text, or a note of Paddle's: a block below the text (nothing after it but notes
    # and furniture) that begins with a call the text above it makes.
    for i in reversed(range(len(blocks))):
        if kinds[i] != "body":
            continue
        m = re.match(r"<sup>\s*([^<\s]{1,4})\s*</sup>", blocks[i]["text"])
        if not m or not any(kinds[j] == "body" and calls(blocks[j]["text"], m.group(1)) for j in range(i)):
            break
        kinds[i] = "note"
    notes, marks = [], set()
    for block, kind in zip(blocks, kinds):
        if kind != "note":
            continue
        for line in block["text"].split("\n"):
            cuts = list(NOTE_MARK.finditer(line))
            pieces = [(None, line[:cuts[0].start()] if cuts else line)]
            for m, after in zip(cuts, cuts[1:] + [None]):
                pieces.append((next(g for g in m.groups() if g), line[m.start():after.start() if after else len(line)]))
            for mark, piece in pieces:
                # A note keeps its mark, as Surya 0.17.1's do ("1 La date de ce premier placet…").
                piece = flat(re.sub(r"^\s*<sup>\s*([^<\s]{1,4})\s*</sup>\s*", r"\1 ", piece))
                if mark:
                    marks.add(mark)
                if not piece:
                    continue
                if mark or not notes:
                    notes.append(piece)
                else:
                    notes[-1] = join(notes[-1], piece, "wrap")
    # The page number is the number at the head, alone or at either end of the running head. A page with none there
    # is numbered at the foot (assemble_served checks that number against the heads of the pages nearest), and a
    # number at the foot of a page numbered at its head is a signature mark.
    headed = any(kind == "furniture" and block["label"] == "PageHeader" and is_page_number(flat(block["text"]))
                 for block, kind in zip(blocks, kinds))
    paragraphs, dropped, numbers = [], [], []
    for block, kind in zip(blocks, kinds):
        if kind in ("picture", "furniture"):
            text = flat(block["text"].replace("\n", " "))
            foot = block["label"] != "PageHeader"
            why = "picture" if kind == "picture" else block["label"] if not is_page_number(text) else \
                "signature" if foot and headed else "page number"
            dropped.append({"text": text, "why": why})
            if kind == "furniture" and why != "signature":
                m = re.fullmatch(r"[\W_]*(\d+|[ivxlcdmj]+)[\W_]*", text, re.I) if is_page_number(text) else \
                    re.match(r"\s*(\d+)\b", text) or re.search(r"\b(\d+)\.?\s*$", text)
                if m:
                    numbers.append((foot, m.group(1), len(dropped) - 1))
        elif kind == "body":
            text = block["text"]
            for mark in marks:
                text = re.sub(r"[ \t]*<sup>\s*" + re.escape(mark) + r"\s*</sup>", "", text)
                text = re.sub(r"[ \t]?\(\s*" + re.escape(mark) + r"\s*\)", "", text)
            for paragraph in text.split("\n\n"):
                paragraph = "\n".join(flat(line) for line in paragraph.split("\n") if flat(line))
                if paragraph:
                    paragraphs.append({"text": paragraph, "heading": block["label"] == "SectionHeader"})
    return paragraphs, notes, dropped, min(numbers, key=lambda n: n[0]) if numbers else None


def boundary_served(a, b):
    """How paragraph `a` and the paragraph `b` after it join: "wrap", "line" or "para"."""
    if a["heading"] or b["heading"] or any(n not in a["read"] for n in range(a["page"] + 1, b["page"])):
        return "para"
    verse_a, verse_b = "\n" in a["text"], "\n" in b["text"]
    open_end = ends_in_hyphen(a["text"]) or a["text"][-1] not in STOPS
    if a["page"] != b["page"]:
        if verse_a and verse_b:
            return "line"
        runs_on = open_end or starts_lower(b["text"])
    else:
        runs_on = open_end and starts_lower(b["text"])
    if runs_on:
        return "line" if verse_a or verse_b else "wrap"
    return "para"


def broken_word(a, b, words, pairs):
    """Whether text `a` ends in the first half of a word that `b` begins with the second, its hyphen lost: the
    source has the whole word (`words`) more often than the two halves as words in a row (`pairs`). A second half
    that an apostrophe follows is a word elided before the next ("il" / "s'est", "que" / "l'on"), and makes one word
    only with a first half the source has nowhere else as a word ("jus" / "qu'ici")."""
    x, y = re.search(r"([^\W\d_]+)$", a), re.match(r"([^\W\d_]+)", b)
    if not x or not y or not y.group(1)[0].islower():
        return False
    elided = y.end() < len(b) and b[y.end()] in APOSTROPHES
    x, y = x.group(1).lower(), y.group(1).lower()
    if elided and words.get(x, 0) > 1:  # one is this place's own
        return False
    return words.get(x + y, 0) > pairs.get((x, y), 0)


def assemble_served(pages):
    """The source's text and its page map, from what Surya 2.5 or Paddle read of its pages."""
    read = {page["page"] for page in pages}
    heads = paddle_heads([p for p in pages if "text" in p])
    stream, entries, numbered = [], [], {}
    for page in pages:
        entry = {"page": page["page"]}
        if "skipped" in page:
            entry["skipped"] = page["skipped"]
            entries.append(entry)
            continue
        blocks = surya_blocks(page) if "blocks" in page else paddle_blocks(page.get("text", ""), heads)
        paragraphs, notes, dropped, number = page_parts(blocks)
        if number:
            entry["label"] = number[1]
            numbered[page["page"]] = (number[0], number[1], dropped[number[2]])
        for paragraph in paragraphs:
            stream.append({**paragraph, "page": page["page"], "read": read})
        if notes:
            entry["notes"] = notes
        if dropped:
            entry["dropped"] = dropped
        strange = [line for p in paragraphs for line in p["text"].split("\n") if odd(line)]
        if strange:
            entry["odd"] = strange
        requests = page.get("requests", [])
        if any(r["prompt"] == LAYOUT_PROMPT for r in requests):
            entry["fallback"] = True
        if any(r.get("temperature") for r in requests):
            entry["retried"] = True
        entries.append(entry)
    # A number at the foot that is out of step with those at the head of the pages nearest is a signature mark.
    at_head = {p: int(n) for p, (foot, n, _) in numbered.items() if not foot and n.isdigit()}
    for entry in entries:
        foot, n, item = numbered.get(entry["page"], (False, None, None))
        if foot and at_head:
            near = min(at_head, key=lambda q: abs(q - entry["page"]))
            if not n.isdigit() or int(n) != at_head[near] + entry["page"] - near:
                del entry["label"]
                item["why"] = "signature"
    words, pairs = {}, {}
    for item in stream:
        for line in item["text"].split("\n"):
            tokens = re.findall(r"[^\W\d_]+", line.lower())
            for token in tokens:
                words[token] = words.get(token, 0) + 1
            for pair in zip(tokens, tokens[1:]):
                pairs[pair] = pairs.get(pair, 0) + 1
    # Surya 2.5 leaves out the hyphen of a word broken at a page's foot or a column's ("une mé" / "chante"), and the
    # halves are joined by the counts above. Paddle keeps it ("une mé-"), and its reading, the German works' second, is
    # checked against Surya's: its halves are joined by their hyphen alone, so that where the counts join two words
    # in Surya's text ("so wie" / "der Vater" as "so wieder Vater"), the two readings differ and the place is read.
    lost_hyphens = any("blocks" in page for page in pages if "skipped" not in page)
    text, spans = "", {}
    for n, item in enumerate(stream):
        kind = boundary_served(stream[n - 1], item) if n else None
        if kind == "wrap" and lost_hyphens and broken_word(text, item["text"], words, pairs):
            text += item["text"]
        else:
            text = join(text, item["text"], kind) if n else item["text"]
        start = len(text) - len(item["text"])
        if item["page"] not in spans and n:
            previous = spans[stream[n - 1]["page"]]
            previous[1] = min(previous[1], start)
        spans.setdefault(item["page"], [start, 0])[1] = len(text)
    page_map = []
    for entry in entries:
        head = {k: entry.pop(k) for k in ("page", "label") if k in entry}
        if head["page"] in spans:
            head["start"], head["end"] = spans[head["page"]]
        elif "skipped" not in entry:
            head["blank"] = True
        page_map.append({**head, **entry})
    return text + "\n", page_map


def page_reader(page):
    """The reader a saved page was read with (pages read before there were others name none: Surya 0.17.1)."""
    return page.get("reader", "surya-0.17.1")


def main():
    parser = argparse.ArgumentParser(description="Read scanned pages with Surya into one text file per source.")
    parser.add_argument("sources", nargs="+", help="PDFs, image folders or image ZIPs (wildcards allowed)")
    parser.add_argument("--out", required=True, help="output folder; each source gets OUT/<its name>/")
    parser.add_argument("--reader", choices=READERS, default="surya-0.17.1", help="the reader (default surya-0.17.1)")
    parser.add_argument("--server", help="surya-2.5 and paddle-1.8: the file servers.mjs wrote for the reader's server")
    parser.add_argument("--pages", help="1-based pages to read and put together, as 5-8,12 (default: all)")
    parser.add_argument("--ppi", type=int, default=300, help="resolution of the scans in an image source")
    parser.add_argument("--dpi", type=int,
                        help="resolution pages are read at (surya-0.17.1's recogniser: 192; others: the scan's own)")
    parser.add_argument("--batch", type=int, default=64, help="surya-0.17.1: lines the recogniser reads at once")
    parser.add_argument("--chunk", type=int,
                        help="pages read together (surya-0.17.1: 2; the others: as many as the server has slots)")
    parser.add_argument("--no-whiten", action="store_true", help="surya-0.17.1: read the pages as rendered")
    parser.add_argument("--skip-unlettered", type=int, default=0, metavar="N",
                        help="leave out PDF pages whose own text layer holds fewer than N letters (plates, facsimiles)")
    args = parser.parse_args()
    if args.reader == "surya-0.17.1":
        args.dpi = args.dpi or 192
        args.chunk = args.chunk or 2
    reader = None
    # PowerShell and cmd hand wildcards over as they are.
    paths = [p for a in args.sources for p in (sorted(glob.glob(a)) if any(c in a for c in "*?[") else [a])]
    for path in paths:
        source = Source(path, args.ppi)
        out = Path(args.out) / source.name
        (out / "pages").mkdir(parents=True, exist_ok=True)
        numbers = page_numbers(args.pages, source)
        # A scan's own text layer finds next to nothing on a manuscript facsimile or a plate, which Surya would spend
        # many times a printed page's time misreading (the 1873 Teresa sets two facsimile pages after every two).
        skipped = {}
        if args.skip_unlettered and source.pdf is not None:
            skipped = {n: c for n in numbers if (c := source.letters(n)) < args.skip_unlettered}
        # One folder holds the readings of one reader: another's would be put together by the wrong rules.
        saved = next(iter(sorted((out / "pages").glob("[0-9][0-9][0-9][0-9].json"))), None)
        if saved and page_reader(json.loads(saved.read_text(encoding="utf-8"))) != args.reader:
            raise SystemExit(f"{out} holds pages read by "
                             f"{page_reader(json.loads(saved.read_text(encoding='utf-8')))}, not {args.reader}")
        reader = read_pages(source, out, [n for n in numbers if n not in skipped], args, reader)
        pages = [
            {"page": n, "skipped": skipped[n], "size": [0, 0], "blocks": [], "lines": []} if n in skipped
            else json.loads((out / "pages" / f"{n:04d}.json").read_text(encoding="utf-8"))
            for n in numbers
        ]
        others = {page_reader(p) for p in pages if "skipped" not in p} - {args.reader}
        if others:
            raise SystemExit(f"{out} holds pages read by {', '.join(sorted(others))}, not {args.reader}")
        text, page_map = assemble(pages) if args.reader == "surya-0.17.1" else assemble_served(pages)
        (out / "text.txt").write_text(text, encoding="utf-8", newline="\n")
        write_json(out / "pages.json", {"source": source.path.name, "pages": page_map})
        blank = sum(1 for p in page_map if p.get("blank"))
        illegible = sum(1 for p in page_map if "illegible" in p)
        print(f"{source.name}: {len(text):,} characters from {len(page_map)} pages "
              f"({blank} blank, {illegible} illegible, {len(skipped)} skipped) -> {out}")


if __name__ == "__main__":
    main()

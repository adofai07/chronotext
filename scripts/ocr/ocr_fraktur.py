#!/usr/bin/env python3
"""Reads Fraktur scans with Kraken and writes each source as one plain-text file with a page map, as ocr.py does.

The reader, kraken-ppocrv6, is Kraken 7.3 on the CPU (torch 2.14.0+cpu, in .cache/ocr/fraktur/venv; README.md,
"Fraktur"): Kraken's own baseline segmenter (blla, the model the kraken package ships) finds the page's text regions
and lines in reading order, and the PP-OCRv6 recognition model (medium, Kraken 7.3's default) reads each line. Both
models are checked against their SHA-256 pins before a page is read. This is how the OCR pilot read Fraktur: 15.7 wrong
words in 1,000 on DTA's exact characters, 4.6 once aͤ = ä and J = I are taken as one, keeping ſ (416 of 416) and the
old spellings. A Fraktur job's second reading is Paddle's, by ocr.py (run-queue.mjs, `second`).

A source is a folder of page images or a ZIP of them, read as they are, in their own mode (a 1-bit scan stays 1-bit),
neither scaled nor whitened; --ppi only records the scan's resolution. A PDF is not read here, since this environment
has no PDF renderer: take its page images out first (README.md, "Fraktur").

What Kraken returns for a page is kept under OUT/<source>/pages/<n>.json as soon as the page is read: each region's
box, and each line's text (in NFC; PP-OCRv6 writes NFD), box, baseline, region and its characters' mean and lowest
confidence, with the page's size and mode, the seconds it took, the Kraken, torch and Pillow versions, the threads,
and both models' SHA-256s. A page whose reading fails (an error, or U+FFFD in a line) is kept as pages/<n>.failed.json
instead, the other pages are read, and the run ends with an error, so that a run started again reads it again. A run
that stops picks up at the first page without a reading, and a rerun with every page read loads no model.

The text is put together from those files alone by ocr.py's line geometry (Surya 0.17.1's), which a Kraken page fits:
its regions are the blocks, all of them text, its lines the lines. So furniture goes (a page number or running head in
the first row when white space sets it apart, a printer's signature mark, a catchword), lines are joined across wraps,
columns and pages, paragraphs break where a line ends short or the next is indented, verse keeps its line breaks, and
a page read with a median confidence under 0.85 gives no text and is marked illegible. Three things are Fraktur's own:

- The hyphen. Fraktur sets the hyphen as a double stroke, which PP-OCRv6 reads as U+2E17 (⸗): it is put together as
  "-", so that a word broken at a line's end is joined ("lie⸗" / "fert") and a compound keeps its hyphen. ſ, aͤ, ꝛ
  and every other letter stay as Kraken read them; the correction lines them up with their modern forms.
- The gathering's signature. The foot of a gathering's first page carries the book's short title and the sheet's
  number ("May, Winnetou. 2"): a line of a page's last row set in type smaller than the text that ends in a number of
  one or two figures, shares its row with such a number (which ocr.py's rules drop as a signature mark), or has words
  that recur at the foot of three pages or more (the title, its number lost), is dropped as a signature. A line in the
  text's own type is never dropped so: a short speech may end three pages ("„Ja.“").
- Footnotes. A run of lines at the foot of a page in type smaller than the text's (SMALL_TYPE) whose first line begins
  with a note's call (*), **), †), 1)..., or its parenthesis alone, PP-OCRv6 sometimes losing the small star) is the
  page's notes; they go to the page map, and on a page with notes the calls ("Paddy*)") leave the text. Kraken labels
  no region a footnote, so the rule does not wait for one, as ocr.py's does.

The page map has the form ocr.py's has. Run it with the Python of the Fraktur environment (README.md, "Fraktur"):

    .cache/ocr/fraktur/venv/Scripts/python.exe scripts/ocr/ocr_fraktur.py \\
        --out .cache/ocr/out-s25/de-fraktur/winnetou-1 --ppi 600 --pages 6-635 .cache/ocr/dl/de-fraktur/winnetou-1-pages
"""

import argparse
import glob
import hashlib
import html
import io
import json
import re
import statistics
import sys
import time
import traceback
import unicodedata
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))

import ocr  # noqa: E402  (ocr.py's page sources and line geometry; it imports nothing but the standard library)

READER = "kraken-ppocrv6"
KRAKEN = "7.3"
TORCH = "2.14.0+cpu"
# The segmentation model the kraken package ships, and the recognition model, as the OCR pilot pinned them.
SEGMENTATION = {"file": "blla.mlmodel", "sha256": "a3ccc7309fe8df62d1cbd372706edc73db6a2a32806e3758522ed8528a734073"}
RECOGNITION = {"file": ".cache/ocr/fraktur/models/ppocrv6-medium.safetensors",
               "source": "https://zenodo.org/api/records/21788410/files/medium.safetensors/content",
               "sha256": "15313b51ace64cbfa81f8f6ef25ad64f04e5a6fb7f7823e67b107527bc081ac9"}
# Fraktur's hyphen, the double oblique stroke.
FRAKTUR_HYPHEN = "\u2e17"
# The call a Fraktur note begins with: stars, daggers or a number, closed by a parenthesis. The star is small and
# set high, and PP-OCRv6 sometimes reads only the parenthesis (") Irländer.").
NOTE_CALL = re.compile(r"^\s*([*\u2020\u2021]{1,3}|\d{1,2})?\s*\)")
# A call in the text: a mark and its parenthesis right after a word or a mark ("Paddy*)", "Scout*),"); a number
# ("Wort1)") only on a page whose notes are numbered.
TEXT_CALL = re.compile(r"(?<=\S)(?<![*\u2020\u2021])[*\u2020\u2021]{1,3}\s?\)")
NUMBER_CALL = re.compile(r"(?<=[^\W\d_])\d{1,2}\s?\)")
# A gathering's signature ends in the sheet's number.
SHEET = re.compile(r"\s(\d{1,2})\s*$")
# Words in small type at the foot of this many pages are a signature.
SIGNATURE_PAGES = 3
# A signature is set smaller than the text: its line is lower than this share of the text's (ocr.py joins the title
# and the sheet's number, set on one row, into one line, a little taller than either).
SIGNATURE_TYPE = 0.85


def sha256(path):
    digest = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            digest.update(chunk)
    return digest.hexdigest()


def rounded(box):
    return [round(float(v), 1) for v in box]


def box_of(points):
    xs = [p[0] for p in points]
    ys = [p[1] for p in points]
    return [min(xs), min(ys), max(xs), max(ys)]


class Kraken:
    """Kraken's segmenter and PP-OCRv6, loaded once for every source of a run, both checked against their pins."""

    reader = READER

    def __init__(self, model, threads, workers):
        from importlib import resources
        from importlib.metadata import version

        import torch
        from kraken.configs import RecognitionInferenceConfig, SegmentationInferenceConfig
        from kraken.tasks import RecognitionTaskModel, SegmentationTaskModel

        if version("kraken") != KRAKEN or torch.__version__ != TORCH:
            raise SystemExit(f"{READER} reads with kraken {KRAKEN} on torch {TORCH} (.cache/ocr/fraktur/venv); "
                             f"this Python has kraken {version('kraken')}, torch {torch.__version__}")
        seg_file = Path(str(resources.files("kraken").joinpath(SEGMENTATION["file"])))
        for path, pin in ((seg_file, SEGMENTATION), (Path(model), RECOGNITION)):
            if not path.exists():
                raise SystemExit(f"no {path} (from {pin.get('source', 'the kraken package')})")
            got = sha256(path)
            if got != pin["sha256"]:
                raise SystemExit(f"{path}: SHA-256 {got}, expected {pin['sha256']}")
        # Kraken's results do not depend on the threads (one page read with 1, 4 and 8 came out the same).
        torch.set_num_threads(threads)
        self.seg_model = SegmentationTaskModel.load_model(seg_file)
        self.seg_config = SegmentationInferenceConfig()
        self.rec_model = RecognitionTaskModel.load_model(str(model))
        self.rec_config = self.rec_model.resolve_config(RecognitionInferenceConfig(num_line_workers=workers))
        self.meta = {"reader": READER, "kraken": version("kraken"), "torch": torch.__version__,
                     "pillow": version("pillow"), "threads": threads,
                     "models": {"segmentation": {**SEGMENTATION}, "recognition": {"file": Path(model).name,
                                                                                  "sha256": RECOGNITION["sha256"]}}}

    def read(self, image):
        """Kraken's regions and lines of one page, in its reading order, as plain dicts."""
        started = time.time()
        seg = self.seg_model.predict(im=image, config=self.seg_config)
        seg_seconds = time.time() - started
        records = list(self.rec_model.predict(im=image, segmentation=seg, config=self.rec_config))
        regions = [r for kind in seg.regions.values() for r in kind]
        # Regions in the order their first lines are read; those without a line after them, top to bottom.
        first = {}
        for n, rec in enumerate(records):
            for rid in (getattr(rec, "regions", None) or [])[:1]:
                first.setdefault(rid, n)
        regions.sort(key=lambda r: (first.get(r.id, len(records)), box_of(r.boundary)[1]))
        index = {r.id: i for i, r in enumerate(regions)}
        lines = []
        for rec in records:
            conf = [float(c) for c in (rec.confidences or [])]
            rid = (getattr(rec, "regions", None) or [None])[0]
            lines.append({
                "text": unicodedata.normalize("NFC", rec.prediction),
                "bbox": rounded(box_of(rec.boundary or rec.baseline)),
                "baseline": [[round(float(x)), round(float(y))] for x, y in rec.baseline],
                "region": index.get(rid),
                "confidence": round(sum(conf) / len(conf), 4) if conf else None,
                "min": round(min(conf), 4) if conf else None,
            })
        return {
            "size": list(image.size),
            "mode": image.mode,
            "regions": [{"type": (r.tags or {}).get("type", [{}])[0].get("type", "text") if isinstance(r.tags, dict)
                         else "text", "bbox": rounded(box_of(r.boundary))} for r in regions],
            "lines": lines,
            "segSeconds": round(seg_seconds, 2),
            "seconds": round(time.time() - started, 2),
        }


def open_source(path, ppi):
    """ocr.py's Source for a folder of page images or a ZIP of them; a PDF is refused (see the docstring)."""
    try:
        return ocr.Source(path, ppi)
    except ImportError:
        raise SystemExit(f"{path}: a PDF, which this environment cannot render; take its page images out into a "
                         f"folder first (pdfimages -png -p, README.md \"Fraktur\")")


def page_image(source, n):
    """Page `n` (1-based) of the source as its image file holds it (Kraken's own open_image: EXIF rotation only)."""
    from PIL import Image, ImageOps

    name = source.file(n)
    image = Image.open(io.BytesIO(source.zip.read(name)) if source.zip else name)
    image = ImageOps.exif_transpose(image)
    image.load()
    return image


def failure(page):
    """Why a page's reading cannot be kept, or None."""
    if "error" in page:
        return page["error"]
    if any("\ufffd" in line["text"] for line in page["lines"]):
        return "U+FFFD in the reading"
    return None


def read_pages(source, out, numbers, args, reader):
    """Reads every page in `numbers` that has no saved reading yet; returns the reader, loaded if any page needed it."""
    todo = [n for n in numbers if not (out / "pages" / f"{n:04d}.json").exists()]
    if not todo:
        return reader
    if reader is None:
        reader = Kraken(args.model, args.threads, args.line_workers)
    started, failed = time.time(), []
    for done, n in enumerate(todo, 1):
        try:
            page = reader.read(page_image(source, n))
        except Exception as error:  # a page Kraken cannot read; the others go on
            traceback.print_exc()
            page = {"error": f"{type(error).__name__}: {error}", "lines": []}
        record = {"page": n, **page, "ppi": args.ppi, **reader.meta}
        why = failure(record)
        path = out / "pages" / f"{n:04d}.json"
        if why:
            ocr.write_json(path.with_name(f"{n:04d}.failed.json"), {**record, "failed": why})
            failed.append(n)
            print(f"{source.name}: page {n} failed: {why}", flush=True)
        else:
            ocr.write_json(path, record)
            path.with_name(f"{n:04d}.failed.json").unlink(missing_ok=True)
        rate = (time.time() - started) / done
        print(f"{source.name}: {done}/{len(todo)} pages, {rate:.1f} s a page, "
              f"{rate * (len(todo) - done) / 60:.0f} min left", flush=True)
    if failed:
        raise SystemExit(f"{source.name}: {len(failed)} page(s) failed ({', '.join(map(str, failed))}); "
                         f"their readings are in {out / 'pages'}/<n>.failed.json")
    return reader


# Putting the text together, with ocr.py's line geometry.

def geometry_page(page):
    """A saved Kraken page in the form ocr.py's line geometry reads (Surya 0.17.1's): blocks and lines."""
    if "skipped" in page:
        return {"page": page["page"], "skipped": page["skipped"], "size": [0, 0], "blocks": [], "lines": []}
    blocks = [{"label": "Text", "position": i, "bbox": r["bbox"], "confidence": 1.0}
              for i, r in enumerate(page["regions"])]
    lines = [{"text": html.escape(line["text"].replace(FRAKTUR_HYPHEN, "-"), quote=False), "bbox": line["bbox"],
              "confidence": line["confidence"]} for line in page["lines"] if line["text"].strip()]
    return {"page": page["page"], "size": page["size"], "blocks": blocks, "lines": lines}


def find_notes(pages):
    """Labels as footnotes the run of small type at the foot of a page whose first line begins with a note's call."""
    for page in pages:
        body = [l for l in page["lines"] if not ocr.is_page_number(l["text"]) and not ocr.SIGNATURE.match(l["text"])
                and any(c.isalnum() for c in l["text"])]
        if len(body) < 4:
            continue
        typical = page["height"]
        run = []
        for line in sorted(body, key=lambda l: -l["box"][3]):
            if ocr.height(line) >= ocr.SMALL_TYPE * typical:
                break
            run.append(line)
        run.sort(key=lambda l: l["box"][1])
        above = [l for l in body if l not in run]
        while run and not NOTE_CALL.match(run[0]["text"]):
            run.pop(0)  # small lines above the first call: a short last line
        while run and (SHEET.search(run[-1]["text"]) or ocr.is_page_number(run[-1]["text"])):
            run.pop()  # a sheet's signature or its number under the notes
        if not run or not above:
            continue
        gap = min(l["box"][1] for l in run) - max(l["box"][3] for l in above)
        if gap > 0.3 * typical:
            for line in run:
                line["label"] = "Footnote"


def drop_signatures(pages):
    """Drops a gathering's signature from the last row of a page (see the docstring): a line in small type that ends
    in the sheet's number, shares its row with it (Kraken may read the number as a line of its own, which ocr.py's
    rules drop as a signature mark) or has words that recur at the foot of SIGNATURE_PAGES pages."""
    counts = {}
    for page in pages:
        for key in {ocr.head_key(l["text"]) for l in page["rows"][2] if not l.get("drop")}:
            counts[key] = counts.get(key, 0) + 1
    for page in pages:
        foot = page["rows"][2]
        numbered = any(l.get("drop") in ("signature", "page number") for l in foot)
        for line in foot:
            if line.get("drop") or line.get("label") == "Footnote":
                continue
            small = ocr.height(line) < SIGNATURE_TYPE * page["height"]
            key = ocr.head_key(line["text"])
            if small and (numbered or SHEET.search(line["text"]) or (key and counts.get(key, 0) >= SIGNATURE_PAGES)):
                line["drop"] = "signature"


def drop_calls(page):
    """Takes the calls out of the text of a page that has notes: a mark and its parenthesis after a word ("Paddy*)").
    Any such call goes, not only those of the marks the notes were read with, as a note's mark may be lost; a number
    and its parenthesis right after a letter, where a note begins with a number."""
    numbered = any((m := NOTE_CALL.match(note)) and m.group(1) and m.group(1).isdigit() for note in page["notes"])
    for line in (l for l in page["lines"] if not l.get("drop")):
        text = TEXT_CALL.sub("", line["text"])
        line["text"] = NUMBER_CALL.sub("", text) if numbered else text


def assemble(pages):
    """The source's text and its page map, from the saved Kraken pages: ocr.py's assemble(), with the rules above."""
    pages = [geometry_page(page) for page in pages]
    for page in pages:
        page["confidence"] = statistics.median(l["confidence"] for l in page["lines"]) if page["lines"] else 1.0
        if page["confidence"] < ocr.LEGIBLE:
            page["lines"] = []
        page["lines"], page["straddling"] = ocr.layout_lines(page)
        page["height"] = statistics.median(ocr.height(l) for l in page["lines"]) if page["lines"] else 0
        page["rows"] = ocr.outer_rows(page["lines"], page["height"]) if page["lines"] else ([], False, [], False)
    find_notes(pages)
    ocr.strip_furniture(pages)
    drop_signatures(pages)
    for page in pages:
        page["notes"] = ocr.take_notes(page)
        if page["notes"]:
            drop_calls(page)
    ocr.measure(pages)
    stream = ocr.drop_catchwords([l for page in pages for l in page["lines"] if not l.get("drop")])
    runs = ocr.short_runs(stream)
    read = {page["page"] for page in pages}
    text, spans = "", {}
    for n, line in enumerate(stream):
        text = ocr.join(text, line["text"], ocr.boundary(stream[n - 1], line, runs, read)) if n else line["text"]
        start = len(text) - len(line["text"])
        if line["page"] not in spans and n:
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
        elif page["confidence"] < ocr.LEGIBLE:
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
        strange = [l["text"] for l in page["lines"] if not l.get("drop") and ocr.odd(l["text"])]
        if strange:
            entry["odd"] = strange
        page_map.append(entry)
    return text + "\n", page_map


def main():
    parser = argparse.ArgumentParser(description="Read Fraktur scans with Kraken into one text file per source.")
    parser.add_argument("sources", nargs="+", help="image folders or image ZIPs (wildcards allowed)")
    parser.add_argument("--out", required=True, help="output folder; each source gets OUT/<its name>/")
    parser.add_argument("--reader", choices=(READER,), default=READER, help=f"the reader (only {READER})")
    parser.add_argument("--pages", help="1-based pages to read and put together, as 5-8,12 (default: all)")
    parser.add_argument("--ppi", type=int, default=300, help="resolution of the scans, recorded with each page")
    parser.add_argument("--model", default=str(ROOT / RECOGNITION["file"]), help="the PP-OCRv6 model (pinned)")
    parser.add_argument("--threads", type=int, default=4, help="torch's threads (more than 4 gain little)")
    parser.add_argument("--line-workers", type=int, default=2, help="processes that cut the line images")
    args = parser.parse_args()
    reader = None
    paths = [p for a in args.sources for p in (sorted(glob.glob(a)) if any(c in a for c in "*?[") else [a])]
    for path in paths:
        source = open_source(path, args.ppi)
        out = Path(args.out) / source.name
        (out / "pages").mkdir(parents=True, exist_ok=True)
        numbers = ocr.page_numbers(args.pages, source)
        saved = next(iter(sorted((out / "pages").glob("[0-9][0-9][0-9][0-9].json"))), None)
        if saved and ocr.page_reader(json.loads(saved.read_text(encoding="utf-8"))) != READER:
            raise SystemExit(f"{out} holds pages read by "
                             f"{ocr.page_reader(json.loads(saved.read_text(encoding='utf-8')))}, not {READER}")
        reader = read_pages(source, out, numbers, args, reader)
        pages = [json.loads((out / "pages" / f"{n:04d}.json").read_text(encoding="utf-8")) for n in numbers]
        others = {ocr.page_reader(p) for p in pages} - {READER}
        if others:
            raise SystemExit(f"{out} holds pages read by {', '.join(sorted(others))}, not {READER}")
        text, page_map = assemble(pages)
        (out / "text.txt").write_text(text, encoding="utf-8", newline="\n")
        ocr.write_json(out / "pages.json", {"source": source.path.name, "pages": page_map})
        blank = sum(1 for p in page_map if p.get("blank"))
        illegible = sum(1 for p in page_map if "illegible" in p)
        print(f"{source.name}: {len(text):,} characters from {len(page_map)} pages "
              f"({blank} blank, {illegible} illegible) -> {out}")


if __name__ == "__main__":
    main()

# OCR

`ocr.py` reads scanned pages with [Surya](https://github.com/datalab-to/surya) and writes each source as one UTF-8 text
file with a page map. Its docstring says what it keeps, drops and joins. A vendored OCR text is a source's `text.txt`,
with its `pages.json`, as the script wrote it.

Everything else lives under `.cache/ocr/` (ignored by git): the Python environment, Surya's checkpoints, the downloads
and the output.

## Environment

Made on Windows 10 with Python 3.10.11 and an NVIDIA GeForce RTX 3060 Laptop GPU (6 GB, driver 561.17, CUDA 12.6):

    py -3.10 -m venv .cache/ocr/venv
    .cache/ocr/venv/Scripts/python.exe -m pip install "torch==2.9.1+cu126" --index-url https://download.pytorch.org/whl/cu126
    .cache/ocr/venv/Scripts/python.exe -m pip install "surya-ocr==0.17.1" "transformers==4.57.6"

| Package                | Version     |
| ---------------------- | ----------- |
| torch                  | 2.9.1+cu126 |
| surya-ocr              | 0.17.1      |
| transformers           | 4.57.6      |
| pypdfium2              | 4.30.0      |
| Pillow                 | 10.4.0      |
| numpy                  | 2.2.6       |
| opencv-python-headless | 4.11.0.86   |

Surya 0.17.1 is the last release that reads in the same process, on torch; from 0.20 on, Surya is a client for a
separate server, which needs Docker or a native build. Surya 0.17.1 also predates transformers 5, hence the pin.

On first use Surya fetches its checkpoints from models.datalab.to (about 3 GB) into `MODEL_CACHE_DIR`, which the script
sets to `.cache/ocr/models`: `text_detection/2025_05_07`, `text_recognition/2025_09_23` and `layout/2025_09_23`. Each
page's JSON records the Surya, torch and transformers versions and the resolutions it was read at.

## Sources

| Work                                              | Scan                                                         |
| ------------------------------------------------- | ------------------------------------------------------------ |
| Diario de Sesiones de las Cortes Constituyentes, Nº 28 to Nº 88 (1931) | `https://app.congreso.es/est_sesiones/resource?id=1931-1933/1931/<MM>/C-<NNNN>-<PPPPP>.pdf` |
| El sombrero de tres picos (Madrid, 1885)          | `https://archive.org/download/elsombrerodetr00alar/elsombrerodetr00alar.pdf` |
| Cuentos y poesías populares andaluces (Sevilla, 1859) | `https://archive.org/download/cuentosypoesias00caba/cuentosypoesias00caba.pdf` |
| Cartas y relaciones de Hernán Cortés (París, 1866) | `https://archive.org/download/cartasyrelacione00cort/cartasyrelacione00cort.pdf` |
| Vida de Santa Teresa de Jesús (Madrid, 1873)      | `https://archive.org/download/vida-de-santa-teresa-1873/Vida%20de%20Santa%20Teresa%201873.pdf` |

The session PDFs keep their names under `.cache/ocr/dl/cortes/`, and the books are saved under `.cache/ocr/dl/ia/` as
`<archive.org identifier>.pdf`. The Diario de Sesiones is the 61 main sessions from 27 August to 9 December 1931,
without their appendices: 2,255 PDF pages, counting four title pages of tomes and leaving out the blank versos between
sessions. The list of sessions comes from the Congreso's search of its session records
(`app.congreso.es/est_sesiones`, `do/search` with `legislature=099`, `year=1931` and each `month`).

Each archive.org book is read from its PDF. On the pilot pages, the full-resolution images in the item's `_jp2.zip`,
seven to eight times larger, read the same within a few characters a page. For the 1873 Teresa the PDF is the file that
was uploaded, and the images are made from it.

## Running

    .cache/ocr/venv/Scripts/python.exe scripts/ocr/ocr.py --out .cache/ocr/out/cortes .cache/ocr/dl/cortes/C-*.pdf
    .cache/ocr/venv/Scripts/python.exe scripts/ocr/ocr.py --out .cache/ocr/out/books \
        .cache/ocr/dl/ia/elsombrerodetr00alar.pdf .cache/ocr/dl/ia/cuentosypoesias00caba.pdf \
        .cache/ocr/dl/ia/cartasyrelacione00cort.pdf
    .cache/ocr/venv/Scripts/python.exe scripts/ocr/ocr.py --out .cache/ocr/out/books --skip-unlettered 200 \
        .cache/ocr/dl/ia/vida-de-santa-teresa-1873.pdf

Each source goes to `OUT/<file name>/`. A run can be stopped at any point and started again with the same command: the
pages already read are skipped, and the text is put together again from all of them. `--pages 5-8,12` reads and puts
together only those pages. The 1873 Teresa sets two pages of the autograph's facsimile after every two printed pages
(422 of its 840 have fewer than 200 letters in the PDF's own text layer). Surya reads them as gibberish, slowly, so
`--skip-unlettered 200` leaves them out.

On the GPU above, a page of the Diario (two columns, about 130 lines) takes 11 to 14 s, a page of the other books 4 to
9 s: 8 to 9 hours for the Diario and about 3 for the four books.

The Lisbon 1609 Comentarios Reales on archive.org (a 2020 facsimile, two-page spreads in 150 DPI black and white) is
not read: Surya, and Tesseract 5.4 with `spa_old`, both misread a word in three or four there.

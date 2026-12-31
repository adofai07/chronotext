# OCR

`ocr.py` reads scanned pages with [Surya](https://github.com/datalab-to/surya) and writes each source as one UTF-8 text
file with a page map. Its docstring says what it keeps, drops and joins. `correct.mjs` then corrects those texts
against a second reading of the same scans and vendors them (see [Correcting and vendoring](#correcting-and-vendoring)):
a vendored OCR text is a source's corrected `text.txt` with a page index, never its `pages.json`.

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
| El sombrero de tres picos (Madrid, Pérez Dubrull, 1885) | `https://archive.org/download/elsombrerodetr00alar/elsombrerodetr00alar.pdf` |
| Cuentos y poesías populares andaluces (Sevilla, 1859) | `https://archive.org/download/cuentosypoesias00caba/cuentosypoesias00caba.pdf` |
| Cuentos y poesías populares andaluces (1874, the Library of Congress's copy) | `https://archive.org/download/cuentosypoesiasp00caba/cuentosypoesiasp00caba.pdf` |
| Cartas y relaciones de Hernán Cortés (París, 1866) | `https://archive.org/download/cartasyrelacione00cort/cartasyrelacione00cort.pdf` |
| Vida de Santa Teresa de Jesús (Madrid, 1873)      | `https://archive.org/download/vida-de-santa-teresa-1873/Vida%20de%20Santa%20Teresa%201873.pdf` |
| Obras de Gustavo A. Bécquer, tomo I (Madrid, Fernando Fé, 1885) | `https://archive.org/download/obrasdegustavoab01bc/obras-de-gustavo-a-becquer-1_cropped.pdf` |
| Obras de Gustavo A. Bécquer, tomo II (Madrid, Fernando Fé, 1885) | `https://archive.org/download/obrasdegustavoab02bc/obrasdegustavoab02bc.pdf` |
| Don Juan Tenorio (Madrid, Sucesores de Rivadeneyra, 1905) | `https://archive.org/download/donjuantenoriodr00zorr_0/donjuantenoriodr00zorr_0.pdf` |
| Brevíssima relación de la destrucción de Indias (Cádiz, 1821) | `https://archive.org/download/HFA901243/HFA901243.pdf` |
| Breve relación de la destrucción de las Indias occidentales (Filadelfia, J. F. Hurtel, 1821) | `https://archive.org/download/breverelaciondel00casa/breverelaciondel00casa.pdf` |
| Colección de poesías castellanas anteriores al siglo XV, tomo I, with the Poema del Cid (Madrid, Sancha, 1779) | `https://archive.org/download/colecciondepoesi01snuoft/colecciondepoesi01snuoft.pdf` |
| Los comentarios reales de los Incas, tomos I to III (Lima, Sanmartí, 1918) | `https://archive.org/download/loscomentariosre0<N>vega/loscomentariosre0<N>vega.pdf`, N = 1, 2, 3 |
| Primera parte de los Comentarios reales (Lisboa, 1609, a 2020 facsimile; not read, see below) | `https://archive.org/download/primera-parte-de-los-comentarios-reales-que-tratan-del-origen-de-los-yncas/Primera%20parte%20de%20los%20comentarios%20reales%20que%20tratan%20del%20origen%20de%20los%20Yncas....pdf` |
| Gaceta de Madrid núm. 344, 10 December 1931, pp. 1578–1588 (the Constitución de la República) | `https://www.boe.es/datos/pdfs/BOE//1931/344/A01578-01588.pdf` |
| Gaceta de Madrid núm. 260, 17 September 1882, pp. 803–806 (the Ley de Enjuiciamiento Criminal, with its Exposición de motivos) | `https://www.boe.es/datos/pdfs/BOE/1882/260/A00803-00806.pdf` |

The session PDFs keep their names under `.cache/ocr/dl/cortes/`, and the books are saved under `.cache/ocr/dl/ia/` as
`<archive.org identifier>.pdf`, whatever the file is called on archive.org. Each matches the SHA-1 that archive.org
lists for its file in the item's metadata (`https://archive.org/metadata/<identifier>`, saved beside it as
`meta-<identifier>.json`, or `<identifier>.metadata.json` for the two fetched last). The Gaceta of 1931 is saved as
`.cache/ocr/dl/gazeta/1931-344-A01578-01588.pdf` and that of 1882 as `.cache/web/es/boe/gazeta/1882-260-A00803-00806.pdf`
(year, issue, pages); BOE's search of the Gazeta (`https://www.boe.es/buscar/gazeta.php`) finds the first under the
title "Constitución" on 10 December 1931. The Diario de Sesiones is the 61 main sessions from 27 August to 9 December
1931, without their appendices: 2,255 PDF pages, counting four title pages of tomes and leaving out the blank versos
between sessions. The list of sessions comes from the Congreso's search of its session records
(`app.congreso.es/est_sesiones`, `do/search` with `legislature=099`, `year=1931` and each `month`).

The files as fetched:

| File (in `.cache/`)                                                                        | SHA-256                                                            |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| `ocr/dl/ia/elsombrerodetr00alar.pdf`                                                       | `42a74cc19d8c207626bd633dcfd38351f6b97c5853cd8545bb31fdc76469abae` |
| `ocr/dl/ia/cuentosypoesias00caba.pdf`                                                      | `0aefb60c02ff3600ed6997c7dc31f283a85c7ce30026ff8da3a77cbf04def3ea` |
| `ocr/dl/ia/cuentosypoesiasp00caba.pdf`                                                     | `5b48473defaf0ed91e020977d4808fd8cc62925678ee902d6c0b1f1be46d8b7e` |
| `ocr/dl/ia/cartasyrelacione00cort.pdf`                                                     | `48b57003b73c6e65f08626986d9bb748402594a40dee71320902e95166664206` |
| `ocr/dl/ia/vida-de-santa-teresa-1873.pdf`                                                  | `4b65853285e04ee6433143bdc9fde94f63c358c0f82b9233e41bbbe8937c9f29` |
| `ocr/dl/ia/obrasdegustavoab01bc.pdf`                                                       | `b2293fb0dfefeaf2892b4feb357959811e574030b485ef7a05fc44e6769904fc` |
| `ocr/dl/ia/obrasdegustavoab02bc.pdf`                                                       | `0810304e0925f134eebb8eb760ee426bcfcb0e1b9fc7d245a6838bba39902cf6` |
| `ocr/dl/ia/donjuantenoriodr00zorr_0.pdf`                                                   | `98ce929af54deca712b765c74d5251fa3e415ffa4e4887342ffa5913b98164a4` |
| `ocr/dl/ia/HFA901243.pdf`                                                                  | `6427d284048e980facdec685d150c87a4517d2e86865c278b17016bcf81b9f41` |
| `ocr/dl/ia/breverelaciondel00casa.pdf`                                                     | `8eb9155441bec490bdde2f403b08aeb95d9e1dea14d23fbe1fe19d25d0a6ee5f` |
| `ocr/dl/ia/colecciondepoesi01snuoft.pdf`                                                   | `67a3668db80c1f6c35cff5d40b7a3f0875d6da40deecabca30ec753cc5802d40` |
| `ocr/dl/ia/loscomentariosre01vega.pdf`                                                     | `a1d9bfbe100e857fd8ec294629dc13f02ae5d56f0029334a28b23f6f27c43117` |
| `ocr/dl/ia/loscomentariosre02vega.pdf`                                                     | `9d3aaa5124898b5e2ebc15233b562b8243387d34bc11efbbbe420bdfb5f4fc7d` |
| `ocr/dl/ia/loscomentariosre03vega.pdf`                                                     | `64658944f9cf081254624f26ea643a987606debbbd7c3f12b3d57bc049bfb3be` |
| `ocr/dl/ia/primera-parte-de-los-comentarios-reales-que-tratan-del-origen-de-los-yncas.pdf` | `a4893a42767acb9b4356e7f7ecce57b6cd15afd7b1cb2f57f20bc5b8f3aac57a` |
| `ocr/dl/gazeta/1931-344-A01578-01588.pdf`                                                  | `69dcbf277f45434f993d2539f6cd0046513e788e1a033846d77890e35ffba999` |
| `web/es/boe/gazeta/1882-260-A00803-00806.pdf`                                              | `9e28a13fa387332053236b219f5c7aa945c713ca1def25a41dc86a5e1b0143e5` |

The SHA-256 of each session PDF is in `.cache/ocr/dl/cortes-sha256.txt`, written as they were fetched.

Each archive.org book is read from its PDF. On the pilot pages, the full-resolution images in the item's `_jp2.zip`,
seven to eight times larger, read the same within a few characters a page. For the 1873 Teresa the PDF is the file that
was uploaded, and the images are made from it.

The second readings of the books (see [Correcting and vendoring](#correcting-and-vendoring)) are archive.org's own OCR
of the same scans, the item's `_djvu.txt`, named after the PDF it was made from. Each matches the SHA-1 in the item's
metadata. They are plain downloads; with curl, from the repository's root:

    get() { curl -fsSL -o "$1" "https://archive.org/download/$2"; }
    get .cache/ocr/dl/ia/sombrero_djvu.txt elsombrerodetr00alar/elsombrerodetr00alar_djvu.txt
    get .cache/ocr/dl/ia/caballero_djvu.txt cuentosypoesias00caba/cuentosypoesias00caba_djvu.txt
    get .cache/ocr/dl/ia/cortes_djvu.txt cartasyrelacione00cort/cartasyrelacione00cort_djvu.txt
    get .cache/ocr/dl/ia/teresa_djvu.txt "vida-de-santa-teresa-1873/Vida%20de%20Santa%20Teresa%201873_djvu.txt"
    get .cache/web/es/archive/obrasdegustavoab01bc_djvu.txt obrasdegustavoab01bc/obras-de-gustavo-a-becquer-1_cropped_djvu.txt
    for id in obrasdegustavoab02bc donjuantenoriodr00zorr_0 HFA901243 colecciondepoesi01snuoft \
        loscomentariosre01vega loscomentariosre02vega loscomentariosre03vega; do
      get ".cache/web/es/archive/${id}_djvu.txt" "$id/${id}_djvu.txt"
    done
    for id in breverelaciondel00casa cuentosypoesiasp00caba; do
      get ".cache/ocr/dl/ia/${id}_djvu.txt" "$id/${id}_djvu.txt"
    done

`.cache/ocr/dl/ia/garcilaso_djvu.txt` is the 1609 Comentarios' (`Primera parte de los comentarios reales que tratan del
origen de los Yncas..._djvu.txt`), fetched as a sample when that scan was tried. The Congreso's and BOE's PDFs carry
their own text layer, which correct.mjs reads with pdftotext; there is nothing more to fetch for them.

## Running

    P=.cache/ocr/venv/Scripts/python.exe
    $P scripts/ocr/ocr.py --out .cache/ocr/out/cortes .cache/ocr/dl/cortes/C-*.pdf
    $P scripts/ocr/ocr.py --out .cache/ocr/out/books \
        .cache/ocr/dl/ia/elsombrerodetr00alar.pdf .cache/ocr/dl/ia/cuentosypoesias00caba.pdf \
        .cache/ocr/dl/ia/cartasyrelacione00cort.pdf
    $P scripts/ocr/ocr.py --out .cache/ocr/out/books --skip-unlettered 200 .cache/ocr/dl/ia/vida-de-santa-teresa-1873.pdf
    $P scripts/ocr/ocr.py --out .cache/ocr/out/books --pages 6-126 .cache/ocr/dl/ia/donjuantenoriodr00zorr_0.pdf
    $P scripts/ocr/ocr.py --out .cache/ocr/out/books --pages 5-154 .cache/ocr/dl/ia/HFA901243.pdf
    $P scripts/ocr/ocr.py --out .cache/ocr/out/books --pages 306-459 .cache/ocr/dl/ia/colecciondepoesi01snuoft.pdf
    $P scripts/ocr/ocr.py --out .cache/ocr/out/books --pages 57-346 .cache/ocr/dl/ia/obrasdegustavoab01bc.pdf
    $P scripts/ocr/ocr.py --out .cache/ocr/out/books --pages 13-198 .cache/ocr/dl/ia/obrasdegustavoab02bc.pdf
    $P scripts/ocr/ocr.py --out .cache/ocr/out/books --pages 51-305 .cache/ocr/dl/ia/loscomentariosre01vega.pdf
    $P scripts/ocr/ocr.py --out .cache/ocr/out/books --pages 15-414 .cache/ocr/dl/ia/loscomentariosre02vega.pdf
    $P scripts/ocr/ocr.py --out .cache/ocr/out/books --pages 13-122 .cache/ocr/dl/ia/loscomentariosre03vega.pdf
    $P scripts/ocr/ocr.py --out .cache/ocr/out/gazeta \
        .cache/ocr/dl/gazeta/1931-344-A01578-01588.pdf .cache/web/es/boe/gazeta/1882-260-A00803-00806.pdf
    $P scripts/ocr/ocr.py --out .cache/ocr/out/books --pages 43-200 .cache/ocr/dl/ia/breverelaciondel00casa.pdf
    $P scripts/ocr/ocr.py --out .cache/ocr/out/books --pages 9-18,21-304 .cache/ocr/dl/ia/cuentosypoesiasp00caba.pdf

Each source goes to `OUT/<file name>/`. A run can be stopped at any point and started again with the same command: the
pages already read are skipped, and the text is put together again from all of them. `--pages 5-8,12` reads and puts
together only those pages, and applies to every source of the run, hence one run for each book read in part. The 1873
Teresa sets two pages of the autograph's facsimile after every two printed pages (422 of its 840 have fewer than 200
letters in the PDF's own text layer). Surya reads them as gibberish, slowly, so `--skip-unlettered 200` leaves them out.

The page ranges are the PDF pages of the text, as each PDF's own text layer shows them: the Tenorio from the list of
personajes (p. 6) to the escena última (p. 126); the Brevísima of Cádiz from its title (p. 5) to the end of the text
(p. 154); in Sánchez's tomo I, his preface to the Poema del Cid (pp. 306–316) and the poem (pp. 317–459), not his index
of old words after it; in Bécquer's tomo I his Introducción (pp. 57–62) and the leyendas (pp. 65–346), and in tomo II
the leyendas (pp. 13–198), not Desde mi celda after them; in the Comentarios, the Proemio and Libros I to III
(tomo I, pp. 51–305), Libros IV to VIII (tomo II, pp. 15–414) and Libro IX (tomo III, pp. 13–122), not Urteaga's
preámbulo, Riva-Agüero's elogio, the indexes or the Segunda parte; the Breve relación of Filadelfia from the Argumento
(p. 43) to the end of the "pedazo de una carta" Las Casas printed after the colophon (p. 200), not Servando Teresa de
Mier's Discurso preliminar or the errata; the 1874 Cuentos from Fernán Caballero's prefacio (p. 9) to the last copla
(p. 304), not the title pages, the índice (pp. 19–20) or the Library of Congress's binding label (p. 306). The two
Gacetas are read whole. The 1859 Cuentos and the Brevísima of Cádiz were the copies read and corrected first; the 1874
copy and the edition of Filadelfia were tried in their place, and correct.mjs now reads those.

On the GPU above, a page of the Diario (two columns, about 130 lines) takes 11 to 14 s, a page of the other books 4 to
9 s: 8 to 9 hours for the Diario and about 3 for the four books read first. The Tenorio, the Brevísima, the Cid,
Bécquer's two tomes, the Comentarios and the two Gacetas took two hours together.

The Lisbon 1609 Comentarios Reales on archive.org (a 2020 facsimile, two-page spreads in 150 DPI black and white) is
not read: Surya, and Tesseract 5.4 with `spa_old`, both misread a word in three or four there.

## The queue

The French and German works whose transcriptions were left out for departing from their scans, and those that never
had one, are read from scans through a queue: `queue.json` lists the jobs in the order they are read, and
`run-queue.mjs` reads them with ocr.py, one at a time. Every scan in it is set in roman type: Surya cannot read Fraktur
(about 250 to 550 wrong words in 1,000), so a work whose old printings are all in Fraktur is not in the queue.

A job is one ocr.py run:

| Field          | What it holds                                                                                                 |
| -------------- | ------------------------------------------------------------------------------------------------------------- |
| `id`, `work`   | the job, and the work module its reading is for (a work in several volumes has a job for each, and so has each part of a scan bound out of order or taken from another copy, in the order of the text) |
| `lang`         | `fr` or `de`                                                                                                  |
| `group`        | the folder its scan is saved in (`.cache/ocr/dl/<group>/`) and read into (`.cache/ocr/out/<group>/<id>/`)     |
| `printing`     | the printing the scan shows                                                                                   |
| `scan`         | where the scan comes from: an archive.org item, a Commons file or another open host                          |
| `source`       | the file or folder ocr.py reads                                                                               |
| `sha256`       | its SHA-256; for a folder of page images, that of the folder's `sha256.txt`, which lists each image's         |
| `fetch`        | for a scan held only on Commons, the file and the pages fetched (below)                                       |
| `pages`        | the pages read, numbered as the source numbers them: the work only, not the title pages, an editor's preface or notes, tables, indexes, plates or a leaf the scan holds twice |
| `pageCount`    | how many                                                                                                      |
| `options`      | further ocr.py options (`--ppi` for a folder of page images)                                                  |
| `out`          | the output folder: ocr.py writes the reading to `<out>/<source name>/`                                        |
| `type`         | `roman` for every job                                                                                         |
| `witness`      | the second readings for correct.mjs and the measurement: the transcription of the same printing that was left out, archive.org's OCR of the same scan (`<id>_djvu.txt`, beside the PDF), a scan's text layer, a Gutenberg text of the work |
| `note`         | what the pages hold and leave out, and anything particular to the scan                                        |

Each job reads into its own folder, so the works of one volume (three Molière plays in tome II of Louandre, four in
tome III) never write over each other's `text.txt`.

### The scans

The archive.org items are saved in each group's folder as `<identifier>.pdf`, the item's main PDF, checked against
the SHA-1 archive.org lists for it, with `meta-<identifier>.json` (the item's metadata), `<identifier>_djvu.txt`
(archive.org's OCR) and, where the item has them, its hOCR page index and search text and `page_numbers.json`. The
page ranges were set on the PDF's own text (a Google scan with no text layer on its hOCR or `_djvu.xml`) and checked
on its images, not on `page_numbers.json`, whose numbers run on smoothly over a missing or misbound leaf. `sha256.txt`
in each group's folder lists the SHA-256 of its PDFs. A PDF's pages are not always the DjVu's on Commons that the
transcription was made from: where the two differ, the ranges were set on the PDF's own text.

Ten scans are read from DjVu or PDF files on Commons, copies of Gallica's and HathiTrust's: seven that exist only
there, Perrault's Histoires ou contes du temps passé (Barbin 1697), Mme Leprince de Beaumont's Contes moraux (Barba
1806), La Mare au diable (Quantin 1889), L'Aiguille creuse (Lafitte 1912), Du contrat social (Rey 1762), Les Caves du
Vatican (NRF 1922) and the Segond Bible (1910); two whose copies on archive.org lack pages, Mémoires d'un âne
(Hachette 1894) and L'Affaire Lerouge (Dentu 1870); and the eight pages of Les Enfants du capitaine Grant that the
Toronto scan lacks (below). Commons refuses the files themselves to a client without contact details, and nothing here
decodes DjVu, so they are read from Commons' own renderings of their pages, 1920 pixels wide
(`upload.wikimedia.org/wikipedia/commons/thumb/<a>/<ab>/<file>/page<N>-1920px-<file>.jpg`), saved as `p0001.jpg`…
with the file's page numbers. Commons answers about one such request in ten seconds and says HTTP 429 to more, so
`run-queue.mjs` fetches the pages still missing in the background while Surya reads the other jobs (a request every
ten seconds, and after a 429 as long as it asks), reads those jobs once the rest of the queue is done, writes each
folder's `sha256.txt` when it is complete and logs that file's SHA-256 for queue.json. A folder complete when the
queue was written is pinned there already. The renderings are 1920 pixels wide whatever the page's size, read at
`--ppi 400`, or 600 for the small duodecimo of Perrault's 1697 Histoires.

Two scans are PDFs of page images: Rilke's Briefe an einen jungen Dichter (Insel-Bücherei 406, from Monoskop; its
pages claim 72 DPI) and the 1949 constitution of the DDR (twelve one-page PDFs from gvoon.de). Their JPEGs were taken
out unchanged (`pdfimages -j`) into a folder (`de/rilke-briefe-insel/`, `attempts/ddr-gbl-1949-pages/`), read at
`--ppi 225` and `--ppi 300`; the PDFs stay beside them, pinned.

### Checking the page sequence

A scan can lack a leaf, hold one twice or have its gatherings bound out of order, and ocr.py reads and joins whatever
pages it is given; archive.org's `page_numbers.json` smooths such places over (it numbers the Witiko page after a
missing leaf as if the leaf were there). So every scan was checked before its job runs, and the outcome is in the
job's `note`:

    node scripts/ocr/run-queue.mjs --check                  # every job; --only=<id> for some

reads each page's text (the PDF's own text layer through pdftotext, else archive.org's hOCR search text or `_djvu.xml`
beside it), finds the printed page number at the head or foot of each page, groups the pages into runs whose printed
number keeps one distance from the PDF's, and prints each step between two runs, with the words on either side of it,
and each page whose text repeats one a few pages before. A step forward means pages missing or misnumbered, a step
back plates, blanks or a leaf twice. OCR misreads page numbers too ("566" for 366 on page after page), so every step
was read at its seam, in the text and on the page images. The scans with no text here were checked on their images
(the page numbers of Perceval, Tristan, Les Petites Filles modèles, Rilke and the DDR's page PDFs) and the Commons
files against the page list of the Wikisource index of the same file and its proofread pages (Les Caves du Vatican,
which has none, on the PDF's text layer as Commons' file metadata gives it). What was found:

- Pages missing. Mémoires d'un âne (archive.org mmoiresdunne00sg, leaves gone in six places) and L'Affaire Lerouge
  (bub_gb_phNsnNRPep0C: pp. 430, 436 and the last) are read instead from the Gallica copies on Commons that the
  left-out transcriptions were made from; Der Weg ins Freie (bub_gb_sQkPAAAAIAAJ: pp. 428–429) and Mirabeau's tome III
  (bub_gb_EhDGoNVBiwcC: p. 326) from complete copies of the same printings (gesammeltewerkee0003arth,
  discoursetopini00bartgoog). Les Enfants du capitaine Grant lacks a gathering, pp. 297–304, which a second job reads
  from the Commons DjVu of the same scan, into which they were put from a Gallica copy. Mirabeau's tomes I (six leaves)
  and II (p. 132) have no other copy: their notes list the pages, so that the selection leaves out the speeches they
  cut. Witiko lacks pp. 704–705, and no other open copy of the Insel printing of 1959 has been found (its note).
- A leaf twice: Witiko (pp. 714–715) and Montaigne's Journal, tome I (pp. 66–67); the second is not read.
- Gatherings out of order: Les Liaisons dangereuses, tome II (pp. 121–144), read as five jobs in the order of the text.
- Plates and blank leaves bound between the pages, now left out: Les Petites Filles modèles (21 plates), La Mare au
  diable (12), Bougainville (6 maps in tome I, 18 maps and plates in tome II), Danton (2), Joinville (2), the
  manuscript facsimile before Tristan, a blank leaf and a tissue in Le Neveu de Rameau, and the part of Schopenhauer's
  folding table that the scan of Die Welt als Wille und Vorstellung II shoots twice.
- Edges: Perceval's range began on blanks, the title page and a library notice, Les Malheurs de Sophie's in the middle
  of the dedication; Mommsen's took in the table of contents, Mirabeau's tome II its table and Witiko's the half-title
  of the Nachwort. The copy of Du contrat social holds two states of pp. 321–323 and Rey's catalogue: the job reads
  the state the Wikisource text reads.
- Steps that are no gap: the printer's misnumbering in Montaigne's tome II (pp. 122–123 and 532–533 skipped, the text
  and the signatures running on), and the blank page that Google's scan of Jenseits von Gut und Böse leaves out at the
  end of each Hauptstück.

### Running it

    node scripts/ocr/run-queue.mjs                          # the whole queue, in order
    node scripts/ocr/run-queue.mjs --list                   # each job and how many of its pages are read
    node scripts/ocr/run-queue.mjs --from=<id>              # from a job on
    node scripts/ocr/run-queue.mjs --only=<id>,<id>         # some jobs
    node scripts/ocr/run-queue.mjs --only=<id> --pages=374-375   # a trial on two pages of one job
    node scripts/ocr/run-queue.mjs --no-fetch               # fetch nothing; jobs waiting for page images are skipped
    node scripts/ocr/run-queue.mjs --check                  # the page-sequence check (above); reads nothing

It is meant to run in the background for days, and to be stopped and started again at will: ocr.py saves every page
it reads, so a job stopped half-way goes on from where it stopped, and a job whose pages are all read and whose text
was put together from exactly those pages is skipped without loading Surya. A trial's pages are kept and count
towards the full run. A job whose source is missing or does not match its pin is skipped and logged, as is one that
fails; the queue goes on either way. Everything, ocr.py's own output included, goes to `.cache/ocr/queue.log`, with
the time (UTC) each job starts and ends; `.cache/ocr/queue.lock` keeps a second runner from starting while one runs.
`OCR_PYTHON` names another Python than `.cache/ocr/venv/Scripts/python.exe`.

The queue holds 91 jobs and 27,625 pages. At 4 to 9 s a page, and 11 to 14 s for the two-column ones
(the Segond Bible, the Archives parlementaires), that is about 55 to 60 hours on the GPU above. A trial on pages
374–375 of the first job read them at 7.2 s a page, and one on the two pages of Der Weg ins Freie that its first scan
lacked (PDF pp. 430–431 of the complete copy) at 6.6 s.

The pilots (Flaubert's Correspondance, Mommsen, Saint-Simon, the Cahiers de doléances) read about a tenth of a work
too large to read whole before it is known whether its print can be read well enough. The jobs only read: a reading
is vendored only once it is corrected ([Correcting and vendoring](#correcting-and-vendoring)) and measured against the
scans.

### Not in the queue

Works with no scan in roman type of a public-domain printing on an open host:

- Italienische Reise: the Ausgabe letzter Hand (1829) and the Weimar edition (I/30–32, 1903–06) are in Fraktur.
- Deutsche Sagen: the Nicolai volumes of 1816 and 1818 are in Fraktur.
- Der Schatz im Silbersee: the serial in Der Gute Kamerad (1890–91) and the Union book of 1894 (the KMG's scans of
  both) are in Fraktur.
- Vom Kriege: the first edition (1832–34) is in Fraktur; the one roman-type scan (Wilhelmi 1883 and 1888, archive.org
  bub_gb_hjjbntg0_UgC) is Scherff's annotated edition, with his commentary set between the chapters.
- Hiob: archive.org has only the Allert de Lange printing of 1933, for lending; the HathiTrust and DNB copies cannot
  be reached.
- Hotel Savoy, Mario und der Zauberer: only HathiTrust (and Google, in the US) have scans.
- Der Verschollene (Amerika, 1927): ULB Düsseldorf's scan cannot be reached; archive.org has only the cover.
- Sternstunden der Menschheit: no scan of the 1927 Insel-Bücherei volume; archive.org has the 1943 edition, for
  lending.
- Brief an den Vater: no scan of the 1952 Neue Rundschau or of the 1953 book.
- The King's trial in the Archives parlementaires: tomes 53 and 57 are on no open host (54 to 56 are on
  archive.org), so only the sessions of 1789 in tome 8 are queued.

Where the printing a left-out transcription was made from is only on Commons, as a Gallica DjVu, and archive.org has
the same work in another printing of its time, that printing is read instead (each job's `note` says so): Les
Petites Filles modèles (the first edition, 1858, not Hachette 1918), Une vie (another Ollendorff printing) and Le Feu
(Flammarion 1917, not 1916). Mémoires d'un âne and L'Affaire Lerouge were queued so too, from archive.org's copies,
until the check found pages missing in both (above). Die Welt als Wille und Vorstellung is read from Berndl's edition
(Georg Müller, 1912–13), whose first volume prints the text of 1819 and lists every change of 1859.

## Correcting and vendoring

What follows, to [French](#french), is how the Spanish works are corrected; the French works, which have more than
one witness of their printing, are corrected otherwise (below).

`correct.mjs` compares each text Surya read with another engine's OCR of the same scan and takes the other reading's
word only where the work itself shows it is right. Its header comment states the rule in full; in short, the two
readings must line up around the word, differ by one or two known OCR confusions (y/v, n/u, c/e, rn/m, li/h, cl/d,
I/l/1, 0/o, f/s) or by a mark the edition does not print (å, ė, Š, a grave in a print that sets acutes), the other form
must be common in the work or in the Spanish books already built, and Surya's form must be one that neither the corpus
nor the rest of the work bears out. Accents, ñ and ü stay as Surya read them, since these editions accent words their
own way: the letters a confusion takes from the other reading come without its marks ("ltem" becomes "Item", not the
"Ítem" archive.org reads), and the other reading's mark is taken only where Surya's letter bore one the edition does
not print.

Then the stops: Surya often reads a comma at a line's end, or a speck, as a full stop, which leaves a "." before a
lower-case word ("diez leguas. donde", "que aquel. señor"). Where the two readings line up around such a stop (two
words on either side), and the other reading has a comma there, the stop becomes a comma; where it has no mark, the
stop goes. A stop is touched only within a paragraph (spaces and at most one line break after it, as in verse), never
before a capital, and never after an abbreviation: `ABBREVIATIONS` lists them (SS. MM., Excels., Cels., Sr., Sres.,
núm., art., id., etc., mrs. and the like), and any single letter but the words a, e, o, u and y counts as one (V. M.,
S. S., D., an initial), as does a single figure (an ordinal's, "8.ª ed."). Where the other reading has no mark and the
two words make one the work has often ("la Cá. mara", "ante. rior"), the stop is a hyphen both read wrong, and it stays.
Everything else stays as Surya read it.

The second readings:

| Work                         | Sources (`.cache/ocr/out/`)                       | Second reading                                   |
| ---------------------------- | ------------------------------------------------- | ------------------------------------------------ |
| diario-de-sesiones-1931      | `cortes/C-*` (61 sessions)                        | the PDFs' text layer (no accents)                |
| el-sombrero-de-tres-picos    | `books/elsombrerodetr00alar`                      | `.cache/ocr/dl/ia/sombrero_djvu.txt`             |
| cuentos-y-poesias-populares-andaluces | `books/cuentosypoesiasp00caba`           | `.cache/ocr/dl/ia/<id>_djvu.txt`                 |
| cartas-de-relacion           | `books/cartasyrelacione00cort`                    | `.cache/ocr/dl/ia/cortes_djvu.txt`               |
| libro-de-la-vida             | `books/vida-de-santa-teresa-1873`                 | `.cache/ocr/dl/ia/teresa_djvu.txt`               |
| don-juan-tenorio             | `books/donjuantenoriodr00zorr_0`                  | `.cache/web/es/archive/<id>_djvu.txt`            |
| brevisima-relacion           | `books/breverelaciondel00casa`                    | `.cache/ocr/dl/ia/<id>_djvu.txt`                 |
| cantar-de-mio-cid            | `books/colecciondepoesi01snuoft`                  | `.cache/web/es/archive/<id>_djvu.txt`            |
| leyendas-becquer             | `books/obrasdegustavoab01bc`, `…02bc`             | `.cache/web/es/archive/<id>_djvu.txt`            |
| comentarios-reales           | `books/loscomentariosre01vega`, `…02vega`, `…03vega` | `.cache/web/es/archive/<id>_djvu.txt`         |
| constituciones-espanolas     | `gazeta/1931-344-A01578-01588`                    | the PDF's text layer                             |
| ley-de-enjuiciamiento-criminal | `gazeta/1882-260-A00803-00806`                  | the PDF's text layer (`.cache/web/es/boe/gazeta/`) |

Run it from the repository's root with Node 22:

    node scripts/ocr/correct.mjs [--only=<work id>,…] [--vendor]

It writes, for each source, `.cache/ocr/corrected/<work id>/<source>.txt`, `<source>.pages.json` (the page index),
`<source>.corrections.tsv` (each correction: word number, offset, page, the two forms, the other reading's, the rule
and the counts that decided it; a stop is logged with the number of the word before it, its own offset, the two words
with Surya's mark, the new one and the other reading's between them, and the rule `stop/comma` or `stop/none`) and
`<source>.disagreements.tsv` (every disagreement, with why it was left), and `.cache/ocr/corrected/summary.json`
(`stops`: how many of the corrections are stops). `--vendor` also writes the ZIPs below, for the works it may vendor (see
[Footnotes](#footnotes)). The same inputs give the same ZIPs byte for byte: the corpus is read through git at the
commit `CORPUS_COMMIT` names, and the ZIPs carry fixed dates. The text layers are read with xpdf's pdftotext 4.00, the
one Git for Windows ships (`PDFTOTEXT` names another; a different version may line up a few words differently).

A ZIP holds, for each source in reading order, `<source>.txt` and `<source>.pages.json`: `{"source", "pages"}`, each
page that gave text as `[page, printed number or null, start, end]` (1-based PDF page, code point offsets into the
corrected text, end exclusive). Work modules read them with `ocrSources(file, sha256)` (scripts/works/es/_ocr.mjs).

| ZIP                                                                    | SHA-256                                                            |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `scripts/sources/el-sombrero-de-tres-picos/alarcon-1885-ocr.zip`       | `f39f9bb5f87a492cb1d84558a00fb279446f570966740e3847ba3f021ff00ee6` |
| `scripts/sources/cartas-de-relacion/gayangos-1866-ocr.zip`             | `d5e7a3ea4a8b5a7bc96321903b7268cfeba3cc0f066813c0648cb6926362e773` |
| `scripts/sources/libro-de-la-vida/fuente-1873-ocr.zip`                 | `238b385c5939a81679f5f458da796edd49915581a523f10a0b68c9af2313f197` |
| `scripts/sources/leyendas-becquer/fe-1885-ocr.zip`                     | `752b9ab9a61b003debb9792fc60c89a84fe52fb1215671cee9f7db3ac0ba792f` |
| `scripts/sources/constituciones-espanolas/gaceta-1931-ocr.zip`         | `e03c9a808f89da757ef50a07ed37b5f16424f54c71ed06f312451d8ba957ee82` |
| `scripts/sources/ley-de-enjuiciamiento-criminal/gaceta-1882-ocr.zip`   | `c4af07756e196ce290325740a15faff0b41a99c2c932b47ef2171995f43ba2f6` |

The other works are corrected but not vendored: their OCR texts did not reach the bar, and they are held back
(`hold` in `WORKS`), so neither their ZIPs nor work modules for them are in the repository. A work is shipped from
OCR only where, read against the scans on passages drawn at random (eight or more, found through the page index), it
keeps about 2 wrong words, accents or marks in 1,000 or fewer. Each was given one try:

- The Diario de Sesiones, read after its work module's own passes (the accents, the ñ, the roll calls' J, the rule
  between the columns and the worn f put right): 5 in 1,050 words on 24 passages, about 5 in 1,000.
- The Cuentos y poesías populares andaluces, the 1874 copy, which reads the speaker names and headings the 1859 scan
  garbled (in small capitals, which it sets now in capitals, now not: "CALIXTO." and "Calixto."): 7 in 1,194 words on
  ten half pages, about 6 in 1,000. A semicolon read as a colon, "va" and "Aver" left for "ya" and "Ayer", where both
  are words, a note call left in the text ("requinto 1") and a speck read as a stop. The notes ocr.py found are
  Fernán Caballero's own.
- The Brevísima, the edition of Filadelfia: 16 in some 1,170 words on ten half pages, about 14 in 1,000. Surya misreads
  its type often ("pavio", "per", "Haman", "elaro" for navio, por, llaman, claro), and a "v" for "y" beside another
  misreading is not lined up to be put right.
- The Cid: 4 in some 1,100 words on ten half pages of the poem, about 4 in 1,000, even counting as removed every page
  number, verse number, catchword, signature and "(" turnover (see below): Sánchez's worn type ("Ducro", "pueiras",
  "milores" for Duero, puertas, miiores) and his braces read as letters ("ÇEl"). So the furniture was not taken out.
- The Tenorio: archive.org's text, tried as the base in place of Surya's (44 in 1,000), kept 23 in some 610 words of
  verse and stage directions on eight passages, about 38 in 1,000, before any speaker label. It sets a page's labels
  in a block apart from the verse, and on the odd pages the scan cuts them at the gutter (p. 13 "tt." for Butt., p. 17
  "ntellas." for Centellas), so no reading of this scan puts them right.
- The Comentarios Reales: 7 in 1,069 words of the body on eight passages, Urteaga's leaked notes aside, about 7 in
  1,000 ("padie", "de!", "lucas", "brave" for padre, del, Incas, bravo, and a drop capital lost). They are refused for
  their notes as well (below), and since the body alone misses the bar, the notes were not taken out of the text.

### Footnotes

A ZIP never holds `pages.json`, where ocr.py puts the footnotes it finds. A note it did not find (one the layout pass
took for body text, in type it did not read as smaller) runs into the text, though, and the correction cannot tell it
from the text, so it stays in the corrected text. The rule:

- Footnote text the OCR ran into the body may stay in a ZIP only where the notes are in the public domain, and the
  work module must remove it. So it is in the Vida, whose ZIP holds some of Vicente de la Fuente's notes (he died in
  1889: "(1) Debiera decir podian…", "Rectificóse ya en la edicion de Rivadeneyra."), which the module's `LEAKS` take
  out; in the Cartas, which hold some of Pascual de Gayangos' (died 1897: "Cuernabaca.", "Hallase tambien escrito
  Cecoael y Lecoalt."), taken out by its `ERRATA`; and in the Sombrero, which holds the 1885 edition's unsigned note on
  the review it prints as a prologue ("…hemos elegido éste para insertarlo aquí por vía de Prólogo."), left out with
  the review's pages.
- For an edition whose notes are protected, the script refuses to vendor: Horacio H. Urteaga's (died 1952) in the
  Comentarios Reales, protected in Spain until the end of 2032. ocr.py left some of them in the text (paragraphs
  opening "(25) Acerca del diluvio…", and on vol. 1, p. 64, a note run into the body).

What correct.mjs enforces: every work names whose notes its print sets beside the author's own (`notes` in `WORKS`:
who, and the year they died, or for notes nobody signed the year they were printed; none for an official record such
as the Diario or a Gaceta), and `--vendor` writes no ZIP for a work that names none, nor for one with notes still
protected in Spain (`protectedUntil`: 80 years after the death of an author who died before 7 December 1987, 70 after
a later one, to the end of the year; unsigned notes, 80 years after they were printed). A work named in `--only` and
refused fails the run. What it cannot enforce is the module's part: that the notes left in a ZIP stay out of the book.

### What the texts still hold

Read against the scans on sample pages, the corrected texts keep these faults, which a work module has to handle or
which rule a work out:

- Words: Surya drops accents on í in several prints (the Diario's "podia", "dia"; the 1905 Tenorio's "aqui", "alli",
  "mia"), reads ¡ as ";" or "i" and ¿ as "z" or "g", and sets dialogue dashes as "-". Single "va" and some "vo" for "ya"
  and "yo" are left where the corpus or the work cannot tell them apart.
- Stops: where the print has a speck at a line's end and no mark, Surya may read a stop and the other reading a comma,
  and the comma stands for nothing the print sets ("he de estar, identificado", "¿Qué quiere, decir", "tuvo el,
  cargo", "en leyes, especiales"): one of 20 stops changed, checked at random on the scans, more often in the Diario,
  whose text layer reads specks as commas. A stop before a lower-case word stays where the two readings do not line
  up: the Diario's text layer reads stretches of some hundreds of words in another order, about a sixth of each
  session, which leaves about 300 such stops there, among them the ends of the roll calls' lines, where a name's J
  read as l ("liménez", "luarros") opens the next line in lower case; some 20 stay in the Cartas, 10 in the Leyendas, 6 in the Sombrero and 4 in the Vida, where the print sets some ("estaban.
  aunque", p. 716). A word broken at a line's end whose hyphen Surya read as a stop stays broken ("la Cá. mara", "muy
  ras. gados").
- Furniture: note calls that matched no note stay in the text ("(23)", "†", a superscript "1", which Surya also reads
  as a lone "i" in the Cartas), and so do the notes ocr.py did not find (see [Footnotes](#footnotes)); in the Cid, page
  numbers, signature marks and catchwords, show-through read as words, and Sánchez's turned-over half-lines, set on
  the next line after "(", split their word ("pre( ciada", "arran(cada"); Urteaga's plate captions in the Comentarios.
- Layout: in the 1905 Tenorio speaker names often stand apart from their lines or after them, and on the odd pages
  the scan cuts them at the gutter; in the 1931 Gaceta's three columns some lines and words land in the wrong column.
- Pictographs Surya put for marks it could not read (braces, decorated initials): U+1F000 and above, and the first
  letter of a chapter set as a drop capital is missing in the Comentarios ("ABIENDO" for "HABIENDO").

### French

The French jobs of the queue are corrected against every witness of the printing Surya read, which queue.json names in
each job's `witness`, and French marks (é è ê à ù ç ë ï œ æ) are letters like any other. `FRENCH_WORKS` names each
work's jobs, in reading order, and each job's witnesses, every one pinned by SHA-256:

| Witness      | `kind`          | What it is                                                                                         |
| ------------ | --------------- | -------------------------------------------------------------------------------------------------- |
| `archive`    | `ocr`           | archive.org's OCR of the same scan (`.cache/ocr/dl/<group>/<id>_djvu.txt`, pinned as a file), its running heads ("574 LE TARTUFFE.") taken out |
| `wikisource` | `transcription` | the fr.wikisource transcription of the same printing that was left out, its pages as MediaWiki renders them (`.cache/web/fr/ws/parse-<revid>.json`), pinned by the SHA-256 of the witness text made of them: its marked corrections ({{corr}}) set back to the print's reading, what it hides cut, its headings counted as no reading, and with `nameStop` a stop after each speaker's name, as the print sets one |
| `gutenberg`  | `transcription` | a Project Gutenberg HTML ebook transcribing the same printing (`.cache/web/fr/gutenberg/pg<n>-images.html`, pinned as a file), read between its start and end markers without its notes and their calls (`gutenbergWitness`): Le Barbier de Séville's |

A text of another printing (`printing: "other"`) has no vote. A rendered page carries the scan pages it transcludes as
they stood when it was fetched, so a cache fetched again may give another witness text, which fails the run on its pin
instead of changing the correction.

    node scripts/ocr/correct.mjs --only=le-tartuffe [--vendor]

For each job, in this order:

1. The notes ocr.py ran into the text are cut. Louandre's Molière sets its notes at the foot of the page, and ocr.py
   set apart those of 33 of the 89 pages of Le Tartuffe but ran those of 17 into the text, among them the Mauvilain note
   and the list of Molière's actors under the cast (p. 383). `leakedNotes` finds them by the transcription, which sets
   its notes apart: the words that end a page after the last run of three it has, six or more, of which it has at most
   a fifth; a heading at a page's foot, which it sets its own way, is never one. A fragment of a note elsewhere is cut
   where the work names it (`fragments`: "(Aimé Martin.)" between two lines of verse on p. 448). The work names the
   pages notes are cut from (`leaks`), and `--vendor` refuses it where the notes found are not those, and a work with
   notes and no transcription of its printing to find them by. Everything cut is in `<job>.notes.tsv`.
2. What remains is lined up with every witness, word by word, without marks or case (`frenchUnits`). Where every
   reading agrees, Surya's stands. A disagreement is a word, the marks between two words (compared without spaces:
   French spacing is set by the work module), or a span where a reading splits, joins, adds or leaves out words; a
   span only archive.org's OCR garbles ("DOP.INE") while the transcription reads it word for word is compared word by
   word without it.
3. The witnesses of the printing settle it (`settle`):
   - Surya's reading stands where the transcription reads it so (archive.org's OCR misread it), or where it departs
     from it as it does SYSTEMATIC (5) times or more across the work where archive.org's OCR reads as Surya does, and no
     other witness reads as it does: Louandre's "étoit", "ame" and capital "A" are its "était", "âme" and "À" (162, 32
     and 50 times in Le Tartuffe), and it leaves out commas both OCR readings have (44 times; eight read on the scans
     all had the comma). An OCR reading that differs from Surya's in its marks alone is still read on the page there
     ("connoit" where Surya reads "connoît" and the transcription "connaît").
   - The majority's reading (more than half of the witnesses that read the place) is taken where it differs from
     Surya's by known OCR confusions (`FRENCH_CONFUSIONS`: the Spanish ones and o/q, O/Q, i/j, l/j, I/J, b/h, B/R, E/F,
     t/l, f/t, e/o, as in "Oue", "i'ai", "DOBINE", "FLMIRE") and its form is common in the work or the corpus (the
     French books of public/books at `FRENCH_CORPUS_COMMIT`), Surya's form being borne out by neither where one witness
     alone reads the place; where it differs by a cedilla or a ligature Surya missed ("facon", "recoivent") and the
     corpus does not know Surya's form; and between words, where two witnesses read a comma for Surya's stop or a
     semicolon for its colon (`PUNCTUATION_CONFUSIONS`), or a mark Surya left out (`LOST_MARKS`).
   - An accent is never taken. The witnesses set modern accents, archive.org's OCR by its dictionary and the
     transcription by its spelling, and the print sets those of its day and of its type, which Surya reads as they
     stand: of the 106 accents both witnesses of Le Tartuffe read otherwise than Surya, all read on the scans, the
     print had Surya's in 70 ("grace", "pere", "apres", "dignites", "precises", "piéges", and a misprint's "l'héure"),
     the witnesses' in 35 ("blâmer", "obligeât", "assurément", and circumflexes the worn type shows as one stroke, which
     Surya read as a grave: "honnête", "même", "suprême"), and another in one ("déja" for Surya's "deja"); the 10
     cedillas of an earlier sample were all the witnesses'.
   - A note's call the transcription leaves out with its note ("cœur 2.") is left to the work module, which takes the
     calls out ("call" in the log).
   - Every other disagreement is to be read on the page image. Where an OCR reading agrees with Surya and the
     transcription reads otherwise, it is read too: in this print both OCR readings take a comma at a line's end for a
     stop ("fanfarons de vertu." and "Il est besoin." for "vertu," and "besoin,").
4. The changes are made, and the page index moved to match.

It writes, for each job, `.cache/ocr/corrected/<work id>/<job>.txt` and `<job>.pages.json` (as for Spanish),
`<job>.corrections.tsv` (what was taken), `<job>.disagreements.tsv` (every disagreement: page, printed number, offset in
the vendored text and in Surya's text with the notes cut, kind, Surya's reading, the reading put in, each witness's,
the verdict, "taken", "kept", "call" or "read", why, and the counts that decided a word), `<job>.review.tsv` (those to
read: page, printed number, offset, kind, Surya's reading, each witness's, why, and a snippet, the shortest stretch of
the vendored text around the place that occurs in it once) and `<job>.notes.tsv`. A work module reads the review list
on the page images and turns what it finds into errata, each written as its snippet and the print's reading. Offsets
are code points, and tabs, line breaks and backslashes in the TSV files are written `\t`, `\n` and `\\`.

`--vendor` writes the work's ZIP: `<job>.txt` and `<job>.pages.json` for each job, as the Spanish ZIPs hold them, read
with `ocrSources` (scripts/lib/sources/ocr.mjs). Louandre's notes outside the pages a job reads (the title and the
Notice before Le Tartuffe, pp. 364–373) are never read, those at the foot of its pages are cut (1. above), and the
calls are left to the module. A scrap of a note that the cut does not find stays in the ZIP only as
[Footnotes](#footnotes) allows, for notes in the public domain, and the work module takes it out (the first lines of
some of the editors' notes and variants in Le Barbier de Séville, below). So each work names whose notes its print
sets beside the author's own (`notes` in `FRENCH_WORKS`: who, and the year they died, or for notes nobody signed the
year they were printed), and `--vendor` refuses a work whose notes are still protected in France
(`frenchProtectedUntil`: to the end of the 70th year after the note-writer's death, 30 more for one "mort pour la
France", or after the year unsigned notes were printed; Code de la propriété intellectuelle, L. 123-1, L. 123-3 and
L. 123-10). Louandre died in 1882, d'Heylli in 1902 and Fernand de Marescot in 1880 (the BnF's authority record), and
the one note of the Nelson Marivaux is unsigned (1915).

| ZIP                                                                  | SHA-256                                                            |
| -------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `scripts/sources/le-tartuffe/louandre-1910-ocr.zip`                  | `7ffcf3660c44b1cfc5596bc7670978c8d56b9ea056c03a4ae0bc661bb554b65b` |
| `scripts/sources/le-misanthrope/louandre-1910-ocr.zip`               | `5b71bbf704027fa1923f8e7505f260678ec1053710786d6de6071158f8ac57e8` |
| `scripts/sources/le-bourgeois-gentilhomme/louandre-1910-ocr.zip`     | `9c817658e96934b1c7be58ba0c174b5d93242aa955a7cb7a8d7f9be97faa9bda` |
| `scripts/sources/les-fourberies-de-scapin/louandre-1910-ocr.zip`     | `3de545d94685fbf84d26afecb6e1bcf2e94c29b7a5e120d4585158fdecc08c23` |
| `scripts/sources/les-femmes-savantes/louandre-1910-ocr.zip`          | `cff05e3becb3de0ee0ec6571e118f31478efb83450b15fe0a228c5defa483395` |
| `scripts/sources/le-jeu-de-l-amour-et-du-hasard/nelson-1915-ocr.zip` | `5a763c2c3ef5630464572e5e351e9b3b86d6300290b344ba1ec4344b25f2ce3b` |
| `scripts/sources/le-barbier-de-seville/heylli-1869-ocr.zip`          | `84decaf2864388749cb6493003fa69ba3c2a34bcc5ad618bb7c4a6f261046d4d` |
| `scripts/sources/les-malheurs-de-sophie/hachette-1929-ocr.zip`       | `aea8e164688676896dff2d89904c4359cc1b3ddad4b24f809b243e7d0c6ac3b3` |

Le Tartuffe (job `le-tartuffe`, tome II of Louandre's Molière, Charpentier 1910, pp. 374–462; witnesses archive.org's
OCR of the same scan and the transcription's nine pages, the Préface, the three Placets and the five acts): 23,926
words once 17 notes and a fragment are cut; 2,721 disagreements, of which 442 taken, 1,566 kept, 24 note calls and 689
to read on the page images (148 marks between words where an OCR reading agrees with Surya and the transcription does
not, 122 accents, 93 words all three read otherwise, 87 words that differ by no known confusion, the rest spans and
other marks). Read against the scans on ten half pages drawn at random (pp. 375, 379, 398, 399, 403, 438, 441, 444,
452, 461; about 1,600 words), the vendored text kept one wrong mark outside the places listed for reading ("connoît"
for the print's "connoit", where archive.org's OCR garbled the word and the transcription reads "connaît"): about 0.6
in 1,000 once the listed places are read. (The reading also found "lls" for "Ils" after a note on p. 399, which the
rules now take, the notes being cut before the readings are lined up.)

Each work module reads every place of its list on the page images and puts in what the print has there; the book it
builds is then measured as the Spanish ones are, on passages drawn at random and found through the page index, read
word by word and mark by mark (faults found so are put right, and counted here):

- Le Tartuffe: the 713 places (the 689 and the 24 calls), 404 of them put right. Built book: 5 faults in 1,361 words on
  ten passages, then none in 1,187 words on eleven more and none in about 640 on four runs more; 5 in about 3,190,
  about 1.6 in 1,000. Read against the rest of the edition, nine circumflexes the worn type shows as one stroke, which
  Surya read as a grave ("honnète", "fète", "mème", "suprème"), were found and put right.
- Le Misanthrope (job `le-misanthrope`, tome II, pp. 180–249; witnesses archive.org's OCR and the transcription's five
  acts): notes cut from 12 pages; 2,042 disagreements, of which 287 taken, 1,116 kept, 12 note calls and 627 to read,
  all read, 420 put right. ocr.py found p. 245 illegible and gave no text for it (Célimène's letters, Act V, scene 4):
  the module puts the page in as read on its image. Built book: 2 faults in about 970 words on ten passages, then none
  in about 620 on four runs more, about 1.3 in 1,000.
- Le Bourgeois gentilhomme (job `le-bourgeois-gentilhomme`, tome III, pp. 237–337; witnesses archive.org's OCR of tome
  III and the transcription's five acts): notes cut from 17 pages; 3,785 disagreements, of which 441 taken, 1,154 kept,
  18 note calls and 2,172 to read, the 926 of them inside the speeches read (the rest fall in the directions, headings
  and cast lists, which the book leaves out). ocr.py dropped two lines as repetitions (p. 248 "La, la, la", p. 259
  "R, R, RA"), which the module puts back. Built book: no fault in 757 words on twenty passages, then 2 in about 590 on
  four runs more (the print's "collége", twice on p. 270, set as every reading had it, "collège"); 2 in about 1,350,
  about 1.5 in 1,000.
- Les Fourberies de Scapin (job `les-fourberies-de-scapin`, tome III, pp. 421–486; the same witnesses, the
  transcription's three acts): notes cut from 8 pages; 2,014 disagreements, of which 232 taken, 911 kept, 8 note calls
  and 863 to read, the 681 inside the speeches read. Built book: no fault in 816 words on twenty passages.
- Les Femmes savantes (job `les-femmes-savantes`, tome III, pp. 515–591; the same witnesses, the transcription's list of
  characters and five acts): notes cut from 15 pages; 2,476 disagreements, of which 399 taken, 1,100 kept, 20 note calls
  and 957 to read, the 762 inside the speeches read. Two lines of Trissotin's sonnet that the notes' rule cut with a
  note on p. 548 are put back by the module. Built book: 3 faults in 1,587 words on forty passages, about 1.9 in 1,000.
- Le Jeu de l'amour et du hasard (job `le-jeu-de-l-amour-et-du-hasard`, Marivaux's Théâtre, Nelson [1915], tome I,
  pp. 353–438; witnesses archive.org's OCR and the transcription's three acts): one unsigned note (p. 385), which ocr.py
  set apart; what the notes' rule cut from 7 pages and the 7 "calls" are the pencil marks of the scanned copy. 618 disagreements, of which 135 taken, 245 kept
  and 231 to read, all read. ocr.py filed a line of the text as a note ("DORANTE. Vous m'aimez donc ?"), which the module
  puts back. Built book: no fault in 1,605 words on ten runs of four passages.
- Le Barbier de Séville (job `le-barbier-de-seville`, the reprint of Ruault's edition of 1775 by G. d'Heylli and F. de
  Marescot, 1869, pp. 91–254; witnesses archive.org's OCR and Project Gutenberg's ebook #36826, a transcription of this
  reprint, `pg36826-images.html`, SHA-256 `8aa60014e609ba59b6c3a009d214d278894a9787a74baf065c8095eeea6fd298`, read
  between its start and end markers without its notes and their calls): notes cut from 36 pages; 1,808 disagreements,
  of which 37 taken, 1,358 kept, 24 note calls and 389 to read, all read. The ZIP still holds the first line of some of
  the editors' notes and variants, which the layout pass ran into the text ("1. Variante 4.", "1. Imbroglio."); the
  module's errata take them out. Built book: no fault in 1,174 words on ten runs of three passages.
- Les Malheurs de Sophie (job `les-malheurs-de-sophie`, Hachette's Bibliothèque rose illustrée, printed 1929,
  pp. 11–256; witnesses archive.org's OCR and the transcription's 22 chapters): the line at the foot of p. 165 and
  the author's own note on p. 173 cut; 1,101 disagreements, of which 117 taken, 613 kept and 371 to read, all read. Built
  book: 2 faults in 1,923 words on twelve stretches, about 1 in 1,000.

Corrected and not vendored, and not in `FRENCH_WORKS`:

- Dom Juan and L'Avare (Louandre, tomes II and III): their lists (767 and 1,231 places) are not read yet. ocr.py found
  pp. 24, 28 and 43 of L'Avare illegible, which would have to be read on their images.
- Le Mariage de Figaro (the same reprint as the Barbier, 1785 text): 3,572 places to read, since its only witness of the
  printing is archive.org's OCR (Gutenberg's #20577 is of another printing of 1785 and has no vote), and the editors'
  variant lines run into the text.
- La Puce à l'oreille and Un fil à la patte (Feydeau, 1910 and 1903): 9 wrong in about 500 words and 5 or more in about
  420, before their lists (1,628 and 1,184 places) were read.
- Contes de ma mère l'Oye (Barbin, 1697): about 62 wrong in 1,000 on nine pages once the mechanical places were
  settled. Surya ran letters of the facing page's margin into the text on 71 pages and lost the openings beside the
  drop capitals, and the transcription writes the long s in Cendrillon and modernises some pages, so the work would
  need its 235 pages read whole.

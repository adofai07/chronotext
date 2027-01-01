# OCR

`ocr.py` reads scanned pages with [Surya](https://github.com/datalab-to/surya) (or PaddleOCR-VL, a second reading)
and writes each source as one UTF-8 text file with a page map; `ocr_fraktur.py` does the same for Fraktur with
[Kraken](https://github.com/mittagessen/kraken) ([Readers](#readers), [Fraktur](#fraktur)). Their docstrings say what
they keep, drop and join. `run-queue.mjs` runs them over the queue of scans ([The queue](#the-queue)), and
`servers.mjs` the servers Surya 2.5 and Paddle read from. `correct.mjs` then corrects those texts against other
readings of the same scans and vendors them (see [Correcting and vendoring](#correcting-and-vendoring)): a vendored OCR
text is a source's corrected `text.txt` with a page index, never its `pages.json`.

Everything else lives under `.cache/ocr/` (ignored by git): the Python environments, the llama.cpp build, the readers'
models, the downloads and the output.

## Readers

A reader is named by `--reader`, to ocr.py for the first three below and to ocr_fraktur.py for Kraken. Each page's
JSON records what read it, and both scripts refuse a folder holding pages another reader read, so that a reading is
never put together with another reader's pages. Surya 0.17.1's output root holds its readings alone; Kraken reads only
the Fraktur jobs, which Surya 2.5 never reads, into Surya 2.5's root (each job has a folder of its own):

| Reader           | What reads                                                                         | Python environment         | Output root              |
| ---------------- | ---------------------------------------------------------------------------------- | -------------------------- | ------------------------ |
| `surya-0.17.1`   | Surya 0.17.1 in ocr.py's own process, on torch (layout, line detector, recogniser) | `.cache/ocr/venv/`         | `.cache/ocr/out/`        |
| `surya-2.5`      | Surya 2.5 on llama.cpp's server, through the surya-ocr 0.24.1 client               | `.cache/ocr/s25/venv/`     | `.cache/ocr/out-s25/`    |
| `paddle-1.8`     | PaddleOCR-VL 1.8 on llama.cpp's server (the German works' second reading)          | `.cache/ocr/s25/venv/`     | `.cache/ocr/out-paddle/` |
| `kraken-ppocrv6` | Kraken 7.3 with PP-OCRv6, on the CPU (the Fraktur jobs: [Fraktur](#fraktur))       | `.cache/ocr/fraktur/venv/` | `.cache/ocr/out-s25/`    |

Surya 0.17.1 read the Spanish works and the 8 French works vendored so far, and their readings stay as they are, so
that the vendored ZIPs can be made again byte for byte (ocr.py still puts them together exactly so). Every other work
in roman type is read with Surya 2.5: on the OCR pilot's 38 test pages it made about half of Surya 0.17.1's errors
(13.7 against 33.7 in 1,000 words of French roman type, 7.5 against 14.3 in Spanish, 1.0 against 5.7 in German roman
type) and kept the old spellings (all 53 forms in -oi-). The works in Fraktur are read with Kraken.

### Surya 0.17.1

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
separate server. Surya 0.17.1 also predates transformers 5, hence the pin.

On first use Surya fetches its checkpoints from models.datalab.to (about 3 GB) into `MODEL_CACHE_DIR`, which the script
sets to `.cache/ocr/models`: `text_detection/2025_05_07`, `text_recognition/2025_09_23` and `layout/2025_09_23`. Each
page's JSON records the Surya, torch and transformers versions and the resolutions it was read at.

### Surya 2.5 and PaddleOCR-VL 1.8

Both run on llama.cpp's `llama-server`, the official Windows build b13852 for CUDA 12.4, which runs on the system's
CUDA 12.6 runtime. Surya 2.5 is read through the surya-ocr 0.24.1 client (no torch): its full-page reading, which
returns each page as blocks in reading order, each with its layout label (page header, text, section header,
footnote...) and its text in HTML. Paddle is sent the page with its card's prompt, `OCR:`, at temperature 0, and
returns plain text. Everything is under `.cache/ocr/s25/`:

    # the llama.cpp build, unpacked as it is
    curl -fsSLO https://github.com/ggml-org/llama.cpp/releases/download/b13852/llama-b13852-bin-win-cuda-12.4-x64.zip
    unzip -q llama-b13852-bin-win-cuda-12.4-x64.zip -d .cache/ocr/s25/llama-b13852
    # the GGUFs, into .cache/ocr/s25/models/ (the table below)
    # the client, from the pinned wheels below, saved as .cache/ocr/s25/requirements.txt
    py -3.10 -m venv .cache/ocr/s25/venv
    .cache/ocr/s25/venv/Scripts/python.exe -m pip install --no-deps --require-hashes --only-binary=:all: \
        -r .cache/ocr/s25/requirements.txt
    node scripts/ocr/servers.mjs check      # the build and every GGUF against their pins

| File                                                     | Source                                                    | Bytes         | SHA-256                                                            |
| -------------------------------------------------------- | --------------------------------------------------------- | ------------- | ------------------------------------------------------------------ |
| `llama-b13852-bin-win-cuda-12.4-x64.zip`                 | github.com/ggml-org/llama.cpp, release b13852             | 393,162,362   | `18aaf96afafe7ee07391a04960a06742634fd35abdbd1fdce3939cd8406a8a56` |
| `s25/models/surya-2.5.gguf`                              | huggingface.co/datalab-to/surya-ocr-2.5-gguf              | 1,180,178,976 | `45fa3e587cf5a475f06e949fbe40e67b759dbcee1830e7effbcb172445d4b6bf` |
| `s25/models/surya-2.5-mmproj.gguf`                       | the same                                                  | 207,345,920   | `f245dbf784cf73683a273a37fefae0d0d7983b083a5d2fecf9309476f861f659` |
| `s25/models/PaddleOCR-VL-1.8-GGUF.gguf`                  | huggingface.co/PaddlePaddle/PaddleOCR-VL-1.8-GGUF         | 935,768,736   | `01583c92c074f87c87b6b79f40097848fdc79c752eb312dd77dfed4af61414ac` |
| `s25/models/PaddleOCR-VL-1.8-GGUF-mmproj.gguf`           | the same                                                  | 881,770,560   | `7562bdda11508e21e988791409a01b2e65a7e7dd97d8ecd5baec475ec76ab567` |

`llama-server --version` reports build 13852, commit 9bee00577. The client's wheels, all from files.pythonhosted.org
(36 packages; no torch, and no transformers, which only surya-ocr's GGUF-building script imports):

    annotated-types==0.8.0 --hash=sha256:f072f4d804ea359e4eaf198b1af7a8b0943881a87f31bb764f8bf219bb9419e0
    anyio==4.16.0 --hash=sha256:c66ae634e0b8228396b801741beb3294326d4b6102f7bba4041c0dfb58c29026
    beautifulsoup4==4.15.0 --hash=sha256:d6f88de62e1d4e38ecb1077eb9724cd0eff29d2a08ca16a401e9b9e93f117cf9
    certifi==2026.11.20 --hash=sha256:7422df25243767b9877031a2248cb14d09ddac9beee846f4cef3d5c9191d488f
    click==8.5.1 --hash=sha256:8bb5376d2006950386f8c6427613334a2acadc5f559cb80e638d00b4df957e37
    colorama==0.4.6 --hash=sha256:4f1d9991f5acc0ca119f9d443620b77f9d6b33703e51011c16baf57afb285fc6
    distro==1.9.0 --hash=sha256:7bffd925d65168f85027d8da9af6bddab658135b840670a223589bc0c8ef02b2
    exceptiongroup==1.3.2 --hash=sha256:41c6a70dfec22050d3d8b43386b059a4dc0bca3f3d40a40971cb206fff1785af
    filelock==4.1.0 --hash=sha256:2ce9818e3e2d8f284c1a964414447ef148d42a5fd5e2a477a7118e574b293ec1
    filetype==1.2.0 --hash=sha256:7ce71b6880181241cf7ac8697a2f1eb6a8bd9b429f7ad6d27b8db9ba5f1c2d25
    fsspec==2026.9.0 --hash=sha256:8dd6e646e99ea382bd85f97a45e6b526a442d79423a7dc673f1e2756d05fcb5f
    h11==0.16.0 --hash=sha256:63cf8bbe7522de3bf65932fda1d9c2772064ffb3dae62d55932da54b31cb6c86
    hf-xet==1.8.2 --hash=sha256:314b8ad7f03acfa754cbe42f4e3776da9b5f5e53ee833a5de529ed098cceaaa2
    httpcore==1.0.9 --hash=sha256:2d400746a40668fc9dec9810239072b40b4484b640a8c38fd654a024c7a1bf55
    httpx==0.29.0 --hash=sha256:6734dcf742ced6e8018e45d3f9f7728975b6b3e1085a24f3e2c056069d858bd1
    huggingface_hub==1.33.0 --hash=sha256:04e434b06e100eddbce9a6e817d72693a7884b10a79bd67ab48080d5c07eb899
    idna==3.22 --hash=sha256:31a31af1332d71003834bba75d6ace36b5c68932a27e803d745d3fb0e78988e4
    jiter==0.18.0 --hash=sha256:a447ed784b8013b518e0b1effe05424d5dfaa6974fed69aebdd4c1349d82fc54
    numpy==2.2.6 --hash=sha256:f0fd6321b839904e15c46e0d257fdd101dd7f530fe03fd6359c1ea63738703f3
    openai==2.54.0 --hash=sha256:89089789197ccdb87f173a03145ed1598d00795220c93e96cf712b1cbf5e5f2b
    packaging==26.4 --hash=sha256:81383611a09c1bc0b08b76e0fd5829d7c6824c65b27a6aee339da133f4233ea2
    pillow==12.3.0 --hash=sha256:300557495eb45ebb8aec96c2da9c4be642fbf7cd937278b4013ba894ea8eb0eb
    platformdirs==4.12.4 --hash=sha256:78bfb9db2a8471ed7eebe3c3c932da413911042994e699b384fbb4493fa872d7
    pydantic==2.14.4 --hash=sha256:653a2ad9f6d8858529c77c72717d0ea991d6c6837fe683246b2f4b2bbfc3fadc
    pydantic-settings==2.15.0 --hash=sha256:0ba092c291c94baceb5eff768aa0d56400a457585bc0175925a5a5510303da42
    pydantic_core==2.50.5 --hash=sha256:b7e6a76b77513cd633a08addfda8409623ad884a4d91ee3664fb05cf094b2c35
    pypdfium2==5.16.1 --hash=sha256:90e3484ee3eec10daddf2d1509e7d7bd06e845437b76941e870720633df13391
    python-dotenv==1.2.5 --hash=sha256:073c49d7fb901a4825ab4a42bb8c4b18e1a13b7b920344888a6f40dc1f9ae300
    PyYAML==6.0.5 --hash=sha256:062fea43a552b0ffbf93d8da953736ec9968bae79439e54aefb697e13fd5d954
    sniffio==1.3.1 --hash=sha256:2f6da418d1f1e0fddd844478f41680e794e6051915791a034ff65e5f100525a2
    soupsieve==2.10 --hash=sha256:8596eb8967d744174820280fa62b4542a2e955bfaccca73ed8a13c6eb8e9b502
    surya-ocr==0.24.1 --hash=sha256:4c76eec3476c69211e83c29e9f1d2dd7429c8352e451c0a7057cbb610b8e58c8
    tomli==2.5.0 --hash=sha256:32a7b79ac57a2e83670ce329ccf675798bc5a2094783a63676866b70503f2e2b
    tqdm==4.70.2 --hash=sha256:5420da0446299e28e4ffacbf567e78f76c304202c830ce2d8333284137ec592e
    typing-inspection==0.4.5 --hash=sha256:bc210535442b39e1bf2805e0c7a17dfd6a4ace760c84c7f7d16245d23a6b1c39
    typing_extensions==4.16.0 --hash=sha256:481caa481374e813c1b176ada14e97f1f67a4539ce9cfeb3f350d78d6370c2e8

`servers.mjs` starts a reader's server on its own port (Surya 2.5 on 8141, Paddle on 8142) with the arguments each
GGUF's card gives (`--jinja --special` and the alias `datalab-to/surya-ocr-2.5` that the client checks for Surya;
`--temp 0` for Paddle; every layer on the GPU). It checks the build and the GGUFs against their pins first, and once
the server answers, that it reports the pinned build, the alias and the slots asked for; then it writes what it
started to `.cache/ocr/s25/run/<reader>.json`, which ocr.py reads (and checks against the server again):

    node scripts/ocr/servers.mjs start surya-2.5 [--parallel=2]
    .cache/ocr/s25/venv/Scripts/python.exe scripts/ocr/ocr.py --reader surya-2.5 \
        --server .cache/ocr/s25/run/surya-2.5.json --out .cache/ocr/out-s25/fr-plays/dom-juan \
        --pages 70-139 .cache/ocr/dl/fr-plays/uvrescompltesd02moliuoft.pdf
    node scripts/ocr/servers.mjs status
    node scripts/ocr/servers.mjs stop

The queue starts and stops the servers itself ([Running it](#running-it)). Neither starts a server while other
processes hold more than 1 GB of the GPU, which is shared (nvidia-smi on Windows cannot tell whose memory is whose, so
the card's whole use counts, less the queue's own server), nor while nvidia-smi gives no reading (it failed or did not
answer; `OCR_NO_NVIDIA=1` is for a machine without an NVIDIA card). What a server holds is the rise in the card's use
while it loads, which may not pass 1.25 times what it was measured to hold (`heldMiB` in servers.mjs: the figures
below): a greater rise means another process took memory meanwhile, which would then count as the server's own and
slip past the 1 GB check, so the server is stopped, and the queue waits for the GPU and starts it again. A server that
fails any check once started is stopped, so that none is left running without a state file to stop it by.

A PDF page is rendered with pypdfium2 at its scan's own resolution (its finest image's: 400 ppi in archive.org's
PDFs, 360 in some), on the scan's own pixel grid; images are sent as they are. Neither is whitened. A page whose
reading holds U+FFFD, a block the client could not read, or a reading cut short fails: it is kept as
`pages/<n>.failed.json`, not as read, and the run ends with an error once the other pages are read. So does a page
the server left without answers. The surya-ocr client takes in every request that fails, and a page whose full-page
reading and the layout pass it then falls back on both went unanswered comes back with no blocks, like a blank page;
so ocr.py fails a page where no request came back whole, where the layout pass went unanswered, or where there are no
blocks and the full-page reading went unanswered. After such a page, a run whose server no longer answers `/health`,
or that has had four such pages in a row, stops at once rather than going through the rest of the job. Each page's JSON
holds what the reader returned (Surya's blocks with their labels, boxes and HTML; Paddle's text) with the resolution,
the client's version, the llama.cpp build, both GGUFs' SHA-256s, the server's slots and context, and every request the
client made, so that a page the client read again at a higher temperature (its first reading looped) or by blocks
(its full-page reading failed) is known; the page map marks those pages `retried` and `fallback`. How the blocks are
put together is in ocr.py's docstring; the page map has the same form as Surya 0.17.1's.

Checked on the pilot's pages:

- Given the pilot's own page images, ocr.py's Surya 2.5 reads the 16 French ones exactly as the pilot did (every
  block's label, box and HTML), and its Paddle the six read (4 of Der Weg ins Freie, 2 French) to the character.
- Rendered from the PDF by pypdfium2 rather than poppler's pdftoppm, as the pilot's images were, the pages differ in
  their pixels, and Surya 2.5 reads some words otherwise on 13 of those 16 pages, but as well: 13.9 errors in 1,000
  words against the pilot's 13.7, on the same 4,388 words scored the pilot's way.
- One slot reads the same page the same way every time (20 pages of Dom Juan read twice: every block the same).
  Two slots (`--parallel=2`) read those 20 pages in 104.8 s against 152.9 s for one, with the same text; only some
  boxes (by up to 2.6 pixels) and the fourth decimal of the confidence differ. The queue uses two.
- On the GPU above: Surya 2.5's server holds 1,993 MiB with one slot and 2,301 with two, Paddle's 2,149 (the card's
  idle 297 aside); a page of Dom Juan takes about 7.6 s with one slot and 5.2 s with two, a page of Der Weg ins Freie
  3.2 s with Paddle.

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

These are the runs that read the Spanish works, with Surya 0.17.1 (the queue's are below):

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
`run-queue.mjs` reads them with ocr.py (or ocr_fraktur.py), in two lanes side by side, the GPU's and the CPU's, one
reading at a time in each ([Running it](#running-it)). Its scans are set in roman type, but for the
Fraktur jobs at its end: Surya 0.17.1 could not read Fraktur (about 250 to 550 wrong words in 1,000), nor can Surya 2.5
well enough (about 30 in 1,000 on the pilot's Fraktur pages, even with ſ and aͤ counted as s and ä), so those are read
with Kraken ([Fraktur](#fraktur)), and the other works whose old printings are all in Fraktur are not in the queue
(below).

A job is one reading, or two for a German work (the second, Paddle's, is that work's second reading):

| Field          | What it holds                                                                                                 |
| -------------- | ------------------------------------------------------------------------------------------------------------- |
| `id`, `work`   | the job, and the work module its reading is for (a work in several volumes has a job for each, and so has each part of a scan bound out of order or taken from another copy, in the order of the text) |
| `lang`         | `fr` or `de`                                                                                                  |
| `group`        | the folder its scan is saved in (`.cache/ocr/dl/<group>/`) and read into (`<root>/<group>/<id>/`)              |
| `printing`     | the printing the scan shows                                                                                   |
| `scan`         | where the scan comes from: an archive.org item, a Commons file or another open host                          |
| `source`       | the file or folder the reader reads                                                                           |
| `sha256`       | its SHA-256; for a folder of page images, that of the folder's `sha256.txt`, which lists each image's         |
| `fetch`        | for a scan held only on Commons, the file and the pages fetched (below)                                       |
| `pages`        | the pages read, numbered as the source numbers them: the work only, not the title pages, an editor's preface or notes, tables, indexes, plates or a leaf the scan holds twice |
| `pageCount`    | how many                                                                                                      |
| `options`      | further options of the readers' scripts (`--ppi` for a folder of page images)                                 |
| `reader`       | the reader ([Readers](#readers)): `surya-0.17.1` for the 8 works vendored from its readings, which are kept, `kraken-ppocrv6` for the Fraktur jobs ([Fraktur](#fraktur)), `surya-2.5` for the rest |
| `root`         | the reader's output root: `.cache/ocr/out` or `.cache/ocr/out-s25`                                            |
| `out`          | the output folder, `<root>/<group>/<id>`: the reader writes its reading to `<out>/<source name>/`             |
| `second`       | a German work's second reading: `reader` `paddle-1.8`, `root` `.cache/ocr/out-paddle`, its own `out`           |
| `type`         | `roman`, or `fraktur` for a job read with Kraken ([Fraktur](#fraktur))                                        |
| `witness`      | the witnesses for correct.mjs and the measurement: the transcription of the same printing that was left out, archive.org's OCR of the same scan (`<id>_djvu.txt`, beside the PDF), a scan's text layer, a Gutenberg text of the work |
| `note`         | what the pages hold and leave out, and anything particular to the scan                                        |

Each job reads into its own folder, so the works of one volume (three Molière plays in tome II of Louandre, four in
tome III) never write over each other's `text.txt`. The jobs Surya 0.17.1 read before the switch, the 8 vendored
works aside, keep that reading under `.cache/ocr/out/`, which the queue no longer uses: Surya 2.5 reads them again
under `.cache/ocr/out-s25/`, and correct.mjs reads a job from its `out`.

### The scans

The archive.org items are saved in each group's folder as `<identifier>.pdf`, the item's main PDF, checked against
the SHA-1 archive.org lists for it, with `meta-<identifier>.json` (the item's metadata), `<identifier>_djvu.txt`
(archive.org's OCR) and, where the item has them, its hOCR page index and search text and `page_numbers.json`. The
page ranges were set on the PDF's own text (a Google scan with no text layer on its hOCR or `_djvu.xml`) and checked
on its images, not on `page_numbers.json`, whose numbers run on smoothly over a missing or misbound leaf. `sha256.txt`
in each group's folder lists the SHA-256 of its PDFs. A PDF's pages are not always the DjVu's on Commons that the
transcription was made from: where the two differ, the ranges were set on the PDF's own text.

Ten scans are read from DjVu or PDF files on Commons, copies of Gallica's and HathiTrust's: seven that exist only there,
Perrault's Histoires ou contes du temps passé (Barbin 1697), Mme Leprince de Beaumont's Contes moraux (Barba 1806), La
Mare au diable (Quantin 1889), L'Aiguille creuse (Lafitte 1912), Du contrat social (Rey 1762), Les Caves du Vatican (NRF
1922) and the Segond Bible (1910); two whose copies on archive.org lack pages, Mémoires d'un âne (Hachette 1894) and
L'Affaire Lerouge (Dentu 1870); and the eight pages of Les Enfants du capitaine Grant that the Toronto scan lacks
(below). Commons refuses the files themselves to a client without contact details, and nothing here decodes DjVu, so
they are read from Commons' own renderings of their pages, 1920 pixels wide
(`upload.wikimedia.org/wikipedia/commons/thumb/<a>/<ab>/<file>/page<N>-1920px-<file>.jpg`), saved as `p0001.jpg`… with
the file's page numbers, which are the job's: ocr.py reads page n of a folder whose images are all so named from `p<n>`,
so that a folder that starts further on (Mémoires d'un âne at `p0006`, L'Affaire Lerouge at `p0004`, the Grant pages at
`p0305`, Les Caves du Vatican at `p0009`) keeps every page at its number. Commons answers about one such request in ten
seconds and says HTTP 429 to more, so `run-queue.mjs` fetches the pages still missing in the background while Surya
reads the other jobs (a request every ten seconds, and after a 429 as long as it asks), reads those jobs once the rest
of the queue is done, writes each folder's `sha256.txt` when it is complete and logs that file's SHA-256 for queue.json.
A folder complete when the queue was written is pinned there already. The renderings are 1920 pixels wide whatever the
page's size, read at `--ppi 400`, or 600 for the small duodecimo of Perrault's 1697 Histoires.

Two scans are PDFs of page images: Rilke's Briefe an einen jungen Dichter (Insel-Bücherei 406, from Monoskop; its
pages claim 72 DPI) and the 1949 constitution of the DDR (twelve one-page PDFs from gvoon.de). Their JPEGs were taken
out unchanged (`pdfimages -j`) into a folder (`de/rilke-briefe-insel/`, `attempts/ddr-gbl-1949-pages/`), read at
`--ppi 225` and `--ppi 300`; the PDFs stay beside them, pinned.

### Checking the page sequence

A scan can lack a leaf, hold one twice or have its gatherings bound out of order, and the readers read and join whatever
pages they are given; archive.org's `page_numbers.json` smooths such places over (it numbers the Witiko page after a
missing leaf as if the leaf were there). So every scan was checked before its job runs, and the outcome is in the job's
`note`:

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

    node scripts/ocr/run-queue.mjs                          # the whole queue, in order, in both lanes
    node scripts/ocr/run-queue.mjs --lanes=cpu              # one lane alone, cpu or gpu (both by default)
    node scripts/ocr/run-queue.mjs --parallel=1             # Surya 2.5's server with one slot, not two
    node scripts/ocr/run-queue.mjs --list                   # each job's readings and how many of their pages are read
    node scripts/ocr/run-queue.mjs --from=<id>              # from a job on
    node scripts/ocr/run-queue.mjs --only=<id>,<id>         # some jobs
    node scripts/ocr/run-queue.mjs --only=<id> --pages=374-375   # a trial on two pages of one job
    node scripts/ocr/run-queue.mjs --no-fetch               # fetch nothing; jobs waiting for page images are skipped
    node scripts/ocr/run-queue.mjs --check                  # the page-sequence check (above); reads nothing

It is meant to run in the background for days, and to be stopped and started again at will: the readers save every page
they read, so a job stopped half-way goes on from where it stopped, and a reading whose pages are all read and whose
text was put together from exactly those pages is skipped without loading its reader. A trial's pages are kept and count
towards the full run. A job whose source is missing or does not match its pin is skipped and logged, as is a reading
that fails (a page that failed is read again on the next run); its lane goes on either way. Everything, the readers'
own output included, goes to `.cache/ocr/queue.log`, with the time (UTC) each reading starts and ends;
`.cache/ocr/queue.lock` keeps a second runner from starting while one runs, and a lock whose runner is gone is taken
over.

The runner reads in two lanes, side by side in its one process. The GPU lane makes every reading whose reader runs on
the GPU (Surya 0.17.1's, Surya 2.5's and Paddle's), the CPU lane every one whose reader runs on the CPU (Kraken's);
each makes its readings in the queue's order, one at a time. A job's readings do not wait for each other: a Fraktur
job's Paddle reading, in the GPU lane, may come before or after its Kraken reading, in the CPU lane. The lanes share
only the log, where each line of a lane, its reader's own output included, begins with `[gpu]` or `[cpu]`; the lock;
and the end: the runner ends once both lanes have. A reading that fails, or a job skipped, in one lane leaves both
lanes going; an error that stops a lane (a server that cannot start, below) stops that lane alone, and the runner
then ends with an error once the other lane is done. Ctrl-C stops both lanes' readers (each loses the page it was
reading) and the server. The CPU lane starts a reading only while more than 4 GB of memory is free (what Windows
counts as available; Kraken holds about 1.4 GB); else it waits, looking again every minute, while the GPU lane goes
on. `--lanes=gpu` or `--lanes=cpu` runs one lane alone (`both`, the default, runs the two); `--list` and `--check`
then take only the jobs with a reading in that lane, and `--list` shows only those readings. `--only`, `--from`,
`--pages` and `--no-fetch` choose the jobs and pages as before, for either lane.

Before a reading of the GPU lane the runner makes sure its reader's server runs and answers ([Readers](#readers)): it
starts it if not, on the reader's own port, and stops the other reader's first, so that one model holds the GPU at a
time; it stops its server when the GPU lane ends, when the runner is stopped (Ctrl-C), and while the lane waits for
page images still coming from Commons. If other processes hold more than 1 GB of the GPU when a reading is to start,
or nvidia-smi gives no reading, it stops its server and waits, looking again every minute; so it does when a server is
refused for the GPU's sake as it starts (the GPU taken meanwhile, or a rise in its use too great for the server
alone), and a server refused so three times on a free GPU stops the GPU lane, since its measured hold is then wrong. A
server that cannot start for another reason (its port taken, a GGUF that does not match its pin) stops the GPU lane.
A reading stopped because its server went away (ocr.py stops at once) is logged as failed, and the next reading starts
the server again. Surya 0.17.1 needs no server; the runner stops its own before such a reading. ocr.py runs with
`.cache/ocr/s25/venv/Scripts/python.exe` for Surya 2.5 and Paddle (`OCR_PYTHON` names another) and with
`.cache/ocr/venv/Scripts/python.exe` for Surya 0.17.1 (`OCR_PYTHON_017`). ocr_fraktur.py runs with
`.cache/ocr/fraktur/venv/Scripts/python.exe` (`OCR_PYTHON_FRAKTUR`), in the CPU lane, with no server and no wait for
the GPU; the GPU lane's server stays up while Kraken reads.

The queue holds 99 jobs and 32,056 pages: 899 read by Surya 0.17.1 (8 vendored works), 26,726 for Surya 2.5
(among them 4,069 Surya 0.17.1 read before the switch, read again) and, of those, 6,212 German pages for Paddle as
well; and the 8 Fraktur jobs' 4,431 pages for Kraken and Paddle ([Fraktur](#fraktur)). The pilot measured Surya 2.5
at about 9 s a page with one slot, and 21 s for the 1,411 two-column pages (the Segond Bible, Tristan, the Cahiers de
doléances, the Archives parlementaires); two slots take two thirds of the time, so about 49 hours on the GPU above,
and Paddle about 6 more. A trial of the runner on PDF pp. 120–121 of Der Weg ins Freie read them at 4.9 s a page
with Surya 2.5 (two slots) and 3.2 s with Paddle, the servers' starts and stops included in its 28 s. The queue itself
read its first 6,000 or so pages with Surya 2.5 (none in two columns) at 4.6 s a page with two slots, its waits for the
GPU aside. Kraken takes 31 to 52 s a Fraktur page on the CPU, about 35 to 40 on most ([Reading](#reading)), and
Paddle about 4 hours more on the GPU for those pages.

So, at 4.6 s a Surya 2.5 page and the pilot's rates for the rest, the GPU lane's readings (the Fraktur jobs' Paddle
readings among them) come to about 48 hours in all, not the pilot's 59, and the CPU lane's, Kraken's 4,431 pages, to
43 to 49 hours at 35 to 40 s a page (38 at 31 s, 64 at 52 s). In two lanes the queue takes as long as the lane with
the longer share left to read; with one reading at a time the two were added, Kraken's readings coming after all the
GPU's. Which lane ends last depends on how far the GPU lane has come and on Kraken's speed: `--list` gives each
reader's pages read, and the time the GPU lane spends waiting for the GPU comes on top of its own.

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

Kraken could read those in Fraktur now, but none is queued until the method has held on the Fraktur jobs queued first,
the May volumes and the 1849 constitution ([Fraktur](#fraktur)).

Where the printing a left-out transcription was made from is only on Commons, as a Gallica DjVu, and archive.org has
the same work in another printing of its time, that printing is read instead (each job's `note` says so): Les
Petites Filles modèles (the first edition, 1858, not Hachette 1918), Une vie (another Ollendorff printing) and Le Feu
(Flammarion 1917, not 1916). Mémoires d'un âne and L'Affaire Lerouge were queued so too, from archive.org's copies,
until the check found pages missing in both (above). Die Welt als Wille und Vorstellung is read from Berndl's edition
(Georg Müller, 1912–13), whose first volume prints the text of 1819 and lists every change of 1859.

## Fraktur

The Fraktur jobs at the end of the queue (`type` `fraktur`) are read first by Kraken on the CPU, through
`ocr_fraktur.py` (reader `kraken-ppocrv6`), then, as their `second`, by PaddleOCR-VL 1.8 through ocr.py, and are to be
corrected by the German rules against a transcription of the same printing where there is one (not yet: see
[German](#german)). On the OCR pilot's ten DTA pages of Fraktur (2,163 words) Kraken 7.3 with the PP-OCRv6 model made
15.7 wrong words in 1,000 on DTA's exact characters and 4.6 with ſ as s, aͤ as ä and J as I before a consonant, keeping
every ſ (416 of 416), and Kraken and Paddle agreed on a wrong word 0.9 times in 1,000 and disagreed 20.3 times; Surya
2.5 made 29 in 1,000 and Paddle 23.

### Kraken

Everything is under `.cache/ocr/fraktur/`: the environment, Python 3.10.11 with Kraken 7.3 on torch 2.14.0+cpu and the
74 packages below, all from files.pythonhosted.org, and the recognition model:

    py -3.10 -m venv .cache/ocr/fraktur/venv
    # the packages below, saved as .cache/ocr/fraktur/requirements.txt
    .cache/ocr/fraktur/venv/Scripts/python.exe -m pip install --require-hashes -r .cache/ocr/fraktur/requirements.txt
    curl -fsSL -o .cache/ocr/fraktur/models/ppocrv6-medium.safetensors \
        https://zenodo.org/api/records/21788410/files/medium.safetensors/content

coremltools 9.0 has no Windows wheel: pip builds it from its source archive, which is pure Python. The environment
here is a copy of the one the OCR pilot installed so: its packages are these versions (`pip freeze`), `pip check`
finds nothing broken, and every installed file matches the hash its package's RECORD gives (one compiled `.pyc`
aside).

| File                                                     | Source                                                    | Bytes      | SHA-256                                                            |
| -------------------------------------------------------- | --------------------------------------------------------- | ---------- | ------------------------------------------------------------------ |
| `fraktur/models/ppocrv6-medium.safetensors`              | Zenodo 10.5281/zenodo.21788410 (PP-OCRv6 medium, Apache-2.0, Kraken 7.3's default recognition model) | 63,779,644 | `15313b51ace64cbfa81f8f6ef25ad64f04e5a6fb7f7823e67b107527bc081ac9` |
| `blla.mlmodel` (in the kraken 7.3 wheel)                  | Kraken's default baseline segmenter                       |            | `a3ccc7309fe8df62d1cbd372706edc73db6a2a32806e3758522ed8528a734073` |

ocr_fraktur.py checks both models against these SHA-256s, and Kraken's and torch's versions, before it reads a page.

    aiohappyeyeballs==2.7.1 --hash=sha256:9243213661e29250eb41368e5daa826fc017156c3b8a11440826b2e3ed376472
    aiohttp==3.14.5 --hash=sha256:bea559ad70218d230663e4210875735076a9bfea5994cef34a55a25faeaf2544
    aiosignal==1.4.0 --hash=sha256:053243f8b92b990551949e63930a839ff0cf0b0ebbe0597b0f3fb19e1a0fe82e
    async-timeout==5.0.1 --hash=sha256:39e3809566ff85354557ec2398b55e096c8364bacac9405a7a1fa429e77fe76c
    atpublic==8.0.1 --hash=sha256:8696fe5b26ec7c8ea521cc8e5487495ba1d3530a9b9a9dc350c8f4f82848f77c
    attrs==26.1.0 --hash=sha256:c647aa4a12dfbad9333ca4e71fe62ddc36f4e63b2d260a37a8b83d2f043ac309
    cattrs==26.2.1 --hash=sha256:a12aaa3453dc8f633a815293179f08b7421ed18d2575c459c3c736f840beac24
    certifi==2026.11.20 --hash=sha256:7422df25243767b9877031a2248cb14d09ddac9beee846f4cef3d5c9191d488f
    charset-normalizer==3.5.3 --hash=sha256:2246873913d7db43ed5a3d98ace398b989b2ae20b77c8d761a7bef5fdb9bed42
    click==8.2.1 --hash=sha256:61a3265b914e850b85317d0b3109c7f8cd35a670f963866005d6ef1d5175a12b
    cloudpickle==3.1.3 --hash=sha256:1654f4f18e416447210a63c5c25a135d65a292156aa5fa519dfa4baf7726dddb
    colorama==0.4.6 --hash=sha256:4f1d9991f5acc0ca119f9d443620b77f9d6b33703e51011c16baf57afb285fc6
    coremltools==9.0 --hash=sha256:4ff346b29c31c4b45acd19a20e0f0a1ac65180a96776e62f15bd5c46f4926687
    exceptiongroup==1.3.2 --hash=sha256:41c6a70dfec22050d3d8b43386b059a4dc0bca3f3d40a40971cb206fff1785af
    filelock==4.1.0 --hash=sha256:2ce9818e3e2d8f284c1a964414447ef148d42a5fd5e2a477a7118e574b293ec1
    flufl.lock==9.2.0 --hash=sha256:519f4bb31f375b1b7e16ef8eb1c43f9d87b15d3f93dc1e4e285832e30e766ed9
    frozenlist==1.8.0 --hash=sha256:667c3777ca571e5dbeb76f331562ff98b957431df140b54c85fd4d52eea8d8f6
    fsspec==2026.9.0 --hash=sha256:8dd6e646e99ea382bd85f97a45e6b526a442d79423a7dc673f1e2756d05fcb5f
    htrmopo==0.6 --hash=sha256:adc98d164d81f75e3eb8ffe5ebd8b17d46d38fba8033f97ea051e3e9b433b926
    idna==3.22 --hash=sha256:31a31af1332d71003834bba75d6ace36b5c68932a27e803d745d3fb0e78988e4
    ImageIO==2.38.0 --hash=sha256:474ea3a39e36e0e8e02d81d7f10412aaecec7a2825e5fbc4f44cbcd7bb7cebfc
    iso639-lang==2.6.3 --hash=sha256:a6c2fb9f739dca180dc7f48b098880f303bcce2cdf93a4ca3152ed8bbbb94fbb
    Jinja2==3.1.6 --hash=sha256:85ece4451f492d0c13c5dd7c13a64681a86afae63a5f347908daf103ce6d2f67
    joblib==1.6.0 --hash=sha256:3dbbf9f6e4b592a2357b854608e980fe6390d131d7a82f011a377ef2ebef7aba
    jsonschema==4.26.0 --hash=sha256:d489f15263b8d200f8387e64b4c3a75f06629559fb73deb8fdfb525f2dab50ce
    jsonschema-specifications==2025.9.1 --hash=sha256:98802fee3a11ee76ecaca44429fda8a41bff98b00a0f2838151b113f210cc6fe
    kraken==7.3 --hash=sha256:04fe13624e225f94ffe61a943de5c9c814f5a298f00a088d53143b7df0548f94
    lazy-loader==0.6 --hash=sha256:77253be3391b06124a0e16105bd663b6c54470af1a9ca8e1cf026f38d58ed056
    lightning==2.6.6 --hash=sha256:2bcbd6ee840071cd076c7dc9953d7ac1040df92f1c5fa76583aae644f037ab85
    lightning-utilities==0.15.3 --hash=sha256:6c55f1bee70084a1cbeaa41ada96e4b3a0fea5909e844dd335bd80f5a73c5f91
    lxml==6.2.1 --hash=sha256:758e38bba97a6d461114df22a5a1680e7faf9dbfb591a6c700921bcd9fda890a
    Markdown==3.10.3 --hash=sha256:fa6c92a00a4a3c98b22728c64a935ae1928250ae65058a6ded814d2cc29a4cea
    markdown-it-py==4.4.0 --hash=sha256:54aabf22be5c222fb6267aa11bed4c616658c7cee1ba0dc9bd87a1e3258395ad
    MarkupSafe==3.0.4 --hash=sha256:5c22873ad1f0532ba40fa1727f3c0fc1bbbaab6d373d4cbe3f0dc74b2e2521c7
    mdurl==0.1.2 --hash=sha256:84008a41e51615a49fc9966191ff91509e3c40b939176e643fd50a5c2196b8f8
    mpmath==1.3.0 --hash=sha256:a0b2b9fe80bbcd81a6647ff13108738cfb482d481d826cc0e02f5b35e5c88d2c
    multidict==7.1.0 --hash=sha256:36b14886aa3e0b8786ecdaa196374422c7b1c1dcc8764d02b2409f74d47914bc
    networkx==3.4.2 --hash=sha256:df5d4365b724cf81b8c6a7312509d0c22386097011ad1abe274afd5e9d3bbc5f
    numpy==2.2.6 --hash=sha256:f0fd6321b839904e15c46e0d257fdd101dd7f530fe03fd6359c1ea63738703f3
    packaging==26.4 --hash=sha256:81383611a09c1bc0b08b76e0fd5829d7c6824c65b27a6aee339da133f4233ea2
    pillow==12.3.0 --hash=sha256:300557495eb45ebb8aec96c2da9c4be642fbf7cd937278b4013ba894ea8eb0eb
    platformdirs==4.12.4 --hash=sha256:78bfb9db2a8471ed7eebe3c3c932da413911042994e699b384fbb4493fa872d7
    propcache==0.5.4 --hash=sha256:146f48a9e4812611a7581003b1a39de56c34967046310c4171a68ef908c9a745
    protobuf==7.37.1 --hash=sha256:95e9203bdda228df098d4edee78602d00d31939189cddebd488e2c3990834cc8
    psutil==7.2.2 --hash=sha256:eb7e81434c8d223ec4a219b5fc1c47d0417b12be7ea866e24fb5ad6e84b3d988
    pyaml==26.7.0 --hash=sha256:cfa382780c43ae660669b87d394d550a41856ef175f5749f51f753e12d7077ac
    pyarrow==25.0.1 --hash=sha256:60e89d8f13861a1f7f8d950fa54aebb8023b30734d0ac51ffa80beabe2df4bba
    Pygments==2.21.1 --hash=sha256:25abec17e464ad42ce80606a0f2f9d9097c59868e168ec41f28620c1d74f15e6
    python-dateutil==3.0.0 --hash=sha256:3c79630202e4152c6add678446984236efe4f57e84d8e892aab0637bab82e9fd
    pytorch-lightning==2.6.6 --hash=sha256:71f95c7b22f25c4f91cc659e1734bcdc6c69c8b66543f2ed2d78dbe29ce2f167
    PyYAML==6.0.5 --hash=sha256:062fea43a552b0ffbf93d8da953736ec9968bae79439e54aefb697e13fd5d954
    referencing==0.37.0 --hash=sha256:381329a9f99628c9069361716891d34ad94af76e461dcb0335825aecc7692231
    regex==2026.9.29 --hash=sha256:23ae6fdad9e63e54038f5ef78aba2933faca61e24d432786589e737bc5522ebb
    requests==2.34.2 --hash=sha256:2a0d60c172f83ac6ab31e4554906c0f3b3588d37b5cb939b1c061f4907e278e0
    rich==14.0.0 --hash=sha256:1c9491e1951aac09caffd42f448ee3d04e58923ffe14993f6e83068dc395d7e0
    rpds-py==0.30.0 --hash=sha256:1726859cd0de969f88dc8673bdd954185b9104e05806be64bcd87badbe313169
    safetensors==0.7.0 --hash=sha256:d1239932053f56f3456f32eb9625590cc7582e905021f94636202a864d470755
    scikit-image==0.25.2 --hash=sha256:60516257c5a2d2f74387c502aa2f15a0ef3498fbeaa749f730ab18f0a40fd054
    scikit-learn==1.7.2 --hash=sha256:ca250e6836d10e6f402436d6463d6c0e4d8e0234cfb6a9a47835bd392b852ce5
    scipy==1.15.3 --hash=sha256:9d61e97b186a57350f6d6fd72640f9e99d5a4a2b8fbf4b9ee9a841eab327dc13
    shapely==2.1.2 --hash=sha256:1d0bfb4b8f661b3b4ec3565fa36c340bfb1cda82087199711f86a88647d26b2f
    Sickle==0.7.0 --hash=sha256:6ace7b1d1fc76571fe0dbfefc2c49e5e6c026e2d0dcaae521f4da21e98d4bc85
    six==1.17.0 --hash=sha256:4721f391ed90541fddacab5acf947aa0d3dc7d27b2e1e8eda2be8970586c3274
    sympy==1.14.0 --hash=sha256:e091cc3e99d2141a0ba2847328f5479b05d94a6635cb96148ccb3f34671bd8f5
    threadpoolctl==3.6.0 --hash=sha256:43a0b8fd5a2928500110039e43a5eed8480b918967083ea48dc3ab9f13c4a7fb
    tifffile==2025.5.10 --hash=sha256:e37147123c0542d67bc37ba5cdd67e12ea6fbe6e86c52bee037a9eb6a064e5ad
    torch==2.14.0 --hash=sha256:d70c2b41bde81efde59fcefb147b9247fd062497e778677661b7de1bee5c8c99
    torchmetrics==1.9.0 --hash=sha256:bfdcbff3dd1d96b3374bb2496eb39f23c4b28b8a845b6a18c313688e0d2d9ca1
    torchvision==0.29.2 --hash=sha256:5812c312d4401c3587a045fa4c6228d982ebc4faa9b472275d11afe5852e24f9
    tqdm==4.70.2 --hash=sha256:5420da0446299e28e4ffacbf567e78f76c304202c830ce2d8333284137ec592e
    typing_extensions==4.16.0 --hash=sha256:481caa481374e813c1b176ada14e97f1f67a4539ce9cfeb3f350d78d6370c2e8
    tzdata==2026.6 --hash=sha256:0a10eec6e13ef16b627fabed9a5f2ba61a62b1c67f327305f4e7e412a70b4aec
    urllib3==2.8.1 --hash=sha256:12e17a1ecf5a4b92c85b50e43c624b039033bf0ffadb98f77cd8e53fa57b0435
    yarl==1.25.1 --hash=sha256:3f4d48a6112712973e676bd792121fee470e432d749177162d9949d5c9460a1b

### Reading

    .cache/ocr/fraktur/venv/Scripts/python.exe scripts/ocr/ocr_fraktur.py \
        --out .cache/ocr/out-s25/de-fraktur/winnetou-1 --ppi 600 --pages 6-635 .cache/ocr/dl/de-fraktur/winnetou-1-pages

ocr_fraktur.py reads a folder of page images (or a ZIP of them) as Kraken's own command line does: its baseline
segmenter (blla) finds the page's regions and lines in reading order, and PP-OCRv6 reads each line. Its docstring says
the rest. In short:

- Each page's reading is kept as `pages/<n>.json` (every line's text, box, baseline and confidences, the models'
  SHA-256s), and the text is put together into `text.txt` and `pages.json` of the form ocr.py writes, under
  `.cache/ocr/out-s25/`, by ocr.py's own line geometry (Surya 0.17.1's), which Kraken's lines fit.
- The letters stay as Kraken read them (ſ, aͤ); correct.mjs puts every reading in the project's spelling before lining
  them up. Fraktur's double hyphen (⸗) is put together as "-".
- A sheet's signature at a page's foot ("May, Winnetou. 2") is dropped, a line in type smaller than the text's alone
  (a short speech in the text's type that ends three pages, „Ja.“, stays); footnotes ("*) Irländer.") go to the page
  map and their calls ("Paddy*)") leave the text.
- A page Kraken cannot read is kept as `pages/<n>.failed.json`, and the run ends with an error.
- A PDF is not read: this environment has no PDF renderer, so a PDF's page images are taken out first (below).

Kraken gives the same text on 1, 4 or 8 threads; ocr_fraktur.py uses 4 (`--threads`), and two processes cut the line
images (`--line-workers`). It takes about 35–40 s a page of these 600 ppi scans here, with the CPU shared, and holds
about 1.4 GB of memory. The runner gives a Fraktur job's first reading to ocr_fraktur.py and its second to ocr.py, as
for any job ([Running it](#running-it)).

### The scans

| Job | Printing | Pages read | Scan |
| --- | --- | --- | --- |
| `verfassung-des-deutschen-reiches-1849` | Reichs-Gesetz-Blatt 1849, 16. Stück, S. 101–147 | 1–47 (all) | MDZ bsb10516755, canvases 105–151 |
| `von-bagdad-nach-stambul` | Fehsenfeld 1892, Band III | 6–649 (printed 1–644) | KMG `gr/gr03/gr03-600.pdf` |
| `in-den-schluchten-des-balkan` | Fehsenfeld 1892, Band IV | 5–611 (1–607) | KMG `gr/gr04/gr04-600.pdf` |
| `durch-das-land-der-skipetaren` | Fehsenfeld 1892, Band V | 5–601 (1–597) | KMG `gr/gr05/gr05-600.pdf` |
| `der-schut` | Fehsenfeld 1892, Band VI | 5–649 (1–645) | KMG `gr/gr06/gr06-600.pdf` |
| `winnetou-1` | Fehsenfeld [1893], Band VII | 6–635 (1–630) | KMG `gr/gr07/gr07-600.pdf` |
| `winnetou-2` | Fehsenfeld [1893], Band VIII | 6–635 (1–630) | KMG `gr/gr08/gr08-600.pdf` |
| `winnetou-3` | Fehsenfeld [1893], Band IX | 6–636 (1–631) | KMG `gr/gr09/gr09-600.pdf` |

The Karl-May-Gesellschaft's digital copies of the first book editions
(`https://www.karl-may-gesellschaft.de/kmg/primlit/reise/gr/grNN/grNN-600.pdf`) are PDFs made by ABBYY FineReader 15:
each page one 1-bit JBIG2 image at 600 ppi under the program's own OCR. Their page images are taken out losslessly, as
PNG, into a folder beside the PDF, named by PDF page, and the folder's `sha256.txt` is written as the runner writes
one (`run-queue.mjs`, writeManifest), its SHA-256 pinned in queue.json:

    pdfimages -png -p kmg-gr07-600.pdf winnetou-1-pages.tmp/x    # poppler 24.03: x-<page>-<n>.png
    # each page's image as winnetou-1-pages/p<page>.png (where a front page holds several, the largest)

The page-sequence check of each PDF's text layer (`checkJob`, run on the PDF: `--check` reads no text from a folder of
page images) found one offset from the first numbered page to the last (printed = PDF − 5 in Bände III, VII, VIII and
IX, − 4 in IV, V and VI) and no page twice; the first and last pages were read on the text layer. The 1849 constitution
is read from the MDZ's IIIF images of the BSB's copy at full size, as served, canvases 105–151 saved as
`rgbl-1849-16-pages/p0001.jpg` … `p0047.jpg`; the paper shows the facing page through it. Its witness is the MDZ's own
OCR of those images (`rgbl-1849-16-hocr/`), since no transcription of this printing has been found.

The witnesses of the May volumes are the KMG's full texts of the same editions ("Volltext der Bucherstausgabe", by
Hans-Jürgen Düsing: the text of the Ausgabe letzter Hand collated against these scans; each printed page's number in
brackets, each note after its call, misprints kept and some put right in brackets), and the scans' own text layers.
The KMG's texts of the Ausgabe letzter Hand and of the Deutscher Hausschatz are other printings, and no witness.

| File (in `.cache/ocr/dl/de-fraktur/`) | Source (`https://www.karl-may-gesellschaft.de/kmg/primlit/reise/`) | SHA-256 |
| --- | --- | --- |
| `kmg-gr03-600.pdf` | `gr/gr03/gr03-600.pdf` | `5d9584136213bb9b628d116ed872b519d680b26b4ebbe5f2dcc5fa9e48fbcbb7` |
| `kmg-gr04-600.pdf` | `gr/gr04/gr04-600.pdf` | `88d631723f38465694e2cc44064e5a7f358dedafc761a681a6c1da9024ac2d30` |
| `kmg-gr05-600.pdf` | `gr/gr05/gr05-600.pdf` | `1bfeb683054dfc0659cee1aa767bfbcf1c63787426ba4b4e07036eebcc19b76e` |
| `kmg-gr06-600.pdf` | `gr/gr06/gr06-600.pdf` | `9bf75cd61b48928fa18e525d524939efa41005871a311336e0ae47b79992004a` |
| `kmg-gr07-600.pdf` | `gr/gr07/gr07-600.pdf` | `12a0bbfbb9f63fbf84e5ec6210119c5846084a253335c8784f7fef75346a09e8` |
| `kmg-gr08-600.pdf` | `gr/gr08/gr08-600.pdf` | `9f20ac8cb7ded713f9231119bce5a550eb0aba1138be493513769e661f0e7b40` |
| `kmg-gr09-600.pdf` | `gr/gr09/gr09-600.pdf` | `fadd653fb579c974bd5c4290bad75df755834fa857d0067fdb5a261713a176d3` |
| `kmg-gr03-txt.pdf` | `gr/gr03/gr03-txt.pdf` | `aab292757f80ec69ce4266b06274e0421172b7d7ada9241e4fecdaa091857100` |
| `kmg-gr04-txt.pdf` | `gr/gr04/gr04-txt.pdf` | `1ee37abc39a12fb97def7088d89f30e71ac6d8c0f17d3ef43cec22e35243e01c` |
| `kmg-gr05-txt.pdf` | `gr/gr05/gr05-txt.pdf` | `93041f601500dc3c7033dc5cb90afe4b34461dab306174ddea0790426090f216` |
| `kmg-gr06-txt.pdf` | `gr/gr06/gr06-txt.pdf` | `14bb4766c123e9b68ca4e0f95d4695757ec9d05bc0d71dc8f1f184edb08e05ee` |
| `kmg-gr07-txt.pdf` | `gr07/gr07-txt.pdf` | `836629ae2606963041269e55f8633154efb83ec51df63706a3dcbfc0f22c78da` |
| `kmg-gr08-txt.pdf` | `gr08/gr08-txt.pdf` | `84e37f94af8413925bf4d1d437c50fc24a1bc6042869f579562612c64be44f88` |
| `kmg-gr09-txt.pdf` | `gr09/gr09-txt.pdf` | `8633e19b8588fe675a2a8099c73155248f0391b642f8ff016019522ae14120a4` |
| `kmg-gr07-ea.epub` | `gr07/ebooks/gr07-ea.epub` | `ae22a0713a818188df0b77d6b43448c9d9109c6998a8478ee24853d657343802` |
| `kmg-gr08-ea.epub` | `gr08/ebooks/gr08-ea.epub` | `bbce34d8a9ed71b324349f1ddb23c78842771dbe6f0c0d875410faf1e578c4e0` |
| `kmg-gr09-ea.epub` | `gr09/ebooks/gr09-ea.epub` | `cba2d5b12cfc17746f2253e6603f7f9e13aa62447f1116c44274e29ab51936bc` |
| `mdz-bsb10516755-manifest.json` | `https://api.digitale-sammlungen.de/iiif/presentation/v2/bsb10516755/manifest` | `1e4993ceb5a9c2ee1181fb62aa551ca8502079c0aa17c20481c05c8d2b0f5901` |

### The check on Winnetou I

Ten pages of Winnetou I drawn at random (seed 20270101: printed pp. 4, 56, 200, 225, 228, 265, 333, 425, 595 and 627,
2,614 words of the KMG's text) were read by Kraken and by Paddle as the job reads them, and lined up with the KMG's
text of the same edition, word by word and mark by mark, after the pilot's normalisation (ſ as s, aͤ as ä, J as I
before a consonant, one shape of each quotation mark and of the long dash). Every place where the three do not all
agree was read on the scan: 37, 14.2 in 1,000 words.

| Reading | Wrong at those places | In 1,000 words | What |
| --- | --: | --: | --- |
| Kraken | 17 | 6.5 | marks only: 14 closing quotation marks (12 lost after a line's last word, four of them with the "?" before them: "alles?“" read "alles"; one read “ for ‘; one lost after a comma), a low single quotation mark read as a comma, a lost "— —", a comma read as a stop |
| Paddle | 14 | 5.4 | ß and tz lost ("Weise", "Fezen"), "Kriegshäupting", "Guern", "hihihih", "Plahé", a sheet's signature kept in the text, three quotation marks |
| the KMG's text | 10 | 3.8 | its source's later spelling ("tut", "Knie", "beiseite", the print "thut", "Kniee", "bei Seite"), slips ("seine Ernte", "Mehl", "Plane", "Klekih- petra"), the misprint "Sterbette" put right unmarked, two marks |
| Kraken and Paddle alike | 1 | 0.4 | the low quotation mark before "extra fette", which the KMG's text has |

Kraken's segmenter ends a line's baseline at its last letter, so a closing mark after it ("?“", "!“") is often cut
off; Paddle and the KMG's text both had every one of them here.

The places fall into four kinds. Where Kraken and the KMG's text read alike and Paddle otherwise (11), Kraken was right
every time; where Paddle and the KMG's text read alike against Kraken (14), they were right every time. With those two
rules (Kraken's reading stands in the first case, the other two's is taken in the second), 12 places are left to read,
4.6 in 1,000: 9 where the two readers agree against the KMG's text (the KMG's text wrong in 8) and 3 where all three
differ. Two of the pages, pp. 4 and 56 (555 words), were then read whole on the scan against Kraken's text: no error
lies outside the places listed. So, read this way, Winnetou I meets the bar of 2 in 1,000: once the two rules are
applied and the 12 places read (4.6 in 1,000), no error is left at the 37 places, and none was found in the 555 words
read whole. Those 555 words bound the errors the three readings share only loosely (fewer than about 5 in 1,000 at
95%), so the first vendored volume should be measured on more passages, as the French works are.

Kraken read the pages in 31 to 52 s each (4 threads, the CPU shared with other work), Paddle in 3.3 s. The readings
are kept in the jobs' folders (`out-s25/de-fraktur/winnetou-1/`, `out-paddle/de-fraktur/winnetou-1/`), with Kraken's
of PDF pp. 12, 13 and 22 (a chapter's opening, a footnote, a signature), which the rules above were tried on.

## Correcting and vendoring

What follows, to [French](#french), is how the Spanish works are corrected; the French works, which have more than
one witness of their printing, are corrected otherwise (below), and the German works as the French are, with German
letters and Paddle's reading among the witnesses ([German](#german)).

Each text is read from where its reader wrote it. The Spanish works and the first eight French works vendored are
Surya 0.17.1's readings under `.cache/ocr/out/`, which their ZIPs are made from: each French work names its `reader`
(`surya-0.17.1` for those eight, `surya-2.5` for the rest), and a run fails where the queue's job is read by another.
Every other job is read from its `out`, Surya 2.5's reading (or a Fraktur job's, Kraken's) under
`.cache/ocr/out-s25/`, and a German job's second reading from its `second.out` under `.cache/ocr/out-paddle/` (see
[Readers](#readers) and the queue's fields).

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
| `gutenberg`  | `transcription` | a Project Gutenberg HTML ebook transcribing the same printing (`.cache/web/<language>/gutenberg/pg<n>-images.html`, pinned as a file), read between its start and end markers without its notes and their calls (`gutenbergWitness`): Le Barbier de Séville's |
| `paddle`     | `ocr`, `second` | the job's second reading, PaddleOCR-VL 1.8's of the same scan (ocr.py's `text.txt` under the job's `second.out`, pinned as a file), made a witness by `paddleWitness`: the German works' (see [German](#german)) |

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
   - Small capitals, in a text Surya 2.5 read: a word of two letters or more that Surya sets in capitals where a
     transcription of the same printing has it in lower or mixed case is read on the page image ("small capitals"),
     whatever the witnesses' letters, since the print's small capitals are put in their own case ("Sire") and Surya 2.5
     reads them as capitals ("SIRE", "VOTRE MAJESTÉ" in the first placet of Le Tartuffe, 7 of the 12 errors the pilot
     found left outside the listed places). A speaker's name is not: the books set the names in capitals ("ORGON."),
     and a word that opens its line in capitals, where it opens five lines of the work or more (`LABEL_LINES`), is taken
     for one (`smallCapitals`). On the 20 pages of Dom Juan read in the trial (5,621 words) the rule added 17 places to
     the 176 listed; on Le Tartuffe, tried on Surya 0.17.1's text, 40 to the 689, among them every "SIRE" of the
     placets and speakers' names misread ("MORINE", "OBGON"). It is not applied to the eight works vendored from Surya
     0.17.1's texts, whose lists were read before it, so that their texts and ZIPs stay as they are.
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
the one note of the Nelson Marivaux is unsigned (1915). The other works' notes are their authors' own (Feydeau's on
the staging, Sand's, and Laclos's as the editor of his fiction), or they have none (`notes: []`).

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
| `scripts/sources/l-avare/louandre-1910-ocr.zip`                      | `5d1a721f919b1ef6b5927ffd1d6aeed16d30705bd13fa4a9472e5835ce789ab6` |
| `scripts/sources/dom-juan/louandre-1910-ocr.zip`                     | `08e09ceecab5c397376874cf672af5407ea9e4474fa306f4605b0572635371f4` |
| `scripts/sources/la-puce-a-l-oreille/theatrale-1910-ocr.zip`         | `daa7583c893e2fb82f759bfd2ba8ba61796e57f3a42b8f729a0b0d99bb277516` |
| `scripts/sources/un-fil-a-la-patte/sela-1903-ocr.zip`                | `560389140a845c2bc1ceec4b203e2f34d101063710cb4cce001fe166cf394032` |
| `scripts/sources/les-petites-filles-modeles/hachette-1858-ocr.zip`   | `7784fb5184215a9c92ade9884d6b1ef20563c694367191f0e4cc14f1c931f05a` |
| `scripts/sources/memoires-d-un-ane/hachette-1894-ocr.zip`            | `3ed7d94ecca7bb4e6d5b5437a338570a8b604bf5f52c0b913106652497afcb27` |
| `scripts/sources/la-belle-et-la-bete/barba-1806-ocr.zip`             | `a1427fa12652b3d57e3967704c83137efd1326007986f5a4ab5742caf1a8f695` |
| `scripts/sources/la-mare-au-diable/quantin-1889-ocr.zip`             | `6850a6f805e21f0024eca2f7058e88487ea154136596c318c33ba7b2242f31ec` |
| `scripts/sources/les-liaisons-dangereuses/rozez-1869-ocr.zip`        | `aa0693c7b3a82b33613c0ce3226a291c4274a1bd7d0907f37e41f38a5e158950` |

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

The works after them are vendored from Surya 2.5's readings (`reader` `surya-2.5`), with the small capitals rule:

- L'Avare (job `l-avare`, tome III of Louandre's Molière, pp. 16–108 of the scan, printed 6–98; witnesses archive.org's
  OCR of tome III and the transcription's five acts): notes cut from 16 pages; 2,142 disagreements, of which 99 taken,
  1,129 kept, 2 note calls and 912 to read, the 757 inside the speeches read, 435 put right. The copy is faded on
  pp. 20, 40–41, 93, 101 and 104: a word the page shows only in part is read as the transcription reads it where what
  the page shows agrees, and so are the stops the page does not show at the end of 50 speeches. Built book: 2 faults in
  2,011 words on forty-nine passages, a "Maître" for the print's "Maitre" and a "maitre" for its "maître" (every form
  of the word was read on the scans after each, and seven more put right), about 1 in 1,000, or 3 if a circumflex worn
  to one stroke is counted; the faded p. 104, read whole (about 330 words), kept one more ("à vos" for "a vos"). The six
  stops in those passages that the page does not show are not counted.
- Dom Juan (job `dom-juan`, tome II, pp. 70–139 of the scan, printed 60–129; witnesses archive.org's OCR of tome II and
  the transcription's list of characters and five acts): notes cut from 14 pages, and the line that closes the play
  (p. 139); 2,073 disagreements, of which 48 taken, 1,443 kept, 3 note calls and 579 to read, the 446 inside the
  speeches read, 210 put right. Louandre's guillemets around the passage the censorship cut (Acte III, scène I) are his
  apparatus, and the module takes them out. Built book: 1 fault in 1,740 words on thirty-six passages, "tout tin drait"
  for the print's "tout fin drait" (p. 83), which an erratum had taken from archive.org's OCR against the
  transcription, put right; about 0.6 in 1,000.
- La Puce à l'oreille (job `la-puce-a-l-oreille`, Feydeau, Librairie théâtrale, 1910, pp. 1–280, PDF pp. 9–288;
  witnesses archive.org's OCR and the transcription's three acts, `nameStop`, which departs from its print in about 20
  words in 1,000): the notes cut from 6 pages are Feydeau's own, on the staging, which the book leaves out with the
  directions; 45,169 words, 4,981 disagreements, of which 119 taken, 3,878 kept and 984 to read, the 639 in the
  speeches and the speakers' names read (the rest fall in the plans, the settings and the directions). Built book: 2
  faults in 1,196 words on eight runs of four passages, about 1.7 in 1,000.
- Un fil à la patte (job `un-fil-a-la-patte`, Feydeau, Société d'éditions littéraires et artistiques (Ollendorff),
  1903, pp. 1–244, PDF pp. 13–256; the same witnesses, the transcription departing from its print in about 40 words in
  1,000): Feydeau's notes on the staging cut from 7 pages; 37,106 words, 2,780 disagreements, of which 50 taken, 1,904
  kept and 826 to read, the 526 in the speeches and the speakers' names read. The scan is faded on pp. 14, 15, 30, 96,
  105, 141, 151 and 170–172, where letters that can no longer be made out are read as the transcription reads them
  where the traces agree. Built book: 2 faults in 1,149 words on eight runs of four passages, about 1.7 in 1,000, and
  none in about 370 more; a scan of the whole book found fifteen stops that a direction in parentheses left behind when
  it went ("ça !. Tenez"), and the second half of Bouzin's refrain run into one line, both put right.
- Les Petites Filles modèles (job `les-petites-filles-modeles`, the first edition, Hachette's Bibliothèque des chemins
  de fer, 1858, the BnF's copy at archive.org, PDF pp. 21–336 less the plates and blanks, printed pp. 1–272; witness
  archive.org's OCR alone, the transcription being of the 1918 printing, with no vote): no notes; 53,495 words, 2,907
  disagreements, of which 12 taken and 2,895 to read, all read. Built book: 1 fault in 1,375 words on thirty-three
  passages, about 0.7 in 1,000.
- Mémoires d'un âne (job `memoires-d-un-ane`, Hachette, 1894, the BnF's copy as Commons holds it, DjVu pp. 7–382;
  witnesses the transcription of this scan and archive.org's OCR of the University of Toronto's copy of the same
  printing, which lacks leaves in six places): no notes, but the ends of two pictures' captions with the artists'
  signatures cut on pp. 237 and 339; 57,604 words, 2,131 disagreements, of which 503 taken, 784 kept and 844 to read,
  all read. The module takes out the captions Surya ran into the text and what it made up on a blank page (p. 96) and
  on a picture's page (p. 376). Built book: no fault in 1,647 words on thirty-nine passages.
- La Belle et la Bête (job `la-belle-et-la-bete`, Mme Leprince de Beaumont's tale in the Contes moraux pour
  l'instruction de la jeunesse, Barba, 1806, tome I, pp. 1–32, the BnF's copy as Commons holds it, DjVu pp. 5–36;
  witness the transcription of this scan alone): no notes; 5,610 words, 150 disagreements, of which 6 taken and 144 to
  read, all read. Built book: 1 fault in 714 words on fourteen passages ("vue" for the print's "vûe"), about 1.4 in
  1,000.
- La Mare au diable (job `la-mare-au-diable`, Sand, Quantin, 1889, illustrated by Rudaux, pp. V–VII and 1–189, the
  BnF's copy as Commons holds it, DjVu pp. 6–209 less twelve plates; witness the transcription of this scan alone, the
  DjVu having no text layer, and Gutenberg's #23582, of another printing, no vote): ocr.py set Sand's note on p. 116
  apart, and no note is cut; 727 disagreements, of which 122 taken and 605 to read, all read, and 7 faults put right
  outside the list. Built book: no fault in 1,385 words on ten runs of three passages.
- Les Liaisons dangereuses (jobs `les-liaisons-dangereuses-1` and `-2a` to `-2e`, Laclos, Bruxelles, J. Rozez, 1869, two
  tomes, archive.org's bub_gb_6d4FAAAAQAAJ and lesliaisonsdang02laclgoog; the copy of tome II is misbound, its
  pp. 121–144 bound in another order, and its five jobs read it in the order of the text, each lined up with the whole
  tome's witnesses; witnesses archive.org's OCR of each tome and the transcription's Avertissement, Préface and 175
  letters): Laclos's own notes, as the editor of his fiction, cut from 17 pages of tome I and 4 of tome II; 147,545
  words, 6,423 disagreements, of which 552 taken, 2,638 kept and 3,233 to read, all read. The print sets a „ at the
  start of every line of a quotation; the module finds each on the page through archive.org's word boxes of the same
  scans (`_djvu.xml`) and takes out those inside a quotation. Built book: no fault in 1,204 words on ten runs of three
  passages; a scan of the whole book found two compound words broken at a line's end before a „ and left open by the
  join ("n'est- il", "dites- vous"), put right.

In `FRENCH_WORKS` and held (`hold`: `--vendor` refuses them, and no work module is written for them):

- Le Mariage de Figaro (job `le-mariage-de-figaro`, the same reprint as the Barbier, 1785 text): its only witness of
  the printing is archive.org's OCR (Gutenberg's #20577 is of another printing of 1785 and has no vote), so no
  transcription of the printing finds the editors' notes and variants run into the text (48 lines of them), and 3,633
  places are left to read. On eight pages drawn at random (about 400 words of speech) the reading kept no wrong word or
  accent, but three note calls read as `'`, one of them on a speaker's name.
- Contes de ma mère l'Oye (job `contes-de-ma-mere-l-oye`, Barbin, 1697; witness the transcription of the printing):
  18,588 words, 1,524 disagreements, of which 33 taken and 1,491 to read, not read yet; five passages drawn at random
  before them kept 4 wrong words, accents or marks in 300, every one at a listed place.

### German

The German jobs are read twice from the same scan, by Surya 2.5 and, as the job's `second`, by PaddleOCR-VL 1.8 (see
[Readers](#readers)), and are corrected by the French rules above, with these changes (`GERMAN`, `GERMAN_WORKS`):

- The witnesses: a transcription of the same printing where there is one, Paddle's reading (`paddle` in the table
  above: an `ocr` witness with `second`) and archive.org's OCR of the scan, each pinned by SHA-256. Where Paddle reads
  a place as Surya does and no transcription of the printing reads otherwise, Surya's reading stands ("the second
  reading reads it so"). The pilot found Surya 2.5 and Paddle agreeing on a wrong word nowhere in 1,029 words of Der Weg
  ins Freie, and differing in 3.9 places in 1,000, while archive.org's OCR of these scans loses umlauts and ß on every
  page ("fihlte", "ziindete", "lieB"), so that listing each place where it differs would list them all. Where Paddle
  reads otherwise than Surya, the place is read, unless Paddle and archive.org's OCR read alike and the rules take
  their reading.
- Paddle's text: ocr.py reads its note calls, which Paddle writes in LaTeX (`\(^{1}\)`), as superscripts.
  `paddleWitness` reads any left the same way (`latexCalls`), writes a superscript as ocr.py writes one it keeps (its
  characters in place, as in Surya 2.5's text), and joins a word Paddle broke with a hyphen inside a line
  ("allerselt-samsten": it joins the lines itself, and now and then keeps the hyphen). It does so where Surya's
  reading of the job has the whole word more often than the two halves with a hyphen, as ocr.py joins a word broken
  across a page in Surya's text, whose hyphen Surya leaves out there. Paddle keeps that hyphen ("une mé-" at the foot
  of Dom Juan's p. 76, where Surya has "une mé"), and ocr.py joins Paddle's halves by it alone, not by counts: where
  the counts join two words of Surya's across a page ("so wie" / "der Vater" read "so wieder Vater"; taking every
  break between two words of Der Zauberberg, Buddenbrooks and Der grüne Heinrich for a page's end, one in 400 would be
  so joined, "in dem" and "wie der" most), Paddle's reading keeps them apart, and the place is read rather than kept
  on Paddle's word.
- The spelling: every witness is put in the spelling the project gives German print before it is lined up
  (`germanNormal`): ſ as s, aͤ oͤ uͤ as ä ö ü, ꝛ as r, and J before a lower-case consonant at a word's start as I ("Jch",
  "Jhr": one letter in Fraktur; "JZ" stays). Surya's words are compared in the same spelling.
- Words are compared with their case, which German spelling makes part of a word (Sie, sie). A difference of case
  alone is read, never taken.
- ä, ö, ü and ß are letters. `GERMAN_CONFUSIONS` are:
  - the Spanish ones;
  - those of French print that are not French spelling (b/h, B/R, E/F, t/l, f/t, e/o, i/j);
  - the German ones: a lost umlaut (ä/a, ö/o, ü/u and their capitals), ü read as ii, and ß read as B or fs.

  Of the other marks, which German print sets on foreign words alone, none is put in. One that Surya read on a letter
  the readings have without it is taken away, where neither the corpus nor the work knows Surya's form ("nîckte" for
  "nickte", the one error the pilot found in Surya 2.5's German roman type). A foreign word the corpus knows keeps its
  accent ("Café").
- The corpus is the German books of public/books at `GERMAN_CORPUS_COMMIT` (127 books, none of them from OCR), in the
  same spelling.
- A German work's notes are counted by German law (UrhG §§ 64 and 66: to the end of the 70th year after the
  note-writer's death, or after unsigned notes were published). Those are `frenchProtectedUntil`'s terms without the
  French extension.

`GERMAN_WORKS` holds Der Weg ins Freie (job `der-weg-ins-freie`; witnesses archive.org's OCR of the same scan and
Paddle's reading). It is held back: the queue has read only its trial pages 120–121, so Paddle's reading is not pinned
(the run prints its SHA-256), and its notes are not named. On those two pages (512 words) there were 71
disagreements: 70 kept, where Paddle reads as Surya does, and 1 to read ("Psalmen sänge", which Paddle reads "säuge"
and archive.org's OCR "singe"). A work whose jobs are not all read is left out of a run, and fails a run that names it,
as this one does now: Surya's text and the second reading a witness is must each have been put together from every
page the job names (ocr.py's `pages.json` lists them, as run-queue.mjs's `progress()` checks), since a trial run's
`text.txt` holds the trial's pages alone. The figures above were taken on the trial's texts, before that check.

    node scripts/ocr/correct.mjs --only=der-weg-ins-freie

The Fraktur jobs ([Fraktur](#fraktur)) are in the queue, but not in `GERMAN_WORKS` yet. Their main reading is Kraken's,
which keeps ſ and aͤ as printed (this same spelling makes them s and ä), with Paddle's as their second, and the KMG's
texts of the same editions, their transcriptions, have no reader here yet: it will have to take out the text PDFs'
running feet ("F07 / Winnetou 1 – Seite N", which pdftotext sets inside the paragraphs), the page numbers in brackets,
the notes ("[*) …]"), the editor's corrections in brackets and the note calls ("*)"). On the ten pages of Winnetou I
that were checked, two rules held at every place: Kraken's reading stood where the KMG's text read as it did, and
Paddle's and the KMG's where those two agreed against Kraken.

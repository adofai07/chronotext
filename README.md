# CHRONO // TEXT

Pick a complete public-domain book, series or canon, get 2–6 passages from anywhere in its full text, and sort them into the order they appear. React + Vite + TypeScript, no backend.

475 works: 103 in English, 22 in Korean (two of them in classical Chinese), 50 in Japanese, 44 in Spanish, 126 in German and 130 in French. The English ones are novels, plays and epics, fairy tales and fables, memoirs and letters, two Bibles (KJV and BSB), the Book of Mormon, and documents — the Apollo 11 air-to-ground transcript, every State of the Union address from 1790 to 2008, 24 landmark Supreme Court opinions, the Python Enhancement Proposals, the Nuremberg trial and the 9/11 Commission Report.

![The library: full-text works across six categories, with search](docs/screenshots/library.jpg)

| A round | The result |
| --- | --- |
| ![Four passages from Pride and Prejudice to drag into order](docs/screenshots/round.jpg) | ![Out of order: the blocks slide into their true order and show where each falls in the book](docs/screenshots/result.jpg) |

Drag the blocks into order (01 is earliest) and check. A wrong answer animates the blocks into their true order and shows where each passage falls in the work. Hints (reveal a location, lock a block in place) help but break your win streak. Every round has a spoiler-free puzzle code for bug reports.

![Reading mode, light theme](docs/screenshots/reader.jpg)

Reading mode shows the whole text one chapter, scene, letter or session at a time, remembers your place, and opens from **Read in context** after a round.

```sh
npm install
npm run dev          # play
npm test             # engine, ingest and generated-data audits
npm run build        # type-check + production build
npm run build:books  # re-ingest the full texts (Project Gutenberg and the sources below)
```

## Layout

| Path | What |
| --- | --- |
| `scripts/build-books.mjs` | Catalog config + ingestion: fetch Gutenberg text from Gutenberg's mirror (cached in `.cache/gutenberg`), parse, chunk, write output |
| `scripts/lib/` | `gutenberg.mjs` boilerplate/markup stripping · `parsers.mjs` prose/KJV/play structure · `sources.mjs` Book of Mormon, State of the Union, Spacelog transcript, PEP and court-opinion parsers · `chunker.mjs` sentence, verse and play-line grouping, by language · `corpus-rules.mjs` the corpus checks that depend on a language · `french-spacing.mjs` French typography's spaces · `repeats.mjs` / `review.mjs` / `placement.mjs` repeat merging, boundary and placement reviews |
| `scripts/lib/sources/` | Source readers for the work modules of any language: pinned Gutenberg texts, Wikisource (es, fr, de, and de.wikisource's dump), vendored OCR texts, USFM Bibles, long sentences cut at their clauses, prose with verse set in it |
| `public/books/<id>.json` | Generated compact full texts, lazy-loaded per work and cached in memory |
| `src/data/catalog.ts` | Generated manifest (metadata, passage counts, file sizes) |
| `src/data/decode.ts` | Compact JSON → `Passage[]` and reader sections |
| `src/utils/gameEngine.ts` | Sampling, uniform shuffle, locked-slot reordering, hints, scoring, streaks |
| `src/utils/puzzleCode.ts` | Spoiler-free puzzle codes |
| `src/components/` | `Header`, `BookSelector`, `GameBoard`, `SortableCard`, `HintToolbar`, `PuzzleCode`, `TimelineBar`, `ResultsSummary`, `Reader` |
| `src/i18n/` | Interface strings in English, Korean, Japanese, Spanish, German and French; the header's language menu picks one (a language is offered once it has works), and the catalog shows only works in that language |
| `src/styles/theme.css` | Swiss tokens, light/dark, Allo `ROND 0` with Noto Sans KR for Hangul (and Chrono Hanja, src/assets/fonts, for the Hanja it lacks), Japanese text in Noto Sans JP (and Chrono Kanji for the kanji it lacks) with Allo for its Latin, Fira Code for code, block colours (contrast-tested) |

## Puzzle codes

Every round shows a copyable code such as `CT2.pride-and-prejudice.X4KD-9QZ2-M7TB-E1`. Only the work id is readable; the passage count (which catches codes from a different data build) and the dealt passages are checksummed, salted and scrambled, so the code never gives away the answer. Paste it into **Replay a puzzle code** on the setup screen, or open `/?puzzle=<code>`, to get exactly the same deal — handy for bug reports. Format: `src/utils/puzzleCode.ts`.

## Adding a work

Add an entry to `WORKS` in `scripts/build-books.mjs` with its Gutenberg id(s) and a parser:

- `kind: "prose"` with `prose.headings` (`{ re, label(match, state) }`); optionally `startAt`, `endAt`, `prepare`, `subtitles`.
- `kind: "play"` for Gutenberg Shakespeare layouts (`play.directions` for stage directions set flush left), `kind: "tale"` for one
  tale of a collection, `kind: "bible"` for the KJV verse format.
- Sources outside Gutenberg are cached in `.cache/web`: the 9/11 Report (`commission`), the Apollo 11 transcript from [Spacelog](https://github.com/Spacelog/Spacelog) (`transcript`), PEPs from [python/peps](https://github.com/python/peps) at a pinned commit, public-domain/CC0 ones only, with code examples short enough for a card kept and set in Fira Code (`peps`), and Supreme Court opinions from the [Caselaw Access Project](https://static.case.law) (`opinions`).
- Several `books` make a series; `isSeries` and book numbers follow automatically.
- Works in other languages are modules in `scripts/works/<language>/` (see `scripts/works/README.md`), and so are English works
  that need their own parsing (`scripts/works/en/`). Their metadata and citations are in that language, since they appear only in its interface.
  Each language's conventions and source readers are described there, the German and French ones among them.

Then run `npm run build:books` and `npm test`. The audit fails if boilerplate leaks, ordering breaks or coverage is thin. The boundary review then decides, at each new boundary between passages, whether the two neighbours become one block, and the placement review decides, for each passage, whether a reader who knows the work could place it by its own text, joining one that could not to the neighbour in its section that places it (a passage is never taken out of play). Their answers are cached in `.cache/review` and applied by the next `npm run build:books` (see `scripts/works/README.md`).

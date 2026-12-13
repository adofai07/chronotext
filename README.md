# CHRONO // TEXT

Pick a complete public-domain book, series or canon, get 2–6 passages from anywhere in its full text, and sort them into the order they appear. React + Vite + TypeScript, no backend.

```sh
npm install
npm run dev          # play
npm test             # engine, ingest and generated-data audits
npm run build        # type-check + production build
npm run build:books  # re-ingest the full texts from Project Gutenberg
```

## Layout

| Path | What |
| --- | --- |
| `scripts/build-books.mjs` | Catalog config + ingestion: fetch Gutenberg text (cached in `.cache/gutenberg`), parse, chunk, write output |
| `scripts/lib/` | `gutenberg.mjs` boilerplate/markup stripping · `parsers.mjs` prose/KJV/play structure · `chunker.mjs` sentence, verse and play-line grouping |
| `public/books/<id>.json` | Generated compact full texts, lazy-loaded per work and cached in memory |
| `src/data/catalog.ts` | Generated manifest (metadata, passage counts, file sizes) |
| `src/data/decode.ts` | Compact JSON → `Passage[]` |
| `src/utils/gameEngine.ts` | Sampling, derangement shuffle, locked-slot reordering, hints, scoring, streaks |
| `src/components/` | `Header`, `BookSelector`, `GameBoard`, `SortableCard`, `HintToolbar`, `TimelineBar`, `ResultsSummary` |
| `src/styles/theme.css` | Swiss tokens, light/dark, Allo `ROND 0`, block colours (contrast-tested) |

## Puzzle codes

Every round shows a copyable code such as `CT2.pride-and-prejudice.X4KD-9QZ2-M7TB-E1`. Only the work id is readable; the passage count (which catches codes from a different data build) and the dealt passages are checksummed, salted and scrambled, so the code never gives away the answer. Paste it into **Replay a puzzle code** on the setup screen, or open `/?puzzle=<code>`, to get exactly the same deal — handy for bug reports. Format: `src/utils/puzzleCode.ts`.

## Adding a work

Add an entry to `WORKS` in `scripts/build-books.mjs` with its Gutenberg id(s) and a parser:

- `kind: "prose"` with `prose.headings` (`{ re, label(match, state) }`); optionally `startAt`, `endAt`, `prepare`, `subtitles`.
- `kind: "play"` for Gutenberg Shakespeare layouts, `kind: "bible"` for the KJV verse format.
- Several `books` make a series; `isSeries` and book numbers follow automatically.

Then run `npm run build:books` and `npm test`. The audit fails if boilerplate leaks, ordering breaks or coverage is thin.

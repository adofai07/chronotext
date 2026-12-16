# Works in other languages

Each file `scripts/works/<language>/<id>.mjs` default-exports one work, and `npm run build:books` picks it up.
The `<language>` folder is the language code (`ko`, …), and each work's `language` must match it.
Files whose names start with `_` are shared helpers, not works.

```js
export default {
  id: "mujeong",                 // unique across the catalog; also the book file name
  title: "무정",                  // in the work's own language and script
  englishTitle: "The Heartless", // what English readers know it as
  language: "ko",
  author: "이광수",
  category: "novels",            // novels | series-canons | plays-epics | fairy-tales-kids | memoirs-letters | history-documents
  yearLabel: "1917",
  description: "…",              // in the work's language: a work is shown only in its own language's interface
  books: [
    {
      title: "무정",
      // Where the text comes from. Helpers cache every download under .cache/web, so reruns work offline:
      //   fetchWeb(url, cacheName) → string, fetchBytes(url, cacheName) → Buffer, fetchText(gutenbergId) → string
      load: ({ fetchWeb }) => fetchWeb("https://…", "ko/mujeong.json"),
      // How it becomes passages: [{ book?, section, suffix?, text }] in reading order. `section` is the
      // citation label, in the work's language ("제12장"). The helpers are bound to the work's language, so
      // groupProse and splitSentences follow the language's rules and character budgets.
      units: (raw, { groupProse }) => parse(raw).flatMap((chapter) =>
        groupProse(chapter.paragraphs).map((text) => ({ section: chapter.label, text }))),
    },
  ],
};
```

Optional work fields:

- `format`: `"prose"` (the default for custom books), or `"verse"` only when units carry verse numbers in `suffix` (the reader
  shows them in a gutter). Line breaks (`\n`) in a passage are kept on screen in every format, so poems stay `"prose"`.
- `joiner`: what joins two blocks when they are merged. The default is `" "`; use `"\n"` for poems so their lines stay apart.

Helpers in detail:

- `fetchWeb(url, name, { headers })` and `fetchBytes(url, name, { headers })` send the build's User-Agent, which names the repo, plus any
  `headers`, such as a `Range` for one slice of a large file. Give each slice its own cache `name`.
- `units` helpers: `groupProse(paragraphs, options)` takes the options in scripts/lib/chunker.mjs, including `onDrop(text)` to count
  passages left out for being too long. `splitSentences` and `groupVerses(verses, { joiner })` are already bound to the language,
  so its budgets are scaled.
- `groupProse` has no "scene break" marker: to end a passage at a break, group each scene separately.

A work may also use the built-in kinds (`gutenberg` + `kind: "prose"` + `prose: {…}`) when its source is
a Project Gutenberg text.

Build one work without touching the catalog (safe while other works are being built):

```sh
node scripts/build-books.mjs --only=mujeong --no-catalog --verbose
```

Then `npm run build:books` writes every book and the catalog, and the boundary review
checks each boundary between passages.

Rules for every work:

- **Public domain everywhere it is served.** In Korea, an author who died before 1963 is out of copyright.
  In the US, anything published before 1931 is out of copyright, and so is a work whose author died before
  1946 (it was already public domain in Korea in 1996, so US copyright was never restored).
  Modern editions must not add copyrighted material such as annotations, modernised rewrites or translations.
- **Only the work itself.** Leave out editors' notes, footnotes, glosses, tables of contents, source
  credits and wiki markup.
- **Faithful text.** Keep the author's words and punctuation. Fixing encoding problems and markup is fine.

## Korean conventions

Korean works appear only in the Korean interface, so all of their metadata and citations are Korean:

- `author`: the Korean name only ("심훈"); several authors are listed with commas.
- `description`: one Korean sentence in the catalog's style, e.g. "농촌 계몽에 젊음을 바친 박동혁과 채영신의 이야기."
- `englishTitle` stays, for search.
- Section labels:
  - **Chapters:** "제N장", plus the chapter's own title when the source has one ("제1장 쌍두취 행진곡"). Parts as the source names them ("상편", "제1부").
  - **Numbered parts of a story:** the bare number ("3"). The reader shows bare numbers as a grid.
  - **A story, essay or poem with no parts:** its own title. When that equals the book title, the citation shows it once.
- **Poems:** one line per `\n` and a stanza break as `\n\n` (shown as a gap). Check with `node scripts/check-book.mjs <id> --lang=ko --poems`.

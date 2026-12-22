# Work modules

Each file `scripts/works/<language>/<id>.mjs` default-exports one work, and `npm run build:books` picks it up.
The `<language>` folder is the language code (`en`, `ko`, `lzh`, `ja`, …), and each work's `language` must match it.
English works may be modules too (`scripts/works/en/`), next to the built-in Gutenberg works in scripts/build-books.mjs.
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
- `joiner`: what joins two blocks when they are merged, where the second records no `joinBefore` (below). The default is the
  language's sentence joiner (`" "`, or `""` in classical Chinese and Japanese); use `"\n"` for poems so their lines stay apart.
- `credit`: `{ text, url? }`, the source to credit when the text's licence asks for it (KOGL: 공공누리). The reader, the round
  and its results show it as a small "Source / 출처 / 出典" line, linked to `url` (https) in a new tab. `text` is in the
  interface language: `{ text: "대통령기록관 · 공공누리 제1유형", url: "https://www.pa.go.kr/…" }`. Without it nothing is shown.
- `oldHangul: true`: the text is in Old Hangul (conjoining jamo). Every passage is then set in the Old Hangul font, so old
  and modern syllables in one word match (see "Old Hangul" below).
- `smallHan: true`: the source prints each Hanja in small type after its Hangul reading (월인천강지곡's 주음 layout,
  'ᅌᅬ巍ᅌᅬ巍셕〮釋가迦'). The reader and the cards set every Han character of a passage small and raised (`.small-han` in
  src/styles/theme.css). It is rendering only: the passage text stays plain, with no markup.

A book may also have its own `language` when it is in another language than its work, such as the 漢文 훈민정음 해례본 in
a Korean work: `{ title: "해례본", language: "lzh", load, units }`. Its `units` helpers are bound to that language
(`groupProse`, `splitSentences`, `groupVerses` and `renderUnits` follow its budgets, sentence ends and joiner, `""` between
sentences in classical Chinese), and its units carry it as `lang` (`withLanguage` in scripts/lib/languages.mjs), so a merge
(a verbatim repeat, the boundary or placement review) joins them with its joiner and keeps to its card size. The catalog lists each book's
language in `bookLanguages` when one differs from the work's, and the corpus tests and check-book judge each book's passages
by its language's length rules (`--book-langs=lzh,ko`, the 해례본 before the 언해본, until the catalog lists the work). The
language must have budgets (`LANGUAGE_SCALE`). The text is still rendered with the work's language.

A unit may also carry `joinBefore`: what separated it from the unit before it where the text was cut, the string the
grouping would have put between the two in one passage (`" "`, `"\n"` before a line or block of its own, `"\n\n"` before a
stanza). When two units are merged (the boundary or placement review, or a verbatim repeat), `joinUnits` in scripts/lib/repeats.mjs puts it
back, so merging all the units of a section reads exactly as the section would as one passage; a unit without it is joined
with the work's `joiner`. `groupProse` and `groupVerses` join with one string everywhere and a play passage always opens a line
with its speaker's name, so their passages need none. A module that turns marks into line breaks after grouping gets it from
`renderUnits(passages, render)`, which renders each passage, and each pair as one passage, to see what goes between them; a
module that cuts at block boundaries itself sets it where it cuts (`groupPoem` in colonial-era-poems.mjs, `groupSpeech` in
presidential-speeches.mjs, `groupVerse` in en/jungle-book.mjs), and across a scene break a unit follows the one before as
their paragraphs would (a space, or a line break where a block of lines meets the break). `keepPlayable` passes a dropped
unit's seam on to the next when it is the wider break. The build leaves it out where it equals the joiner, and it never
reaches the book file.

A unit may also carry `opens` and `closes`: the marks the module added at its start and end where it cut inside a quotation
or note, closing it in one passage and reopening it in the next (`closes: "）"`, then `opens: "（"`; scripts/works/lzh/_hdb-xml.mjs
sets them, and so do scripts/works/en/_gutenberg-novel.mjs, iliad.mjs and divine-comedy.mjs for “ ”, and Japanese modules for
the 「」 and 『』 of a quotation and the （） and 〔〕 that set an aside apart: `addedMarks` in scripts/works/ja/_lines.mjs
records 「」 and 『』, and `closeAsides` there and ja/kogoyaku-seisho.mjs all four). When a review merges two such units, the
mirrored marks are dropped again (`joinUnits`), so the merged block reads as the source does.

Helpers in detail:

- `fetchWeb(url, name, { headers })` and `fetchBytes(url, name, { headers })` send the build's User-Agent, which names the repo, plus any
  `headers`, such as a `Range` for one slice of a large file. Give each slice its own cache `name`.
- `units` helpers: `groupProse(paragraphs, options)` takes the options in scripts/lib/chunker.mjs, including `onDrop(text)` to count
  passages left out for being too long and fragments left out, and `fragments: "next"` or `"before"`, which keeps a fragment
  too short to stand alone that does not fit the passage before it: it opens the next passage, or joins the one before
  ("before" tries that first), wherever the two fit on a card. `splitSentences` and `groupVerses(verses, { joiner })` are
  already bound to the language, so its budgets are scaled. `renderUnits(passages, render)` turns one run's grouped passages
  into units `{ text, joinBefore }` (see above), joining each pair with the language's sentence joiner.
- `groupVerses(verses, { endsSentence })`: `endsSentence(text) → boolean` replaces the punctuation rule for where a verse ends a
  sentence (a passage keeps going to the end of one). For a text that rarely punctuates, such as the 개역한글판 Bible, the rule
  is its verb endings: `SENTENCE_END` in scripts/works/ko/krv-bible.mjs (-니라, -더라, -도다, questions, the hortative -자 …). Give
  the corpus tests the same rule (`OWN_ENDINGS` in src/data/books.test.ts, imported from the module) and check with
  `node scripts/check-book.mjs <id> --lang=ko --ends="<regex>"`. The other `VERSE_DEFAULTS` of scripts/lib/chunker.mjs (`min`,
  `max`, `maxVerses`, `sentenceMax`, `sentenceMaxVerses`) pass through too; krv-bible lets a sentence run over 16 verses.
- `groupProse` has no "scene break" marker: to end a passage at a break, group each scene separately.
- English helpers (scripts/works/en/): `_whole-prose.mjs` groups as groupProse does without leaving out a sentence longer than a
  card or a short fragment, and keeps the lines of verse marked with `markVerse` (`wholeUnits`); `_long-sentences.mjs` keeps a
  sentence longer than a card whole or cuts it at its clauses, as far as a work's allowances go (`groupLong`);
  `_gutenberg-novel.mjs` cuts such sentences at their clauses and closes and reopens the quotations a cut leaves open
  (`novelUnits`); `_gutenberg-prose.mjs` reads a Gutenberg novel as the built-in prose kind does, keeping short fragments,
  with errata and scene breaks (`gutenbergProse`).
- Paced fetching: scripts/works/ko/_http.mjs has `createPacedFetcher` (spaced requests, retried on HTTP 429/503 with
  Retry-After) and `isCached`. Nothing in them is Korean, so an English module may use them too, with its own `stampFile`, for
  a host that rate-limits (claude-constitution does for the Wayback Machine).
- HWP documents: scripts/works/ko/_hwp.mjs reads HWP 5.0 text with no dependencies. `readCfb(bytes)` gives the CFB streams by
  path, `hwpInfo(bytes)` the version and flags, `hwpParagraphs(bytes)` every paragraph as `{ section, depth, text }` (depth 0 is
  the body; 1 and more is text inside controls: table cells such as a cover, headers and footers, text boxes) and
  `hwpBodyText(bytes)` the body's lines. Tabs, line breaks, hyphens and fixed spaces become text; encrypted and distribution
  documents are refused.
- Statutes: scripts/works/ko/_lawgo.mjs reads 국가법령정보센터 (law.go.kr). `fetchLaw(helpers, { lsiSeq, efYd })` fetches one
  version's full text (paced 1.5 s across build processes, cached as `.cache/web/ko/lawgo/<lsiSeq>-<efYd>.html`, never cached
  when the page is not that version's); `parseLaw(html)` gives its name, its header line, the headings and articles of its body
  (each 항, 호 and 목 a line of its own, the site's notes left out), its 부칙, and in `later` the lines an act after its
  promulgation reworded, for the module to check; `groupStatute(blocks, helpers)` groups the articles into passages, cutting
  between articles where it can, then before a 항, then between the items of a list (landmark-laws; constitution-history
  groups the constitutions with it too). Its `PASSAGE_END`, a sentence or an item of a list ('1. 내무부', which a statute
  writes without a period), goes in `OWN_ENDINGS` and `--ends`; both modules re-export it.
- ZIP archives: scripts/lib/zip.mjs has `readZip(bytes)` → Map(the last segment of each entry's name → Buffer), the stored
  and deflated entries of a ZIP, with no dependencies. The 漢文 XML volumes and the 青空文庫 texts are read with it.
- Vendored sources: when a site's robots.txt forbids automated fetching, or its download links change with every revision,
  the files may be downloaded once and kept unchanged under `scripts/sources/<id>/`, with the module checking each file's
  SHA-256 on every build (constituent-assembly-1948's HWP files from record.assembly.go.kr; the 삼국사기/삼국유사 ZIPs and
  용비어천가's 세종실록 樂譜 XML from data.go.kr). The licence must allow redistributing the files as they are (all are
  공공누리 제1유형).

A work may also use the built-in kinds when its source is a Project Gutenberg text: `gutenberg` + `kind: "prose"` +
`prose: {…}`; `kind: "tale"` + `tale: { start, end }` for one tale of a collection, in five stage sections; `kind: "play"` for a
play in the PG Shakespeare Team's layout (parsePlay in scripts/lib/parsers.mjs), with `play: { directions, speakers, startAt }`
for its stage directions set flush left, its speaker headings in mixed case and a prologue before Act I (macbeth.mjs).

Build one work without touching the catalog (safe while other works are being built):

```sh
node scripts/build-books.mjs --only=mujeong --no-catalog --verbose
```

Then `npm run build:books` writes every book and the catalog, and two reviews decide how passages are joined; neither
edits the text or takes a passage out of play:

- The **boundary review** decides, at each boundary between passages, whether the two neighbours become one block.
- The **placement review** decides, for each passage, whether a reader who knows the work could tell roughly where it
  comes from (which part, chapter, speech or period) by its own text: a name, an event, a place, a date, a distinctive
  turn. A passage that could not be placed is joined to the neighbour in its section that supplies what is missing, the
  passage before or after it, as long as the block fits on a card. Its answers hold only for a passage beside the
  neighbours it was judged with, so a merge asks again about the new block and the passages beside it, except that one
  already judged placeable keeps that answer: whether a passage can be placed rests on its own text.

Their answers are cached in `.cache/review` (`boundaries.jsonl` and `placements.jsonl`, keyed by the texts judged), and
the build applies them in that order: the boundary review's merges, then the placement review's on the passages they
leave (written to `.cache/review/placement-units`), looked up again round by round on the merged blocks
(scripts/lib/placement.mjs). A passage with no answer yet stays as it was cut, and the build counts them. `unitCount` in
the catalog is still the passages as cut, before any merge.

Check a built work against the corpus rules before it is in the catalog:

```sh
node scripts/check-book.mjs <id> [--lang=ko|lzh|ja] [--book-langs=lzh,ko] [--poems] [--tale] [--short] [--format=code] [--ends=<regex>] [--cut-limit=<fraction>] [--unclosed-quotes] [--old-hangul]
```

`--lang` scales the character budgets (with `ja`, it also applies the Japanese sentence ends and the check for 青空文庫's
notation: see "Japanese conventions"), `--book-langs` gives each book's language in order for a work with a book in another
language (implied once the catalog lists its `bookLanguages`), `--poems` lets lines end unpunctuated, `--tale` checks a short
tale by the corpus tests' `SHORT_TALES` rules (at least 18 passages as cut, the five stage sections in its language, or with
`--lang=ja` the story's own parts, at least two, first and last passages within 4% of the ends, a median of at least 60
characters), `--short` checks a short work by their `SHORT_WORKS` rules (below), `--format=code` checks prose outside code
(needed until the catalog lists the work), `--ends` replaces the sentence-ending rule, `--cut-limit` replaces the 0.5% of
passages allowed to end mid-sentence (for a work the corpus tests give its own limit: `--cut-limit=0.015` for krv-bible,
`0.025` for fukuo-jiden and `0.0075` for genji-monogatari, each its module's `CUT_LIMIT`), `--unclosed-quotes` lets a
passage leave a 「 open, though every 」 in it must close a 「 before it (the corpus tests' `UNCLOSED_QUOTES`: fukuo-jiden,
whose print seldom closes one), and `--old-hangul` counts an Old Hangul syllable as one character and its tone mark as none
(implied once the manifest lists the work as `oldHangul`).

A work needs more than 250 passages as cut, except a short tale and a short work. A **short work** is a whole work whose
natural passages come to fewer (용비어천가's 125 장, each song with its 漢詩; 월인천강지곡's 194 其; 훈민정음), or a short
Japanese work with parts of its own that comes to fewer at the usual size (地獄変, たけくらべ, 桜の森の満開の下, おくのほそ道,
竹取物語), listed in `SHORT_WORKS` in src/data/books.test.ts: at least 100 passages as cut, at least 3 sections, its first
and last passages within 2% of the ends, and the length and median rules of its language (or of each book's language), as
for any other work. Check one with `--short`.

Rules for every work:

- **Public domain everywhere it is served.** At home: in Korea, an author who died before 1963 is out of copyright; in
  Japan, one who died before 1968 (the term was life plus fifty years until 2018, and its extension was not retroactive).
  A foreign work out of copyright in its own country is out of copyright in Korea too (Copyright Act Art. 3(4)). In the
  US, anything published before 1931 is out of copyright, and so is a work already public domain at home on 1 January
  1996 (a Korean or Japanese author who died before 1946), whose US copyright was never restored.
  Modern editions must not add copyrighted material such as annotations, modernised rewrites or translations.
  Openly licensed texts qualify too: CC0, and 공공누리 제1유형 (free use, with the source shown in `credit`). A work served
  otherwise is an exception the maintainer decided, recorded in its module's header, and is taken down if a rights
  holder objects: the 1961 개역한글판; the Japanese works whose US copyright was restored (published in 1931 or later by
  an author who died after 1945, such as 人間失格, 春琴抄 and 吉川英治's 三国志), or that are a later revision or
  translation (新版 放浪記, 尾崎士郎's 平家物語, the 1954–55 口語訳聖書); and the prime ministers' speeches and the 1960
  Diet minutes, which 著作権法 Art. 40(1) lets anyone use in Japan.
- **Only the work itself.** Leave out editors' notes, footnotes, glosses, tables of contents, source
  credits and wiki markup. A credit the licence requires goes in the work's `credit`, never in the text.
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
- **공공누리 제3유형 (변경금지):** the text stays verbatim: no `stripHanjaGlosses`, no `keepPlayable` drops and no typo errata, and
  a sentence too long for one card is cut at a comma rather than dropped (presidential-speeches groups with its own
  `groupSpeech`, because `groupProse` drops over-long sentences and short fragments). Errors in the archive's metadata are
  fixed only in the section labels (`DATE_ERRATA`, `TITLE_ERRATA` there).

## Classical Chinese (`lzh`)

Classical Chinese written in Korea (漢文: 삼국사기, 삼국유사) goes in `scripts/works/lzh/` with `language: "lzh"`.
The Korean interface shows these works (`LOCALE_LANGUAGES` in src/i18n/strings.ts), so they follow the Korean conventions
above: title, author, description and section labels in Korean, `englishTitle` for search.

- Sentences end after 。！？ and any closing 」』”’; `，；：` never end one. Sentences, paragraphs and merged blocks are joined
  with no space (`joiner` defaults to `""`), and `endsSentence(text, "lzh")` accepts the full-width marks. Join a source's
  wrapped lines without a space too (`paragraphs(body, { wrap: "none" })` with the Wikisource helpers).
- Budgets are scaled by 0.25 (`LANGUAGE_SCALE` in scripts/lib/languages.mjs): a Han character carries about three Hangul
  syllables' worth, so `groupProse` aims at 30–80 characters a passage. Check with `node scripts/check-book.mjs <id> --lang=lzh`
  (a passage may end on the ） of a note after its sentence: "…郡。（良州一作梁州。）").
- The 국사편찬위원회 한국사데이터베이스 XML (삼국사기, 삼국유사) is read with scripts/works/lzh/_hdb-xml.mjs:
  - `loadVolumes(file, sha256)` reads a vendored, SHA-pinned ZIP of the XML volumes;
  - `paragraphText` drops 교감주, DB주석 and links, keeps the original notes (원주) in （…）, sets the edition's ASCII
    `, . : ; ? !` in full width, removes XML whitespace and maps `<newChar>` glyphs; `levelParagraphs` also applies errata and
    nests inner quotations as ‘…’;
  - `groupWithNotes(groupProse, splitSentences, paragraphs, { longest, glueBelow, shortBelow, keep })` groups them: a short note
    stays whole with its sentence, an introduction (曰。) stays with what it introduces, an over-long sentence is cut at its
    clauses, a quotation or long note cut by a passage boundary is closed and reopened (the unit's `closes` and `opens`), and
    fragments under `shortBelow` join across the cut. `regularVerseSpans(text, { longest })` keeps verses in regular 5- or
    7-character lines whole.
- Passages render with `lang="ko"`, so Hanja take their Korean forms from Noto Sans KR. Its slices cover 4,619 of the 20,989
  CJK Unified Ideographs (the KS X 1001 Hanja) and 266 compatibility ideographs, none in Extension A or B; rarer characters
  and variant forms (国, 髙, 㑹) come from "Chrono Hanja", a subset of the full Noto Sans KR and, for what that lacks, Noto Sans
  CJK KR, and for the rarest, which that lacks too (𠕅, 𤨏), Plangothic P1 (SIL OFL 1.1, src/assets/fonts/OFL-hanja.txt; renamed, as
  the licences reserve "Source" and "Plangothic"). It holds exactly the
  characters the books and the interface use that the slices lack, so after building a work that may bring new ones,
  regenerate it (needs `pip install "fonttools[woff]" uharfbuzz`; the corpus tests fail on a character it lacks):

  ```sh
  python scripts/fonts/hanja.py
  ```

  It prints the characters none of its sources has, which fall back to system fonts.

## Old Hangul

A work whose text has Old Hangul (conjoining jamo, e.g. ᄒᆞᆫ, ᄆᆞᄋᆞᆷ, ᄯᅳᆮ) sets `oldHangul: true`:

- Normalise with `normalizeKo(text, { middleDot: false })` (NFC composes only modern syllables and keeps Old Hangul jamo;
  `middleDot: false` leaves a loose ㆍ, an arae-a typed as a letter, to be caught rather than turned into ·),
  and keep passages with `keepPlayable(units, { oldHangul: true })`: whole syllables (L+ V+ T*, a tone mark 〮 〯 after one;
  a syllable with no initial may open with the choseong filler U+115F, as the 15th-century texts write the print's ㅣᆫ:
  'ᅟᅵᆫ') are fine, while malformed sequences (a filler opening no syllable, the jungseong filler U+1160, a stray tone mark),
  stray compatibility jamo (ㆍ included) and private-use code points are dropped. `malformedOldHangul(text)` returns the
  first bad sequence, for logging.
- Keep 방점 as the tone marks U+302E 〮 and U+302F 〯 after their syllable (a source's '·X' or ':X' becomes 'X〮' or 'X〯').
  HarfBuzz draws each to the left of its syllable, as the print has it.
- A 15th-century text writes some particles and 사잇소리 as compatibility jamo after a Hanja ('四祖ㅣ', '先考ㆆ', '狄人ㅅ').
  Allow them with `allowJamo: afterHanja("ㄱㄷㄹㅅㅣㆆㅿ")` (scripts/works/ko/_ko-text.mjs), listing the jamo the work uses;
  the same jamo anywhere else are still stray. `allowJamo` also takes a string of jamo allowed anywhere, a RegExp, or an
  array of them (`[afterHanja("ㅣ"), "ㆍ"]`).
- Its passages are set in "Chrono Old Hangul" (`.old-hangul` in src/styles/theme.css): Allo for Latin and digits, then a
  subset of NAVER's 나눔바른고딕 옛한글 (SIL OFL 1.1, src/assets/fonts/OFL.txt; renamed, as the licence reserves "Nanum"), then
  Noto Sans KR and Chrono Hanja, which draw the Hanja as in every other work: the subset holds no Han character. The font has
  one weight, so the text is set at 400 everywhere, cards included, and the Hanja beside it match. The font downloads only when
  such a work's text is on screen.
- The subset (src/assets/fonts/old-hangul.woff2, about 94 KB for 한중록, 용비어천가, 월인천강지곡 and 훈민정음) is cut to the
  works: it keeps the glyphs HarfBuzz shapes the built Old Hangul works' passages to (precomposed and decomposed, line by
  line and run by run as a browser does: the Hangul runs between Hanja, with the script Hang), and checks that every run
  still shapes exactly as in the full font. An old
  syllable no work uses would show as loose jamo, so after building or changing an Old Hangul work, regenerate it (needs
  `pip install "fonttools[woff]" uharfbuzz`), and Chrono Hanja too when the work has Hanja:

  ```sh
  python scripts/fonts/old-hangul.py
  python scripts/fonts/hanja.py
  ```

  The corpus tests fail when a work uses a syllable the subset lacks.
- The corpus tests and check-book count an Old Hangul syllable (its L V T jamo, or a modern syllable and any old final) as one
  character and its tone mark as none, as a reader does (`readerLength` in scripts/lib/languages.mjs): counted in code points,
  한중록's passages are 16% longer.
- Section labels, book titles and the work's title are set outside the Old Hangul font, so they are modern Hangul or Hanja
  ('제1장', '12', '어제 서문'), never Old Hangul; the corpus tests check it.

## Unpunctuated prose

Prose with no punctuation (한중록) is split by scripts/works/ko/_endings.mjs. A sentence ends at a final ending ('…ᄒᆞ더니라',
'…이로다', '…ᄒᆞ리오') unless a quotative or speech verb follows ('…ᄒᆞ라 ᄒᆞ시니', '…부녀시라 칭찬ᄒᆞ시니'), or a short speech closes
on one within the next three words ('…ᄌᆞ식을 알냐 물너가라 ᄒᆞ시니'). `groupSentences(paragraphs, { lang })` groups those
sentences the way `groupProse` groups punctuated ones, and cuts a sentence only when it is longer than `hardMax`, at its
connectives ('…ᄒᆞ시니', '…ᄒᆞ고'). Give the corpus tests its `PASSAGE_END` in `OWN_ENDINGS` and check with
`node scripts/check-book.mjs <id> --lang=ko --ends="<PASSAGE_END.source>"`.

Verse whose lines end unpunctuated (월인천강지곡's songs) is a poem: list it in `POEMS` in src/data/books.test.ts and check
with `--poems`. A work whose passages end on units of its own rather than on sentences (훈민정음: an entry of the 예의, a
line of a 訣, a segment of the 언해본) exports that rule as `PASSAGE_END` too, for `OWN_ENDINGS` and `--ends`.

## Japanese conventions

Japanese works go in `scripts/works/ja/` with `language: "ja"`. They appear only in the Japanese interface
(`LOCALE_LANGUAGES` in src/i18n/strings.ts), so their title, author, description and section labels are Japanese:

- `id` in romaji ("kokoro"): puzzle codes take only `a-z`, `0-9` and `-`.
- `description`: one Japanese sentence in the catalog's style. `englishTitle` stays, for search.
- Section labels: the heading as the source prints it ("上　先生と私", "第一の手記"). A part numbered with a bare number, in
  kanji or full-width digits, is labelled in Arabic digits ("十二" → "12", `arabicLabel`), as the Korean works label theirs,
  so the reader shows the parts as a grid. Parts the print sets apart without a heading (after a ○ or a ★, or a blank
  line) are numbered "1" to "N": 陰翳礼讃, 春琴抄, 夫婦善哉, 桜の森の満開の下, 風の又三郎's days.
- Short stories: one that cut at the usual size would come to too few passages is grouped as the built-in short tales are
  (`TALE_CHUNKS` in scripts/build-books.mjs: one or two sentences a passage, which groupProse scales for Japanese to about
  30–75 characters), a short tale for the corpus tests (`SHORT_TALES` in src/data/books.test.ts). A story with no parts of
  its own is cited by the stage of the story each passage falls in, the passages divided into five equal runs as for the
  English tales: 冒頭, 序盤, 中盤, 終盤, 結末 (`TALE_STAGES.ja` in scripts/lib/corpus-rules.mjs; 羅生門, 走れメロス, 舞姫 …).
  A story with parts keeps them (蜘蛛の糸, ごん狐, 赤い蝋燭と人魚, 藪の中's testimonies). 舞姫 and 走れメロス raise the
  profile's `hardMax` to a card's 650, so that their longest sentences are kept and a farewell keeps its lead-in. Check with
  `node scripts/check-book.mjs <id> --lang=ja --tale`. A longer short work with parts of its own goes in `SHORT_WORKS`
  instead, at the usual size (地獄変, たけくらべ).
- Where 青空文庫 has a text in both spellings, use its 新字新仮名 card (modern kanji and kana).
- Ruby keeps its base and drops its reading, since passages are plain text: 青空文庫's base《reading》 and ｜, and
  Wikisource's `{{r}}` and `{{ルビ}}`. 青空文庫's 返り点 and 送り仮名 in 漢文 (［＃レ］, ［＃（ニ）］) are reading aids too, and
  go the same way.
- くの字点, the repeat mark two characters tall, is written as the pair 〳〵, or 〴〵 with its dakuten (青空文庫's ／＼ and ／″＼,
  Wikisource's `{{く}}` and `{{ぐ}}`); the kana it repeats are not spelled out.
- Normalise to NFC, never NFKC, which would turn full-width marks (！？（）) and the full-width space into ASCII. NFC still
  maps most CJK compatibility ideographs to their unified forms (凞 U+FA15 → U+51DE). `normalizeKo` is not for Japanese: it
  makes ！？ ASCII and U+3000 a space.
- Sentences end after 。！？ (or ‼ ⁇ ⁈ ⁉, or a half-width ! ?) and any closing 」』）〕】〉》”’, with the whitespace after
  them, and at a closing 」 or 』 with no mark before it, as modern dialogue writes them (「そうか」彼は…), but only when
  its quotation opened the sentence (声を「ハッキリ」聞いた is one sentence), and not when hiragana or a mark follows
  (『吾輩は猫である』は, 「そうか」、と). A quotative runs on after a closing mark or after ！ or ？, with or without a space
  (」と言った, それから？　と聞いた): と, って, など or なんて, but not the words a sentence may open with (ところが, とうとう,
  とにかく …), and never after 。. A paragraph opening with a quotative goes on with the line before when that line ends in a
  closing 」 or 』 or in ！ or ？, as 青空文庫 sets a line of speech and what says it on lines of their own.
  」「 back to back are two sentences, and …… is a pause unless a closing mark or a space follows. No sentence ends inside a
  「」 or 『』 that closes later in the paragraph (「行こう。早く。」と言った。 is one), unless the sentence would not fit on a
  card: `groupProse` then cuts it at the quotation's own sentence ends and closes and reopens the quotation across the
  passages, as in the other languages. `endsSentence(text, "ja")` accepts the same ends, and `JA_RUNS_ON` (exported by
  scripts/lib/chunker.mjs) is the quotative rule, for a module that joins a line of speech to the quotative after it before
  grouping.
- Budgets are scaled by 0.5 (`LANGUAGE_SCALE` in scripts/lib/languages.mjs): a kanji carries a word or most of one, and kana
  spell endings and particles much as Hangul does, so Japanese falls between Korean and 漢文. `groupProse` aims at 60–160
  characters a passage. It is a first estimate, to be checked against the built blocks as Korean's was. Sentences,
  paragraphs and merged blocks are joined with no space (`joiner` defaults to `""`), so a block's paragraphs run together
  (…と言った。「行こう」), except that two pieces of Latin text are joined with a space (`joinerBetween`). The full-width
  space 青空文庫 sets after ！ or ？ stays inside a passage and goes only where a passage ends there.
- Check with `node scripts/check-book.mjs <id> --lang=ja`, which also takes a closing 」 or 』 as a sentence end and fails a
  passage that keeps 青空文庫's notation (［＃, 《》, ｜, or the colophon's 底本：, 入力：, 校正： and 青空文庫). A work whose
  passages may also end otherwise (on a verse or a poem, a clause cut at its comma, a stage direction, a letter's sign-off)
  exports its rule as `PASSAGE_END`, for `OWN_ENDINGS` and `--ends` (たけくらべ, 春琴抄, 遠野物語, おくのほそ道, 竹取物語,
  藪の中, 人間失格, 斜陽); `sentenceEndFor("ja")` in scripts/lib/corpus-rules.mjs is the sentence end, unanchored, for such
  a rule to extend.
- 青空文庫 texts are read with scripts/works/ja/_aozora.mjs:
  - `loadAozora(helpers, url, sha256)` fetches a card's ZIP through `fetchBytes` (cached as `.cache/web/aozora/<its file
    name>`) and throws unless it has the SHA-256 the module pins; `aozoraText` decodes the ZIP's one `.txt` from Shift_JIS
    (a byte sequence it cannot read throws rather than becoming U+FFFD) and turns CRLF into LF.
  - `parseAozora(text, { gaiji, remarks, onNote })` leaves out the header (the title and author lines and the
    【テキスト中に現れる記号について】 block) and the footer from 底本： (or ［＃本文終わり］), throwing when there is none, since
    the text may then be cut short. It returns `{ title, header, sections: [{ level, heading, label, path, paragraphs }] }`:
    a section at each 大, 中 or 小見出し (同行 and 窓 ones and ここから… ranges included), labelled by `arabicLabel`, with
    `path` the labels of the headings above it and its own (["上　先生と私", "1"]: こころ's numbers start again in each
    part), and a `BREAK` paragraph at each page break (改ページ, 改丁, 改段, 改見開き). Group each section with
    `groupScenes(groupProse, section.paragraphs)`; it is re-exported, with `BREAK`, `splitScenes` and `applyErrata`, from
    scripts/works/ko/_ko-text.mjs.
  - Of the ［＃…］ notes, 割り注 stays inline, in （…） unless the text already brackets it, and a 数式 figure keeps the
    formula it shows. Layout (字下げ, 地付き …), formatting, whose text stays (傍点, 太字, 縦中横, 小書き …), corrections
    (ママ, 底本では, 「…」に「…」の注記), figures with their captions, and 返り点 and 送り仮名 are dropped. A volunteer's
    remark is dropped only when the module lists its exact text in `remarks`, and any other note throws. 〔…〕 accent
    notation is composed (〔PAUL VALE'RY〕 → PAUL VALÉRY), and each line's indentation goes.
  - 外字 (※［＃…］) resolve before anything else, since a literal 《 or ｜ is written as one: a Unicode code point in the
    note wins, then a JIS X 0213 面-区-点 ("第3水準1-84-77") through `jisChar` in scripts/lib/jisx0213.mjs (its table,
    jisx0213.json, is generated by jisx0213.py from Python's `euc_jis_2004` codec), then the module's `gaiji` map, keyed
    by the note without its page and line (`gaijiKey`: "「弋＋頁」"). A note none of them resolves throws; `listGaiji(text)`
    lists every 外字 note and how it resolves, to find those the map needs.
  - Scene breaks the print sets as text (○, ⁂, ×, ＊), chapters marked by plain lines rather than heading notes, and closing
    date lines come through as ordinary paragraphs, for the module to handle.
  - Options that keep more of the print's layout, each off unless a work asks for it: `blankLines: "break"` makes a run of
    blank lines between two lines of the body a scene break, as a page break is (the print's 一行アキ; `onNote("blank", "")`
    counts them), and `blankLines: "keep"` makes each blank line a `BLANK` paragraph, for a work that reads them itself.
    `layout: true` opens a paragraph from a line of an indented range with `INDENTED`, and one from a line its own note sets
    apart (N字下げ, 地付き, 地からN字上げ before its text) with `SET_OFF`. `raisedApart` is put where a ［＃地から…字上げ］
    follows text on its line (a date and its sender, a verse and its poet), which would otherwise run the two together: a
    full-width space in the classics (`raiseApart(text, separator)` does the same to a raw text).
- Lines the print sets apart (a poem, a letter's date and signature, a song, a notice) would run into the prose around
  them, since Japanese joins paragraphs with nothing. scripts/works/ja/_lines.mjs keeps them in three ways, each shared by a
  group of works:
  - `markLines(text, options)` before parsing (with `raisedApart`), `unindent` after it and `restoreLines(passage)` on each
    passage: the lines of an indented block, or of a run of indented lines, become one paragraph with `LINE` between them,
    and the text after them starts a line of its own (源氏物語, 平家物語, 古事記物語, 三国志, おくのほそ道; `LINE` and
    `restoreLines` also 遠野物語 and 竹取物語);
  - `markRanges(text)` before parsing and `groupSections(sections, helpers, options)` after it: each line of an indented
    range, and each line outside one that ends no sentence, on a line of its own, run-on paragraphs joined before grouping,
    a passage too short for a card joined to a neighbour and a sentence longer than a card cut at its commas, at those
    outside any 『』, （） or 〔〕 in it where they let the pieces fit (蟹工船, 高野聖, 破戒, ドグラ・マグラ, 福翁自伝, 放浪記;
    `setLines`, `joinRunOns`, `keepRanges`, `joinShort`, `cutSentence`, `cutLong`, `renderLines` and `groupSection` are its
    steps, for a work that needs one of them alone: 源氏物語 cuts its sentences longer than a card with `cutLong`, on the
    paragraphs `markLines` readied, and exports `CUT_LIMIT`, the share of its passages that may then end mid-sentence).
    With `asides` (`ASIDES`, or the brackets it names), an aside a print sets in brackets is kept as a quotation is (below;
    高野聖, 蟹工船, ドグラ・マグラ);
  - `markLayout(sections, { setOff, parted })` after parseAozora with `layout` and `blankLines: "keep"`: each line of an
    indented block and each set-off line on a line of its own, and the blank lines that break a scene as `BREAK`, with
    `renderLayout` for the grouped passages (風立ちぬ, 斜陽, 人間失格).

  It also has `cut(text, pattern, what)`, the text without the one match of a pattern (it throws unless there is exactly
  one), `cutBefore(paragraphs, openings, seen)`, which cuts a sentence too long for a card before the words a work lists
  as opening its later pieces (人間失格, 斜陽, 春琴抄), and `addedMarks(passages, paragraphs, id)`, the quotation marks
  groupProse added where it cut a speech, for the units' `opens` and `closes` (斜陽, 風立ちぬ).

  Some prints also set speech, thought or a note in brackets (the speech 高野聖's monk reports in （…）, Giovanni's
  thoughts in 銀河鉄道の夜, the thoughts, letters and chants 吉川 sets in （…） in 三国志, the narrator's notes in 河童,
  蟹工船 and ドグラ・マグラ, Dazai's asides in 人間失格, Tanizaki's notes in 〔…〕 in 春琴抄), which groupProse reads as
  plain text and cuts like any other. Three helpers treat such an aside as groupProse treats a quotation:
  `keepAsides(paragraphs, pairs)` before grouping keeps each aside in `pairs` (`ASIDES`: （） and 〔〕) whole where the
  sentence holding it fits on a card, hiding from the splitter the sentence marks inside it but those that end it, and
  joining the paragraphs it runs over, and the next one when it opens on the quotative that says the aside (never across
  a scene break or into a line set apart); `showAsides(passage)` puts those marks back once the passages are grouped; and
  `closeAsides(units, paragraphs, id, { pairs, render })` closes an aside that a unit still ends inside and reopens it at
  the start of the next, and records those marks, with the quotation marks groupProse added, as the units' `opens` and
  `closes`. `groupSection` and `groupSections` run all three when given `asides` (高野聖, 蟹工船, ドグラ・マグラ); 銀河鉄道の夜,
  三国志, 河童, 人間失格 and 春琴抄 call them on their own. A work may also give `closeAsides` as `pairs` the marks a
  speech in its own quotation marks quotes in, which groupProse does not close and reopen: 源氏物語 gives 『』, which its
  speakers quote in inside a speech in 「」.
- Japanese Wikisource is read with scripts/works/ja/_wikisource.mjs. `wsRevision(helpers, revid, { title })` fetches a page
  at a pinned revision (cached as `.cache/web/ja/ws/rev-<revid>.json`; `title` catches a mistyped revid), and
  `wsRevisions` several, through the Wikimedia fetcher of scripts/works/ko/_http.mjs (1.5 s between uncached requests);
  `wsLatest(helpers, titles)` finds the revids to pin and is not for a build. `cleanJaWikitext(text, opts)` runs the Korean
  `cleanWikitext` with Japanese Wikisource's templates (`JA_TEMPLATES`: ruby keeps its base, `{{く}}` and `{{ぐ}}` become
  〳〵 and 〴〵, and the header, navigation and deletion notices go; an unknown template throws), its namespaces and its
  tail headings (脚注, 出典, 関連項目 …). It keeps a full-width space inside a line, leaves ASCII <…> alone and returns NFC.
  `jaParagraphs(body, { wrap })` joins a paragraph's wrapped lines with nothing and keeps U+3000, which the Korean
  `paragraphs` would make a space.
- The 国立国会図書館 国会会議録検索システム API is read with scripts/works/ja/_ndl.mjs. `kokkaiMeeting(helpers, issueID)` and
  `kokkaiSpeech(helpers, speechID)` fetch one meeting or speech by its ID, and `kokkaiSearch(helpers, kind, params)` every
  record of a search across its pages, throwing when the count changes between pages or passes `limit` (3,000). As the
  API's terms ask, uncached requests go one at a time, 3 s apart across build processes (`createPacedFetcher`, retried on
  HTTP 429/503), and every answer is cached under `.cache/web/ja/kokkai/`. The API serves a record's current text, which
  the library may correct, so the cache is what holds a build's text fixed; a module that needs an exact text checks what
  it reads. `speechBody` drops a speech's ○ heading, `continuesSpeech` tells the rest of a speech the chair interrupted
  (（続）), and `speechParagraphs` starts a paragraph at each line the record indents with a full-width space, dropping the
  rules between items of business and keeping the record's notes (〔拍手〕). scripts/works/ja/_kokkai-text.mjs groups a
  record, which must keep every word: `groupRecord(paragraphs, helpers, { longest, id })` cuts a sentence longer than
  `longest` after the comma nearest its middle (`cutLong`), groups with groupProse, puts back beside its neighbours what
  groupProse still leaves out, and throws if a character of the record goes missing (shisei-hoshin-enzetsu groups one
  speech at a time, anpo-1960 one sitting's turns at a time).
- Fonts: Japanese passages render with `lang="ja"`, so they and the Japanese interface take their own stack in
  src/styles/theme.css (`:root[lang|="ja"]`, `:where([lang|="ja"])`): "Allo Latin" (Allo for Latin letters only, so
  … — “ ” come from the Japanese font, in its widths), Noto Sans JP (@fontsource-variable/noto-sans-jp, whose @font-face
  list loads after first paint, as Noto Sans KR's does), then "Chrono Kanji" for the kanji and marks its slices lack: a
  subset of the full Noto Sans JP, Noto Sans CJK JP (in Japanese forms), Noto Sans, Noto Sans Math, Noto Sans Symbols and,
  for the rarest kanji, Plangothic P1 (Extension B and later: 𤢥, 𨥁), each file holding only what the text uses (the
  notices of those used in src/assets/fonts/OFL-kanji.txt). `python scripts/fonts/hanja.py` builds it beside Chrono Hanja
  (src/assets/fonts/kanji*), from the Japanese works and the Japanese interface strings, so rerun it after building or
  changing a Japanese work; the corpus tests check each Japanese work against Noto Sans JP's slices and `kanji.json`.

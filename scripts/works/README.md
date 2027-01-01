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
  and its results show it as a small "Source / 출처 / 出典 / Fuente / Quelle" line, linked to `url` (https) in a new tab. `text`
  is in the interface language: `{ text: "대통령기록관 · 공공누리 제1유형", url: "https://www.pa.go.kr/…" }`. Without it nothing
  is shown. A text that opens with a label of its own is shown without the interface's, which would read twice: a label
  word of any interface or its plural (Fuentes, Quellen), alone or with up to four words saying what it is the source of,
  then a colon, with or without a space before it ("Fuente de los datos: …", "Source : …", "Quelle: …"). Any other text
  is labelled, one that opens with a label word too ("Source vive (revue)", "Fuenteovejuna"): `OWN_LABEL` in
  src/components/SourceCredit.tsx.
- `caution`: why the text may hold errors a reader should know of. The book selector marks the work's card with a small
  warning sign, whose accessible name (and tooltip) is the explanation, and the reader and the round give the explanation
  in one sentence of the interface language, under the source credit (`cautions` in src/i18n/strings.ts). Without it
  nothing is shown. It is one of these, and the build throws on any other (a new reason needs its sentence in every
  interface language, and its place in `CautionReason` in src/data/types.ts and `CAUTIONS` in scripts/build-books.mjs):
  - `"ocr"`: the text was read from scans by OCR and corrected, but not proofread by people, so a few words may be wrong;
  - `"ocr-part"`: part of the text was read so, such as one constitution's provisions or a preface taken from a gazette;
  - `"machine-read"`: the source the work is built from was itself machine-read from page images and may hold errors
    (NDL's 国会会議録; the Caselaw Access Project's text of the U.S. Reports, for the built-in Supreme Court opinions,
    which give the field in BUILT_IN_WORKS);
  - `"unproofread"`: a transcription that has not been proofread against its printing and is known to keep errors.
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
presidential-speeches.mjs, `groupVerse` in en/jungle-book.mjs). A unit after a scene break needs none: it opens after a
hard break (`breakBefore`, below), which no merge crosses. `keepPlayable` passes a dropped unit's seam on to the next
when it is the wider break. The build leaves it out where it equals the joiner, and it never reaches the book file.

A unit may also carry `opens` and `closes`: the marks the module added at its start and end where it cut inside a quotation
or note, closing it in one passage and reopening it in the next (`closes: "）"`, then `opens: "（"`; scripts/works/lzh/_hdb-xml.mjs
sets them, and so do scripts/works/en/_gutenberg-novel.mjs, iliad.mjs and divine-comedy.mjs for “ ”, and Japanese modules for
the 「」 and 『』 of a quotation and the （） and 〔〕 that set an aside apart: `addedMarks` in scripts/works/ja/_lines.mjs
records 「」 and 『』, and `closeAsides` there and ja/kogoyaku-seisho.mjs all four). `groupProse` and `groupCut` report the
marks they add where they cut a quotation when asked (`marks: true`: units `{ text, opens?, closes? }` in place of texts),
and a module that makes its units from their passages keeps them: spread into the unit where the text stays as grouped, or
through `keepMarks(unit, text)` (scripts/lib/chunker.mjs, which throws unless the rendered text still opens and closes with
them) where the module renders it, and `renderUnits` keeps the marks of the units it is given; `joinMarked(a, b)` joins two
such passages as a module joins a short one to its neighbour. The built-in prose kinds do (unitsForBook in
scripts/build-books.mjs), and so do the shared groupers that call them: `groupBlocks` (prose-verse.mjs), `wholeUnits`,
`groupLong` and `gutenbergProse` (en/), `groupSection` in ja/_lines.mjs and `groupRecord` in ja/_kokkai-text.mjs.
When a review merges two such units, the mirrored marks are dropped again (`joinUnits`), so the merged block reads as the
source does. The marks pair as the units'
language pairs them (`REOPEN` in scripts/lib/repeats.mjs: German closes „…“ and ‚…‘, and »…« the other way round; French
reopens a « added with its no-break space with the same space), the work's language or a book's own, and as any language
pairs them where the join is not told one (the reviews' joins), since the marks recorded say by their side which they are.
Where `b` carries on, with a guillemet de suite of the print's own, the quotation `a` closed with a » of its module's (a
French or Spanish quotation over several paragraphs, « … / » … / » … »), the join drops the » and keeps the guillemet de
suite, which the corpus rules read inside a passage too (`continuesAngle` in scripts/lib/chunker.mjs). Where `b`
reopens it with an opening mark of the print's own, as an English print reopens a quotation at each of its paragraphs
(“… / “… / “…”, and ‘…’ and straight marks so), the join keeps both marks, as a passage that holds the two paragraphs
pairs its marks ("…In haste” “Yours ever,"); a German print may open a new speech so after one it leaves unclosed. No other merge joins two units where the marks a cut added would stay inside the block:
`joinable(a, b)` in scripts/lib/repeats.mjs is false where `b` opens with marks its module added (`opens`) and `a`
closed with none (`closes`), as after a unit that ends where the source closes nothing (高野聖's dharani, then
「と一心不乱…, a quotation the source never opens again), where `a` closed with marks that `b` neither reopens nor
carries on (Der Schimmelreiter's „Nun, wo blieben wir denn? … Also:” before the tale it opens, which the print never
closes), and where the two do not mirror each other. The boundary review
(`reviewable` in scripts/lib/review.mjs), the placement review (`applyPlacements` in scripts/lib/placement.mjs) and a
verbatim repeat (`mergeRepeats`) all ask it. It can only judge the marks a unit records: a unit that records none, though
its grouping added some, is joined as one whose marks are the source's, and the merge keeps them inside the block. Nor
does either review make a block that repeats another passage of the work word for word (`keepsUnique` in
scripts/lib/repeats.mjs), which `mergeRepeats` makes unique before them.

A unit may also carry `breakBefore: true`: it opens after a hard break, where the module ends a passage on purpose at a
break in its text (a scene break: a row of asterisks or ×, an ornament, a rule, the wider space a print leaves between
two scenes or two entries of a diary), and no merge may join it to the unit before it. The boundary review skips that
boundary (`reviewable`), the placement review shows each of the two with "" on that side, as at a section's end, and
never joins them (`placementContexts`, `applyPlacements`), and a verbatim repeat is never joined across it
(`mergeRepeats`). A section's end needs none, since no merge crosses one. A module groups each scene on its own and
marks the first unit of every scene after the first; scripts/lib/scenes.mjs does both: `byScene(scenes, group)` gives
the units of a run of scenes, each scene's passages from `group(scene, k)` (texts, which become `{ text }`, or units),
with `breakBefore` on the first unit of every scene after the first that gives any; `textsOf(units)` gives their texts
to a step that takes texts (`renderUnits`), and `keepBreaks(passages, units)` puts the breaks back on the units made
from them one for one (it throws where the counts differ). The shared helpers do it for the works that use them:
`groupSceneUnits(groupProse, paragraphs, options)` in scripts/works/ko/_ko-text.mjs (re-exported by ko/_wikisource.mjs
and ja/_aozora.mjs) groups the scenes between BREAK paragraphs (`groupScenes` gives the same passages as texts alone,
without the marks, for a check), `groupSection` in ja/_lines.mjs groups a section's scenes, `gutenbergProse` in
en/_gutenberg-prose.mjs a novel's, and `keepPlayable` passes the break of a unit it leaves out on to the next unit of
the section. A step after grouping that joins two passages, or moves text from one to the next, keeps the mark on the
unit that still opens right after the break, and only there.

A play's unit may also carry `speaker`: the name, with its full stop and the space after it ("COMENDADOR. "), that a
passage carrying on the speech the passage before it ends with repeats, since every passage `groupPlayLines` makes opens
with its first speaker's name. `joinUnits` drops it, and any marks the cut added after it (`opens`), so that two such
units merged read as one speech, its speaker named once. `speechSeams(passages, speeches, { what, runsOn })` in
scripts/lib/repeats.mjs reads a scene's passages against the speeches they were grouped from (`[{ speaker, lines }]`, as
given to `groupPlayLines`), letter by letter, and gives for each passage what it keeps for a later merge, to spread into
its unit (`{ section, text, ...seams[i] }`): `speaker` and `joinBefore` where it carries on a speech (a space where the
cut fell inside a line, as inside a paragraph of prose cut at its sentences; a line break where it fell between two
lines), and `opens` and `closes` for the quotation marks the grouping added where it cut one. Every line of a speech
keeps a line of its own, as `groupPlayLines` keeps them in Spanish, German and French; `runsOn(line)` names the lines it
runs on after the line before with a space instead: in English a line that opens in lower case,
`(line) => /^[a-z]/.test(line)`, which the built-in `play`, `playset` and `transcript` kinds pass. A speech with no
letters or digits (Woyzeck's closing row of dashes) can be cut nowhere, and a passage that holds it alone holds it
whole. It throws, naming `what`, where the passages do not hold the speeches' text in order, each speech under its
speaker's name, so a module that changes its passages after grouping reads them as the cards show them, against the
speeches as printed: one that adds marks of its own records them so (el-burlador-de-sevilla.mjs's «»), and one that
takes a placeholder speaker out again (a stage direction grouped as the speech of a private-use character:
luces-de-bohemia.mjs, dantons-tod.mjs) drops a `speaker` that names the placeholder, which the card no longer shows.
Every play in the catalog records its seams: the built-in kinds (the English plays, the Oedipus trilogy and the Apollo
11 transcript) and the Spanish and German modules.

Helpers in detail:

- `fetchWeb(url, name, { headers })` and `fetchBytes(url, name, { headers })` send the build's User-Agent, which names the repo, plus any
  `headers`, such as a `Range` for one slice of a large file. Give each slice its own cache `name`.
- `units` helpers: `groupProse(paragraphs, options)` takes the options in scripts/lib/chunker.mjs, including `onDrop(text)` to count
  passages left out for being too long and fragments left out, and `fragments: "next"` or `"before"`, which keeps a fragment
  too short to stand alone that does not fit the passage before it: it opens the next passage, or joins the one before
  ("before" tries that first), wherever the two fit on a card, and `marks: true`, which gives units `{ text, opens?, closes? }`
  with the quotation marks it added at each passage's edges (see `opens` and `closes` above). `splitSentences` and
  `groupVerses(verses, { joiner })` are already bound to the language, so its budgets are scaled. `renderUnits(passages,
  render)` turns one run's grouped passages (texts, or units with their marks, which it keeps) into units `{ text,
  joinBefore }` (see above), joining each pair with the language's sentence joiner.
- `groupVerses(verses, { endsSentence })`: `endsSentence(text) → boolean` replaces the punctuation rule for where a verse ends a
  sentence (a passage keeps going to the end of one). For a text that rarely punctuates, such as the 개역한글판 Bible, the rule
  is its verb endings: `SENTENCE_END` in scripts/works/ko/krv-bible.mjs (-니라, -더라, -도다, questions, the hortative -자 …). Give
  the corpus tests the same rule (`OWN_ENDINGS` in src/data/books.test.ts, imported from the module) and check with
  `node scripts/check-book.mjs <id> --lang=ko --ends="<regex>"`. The other `VERSE_DEFAULTS` of scripts/lib/chunker.mjs (`min`,
  `max`, `maxVerses`, `sentenceMax`, `sentenceMaxVerses`) pass through too; krv-bible lets a sentence run over 16 verses.
- `groupProse` has no "scene break" marker: to end a passage at a break, group each scene separately, and mark the unit
  after each break `breakBefore` (`byScene` in scripts/lib/scenes.mjs, or `groupSceneUnits`; see `breakBefore` above).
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
  writes without a period), goes in `OWN_ENDINGS` and `--ends`; both modules re-export it. A statute in another language
  numbers its lists otherwise, so `groupStatute(blocks, { splitSentences, lang, item, firstItem })` takes what opens an item
  (`item`: a German statute's '1.', 'a)', 'aa)', a French code's '1°', 'a)', 'I. –') and what opens the first item of a
  list (`firstItem`), which stays with what introduces it, both tested against a line's start (a RegExp without the g or y
  flag, which would remember where it last matched). Without them the Korean `ITEM` and `FIRST_ITEM` serve, as they do for
  the Spanish statutes. No cut follows a heading, so a block's headings share a passage with the first piece of its first
  line, which is cut short enough to leave them room: a German unit's heading carries its title under the headings of the
  law's structure it opens, longer than any Korean one.
- ZIP archives: scripts/lib/zip.mjs has `readZip(bytes)` → Map(the last segment of each entry's name → Buffer), the stored
  and deflated entries of a ZIP, with no dependencies. The 漢文 XML volumes and the 青空文庫 texts are read with it.
- Vendored sources: when a site's robots.txt forbids automated fetching, or its download links change with every revision,
  the files may be downloaded once and kept unchanged under `scripts/sources/<id>/`, with the module checking each file's
  SHA-256 on every build (constituent-assembly-1948's HWP files from record.assembly.go.kr; the 삼국사기/삼국유사 ZIPs and
  용비어천가's 세종실록 樂譜 XML from data.go.kr). The licence must allow redistributing the files as they are (공공누리
  제1유형; the CC0 decisions of the Bundesverfassungsgericht; the DILA's Licence Ouverte for the French codes and decisions).
- Source readers for the modules of any language live in scripts/lib/sources/, not under scripts/works/, where every
  folder is read as a language. A language's helpers may re-export them under the names its modules import (the Spanish
  `_gutenberg.mjs`, `_pin.mjs`, `_ocr.mjs`, `_usfm.mjs`, `_wikisource.mjs`, `_long-sentences.mjs` and `_prose-verse.mjs`
  do), and those that take a language read it from the helpers they are given (`helpers.lang`), so they follow the work's:
  - `pin.mjs`: `textSha256(value)`, the SHA-256 of a string or Buffer as it is or of any other value as JSON, and
    `pinned(value, sha256, what)`, which returns `value` or throws naming what changed and the digest it has now, so that
    the change is read before the new digest is pinned. They hold fixed a source that serves its current state (a
    Gutenberg file, a page rendered over scan pages, a consolidated statute) when the cache is refreshed.
  - `gutenberg.mjs`: `gutenbergText(helpers, id, sha256)` reads a Gutenberg file through the build's `fetchText` (cached as
    `.cache/gutenberg/<id>.txt`), throws unless it has the SHA-256 the module pins, since Gutenberg updates its files in
    place, and strips Gutenberg's header, licence and credit line (`stripGutenbergBoilerplate` in scripts/lib/gutenberg.mjs).
    What a file carries beyond that (a transcriber's note, an index the transcriber added, an editor's prologue, notes or a
    vocabulary) is the module's to cut. The build fetches Gutenberg's files from its mirror gutenberg.pglaf.org, as
    Gutenberg's robot policy asks of automated clients, never from www.gutenberg.org: the generated file
    `cache/epub/<id>/pg<id>.txt`, then the ftp tree's `<id>-0.txt` (`gutenbergUrls(id)`, `ftpFolder(id)`). The generated
    files are the main site's: of 14 cached files compared, 11 were the same byte for byte, and Gutenberg had regenerated
    the other 3 since they were cached (an ISBN line added to the header and a donation line to the footer, the text
    between the markers the same). So a refreshed cache may bring such a file, which fails its pin from either host and
    is pinned again once the change is read.
  - `ocr.mjs`: the works read from scans. scripts/ocr/ocr.py reads a scan with Surya, and scripts/ocr/correct.mjs corrects
    the text against a second reading of the same scan and vendors it as `scripts/sources/<work id>/<name>-ocr.zip` (see
    scripts/ocr/README.md). `ocrSources(file, sha256)` reads such a ZIP, fetching nothing, and throws unless it has the
    SHA-256 the module pins, so that a rerun of the correction cannot change a book quietly. It gives `[{ source, text,
    pages }]`, the sources in the ZIP's order, each page that gave text as `{ page, label, start, end }`: its 1-based PDF
    page, its printed number or null, and its bounds in the text as a JavaScript string indexes it (end exclusive), by
    which a module takes the pages a work spans. The text is corrected word by word and nothing more: the running heads,
    note calls and misreadings the OCR kept are the module's to take out or put right, each change checked on the scan,
    and so are the footnotes it ran into the text, which a ZIP may hold only where they are in the public domain.
  - `usfm.mjs`: USFM Bibles, such as eBible.org's Reina-Valera 1909 (spaRV1909_usfm.zip). `loadUsfmZip(helpers, url,
    sha256, name)` fetches the ZIP through `fetchBytes` and checks its SHA-256 (eBible.org rebuilds its files under the
    same name); `usfmBible(readZip(bytes), { empty })` gives the 66 books in `BIBLE_CANON` order, as parseBibleJson gives
    the English Bibles (`{ code, name, number, chapters, empty }`, `name` the book's \h line: Génesis, San Mateo), and
    `usfmBook(text)` one file. A verse is the words the page prints: character styles keep their words (\w without its
    Strong's numbers, \add, \nd, \wj …), and footnotes, cross references and the section headings an edition sets over
    the text go; paragraph and poetry markers do not break a verse. A marker it does not know throws (\d among them: the
    RV1909 prints its psalm titles inside verse 1), and so do chapters or verses not numbered 1, 2, 3 …. A verse with no
    text is dropped: eBible lays the RV1909 on the KJV's verse grid and pads a shorter Spanish chapter with bare \v lines
    (18 verses in 12 chapters), and a passage must not end on a verse number with nothing after it. `empty` must name
    every such verse ("NUM 12:16") and no other, or usfmBible throws, as the English Bibles name the verses they leave out
    (`OMITTED_VERSES` in scripts/lib/canon.mjs).
  - `long-sentences.mjs`: sentences longer than a card, cut at their clauses rather than left out, in the languages
    `CLAUSE_RULES` describes (es, fr, de). `groupCut(paragraphs, helpers, options)` groups a section's paragraphs as
    groupProse does, after cutting each sentence longer than the card at its clause ends (`cutSentence`): after ; or :
    and any closing marks (with `commas: true` after a comma too, where no ; or : will do; a passage that ends on one
    counts as cut mid-sentence in the corpus checks), never inside a parenthesis or an incise set off by dashes, into
    pieces that aim at a length and prefer a clause opening with a capital, a figure or a mark that opens a sentence.
    Each piece after the first opens a paragraph of its own, so groupProse ends a passage on a piece; a piece cut inside
    a quotation reopens it, so groupProse closes it at the end of one passage and opens it again at the start of the
    next. A sentence with no clause end to cut at is still left to groupProse, which leaves it out and tells `onDrop`.
    With `marks: true` it gives units `{ text, opens?, closes? }`, a reopening piece's mark among the `opens`.
    `CLAUSE_RULES[lang]` gives the language's `closers` (the marks that may follow a clause's mark before the space: »”’)]
    in Spanish, the same behind a no-break space in French, and in German “ ‘ « ‹ › besides), its `opens` (what a
    preferred clause opens with: a capital or a figure behind ¿ ¡ « … in Spanish, behind « and the space after it in
    French, behind „ ‚ » › … in German) and how a dash sets an
    incise apart (`incise`: "lower" in Spanish, a dash before a lower-case word to the next dash or the sentence's end;
    "paired" in French and German, a dash inside the sentence and the next one, where a dash between figures, one that
    opens the sentence or a last one with none after it sets nothing apart). `cutLimits(lang)` gives the budgets, scaled
    for the language when the cut is made: `card` (groupProse's hardMax less the two marks a cut may add), `longest`
    (the longest piece), `piece` (what the pieces aim at), `firstMin` and `lastMin`. `clausePoints(sentence, { commas,
    lang })` lists where a sentence may be cut. `helpers` are the module's (`lang`, `groupProse`, `splitSentences` and
    `detectQuoteStyle`); a language with no rules throws, and so does an `options.hardMax`, since the cut is made for
    groupProse's own.
  - `prose-verse.mjs`: prose with verse and lines set in it (the poems sung or read in the Quijote, the couplets that
    close Patronio's exemplos, a letter's heading). A module gives a section as blocks, `proseBlock(text, before)` for a
    paragraph of running prose and `verseBlock(lines, before)` for verse, `before` what parts the block from the one
    before it (" ", "\n" for a line of its own, "\n\n" for a stanza after another). `groupBlocks(blocks, helpers,
    { what, inner, ...options })` groups them with groupCut (its `options` too) and gives each passage back the line
    breaks grouping took out, by reading it back against the blocks character by character, which also proves that
    nothing is left out, repeated or changed (it throws otherwise). Verse ends no sentence inside a line, and a sentence
    of verse longer than a card is cut at a line end first (after a ; or :, else a comma, else any line). `inner` names
    the styles of QUOTE_MARKS a text quotes in inside its own (["straight"] for the speeches Berganza reports in straight
    marks inside his «» tale), whose quotations a passage that cuts them opens or closes too. The units carry
    `joinBefore` where a passage starts a line, and `opens` and `closes` for every mark added at a passage's start or
    end. The marks the reading back takes as grouping's, those that may close a stop inside a line of verse, and the
    whitespace it keeps as the source sets it are the language's: the no-break spaces of French and German stay, where
    Spanish reads them back as spaces.
  - `wikisource.mjs`: Wikisource, one set of helpers per wiki, `wikisource(lang)` (`WIKISOURCES`: es, fr, de, each with
    its host, its page and index namespaces, the words it adds to a red link's title, the namespaces that are never a
    chapter, and the folder its answers are cached in, `.cache/web/<lang>/ws/`). Most Wikisource texts are transcluded
    from the pages of a scan, whose wikitext uses the scan's own templates, so a text is read from its page as MediaWiki
    renders it (action=parse), and a text typed straight into its page the same way. `wsRendered(helpers, revid,
    { title })` renders a pinned revision (cached as `parse-<revid>.json`; `title` catches a mistyped revid), and
    `wsRenderedPages(helpers, revids)` several; `wsRevision` fetches a revision's wikitext, and `wsLatest(helpers, titles)`
    finds the revids to pin and is not for a build. es and de go through the Wikimedia fetcher of scripts/works/ko/_http.mjs
    (1.5 s between uncached requests); fr.wikisource answers HTTP 429 readily, so it has a paced fetcher of its own (3.5 s
    apart, five retries after the Retry-After it asks for, through the same stamp file). `renderedText(html)` gives
    `{ headings, paragraphs, missingPages }`: the page's furniture gone (the header, the page numbers, the footnotes,
    anything it hides), each block a paragraph, a `<br>` a "\n", each stanza of a `<pre>` a paragraph, a line of asterisks
    a `BREAK`, a decorated initial its letter (fr.wikisource's, set in a `dropinitial` span, joined to its word: "Nous", not
    "N ous"), the text NFC. A scan page the range names but nobody has typed renders as a red link: it is left out and
    listed in `missingPages`, and a module that finds any there has an incomplete text. `pageLinks(html)` lists the
    main-namespace pages a page links to, in order (an index page's chapters), and `scanPages(html)` the scan pages its
    text is transcluded from, in order. The revid pins the page but not the scan pages under it, which render as they
    stand on the day it is first fetched: the cache holds them fixed from then on, and a module pins the digest of the
    paragraphs it takes with `pinned`, so that a refreshed cache that brings a proofreader's later change fails loudly
    instead of changing the book quietly. A text is only as good as its scan pages: `pageQualities(helpers, titles)`
    gives ProofreadPage's quality of each (0 without text, 1 not proofread, 2 problematic, 3 proofread, 4 validated; 50
    titles a request, cached), and `checkQuality(helpers, titles, { accept, what })` throws for any page below 3, a
    missing one included, unless the module names it in `accept`, as an edition fact someone has looked at (a blank page
    marked without text, a page whose remaining fault the module puts right itself), and for a page `accept` names that
    is proofread now, so the list does not outlive its reason.
  - `wsdump.mjs`: German Wikisource read from the Wikimedia dump (see "German conventions").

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
node scripts/check-book.mjs <id> [--lang=ko|lzh|ja|es|de|fr] [--book-langs=lzh,ko] [--poems] [--tale] [--short] [--format=code] [--ends=<regex>] [--cut-limit=<fraction>] [--unclosed-quotes] [--old-hangul]
```

`--lang` scales the character budgets (with `ja`, it also applies the Japanese sentence ends and the check for 青空文庫's
notation: see "Japanese conventions"; with `es`, `de` and `fr`, the language's sentence ends, sign-offs, quotation marks and
markup: see their conventions), `--book-langs` gives each book's language in order for a work with a book in another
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
  A foreign work out of copyright in its own country is out of copyright in Korea too (Copyright Act Art. 3(4)). In
  Germany, Austria, Switzerland and France, the term is the author's life and the seventy years after the year of death
  (see "German conventions" and "French conventions" for what each adds). In the US, anything published before 1931 is
  out of copyright, and so is a work already public domain at home on 1 January 1996 (a Korean or Japanese author who
  died before 1946, a German or Austrian one who died before 1926), whose US copyright was never restored.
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

## Spanish conventions

Spanish works go in `scripts/works/es/` with `language: "es"`. They appear only in the Spanish interface
(`LOCALE_LANGUAGES` in src/i18n/strings.ts). A module's `units` helpers are bound to Spanish, so `groupProse`,
`splitSentences`, `groupVerses` and `groupPlayLines` follow the budgets and the sentence rules below.

- Budgets are scaled by 1.1 (`LANGUAGE_SCALE` in scripts/lib/languages.mjs): Spanish takes about 10–15% more characters
  than English to say the same thing, in translations either way. Its words are longer (gender and number endings, verb
  endings that carry person and tense), and it spells out with prepositions and articles what English packs into
  compounds (la casa de mi padre, my father's house). 1.1, the low end, is a first estimate, to be checked against the
  built blocks as Korean's was. `groupProse` aims at 132–352 characters a passage and keeps none over 715 (its `hardMax`),
  and the short tales' profile at 66–165. Sentences, paragraphs and merged blocks are joined with a space, as in English.
- Sentences end as in English, after . ! ? or … and any closing marks (» among them) and the space after them, where the
  next word opens with a capital (Á, Ñ …) or a digit, behind any ¿ ¡ « “ ( or the dash of a line of dialogue, with or
  without a space after it ("— ¿Quién?"). A ? or ! before a lower-case word ends no sentence, so a run of questions or
  cries written as one sentence stays one (¿Quién era? ¿de dónde venía?; ¡Ay! ¡qué dolor!). `endsSentence(text, "es")`
  takes » as a closing mark too («¡Vamos!»).
- Quotations in «»: `detectQuoteStyle` picks the `angle` style by the « and by each comillas de seguir, the » that carries
  a quotation on over several paragraphs («… / »… / »…»), which in Gutenberg's Quijote outnumber the « four to one.
  `continuesAngle(text, i)` (exported by scripts/lib/chunker.mjs) tells such a » from a closing one: it is set before a
  word, or a mark that opens one, at the start of a paragraph or after the space a passage joins paragraphs with, or right
  after the dash that opens a line of dialogue (—»Aquel cirrus negro…), even where the print runs that line on after the
  sentence before with no space (—»¿Qué gato?—»¿O la gata?, as La Regenta does). It reopens the quotation where none is
  open, as English reopens “ on each paragraph, and is part of it where one is. groupProse closes a quotation a passage
  cuts with » and reopens it with «, as it does “”.
- No sentence ends inside a «» or “” quotation, or a dialogue incise, that closes later in the text («Ven. Ya», dijo). A
  sentence holding one that would not fit on a card (longer than `wholeQuoteMax`, which groupProse sets to its `hardMax`
  less the two marks a cut may add) is cut at the quotation's own sentence ends instead, as in Japanese.
- Dialogue dashes: a dash before a lower-case word opens an incise, the narrator's words set into a line of dialogue or an
  aside set into a sentence (—Ya voy —dijo él—. Espera; Don Quijote —que así se llamaba— salió), so it opens no sentence
  (—¿Quién es? —preguntó el cura is one). The incise closes at the next dash set against the word before it. The dash
  that opens a line of dialogue opens none, and a next dash after a space opens something else (—Ven —dijo él. —Ya voy):
  that incise ran to the end of its sentence.
- Abbreviations: a full stop never ends a sentence after a title or form of address (Sr., Sra., Srta., Sres., Dª., Dña.,
  Vd., Ud., Excmo., Ilmo., Dr., Lic., Sto., Fr. …), the doubled capitals of plural ones (SS. MM., VV. EE., RR. PP.), the a.
  and d. of a. C. and d. C., the abbreviations of references (pág., cap., núm., art. and their plurals), an initial
  (J. Hernández, D. Quijote) or initials run together (S.M.). The English list is not used (no and col are Spanish words,
  and "No." often ends a sentence), nor is etc.: in the Spanish sources every etc. before a capital ends its sentence. A
  module adds its own words with `abbreviations`, a Set of them in lower case (`sentences: { abbreviations }` for
  groupProse).
- Sentences longer than a card: groupProse leaves out a sentence over its `hardMax`, and Golden Age and nineteenth-century
  prose runs many such periods, clause after clause (138 in Gutenberg's Quijote, over a thousand in Bernal Díaz's Historia
  verdadera). `groupCut(paragraphs, helpers, options)` in scripts/works/es/_long-sentences.mjs (the cutter of
  scripts/lib/sources/long-sentences.mjs, bound to Spanish: see "Helpers in detail") groups a section's
  paragraphs as groupProse does, after cutting each sentence longer than `CARD` (713 characters) at its clause ends
  (`cutSentence`): after ; or : and any closing marks, never inside a parenthesis or a dialogue incise, into pieces of at
  most `LONGEST` (712) that aim at about 572, preferring a clause that opens with a capital, a figure or ¿ ¡ «. An incise
  is read as the Spanish rules read one: it opens with a dash before a lower-case word (with or without a space between
  them) and closes at the next dash, or runs to the end of the sentence. The dash that opens the sentence opens none, nor
  does a dash before anything else, which opens a speech set after other marks (a tale carried on, »—Paréceme…; a
  speaker's name, BERGANZA.—«Digo…; a colon, allí mismo:—¡Calle usted…) or parts the items of a run (the proverbs of El
  conde Lucanor, "…la vida—Errar para perdonar…"), so the clauses after it may be cut. With `commas: true` it cuts after
  a comma too where no ; or : will do (a passage that ends on one counts as cut mid-sentence in the corpus checks). Each
  piece after the first opens a paragraph of its own, so groupProse ends a passage on a piece; a piece cut inside a
  quotation reopens it, so groupProse closes it at the end of one passage and opens it again at the start of the next. A
  sentence with no clause end to cut at is still left to groupProse, which leaves it out and tells `onDrop`. `helpers`
  are the module's own (`groupProse`, `splitSentences` and `detectQuoteStyle`, which must be bound to Spanish: others
  throw), `options` are groupProse's but for `hardMax`, which it refuses, and `clausePoints(sentence, { commas })` lists
  where a sentence may be cut.
- Short tales: a tale with no parts of its own is cited by the five stages of the story, in Spanish Comienzo, Primera
  parte, Mitad, Última parte, Final (`TALE_STAGES.es` in scripts/lib/corpus-rules.mjs, the same five positions as the
  English tales' Beginning … Finale). The built-in `tale` and `playset` kinds take them by the work's language, and the
  corpus tests' `SHORT_TALES` and `check-book --tale` check a Spanish short tale for exactly those sections: only a
  Japanese story may keep parts of its own.
- Plays: a module that builds a play itself (with `groupPlayLines`, not a built-in `play` kind) sets `format: "play"`, so
  that the cards and the reader set each line's speaker name apart as they do the English plays' (`SPEAKER_RE` in
  src/components/SortableCard.tsx: a name in capitals, accented ones included, with spaces, apostrophes and a comma
  between the names of those who speak together, and a number with its ordinal sign at the end: PÁRMENO, DOÑA FRANCISCA,
  LUCRECIA, MELIBEA, REGIDOR 1.º, SOLDADO 1º), and `joiner: "\n"`, so that two passages merged by a review or a verbatim
  repeat keep their lines apart (a module's books join with the language's space otherwise; the built-in play kinds join
  with "\n"). Bound to Spanish, `groupPlayLines` (scripts/lib/chunker.mjs) groups as for the English plays, each passage
  opening with its speaker's name, and the module spreads `speechSeams` into its units (see `speaker` above), so that a
  merge of a speech cut over two passages names its speaker once. It groups with two differences from English:
  - every line of a speech keeps a line of its own. In English a line that opens in lower case runs on after the one
    before, as prose wrapped in its lines does; Spanish verse opens a line in lower case wherever it carries a sentence on
    ("¿Sabe el maestre que estoy / en la villa?"), and a module gives a speech in prose as whole paragraphs, which
    `proseWidth` cuts at their sentences and runs on, as in English;
  - a «» quotation a passage cuts (a song, a copla, a speech quoted over many lines of verse) is closed at the end of the
    passage and reopened after the next passage's first speaker's name, read from the start of the scene, so that a
    passage that falls wholly inside one opens and closes it too, as `balanceQuotes(text, { lang: "es", open })` does,
    with the «» outside any “”. Each » closes a quotation there: a comillas de seguir is not read as carrying one on. The
    “” are balanced by their count in each passage, as in English.
- Markup: besides what no passage may keep (HTML, entities, `{}`, Gutenberg's `_italics_`, [Illustration], [Footnote]), a
  Spanish passage must not keep Gutenberg's [Ilustración: …] and [Nota: …] blocks, its footnote anchors ([12]), its
  transcriber's notes (Nota del transcriptor, Notas de transcripción) or its name in Spanish (Proyecto Gutenberg; the
  English one is boilerplate to both checks), nor Wikisource's [[links]] (`markupFor("es")` in scripts/lib/corpus-rules.mjs,
  which the corpus tests and check-book apply). Wikisource's `''italics''` are not looked for: Gutenberg's Quijote sets ''
  as a quotation mark (280 times).
- Check with `node scripts/check-book.mjs <id> --lang=es`, which scales the budgets by 1.1; takes as a passage's end a
  closing » after a sentence's mark («¡Vamos!»), the dash a print sets right after the mark to close an incise
  (—¿Quién es?—preguntó) and a letter's sign-off before a » (su afectísimo amigo,»); fails a passage whose «» are unpaired,
  reading a comillas de seguir as reopening its quotation (`quotesUnpaired` in scripts/lib/corpus-rules.mjs, which the
  corpus tests apply too); and fails one that keeps the markup above. `sentenceEndFor("es")` is the sentence end,
  unanchored, for a work's own `PASSAGE_END` to extend.
- Credits: a `credit` whose text opens with a label of its own (BOE's required wording, "Fuente de los datos: Agencia
  Estatal Boletín Oficial del Estado…") is shown without the interface's label, which would read "Fuente Fuente de los
  datos" (see `credit` above).
- Helpers in scripts/works/es/: `_gutenberg.mjs`, `_pin.mjs`, `_ocr.mjs` and `_usfm.mjs` re-export the source readers of
  scripts/lib/sources/ (see "Helpers in detail") under the names the Spanish modules import; `_wikisource.mjs` re-exports
  es.wikisource's helpers (`wikisource("es")`, with `WS_HOST` and `WS_API`, its cache names `.cache/web/es/ws/…` as they
  have always been); and `_long-sentences.mjs` and `_prose-verse.mjs` bind `groupCut` and `groupBlocks` to Spanish, so
  that they throw for helpers bound to another language, with `CARD` and `LONGEST` (`cutLimits("es")`). The works read
  from scans by `ocrSources` are El sombrero de tres picos, the Cartas de relación, the Libro de la vida, the Leyendas,
  and the Gacetas of 1931 and 1882 for the constitutions and the Ley de Enjuiciamiento Criminal. Spanish's own:
  - `_boe.mjs`: the Boletín Oficial del Estado's consolidated legislation (its open-data API). `boeText`, `boeMetadata`
    and `boeIndex` fetch a law's /texto XML, its /metadatos fields and its block index (asking for XML, one request a
    second across build processes, cached under `.cache/web/es/boe/`). `parseBoeText(xml)` gives its blocks (the preamble,
    each heading, each article, the signature), each with every version it has had, dated by its publication and by the
    day it came into force, and BOE's own notes on each amendment kept apart (`notes`); `versionAt(block, date)` and
    `latestVersion(block)` pick one. A block BOE marks as no longer part of the law (a chapter's heading a later act
    restructured away, an article a later act replaced with blocks of its own) keeps its last version, which still reads
    as when it was in force, and carries the day from which it is not as `expires` (BOE's fecha_caducidad, else null):
    `versionAt` gives it no version from that day, and `latestVersion` none at all. `firstPublished(blocks, metadata)`
    is the text as first published. It throws when
    BOE's consolidated text starts from a later day than the law's publication (`consolidationBaseline`: the earliest
    publication among the law's own versions, such as 1 June 1997 for the Ley de Enjuiciamiento Criminal of 1882, whose
    first text the API then does not hold), when a block is in force that day in another act's wording, and when a block
    of the law's own comes into force only later. The API serves the law as it stands today, so the cache holds a build's
    text fixed, and a module pins the digest of what it takes.
  - `_statute.mjs`: the constitutions and the Ley de Enjuiciamiento Criminal. `groupArticles(blocks, helpers, what)`
    groups a run of blocks (`{ headings, lines }`: an article, a preamble, a disposición, a signature, with the headings
    set before it) with `groupStatute` (scripts/works/ko/_lawgo.mjs) bound to Spanish, cutting a line longer than a card
    at its sentences and then at its clauses (`cutSentence` with `commas`), and the first line of a block whose
    headings leave no room for it at a clause, so that its first piece goes with them; it throws unless the units, joined
    by their `joinBefore`, are the run's lines again, and closes and reopens a “” or «» quotation a cut leaves open (a
    formula, an oath), with the marks as `closes` and `opens`. `PASSAGE_END` (a sentence or clause end, or a
    constitution's title where a decree's sentence ends on it, `TITLE_LINE`) goes in `OWN_ENDINGS` and `--ends`.
    `boeLines(version, what)` sorts a BOE version's paragraphs by their class into headings, text and signature lines
    (a class it does not know throws) and takes out BOE's soft hyphens; `curlyQuotes(line)` sets a line's straight double
    marks as “ ”; `fold(text)` folds a heading for comparison with a label; `uniqueUnits(units, { headings,
    splitSentences })` cuts again the passages that repeat another word for word (the law gives arts. 636 and 779 the same
    paragraph), so that each is unique and still fits on a card. `expiredBlocks(xml)` reads BOE's fecha_caducidad from
    the XML; it stays only while the statute modules still import it, and `expires` (see `_boe.mjs`) takes its place.

## German conventions

German works go in `scripts/works/de/` with `language: "de"`. They appear only in the German interface
(`LOCALE_LANGUAGES` in src/i18n/strings.ts), which the language menu offers once the catalog has a German work, so their
title, author, description and section labels are German. A module's `units` helpers are bound to German, so
`groupProse`, `splitSentences`, `groupVerses` and `groupPlayLines` follow the budgets and the sentence rules below.

- `id` in plain letters, since puzzle codes take only `a-z`, `0-9` and `-`: umlauts and ß spelled out as German writes
  them without the letters, ae, oe, ue and ss ("die-raeuber", "der-schimmelreiter").
- `author`: the author's name in full ("Johann Wolfgang von Goethe", "Annette von Droste-Hülshoff"), never the surname
  alone. `description`: one German sentence in the catalog's style. `englishTitle` stays, for search, which folds ß to ss
  and ſ to s (and œ, æ to oe, ae) after taking accents off, so "strasse" finds "Straße" (`fold` in src/data/index.ts).
  `yearLabel`: the year the work was first published, a span for one published in parts (Illusions perdues,
  "1837–1843"), whatever printing the text is taken from. A novel printed in a periodical before its book is dated by
  the book, the year it came out (Germinal, in Gil Blas in 1884–1885, "1885"; Effi Briest, out in October 1895 with
  1896 on its title page, "1895"), and one whose volumes came out as its serial ran by their span (Le Comte de
  Monte-Cristo, "1844–1846"). A translation gives its original's year (Humboldt's Relation historique in Hauff's
  German, "1814–1825"), as the English translations do. For two works shipped as one, each one's year with a slash
  (Faust's two parts, "1808 / 1832"; De la Terre à la Lune with Autour de la Lune, "1865 / 1870"); for a text first
  published after the author's death, given in an editor's later edition, both years, the first publication's and the
  edition's, as La Celestina gives the Comedia's and the Tragicomedia's, "1499 / 1502" (Leonce und Lena,
  "1850 / 1879", in Franzos's edition); where a work ships an earlier edition of the author's than the final text,
  that edition's year (the Kritik der reinen Vernunft's first edition, "1781").
- Section labels: the headings as the source prints them, in its words and spelling, the levels joined with a comma as
  German cites them ("Erster Aufzug, Zweiter Auftritt"; "Erstes Buch, Drittes Kapitel"). A statute's units are cited as
  German law cites them: "§ 823", "Art. 1" (GII writes "Art 1", and the label adds the full stop), "Präambel".
- Spelling: as printed, with the typography normalised, whatever the source. The printing's spelling and punctuation
  stay ("Thür", "seyn"). ſ becomes s; the small e the DTA writes over a, o and u (combining U+0364) becomes ä, ö and ü;
  a word broken at a line's end (the print's ¬, or a hyphen) is joined when the next line opens in lower case, and the
  hyphen stays before a capital ("Ost-Indien") and before und, oder, bis … ("Ein- und Ausgang"), but for a single word
  broken there ("den-" / "noch": dennoch, dannoch, gleichwie, sowie; `_dta.mjs`'s `joinWords`, below); a print that
  spells "ck" within its lines and breaks it as "k-k" ("Stük-" / "ken") has its "ck" there too (`_dta.mjs`'s `ck`,
  below), and one that spells "kk" (Werther of 1774) keeps it; Gutenberg's `--` becomes —, as it does where the print's
  dash is a little shorter (Buddenbrooks), but where the module has read on the print's scans an en dash between spaces,
  that dash is set (Der Prozess, as Das Schloß). Gutenberg's transcriptions of German prints often key the print's „…“
  and ‚…‘ as »…« and ›…‹ (or >…<, straight marks, or a grave and an acute accent), Distributed Proofreaders' among them
  and those of Thomas Mann's Deutsche Buch-Gemeinschaft and Fischer printings, and some set its Ae, Oe and Ue as Ä, Ö
  and Ü: where a scan of the printing can be read, the module sets the print's marks back, and its header records what
  it found. A DTA `<sic>`/`<corr>` pair gives the correction, as errata do. A medieval text keeps its characters as the
  source has them (see "Fonts" below).
  Fraktur has one capital for I and J, which the DTA keys either way ("Ich" in one transcription, "Jch", "Jhr", "im
  Jnnern" in another): German writes no J before a consonant, so a capital J that opens a word before one becomes I
  (`frakturI`, below), as ſ becomes s; lower-case i and j are two letters in Fraktur and stay as keyed.
- Only the work: footnotes go, the author's own among them (Fontane's, Jean Paul's, Hauff's), as in every work. The
  author's own prefaces, dedications and frame pieces stay (Chamisso's poem and letter before Peter Schlemihl); an
  editor's preface, afterword, notes, glossary or variants go, and so do the lines Directmedia adds to a TextGrid text
  ("Entstanden …", "Erstdruck …").
- Sources: only channels open to scripts. Nothing is fetched past a bot check, a cookie gate or a host that resets
  connections, and no other hostname is tried in its place: the DTA's bulk ZIPs, de.wikisource's dumps (and its API
  where it answers), Gutenberg's mirror, TextGrid's tgcrud endpoint, gesetze-im-internet.de's XML, the C-BVerfGE copy of
  the court's decisions, the Bundestag's open data, the MDZ's IIIF and OCR API, archive.org and Wikimedia Commons. The
  helpers below read them, sending a generic User-Agent and nothing that names the project, and pin what they read.
- Editions, in this order of preference: a proofread transcription of an old printing of the version chosen; a modern
  printing, when it prints the author's text and was published in 2001 or earlier (its § 70 UrhG right as a scholarly
  edition has run out, and the US does not protect editing that is not original), or, when its text is an editor's
  reconstruction (fragments, critical texts), was published in 1970 or earlier, every editorial addition stripped; one
  OCR attempt on a scan in Antiqua; a clean earlier edition by the author, labelled with its year. Failing all of them,
  the work is not built. The version is the author's final text unless the original is the famous one (Werther 1774,
  Götz 1773, Faust I 1808, Die Räuber 1781, Kafka's novels in Brod's first editions). The module's header records the
  edition, its year, and why it was chosen.
- No OCR of Fraktur: it read Fraktur at 250 to 548 wrong words in 1,000. A work whose only old printing is in Fraktur
  ships from a human transcription, a modern printing or an earlier edition as above, or not at all. Reading a few
  damaged letters of a Fraktur page by eye is proofreading, and allowed.
- Cautions mark possible errors only: `ocr` or `ocr-part` for a text read from scans in Antiqua that met the bar of
  scripts/ocr/README.md (about 2 wrong words, accents or marks in 1,000 or fewer, measured against the page images on 8
  or more random passages; one attempt, then the fallback or nothing; a job of more than 300,000 words is first tried on
  about a tenth of its pages), and `unproofread` for a transcription never proofread against its printing, which ships
  only if it measures within the same bar. A modern printing, a reprint or a later printing is an edition fact for the
  header, and gets none.
- Public domain: Germany, Austria and Switzerland protect a work for the author's life and the seventy years after the
  year of death (§ 64 UrhG), so an author who died before 1956 is free at home in 2026. In the US, a work published in
  1931 or later is free only if its author died before 1926: it was then public domain at home on 1 January 1996, and its
  US copyright was never restored. Statutes, decisions and other amtliche Werke are free (§ 5 UrhG), as government edicts
  are in the US. A work free at home whose US copyright may survive ships only where it is the text readers know and no
  equally good safe edition exists, recorded as an exception in its module's header and taken down if a rights holder
  objects, as the 1961 개역한글판 is: the Bundestag's sittings of 1949–1991 are one (§ 48 UrhG frees the speeches of
  public parliamentary proceedings at home).
- Budgets are scaled by 1.05 (`LANGUAGE_SCALE` in scripts/lib/languages.mjs): German took 1.02 to 1.03 times the
  characters of English for the same text, measured on works and their translations. 1.05 is a first estimate, to be
  checked against the built blocks as Korean's was. `groupProse` aims at 126–336 characters a passage and keeps none over
  683 (its `hardMax`), and the short tales' profile at 63–158. Sentences, paragraphs and merged blocks are joined with a
  space.
- Sentences end as in English, after . ! ? or … and any closing marks and the space after them, where the next word
  opens with a capital (Ä, Ö, Ü …) or a digit, behind any opening mark: „ ‚ » › « ‹ “ ‘ ( [ or the dash of a line of
  dialogue. The closing marks are “ ‘ (and the ‟ ‛ some prints close „ ‚ with), « ‹, the Swiss » ›, and the English ones
  (`DE_BOUNDARY` in scripts/lib/chunker.mjs; `endsSentence(text, "de")` takes them too). Since German capitalises every
  noun, a capital after a full stop says little, and these full stops end no sentence (`fullStopEndsNone`): after a
  title, form of address or reference (Hr., Hrn., Fr., Frl., Dr., Prof., St., Sr., Se., Ew., the Mr., Mrs. and Messrs.
  of a novel's English characters, Nr., Bd., Abs., Ziff., lit., vgl., bzw., ca., geb., gest., and the coins and weights
  Thlr., Sgr., Pf., fl.); after Art. or Kap., or a month written short (Jan., Febr., Aug., Sept., Okt., Nov., Dez. …),
  before a figure or a Roman numeral (am 8. Aug. 1771), though "die Art. Er…" ends; after an initial (J. W. Goethe) or
  initials run together (z.B.), a single lower-case letter (z. B., d. h., u. a., v. Chr.), but not one after an
  apostrophe, which is what is left of a word (Wie geht’s. Gut.; des See’s. Es…), or a paragraph's number alone (3.,
  II., a).); and after an ordinal: a number of one to three figures (am 3. Mai, der 2. Teil) and a Roman numeral after a
  name (Friedrich II. von Preußen). A year of four figures ends one (im Jahre 1774. Er…), and so do u. s. w., usw. and
  etc. before a capital. A numeral after a name often ends its sentence all the same (…Friedrichs I. Nun ist das alte
  Schloß…), and the two sentences then stay one, the safe way to be wrong, since a cut where none ends would split a
  sentence where no check can see it; but such a pair longer than a card is left out, so a work with many of them (a
  history) may want `groupCut`. A module adds its own words with `abbreviations`. A sentence ends inside a quotation as
  in English, not as in Spanish: groupProse closes and reopens the quotation where a passage cuts it.
- Quotations: „…“ (`low`, closed by “, or by ” or ‟ as some prints close it), »…« (`reversed`, the guillemets the other
  way round), the «…» of a print that quotes as the Swiss do (`angle`, as in Spanish), and English “…” (`QUOTE_MARKS` in
  scripts/lib/chunker.mjs). `detectQuoteStyle` picks one from the marks alone: „ for `low` (the “ that close it are not
  counted as curly ones), and `reversed` where a « stands as a closing mark (after a word or a mark, before a space or a
  mark: »Komm!« sagte er) more often than as an opening one. groupProse closes a quotation a passage cuts with the
  style's own mark and reopens it in the next passage (`addedQuoteMarks(style)`). The single marks of a quotation inside
  another (‚…‘, ›…‹) are not tracked, as in no language: a cut inside one is the module's to settle (Der Stechlin
  quotes „…“ inside „…“).
- Long sentences: `groupCut` and `groupBlocks` (scripts/lib/sources/) cut a German one at its clauses (`cutLimits("de")`:
  a card of 681, pieces of at most 680 that aim at 546): after ; or : and any of “ ‘ « ‹ ” ’ » › ) ], preferring a clause
  that opens with a capital or a figure behind „ ‚ » › « ‹ “ ‘ ( or a dash, and never inside an aside set between two
  dashes (Er war – so sagte man – sehr reich). A dash between figures (1870–71), one the sentence opens with and a last
  one with none after it set nothing apart.
- Plays: as in Spanish, a module that builds a play itself sets `format: "play"` and `joiner: "\n"` and spreads
  `speechSeams` into its units, and `groupPlayLines`, bound to German, keeps every line of a speech on a line of its
  own. Speaker names go in capitals, as the cards read them (`SPEAKER_RE` in src/components/SortableCard.tsx), and the
  DTA prints them in mixed case
  ("Mephistopheles."), so a module sets them in capitals; `toUpperCase` spells ß as SS (GROSSMUTTER), as German capitals
  do, and a name may keep ß (GROßMUTTER) too. A name the print shortens with full stops ("D. a. Moor.", "R. Moor.", "Der
  Kammerd.") must be written out (DER ALTE MOOR), since the cards take no full stop inside a name and would label such a
  line "D": the DTA's speeches give the ids of their speakers (`who`), and its cast lists each role's id and name
  (`roles`), for the module to map each speech to the name in full. The cards also take an ordinal before a name (1.
  BÜRGER), a hyphen in one, "und" between two (FAUST und MEPHISTOPHELES), and a direction in parentheses after one
  (MEPHISTOPHELES (allein). Habe nun…): the name is set apart and the direction stays in the text. A quotation a passage
  cuts is closed and reopened after the next passage's first speaker's name, as in Spanish (`balanceQuotes(text, { lang:
  "de", open })`): „ counted against the “, ” and ‟ that close it, and »« read the other way round from the start of the
  scene. The built-in `play` kind (parsePlay) takes the same names, and drops a direction after one as it drops the
  play's other directions; `parseSpeeches` does only with `headingDirections`.
- Short works: a work under about 12,000 words is built and then listed as a short work (`SHORT_WORKS`: at least 100
  passages as cut and 3 sections) if it has parts of its own, or else as a short tale (`SHORT_TALES`), cited by the five
  stages of the story, in German Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (`TALE_STAGES.de`). A work that passes
  neither is not built. Check with `--short`, or `--tale --lang=de`.
- Markup: besides what no passage may keep, a German passage must not keep Gutenberg's name in German (Projekt
  Gutenberg), its transcribers' notes (Anmerkung zur Transkription), footnote blocks ([Fußnote …]) or anchors ([12]),
  nor Wikisource's [[links]] (`markupFor("de")` in scripts/lib/corpus-rules.mjs).
- Check with `node scripts/check-book.mjs <id> --lang=de`, which scales the budgets by 1.05; takes as a passage's end a
  closing “ ‘ « ‹ » › after a sentence's mark („Komm!“, »Komm!«) and a letter's closing line, short, on a line of its
  own, in which the writer gives themselves to the reader with Dein, Ihr or Euer and ends on friend, servant, son,
  brother, daughter or sister, or on devoted, faithful or obedient, or on one word after it ("Dein treuer Freund,", "Ihr
  ganz ergebenster,"; `SIGN_OFF_DE`), a line of verse with a possessive or a Freund in it being no such line ("Ihr guten
  Herrn, ihr schönen Frauen,"); fails a passage whose guillemets are unpaired, read the way it sets them, »…« or «…», by
  where they stand (`quotesUnpaired`), or whose „ and “ are, a “ closing the „ open before it and opening a quotation
  where none is (`curlyUnpaired`, which the corpus tests apply too; in every other language a “ pairs with a ”); and
  fails one that keeps the markup above. `sentenceEndFor("de")` is the sentence end, unanchored, for a work's own
  `PASSAGE_END`.
- Credits (`credit`, in German): the DTA ("Deutsches Textarchiv", linked: its XML is CC BY-SA 4.0 or CC BY 4.0, or
  CC BY-SA 3.0 for the Septembertestament, which de.wikisource transcribed, the texts themselves public domain),
  TextGrid ("TextGrid Repository"), gesetze-im-internet.de, the Bundestag (§ 63 UrhG asks that the source be named). A
  work taken from two of them names both, unlinked ("Deutsches Textarchiv · TextGrid Repository": Heidi). None for
  Gutenberg, Wikisource, eBible or the C-BVerfGE dataset (CC0). A credit that opens "Quelle: …" is shown without the
  label.
- Fonts and layout: Allo draws modern German whole (ä ö ü ß ẞ „ “ ‚ ‘ » « › ‹ § and the no-break and thin spaces). The
  characters of a medieval or early printed text that Allo lacks (ȝ ꝛ ⁊ ꝯ, ‛ ‟ ⸗, the small letters printed over a
  vowel: the combining marks U+0364–036F and U+1DC0–1DFF, and the double acute U+030B; and the comma above right
  U+0315, an early print's sign for -er over a d) come from Noto Sans, through Chrono Hanja (`LATIN_LANGUAGES`,
  `LATIN_BLOCKS` and `MEDIEVAL_MARKS` in scripts/fonts/hanja.py, which must stay literals: src/data/latin-fonts.test.ts
  reads them). Rerun `python scripts/fonts/hanja.py` after building such a work: that test fails until every non-ASCII
  character of a Latin-script work is drawn by Allo, a Noto Sans KR slice or Chrono Hanja. A combining mark after an
  Allo letter is drawn from Noto Sans in a run of its own, at its default place, since the subsets keep no mark
  positioning; NFC composes the letters Unicode has whole (ǫ, ȩ), which avoids it. German passages and the German
  interface are hyphenated by the browser (`:lang(de)` in src/styles/theme.css), since a long compound would otherwise
  leave a wide gap at a card's line end or run past it.
- Helpers in scripts/works/de/ and scripts/lib/sources/wsdump.mjs; the readers keep their downloads under `.cache/`:
  - `_fraktur-i.mjs`: the I/J rule above. `frakturI(text, { jForG })` sets each capital J that opens a word before a
    consonant as I, and `frakturIScene(scene, { jForG })` does it to a scene's label and to each speech's speaker and
    lines (`{ label, speeches: [{ speaker, lines }] }`); a module applies it to what it reads from a transcription of
    Fraktur (Götz von Berlichingen, Die Räuber, Nathan der Weise, Emilia Galotti, Minna von Barnhelm, Die Weber).
    `jForG: true` keeps J before l and r, where a dialect writes J for G (the Berlin of Der Biberpelz: "Jleich",
    "Jroschen"), and still sets "Jmmer" as "Immer".
  - `_line-breaks.mjs`: the joiner's two rules (`_dta.mjs`'s `joinWords` and `ck`, below) applied to the TEI file
    before it is read, where the break (a `<lb/>`, and any page break or running head it falls across) still stands. The
    DTA reader applies both itself, and the readers of DTA prose pass it `ck` as their print needs it (those written for
    Werther, the Elixiere, Mozart and the Geisterseher) rather than call these, which are kept for the tests that compare
    a work's letters with its TEI file and to check a reading of the XML against the joiner's. Read either way, every DTA
    text the works take gives the same text, but for one break only the joiner sees (the Simplicissimus's "dan-" /
    "„noch"), so `wordsAtBreaks` before a reader that joins words changes nothing.
    `ckAtBreaks(xml)` makes the first k of a "k-k" or "k¬k" break a c again, but after a c ("zurück-" / "kehren"), for
    a print that spells "ck" within its lines; `wordsAtBreaks(xml)` moves the second half of dennoch, dannoch,
    jedennoch, gleichwie and sowie, broken before "noch" or "wie", to the line before, so that the hyphen kept before
    those words when they finish another ("weder Ost- noch West-Indien") does not part them.
  - `_dta.mjs`: the Deutsches Textarchiv's TEI files, from its four bulk ZIPs of 10 February 2026 (`DTA_ZIPS`: the core
    corpus's Belletristik and Wissenschaft, the complete Belletristik with its Wikisource and Novellenschatz imports,
    and the complete Gebrauchsliteratur, for the Septembertestament alone), downloaded once to `.cache/dta/` and pinned
    by SHA-256. A ZIP is not unpacked: its central directory is read and only the file asked for is inflated
    (`dtaTei(key, dirName)`, `dtaDirNames(key)`, `zipEntry(file, name)`).
    `teiDocument(xml, options)` applies the spelling rule above (`normalizeDta` for one string); takes a `<corr>` over
    its `<sic>`, and what the print has of `<orig>`/`<reg>` and `<abbr>`/`<expan>`; leaves out running heads, signatures
    and catchwords (`<fw>`), page and column breaks, notes of every kind, figures, gaps and the title page; and gives
    the front, body and back as divisions of blocks: paragraphs (datelines, salutes, signatures … by their `tag`),
    headings, stanzas of `<l>` lines (a printed line broken over two `<l>` joined), speeches (a `speaker` as printed,
    the ids of its speakers in `who`, and its parts: paragraphs, stanzas, stage directions, a direction inside a line
    set in parentheses), stage directions, table rows and cast lists (their items, and each role's id and name in
    `roles`), each with the containers it sits in (`within`: argument, epigraph, postscript …), for a module that leaves
    some out. `lineBreaks: "keep"` keeps the `<lb/>` of verse set in `<p>` (the DTA's Faust), `milestones: "break"`
    makes a printed rule a scene break, and `stats.strayHyphens` counts the ¬ left where a word is broken across two
    blocks, for the module to join. A word broken at a line's end, in a block or across two `<l>`, is joined by the
    spelling rule above: dennoch, dannoch, jedennoch, gleichwie and sowie broken before "noch" or "wie" are read as one
    word, not as one the next finishes ("Ost- noch West-"), unless `joinWords: false`; with `ck: true`, for a print that
    spells "ck" within its lines, a "k-k" or "k¬k" break is "ck" again ("Stük-" / "ken"), but after a c ("zurück-" /
    "kehren"), and not for a print that spells "kk" (Werther of 1774) or breaks "Rük-" / "kunft" (Bunte Steine);
    `stats.joinedWords` and `stats.ckBreaks` count them. Older prints repeat a quotation's opening mark („ or ») at the
    start of each of its lines (Die Räuber, Flegeljahre): one that opens the second half of a broken word ("obs dei-" /
    "„nes Sohnes Rock") always goes, and with `lineQuotes: "drop"` so does one at the start of a line inside a quotation
    the block has open, which a quotation inside another would also look like, so the module sets it once it has seen
    its print repeat them; `stats.lineQuotes` counts the marks found, those left in too. `sections(div)` flattens a
    division into runs of blocks under their headings, and `teiHeaderInfo` reads the header (title, author, date,
    edition, typeface, licence). It also has the XML reader the other German helpers use (`parseXml`, `find`, `findAll`,
    `plain`), `downloadToFile` and `fileSha256`.
  - `wsdump.mjs`: de.wikisource resets connections from the build machine and its API answers HTTP 429, so its texts are
    read from the Wikimedia dump of 1 December 2026 (`DUMP`): the multistream index, pinned by SHA-256, tells which bzip2
    stream of the 613 MB pages-articles file holds a page, and that stream alone is fetched by its byte range, decoded
    (`bunzip2`, with no dependency, its CRCs checked) and cached under `.cache/wsdump/`. A dump never changes, so the
    cache cannot drift. `wsPage(title, { revid })` gives a page at the revision the module pins: the dump's, else the
    live API's if it answers, else it throws, never another revision. `expandWork(title, { revid, minQuality, accept,
    indexPages })` puts each transcluded Seite: page in place (`<pages index=… from=… to=…/>` with its include, exclude
    and sections, `{{SeitePR}}`, `{{PoemPR}}`, `{{SeiteLST}}`, `{{:Seite:…}}`), joins the pages as ProofreadPage does (a
    word broken across two joined, a new paragraph after `{{PRZU}}`), and throws on a page below quality 3 (its
    `<pagequality>`) that `accept` does not name, on a page the dump lacks and on a section it cannot find.
    `cleanDeWikitext(text)` renders de.wikisource's templates (`DE_TEMPLATES`: letter-spacing, small capitals and Antiqua
    keep their words, `{{SIC|printed|corrected}}` gives the correction, header boxes and page furniture go, a rule or an
    asterism is a scene break), reads tables (`untable`) and poems, drops file and category links, and throws on a
    template it does not know, so that a module decides on it first. A main page's editorial notes (its
    Editionsrichtlinien) are the module's to cut.
  - `_textgrid.mjs`: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed collection, each text keyed from
    a modern printing its header names. `textgridData(uri, { sha256 })` fetches an object once from the public tgcrud
    endpoint (to `.cache/textgrid/`) and checks its pin; `textgridEdition(tei)` reads the printing it was keyed from, and
    `editionCheck(edition, { reconstruction })` says whether that printing may be the source (2001 or earlier for the
    author's text, 1970 or earlier for an editor's reconstruction), which the module records in its header;
    `textgridDocument(tei)` gives `teiDocument`'s divisions with Directmedia's additions gone (the "Erstdruck" and
    "Entstanden" lines, milestones, anchors, page numbers and notes); `aggregates(rdf)` lists what an edition holds.
  - `_gii.mjs`: the federal statutes of gesetze-im-internet.de, one XML file in a ZIP per law, the only consolidation
    there is ("nicht amtlich"). GII serves only its latest build, so `giiZip(abbrev, { builddate, sha256 })` keeps each
    build as `.cache/gii/<abbrev>-<builddate>.zip` and throws when a download brings another build, rather than changing
    the book (`GII_BUILDS`: the pins of the GG, WRV, BGB, StGB, StPO, ZPO, HGB and VwVfG). `parseGii(xml)` and
    `lawUnits(parsed)` give the headings of the law's structure and its units in force, each with its `enbez` ("§ 823",
    "Art 1", "Präambel"), its `titel` and its lines (an Absatz at depth 0, the items of a list at depth 1, 2 …, opening
    with their label: "1.", "a)", "aa)"). They leave out the Inhaltsübersicht, the Anhang EV notes, footnotes,
    `<noindex>` text, the Stand lines (kept apart as `stand`), repealed units and any line that reads only
    "(weggefallen)". `giiBlocks(units, { depth })` makes them blocks for `groupStatute` (each unit's text lines, under
    the headings of the structure it is the first under and its own heading, "§ 823 Schadensersatzpflicht"; the first
    `depth` levels of structure apart as `section`, the module's citation label), and `ITEM` and `FIRST_ITEM` ("1.",
    "1a.", "a)", "aa)", "aaa)", "I.", "A."; an Absatz's "(1)" is none) are its `item` and `firstItem`; `unitLabel` cites
    a unit as German law does ("Art 1" → "Art. 1"). A sentence longer than a card with no comma to cut at makes
    `groupStatute` throw, for the module to settle: the 795 characters of § 340n Abs. 1 HGB are cut before "oder als"
    by the codes' `codeSentences` (buergerliches-gesetzbuch.mjs, below).
  - `_bverfg.mjs`: decisions of the Bundesverfassungsgericht, the court's own HTML as the CC0 dataset C-BVerfGE holds it
    (Zenodo record 16898303). The nine chosen are vendored unchanged under scripts/sources/bverfg/ and checked by SHA-256
    on every read (`DECISIONS`, `decisionHtml(key)`; `vendorDecisions()` extracts them again from the dataset's pinned
    ZIP). `decisionBlocks(html)` gives a decision's rows as blocks (Randnummer, kind, text), and `decisionParts(blocks)`
    sorts them into the Leitsätze, the Rubrum, the Tenor, the Gründe, the judges' signatures and each Sondervotum,
    leaving out the site's navigation and the panels after the text.
  - `_bundestag.mjs`: the Bundestag's Plenarprotokolle, one XML file per sitting in a ZIP per electoral period,
    downloaded once to `.cache/bundestag/` and pinned, with each sitting's file (`SESSIONS`: the eight sittings of
    1949–1991). `sessionXml("6/183")`, `parseProtocol(xml)`, `spokenPart(text)` (from the opening, "Beginn: …" or "Die
    Sitzung wird um … eröffnet", to "(Schluß der Sitzung …)") and `sessionTurns(spoken)` give each turn with its speaker's
    label as printed and its paragraphs, each interjection or note on the room a paragraph of its own (kind "note"), as
    the Japanese Diet minutes are read; page heads, running heads and footnotes go (listed in `dropped`), and the print's
    wrapped lines are joined. The record was read from the printed reports by OCR in 2011–12: its misreadings are the
    module's to put right with errata applied to the XML's text before it is read, each checked on the page images (a
    misspelt label; a note's lost bracket, which `sessionTurns` stops on; a label run into the line before, which
    `midLineLabels` lists), and roll-call lists and agenda lines that join a speech are the module's to cut.
  - Readers that several works share, and that no `_` helper holds, live in the module of the work they were written
    for, which the others import: `effi-briest.mjs` for the DTA novels of Fontane, Raabe and Storm (`readNovel`,
    `novelUnits`, which tracks nested „…“ and ‚…‘ itself, `chapterLabels`); `gedanken-und-erinnerungen.mjs` for DTA
    prose with its notes taken out and its letters' datelines, salutations and signatures on lines of their own
    (`readVolume`, `withoutNotes`, `letterLines`, `joinLines`, which joins a signature or a heading to the paragraph it
    belongs to, `chapterUnits`, with its `keep`: Humboldt's and Forster's travels, and Schiller's history read from
    de.wikisource); `die-waffen-nieder.mjs` for de.wikisource wikitext and the grouping of scene breaks and glued lines
    (`wsWikitext`, `wsParagraphs`, `sceneBlocks`, `GLUE` and `unglue`: Zarathustra, the Kritik der reinen Vernunft, the
    Manifest, Wegener), the print's long dash where de.wikisource keys an en dash or a spaced hyphen (`printedDashes`),
    and a blank no passage may be cut at, where a stop ends no sentence though a capital follows it and no rule can tell
    (`keepBlanks`, `KEEP`: "das zehnte ꝛc. Jahrhundert", "auf der XII. Kupfertafel", a question asked inside a
    parenthesis); and `das-schloss.mjs` for Kafka's and Schnitzler's de.wikisource texts (`wsTexts`, `wsBlocks`,
    `singleQuoteUnits`, which closes and reopens ‚…‘ where a passage cuts it). For Gutenberg's transcriptions:
    `frau-jenny-treibel.mjs` for an ebook's HTML, which keeps the print's marks where the plain text, made for Latin-1,
    changes them (`loadEbook`, both files pinned; `checkAgainstText`, the HTML read against the plain text word by word
    and mark by mark; `quotedUnits`, whose `spans` close and reopen a quotation the print opens once and closes
    paragraphs later; `joinRepeats`, a stanza sung twice joined whole to a neighbour before the build would merge it:
    Unterm Birnbaum, Die Chronik der Sperlingsgasse, Die Judenbuche, Peter Schlemihl); `reigen.mjs` for the same HTML
    read as a play (`loadEbook`, `printedMarks`, `sameWords`, `playUnits`: Frühlings Erwachen, Jedermann) and
    `der-amoklaeufer.mjs` for the stories of Zweig's Amok (`loadAmok`, `zweigStory`, `storyStages`: Brief einer
    Unbekannten); `buddenbrooks.mjs` for Thomas Mann's plain texts (`readGutenberg`, which takes every indented block
    only as `setApart` names it, verse, lines, a head kept with the letter after it, or prose; `printed`, the print's
    marks and dash; `mannUnits`, with its `alone` and its untracked `singles`: Der Zauberberg, Der Tod in Venedig, Tonio
    Kröger, Königliche Hoheit); `der-untertan.mjs` (`readTranscription`, `printedTypography`, `guillemetUnits`, which
    tracks »…« and the ›…‹ inside it, `byStage`, `withAbbreviations`, `applyErrata`: Professor Unrat, Törleß, Der blonde
    Eckbert, Die Harzreise) and `der-prozess.mjs` (`readTranscription`, `printTypography`, `guillemetUnits`, `byStage`,
    `errataFor`: Die Verwandlung, In der Strafkolonie, Das Urteil, Bahnwärter Thiel); and `der-golem.mjs` for
    transcriptions of Fraktur prints whose quotation marks must be set back (`readPrint`, `printMarks`,
    `straightSingles`, which tells a straight single quotation mark from an apostrophe, `printUnits`, `blocksOf`,
    `applyErrata`: Die Biene Maja, Zum ewigen Frieden, Das Nibelungenlied, the Orientzyklus). For TextGrid's texts,
    whose en dashes, straight apostrophes and »…« the modules set as the print's marks, counting each kind they set:
    `der-gruene-heinrich.mjs` (`keyedEvents`, `keyedTypography`, `readKeyed`, `keyedUnits`, `checkCounts`: Die Leute
    von Seldwyla, Jürg Jenatsch); `nussknacker-und-mausekoenig.mjs` for Hoffmann (`keyedRuns`, `keyedTypography`,
    `keyedScenes`, `keyedUnits`, which groups ›…‹ as „…“, since `DE_BOUNDARY` ends no sentence at the 』 that
    der-untertan.mjs's `guillemetUnits` turns ‹ into: Das Fräulein von Scuderi, Kater Murr); `siebenkaes.mjs`
    (`keyedDocument`, `keyedTypography`, `keyedUnits`, `checkCounts`, `BLANK`: Der arme Spielmann, Malte Laurids
    Brigge); `lichtenstein.mjs` for Hauff (`hauffBlocks`, `hauffTypography`, `keyedRuns`, `mottos`: the
    Märchen-Almanache); `wilhelm-meisters-wanderjahre.mjs` for Goethe (`keyedTypography`, `checkCounts`: Egmont,
    Reineke Fuchs); and for Kleist `michael-kohlhaas.mjs` (`storyWork`, `keyedParagraphs`, `printedMarks`,
    `joinLines`: Die Marquise von O...., Das Erdbeben in Chili) and `penthesilea.mjs` (`keyedPlay`, `printedScenes`,
    `playUnits`: Prinz Friedrich von Homburg). For the statutes of gesetze-im-internet.de: `strafprozessordnung.mjs`
    (`giiLaw`, which sets GII's straight quotation marks as the print's „…“, `giiSections`, `statuteUnits`,
    `uniqueUnits`, `passageEnd` and `PASSAGE_END`, the corpus tests' rule that a passage may end on an item of a
    list, `STATUTE_ABBREVIATIONS`: the Verwaltungsverfahrensgesetz, the Grundgesetz with the constitutions of 1867 and
    1919) and `buergerliches-gesetzbuch.mjs` for the codes (`codeLaw`, `codeSections`, `codeSentences`, which cuts a
    sentence longer than a card at ; or : first, then at a comma, but not at one before a figure or a § ("§§ 107,
    108"), and before an und or oder that opens a phrase only in a stretch of more than 504 characters with no comma,
    `codeUnits`, `glueLines`, which keeps an item's caption or bare label with the line after it: the StGB, the ZPO
    and the HGB). `max-und-moritz.mjs` reads Gutenberg's verse (`readVerse`, `verseUnits`, `applyCorrections`,
    `checkLines`: Der Struwwelpeter).

## French conventions

French works go in `scripts/works/fr/` with `language: "fr"`. They appear only in the French interface (`LOCALE_LANGUAGES`
in src/i18n/strings.ts), which the language menu offers once the catalog has a French work, so their title, author,
description and section labels are French. A module's `units` helpers are bound to French, so `groupProse`,
`splitSentences`, `groupVerses` and `groupPlayLines` follow the budgets and the sentence rules below.

- `id` in plain letters: accents dropped, œ and æ spelled oe and ae, and an apostrophe a hyphen like a space
  ("la-bete-humaine", "l-assommoir"); where an English translation already has the id, "-fr" after it
  ("les-miserables-fr", beside the English "les-miserables").
- `author`: the author's name in full ("Victor Hugo", "Honoré de Balzac"). `description`: one French sentence in the
  catalog's style. `englishTitle` stays, for search (which folds œ to oe, as for German). `yearLabel` as for German works.
- Section labels: the headings as the source prints them, the levels joined with a comma as French cites them ("Première
  partie, chapitre III"; a play's "Acte I, scène 2"). A statute's article is cited as French law cites it: "Article 1240"
  (the Code civil), "Article L121-1" (a code's legislative part), "Article premier" where the text names it so; a decision
  of the Conseil constitutionnel as "Décision n° 74-54 DC du 15 janvier 1975" (`decisionLabel`).
- Spelling: as printed, with the typography normalised, whatever the source. The printing's spelling and punctuation stay
  (an older print's "étoit", "enfans"); Gutenberg's `--` becomes —, and the dash it runs together with the words on
  either side is spaced as French spaces it (below); an œ that a Gutenberg .txt writes as "oe" is restored from the same
  ebook's HTML. An Old French text keeps its characters as the source has them (see "Fonts" in the German conventions).
- French spacing: French sets a space before its high marks, inside its guillemets and on each side of a dash, and the
  sources set it as they please: a plain space (Gutenberg's "Charbovari !"), a no-break one (Wikisource), a thin one, or
  none ("rasseoir; puis", "«Je suis", "il fait--plus que Durtal--l'éloge"). Every French text is given the same spaces
  when it is loaded, before its paragraphs are joined and grouped: `frenchSpacing(text)` in
  scripts/lib/french-spacing.mjs sets U+202F NARROW NO-BREAK SPACE before ; ! ? and a closing », and after «, and U+00A0
  NO-BREAK SPACE before : and before a % after a figure, in place of whatever spaces the source has there, line by line
  (it is idempotent). It leaves alone a mark that opens a line or follows another of them (?! keeps its one space,
  before the ?), one after an opening bracket or quotation mark, a : between figures (10:30), a mark followed by neither
  a space, a line's end nor another mark (a URL's "http://"), and an HTML entity's ;. A » that opens a line is a
  guillemet de suite, which carries a quotation on (below): no space before it, U+202F after it. Any other » takes its
  U+202F before it and leaves the spaces after it alone, so two guillemets side by side each keep their own (« Il dit :
  « Viens. » » is `«\u202FIl dit\u00A0: «\u202FViens.\u202F»\u202F»`). A dash (—, or – but inside a word) gets a space
  on each side. The space after it is U+00A0 where the dash opens what follows, so that the line never breaks between
  the dash and its first word: where it opens a line (a line of dialogue), or follows an opening bracket or guillemet, a
  guillemet de suite, or punctuation and any closing marks after it (`Oui. —\u00A0Non`, `; —\u00A0et`); it is a plain
  space after a dash that follows a word, as the dashes of an aside do (il fait — plus que Durtal — l'éloge). The space
  before it is a plain one, but none after an opening mark, and U+00A0 before a dash that ends a line; a dash before
  punctuation or a closing mark takes no space after it, the mark taking its own. Hyphens, a dash between figures
  (1870—71), an en dash inside a word, between two letters or figures (Paris–Rouen), a run of dashes (a ditto mark, a
  name left out) and a line of dashes alone are left as they are. So a passage that opens on a dash opens on `—\u00A0`,
  and a module that matches the opening words of a line of dialogue after spacing writes them so (`—\u00A0Viens`). Give
  it real lines, where each paragraph still opens a line: prose as whole paragraphs, unwrapped but not yet joined, and
  verse or a play's speeches line by line. Never a hard-wrapped text as Gutenberg types it, whose wrap may set a closing
  » at a line's start ("je suis là" / "» et il partit"), which would be read as a guillemet de suite. The sentence
  rules, the quotation tracking and the checks read the marks by these spaces, so a French module applies it to every
  source it reads, Gutenberg included: the French source readers below keep a source's spaces and do not apply it
  themselves. `frenchSpacingFault(passage)` gives the first place a passage departs from it (`{ index, found, expected
  }`), and the corpus tests and check-book fail a French passage that does (`spacingFault` in
  scripts/lib/corpus-rules.mjs), so a work loaded without it cannot pass. In a passage whose paragraphs are joined with
  a space, it reads a guillemet de suite, a dash that opened a paragraph and one that ended a paragraph by their spaces,
  as if each paragraph still opened a line. The interface's French strings are set the same way.
- Public domain: France protects a work for the author's life and the seventy years after the year of death (L.123-1
  CPI). The wartime extensions (L.123-8, L.123-9) count within those seventy years, unless a longer term had begun to run by
  1 July 1995 (Cass. 1re civ., 27 February 2007); whether the thirty more years of an author "mort pour la France"
  (L.123-10) add to them no court has settled, so such an author's work ships only where it is free on either reading (Le
  Grand Meaulnes, La Guerre des boutons). Laws, codes, constitutions and court decisions are free. A deputy's or senator's
  speech is its speaker's work (L.112-2), so a debate ships only if it was published in 1930 or earlier and every speaker
  in it died before 1956 (the Archives parlementaires of 1789–1793, Mirabeau, Danton, Robespierre); the modern Assemblée
  and Sénat debates are left out. A work free at home whose US copyright may survive follows the German rule: the Goncourt
  Journal ships as the 1887–96 edition the brothers published, an equally good safe text, not the 1956 one.
- Sources, editions, OCR and cautions: as for German works. The channels open to scripts are the DILA's open-data stocks
  (not Légifrance or Judilibre), the Conseil constitutionnel's pages, fr.wikisource, Gutenberg's mirror, archive.org and
  Wikimedia Commons; Gallica refuses scripts, so a work only Gallica has is not built until another open host has it.
- Budgets are scaled by 1.05, as German's: French took 0.99 to 1.14 times the characters of English for the same text.
  `groupProse` aims at 126–336 characters a passage and keeps none over 683, the short tales' profile at 63–158, and
  sentences, paragraphs and merged blocks are joined with a space.
- Sentences end as in English, after . ! ? or … and any closing marks, » and › among them behind the no-break space
  French sets before them, so that « Viens ! » Il partit. is two sentences (`FR_BOUNDARY` in scripts/lib/chunker.mjs;
  `endsSentence(text, "fr")`). The next opens with a capital (É, À, Ç …) or a digit, behind any « and its space, the
  dash of a line of dialogue and its space (— Viens, dit-il. — Non.), or a guillemet de suite and its no-break space. A
  ? or ! before a lower-case word ends no sentence (Quoi ! vous partez ?), as in Spanish. A full stop ends none after a
  form of address or a reference (MM., Mme, Mlle, Mgr, Me, Mr., Dr., St., Ste, cf., chap., al., pp., and their plurals),
  after art. or vol. before a figure or a Roman numeral (but "l'art. Il…" ends, and an elided capital is no numeral:
  "vol. C'est…"), after an initial (M. Bovary) or initials run together, a single lower-case letter (p. 12, t. II,
  c.-à-d.) but the words a and y (Il y en a. Mais…), or a paragraph's number alone (1er., II.). etc. before a capital
  ends its sentence, and so does a Roman numeral after a name (Louis XIV. Il…), which French writes without a full stop
  of its own. A module adds its own words with `abbreviations`. As in German, a sentence ends inside a quotation as in
  English, and groupProse closes and reopens the quotation where a passage cuts it.
- Quotations in « » with their spaces (`frenchAngle` in `QUOTE_MARKS`): tracked by the marks alone, and closed and
  reopened at a cut with their narrow no-break space (`addedQuoteMarks("frenchAngle")`), which groupProse counts against
  the card. `detectQuoteStyle` tells a French text by the no-break space after its «, so give it French spacing first. A
  guillemet de suite carries a quotation on over several paragraphs or lines: a » that opens a paragraph or a line, or,
  inside a passage, one after the plain space that joins two paragraphs and before a no-break space
  (`continuesAngle(text, i, "fr")`), since a closing » has its no-break space before it; behind its own space it stands
  before a word, a mark that opens one, or the dots that stand for words left out ("» ... Maintenant", "» … Il m'a
  fallu"), so a module needs no marker of its own for those. It reopens the quotation where none is open and is part of
  it where one is, as the Spanish comillas de seguir. ‹ › inside « » are not tracked.
- Long sentences: `groupCut` and `groupBlocks` cut a French one at its clauses as a German one (`cutLimits("fr")`: a card
  of 681, pieces of at most 680 that aim at 546): after ; or : and any closing marks, a no-break space before a », preferring
  a clause that opens with a capital or a figure behind « or a dash and the space after it, and never inside an aside set
  between two dashes (Il était — dit-on — fort riche). They still add and strip a bare « and » where they cut inside a
  quotation, not the marks with their spaces that `addedQuoteMarks` gives, so a French text they would cut inside a
  quotation needs that settled first.
- Plays: as in Spanish and German (`format: "play"`, `joiner: "\n"`, every line of a speech on a line of its own; an
  alexandrine shared by two speakers kept as the print sets it). The cards take speaker names in capitals with their
  accents and hyphens (DON DIÈGUE, MÉPHISTOPHÉLÈS), an ordinal before a name (2e GARDE, 1er SOLDAT), "et" between two,
  and a direction in parentheses after one, as in German. `balanceQuotes(text, { lang: "fr", open })` reads « » as Spanish
  does, but that a guillemet de suite opening a line carries the quotation on, and adds them with their narrow no-break
  space.
- Short works: as for German works, the five stages of a short tale being Début, Première partie, Milieu, Dernière partie,
  Fin (`TALE_STAGES.fr`). Check with `--short`, or `--tale --lang=fr`.
- Markup: besides what no passage may keep, a French passage must not keep Gutenberg's name in French (Projet Gutenberg),
  its transcribers' notes (Note du transcripteur, Notes de transcription), its note blocks ([Note …]) or anchors ([12]), nor
  Wikisource's [[links]] (`markupFor("fr")`).
- Check with `node scripts/check-book.mjs <id> --lang=fr`, which scales the budgets by 1.05; takes as a passage's end a
  closing » or › behind its no-break space after a sentence's mark (« Viens ! ») and a letter's closing line, short, on
  a line of its own, in which the writer gives themselves to the reader with votre, ton or ta and ends on friend,
  servant, son or brother, or devoted, affectionate, respectful or obedient, or on one word after it ("Votre ami
  dévoué,", "Ton frère affectionné,", "Votre tout dévoué,"; `SIGN_OFF_FR`), a line of verse with a possessive or a fils
  in it being no such line ("Votre devoir ici n'a point dû vous conduire,"); fails a passage whose « » are unpaired, a
  guillemet de suite reopening its quotation (`quotesUnpaired`), or whose “ ” are; fails one that keeps the markup
  above; and fails one that departs from French spacing (`spacingFault`). `sentenceEndFor("fr")` is the sentence end,
  unanchored, for a work's own `PASSAGE_END`.
- Credits (`credit`, in French): the DILA (its Licence Ouverte 2.0 asks for the producer and the URL, name and date of the
  file: `dilaCredit`) and the Conseil constitutionnel's pages (its terms ask that the site be cited: `CC_CREDIT`). None for
  Gutenberg, Wikisource or eBible. French labels a credit "Source", the word many a credit opens with: one that opens with
  a label of its own and a colon ("Source : …") is shown without it, and any other is labelled.
- Fonts: as for German works. Allo draws modern French whole (é è ê ë à â ç î ï ô û ù ü ÿ œ Œ æ « » ‹ › and the no-break
  spaces). Allo has ᵉ but not ʳ or ˡ, which come from Noto Sans, so "1ᵉʳ" and "Mˡˡᵉ" mix two designs.
- Helpers in scripts/works/fr/ and the French Wikisource:
  - `wikisource("fr")` (scripts/lib/sources/wikisource.mjs; see "Helpers in detail"): Page: and Livre:, the red link
    "(page inexistante)", requests 3.5 s apart, and `checkQuality` for the Page: pages a text takes.
  - `_dila.mjs`: what the LEGI, CONSTIT and CASS readers share. The DILA publishes each base as a stock (LEGI's is 1.2 GB)
    that it replaces with each new one, so its URL does not last and a module never reads a stock: the files a work needs
    are taken out of it once, unchanged, into an archive vendored under `scripts/sources/<work id>/`, a `manifest.json`
    first (naming the stock and its SHA-256), the whole pinned by SHA-256 (`vendorArchive`, `loadVendored`).
    `readTarGz(file, { want, onEntry })` streams a .tar.gz from disk with no dependency (GNU long names, pax headers and
    POSIX prefixes, checksums checked, the file hashed as it is read, nothing written to disk), `tarFiles` reads a small
    one in memory and `tarGzBytes` writes one deterministically. `contentLines(html, { table })` gives the lines of an
    article's or a decision's CONTENU (Windows-1252 character references, `<sup>` and `<sub>`, `<pre>`), and throws on a
    table unless the module passes `table`, and on a tag it does not know or a lost character; `cleanText`, `frenchDate`
    ("15 janvier 1975") and `dilaCredit(base, file)` (the credit above, linked to the file) go with it.
  - `_legi.mjs`: the consolidated codes of the LEGI base. `legiText(files, { text, asOf, parts, labels, errata, table })`
    walks a text's tree through the links in force on `asOf` (`LEGI_AS_OF`, the stock's own day, 8 November 2026), each
    reaching the article's version in force that day, if asked only under the named top parts ("Partie législative"), and
    leaves out the DILA's notes (NOTA). Articles are labelled "Article L121-1" (`articleLabel`; a number that is no number,
    such as "Annexe", needs a `labels` entry or throws); `itemLine` sets an item's opening as "I. – ", as the Journal
    officiel does, where the data writes "I.-", "I. -" or "II. ―"; `ITEM` and `FIRST_ITEM` (1°, a), I. –, 1., a dash) are
    `groupStatute`'s `item` and `firstItem`; `legiBlocks` builds its blocks. `extractLegi`, run as `node
    scripts/works/fr/_legi.mjs`, reads the stock once and vendors each text of `LEGI_EXTRACTS` (the CPP and the Code du
    travail in their parties législatives, the Code pénal and the CPC whole, and for constitution-de-1958 the Déclaration
    des droits de l'homme et du citoyen of 1789 and the 1958 Constitution, each under the JORFTEXT of its publication) as
    `scripts/sources/<work>/legi-<text>.tar.gz`, reporting the articles that hold a table; `legiWork(file, sha256,
    options)` reads one back, checked against its pin and its manifest.
  - `_dila-juri.mjs`: the decisions of the CONSTIT and CASS bases, their text only (BLOC_TEXTUEL/CONTENU): never the
    referrals and the government's observations CONSTIT keeps beside a decision, nor the Court's headnotes, abstracts and
    cross-references in CASS. `dedupeDecisions` keeps the original record of a decision a base holds twice under two ids
    (74-54 DC, 99-419 DC and some sixty others) and throws if the two texts differ, unless `prefer` names one.
    `scanDecisions` and `extractDecisions` (run the file with `scan` or `extract`) find and vendor the decisions a work
    takes, `loadDecisions(file, sha256)` reads them back, and `decisionLabel` labels one.
  - `_cc-constitutions.mjs`: the Conseil constitutionnel's pages of France's constitutions: the Déclaration des droits de
    l'homme et du citoyen, the fourteen texts of its "Les Constitutions dans l'histoire" (1791 to 1946, each with the
    decrees and declarations the Conseil sets with it), and the 1958 Constitution in force, a check on the one read from
    LEGI. `ccPage(helpers, slug)` fetches a page through `fetchBytes` (cached as `.cache/web/fr/cc/<slug>.html`) and checks
    its pin (`CC_PAGES`); `ccText(html, { errata })` gives the text field as headings and paragraphs, an article's number
    in `<strong>` kept as its paragraph's lead, the 1958 page's two lines of site furniture dropped and `1&nbsp;°` read as
    "1°"; `ccArticleLabel` and `ccArticleStart` read article numbers; `CC_CREDIT` is the credit.
  - Readers that several works share, as in German, in the module of the work they were written for: `madame-bovary.mjs`
    (`groupSection`, `carriedSections`, `typography`, `roman`, `BREAK`: the grouping, read back letter by letter, that
    most French prose works use, with the quotations a cut leaves open carried on); `les-trois-mousquetaires.mjs` for
    Dumas on fr.wikisource (captions and decorated initials, the proofreaders' marked corrections by `coquillePolicy`:
    Vingt ans après, Monte-Cristo) and `le-vicomte-de-bragelonne.mjs` (`loadWork`, `readChapter`, `chapterSections`,
    `workUnits`: La Reine Margot, La Tulipe noire); `voyage-au-centre-de-la-terre.mjs` for Verne's Hetzel editions
    (`loadChapters`, `readPage`, `verneSections`, `verneUnits`: illustrations out, tables as lines); and two for Zola's
    novels, `germinal.mjs` (`renderedPages`, `zolaSections`, `zolaUnits`: L'Assommoir, Nana, Au Bonheur des Dames) and
    `la-bete-humaine.mjs` (`zolaPages`, `zolaChapters`, `zolaUnits`, with errata, the print's capitals and any number of
    chapters: Thérèse Raquin, Le Ventre de Paris, La Débâcle). `les-miserables-fr.mjs` lends its reading of a rendered
    page (`markedText`, `headingsOf`, `spacedParagraphs`) to À la recherche du temps perdu. `bel-ami.mjs` reads
    Maupassant on the Dumas reader (`loadPages`, `readPages`, `corrected`, `checkErrata`, errata found once in each
    chapter, `scenes`, `spacedWithBreaks`, `digestOf`, `maupassantUnits`: Pierre et Jean, Boule de suif). `cheri.mjs`
    reads Colette and Gide (`novelPages`, `novelSections`, `novelUnits`, `NOVEL_ABBREVIATIONS`: the root's table
    checked, each marked correction decided as a misprint taken or the print kept, throwing on one left undecided, each
    layout block marked and an unknown one thrown on, and a quotation pass of its own for letters in italics, speeches
    carried on with a guillemet de suite and quotations across a journal's breaks: Le Blé en herbe, La Porte étroite, La
    Symphonie pastorale, Claudine à l'école, Les Faux-Monnayeurs). `les-dieux-ont-soif.mjs` (`renderedChapters`,
    `decideCorrections`, `checkCorrections`, `markedBlocks` with `MARK` for blank lines, rules, centred, right-set and
    indented blocks, poems and stage directions, `applyErrata`, `checkErrata`, `paragraphOf`, `withAbbreviations`: Poil
    de Carotte). `candide.mjs` reads Moland's Garnier edition of Voltaire (`molandPages`, `molandRead`, `molandSections`,
    `molandUnits`, `MOLAND_ABBREVIATIONS`: Zadig, Micromégas, L'Ingénu, and Manon Lescaut's Charpentier edition).
    `le-mystere-de-la-chambre-jaune.mjs` reads Lafitte's editions (`lafittePages`, `lafitteSections`, `lafitteGrouped`:
    Arsène Lupin, gentleman-cambrioleur). `le-capitaine-fracasse.mjs` (`readPages`, `paragraphsOf`, with speakers'
    names on a line over their speech, quiet blanks and cuts of its own, `glueSpeeches`, `stanzas`: Mademoiselle de
    Maupin, Indiana); `adolphe.mjs` (`withoutFurniture`, a Wikisource page's navigation block taken out, which the
    reader of cheri.mjs throws on: Lettres de mon moulin); `_illustrated.mjs` (`illustratedSections`,
    `illustratedUnits`, `ABBREVIATIONS`: pictures and their captions, speaker headings, paragraphs a picture splits,
    verse and lines set apart: Sans famille); `les-confessions.mjs` (`readMarked`, `styleMark`, `styleMarks`,
    `withoutHidden`, `joinSplit`, `kindOf`: Histoire de ma vie, whose module adds `settleQuotations`). For verse:
    `les-fleurs-du-mal.mjs` (`groupStanzas`, which keeps whole stanzas to a passage, cuts a longer one at its lines'
    ends and reopens a quotation a cut leaves open, `VERSE_BUDGET`, `markedParagraphs`, `poemBlocks`,
    `wikiPoemPages`, `withoutFurniture`, `MARK`, `checkQuotes`, `titleCase`, `fold`, `romanValue`: Le Spleen de
    Paris, the Illuminations, the Chants de Maldoror) and `la-chanson-de-roland.mjs` (`versePassages`, `laisseUnits`,
    `carriedSpeeches`, which reopens a speech a laisse carries on from the one before, `quoteDepths`, `roman`: Le
    Roman de Renart). For plays: `phedre.mjs` for Didot's Racine on fr.wikisource (`didotPages`, `pinnedPages`,
    `preparedPage`, `readPlay`, `playUnits`: Andromaque, Britannicus, Bérénice); `le-cid.mjs` for Marty-Laveaux's
    Corneille, from Gutenberg's HTML read against its plain text (`loadVolume`, `readPlay`, `checkPlain`,
    `corneilleUnits`, `corneilleBook`: Horace, Cinna, L'Illusion comique); `on-ne-badine-pas-avec-l-amour.mjs`
    (`sceneUnits`, `ROMAN`: L'Île des esclaves); `le-malade-imaginaire.mjs` for Louandre's Molière on fr.wikisource
    (`markedPage`, `pageItems`, `playScenes`, `louandrePages`, `scenesDigest`, `playUnits`, `ACTS`, `ROMAN`, the last
    three used by the plays of the same edition read from its scans); `cyrano-de-bergerac.mjs` for a fr.wikisource play
    set with the {{Personnage}} and {{didascalie}} templates (`preparedPage`, `readWsPlay`, `playPages`, `pinnedPages`,
    `proseUnits`, `sceneUnits`). For plays read from scans with scripts/ocr: `le-tartuffe.mjs` for tome II of
    Louandre's Molière (`applyErrata`, `restoreLines`, `readLouandre`, `louandreUnits`: Le Misanthrope);
    `le-bourgeois-gentilhomme.mjs` for tome III (`applyErrata`, `printedLine`, `verseLines`, `louandreScenes`,
    `louandreUnits`: Les Fourberies de Scapin, Les Femmes savantes, L'Avare, and Dom Juan of tome II, whose reading
    Surya 2.5 gives in the same shape), whose `louandreUnits` takes the scenes alone where le-tartuffe.mjs's takes
    `{ front, scenes }`; `le-jeu-de-l-amour-et-du-hasard.mjs` (`pageErrata`, `playParagraphs`, `ocrScenes`,
    `ocrPlayUnits`, `ROMAN`: Le Barbier de Séville); and `la-puce-a-l-oreille.mjs` (`feydeauLines`, `feydeauScenes`,
    `feydeauUnits`: Un fil à la patte). For the law:
    `code-penal.mjs` for the LEGI codes (`readCode`, `codeSections`, `codeSentences`, `codeUnits`, `uniqueUnits`,
    `codeBook`, `PASSAGE_END`, the corpus tests' rule that a passage may end on an item of a list, `LEGI_CREDIT`: the
    Code de procédure pénale, the Code de procédure civile, the Code du travail, the Constitution de 1958, and the
    grouping of the Code civil of 1804) and `decisions-du-conseil-constitutionnel.mjs` for court decisions (`decisionLines`, `decisionUnits`,
    `uniqueUnits`, `guillemets`, which reads each straight quotation mark as opening or closing by what stands on
    either side of it, `ABBREVIATIONS`, `ABBREVIATION_END`: the Arrêts de la Cour de cassation).

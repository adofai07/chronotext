// 성경전서 개역한글판 (Korean Revised Version), 대한성서공회, first published 1961-07-10: the whole
// Protestant canon, 66 books and 1,189 chapters, built like kjv-bible (one work, verse format).
//
// Source: crizin/bible-db, data/krv/krv_holybible.jsonl, pinned to commit 8a9d0353 and checked by
// sha256: one JSON line per verse ({ book, name_kr, chapter, verse, text }), 31,101 lines crawled from
// holybible.or.kr. It keeps the 1961 spelling (찌니라, 세째, 일찌기, 할쌔, 가까왔은즉, 세례), unlike
// the Wikisource copy, which is respelled to the 1988 rules and reads 침례. That commit only removed
// 26 pronunciation glosses in broken jamo ('하살마웻（하살마웨ㅅ）' → '하살마웻', as the publisher prints
// it) and made the brackets half-width. There are no psalm superscriptions, section headings or
// footnotes: the publisher's online headings are later editorial matter and are not wanted. Verses are
// numbered as the KJV numbers them, except in five chapters where this edition prints them otherwise
// (사무엘상 30 has 30 verses, 시편 72 has 19, 아가 6 has 14, 고린도후서 13 has 13, 요한삼서 has 15).
//
// Cleaning: each verse is normalised (NFC) and trimmed. The 13 '(없음)' placeholders (마태복음 17:21 …
// 로마서 16:24) are dropped and their numbers skipped; the 21 '(N절에 포함되어 있음)' placeholders join
// their number to verse N, which carries the words of both (신명기 6:18–19, 시편 92:1–3). Bracketed
// passages ([예수께서 안식후 첫날 … 증거하시니라]) and asides in parentheses stay as printed.
//
// Errata: the publisher's own reading where holybible differs from the same repository's crawl of
// 대한성서공회's reader (krv_bskorea.jsonl), each matching exactly once in its verse: thirteen words,
// the three dashes and three ellipses holybible lacks or types as dots, and two stray periods. Spacing
// differences are left alone, and so are two places where the publisher's copy is the one that
// slipped (누가복음 4:40 '일일히' beside its own five 일일이; 역대상 9:24 '동 서, 남, 북').
//
// Grouping: groupVerses per chapter, as for the KJV, with one change: the text has almost no sentence
// punctuation, so a verse ends a sentence by its verb ending (SENTENCE_END: -니라, -더라, -도다, -냐,
// -소서 …), and a passage keeps going past the connective endings (-고, -며, -니, -매, -되, 가라사대).

import { createHash } from "node:crypto";
import { BIBLE_CANON } from "../../lib/canon.mjs";
import { applyErrata, keepPlayable, normalizeKo } from "./_ko-text.mjs";

const COMMIT = "8a9d0353c5b66e7f2cd4b6b50a6baac36cc187d2";
const SOURCE_URL = `https://raw.githubusercontent.com/crizin/bible-db/${COMMIT}/data/krv/krv_holybible.jsonl`;
const SOURCE_SHA256 = "fd40780326e24efe9e16efb775db39ddf6f5d0980a97344de618533d5a6663c1";
/** Verse lines in the pinned file, placeholders included. */
const SOURCE_VERSES = 31101;

/** The 66 books as the publisher names them, in BIBLE_CANON order (요한일서, not Wikisource's 요한1서). */
export const BOOKS = [
  "창세기", "출애굽기", "레위기", "민수기", "신명기", "여호수아", "사사기", "룻기", "사무엘상", "사무엘하",
  "열왕기상", "열왕기하", "역대상", "역대하", "에스라", "느헤미야", "에스더", "욥기", "시편", "잠언",
  "전도서", "아가", "이사야", "예레미야", "예레미야애가", "에스겔", "다니엘", "호세아", "요엘", "아모스",
  "오바댜", "요나", "미가", "나훔", "하박국", "스바냐", "학개", "스가랴", "말라기",
  "마태복음", "마가복음", "누가복음", "요한복음", "사도행전", "로마서", "고린도전서", "고린도후서", "갈라디아서", "에베소서",
  "빌립보서", "골로새서", "데살로니가전서", "데살로니가후서", "디모데전서", "디모데후서", "디도서", "빌레몬서", "히브리서", "야고보서",
  "베드로전서", "베드로후서", "요한일서", "요한이서", "요한삼서", "유다서", "요한계시록",
];

/** A verse left empty in this edition: its number is skipped. */
const OMITTED = "(없음)";
/** A verse whose words are printed in verse N: its number joins verse N's. */
const INCLUDED_IN = /^\((\d+)절에 포함되어 있음\)$/;

/**
 * The publisher's readings, keyed "<book> <chapter>:<verse>"; each [from, to] must occur exactly once
 * in that verse. Taken from krv_bskorea.jsonl at the same commit. The Wikisource copy, typed from
 * another source, reads as the publisher at 열왕기상 19:16, 역대상 14:11, 욥기 29:18, 사도행전 19:27 and
 * 로마서 11:30, but as holybible at 민수기 18:11, 신명기 9:12, 역대상 15:17, 이사야 48:13, 미가 4:13 and
 * 빌립보서 2:7, where the publisher's online text may carry a correction made after 1961; the publisher
 * is followed throughout.
 */
const ERRATA = {
  // Wording: where holybible reads otherwise than the publisher's text.
  "창세기 27:41": [["가까웠은즉", "가까왔은즉"]], // the text's own spelling (가까왔- 30 times)
  "민수기 18:11": [["내게 돌릴 것이", "네게 돌릴 것이"]], // the priests' portion: 'this is thine'
  "신명기 9:12": [["인도하여 낸 내 백성이", "인도하여 낸 네 백성이"]], // 'thy people which thou broughtest'
  "열왕기상 19:16": [["아벨므흘라", "아벨므홀라"]], // as in 사사기 7:22 and 열왕기상 4:12
  "역대상 14:11": [["바알브라심으로", "바알부라심으로"]], // the publisher prints both forms in this verse
  "역대상 15:17": [["베레야의 아들 아삽", "베레갸의 아들 아삽"]], // Berechiah, 베레갸 everywhere else
  "욥기 29:18": [["모래 같이 많은 것이라", "모래 같이 많을 것이라"]],
  "이사야 48:13": [["하늘에 폈나니", "하늘을 폈나니"]],
  "미가 4:13": [["깨뜨릴 것이라 내가 그들의", "깨뜨릴 것이라 네가 그들의"]],
  "마태복음 16:5": [["갈째", "갈쌔"]], // -ㄹ쌔, as everywhere else in the text
  "사도행전 19:27": [["경홀이", "경홀히"]], // 경홀히 four times elsewhere
  "로마서 11:30": [["이스라엘에 순종치", "이스라엘의 순종치"]],
  "빌립보서 2:7": [["자기를 비어", "자기를 비워"]],
  // Punctuation: the publisher's dashes and ellipses, and no period inside a verse.
  "신명기 32:29": [["생각하였으면", "생각하였으면 ―"]],
  "욥기 29:2": [["되었으면", "되었으면―"]],
  "욥기 29:4": [["지내었으면 그 때는", "지내었으면― 그 때는"]],
  "열왕기상 18:27": [["것인지.....하매", "것인지…하매"]],
  "고린도전서 9:15": [["죽을찌언정...", "죽을찌언정……"]],
  "에베소서 3:1": [["바울은......", "바울은……"]],
  "열왕기하 24:20": [["이르렀더라. 시드기야가", "이르렀더라 시드기야가"]],
  "시편 72:19": [["아멘 아멘. 이새의", "아멘 아멘 이새의"]],
};

/**
 * Where a verse ends a sentence. The 1961 text puts no period, question mark or quotation mark at a
 * sentence's end, so the verb ending tells, read past closing ) ] 」, a dash, an ellipsis and spaces:
 * - statements, commands and exclamations: -다 (-도다, -니이다, -찌어다), -라 (-니라, -더라, -리라,
 *   -하라, -노라, -지라, '(셀라)'), -구나, -려무나, -소서, -진저/-찐저, -시오, 높이세, 아멘, 할렐루야,
 *   and the exclamatory -ㅁ이여 of the poetry ('장막을 삼으심이여');
 * - questions: -냐, -뇨, -까, -랴, -꼬, -리요, -ㄴ지요 ('어찌 그리 아름다운지요'), and -ㄴ고 / -ㄴ가
 *   ('어디인고', '누구인가'), but not 안고 or 신고 ('그들을 안고', '신을 신고');
 * - the hortative -자 ('함께 가자', '서로 다투게 말자'), but not the person 자 ('모든 자', '남아 있는자'),
 *   '잠기자' ('as soon as they dipped') or the supposition '… 하였다 하자' / '… 한다고 하자'.
 * Everything else continues the sentence: -고, -며, -니, -매, -되, -나, -요 (a list's '…이요'),
 * 가라사대, a vocative (-여, -야) and a list's comma.
 */
export const SENTENCE_END =
  /(?:[다라냐뇨까랴꼬]|[구무]나|소서|[진찐]저|시오|높이세|아멘|할렐루야|[심함음임짐굶]이여|리요|[운큰는은]지요|[는인운은던한군]고|[는인운은던한닌]가|(?<!(?:[ 는하]|잠기))자|(?<!다 |다고 )하자)[\s)\]」―…]*$/u;

/**
 * groupVerses' budgets are the KJV's, scaled for Korean (60–168 characters, at most 390 to finish a
 * sentence), but a sentence may run over 16 verses instead of 8: the lists of the tabernacle, the
 * offerings and the genealogies are one sentence of short clauses ('…자녀를 낳았으며 / 에벨은 삼십
 * 사세에 벨렉을 낳았고 …'), and the character cap is what should cut them.
 */
const VERSE_OPTIONS = { endsSentence: (text) => SENTENCE_END.test(text), sentenceMaxVerses: 16 };

/** The verse lines of the pinned file, checked: [{ book (1–66), chapter, verse, text }]. */
export function parseSource(raw) {
  const lines = raw.split("\n").filter((line) => line.trim());
  if (lines.length !== SOURCE_VERSES) throw new Error(`krv-bible: ${lines.length} verse lines, expected ${SOURCE_VERSES}`);
  return lines.map((line, i) => {
    const { book, name_kr: name, chapter, verse, text } = JSON.parse(line);
    if (BOOKS[book - 1] !== name) throw new Error(`krv-bible: line ${i + 1} names book ${book} "${name}", expected "${BOOKS[book - 1]}"`);
    if (!Number.isInteger(chapter) || !Number.isInteger(verse) || typeof text !== "string") throw new Error(`krv-bible: line ${i + 1} is malformed`);
    return { book, chapter, verse, text };
  });
}

/**
 * The books with their chapters of verses ({ verse, lastVerse?, text }), cleaned and corrected.
 * Checks the shape: 66 books in order, BIBLE_CANON's chapter counts, verses numbered 1…n in every
 * chapter, every placeholder resolved and every erratum used.
 */
export function parseBible(raw) {
  const books = BOOKS.map((name) => ({ name, chapters: [] }));
  for (const { book, chapter, verse, text } of parseSource(raw)) {
    const chapters = books[book - 1].chapters;
    if (chapter === chapters.length + 1) chapters.push([]);
    const verses = chapters[chapter - 1];
    if (chapter !== chapters.length || verse !== verses.length + 1) throw new Error(`krv-bible: ${BOOKS[book - 1]} ${chapter}:${verse} is out of order`);
    verses.push({ verse, text: normalizeKo(text).trim() });
  }
  const unused = new Set(Object.keys(ERRATA));
  for (const [b, { name, chapters }] of books.entries()) {
    if (chapters.length !== BIBLE_CANON[b].chapters) throw new Error(`krv-bible: ${name} has ${chapters.length} chapters, expected ${BIBLE_CANON[b].chapters}`);
    chapters.forEach((verses, c) => {
      const kept = [];
      for (const v of verses) {
        const key = `${name} ${c + 1}:${v.verse}`;
        if (v.text === OMITTED) continue;
        const host = INCLUDED_IN.exec(v.text);
        if (host) {
          // Verse N carries this verse's words; only placeholders may stand between them.
          const target = kept.at(-1);
          if (target?.verse !== Number(host[1]) || (target.lastVerse ?? target.verse) !== v.verse - 1) throw new Error(`krv-bible: ${key} points to verse ${host[1]}`);
          target.lastVerse = v.verse;
          continue;
        }
        if (/^\(\s*없\s*음\s*\)$|포함되어\s*있음/.test(v.text)) throw new Error(`krv-bible: unexpected placeholder at ${key}: ${v.text}`);
        if (ERRATA[key]) {
          v.text = applyErrata(v.text, ERRATA[key], `krv-bible ${key}`);
          unused.delete(key);
        }
        kept.push(v);
      }
      chapters[c] = kept;
    });
  }
  if (unused.size) throw new Error(`krv-bible: errata for verses not found: ${[...unused].join(", ")}`);
  return books;
}

export default {
  id: "krv-bible",
  title: "성경전서 개역한글판",
  englishTitle: "Korean Revised Version (1961)",
  language: "ko",
  author: "대한성서공회",
  category: "series-canons",
  yearLabel: "1961",
  description: "창세기에서 요한계시록까지, 1961년 개역한글판의 옛 맞춤법 그대로 담은 신구약 66권 전체.",
  format: "verse",
  books: [
    {
      title: "성경전서",
      load: async ({ fetchBytes }) => {
        const bytes = await fetchBytes(SOURCE_URL, `ko/krv-holybible-${COMMIT.slice(0, 8)}.jsonl`);
        const sha256 = createHash("sha256").update(bytes).digest("hex");
        if (sha256 !== SOURCE_SHA256) throw new Error(`krv-bible: ${SOURCE_URL} has sha256 ${sha256}, expected ${SOURCE_SHA256}`);
        return bytes.toString("utf8");
      },
      units: (raw, { groupVerses }) => {
        const units = parseBible(raw).flatMap(({ name, chapters }) =>
          chapters.flatMap((verses, c) =>
            groupVerses(verses, VERSE_OPTIONS).map((g) => ({
              book: name,
              section: `${name} ${c + 1}:`,
              suffix: g.from === g.to ? String(g.from) : `${g.from}–${g.to}`,
              text: g.text,
            })),
          ),
        );
        const dropped = [];
        const kept = keepPlayable(units, { onDrop: (unit, reason) => dropped.push(`${unit.section}${unit.suffix} (${reason})`) });
        if (dropped.length) throw new Error(`krv-bible: unplayable passages: ${dropped.join(", ")}`);
        const cut = kept.filter((u) => !SENTENCE_END.test(u.text.trim())).length;
        console.log(`krv-bible: ${kept.length} passages, ${cut} ending mid-sentence (${((cut / kept.length) * 100).toFixed(2)}%)`);
        return kept;
      },
    },
  ],
};

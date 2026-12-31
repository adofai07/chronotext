// 상록수 (The Evergreen), 심훈 (Sim Hun), serialised in 동아일보 1935–1936.
//
// Source: Korean Wikisource, the 17 subpages 상록수/제1장 … 상록수/제17장, pinned by revision and
// fetched in one api.php batch. The 17-way split is the Wikisource editor's own; the novel has 14
// titled chapters, which are rebuilt here (the titles survive only in the independent OKHC/공유마당
// transcription, gongu:9000609, which also confirms that subpages 2, 9 and 10 open after a '*'
// scene break inside chapters 1 and 7).
//
// Cleaning: the {{머리말}} header goes, scene-break markers (<center>*</center>, <center>🙝🙟</center>)
// end passages, the '―---' dash artefacts become '――', and all-Hanja glosses (행진곡(雙頭鷲行進曲),
// 낫〔鎌〕) are stripped, except 정말(丁抹), where 정말 means Denmark and reads as 'really' without
// it, and the 尊 and 愛 that a sentence of chapter 6 is about (KEPT_GLOSSES). The syllables the
// transcription lost ('여?는', '일뽢' …) are restored from OKHC through ERRATA, and the
// transcriber's '(찬송가 전문 생략)' is left out.
//
// Line breaks: the novel's songs, verse, receipt, signboard and letter sign-offs are ':'-indented
// short lines (or, in chapter 6, the bare lines '××월 ××일' / '…올림'). Each run of them is a block
// whose lines keep their breaks on screen, set off from the prose around it by a line break. A block
// is glued to the lead-in it completes ('원재는 눈을 감고 생각하다가,') and to the quotative line
// after it ('를 고요히 고요히 뜯기 시작하는데,'), so the three are never cut apart. A letter's sign-off
// ends the passage. Letters themselves are prose, one paragraph per source line, and are not in
// quotation marks: a line break sets a letter off from the narration before and after it inside a
// passage ('…연필 글씨로,\n청석골의 친절한 …'). They are the ':'-indented long lines of chapters 11–13
// and the plain paragraphs listed in LETTERS. A passage cut where such a line break falls keeps it as
// its joinBefore (seamOf), so a later merge of the two passages sets the block or letter off again.
//
// Grouping: groupProse per scene, then the passage boundaries are moved (or two passages merged)
// so that no passage opens on the quotative that finishes the previous one ('하고 …', '한 것이 …'),
// ends on a lead-in (',' or '하고는,'), cuts a short quotation or a run of quotations (speeches or
// '…' thoughts) away from the verb they share, or cuts a short speech or thought, even one carried
// over two paragraphs. A speech or thought too long for one passage is closed at
// the end of each passage and reopened at the start of the next, including passages that lie wholly
// inside it. Every character of the cleaned text is kept, in order.

import { endsSentence } from "../../lib/chunker.mjs";
import { scaled } from "../../lib/languages.mjs";
import { BREAK, cleanWikitext, isBreak, paragraphs, splitHeadings, splitScenes, templateParams, wsBatch } from "./_wikisource.mjs";
import { applyErrata, dropLines, keepPlayable, normalizeKo, stripHanjaGlosses } from "./_ko-text.mjs";
import { byScene } from "../../lib/scenes.mjs";

/** Subpage n (1–17) → its pinned revision (chapters 14, 15 and 17 were last edited in 2022). */
const REVIDS = [124384, 124385, 124386, 124387, 124388, 124389, 124390, 124391, 124392, 124393, 124394, 124395, 124396, 250710, 250709, 124399, 250708];

/**
 * The author's 14 chapters over the editor's 17 subpages (titles and mapping checked against OKHC).
 * Each is cited as "제N장 <title>" ("제1장 쌍두취 행진곡").
 */
export const CHAPTERS = [
  { title: "쌍두취 행진곡", subpages: [1, 2] },
  { title: "일적천금", subpages: [3] },
  { title: "기상나팔", subpages: [4] },
  { title: "가슴속의 비밀", subpages: [5] },
  { title: "해당화 필 때", subpages: [6] },
  { title: "제3의 고향", subpages: [7] },
  { title: "불개미와 같이", subpages: [8, 9, 10] },
  { title: "그리운 명절", subpages: [11] },
  { title: "반가운 손님", subpages: [12] },
  { title: "새로운 출발", subpages: [13] },
  { title: "이별", subpages: [14] },
  { title: "이역의 하늘", subpages: [15] },
  { title: "천사의 임종", subpages: [16] },
  { title: "최후의 일인", subpages: [17] },
];

/**
 * Transcription errors, per subpage, each matching exactly once in the cleaned text. Every fix is the
 * reading of the independent OKHC transcription (gongu:9000609): Wikisource lost these rare dialect
 * syllables ('?' or a wrong syllable), and the unreadable Hanja of a gloss (the gloss itself is
 * then stripped by the Hanja-gloss policy).
 */
const ERRATA = {
  4: [["우리들은 빠질 차례세.", "우리들은 빠질 차롈세."]],
  6: [["들으시구 여?는 줄", "들으시구 여깄는 줄"]],
  7: [
    ["낼버텀 일뽢 오께요", "낼버텀 일쯕 오께요"],
    ["선생님버덤두 일뽢 오께요", "선생님버덤두 일쯕 오께요"],
  ],
  10: [["그 ?볕에서 죽두룩", "그 뙉볕에서 죽두룩"]],
  11: [["너 ? 해 만에", "너 멫 해 만에"]],
  12: [
    ["당최 ?에 들어설", "당최 벜에 들어설"],
    ["붙였다가 일뽢 일어나야", "붙였다가 일쯕 일어나야"],
    ["나 여?에요.", "나 여깄에요."],
    ["내 여?에요.", "내 여깄에요."],
  ],
  14: [["계통문(?通文)", "계통문(禊通文)"]],
  15: [["집구석 ?구석에서", "집구석 벜구석에서"]],
};

/** Whole lines that are not the novel: the transcriber's note where the hymn's full text is left out. */
const DROP_LINES = { 16: ["……(찬송가 전문 생략)……"] };

/**
 * All-Hanja glosses the author's text needs, each with the number of times it occurs in the book:
 * - 정말 is Denmark here (Baek's 'tour of Denmark' and the 'Danish gymnastics' of the morning drill),
 *   and without 丁抹 both read as the adverb 'really';
 * - in chapter 6 the characters themselves are the subject: the 尊 of '존경' drops out of Yeong-sin's
 *   salutation and 愛 takes its place ('높을존(尊)자가 떨어지고 그 대신으로 사랑애(愛)자가').
 */
const KEPT_GLOSSES = { "정말(丁抹)": 2, "높을존(尊)자": 1, "사랑애(愛)자": 1 };

/**
 * The letters the source sets as plain paragraphs, as [first paragraph, last paragraph] prefixes,
 * each starting exactly one paragraph; the ':'-indented letters of chapters 11–13 are found by their
 * indent. A letter is not in quotation marks, so a line break sets it off from the narration.
 */
const LETTERS = [
  ["그날 밤은 여간 실례를", "그날 밤은 여간 실례를"], // chapter 1: Yeong-sin's first letter
  ["……건강에는 자신이 있었건만,", "꼭 친히 뵙고 의논헐 일도"], // chapter 2: she asks to come to Hangok-ri
  ["무한한 감사와 가슴 벅찬", "그러면 부디부디 건강히"], // chapter 6, up to its sign-off (a block)
  ["사업이 첫째구, 연애는", "사업이 첫째구, 연애는"], // chapter 10: Dong-hwa's urgent letter
  ["무사히 퇴원하신 것을", "무사히 퇴원하신 것을"], // chapter 11: the reply's first paragraph (the rest is indented)
];

/** The children's alphabet lesson ("'가'자에 ㄱ허면 '각' 허구") and "ㄱ, ㄴ부터서" use bare jamo. */
const ALLOW_JAMO = "ㄱㄴ";

/**
 * Paragraphs that continue a speech left open in the paragraph before. The church's prayer in
 * chapter 13 runs over three paragraphs and, in this edition (and in OKHC), only the first opens it
 * and none closes it; these two are still the prayer. Each entry must start exactly one paragraph.
 */
const SPEECH_CONTINUES = ["주여! 그는 청춘입니다.", "주여! 오오, 사랑이 충만하신 주여!"];

/** The Korean passage cap (scripts/lib/languages.mjs: 0.75 × 650), counting added quotation marks. */
const HARD_MAX = scaled(650, "ko");
/** A joined paragraph's sentences stay under the cap with room for two added marks. */
const SENTENCE_MAX = HARD_MAX - 2;
/** groupProse's minKeep for Korean: no repaired passage may be shorter. */
const MIN_KEEP = scaled(40, "ko");
/** A passage under this many characters joins a neighbour, if the two fit within TINY_MERGE_MAX (groupProse's own merge cap). */
const TINY = 40;
const TINY_MERGE_MAX = scaled(320 + 80, "ko");
/** A repaired boundary is merged away, if the two passages fit within TINY_MERGE_MAX, rather than moved where it leaves a passage this short. */
const SCRAP = 60;
/** A quotation (or a run of quotations sharing one quotative) this long or shorter is never cut. */
const QUOTE_KEEP = scaled(320, "ko");

// Placeholders, all private-use (non-whitespace) code points, so the sentence splitter never splits
// a block and the chunker never trims or rewraps it. They are replaced before the passages leave.
/** A line break inside a block, or between a block and the lead-in or quotative glued to it. */
const NL = "\uE000";
/** A space inside a block line ('일하러 가세! 일하러 가!' must not split at '! '). */
const SP = "\uE001";
/** Protects a kept gloss through stripHanjaGlosses. */
const KEPT = "\uE002";

/** One subpage's wikitext → paragraphs (':' markers kept, BREAK for scene breaks), errata applied, glosses stripped. */
function subpageParagraphs(n, wikitext, kept) {
  let text = normalizeKo(cleanWikitext(wikitext, { indent: "keep" }));
  if (ERRATA[n]) text = applyErrata(text, ERRATA[n], `sangnoksu 제${n}장`);
  if (DROP_LINES[n]) text = dropLines(text, DROP_LINES[n], { label: `sangnoksu 제${n}장` });
  const glosses = Object.keys(KEPT_GLOSSES);
  glosses.forEach((gloss, i) => {
    kept[gloss] = (kept[gloss] ?? 0) + text.split(gloss).length - 1;
    text = text.replaceAll(gloss, `${KEPT}${i}${KEPT}`);
  });
  text = stripHanjaGlosses(text).replace(new RegExp(`${KEPT}(\\d+)${KEPT}`, "g"), (_, i) => glosses[Number(i)]);
  const sections = splitHeadings(text);
  if (sections.length !== 1 || sections[0].title) throw new Error(`sangnoksu 제${n}장: unexpected headings ${sections.map((s) => s.title).join(", ")}`);
  // One paragraph per line: the few single newlines in the source are paragraph breaks too.
  return paragraphs(sections[0].body, { wrap: "lines" });
}

/** The 14 chapters as { label, paragraphs }; merged subpages are separated by a scene break. */
function chapters(pages) {
  const kept = {};
  const result = CHAPTERS.map((chapter, i) => ({
    label: `제${i + 1}장 ${chapter.title}`,
    paragraphs: chapter.subpages.flatMap((n, j) => [...(j > 0 ? [BREAK] : []), ...subpageParagraphs(n, pages[n - 1].content, kept)]),
  }));
  for (const [gloss, expected] of Object.entries(KEPT_GLOSSES)) {
    if (kept[gloss] !== expected) throw new Error(`sangnoksu: the gloss ${gloss} occurs ${kept[gloss]} time(s), expected ${expected}`);
  }
  return result;
}

// ── Blocks: songs, verse, the receipt, the signboard, letter sign-offs ───────────────────────────

/** A ':'-indented line this short is a block line (a verse line, a song, a signature); longer ones are a letter's paragraphs. */
const BLOCK_LINE_MAX = 30;
/** A letter's date line ('××월 ××일', in chapter 6 not indented) and the sign-off lines that close a letter. */
const DATE_LINE = /^×+월 ×+일/;
const SIGN_OFF = /^(?:×+월 ×+일|당신의 )/;

/** Counts how often each LETTERS entry opens and closes a letter (each must do so exactly once in the book). */
function letterTracker() {
  const seen = LETTERS.map(() => ({ opened: 0, closed: 0 }));
  return {
    /** The LETTERS index whose letter this paragraph opens, or -1. */
    open(line) {
      const i = LETTERS.findIndex(([first]) => line.startsWith(first));
      if (i >= 0) seen[i].opened++;
      return i;
    },
    /** Whether this paragraph closes the letter LETTERS[i]. */
    close(i, line) {
      const closes = line.startsWith(LETTERS[i][1]);
      if (closes) seen[i].closed++;
      return closes;
    },
    check() {
      seen.forEach(({ opened, closed }, i) => {
        if (opened !== 1 || closed !== 1) throw new Error(`sangnoksu: the letter "${LETTERS[i][0]}" opens ${opened} and closes ${closed} time(s), expected 1`);
      });
    },
  };
}

/**
 * Chapter paragraphs → items: prose paragraphs ({ text, letter }), blocks ({ block: "verse" |
 * "signature", lines }) and BREAK. A run of consecutive block lines is one block. `letter` marks a
 * letter's paragraphs: a ':'-indented line too long for a block, or a paragraph of a LETTERS letter.
 */
function classify(paras, letters = letterTracker()) {
  const items = [];
  let letter = -1;
  for (const p of paras) {
    if (isBreak(p)) {
      if (letter >= 0) throw new Error(`sangnoksu: the letter "${LETTERS[letter][0]}" runs into a scene break`);
      items.push(BREAK);
      continue;
    }
    const indented = p.startsWith(":");
    const line = indented ? p.replace(/^:+\s*/, "") : p;
    const prev = items.at(-1);
    const blockLine = indented
      ? line.length <= BLOCK_LINE_MAX
      : DATE_LINE.test(line) || (prev?.block === "signature" && /올림$/.test(line) && line.length <= BLOCK_LINE_MAX);
    if (letter < 0) letter = letters.open(line);
    if (!blockLine) items.push({ text: line, letter: indented || letter >= 0 });
    else if (prev?.block) prev.lines.push(line);
    else items.push({ block: SIGN_OFF.test(line) ? "signature" : "verse", lines: [line] });
    if (letter >= 0 && letters.close(letter, line)) letter = -1;
  }
  if (letter >= 0) throw new Error(`sangnoksu: the letter "${LETTERS[letter][0]}" does not close in its chapter`);
  return items;
}

// The source sets each speech, thought, song or letter on its own line and finishes the sentence on
// the next one ('"…되었습니다."' / '하고 일장의 인사를 베푼 뒤에…'). Such a line opens with a quotative
// or a particle that can never start a Korean sentence, and is joined to the line before it.
const CONTINUATION =
  /^(?:하고는?|하구|하며|하면서도?|하는데|하는|하니까?|하더니|하다가|하던|하자|하여도|하여|하였다|하기까지는|하면|한다|할|해서|해가며|해보기도|했다|하곤|고|라고|이라고|라는|이라는|란|는|를|한마디[를가]|소리[와를가]|말만)(?![가-힣])|^한(?= (?:것|뒤|다음|후))/;
/** A quotative particle attaches to the closing quotation mark ('…했다."고', '…시급하다."는 것을'). */
const PARTICLE = /^(?:고|라고|이라고|라는|이라는|란|는|를)(?![가-힣])/;

/**
 * One scene's items → paragraphs for grouping: { text, letter, hardStart, hardEnd, endsLetter }.
 * - A continuation line joins the paragraph before it: after prose with a space (none for a particle
 *   after a closing quote), after a block with a line break.
 * - A block joins the paragraph before it with a line break when that paragraph is its lead-in (it
 *   does not end a sentence) or the letter a sign-off closes; otherwise it stands alone.
 * - hardStart / hardEnd: a block at the start / end, so the space that joins it to a neighbouring
 *   paragraph inside a passage becomes a line break. endsLetter: a sign-off ends the paragraph,
 *   and the passage ends there too. blockOnly: the paragraph is a block and nothing else.
 * - letter: the paragraph is part of a letter (a sign-off joins the letter it closes); where a
 *   letter meets the narration inside a passage, the joining space becomes a line break.
 * Nothing is joined when that would make a sentence too long to play.
 */
function joinParagraphs(items, splitSentences) {
  const fits = (text) => splitSentences(text).every((s) => s.length <= SENTENCE_MAX);
  const out = [];
  for (const item of items) {
    const prev = out.at(-1);
    if (item.block) {
      const text = item.lines.map((line) => line.replaceAll(" ", SP)).join(NL);
      const signature = item.block === "signature";
      if (prev && !prev.endsLetter && (signature || !endsSentence(prev.text)) && fits(`${prev.text}${NL}${text}`)) {
        Object.assign(prev, { text: `${prev.text}${NL}${text}`, hardEnd: true, endsLetter: signature });
      } else {
        out.push({ text, letter: false, hardStart: true, hardEnd: true, endsLetter: signature, blockOnly: true });
      }
      continue;
    }
    if (prev && !prev.endsLetter && CONTINUATION.test(item.text)) {
      const separator = prev.hardEnd ? NL : PARTICLE.test(item.text) && /["'”’」』]$/.test(prev.text) ? "" : " ";
      // The quotative after a block finishes the narration's sentence, not the letter's.
      if (!prev.blockOnly && prev.letter !== item.letter) throw new Error(`sangnoksu: "${item.text.slice(0, 30)}" continues across a letter's edge`);
      if (fits(`${prev.text}${separator}${item.text}`)) {
        Object.assign(prev, { text: `${prev.text}${separator}${item.text}`, letter: item.letter, hardEnd: false, blockOnly: false });
        continue;
      }
    }
    out.push({ text: item.text, letter: item.letter, hardStart: false, hardEnd: false, endsLetter: false });
  }
  return out;
}

/** Splits a scene's paragraphs after each letter sign-off, so that a passage ends there. */
function segments(paras) {
  const out = [[]];
  for (const p of paras) {
    out.at(-1).push(p);
    if (p.endsLetter) out.push([]);
  }
  return out.filter((segment) => segment.length > 0);
}

// ── Quotations ──────────────────────────────────────────────────────────────────────────────────

const SPEECH = '"';
const THOUGHT = "'";

/**
 * The chunker's straight-quote rule, for " (speech) and ' (thought): a mark opens at the start of a
 * paragraph, after a space or bracket, or after a dash when a letter follows; otherwise it closes.
 * For ', a " right before it counts as a space ("'항상…' inside a speech).
 */
function opens(text, i) {
  if (i === 0) return true;
  const prev = text[i] === THOUGHT && text[i - 1] === SPEECH ? " " : text[i - 1];
  return /[\s(\[\uE000\uE001]/.test(prev) || (/[—-]/.test(prev) && /[\p{L}\p{N}]/u.test(text[i + 1] ?? " "));
}

/**
 * Moves a stack of open quotations ({ mark, at }) over para[from, to). A closing mark closes the
 * innermost open quotation of its kind (and anything opened inside it); one with nothing to close is
 * reported to `unmatched`.
 */
function scanQuotes(para, from, to, stack, base, unmatched) {
  for (let i = from; i < to; i++) {
    const mark = para[i];
    if (mark !== SPEECH && mark !== THOUGHT) continue;
    if (opens(para, i)) stack.push({ mark, at: base + i });
    else {
      const j = stack.findLastIndex((q) => q.mark === mark);
      if (j >= 0) stack.length = j;
      else unmatched?.push(mark);
    }
  }
  return stack;
}

/**
 * Quotation state in one segment's text (its paragraphs joined by spaces). As in groupProse, each
 * paragraph starts outside any quotation, unless it closes one it never opened (then it starts
 * inside it) or continues the prayer (SPEECH_CONTINUES).
 */
function quoteModel(paras, continuing = []) {
  const starts = [];
  let offset = 0;
  for (const p of paras) {
    starts.push(offset);
    offset += p.length + 1;
  }
  const heads = paras.map((p, j) => {
    if (continuing[j]) return [{ mark: SPEECH, at: starts[j] }];
    const unmatched = [];
    scanQuotes(p, 0, p.length, [], starts[j], unmatched);
    return unmatched.reverse().map((mark) => ({ mark, at: starts[j] }));
  });
  /** The paragraph holding position pos (a joining space belongs to the paragraph before it). */
  const paraAt = (pos) => {
    let lo = 0;
    let hi = starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid] <= pos) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  };
  const stackIn = (j, pos) => scanQuotes(paras[j], 0, Math.min(pos - starts[j], paras[j].length), heads[j].map((q) => ({ ...q })), starts[j]);
  return {
    text: paras.join(" "),
    starts,
    /** [start, end] of each run of letter paragraphs (set by segmentPassages). */
    letters: [],
    /** Open quotations where a passage starting at pos begins. */
    startStack: (pos) => stackIn(paraAt(pos), pos),
    /** Open quotations where a passage ending at end (exclusive) ends. */
    endStack: (end) => stackIn(paraAt(end - 1), end),
    /**
     * Where the quotation `entry`, open at pos, closes (the closing mark's position), or -1. It may
     * close in a later paragraph when each paragraph in between starts inside it (a thought over two
     * paragraphs: "'내가 오기 전에는 … 셈이다." / "더구나 … 않느냐.' 하고 …").
     */
    closeOf(pos, entry) {
      let j = paraAt(pos);
      let stack = stackIn(j, pos);
      let from = pos - starts[j];
      let target = stack.findLast((q) => q.at === entry.at && q.mark === entry.mark);
      if (!target) return -1;
      for (;;) {
        const para = paras[j];
        for (let i = from; i < para.length; i++) {
          scanQuotes(para, i, i + 1, stack, starts[j]);
          if (!stack.includes(target)) return starts[j] + i;
        }
        // Open at the end of the paragraph: the next one carries it on if it starts inside the same quotations.
        const depth = stack.indexOf(target);
        const next = heads[j + 1];
        if (!next || next.length !== stack.length || next.some((q, d) => q.mark !== stack[d].mark)) return -1;
        j++;
        stack = next.map((q) => ({ ...q }));
        target = stack[depth];
        from = 0;
      }
    },
    /** Where the speech or thought whose closing mark is just before `end` opened, or -1. */
    openOf(end) {
      const j = paraAt(end - 1);
      const mark = paras[j][end - 1 - starts[j]];
      if (mark !== SPEECH && mark !== THOUGHT) return -1;
      const inside = stackIn(j, end - 1).filter((q) => q.mark === mark);
      const after = stackIn(j, end).filter((q) => q.mark === mark);
      return inside.length > after.length ? inside.at(-1).at : -1;
    },
  };
}

// ── Boundaries ─────────────────────────────────────────────────────────────────────────────────

/**
 * Why a passage may not start at `pos` (a sentence start), as { reason, cost }, or null. Depends only
 * on the text there. Worst first:
 * - "continuation" (5): the next passage opens with a quotative or particle;
 * - "lead-in" (4): the previous passage does not end a sentence ('…뒤적거리더니,'), or ends on a
 *   short quotation that a '-고,' clause runs into, before its main clause ('…앞장을 서고, "떵떵
 *   떵더꿍 떵기떵기 떵더꿍."' | '장구잡이는 뒤를 따른다.');
 * - "frame" (2): the previous passage ends on a quotation (speech or thought) and the next opens
 *   with more (at most QUOTE_KEEP characters) and then the quotative they all share ('"…?" | "…?"
 *   하고 말을 시킨다', "'…않을까.'" | "'아무튼 …' 하고 두세 번 돌쳐설까 하고 망설였다."), or (1.5,
 *   "attribution") the sentence that says who said them ('"반대요!" "…――"' | '"…!" 동화와 정득이가
 *   번차례로 일어서며 … 고함을 지른다.');
 * - "split quote" (1–2): a speech or thought of at most QUOTE_KEEP characters, in one paragraph or
 *   carried over several, is open across the boundary; the shorter it is, the worse. Longer ones
 *   (speeches, Yeong-sin's inner monologues) are cut where they must be, and get their marks closed
 *   and reopened;
 * - "split letter" (1–2): the same for a letter of at most QUOTE_KEEP characters (Dong-hwa's);
 * - "attribution" (1.5): the previous passage ends on a short speech (at most ATTRIBUTED_MAX
 *   characters) and the next opens with the sentence that says who said it, or how ('"…?" | 동혁은
 *   거듭 물었다.', '"얘, 저어기 우리 선생님 오신다." | 한 아이가 외치자, …', '"여보게 동혁이――" |
 *   귀에 익은 목소리가 등뒤에서 들렸다.'); or (1) on a speech
 *   of at most QUOTE_KEEP characters and the next opens with a short sentence that names its speaker
 *   ('"…" | 입바른 소리 잘 하는 동화의 대답이다.', '"…?" | 그 중에 … 아이가 발딱 일어나며 질문을
 *   한다.'). At cost 1 such a boundary is moved or merged away when it can be, but never moved into
 *   a speech instead.
 */
function badness(model, pos) {
  const why = quoteBadness(model, pos) ?? letterBadness(model, pos);
  if (why || model.text[pos - 2] !== SPEECH) return why;
  const open = model.openOf(pos - 1);
  const lead = leadOf(model.text, pos);
  if (open < 0 || !SPEECH_VERB.test(lead)) return null;
  const length = pos - 1 - open;
  if (length <= ATTRIBUTED_MAX) return { reason: "attribution", cost: 1.5 };
  const short = lead.length < ATTRIBUTION_SHORT && /[.!?]/.test(model.text[pos + lead.length] ?? "");
  return length <= QUOTE_KEEP && short ? { reason: "attribution", cost: 1 } : null;
}

/** A speech's attribution: the verbs (and nouns) of saying, asking, answering and shouting. */
const SPEECH_VERB = /물었|묻는|묻고|물으며|대답|질문|외치|외쳤|부르짖|고함|소리를 지르|목소리|중얼|말한다|말했|말하였|한마디|호통|꾸짖|달래|타이르|타일렀|군소리/;
const ATTRIBUTED_MAX = QUOTE_KEEP / 2;
/** A sentence this short that names the speaker stays with a speech of up to QUOTE_KEEP characters. */
const ATTRIBUTION_SHORT = 40;

/** "split letter": a boundary inside a letter short enough to keep whole (model.letters: [start, end] of each). */
function letterBadness(model, pos) {
  const span = model.letters.find(([start, end]) => start < pos && pos < end);
  return span && span[1] - span[0] <= QUOTE_KEEP ? { reason: "split letter", cost: 2 - (span[1] - span[0]) / QUOTE_KEEP } : null;
}

/** [start, end] of each run of letter paragraphs in a segment. */
function letterSpans(paras, starts) {
  const spans = [];
  paras.forEach((p, j) => {
    if (!p.letter) return;
    const end = starts[j] + p.text.length;
    if (spans.at(-1)?.[1] === starts[j] - 1) spans.at(-1)[1] = end;
    else spans.push([starts[j], end]);
  });
  return spans;
}

/**
 * A short quotation that a '-고,' or '-는데,' clause runs into, with the main clause still to come after
 * it: the sounds of the farmers' band ('…펄펄 날리는데, "깽무깽, …" | 상쇠잡이가 앞장을 서고, "떵떵 떵더꿍
 * 떵기떵기 떵더꿍." | 장구잡이는 뒤를 따른다.'). A quotative '하고,' / '허구,' does not count: what follows
 * it is a new quotation.
 */
const EMBEDDED_MAX = 40;
const CLAUSE_GO = /(?:(?<![하허])고|는데), $/;

/** badness without the attribution rule. */
function quoteBadness(model, pos) {
  const { text } = model;
  if (CONTINUATION.test(text.slice(pos, pos + 24))) return { reason: "continuation", cost: 5 };
  const before = text.slice(Math.max(0, pos - 13), pos - 1);
  if (!endsSentence(before)) return { reason: "lead-in", cost: 4 };
  const opened = model.openOf(pos - 1);
  if (opened >= 0 && pos - 1 - opened <= EMBEDDED_MAX && CLAUSE_GO.test(text.slice(Math.max(0, opened - 4), opened))) {
    return { reason: "lead-in", cost: 4 };
  }
  const start = model.startStack(pos);
  let shortest = Infinity;
  for (const quote of start) {
    const close = model.closeOf(pos, quote);
    if (close >= 0) shortest = Math.min(shortest, close - quote.at);
  }
  if (shortest < QUOTE_KEEP) return { reason: "split quote", cost: 2 - shortest / QUOTE_KEEP };
  if (start.length) return null;
  // A run of quotations (speeches or thoughts) only shares a quotative with the passage before when
  // that passage ends on one ("…와서는, '칩칩허게 …'" | "'아무튼 …' 하고 두세 번 돌쳐설까 …").
  if (!/["'][\s"']*$/.test(before)) return null;
  let i = pos;
  while ((text[i] === SPEECH || text[i] === THOUGHT) && (i === pos || text[i - 1] === " ")) {
    const close = model.closeOf(i + 1, { mark: text[i], at: i });
    if (close < 0 || close - pos >= QUOTE_KEEP) return null;
    i = close + 1;
    while (text[i] === " ") i++;
  }
  if (i === pos) return null;
  if (CONTINUATION.test(text.slice(i, i + 24))) return { reason: "frame", cost: 2 };
  return SPEECH_VERB.test(leadOf(text, i)) ? { reason: "attribution", cost: 1.5 } : null;
}

/** The narration that opens at pos, up to its first sentence end or quotation mark. */
const leadOf = (text, pos) => text.slice(pos, pos + 80).split(/[.!?…"']/)[0];

/** Where each sentence of the segment starts (the chunker's own sentence splitter), position 0 excluded. */
function sentenceStarts(paras, starts, splitSentences) {
  const out = [];
  paras.forEach((p, j) => {
    let cursor = 0;
    for (const sentence of splitSentences(p)) {
      const at = p.indexOf(sentence, cursor);
      if (at < 0) throw new Error(`sangnoksu: sentence not found in its paragraph: "${sentence.slice(0, 40)}"`);
      if (starts[j] + at > 0) out.push(starts[j] + at);
      cursor = at + sentence.length;
    }
  });
  return out;
}

/**
 * Measures for a segment's passages, given as `cuts` (each passage's start position; cuts[0] = 0;
 * a passage ends at the space before the next cut).
 */
function cutTools(model, cuts) {
  const bad = new Map();
  const badAt = (pos) => {
    if (!bad.has(pos)) bad.set(pos, badness(model, pos));
    return bad.get(pos);
  };
  return {
    badAt,
    cost: (pos) => badAt(pos)?.cost ?? 0,
    /** A passage's length on screen, with the quotation marks it gets at either end. */
    length: (a, z) => z - a + model.startStack(a).length + model.endStack(z).length,
    /** How many quotations are open where a passage starting at pos begins. */
    depth: (pos) => model.startStack(pos).length,
    endOf: (k) => (k + 1 < cuts.length ? cuts[k + 1] - 1 : model.text.length),
  };
}

/**
 * Repairs bad boundaries (see badness). For each, the nearest sentence start between the two
 * neighbouring boundaries that is not bad, no deeper inside quotations and leaves both passages
 * within MIN_KEEP and HARD_MAX takes its place, unless it leaves a passage under SCRAP characters
 * and the two fit within TINY_MERGE_MAX; failing that, the two passages merge if they fit;
 * failing that (a run of quotations and quotatives longer than a passage), the nearest such
 * sentence start that is not bad although deeper inside quotations (between two sentences of a
 * long speech, rather than after a lead-in that the speech completes: '…숟가락을 놓더니, | "허지만,
 * …'); failing that, the least bad such sentence start, if it is less bad. Returns the boundaries
 * left bad.
 */
function repairBoundaries(model, cuts, candidates) {
  const { badAt, cost, length, depth, endOf } = cutTools(model, cuts);
  for (let pass = 0; pass < 8; pass++) {
    let changed = false;
    for (let k = 1; k < cuts.length; k++) {
      const pos = cuts[k];
      if (!badAt(pos)) continue;
      const [a, z] = [cuts[k - 1], endOf(k)];
      const fitting = candidates
        .filter((q) => q > a && q < z && q !== pos)
        .filter((q) => q - 1 - a >= MIN_KEEP && z - q >= MIN_KEEP && length(a, q - 1) <= HARD_MAX && length(q, z) <= HARD_MAX)
        .sort((x, y) => Math.abs(x - pos) - Math.abs(y - pos) || x - y);
      const shallow = fitting.filter((q) => depth(q) <= depth(pos));
      const good = shallow.find((q) => !badAt(q));
      const deeper = fitting.find((q) => !badAt(q));
      const lessBad = shallow.filter((q) => cost(q) < cost(pos)).sort((x, y) => cost(x) - cost(y))[0];
      // A move that would leave a one-sentence scrap ('그것은 … 추억이었다.') gives way to a merge that stays short.
      const scrap = good !== undefined && Math.min(good - 1 - a, z - good) < SCRAP && length(a, z) <= TINY_MERGE_MAX;
      if (good !== undefined && !scrap) cuts[k] = good;
      else if (length(a, z) <= HARD_MAX) cuts.splice(k--, 1);
      else if (deeper !== undefined) cuts[k] = deeper;
      else if (lessBad !== undefined) cuts[k] = lessBad;
      else continue;
      changed = true;
    }
    if (!changed) break;
  }
  return cuts.slice(1).filter(badAt).map((pos) => `${badAt(pos).reason}: "${model.text.slice(Math.max(0, pos - 30), pos + 30)}"`);
}

/**
 * A song standing alone would be a passage of verse with nothing to place it by, so each passage
 * that is only a block (`blocks`: [start, end] of the standalone block paragraphs) takes a
 * neighbour's text: the last sentence of the passage before it ('…애향가를 부르기 시작한다.') or
 * the first of the passage after it ('이런 때 … 조운 씨의 시조 두 장을 … 읊었으리라.'), or a whole
 * neighbour; whichever makes the shortest passage without a bad boundary, a passage under MIN_KEEP
 * or over HARD_MAX, or another passage that is only a block.
 */
function attachBlocks(model, cuts, candidates, blocks) {
  const { badAt, length, endOf } = cutTools(model, cuts);
  const blockOnly = (a, z) => blocks.some(([s, e]) => s === a && e === z);
  for (let k = 0; k < cuts.length && cuts.length > 1; k++) {
    const [a, z] = [cuts[k], endOf(k)];
    if (!blockOnly(a, z)) continue;
    const options = [];
    if (k > 0) {
      const p = cuts[k - 1];
      options.push({ cuts: [k, 1], size: length(p, z) });
      const q = candidates.filter((c) => c > p && c < a).at(-1);
      if (q !== undefined && q - 1 - p >= MIN_KEEP && !badAt(q) && !blockOnly(p, q - 1)) options.push({ cuts: [k, 1, q], size: length(q, z) });
    }
    if (k + 1 < cuts.length) {
      const n = endOf(k + 1);
      options.push({ cuts: [k + 1, 1], size: length(a, n) });
      const q = candidates.find((c) => c > z + 1 && c < n);
      if (q !== undefined && n - q >= MIN_KEEP && !badAt(q) && !blockOnly(q, n)) options.push({ cuts: [k + 1, 1, q], size: length(a, q - 1) });
    }
    const best = options.filter((o) => o.size <= HARD_MAX).sort((x, y) => x.size - y.size)[0];
    if (best) cuts.splice(...best.cuts);
  }
  return cuts;
}

/** A passage under TINY characters joins the passage before it (or else after it) when the two fit in TINY_MERGE_MAX. */
function mergeTiny(model, cuts) {
  const { length, endOf } = cutTools(model, cuts);
  for (let k = 0; k < cuts.length && cuts.length > 1; k++) {
    if (endOf(k) - cuts[k] >= TINY) continue;
    if (k > 0 && length(cuts[k - 1], endOf(k)) <= TINY_MERGE_MAX) {
      cuts.splice(k, 1);
      k = Math.max(-1, k - 2);
    } else if (k + 1 < cuts.length && length(cuts[k], endOf(k + 1)) <= TINY_MERGE_MAX) {
      cuts.splice(k + 1, 1);
      k = Math.max(-1, k - 2);
    }
  }
  return cuts;
}

/**
 * groupProse closes a speech at the end of a passage and reopens it at the start of the next (and
 * between merged fragments). Those added marks are taken out again, so each passage is an exact
 * slice of the segment's text; returns each passage's start position.
 */
function passageStarts(passages, text) {
  let at = 0;
  return passages.map((passage) => {
    while (text[at] === " ") at++;
    const start = at;
    for (const ch of passage) {
      if (ch === text[at]) at++;
      else if (ch !== SPEECH) throw new Error(`sangnoksu: a passage does not follow the text at "${text.slice(at, at + 30)}"`);
    }
    if (at < text.length && text[at] !== " ") throw new Error(`sangnoksu: a passage ends mid-sentence at "${text.slice(at - 20, at + 20)}"`);
    return start;
  });
}

/**
 * What joins paragraph `a` to paragraph `b` inside a passage: a line break where a block meets the
 * prose or a letter meets the narration, else a space. A passage cut between them keeps it as its
 * joinBefore, so a later merge of the two reads the same.
 */
const seamOf = (a, b) => (a.hardEnd || b.hardStart || a.letter !== b.letter ? "\n" : " ");

/**
 * One segment's passages: grouped by the chunker, boundaries repaired, tiny passages merged, line
 * breaks restored, and the quotation marks of a speech or thought that runs past a passage's edge
 * closed at its end and reopened at the start of the next. Returns units { text, joinBefore }; the
 * first has no joinBefore.
 */
function segmentPassages(paras, helpers, report) {
  const { groupProse, splitSentences } = helpers;
  const model = quoteModel(paras.map((p) => p.text), paras.map((p) => p.continuesSpeech));
  const { text, starts } = model;
  model.letters = letterSpans(paras, starts);
  // A paragraph that leaves a quotation open which the next one does not continue (the end of the
  // prayer) ends the passage, where the quotation is closed.
  const open = starts.findIndex((s, j) => j + 1 < starts.length && model.endStack(s + paras[j].text.length).length !== model.startStack(starts[j + 1]).length);
  if (open >= 0) {
    const [first, ...rest] = segmentPassages(paras.slice(open + 1), helpers, report);
    return [...segmentPassages(paras.slice(0, open + 1), helpers, report), { ...first, joinBefore: seamOf(paras[open], paras[open + 1]) }, ...rest];
  }
  const dropped = [];
  const grouped = groupProse(paras.map((p) => p.text), { quoteStyle: "straight", onDrop: (t) => dropped.push(t) });
  // None is dropped today; a passage too long to play, or a fragment too short to keep that could
  // not merge, would be text missing from the book.
  if (dropped.length) throw new Error(`sangnoksu: groupProse dropped ${dropped.length} passage(s), e.g. "${dropped[0].slice(0, 60)}"`);
  const cuts = passageStarts(grouped, text);
  if (cuts[0] !== 0) throw new Error(`sangnoksu: the first passage does not start the segment "${text.slice(0, 30)}"`);
  const candidates = sentenceStarts(paras.map((p) => p.text), starts, splitSentences);
  report.left.push(...repairBoundaries(model, cuts, candidates));
  const blocks = paras.flatMap((p, j) => (p.blockOnly ? [[starts[j], starts[j] + p.text.length]] : []));
  attachBlocks(model, cuts, candidates, blocks);
  mergeTiny(model, cuts);
  // The joining space between two paragraphs becomes a line break where a block meets the prose and
  // where a letter meets the narration.
  const lineBreaks = new Set(starts.slice(1).filter((s, j) => seamOf(paras[j], paras[j + 1]) === "\n").map((s) => s - 1));
  return cuts.map((a, k) => {
    const z = k + 1 < cuts.length ? cuts[k + 1] - 1 : text.length;
    let body = "";
    for (let i = a; i < z; i++) body += lineBreaks.has(i) ? "\n" : text[i];
    body = body.replaceAll(NL, "\n").replaceAll(SP, " ");
    const open = model.startStack(a).map((q) => q.mark).join("");
    const close = model.endStack(z).map((q) => q.mark).reverse().join("");
    if (open || close) report.marked++;
    const passage = `${open}${body}${close}`;
    if (passage.length > HARD_MAX) throw new Error(`sangnoksu: passage over ${HARD_MAX} characters: "${passage.slice(0, 60)}"`);
    if (/[\uE000-\uF8FF]/.test(passage)) throw new Error(`sangnoksu: a placeholder leaked into "${passage.slice(0, 60)}"`);
    // Cut at the space before `a`, or at the line break it became; with the marks added at its edges, for a merge.
    return { text: passage, ...(k > 0 ? { joinBefore: lineBreaks.has(a - 1) ? "\n" : " " } : {}), ...(open ? { opens: open } : {}), ...(close ? { closes: close } : {}) };
  });
}

/** The book's passages, chapter by chapter, scene by scene; `report` collects what is worth logging. */
export function buildUnits(pages, helpers, report = { left: [], marked: 0 }) {
  const used = new Map(SPEECH_CONTINUES.map((start) => [start, 0]));
  const continues = (p) => {
    const start = SPEECH_CONTINUES.find((s) => p.startsWith(s));
    if (start) used.set(start, used.get(start) + 1);
    return start !== undefined;
  };
  const letters = letterTracker();
  const units = chapters(pages).flatMap(({ label, paragraphs: paras }) => {
    // The chapter's paragraph before each segment: across a sign-off, a segment's first passage is
    // joined to the text before it as the two paragraphs would be (seamOf). The first passage of each
    // scene after the first opens after a hard break (byScene), which no merge crosses.
    let last = null;
    return byScene(splitScenes(classify(paras, letters)), (scene) => {
      const joined = joinParagraphs(scene, helpers.splitSentences);
      for (const p of joined) p.continuesSpeech = continues(p.text);
      return segments(joined).flatMap((segment) => {
        const [first, ...rest] = segmentPassages(segment, helpers, report);
        const passages = [last ? { ...first, joinBefore: seamOf(last, segment[0]) } : first, ...rest];
        last = segment.at(-1);
        return passages.map((passage) => ({ section: label, ...passage }));
      });
    });
  });
  for (const [start, count] of used) if (count !== 1) throw new Error(`sangnoksu: SPEECH_CONTINUES "${start}" starts ${count} paragraphs, expected 1`);
  letters.check();
  return units;
}

export default {
  id: "sangnoksu",
  title: "상록수",
  englishTitle: "The Evergreen",
  language: "ko",
  author: "심훈",
  category: "novels",
  yearLabel: "1935–1936",
  description: "한곡리와 청석골에서 농촌 계몽에 젊음을 바친 박동혁과 채영신의 이야기.",
  books: [
    {
      title: "상록수",
      load: async (helpers) => {
        const batch = await wsBatch(helpers, { revids: REVIDS }, { name: "sangnoksu" });
        // Map pages by revid and check each is the subpage it should be (never trust response order).
        return REVIDS.map((revid, i) => {
          const page = batch.get(revid);
          const n = i + 1;
          if (page.title !== `상록수/제${n}장`) throw new Error(`sangnoksu: revid ${revid} is "${page.title}", expected 상록수/제${n}장`);
          if (templateParams(page.content, "머리말")?.부제 !== `제${n}장`) throw new Error(`sangnoksu: ${page.title} has an unexpected header`);
          return { n, revid, title: page.title, content: page.content };
        });
      },
      units: (pages, helpers) => {
        const report = { left: [], marked: 0 };
        const dropped = {};
        const units = keepPlayable(buildUnits(pages, helpers, report), {
          allowJamo: ALLOW_JAMO,
          onDrop: (_, reason) => (dropped[reason] = (dropped[reason] ?? 0) + 1),
        });
        const unplayable = Object.entries(dropped).map(([reason, n]) => `${n} ${reason}`).join(", ");
        // The boundaries left bad sit in runs of quotations and quotatives longer than a passage.
        const reasons = Object.groupBy(report.left, (line) => line.slice(0, line.indexOf(":")));
        const left = Object.entries(reasons).map(([reason, lines]) => `${lines.length} ${reason}`).join(", ");
        console.log(
          `sangnoksu: ${units.length} passages; 0 too long, ${unplayable ? `dropped ${unplayable}` : "0 unplayable"}; ` +
            `${report.marked} with added quotation marks; ${report.left.length} boundaries left in a long quotation run${left ? ` (${left})` : ""}`,
        );
        return units;
      },
    },
  ],
};

/** Internals, for tests and debugging. */
export const internals = { classify, joinParagraphs, segments, quoteModel, badness, sentenceStarts, chapters, CONTINUATION };

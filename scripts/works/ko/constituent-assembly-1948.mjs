// 제헌국회 헌법 제정 회의록: the plenary minutes of the Constituent National Assembly (제헌국회) from its
// opening on 1948-05-31, through the three readings of the constitution (6.23–7.12), to the election
// of the president and vice-president (7.20) and the inauguration (7.24). Fifteen sittings of the
// 1st session: 제1차, 제17–28차, 제33–34차.
//
// Source: the 국회사무처's Hangul edition of the minutes (한글 텍스트화본: the 國漢文 print of 1948 read into
// Hangul, with Arabic numerals and sentence punctuation, keeping the period's spelling: 읍니다, 하야, 되였),
// one HWP 5.0 file per sitting from 국회회의록 (record.assembly.go.kr/assembly/viewer/minutes/download/hwp.do
// ?id=<record>). The site's robots.txt disallows crawling, so the 15 files were downloaded once and
// are vendored, unchanged, in scripts/sources/constituent-assembly-1948/ (<sitting>.hwp, SITTINGS; the
// SHA-256 is checked on every build, and so is the sitting's number and date on the file's cover).
// Licence: statements made in the National Assembly are free to use (저작권법 제24조), and the record is
// a public work (제24조의2) posted under 공공누리 제1유형, which asks for the source to be shown: `credit`.
//
// Text: the body paragraphs of each file (scripts/works/ko/_hwp.mjs), from the opening '(상오 10시 개의)'
// to the closing '(하오 5시 산회)'. Left out:
// - the cover table (회의록 number, date, order of business, agenda) and the running heads '제1회－제17호':
//   they sit in controls, outside the body;
// - the agenda headings the edition sets between items ('1. 헌법안(제1독회)', listed in SITTINGS):
//   headings, not speech;
// - the 13 '(미발언 원고 등재)' blocks of 제20–21차 (UNSPOKEN): written texts that members handed in for the
//   record and never spoke (a turn whose speech is '(미발언 원고 등재)', and the rest of 서상일's turn after
//   '(이하 미발언 원고 등재)'), each up to the next turn;
// - the words of the inauguration song in 제34차 ('대통령 취임 축하가', 박종화 작, 현제명 작곡): a poem by a
//   writer who died in 1981, sung by a choir, not a statement in the Assembly; the stage directions
//   around it stay;
// - the edition's own notes on an unattributed reading, '(서상일 의원 또는 기록원)' (three times): the
//   article read after it stays, as a line of the turn before it, like the other articles read out;
// - the all-Hanja glosses the edition adds (단기(單記), 원수(元帥)), by the shared policy, except where the
//   character is what the speaker is talking about: 연(連) and 연(延) in 제28차, 콩태(太) in 제18차.
// Kept: everything said or read out in the chamber, including documents read into the record (reports,
// the draft constitution, letters and their signatures, lists), the stenographers' notes and stage
// directions ('(박수)', '(거수표결)', '(「옳소」 하는 이 있음)', '(이하 중복되므로 약, 전 발언 요지)') and the
// recorded times ('(하오 12시 휴게회)').
//
// Normalised: NFC, ◯ → ○ (the mark of the 1948 print), the half-width corner brackets ｢｣ → 「」, the
// one-dot leader ․ → ·, runs of spaces inside a line → one space. ERRATA fixes the edition's markup
// slips: two labels ('의장 이승만원', one without its two-space gap), a line break inside a sentence
// (제25차) and 38 quotations missing one of their marks. The edition marks characters it could not read
// with '/' ('일흔네 분으로 //하기로') and once '○'; they are shown as □ (ILLEGIBLE), which the record
// means, and their five passages stay.
//
// Layout: every paragraph of the edition starts a line of its own. A turn opens with its speaker's
// label as the edition prints it, after ○: '○부의장 김동원 제17차 회의 개회하겠읍니다.' A passage that
// continues a long turn has no label, as in the source. Passages are grouped by groupProse over turns
// (each turn, or recorded time, is one paragraph for it; the lines inside a turn are its sentences),
// so a passage ends at a sentence end, never on a stage direction, a heading or a signature, which run
// on into the next sentence; the period after an item number ('二. ', '1. ', '-. ', and inside a line
// '참고 1. 도별, 2. 추첨') never ends a sentence, so a number never ends a passage without its item.
// Nothing is dropped: a sentence too long for a passage (one in a speech, and the preamble as read in
// the first reading) is cut after a clause's comma (splitLong). Lists read out without punctuation stay
// whole, up to a card's 675 characters, so they end on the sentence after them. The rules read out in
// 제1차, longer still, are cut between items into two halves, the two passages over 488; the second ends
// on its last item ('十一. 폐회'), as the turn after it does not fit on its card. So the passages that end
// without a sentence end are that one and the 15 sittings' closing times.
//
// Labels: books are the stages (개원, 헌법안 제1독회, 제2독회, 제3독회, 정부 수립), sections the sittings
// ('제17차 (6월 23일)'). 제27차 (7.7) ends the second reading and opens the third, so its sitting is cut
// at the agenda heading '3. 헌법안(제3독회)' between the two books.

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ROOT } from "./_http.mjs";
import { hwpParagraphs } from "./_hwp.mjs";
import { applyErrata, keepPlayable, normalizeKo, stripHanjaGlosses } from "./_ko-text.mjs";
import { keepMarks } from "../../lib/chunker.mjs";
import { scaled } from "../../lib/languages.mjs";

const ID = "constituent-assembly-1948";
export const SOURCE_DIR = resolve(ROOT, "scripts/sources", ID);

/**
 * The 15 sittings: number (제N차), 국회회의록 record id, date (1948), SHA-256 of the vendored HWP, and the
 * agenda headings set in its body (normalised, as they are dropped).
 */
export const SITTINGS = [
  [1, 33142, 5, 31, "1d4e4293ae67eb95c3acb9a1a84bb43bdd466959737491296130ff74f94f7af8", ["1. 국회선거위원장인사의건", "2. 임시의장추천의건", "3. 국회임시준칙결정의건", "4. 의장·부의장선거", "5. 의장·부의장취임인사"]],
  [17, 16, 6, 23, "aadbd05c01b23b1466adb13af5ce979ba2a1e2258d05078c08cc00ce2d5aae50", ["1. 헌법기초위원회의보고및헌법안(제1독회)"]],
  [18, 17, 6, 26, "4c413a5db649e5d9fc7070e4d1c13f2ddf75ef72dc9ccdf96848ae357d5cb2e8", ["1. 전북지방수해조사및위문에관한건", "2. 헌법안(제1독회)"]],
  [19, 18, 6, 28, "023c4248d51e3cce7750e56cf01ddbc34df25ea2279fdc7d7ecf7b861d8099af", ["1. 보고사항", "2. 헌법안(제1독회)"]],
  [20, 19, 6, 29, "82cb57fb027ab9d2158253ba464c6245e2fc2e52f65f5666f5797655dce23a17", ["1. 헌법안(제1독회)"]],
  [21, 20, 6, 30, "51cd15eeeae42c766a834884de372c9b627e0c1ef670bb003ad650a69fef4864", ["1. 헌법안(제1독회)", "1. 미국무성「마-샬」씨가 소련「모로도푸」외상에게보낸건의서에관한보고", "2. 「유·엔」위원단국회심방인사"]],
  [22, 21, 7, 1, "b2b6d301628674149dfa707f75e2012ec45d7fe92cae9dc57bc74c7c4cac516b", ["1. 신문기사에관한보고", "2. 의사진행에관한건", "3. 헌법안(제2독회)"]],
  [23, 22, 7, 2, "5a7f0d9971bec2ebf25a91051461044ff579d69495dfe15a2a20d35baf352f70", ["1. 보고사항", "2. 헌법안(제2독회)"]],
  [24, 23, 7, 3, "eac4b1a0918e50f72bb964bec857e410b25fd023b32309558170dc52efe76376", ["1. 의원발언취소에관한건", "2. 의사진행에관한건", "3. 헌법안(제2독회)"]],
  [25, 24, 7, 5, "95ceae892c91507ce0e394b9847bb0fd9586c752c3d7cbfb6c6720fc1009ab32", ["1. 보고사항", "2. 헌법안(제2독회)"]],
  [26, 25, 7, 6, "204a3700d4fb158b27ad75666e7de5bc4fbf9a55bed403024e16470f7f1a87a4", ["1. 보고사항", "2. 헌법안(제2독회)"]],
  [27, 26, 7, 7, "4eac9d6b65fd29de69ee5f7af74ede5268bae86b31b86d3009f9ee6534c42480", ["1. 보고사항", "2. 헌법안(제2독회)", "3. 헌법안(제3독회)"]],
  [28, 27, 7, 12, "b0c05d6d63186b52b23d3b758d4ede1027c1f61f59ffdd0f170eab94e44f2498", ["1. 헌법안(제3독회)", "2. 정부조직법상정에관한건"]],
  [33, 32, 7, 20, "d6c16eb04e0bdcb63f3162a73ce0537df12e628a6d45a6bd5702598b3d21df28", ["1. 대통령·부통령선거", "2. 휴회에관한건"]],
  [34, 33, 7, 24, "2b4af416cb40bab947a6d0af8214d2e0f81031fa3a5e7e98dc98091c383da94b", []],
].map(([n, record, month, day, sha256, agenda]) => ({ n, record, month, day, sha256, agenda, file: `${String(n).padStart(2, "0")}.hwp` }));

const sitting = (n) => SITTINGS.find((s) => s.n === n);

/** Where 제27차 is cut between the second and the third reading. */
const THIRD_READING = "3. 헌법안(제3독회)";

/** The five books, by stage; each part is a sitting, or the part of one before or after a heading. */
export const BOOKS = [
  { title: "개원", parts: [{ n: 1 }] },
  { title: "헌법안 제1독회", parts: [17, 18, 19, 20, 21].map((n) => ({ n })) },
  { title: "헌법안 제2독회", parts: [...[22, 23, 24, 25, 26].map((n) => ({ n })), { n: 27, until: THIRD_READING }] },
  { title: "헌법안 제3독회", parts: [{ n: 27, from: THIRD_READING }, { n: 28 }] },
  { title: "정부 수립", parts: [{ n: 33 }, { n: 34 }] },
];

/** Citation label of a sitting: '제17차 (6월 23일)'. */
export const label = (s) => `제${s.n}차 (${s.month}월 ${s.day}일)`;

/**
 * The edition's slips, by sitting, applied to the normalised text (◯ is still the turn mark, two or
 * more spaces still part the label from the speech). Each must match exactly once (or `count` times).
 *
 * Most restore a quotation mark the edition dropped, where the other mark and the words make plain
 * where the quotation runs: an article read out ('제3조에 「대한민국의 … 정한다.」'), a question read
 * back to the chamber, a shout in a stage direction ('(「탈선이요.」 하는 이 있음)'). A quotation that
 * quotes another inside it keeps both ('「「비상사태」라는 것은 … 인정하느냐」'). Two marks with no
 * evident partner are removed instead (the end of the rules read out in 제1차, the opening of 서상일's
 * turn on 제2조 in 제22차).
 */
export const ERRATA = {
  1: [
    // The opening line has one space after its label, where every other turn has two.
    ["◯국회선거위원회사무총장 전규홍 지금부터", "◯국회선거위원회사무총장 전규홍  지금부터"],
    ["국회의사당에서 거행할 것」\n", "국회의사당에서 거행할 것\n"],
    ["  十. 만세삼창\n十一. 폐회", "  十. 만세삼창\n十一. 폐회」"],
  ],
  18: [
    // The 1948 print left the middle character of this name blank (○金 植議員, checked in the scan of the
    // print on Wikimedia Commons); the edition keeps the gap. One space stands for it, so the label parses.
    ["◯김  식  의원  제2장 8조의", "◯김 식 의원  제2장 8조의"],
    ["본 헌법 제3조에 대한민국의", "본 헌법 제3조에 「대한민국의"],
    ["신체의 자유를 갖는다고 다 열거해서", "신체의 자유를 갖는다」고 다 열거해서"],
    ["제34조에 국회 폐회중에", "제34조에 「국회 폐회중에"],
    ["반영시키는데 지장이 없는지, 이 점은", "반영시키는데 지장이 없는지」, 이 점은"],
  ],
  19: [
    ["김병회 의원께서 「비상사태」라는", "김병회 의원께서 「「비상사태」라는"],
    ["또한 같다 이것을 참고했는데", "또한 같다」 이것을 참고했는데"],
    ["반대 혹은 기권한 국무원도 책임을 질 것인가? 첫째로", "반대 혹은 기권한 국무원도 책임을 질 것인가?」 첫째로"],
    ["76조에는 법관은", "76조에는 「법관은"],
    ["볼 것 같으면 법률이 헌법에 위반되는", "볼 것 같으면 「법률이 헌법에 위반되는"],
    ["본조는……, 탄핵, 형벌", "본조는……, 「탄핵, 형벌"],
    ["제80조제1행은 대법원은", "제80조제1행은 「대법원은"],
    ["그 결정에 의하여 재판한다 했어요.", "그 결정에 의하여 재판한다」 했어요."],
    ["제80조4행에 헌법위원회는", "제80조4행에 「헌법위원회는"],
    ["제5조의 「개인의 자유가 모순되지", "제5조의 「개인의 자유」가 모순되지"],
    ["홍희종 의원으로부터 「대외무역은", "홍희종 의원으로부터 「「대외무역은"],
    ["이것을 설명하라 그랬는데", "이것을 설명하라」 그랬는데"],
    ["습용할 경우가 일어나지 않을까 이것은", "습용할 경우가 일어나지 않을까」 이것은"],
  ],
  21: [["침략 제국을 배숭한다는", "침략 제국을 배숭한다」는"]],
  22: [
    ["◯서상일 의원  「제2조에는 수정안", "◯서상일 의원  제2조에는 수정안"],
    ["「제3조 대한민국의 국민되는 요건은 법률로서 정한다.\n", "「제3조 대한민국의 국민되는 요건은 법률로서 정한다.」\n"],
  ],
  23: [
    ["제1 수정안에는 모든 국민은", "제1 수정안에는 「모든 국민은"],
    ["(옳읍니다.」 하는 이 있음)", "(「옳읍니다.」 하는 이 있음)"],
  ],
  24: [
    ["미국인이 말하는데 자기도", "미국인이 말하는데 「자기도"],
    ["단체교섭과 단체행동에 있어서 이러한", "단체교섭과 단체행동」에 있어서 이러한"],
  ],
  25: [
    ["◯의장 이승만원  이의없으면", "◯의장 이승만  이의없으면"],
    // A line break inside a sentence, where the paragraph runs on: '… 제한하자는 이 때에 우리로서는 …'.
    ["제한하자는 이\n때에 우리로서는", "제한하자는 이 때에 우리로서는"],
    // The edition's note on who read the article; the article stays as a line of the turn before.
    ["(발언자 서상일 의원 또는 기록원 ???)  「제25조", "  「제25조"],
    ["(탈선이요.」 하는 이 있음)", "(「탈선이요.」 하는 이 있음)"],
    ["(가부요.」 하는 이 있음)", "(「가부요.」 하는 이 있음)"],
    ["(「이의없읍니다.하는 이 있음)", "(「이의없읍니다.」하는 이 있음)"],
  ],
  26: [
    ["(서상일 의원 또는 기록원) 「제3절 행정 각부」", "  「제3절 행정 각부」"],
    ["(서상일 의원 또는 기록원) 「제93조", "  「제93조"],
    ["  제45조 대통령, 부통령, 국무총리", "  「제45조 대통령, 부통령, 국무총리"],
    ["(「이의없읍니다 하는 이 있음)", "(「이의없읍니다」 하는 이 있음)"],
    ["(「이의없소 하는 이 있음)", "(「이의없소」 하는 이 있음)"],
    ["13. 기타 국무총리 또는 국무위원의 제출하는 사항\n", "13. 기타 국무총리 또는 국무위원의 제출하는 사항」\n"],
    ["◯서상일 의원  제78조 법관의 임기는", "◯서상일 의원  「제78조 법관의 임기는"],
    ["있는 것 같이 농토는 농민에게 분배함을", "있는 것 같이 「농토는 농민에게 분배함을"],
    ["제94조 제2항에 정부는 심계원의", "제94조 제2항에 「정부는 심계원의"],
  ],
  27: [
    ["(아니에요.」 하는 이 있음)", "(「아니에요.」 하는 이 있음)"],
    ["고래의 폐습을 타파하여 그랬읍니다.", "고래의 폐습을 타파하여」 그랬읍니다."],
  ],
};

/** Characters the edition could not read, marked '/' (one per character) or once '○': shown as □. */
export const ILLEGIBLE = {
  19: [["「즉시」는 ○곳 금방", "「즉시」는 □곳 금방"]],
  20: [["일흔네 분으로 //하기로", "일흔네 분으로 □□하기로"]],
  22: [["수정안을 //하고서", "수정안을 □□하고서"]],
  25: [["헌법 / 조목에", "헌법 □ 조목에"]],
  27: [["글자가 /// 인쇄하게", "글자가 □□□ 인쇄하게"]],
};

/** Glosses kept, by sitting, with their counts: the character is what is talked about ('뻗칠 연(延)자'). */
export const KEPT_GLOSSES = {
  18: [["태(太)", 1]],
  28: [
    ["연(連)", 4],
    ["연(延)", 1],
  ],
};

/** How many '(미발언 원고 등재)' blocks each sitting has (13 in all). */
export const UNSPOKEN = { 20: 8, 21: 5 };

/** The inauguration song (제34차), from its title line to its last verse. */
const SONG = ["대통령 취임 축하가", "자자손손 억만년 기리 누리세"];

/** The opening record of a sitting: '(상오 10시 개의)', '(상오 10시20분 개의)'. */
const OPENING = /^\((?:상오|하오) \d+시(?:\d+분)? 개의\)$/;
/** A recorded time or event at the margin, outside any turn: '(하오 12시 휴게회)', '(투표개시 2시28분)'. */
const MARGIN_NOTE = /^\([^()]*\)$/;
/** The speaker labels the edition uses, word for word. */
const LABEL = new RegExp(
  "^(?:[가-힣]{2,4} 의원|김 식 의원|오세창씨|(?:임시의장|의장|부의장|사무총장|의사국장|사무국장|전문위원|기초위원|대통령|부통령|국회선거위원장|국회선거위원회사무총장) [가-힣]{2,4})$",
);

/** The vendored HWP of a sitting, checked against its SHA-256. */
export function readSitting(s) {
  const bytes = readFileSync(resolve(SOURCE_DIR, s.file));
  const digest = createHash("sha256").update(bytes).digest("hex");
  if (digest !== s.sha256) throw new Error(`${ID}: ${s.file} has SHA-256 ${digest}, expected ${s.sha256}`);
  return bytes;
}

/** Keeps `glosses` ([text, count]) through stripHanjaGlosses, checking how often each occurs. */
function stripGlosses(text, glosses) {
  let out = text;
  glosses.forEach(([gloss, count], i) => {
    const found = out.split(gloss).length - 1;
    if (found !== count) throw new Error(`${ID}: kept gloss ${gloss} found ${found} time(s), expected ${count}`);
    out = out.split(gloss).join(`\u0002${i}\u0002`);
  });
  out = stripHanjaGlosses(out);
  return out.replace(/\u0002(\d+)\u0002/g, (_, i) => glosses[Number(i)][0]);
}

/**
 * The cleaned lines of a sitting's body, from the opening record to the closing one (see the header):
 * cover and running heads, agenda headings, unspoken manuscripts and the song left out; normalised;
 * errata applied. Lines keep their indent, so turns ('◯…') and margin notes can be told apart.
 * Agenda headings stay as '§heading' lines, where partLines cuts a sitting.
 */
export function sittingLines(s, bytes) {
  const paragraphs = hwpParagraphs(bytes);
  // The cover (in a table) names the sitting and its date.
  const cover = paragraphs.filter((p) => p.depth > 0).map((p) => p.text.replace(/\s+/g, ""));
  if (!cover.includes(`第${s.n}號`) || !cover.some((t) => t.startsWith(`단기4281년${s.month}월${s.day}일`))) {
    throw new Error(`${ID}: ${s.file} is not 제${s.n}차 of ${s.month}/${s.day}`);
  }
  const body = paragraphs.filter((p) => p.depth === 0).map((p) => p.text);
  const start = body.findIndex((line) => OPENING.test(line.trim()));
  if (start < 0 || body.slice(0, start).some((line) => line.trim())) throw new Error(`${ID}: ${s.file}: no opening record before the text`);

  let text = body
    .slice(start)
    .map((line) => normalizeKo(line).replace(/｢/g, "「").replace(/｣/g, "」").replace(/․/g, "·").trimEnd())
    .join("\n");
  text = applyErrata(text, ERRATA[s.n] ?? [], `${ID} 제${s.n}차`);
  text = applyErrata(text, ILLEGIBLE[s.n] ?? [], `${ID} 제${s.n}차 illegible`);

  const lines = [];
  let skipping = false;
  let unspoken = 0;
  const agenda = new Set(s.agenda);
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    // An unspoken manuscript runs to the next turn or margin note.
    if (skipping && (line.startsWith("◯") || MARGIN_NOTE.test(line))) skipping = false;
    if (trimmed === "(이하 미발언 원고 등재)" || /^◯[가-힣 ]+ {2,}\(미발언 ?원고 등재\)$/.test(line)) {
      skipping = true;
      unspoken++;
    }
    if (skipping) continue;
    if (agenda.has(trimmed)) {
      agenda.delete(trimmed);
      // Kept as a marker for cutting a sitting between books; never text.
      lines.push(`§${trimmed}`);
      continue;
    }
    lines.push(line);
  }
  if (unspoken !== (UNSPOKEN[s.n] ?? 0)) throw new Error(`${ID}: 제${s.n}차 has ${unspoken} unspoken manuscript(s), expected ${UNSPOKEN[s.n] ?? 0}`);
  if (agenda.size) throw new Error(`${ID}: 제${s.n}차: agenda heading(s) not found: ${[...agenda].join(", ")}`);

  // The inauguration song's words.
  const songStart = lines.findIndex((line) => line.trim() === SONG[0]);
  if (s.n === 34) {
    const songEnd = lines.findIndex((line) => line.trim() === SONG[1]);
    if (songStart < 0 || songEnd < songStart) throw new Error(`${ID}: 제34차: the song is not where it was`);
    lines.splice(songStart, songEnd - songStart + 1);
  } else if (songStart >= 0) throw new Error(`${ID}: 제${s.n}차 has a song title line`);

  return stripGlosses(lines.join("\n"), KEPT_GLOSSES[s.n] ?? []).split("\n");
}

/**
 * The turns and margin notes of a run of cleaned lines: [{ label?, lines }]. A turn opens at
 * '◯label  speech' (two spaces or more); the lines after it (indented continuations, stage directions,
 * documents read out) are its lines until the next turn. A margin note ('(하오 2시 계속개의)') stands alone; lines after it that
 * open no turn continue the speaker's turn without a label.
 */
export function parseTurns(lines) {
  const blocks = [];
  let current = null;
  for (const raw of lines) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    if (raw.startsWith("◯")) {
      const m = /^◯(.+?)(?: {2,}(.*))?$/.exec(raw.trimEnd());
      const name = m[1].replace(/\s+/g, " ");
      if (!LABEL.test(name)) throw new Error(`${ID}: unknown speaker label "${name}" in "${raw.slice(0, 60)}"`);
      current = { label: name, lines: [] };
      const speech = (m[2] ?? "").replace(/\s+/g, " ").trim();
      current.lines.push(speech ? `○${name} ${speech}` : `○${name}`);
      blocks.push(current);
    } else if (!/^\s/.test(raw) && MARGIN_NOTE.test(line)) {
      blocks.push({ lines: [line] });
      current = null;
    } else {
      if (!current) {
        current = { lines: [] };
        blocks.push(current);
      }
      current.lines.push(line);
    }
  }
  return blocks;
}

// Each line of a turn is prefixed with LINE, so groupProse (which joins sentences with spaces) leaves a
// mark where the line began; marks inside a passage become line breaks.
const LINE = "\u0001";
// The space after an item number ('二. 집회한 의원은', '1. 국정의 기본적 계획', '-. 성명 류성갑') is held
// as GLUE while grouping, so the number's period never reads as a sentence end and a passage never ends
// on a number whose item is in the next. A number starts a line, opens a quotation ('「一. 국회의원은')
// or stands as a word inside a line ('참고 1. 도별, 2. 추첨').
const GLUE = "\u0003";
const ITEM = /(?<=^「?| )((?:[一二三四五六七八九十]{1,3}|\d{1,2}|[가나다라마바사아자차카타파하]|-)\.) /g;

/**
 * A sentence longer than LONG_SENTENCE, just under a card's usual 488 characters, is cut (splitLong); a list
 * read out (isList) stays whole up to LONG_LIST, a card's limit (900 × 0.75), so that it can end on the
 * sentence after it.
 */
export const LONG_SENTENCE = scaled(650, "ko") - 10;
export const LONG_LIST = scaled(900, "ko");
// Ends each piece splitLong cuts off, so that groupProse takes it for a sentence end and never joins the
// pieces again; it is removed from the passages.
const CUT = "\u0004…";
/** A list read out without punctuation: four lines or more, none of them running speech. */
const isList = (sentence) => sentence.split(LINE).length > 4 && sentence.split(LINE).every((line) => line.length <= 120);

/**
 * A turn's text, cut where a sentence is too long for a passage, at the point nearest the sentence's
 * middle. A list longer than LONG_LIST is cut at the start of a line, but never right after a heading
 * ('전문', '제2장 국회': a short unpunctuated line goes with what it heads). Any other sentence longer
 * than LONG_SENTENCE is cut after a comma that follows a connective ending ('공고히 하며, '), else after
 * any comma ('정치, 경제'): the passage then ends on a clause; failing commas, at a line start. Returns
 * the pieces, each but the last ending with CUT; joined with spaces they are the turn again.
 */
export function splitLong(text, splitSentences) {
  const sentences = splitSentences(text);
  const long = sentences.find((sentence) => sentence.length > (isList(sentence) ? LONG_LIST : LONG_SENTENCE));
  if (!long) return [text];
  const start = text.indexOf(long);
  const cuts = (re) => [...long.matchAll(re)].map((m) => m.index + m[0].length).filter((at) => at < long.length);
  const nearest = (points) => points.sort((a, b) => Math.abs(a - long.length / 2) - Math.abs(b - long.length / 2))[0];
  const heading = (at) => /(?:^|\u0001)[^\u0001.!?]{1,12} $/.test(long.slice(0, at));
  const clauses = cuts(/(?<=(?:며|고|서|데|면|니|나|지|여|야|만|도|게|어|아), )(?=\S)/g);
  const [lines, commas] = [nearest(cuts(/ (?=\u0001)/g).filter((at) => !heading(at))), nearest(clauses) ?? nearest(cuts(/, (?=\S)/g))];
  const at = isList(long) ? (lines ?? commas) : (commas ?? lines);
  if (at === undefined) return [text];
  const head = text.slice(0, start + at).trimEnd() + CUT;
  return [head, ...splitLong(text.slice(start + at), splitSentences)];
}

/**
 * Passages of one part of a sitting, from its blocks. groupProse may make a passage as long as a card
 * allows (hardMax 900 × 0.75): only lists run past its usual 488, as splitLong cut every long sentence.
 * Returns units { text, joinBefore, opens?, closes? }: a passage cut where a line starts follows the one before on a
 * new line when the two are merged, one cut inside a line follows it after a space.
 */
function groupTurns(blocks, { groupProse, splitSentences }, { onDrop }) {
  const turn = (block) => block.lines.map((line) => LINE + line.replace(ITEM, `$1${GLUE}`)).join(" ");
  const paragraphs = blocks.flatMap((block) => splitLong(turn(block), splitSentences));
  // A passage opens on a line, or on a quotation groupProse reopens ('「' + line); it keeps the marks groupProse added
  // at its edges, for a later merge (keepMarks).
  return groupProse(paragraphs, { quoteStyle: "corner", hardMax: 900, onDrop, marks: true }).map((passage, i) => {
    const text = passage.text.replace(/ ?\u0001/g, "\n").replace(/^(「?)\n/, "$1").split(GLUE).join(" ").split(CUT).join("");
    return { text, ...(i > 0 ? { joinBefore: /^「?\u0001/.test(passage.text) ? "\n" : " " } : {}), ...keepMarks(passage, text) };
  });
}

/**
 * The lines of one part of a sitting: all of it, or the lines before or after an agenda heading; the
 * headings themselves go.
 */
export function partLines(lines, part) {
  const at = part.from ?? part.until;
  const i = at ? lines.indexOf(`§${at}`) : -1;
  if (at && i < 0) throw new Error(`${ID}: 제${part.n}차 has no heading "${at}"`);
  const chosen = !at ? lines : part.from ? lines.slice(i + 1) : lines.slice(0, i);
  return chosen.filter((line) => !line.startsWith("§"));
}

export default {
  id: ID,
  title: "제헌국회 헌법 제정 회의록",
  englishTitle: "Minutes of the Constituent National Assembly: Making the 1948 Constitution",
  language: "ko",
  author: "제헌국회",
  category: "history-documents",
  yearLabel: "1948",
  description: "1948년 제헌국회의 개원부터 헌법안의 세 차례 독회와 통과, 초대 대통령 선출과 취임식까지 열다섯 차례 본회의의 회의록(국회사무처 한글본).",
  credit: { text: "국회회의록(국회사무처), 공공누리 제1유형", url: "https://record.assembly.go.kr" },
  joiner: "\n",
  books: BOOKS.map((book) => ({
    title: book.title,
    load: () => book.parts.map((part) => ({ part, bytes: readSitting(sitting(part.n)) })),
    units: (raw, helpers) => {
      const left = [];
      const units = raw.flatMap(({ part, bytes }) => {
        const s = sitting(part.n);
        const onDrop = (text) => left.push(`${label(s)}: too long (${text.length}): ${text.slice(0, 50)}`);
        const passages = groupTurns(parseTurns(partLines(sittingLines(s, bytes), part)), helpers, { onDrop });
        // □ marks a character the record could not read (ILLEGIBLE) and stays; anything else unplayable goes.
        const checked = passages.map(({ text, joinBefore, ...marks }) => ({ section: label(s), text: text.replace(/□/g, ""), passage: text, joinBefore, marks }));
        const kept = keepPlayable(checked, { onDrop: (unit, reason) => left.push(`${label(s)}: ${reason}: ${unit.passage.slice(0, 50)}`) });
        return kept.map(({ section, passage, joinBefore, marks }) => ({ section, text: passage, ...(joinBefore ? { joinBefore } : {}), ...marks }));
      });
      for (const line of left) console.warn(`${ID}: ${book.title}: left out ${line}`);
      return units;
    },
  })),
};

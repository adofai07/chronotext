// 이상 소설선 (Yi Sang, 1910–1937): thirteen works of fiction in publication order, from Korean
// Wikisource at pinned revisions (one api.php batch). Yi Sang died in 1937, so every text is public
// domain in Korea and the US; 12월 12일 (1930) also predates 1931.
//
// Left out on purpose (see the research plan): 공포의 기록 (likely a translation of Japanese
// manuscripts), 불행한 계승 (translated from Japanese, 1976) and 황소와 도깨비 (adapted by another hand).
//
// Cleanup, book by book, is declared in BOOKS below:
// - the {{머리말}} header, licence/주석/주해 tails, <ref> footnotes and wiki markup go (cleanWikitext)
// - 12월 12일 loses the editor's front copy of the preface ("== 서문 ==", with the note '- 12월 12일 제4회
//   시작부분'); the preface stays where the author put it, at the start of instalment 4
// - all-Hanja glosses go (the shared policy), except where the Hanja are the author's own text: the
//   letter numbers (第一信…) of 12월 12일, the homophone markers 산(生)다 / 말(言)이 / 사(生)는지 of 지주회시,
//   and in 종생기 the five characters the narrator is talking about (郤遺珊瑚), a date (三月三日) and the
//   closing pun 이상(以上) ("the end", read like the author's name 李箱); a few glosses the shared filter
//   cannot see (after a bracket or dash, or with Hangul inside) go through GLOSSES, and so do the two
//   kana glosses of 실화 (진따(ジンタ), 진동야(チンドン屋)), the same reading-plus-original form
// - the Chinese sentences of 지도의 암실 (離三茅閣路到北停車場…, 活胡同是死胡同…) follow the same policy
//   as every other gloss: the edition prints its Sino-Korean reading with the Hanja in brackets, and
//   the reading stays (이삼모각로도북정거장 좌황포차거). 휴업과 사정's 德不孤 必有隣 stays in Hanja only
//   because the source prints it bare, with no reading to keep
// - date stamps go: the instalment stamp in 12월 12일 and the dateline of its preface, and the
//   composition dates closing 지도의 암실, 종생기 and 환시기 (실화's "(12월 23일)" is the story's own
//   date, and stays with the sentence it closes)
// - wraps: Wikisource keeps 공유마당's hard line breaks. They fall between words (checked against the
//   OKHC copies), so they become spaces, except in 지도의 암실, which is set without word spaces and is
//   wrapped mid-word: its lines are joined with nothing
// - errata (ERRATA): exact, counted replacements for transcription slips the OKHC (공유마당) copy confirms,
//   and spaces that cut a word in two ("우 리", "선 생님")
// - dashes: the hyphens Wikisource types for the author's dash in 휴업과 사정 and 지팽이 역사 (OKHC ㅡ, ─)
//   become the ― of every other book (`hyphenDashes`)
// - patches (PATCHES): four runs the Wikisource transcriber skipped (eye-skip between repeated words)
//   are restored from the OKHC copy (gongu 9000976 휴업과 사정, 9000978 지팽이 역사); the build checks
//   that each restored run is in OKHC
// - structure: letter headings, and lines standing on their own (김유정's subheading '김유정 편', 동해's
//   주마가편), open what follows on a line of their own; signatures and sign-off lines
//   close their letter on lines of their own (the text after an unpunctuated sign-off starts a new
//   line), and a letter that begins after narration starts a new line; verses and the French sign
//   of 지도의 암실 keep their lines; a quotative verb on the next paragraph ("「…」" / 하며 …) stays
//   with its quotation; a short aside or quotation ('(…)', '‘…’', "'…'") is never cut at a
//   sentence end inside it; and as the chunker takes a dash for a sentence end, a short quotation
//   broken off on a dash at a paragraph end runs on into the next paragraph (joinDashQuotes), and so
//   do one thought that the next paragraph's clause completes and one quotation over three short
//   paragraphs (PARAGRAPH_JOINS)
// - quotations longer than a passage: groupProse closes them at the end of one passage and reopens
//   them at the start of the next (31 「」 in 12월 12일, 3 『』 in 지주회시, 10 " in 동해, 5 " in 실화),
//   never inside a passage. Straight single quotes and brackets are not closed so: S's letter in
//   종생기 ('…', four passages) and a 449-character aside in 12월 12일 ('(모든 사건이라는 …)', three)
//   open in one passage and close in a later one
//
// Scene breaks ({{문단 그림}}) end passages; no passage crosses one.
//
// Known gap: 지도의 암실, 휴업과 사정 and 지팽이 역사 are written in long unpunctuated runs, and some of
// those single sentences are longer than a passage may be (488 characters) with no punctuated sentence
// end inside. Where the author put a dash (―) inside one, SPLITS breaks it there at no cost, as
// check-book takes a dash for a clause end (four runs). Any other break leaves a passage ending
// mid-sentence, which check-book allows for only 0.5% of passages (8 of about 1620): two go to
// authorial endings (the C간호부 letter's sign-off '△△올림」' and 종생기's closing 이상(以上)) and five to
// SPLITS (the title event of 지팽이 역사, one 1184-character sentence in three passages; the landlady's
// water story there; two 지도의 암실 runs). The 0.2% of passages allowed over 488 go to `long`: the
// first letter of 12월 12일, and (kept whole, though they now fit a card) in 지팽이 역사 S's 453-character
// sentence about her bag and the last third of the title event. Two run-on sentences of 595 and 1030
// characters are still left out, with a 29-character fragment that cannot join a passage beside them
// (0.9% of the work's Hangul): 지도의 암실 keeps 88.9% of its Hangul and 휴업과 사정 94.1%.
// FINAL_ENDINGS_COMPLETE below keeps the 1030-character one once the shared rule allows.

import { BREAK, cleanWikitext, isBreak, paragraphs, splitHeadings, splitScenes, wsBatch } from "./_wikisource.mjs";
import { applyErrata, keepPlayable, normalizeKo, stripHanjaGlosses } from "./_ko-text.mjs";
import { byScene, keepBreaks, textsOf } from "../../lib/scenes.mjs";
import { okhcRecords } from "./_okhc.mjs";
import { scaled } from "../../lib/languages.mjs";

const BATCH_NAME = "yi-sang-fiction";
/** ○ (U+25CB), which the sources use for a blank or a lost character. */
const CIRCLE = String.fromCharCode(0x25cb);

// Off while check-book and src/data/books.test.ts count a Korean passage ending on an unpunctuated
// sentence-final form (…한다, …아닐까) as ending mid-sentence (they accept a dash, ―, since the
// chunker update). If that rule comes to accept such endings, set this to true: RUN_ON_SPLITS (below
// SPLITS) then breaks the run-ons at the author's own unpunctuated sentence ends, which kept all four
// then left out of 지도의 암실 (100% of its Hangul) and two of the three in 휴업과 사정 (94.1%), and restores
// the third eye-skip of 지팽이 역사 (PATCHES) in a paragraph broken at a clause end. Built with it at the
// earlier scale of 0.6 (checked): 1802 passages, 99.7% of the Hangul, the same 3 over 390, and 4 mid-sentence
// endings under a rule that also accepts …다/라/요/까/지 (the two title-event SPLITS, '△△올림」' and 이상(以上); 16
// under today's rule), so both budgets hold down to 1500 passages. Still left out then: 휴업과 사정's
// '잉크와펜…' (595), one sentence chained with connective endings, with no sentence end or dash inside.
// Re-check the switch whenever SPLITS change: each RUN_ON_SPLITS entry must still match exactly once.
const FINAL_ENDINGS_COMPLETE = false;

// ── Books ─────────────────────────────────────────────────────────────────────

// Citation labels (Korean, as the work is shown only in the Korean interface): a story's numbered
// parts by their bare numbers ("3"), 동해's parts by their own titles, and a story with no parts by
// its own title (the book title, which the citation then shows once).

/** A numbered part ("=== 3 ===", or 지주회시's ornaments as 1 and 2) is cited by its bare number. */
const part = (title) => {
  if (!/^\d+$/.test(title)) throw new Error(`unexpected part heading "${title}"`);
  return title;
};

const BOOKS = [
  {
    title: "12월 12일",
    revid: 419808, // 2026-01-19
    wikiErrata: [
      // The serial's closing mark ("The End"), not part of the narrative.
      ["\n''완(完)''\n", "\n"],
      // Date stamps: the instalment's composition stamp, mid-narrative, and the preface's dateline
      // (its signature stays and closes the preface).
      ["사실이었다.―(1930. 5. 於 義州通工事場)―", "사실이었다."],
      [`칼이다. 一九三${CIRCLE}. 四. 二十六 於 義州通工事場`, "칼이다."],
      // The C간호부 letter's sign-off: OKHC (9000975) reads '△△ 올림'; the 림 was dropped.
      ["C변명 △△올」", "C변명 △△올림」"],
    ],
    protect: ["편지(第一信)", "편지(二信)", "편지(三信)", "편지(四信)", "편지(五信)", "편지(六信)"],
    // The letter headings and the date line DECEMBER12 open what follows them.
    headings: /^(M에게 보내는 편지\((?:第一|[二三四五六])信\)|DECEMBER12)$/,
    // Signatures on lines of their own: the preface's (in its original place, at the start of
    // instalment 4) and the C간호부 letter's address and name.
    attach: [/^\(李 ○\)」$/, /^\S+통 \S+정목 \S+ C변명 \S+올림」$/],
    // Two letters are signed on the line of their last sentence (OKHC: '빌며. X 로부터.').
    signatures: [
      ["건강을 빌며.", "X로부터."],
      ["은근히 바라며.", "X로부터"],
    ],
    // The first letter is one unpunctuated run (…할 뿐일세 생전에…), 511 characters with its heading.
    long: ["M에게 보내는 편지(第一信)"],
    // The preface, which follows the sixth letter's sign-off ('평안히― X로부터……'), starts a new line.
    newLines: ["「나의 지난 날의 일은"],
    // The opening before part 1 ('== 본문 ==' in Wikisource, untitled in the serial) stands under the
    // story's title, and is cited by it.
    sections: (s) => (s.title === "서문" ? null : s.title === "본문" ? "12월 12일" : part(s.title)),
  },
  {
    title: "지도의 암실",
    revid: 221322, // 2021-06-25
    wrap: "none",
    jamoDash: true, // ㅡ typed as a dash: 리상ㅡ나는리상한우스운사람을아안다
    unspaced: true,
    // The composition date closing the story.
    wikiErrata: [["1932, 2, 13 (一九三二, 二, 十三)", ""]],
    // The zoo's French sign, three short lines of their own in both copies (the parrot's question
    // under its heading), which the unspaced join would run together ('ZOOLOGIQUECETTE', 'DEMONSIEUR').
    verses: [{ first: "JARDIN ZOOLOGIQUE", lines: 3, newLine: true }],
    // Two lines standing between paragraphs (their Hanja, with lost characters, go: see GLOSSES) open
    // the paragraph after them.
    headings: /^(?:소 파 노|니상나아거 이차 주심.)$/,
    // (The story's last paragraph, 406 characters, is broken at the author's dash: see SPLITS.)
    playable: { questionMarks: false },
  },
  {
    title: "휴업과 사정",
    revid: 221321,
    okhc: 9000976,
    // Every hyphen run is the author's dash (OKHC ㅡ): '대고 - 그것도', '두시-보산의', '좋다--에', '--- 『SS야 …』 ---'.
    hyphenDashes: { re: /-+/g, count: 15 },
    unspaced: true,
    // '…저렇게아름다움여. 하고보산은감탄하지…': the quotative opens a run-on that fits only with RUN_ON_SPLITS.
    unspacedQuotatives: FINAL_ENDINGS_COMPLETE,
    // A sijo (김종서's 삭풍은…) the author quotes as three lines of a <poem>.
    // Its lines continue the sentence before it ('나도개선가를부르면'), so it closes that paragraph.
    verses: [{ first: "삭풍은나무끝에불고 명월은눈위에찬데", lines: 3, attach: true }],
    playable: { questionMarks: false },
  },
  {
    title: "지팽이 역사",
    revid: 221324,
    okhc: 9000978,
    // The four spaced hyphens are the author's dash (OKHC ─): '맨처음에 보고 - 그래서', '서울살아도 - 서울사니까'.
    // '픽- 소리가' (the engine's hiss) stays.
    hyphenDashes: { re: /(?<= )-(?= )/g, count: 4 },
    // S's 453-character sentence about the bag her outlook on life travels in ('S의 그 인생관을 집어
    // 넣어 가지고 다니는 가방은 … 중지하는 모양입니다.'), clauses chained with no sentence end or dash
    // inside, and the last third of the title event (see SPLITS), a 435-character clause.
    long: ["S의 그 인생관을", "두 미인은 또 일시에"],
  },
  {
    title: "지주회시",
    revid: 221325,
    // The two {{문단 그림}} ornaments are the story's section marks 1 and 2.
    templates: () => {
      let n = 0;
      return { "문단 그림": () => `\n\n== ${++n} ==\n\n` };
    },
    protect: ["산(生)다", "말(言)이", "사(生)는지"],
    unspaced: true,
    // A quotative right after a quotation, unspaced ('꼭거미. 라고그는믿는다', '되더라? 하고망싯망싯').
    // (휴업과 사정 has one too, '아름다움여. 하고보산은…', but the run-on it opens is over the cap.)
    unspacedQuotatives: true,
    sections: (s) => part(s.title),
    playable: { questionMarks: false }, // '…먹었는가?그는' is the author's unspaced style
  },
  // ‘…’ outnumber “…” here, but they mark words (‘박제가 되어 버린 천재’를), not speech.
  { title: "날개", revid: 221326, quoteStyle: "curly" },
  {
    title: "봉별기",
    revid: 321170, // 2024-02-22
    sections: (s) => part(s.title),
  },
  {
    title: "동해",
    revid: 221319,
    // The six parts by their own titles, as the gloss filter leaves the headings (걸입반대(乞入反對) →
    // 걸입반대; 촉각 is 觸角 in OKHC). 'TEXT' is the author's own heading, in Latin letters; the edition's
    // reading '(원본)' after it goes like any gloss.
    // The display line 주마가편(走馬加鞭), on a line of its own in both copies, opens the line after it
    // ('이런 느낌이다.').
    headings: /^주마가편$/,
    sections: (s) => {
      const names = { 촉각: "촉각", "패배 시작": "패배 시작", 걸입반대: "걸입반대", 명시: "명시", "TEXT(원본)": "TEXT", 전질: "전질" };
      if (!Object.hasOwn(names, s.title)) throw new Error(`동해: unknown section "${s.title}"`);
      return names[s.title];
    },
  },
  {
    title: "종생기",
    revid: 424917, // 2026-04-11
    wikiErrata: [
      // The composition date and place closing the story.
      ["十一月二十日 동경(東京)서", ""],
      // Readings the edition's own Hanja contradict (確乎 확호, 不作 부작, 溫古 온고); OKHC (9000971) reads
      // them so. They are fixed here, next to the Hanja, before the glosses go.
      ["혹호(確乎)", "확호(確乎)"],
      ["불작(不作)", "부작(不作)"],
      ["오곤(溫古)", "온고(溫古)"],
      // The aside opened at '딸— (전기 치사한 소녀 운운은' closes here (OKHC: '매끽(賣喫)하여 버렸다.)').
      ["매끽(賣喫)하여 벌었다.", "매끽(賣喫)하여 버렸다.)"],
    ],
    // The last word is the pun 이상(以上), "the end", on the author's name: its Hanja stay.
    protect: ["극유산호(郤遺珊瑚)", "오늘(三月三日)", "일세. 이상(以上)"],
    // The sign-off lines of 정희's letter and S's, each closing its letter.
    attach: [/^만 19세 2개월을 맞이하는$/, /^정희 올림$/, /^이상 선생님 께$/, /^3월 3일 아침 S'$/],
    // 소녀's letter, after '속달 편지가 왔다. 소녀에게서다.', starts a new line.
    newLines: ["선생님! 어제 저녁 꿈에도"],
  },
  {
    title: "환시기",
    revid: 221331,
    wikiErrata: [["(2월 13일 미명)", ""]], // the composition date closing the story
    verses: [{ first: "태석에 좌우를 난변하는 천치 있더니", lines: 3 }], // the epigraph
  },
  {
    title: "실화",
    revid: 425710, // 2026-04-28
    sections: (s) => part(s.title),
  },
  { title: "단발", revid: 221332 },
  // Wikisource's page is 김유정론; the piece is titled 김유정, under the subtitle '소설체로 쓴 김유정론'.
  // Its subheading '김유정 편', on a line of its own in both copies (OKHC 9029294), opens what follows.
  { title: "김유정", revid: 221335, headings: /^김유정 편$/ },
];

// ── Errata (applied to the joined paragraphs of one book; each must match exactly once) ─────────

// Each correction is the OKHC (공유마당) reading of a spot where the Wikisource text has a non-word or a
// dropped or misplaced letter (휴업과 사정 and 지팽이 역사: gongu 9000976 and 9000978, which the build
// loads and checks every corrected run against, whitespace aside; the other books: the gongu record
// named at the entry, checked by script when the errata were written). The author's unspaced style and
// old spellings (여러갖, 휠씬, 투스브러쉬) are kept, and so are readings where the two copies differ but
// both make sense (환시기 '코를 풀며', OKHC '코를 골며'; 지팽이 역사 「튜럭 크레일」, OKHC '토롯코 레일').
const ERRATA = {
  "휴업과 사정": [
    ["보산과SS사람의", "보산과SS두사람의"],
    ["손아귀에꽉이고", "손아귀에꽉쥐이고"],
    ["그들창에서 군에띄는", "그들창에서 눈에띄는"],
    ["춤을끔직하게", "춤을큼직하게"],
    ["퍽완전만것으로", "퍽완전한것으로"],
    ["거의교모한사격", "거의교묘한사격"],
    ["가다듬어가지고중오와", "가다듬어가지고증오와"],
    ["거의춤이라근 체면", "거의춤이라는 체면"],
    ["보산에거맡겨서는", "보산에게맡겨서는"],
    ["여러가지글을샜다가", "여러가지글을썼다가"],
    ["누가보던지흑은", "누가보던지혹은"],
    ["모로는가모르는체하는가", "모르는가모르는체하는가"],
    ["그것을물이쳐야", "그것을물리쳐야"],
    ["반드스나의집마딩에대고", "반드시나의집마당에다대고"],
    ["여보대제이런창피를", "여보대체이런창피를"],
    ["샤람의심리를", "사람의심리를"],
    ["도야지만도문한사람이오", "도야지만도못한사람이오"],
    ["그렇다면오글부터라도", "그렇다면오늘부터라도"],
    ["대고왜앝지만않으면", "대고배앝지만않으면"],
    ["그만울고맡것이니까", "그만울고말것이니까"],
    ["싱글싱글웃는겆을", "싱글싱글웃는것을"],
    ["어찌할기을모르고", "어찌할길을모르고"],
    ["야단스럽게문짙러댄다", "야단스럽게문질러댄다"],
    ["시대가들아왔을때에", "시대가돌아왔을때에"],
    ["오늘외뇌가나쁜사람보다도휠찐더블행할", "오늘의뇌가나쁜사람보다도휠씬더불행할"],
    ["책을적얻몇권은읽어야할터이니l 그것도무지", "책을적어도몇권은읽어야할터이니 그것도도무지"],
    ["믿어오고있는거이었다", "믿어오고있는것이었다"],
    ["써놓은것이지건만", "써놓은것이건만"],
    ["건강지대에살고있는것과 조금고다름이없는", "건강지대에살고있는것과 조금도다름이없는"],
    ["그것은 견딜수없근일이다", "그것은 견딜수없는일이다"],
    ["보산은다시근SS의딸어린아이를", "보산은다시는SS의딸어린아이를"],
    ["가장신비로운런을보기나하듯이", "가장신비로운것을보기나하듯이"],
    ["흔연히기뻐하는것이었다 .", "흔연히기뻐하는것이었다."],
    ["너의그더러운행등을", "너의그더러운행동을"],
    ["보산아뇌는무엇이라고", "보산아너는무엇이라고"],
    ["한번리라도고려하여", "한번이라도고려하여"],
    ["모욕의념을이기지지못하여", "모욕의념을이기지못하여"],
    ["아마SS도저렇계밤을", "아마SS도저렇게밤을"],
    ["SS의블섭생으로", "SS의불섭생으로"],
    ["노래를부르고있근것이다", "노래를부르고있는것이다"],
    ["가글고 기일로 떨리고", "가늘고 기일고 떨리고"],
    ["오글은대체음력으로", "오늘은대체음력으로"],
    ["거의SS를닳았구나", "거의SS를닮았구나"],
    ["생각의l 앞을", "생각의 앞을"],
    ["아닌지도모르지란 그렇다고", "아닌지도모르지만 그렇다고"],
    ["불리우근노래가", "불리우는노래가"],
    ["일본야스기부시를에틀림없었다", "일본야스기부시에틀림없었다"],
    ["여러가지로생가하며", "여러가지로생각하며"],
    ["두거의밤동안을", "두개의밤동안을"],
    ["표정이내어길린간판이", "표정이내어걸린간판이"],
    ["하는얼글인가보다", "하는얼굴인가보다"],
    ["너는군이있거든", "너는눈이있거든"],
    ["매어달려거나 의어느하나이었다", "매어달려있거나 의어느하나이었다"],
    ["데룽데룽하는보산의보산의손이", "데룽데룽하는보산의손이"],
    ["공교스러운일에공교그러운일이", "공교스러운일에공교스러운일이"],
    ["행동을하는것만은 그만구겠다고", "행동을하는것만은 그만두겠다고"],
    ["지저분분히흉한것이었음에", "지저분히흉한것이었음에"],
    ["총살을하여버리라", "총살을하여버리리라"],
    ["그러면SS를보아라", "그러면SS들어보아라"], // as '보산아보산아들어보아라' in the same letter
    // Spaces that cut a word (OKHC has the word whole, or its own line wrap inside it).
    ["남편SS에게육박하리 라", "남편SS에게육박하리라"],
    ["하고들이대이 면뚱뚱보SS는", "하고들이대이면뚱뚱보SS는"],
    ["동시에춤배 앝는짓을", "동시에춤배앝는짓을"],
    ["돌아왔을때에 는 뇌가", "돌아왔을때에는 뇌가"],
    ["미연에막지않 았는가", "미연에막지않았는가"],
    ["세살먹 었는데", "세살먹었는데"],
    ["붉은고추가매 달려있었다", "붉은고추가매달려있었다"],
    ["저 것은분명히SS의", "저것은분명히SS의"],
    ["까치는영 영날아가지는", "까치는영영날아가지는"],
  ],
  // The Hwanghae line (OKHC 9000978: 황해선), which the build checks.
  "지팽이 역사": [["이 황새선이라는", "이 황해선이라는"]],
  // 12월 12일, 날개 and 실화 also have spaces inside a word (a particle or a syllable cut off: "염천 에",
  // "선 생님"), whose fixes only remove the space. In 실화 they are the 공유마당 file's mid-word line
  // wraps, which the Wikisource transcription turned into spaces (OKHC keeps them as wraps); in 12월 12일
  // OKHC has the words whole; a few ("영 양 부족", "아내 와", "강사 는") are in both copies.
  "12월 12일": [
    // Letters the transcription dropped or misread (OKHC 9000975, checked when these were written):
    // ㄲ of 까지 six times, 때, 밖, 에, 또 (twice), 따, 당, 키 and 시방. (OKHC skips '우려하고 자네는 나의
    // 죽음까지도' between the two 죽음까지도, but reads the one it keeps with ㄲ.)
    ["나! 오늘가지 나 역시", "나! 오늘까지 나 역시"],
    ["자네의 죽음가지도 우려하고", "자네의 죽음까지도 우려하고"],
    ["나를 미워할 때가지 줄기차게", "나를 미워할 때까지 줄기차게"],
    ["죽음의 출입구가지 다녀온", "죽음의 출입구까지 다녀온"],
    ["침묵이 끝가지 낑기우고", "침묵이 끝까지 낑기우고"],
    ["침묵이 어디가지라도 두", "침묵이 어디까지라도 두"],
    ["봄을 보았을 대, 지상에", "봄을 보았을 때, 지상에"],
    ["볼 수박에 없었을", "볼 수밖에 없었을"],
    ["병자가 병상 위세서 가끔", "병자가 병상 위에서 가끔"],
    ["나는 세 번째 도한 거의", "나는 세 번째 또한 거의"],
    ["믿으며 도한 자네가", "믿으며 또한 자네가"],
    ["즉 환경에 다라 형성", "즉 환경에 따라 형성"],
    ["돈이고 전단을 잡혀서이고", "돈이고 전당을 잡혀서이고"],
    ["자식 호강 못 시티는 생각만", "자식 호강 못 시키는 생각만"],
    ["「그래 시장 어떻게 해서", "「그래 시방 어떻게 해서"],
    // Two speeches closed with ’ instead of 」 (OKHC: '남의것-」', '좋지아니한가?」'): the first has no
    // opening ‘, and the second left its 「 open for groupProse to close and reopen.
    ["사회사업― 남의 것―’」", "사회사업― 남의 것―」"],
    ["좋지 아니한가?’", "좋지 아니한가?」"],
    // Spaces inside a word.
    ["C간호부의 말이 우 리 둘이서", "C간호부의 말이 우리 둘이서"],
    ["「이 염천 에 먹고", "「이 염천에 먹고"],
    ["위풍이 반자 를 울리며", "위풍이 반자를 울리며"],
    ["나무는 뜬숯 으로 되고", "나무는 뜬숯으로 되고"],
    ["사람의 음신 을 전하고", "사람의 음신을 전하고"],
    ["상당히 연조 도 있고", "상당히 연조도 있고"],
    ["하여 볼 까도 생각하였다", "하여 볼까도 생각하였다"],
    ["경조부박 한 생활", "경조부박한 생활"],
    ["그 몽몽 한 흑연", "그 몽몽한 흑연"],
    ["타기만만 한 폭죽", "타기만만한 폭죽"],
    ["곡직착종 된 곡성", "곡직착종된 곡성"],
    ["목쉬인 지경 노래 와 목도", "목쉬인 지경 노래와 목도"],
    ["장주의 꿈 과 같이", "장주의 꿈과 같이"],
    // Where the transcription dropped the brackets around a word (OKHC: 「크로드」도 … 「봐니스」도, as it
    // dropped them from 도어 in the next sentence) or the gloss before a particle (태허(太虛)가).
    ["책상을 덮어 쌌던 크로드 도 책상의 봐니스 도", "책상을 덮어 쌌던 크로드도 책상의 봐니스도"],
    ["무한대의 태허 가 있을", "무한대의 태허가 있을"],
  ],
  종생기: [
    // A parenthesis left from a lost gloss (소슬(蕭瑟)한; OKHC: '소혜(簫彗)한').
    ["자못 소슬(한 내", "자못 소슬한 내"],
    // OKHC (9000971): '일념(一念)아래이만큼', '호기(好機)가내앞으로'.
    ["일념 아래의만큼", "일념 아래 이만큼"],
    ["호기가 배 앞으로", "호기가 내 앞으로"],
  ],
  // OKHC (9000980): 죄다, 베제 (baiser, as 실화's 베제), 고물 (the edition left 古 unread).
  환시기: [
    ["다른 물건이 되다 바른쪽으루", "다른 물건이 죄다 바른쪽으루"],
    ["거리두 배제처럼", "거리두 베제처럼"],
    ["古물장사를", "고물장사를"],
  ],
  날개: [
    ["줄어들었다. 영 양 부족으로", "줄어들었다. 영양 부족으로"],
    ["내 이부자리 는 내 몸뚱이", "내 이부자리는 내 몸뚱이"],
    ["흐늑흐늑한 공기 에 다", "흐늑흐늑한 공기에 다"],
    ["가운데 여객들 은 그래도", "가운데 여객들은 그래도"],
    ["내 아내 와 의논하여야", "내 아내와 의논하여야"],
  ],
  실화: [
    ["C군이 범과 같 이 건강하니까", "C군이 범과 같이 건강하니까"],
    ["소녀는 내 일 학교에", "소녀는 내일 학교에"],
    ["그러나 C 군에게 물어", "그러나 C군에게 물어"],
    ["파르스레한가 를 아마", "파르스레한가를 아마"],
    ["강사 는 맹랑한", "강사는 맹랑한"],
    ["느끼고 그 리고 외쳤다", "느끼고 그리고 외쳤다"],
    ["곰보딱지 선 생님", "곰보딱지 선생님"],
    ["불쌍한 이 상 선생님", "불쌍한 이상 선생님"],
    ["다시 보지 않 아도", "다시 보지 않아도"],
    ["별로 유루없 이 다", "별로 유루없이 다"],
    ["사체 가 며칠 만이면 상하기", "사체가 며칠 만이면 상하기"],
    ["사체가 며 칠 만이면 썩기", "사체가 며칠 만이면 썩기"],
    ["상용영어 사 천 자라는", "상용영어 사천 자라는"],
    ["배고파할 수도 없 다", "배고파할 수도 없다"],
    ["이 네 사 람은", "이 네 사람은"],
    ["파먹어 들 어간다", "파먹어 들어간다"],
    ["십 전어치를 , 사가지고", "십 전어치를, 사가지고"],
    ["점잖기도 하다 마는", "점잖기도 하다마는"],
    ["코론타이의 누이동 생이시다", "코론타이의 누이동생이시다"],
    ["울어 버리 기로", "울어 버리기로"],
    ["기침하 면서", "기침하면서"],
    ["기다리고 있 습니다", "기다리고 있습니다"],
  ],
  김유정: [
    // The wrap fell inside a word, and the ellipsis after it slipped past the clause (OKHC:
    // '작정입니다……는 즉 거짓말이고,'); the "B" of "B군" slipped into the clause; a space before a full stop.
    ["작정입니다 는 즉 거짓말이고 …… ,", "작정입니다……는 즉 거짓말이고,"],
    ["군은 이건 또 언제 어디서 B 획득했는지", "B군은 이건 또 언제 어디서 획득했는지"],
    ["요란하다 . 1시나", "요란하다. 1시나"],
  ],
};

// Editors' glosses the shared filter leaves (it removes only all-Hanja brackets right after Hangul):
// after a closing bracket or a dash, with Hangul inside, or with a lost character (○) inside. Applied
// to the cleaned text of a book; each must match exactly once. Kept, as both copies have them inside
// the story: 이십 오도(25°) and the letter's omission marks (中略).
const GLOSSES = {
  "12월 12일": [
    ["외래의 자극(外來의 刺戟)", "외래의 자극"],
    ["「슬로우프」(傾斜)", "「슬로우프」"],
    ["피밑―(底) 없는", "피밑― 없는"],
    // The edition read only the first word of its gloss (靈과 靈): the words are 영과 영.
    ["영(靈과 靈)끼리만이", "영과 영끼리만이"],
  ],
  "지도의 암실": [
    // Chinese (你上那兒去 而且 做甚麼) after its Hangul reading; both copies lost the same characters.
    [`주심${CIRCLE} (${CIRCLE}上那兒去 而且 做甚${CIRCLE})`, `주심${CIRCLE}`],
    [`소 파 노 (笑 ${CIRCLE} 怒)`, "소 파 노"],
  ],
  // Kana after their Hangul reading, the form of every Hanja gloss (OKHC 9000981 has the readings only).
  실화: [
    ["진따(ジンタ)", "진따"],
    ["진동야(チンドン屋)", "진동야"],
  ],
};

// Passage breaks inside single sentences too long for one passage: [before, after, join = " "], where
// `${before}${join}${after}` must occur exactly once and becomes two paragraphs.
//
// At the author's dash (―), a clause boundary check-book accepts as a passage end, these cost nothing:
// - 지도의 암실: a 426-character run, after the aside '―그는밤은낮보다 … 좋았거니와―' (215 + 211), and
//   the story's last paragraph (406), at the clock's '넷―' (four ―), before the strokes it counts
//   out, '하나둘셋넷이렇게 …' (one two three four, like this) (214 + 193)
// - 지팽이 역사: S's 439-character account of her morning walk, at '맨처음에 보고 ―' (142 + 297), and
//   the landlady's 593-character story of the water, at '서울살아도 ―' (94 + 499, broken once more below)
//
// Every other break leaves a passage ending mid-sentence, which check-book allows for 0.5% of passages
// (the author's sentence ends without punctuation count too), so only these are broken:
// - 지팽이 역사: the title event, one 1184-character sentence (the stick falls through the floor), in
//   three passages of 360, 387 and 435 characters (the last in the book's `long`), at clause ends; and
//   the water story, at the clause end closing the landlady's account ('아주머니는 그러는지라')
// - 지도의 암실: a 626-character and a 496-character run, at sentence ends the author left unpunctuated
//   (as all of them)
// With these, the work has 7 mid-sentence endings (these five, '△△올림」' and 이상(以上)) and 1 passage
// over 488 (`long`) among the about 1620 it is cut into, within the 0.5% and 0.2% the checks allow of
// those (at least 1400 and 500), however many of them the reviews merge.
const SPLITS = {
  "지팽이 역사": [
    ["맨처음에 보고 ―", "그래서 무슨 기생이"],
    ["김상이 서울살아도 ―", "서울사니까 모르리라고"],
    ["아주머니는 그러는지라", "그것 참 수고가"],
    ["마조 싱그레 웃었더니", "그것이 대단히 실례"],
    ["소리를 질렀더니", "두 미인은 또 일시에"],
  ],
  "지도의 암실": [
    ["좋았거니와―", "그는엄격히걸으며도", ""],
    ["아무에게서도싫어하는것이다 넷―", "하나둘셋넷이렇게", ""],
    ["그런지잠은번쩍번쩍한다", "왜잠이아니오느냐"],
    ["불이꺼지자시작된다", "역시그렇구나오늘은"],
  ],
};

// Run-on sentence ends the author left unpunctuated, used when FINAL_ENDINGS_COMPLETE (see there).
const RUN_ON_SPLITS = {
  "지도의 암실": [
    ["버리지않을까를그는생각한다", "글자를저것처럼"], // 452 → 200 + 251
    ["시작하여버리는것이다", "그는무서움이"], // 432 → 200 + 231
    ["그는곧기이대인다", "오늘은나도화아나는"], // 1030 → 289 + 284 + 177 + 277
    ["커피이를마신다", "여자는싫다는소리를"],
    ["여자는우운다", "누가그여자에게"],
    ["얼른나오지않는다", "시계는여덟시"], // 414 → 258 + 155
  ],
  "휴업과 사정": [
    ["뚱뚱보SS가아닐까", "목소리가저만하면"], // 450 → 191 + 258
    ["그대로남아있을까", "보산의그림자는"], // 455 → 109 + 345
  ],
  // The paragraph the third eye-skip patch makes 392 characters long, at a clause end (246 + 146).
  "지팽이 역사": [["기다랗게 들어누니까", "부인이 한참 바깥양반을"]],
};
const splitsFor = (title) => [...(SPLITS[title] ?? []), ...(FINAL_ENDINGS_COMPLETE ? (RUN_ON_SPLITS[title] ?? []) : [])];

// Sentences that run on after a closing quotation with a verb that is not a quotative (joinQuotatives
// knows those): [before, after], where `${before} ${after}` must occur exactly once.
const JOINS = {
  동해: [["물경 부처.'", "주고 나왔다."]], // "나는 다시 내 필적을, 'P.M. 여섯시까지 … 물경 부처.' 주고 나왔다."
};

// Paragraphs that must not be grouped apart: [end of one, start of the next], which become one
// paragraph (a passage joins its paragraphs with a space, so the page reads the same).
const PARAGRAPH_JOINS = {
  // The source breaks a sentence after a dash the chunker would take for a sentence end: the
  // narrator's thought and the clause it opens, '…기다려 보자꾸나―' / '싶어서 나는 저녁이면 …'.
  환시기: [["어디 오나 안 오나 기다려 보자꾸나―", "싶어서 나는 저녁이면"]],
  // One quotation from 임이's text in three paragraphs ('"불장난을 못 하는 것과 … 안 하는 것입니다. /
  // 자각된 연애니까요. / 안 하는 경우에 … 사랑해 주시기 바랍니다."'). groupProse ends a passage where a
  // paragraph ends inside a quotation, closing it, and the short middle paragraph, merged back after
  // that closing mark, would read as the narrator's words; as one paragraph, the quotation is closed
  // and reopened only at passage edges.
  동해: [
    ["안 하는 것입니다.", "자각된 연애니까요."],
    ["자각된 연애니까요.", "안 하는 경우에"],
  ],
};

// Passages the Wikisource transcriber skipped (the eye jumped between two repeated words), restored
// from the OKHC copy: { before, insert, after, okhc }. `okhc` (default: insert), whitespace aside,
// must occur in the OKHC body. In 지팽이 역사 OKHC modernises the spelling (침, 뱉다 for 춤, 배앝다;
// 트렁크 for 「튜렁크」), so a restored run takes the Wikisource wording of the same words.
const PATCHES = {
  "휴업과 사정": [
    { before: "벌써심리적으로", insert: "는마신것과마찬가지가아니냐 사람에게는생리적으로보다도심리적으로", after: "위생이더필요한" },
  ],
  "지팽이 역사": [
    { before: "오정이란 말은 여관 주인 아주머니", insert: " 에누리", after: "가 틀림없읍니다.", okhc: "주인아주머니 에누리가 틀림없" },
    {
      before: "부채 하나를 들",
      insert: "었을 뿐인데 바깥어른은 뚱뚱한 「튜렁크」를 하나 낑낑 매어가면서 들",
      after: "고 들어왔습니다.",
      okhc: "었을 뿐인데 바깥어른은 뚱뚱한 트렁크를 하나 낑낑 매어가면서 들",
    },
    // A third skip makes its one-sentence paragraph 392 characters, over the passage cap at the earlier
    // scale of 0.6 (390), with no `long` slot left; a break there would take the last mid-sentence ending
    // and raise the passages that budget needs to 1600 (see SPLITS). It is restored only with FINAL_ENDINGS_COMPLETE, which
    // breaks that paragraph at a clause end (RUN_ON_SPLITS). The Wikisource text spells 드러눕다
    // '들어누니까' in the same sentence.
    ...(FINAL_ENDINGS_COMPLETE
      ? [
          {
            before: "부인이 한참 바깥양반",
            insert: "을 내려다보더니 들어누웠다는 것을 확실히 인정한 다음에 부인은 그 머리맡으로 앉아서 손수건을 먼지 터는 것처럼 흔들흔들하면서 바깥양반",
            after: " 얼굴에다 대이고",
            okhc: "을 내려다보더니 드러누웠다는 것을 확실히 인정한 다음에 부인은 그 머리맡으로 앉아서 손수건을 먼지 터는 것처럼 흔들흔들하면서 바깥양반",
          },
        ]
      : []),
    {
      before: "그리면서 춤을 한번 배앝아 보",
      insert: "이더니 나더러도 정말인가 거짓말인가 어디 춤을 한번 배앝아 보",
      after: "라고 그러길래",
      okhc: "뱉아보이더니 나더러도 정말인가 거짓말인가 어디 침을 한번 뱉아보라고",
    },
  ],
};

// ── Pipeline ──────────────────────────────────────────────────────────────────

const REVIDS = BOOKS.map((b) => b.revid);
const SECTION_SEP = "\n\n\u0002\n\n";

/** Shields author-written parenthesised Hanja from the gloss filter: a ZWSP after the "(" keeps the
 *  filter from matching (its gloss must be all Hanja), and is removed right after. */
function stripGlosses(text, protect = []) {
  let out = text;
  for (const p of protect) {
    const shielded = p.replace("(", "(\u200B");
    out = applyErrata(out, [[p, shielded, (out.split(p).length - 1) || 1]], "protect");
  }
  return stripHanjaGlosses(out).replace(/\u200B/g, "");
}

const squash = (s) => s.replace(/\s+/g, "");

// Markers that live only between cleaning and the finished passages (never in the output).
/** Inside a verse: a line break that paragraphs() must not join (U+2028 LINE SEPARATOR). */
const VERSE_LINE = String.fromCharCode(0x2028);
/** U+2063 INVISIBLE SEPARATOR: " " + NOSPLIT lets splitSentences see a boundary where the author put
 *  no space ('하였다.K는'); NOSPLIT + "\n" keeps a line break that would otherwise be a boundary. */
const NOSPLIT = String.fromCharCode(0x2063);
/** U+2064 INVISIBLE PLUS opening a paragraph: start it on a new line when a passage runs into it (a
 *  letter's heading, the prose after a verse). splitSentences trims, so a plain "\n" would be lost. */
const NEW_LINE = String.fromCharCode(0x2064);
/** Marks the end of a verse, so the paragraph after it gets NEW_LINE. */
const VERSE_END = String.fromCharCode(0x2062);
/** A paragraph without the markers, for matching. */
const plain = (text) => text.replace(new RegExp(`[${VERSE_END}${NOSPLIT}${NEW_LINE}]`, "g"), "");
const unmark = (text) =>
  text
    .replace(new RegExp(` ?${NOSPLIT}`, "g"), "")
    .replace(new RegExp(`^${NEW_LINE}`), "")
    .replace(new RegExp(` ?${NEW_LINE}`, "g"), "\n");

/** Joins a verse's lines (one per line or paragraph in the source) into one paragraph that keeps them;
 *  with `attach`, the verse also closes the paragraph before it, on lines of its own; with `newLine`,
 *  it starts a new line when a passage runs into it. */
function keepVerseLines(text, { first, lines, attach = false, newLine = false }, label) {
  const start = text.indexOf(first);
  if (start < 0 || text.indexOf(first, start + 1) >= 0) throw new Error(`${label}: verse "${first}" not found exactly once`);
  const rest = text.slice(start).split(/\n+/).slice(0, lines);
  const block = new RegExp((attach ? "\\n+" : "") + rest.map((l) => l.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\n+"));
  const opening = attach ? VERSE_LINE : newLine ? NEW_LINE : "";
  return text.replace(block, opening + rest.map((l) => l.trim()).join(VERSE_LINE) + VERSE_END);
}

/** The paragraph after a verse starts on a new line (after a scene break too, which a later merge may span). */
function afterVerses(paras) {
  let afterVerse = false;
  return paras.map((p) => {
    if (isBreak(p)) return p;
    const text = p.split(VERSE_END).join("");
    const marked = afterVerse ? NEW_LINE + text : text;
    afterVerse = p.endsWith(VERSE_END);
    return marked;
  });
}

/** A heading line inside the text (a letter's title) opens the paragraph after it, on lines of its own. */
function prefixHeadings(paras, re) {
  const out = [];
  for (let i = 0; i < paras.length; i++) {
    if (re.test(paras[i]) && i + 1 < paras.length && !isBreak(paras[i + 1])) {
      out.push(`${NEW_LINE}${paras[i]}\n${paras[i + 1]}`);
      i++;
    } else out.push(paras[i]);
  }
  return out;
}

/** Ends with terminal punctuation (as the chunker's endsSentence, which also takes a dash). */
const endsWithPunctuation = (text) => /[.!?…][\s'"’”」』)\]]*$/.test(plain(text).trim());

/**
 * A signature or sign-off line closes the paragraph before it, on its own line. The paragraph after an
 * unpunctuated sign-off ('정희 올림' / '이상 선생님 께') continues the passage, so it starts a new line
 * (after a scene break too, which a later merge may span).
 */
function attachLines(paras, patterns) {
  const out = [];
  let newLine = false;
  for (const p of paras) {
    if (patterns.some((re) => re.test(p)) && out.length && !isBreak(out.at(-1))) {
      out[out.length - 1] += `${NOSPLIT}\n${p}`;
      newLine = !endsWithPunctuation(p);
      continue;
    }
    out.push(newLine && !isBreak(p) && !p.startsWith(NEW_LINE) ? NEW_LINE + p : p);
    if (!isBreak(p)) newLine = false;
  }
  return out;
}

// A quotative verb after a quotation or question continues its sentence ("「…」" / 하며 …,
// '봄이 이렇게 왔군요.' 하고 …, …바지요? 하던 S에게서다).
const QUOTATIVE = "하고|하고는|하구|하구서|하며|하면서|하는|하니|하니까|하자|하던|하려던|하더니|하였다|했다|한다|해도|라고|이라고|라며|라는|이라는";
// A paragraph may also open with the particle that ends the sentence before it (종생기: '…다시
// 써먹는다.' / '는 줄로만 알았다가도…'), so it too joins that paragraph. In a book set without word
// spaces, the quotative may run straight into the next word ('라고그는믿는다').
const quotativeStart = (unspaced) => new RegExp(`^(?:${QUOTATIVE}|는|은)(?=[\\s,.!?…]|$${unspaced ? "|[가-힣]" : ""})`);
const beforeQuotative = (unspaced) => new RegExp(`([.!?…]+['"”’」』)]*) (?=(?:${QUOTATIVE})(?:[\\s,.!?…]|$${unspaced ? "|[가-힣]" : ""}))`, "g");

/** Keeps a quotation and its verb in one sentence: a paragraph opening with the verb joins the one
 *  before, and no sentence boundary is seen between them (splitSentences only knows ” 」 』 closers). */
function joinQuotatives(paras, unspaced = false) {
  const start = quotativeStart(unspaced);
  const before = beforeQuotative(unspaced);
  const out = [];
  for (const p of paras) {
    if (start.test(p) && out.length && !isBreak(out.at(-1))) out[out.length - 1] += `${NOSPLIT} ${p}`;
    else out.push(p);
  }
  return out.map((p) => (isBreak(p) ? p : p.replace(before, `$1${NOSPLIT} `)));
}

/** An aside or quotation up to this long stays in one passage (the longest such span here is 214). */
const ASIDE_MAX = 250;
/** A sentence end followed by a space, which splitSentences takes for a boundary. */
const SENTENCE_END = /([.!?…]+['"”’」』)\]]*) (?=\S)/g;

/**
 * Keeps a short aside or quotation inside one paragraph whole: '(나는 일시일각을 허송하지는 않는다. 나는
 * … 쥐어 짠다) 속달 편지가 왔다.' or "'작년에 났던 초목이 올해에도 또 돋으려누. 귀불귀란 무엇인가.'라는
 * 둥". groupProse protects only the section's main quotation style, so it would end a passage inside
 * these and open the next on a dangling ')' or "'". Straight single quotes pair up only in a paragraph
 * holding an even number of them (an odd one closes or opens a quotation across paragraphs).
 */
function protectAsides(p) {
  if (isBreak(p)) return p;
  const shield = (span) => (span.length > ASIDE_MAX ? span : span.replace(SENTENCE_END, `$1${NOSPLIT} `));
  const out = p.replace(/\([^()\n]*\)|‘[^‘’\n]*’/g, shield);
  return (out.match(/'/g) ?? []).length % 2 ? out : out.replace(/'[^'\n]*'/g, shield);
}

/** Where the one "(" a text leaves open is, or -1 (none, or more than one). */
function unclosedParen(text) {
  const open = [];
  for (let k = 0; k < text.length; k++) {
    if (text[k] === "(") open.push(k);
    else if (text[k] === ")") open.pop();
  }
  return open.length === 1 ? open[0] : -1;
}

/** Where the ")" closing the "(" at `start` is, or -1. */
function closingParen(text, start) {
  let depth = 0;
  for (let k = start; k < text.length; k++) {
    if (text[k] === "(") depth++;
    else if (text[k] === ")" && --depth === 0) return k;
  }
  return -1;
}

/**
 * An aside that runs over two or three paragraphs ('(그가 과연 … 침을 뱉는다.' / '그가 초조하면서도 …
 * 천대해 준다.)') becomes one paragraph when it is short, so protectAsides keeps it whole. (A passage
 * joins its paragraphs with a space, so nothing changes on the page.)
 */
function joinAsides(paras) {
  const out = [];
  for (let i = 0; i < paras.length; i++) {
    let p = paras[i];
    const start = isBreak(p) ? -1 : unclosedParen(p);
    if (start >= 0) {
      let joined = p;
      let j = i;
      while (unclosedParen(joined) >= 0 && j + 1 < paras.length && j - i < 2 && !isBreak(paras[j + 1])) joined += ` ${paras[++j]}`;
      const end = closingParen(joined, start);
      if (end >= 0 && end - start < ASIDE_MAX) {
        p = joined;
        i = j;
      }
    }
    out.push(p);
  }
  return out;
}

/**
 * A paragraph that breaks off on a dash inside a quotation it opens ('「아우야―T―' / '조카―업―네가
 * 업이지……」', '「가자― 가― … 올 필요도 없다―' / '사람은 살아야만 한다 ―…') runs on into the next
 * one: when the two are short, they become one paragraph, so no passage ends inside the cry (the
 * chunker takes a dash for a sentence end, and would close the quotation there and reopen it).
 */
function joinDashQuotes(paras) {
  const opens = (p) => ["「『“", "」』”"].map((set) => [...p].filter((ch) => set.includes(ch)).length);
  const out = [];
  for (const p of paras) {
    const last = out.at(-1);
    const [o, c] = last === undefined || isBreak(last) ? [0, 0] : opens(plain(last));
    if (o > c && /―\s*$/.test(plain(last)) && !isBreak(p) && last.length + 1 + p.length <= ASIDE_MAX) out[out.length - 1] = `${last} ${p}`;
    else out.push(p);
  }
  return out;
}

// A bracketed mark closing a sentence stays with it: a letter's omission mark ('속할까요! (中略)') and
// a date in the narration ('앉아서 나는 듣는다. (12월 23일)').
const TRAILING_MARK = /([.!?…]['"”’」』)]*) (\((?:中略|\d+월 \d+일)\))$/;

/** `${a} ${b}` → a, then b on a line of its own (a signature closing its letter's last sentence). */
const signatureLines = (pairs) => pairs.map(([a, b]) => [`${a} ${b}`, `${a}${NOSPLIT}\n${b}`]);
/** `${a} ${b}` → two paragraphs (a passage break inside an over-long sentence). */
const splitLines = (pairs) => pairs.map(([a, b, join = " "]) => [`${a}${join}${b}`, `${a}\n\n${b}`]);

// Quotatives that continue a sentence after '?' / '!' ('것이냐?고').
const RUNS_ON = /^(?:고|하고|하구|하며|하면서|하는|하니|하자|하던|하곤|하였|했|한다|라고|라는|란|며|는|은)/;

/** Marks sentence ends the author left unspaced ('하였다.K는', '사나요?옷감을') as boundaries. */
const markUnspacedSentences = (p) =>
  p.replace(/(?<=[가-힣])([.?!]+[」』”’]*)(?=[가-힣A-Z])/g, (m, punct, offset, whole) =>
    RUNS_ON.test(whole.slice(offset + m.length)) ? m : `${punct} ${NOSPLIT}`,
  );

/** Throws unless `text` (whitespace aside) occurs in the OKHC body. */
function inOkhc(text, okhcBody, label) {
  if (!squash(okhcBody).includes(squash(text))) throw new Error(`${label}: not confirmed by OKHC: ${text}`);
}

/** Inserts each skipped run between `before` and `after` (which must meet exactly once). */
function applyPatches(text, patches, okhcBody, label) {
  let out = text;
  for (const { before, insert, after, okhc = insert } of patches) {
    inOkhc(okhc, okhcBody, `${label} patch`);
    out = applyErrata(out, [[before + after, before + insert + after]], `${label} patch`);
  }
  return out;
}

/** [{ label, paragraphs }] for one book, cleaned and ready for grouping. */
export function bookSections(book, raw) {
  let wikitext = raw.page.content;
  if (book.wikiErrata) wikitext = applyErrata(wikitext, book.wikiErrata, `${book.title} wikitext`);
  let text = cleanWikitext(wikitext, book.templates ? { templates: book.templates() } : {});
  text = normalizeKo(text, { jamoDash: Boolean(book.jamoDash) });
  // The author's dash, which OKHC prints (─ in 지팽이 역사, ㅡ in 휴업과 사정) and Wikisource types as
  // hyphens ('맨처음에 보고 - 그래서', '까치가사는집 - 사람으로치면 - 이있는'), is the ― used everywhere
  // else; `hyphenDashes` says which hyphens, and how many there are (checked).
  if (book.hyphenDashes) {
    const { re, count } = book.hyphenDashes;
    const found = (text.match(re) ?? []).length;
    if (found !== count) throw new Error(`${book.title}: ${found} hyphens as dashes, expected ${count}`);
    text = text.replace(re, "―");
  }
  // Half-width corner brackets (｢기계｣ in 김유정) are the 「」 used everywhere else.
  text = text.replace(/｢/g, "「").replace(/｣/g, "」");
  text = stripGlosses(text, book.protect);
  if (GLOSSES[book.title]) text = applyErrata(text, GLOSSES[book.title], `${book.title} glosses`);
  for (const verse of book.verses ?? []) text = keepVerseLines(text, verse, book.title);
  const attach = book.attach ? [book.attach].flat() : [];
  const newLinesUsed = new Set();
  const sections = [];
  for (const s of splitHeadings(text)) {
    // A book without `sections` is one undivided text; otherwise every heading is mapped (null drops it).
    if ((s.level === 0) === Boolean(book.sections)) throw new Error(`${book.title}: unexpected ${s.level ? `heading "${s.title}"` : "text before the first heading"}`);
    const label = book.sections ? book.sections(s) : book.title;
    if (label === null) continue;
    let paras = afterVerses(paragraphs(s.body, { wrap: book.wrap ?? "space" }).map((p) => p.split(VERSE_LINE).join("\n")));
    paras = paras.map((p) => (isBreak(p) ? p : p.replace(TRAILING_MARK, `$1${NOSPLIT} $2`)));
    paras = joinQuotatives(paras, Boolean(book.unspacedQuotatives));
    if (book.headings) paras = prefixHeadings(paras, book.headings);
    if (attach.length) paras = attachLines(paras, attach);
    if (book.unspaced) paras = paras.map(markUnspacedSentences);
    paras = joinAsides(joinDashQuotes(paras)).map(protectAsides);
    // A letter, or the preface, that begins after other text starts a new line (`newLines`).
    for (const opening of book.newLines ?? []) {
      paras = paras.map((p) => (plain(p).startsWith(opening) && !p.startsWith(NEW_LINE) ? (newLinesUsed.add(opening), NEW_LINE + p) : p));
    }
    sections.push({ label, paragraphs: paras });
  }
  for (const [key, re] of [["headings", book.headings], ...attach.map((re) => ["attach", re])]) {
    if (re && !sections.some((s) => s.paragraphs.some((p) => plain(p).split("\n").some((line) => re.test(line))))) throw new Error(`${book.title}: ${key} ${re} matched nothing`);
  }
  for (const opening of book.newLines ?? []) if (!newLinesUsed.has(opening)) throw new Error(`${book.title}: newLines "${opening}" matched nothing`);
  // Errata, patches, signatures and splits run over the whole book, so each must match exactly once in it.
  let doc = sections.map((s) => s.paragraphs.join("\n\n")).join(SECTION_SEP);
  if (ERRATA[book.title]?.length) {
    if (book.okhc) for (const [, to] of ERRATA[book.title]) inOkhc(to, raw.okhc.body, `${book.title} errata`);
    doc = applyErrata(doc, ERRATA[book.title], book.title);
  }
  if (PATCHES[book.title]?.length) doc = applyPatches(doc, PATCHES[book.title], raw.okhc.body, book.title);
  if (book.signatures) doc = applyErrata(doc, signatureLines(book.signatures), `${book.title} signatures`);
  if (splitsFor(book.title).length) doc = applyErrata(doc, splitLines(splitsFor(book.title)), `${book.title} splits`);
  if (JOINS[book.title]) doc = applyErrata(doc, JOINS[book.title].map(([a, b]) => [`${a} ${b}`, `${a}${NOSPLIT} ${b}`]), `${book.title} joins`);
  if (PARAGRAPH_JOINS[book.title]) doc = applyErrata(doc, PARAGRAPH_JOINS[book.title].map(([a, b]) => [`${a}\n\n${b}`, `${a} ${b}`]), `${book.title} paragraph joins`);
  const bodies = doc.split(SECTION_SEP);
  if (bodies.length !== sections.length) throw new Error(`${book.title}: errata changed the sections`);
  return sections.map((s, i) => ({ label: s.label, paragraphs: bodies[i].split("\n\n").filter((p) => p.trim()) }));
}

async function loadBook(book, helpers) {
  const batch = await wsBatch(helpers, { revids: REVIDS }, { name: BATCH_NAME });
  const page = batch.get(book.revid);
  const okhc = book.okhc ? (await okhcRecords(helpers, [book.okhc])).get(book.okhc) : null;
  return { page, okhc };
}

/** The hard cap (English-scale, as groupProse takes it) for a paragraph listed in a book's `long`. */
const LONG_HARD_MAX = 900;
/** The usual Korean passage cap (groupProse's hardMax at Korean scale); a dropped text over it is over-long. */
const PASSAGE_MAX = scaled(650, "ko");

/**
 * groupProse over one scene. A paragraph listed in the book's `long` (by its opening words) is grouped
 * on its own with a higher cap (675 Korean characters, the check's ceiling): each is one unpunctuated
 * run-on sentence of 430 characters or more, with no punctuated boundary inside to split at, kept whole
 * as a passage of its own. The check allows 0.2% of passages over the usual 488, so only a few are listed.
 */
function groupScene(scene, groupProse, options, long, used) {
  const out = [];
  let run = [];
  const flush = () => {
    if (run.length) out.push(...groupProse(run, options));
    run = [];
  };
  for (const p of scene) {
    const i = long.findIndex((opening) => plain(p).startsWith(opening));
    if (i < 0) {
      run.push(p);
      continue;
    }
    used.add(i);
    flush();
    out.push(...groupProse([p], { ...options, hardMax: LONG_HARD_MAX }));
  }
  flush();
  return out;
}

/** How many letters and digits a text holds (grouping may add quotation marks, never words). */
const content = (text) => (unmark(text).match(/[\p{L}\p{N}]/gu) ?? []).length;

function unitsForBook(book, raw, { groupProse, detectQuoteStyle, renderUnits }) {
  const dropped = { long: [], fragments: [], unplayable: [], silent: [] };
  const long = book.long ?? [];
  const used = new Set();
  const units = bookSections(book, raw).flatMap(({ label, paragraphs: paras }) => {
    // As groupSceneUnits: one quotation style per section, and no passage crosses a scene break; the first
    // of each scene after the first opens after a hard break (byScene).
    const quoteStyle = book.quoteStyle ?? detectQuoteStyle(paras.filter((p) => !isBreak(p)).join(" "));
    // A passage cut where a verse, a letter's heading or the line after a verse starts keeps the line
    // break as its joinBefore (and one cut where the author left no space, none), for a later merge.
    const passages = byScene(splitScenes(paras), (scene) => {
      // groupProse reports both what is too long for a passage and a fragment too short to stand
      // alone that cannot join the passage before it.
      const reported = [];
      const onDrop = (text) => {
        reported.push(text);
        (unmark(text).length > PASSAGE_MAX ? dropped.long : dropped.fragments).push(text);
      };
      // Units with the marks groupProse added at their edges, which their cards keep for a later merge (renderUnits).
      const grouped = groupScene(scene, groupProse, { quoteStyle, onDrop, marks: true }, long, used);
      // A safety net: letters that went missing without a report.
      const sum = (texts) => texts.reduce((n, text) => n + content(text), 0);
      const lost = sum(scene) - sum(textsOf(grouped)) - sum(reported);
      if (lost > 0) dropped.silent.push(`${lost} letters in the scene opening "${plain(scene[0]).slice(0, 30)}"`);
      return grouped;
    });
    return keepBreaks(passages, renderUnits(passages, unmark)).map((unit) => ({ section: label, ...unit }));
  });
  if (used.size !== long.length) throw new Error(`${book.title}: a "long" paragraph was not found`);
  const kept = keepPlayable(units, { ...book.playable, onDrop: (unit, reason) => dropped.unplayable.push(`${reason}: ${unit.text.slice(0, 60)}`) });
  if (Object.values(dropped).some((list) => list.length)) {
    console.warn(
      `yi-sang-fiction/${book.title}: dropped ${dropped.long.length} over-long, ${dropped.fragments.length} short fragment(s), ${dropped.unplayable.length} unplayable passage(s)` +
        (dropped.silent.length ? `, and lost letters unreported in ${dropped.silent.length} scene(s)` : ""),
    );
    if (process.env.YI_SANG_DROPS) for (const d of dropped.long) console.warn(`  long [${d.length}]: ${d.slice(0, 50)}`);
    for (const d of dropped.fragments) console.warn(`  fragment: ${unmark(d)}`);
    for (const d of dropped.unplayable) console.warn(`  ${d}`);
    for (const d of dropped.silent) console.warn(`  lost: ${d}`);
  }
  return kept;
}

export { BOOKS, BREAK, isBreak };

export default {
  id: "yi-sang-fiction",
  title: "이상 소설선",
  englishTitle: "Wings and Other Fiction",
  language: "ko",
  author: "이상",
  category: "series-canons",
  yearLabel: "1930–1939",
  description: "유일한 장편 『12월 12일』에서 「지주회시」와 「날개」를 거쳐 「실화」와 「김유정」까지, 이상의 소설 열세 편.",
  books: BOOKS.map((book) => ({
    title: book.title,
    load: (helpers) => loadBook(book, helpers),
    units: (raw, helpers) => unitsForBook(book, raw, helpers),
  })),
};

// 김유정 단편선: twenty-four stories by Kim Yu-jeong (1908–1937), one book per story, in order of first
// publication (산골 나그네, 제일선 1933.3 … 연기, 창공 1937.3).
//
// Two sources (see scripts/works/ko/_*.mjs for the helpers):
// - Korean Wikisource, pinned by revid. Thirteen stories come straight from it. Their pages are a
//   modern-spelling edition; its editor's glosses are removed below, and a few transcription slips are
//   corrected against the 공유마당 (Korea Copyright Commission) text of the same story.
// - The OKHC mirror of 공유마당 for the eleven stories whose Wikisource copy is raw OCR or drops
//   sentences (금, 소낙비, 솥, 봄·봄, 아내, 심청, 이런 음악회, 야앵, 생의 반려, 정조, 연기). Those
//   records are hard-wrapped every ~45 characters with the spaces at the wraps lost, so each one is
//   re-paragraphed from its Wikisource twin, which also decides the spaces at the wraps
//   (respaceFromTwin, then settleSpacing below); the wording stays OKHC's, 1930s spellings included
//   (마즌쪽, 없드니, 않었든), and so does the spacing inside its lines, except in 소낙비.
//
// A quotation and the quotative verb after it ('“에그머니!” 하고 외마디를 질렀다') are kept in one
// passage (joinQuotatives), and so are a ‘…’ thought and a run of short cries inside one speech
// (protectSpeech). Each story is cited by its title; 산골 has a section for each of its five titled
// parts (산 / 마을 / 돌 / 물 / 길).
//
// Left out (see the research notes): 두포전 (chapters 7–10 by 현덕, death year unknown), 정분 (an early
// draft of 솥), the stories that exist only as raw OCR (옥토끼, 슬픈 이야기, 형, 애기), and 봄밤
// (여성, 1936.4): a sketch of about 540 syllables whose only source, the 공유마당 record gongu:9000406,
// is complete but garbled ('갑 하나카', '나각오는') with nothing to correct it against.

import { QUOTE_MARKS, keepMarks, quoteDepthAfter, seamBetween } from "../../lib/chunker.mjs";
import { scaled } from "../../lib/languages.mjs";
import { fetchRange } from "./_http.mjs";
import { OKHC_URL, okhcRecords, parseRecord } from "./_okhc.mjs";
import { alignChars, buildVocab, foldChar, respaceFromTwin, wrapDecision } from "./_align.mjs";
import { BREAK, cleanWikitext, isBreak, paragraphs, splitHeadings, wsBatch, wsGet } from "./_wikisource.mjs";
import { applyErrata, dropLines, keepPlayable, normalizeKo, splitScenes, stripHanjaGlosses } from "./_ko-text.mjs";
import { byScene } from "../../lib/scenes.mjs";

/**
 * U+2063 INVISIBLE SEPARATOR, put after the punctuation of a sentence that must not end there: at the
 * boundaries protectSpeech keeps, and before the '하곤' after unquoted words in 봄·봄 (the chunker
 * carries a sentence on through a quotative verb only after a closing quotation mark). splitSentences
 * then sees no sentence boundary there. Removed after grouping.
 */
const NOSPLIT = "⁣";
/** A line break kept inside a paragraph (가을's bill of sale and the line added to it): "\n" after grouping, which flattens "\n". */
const LINE_MARK = "\u001F";

/**
 * The stories, in order of first publication. `rev`: the Wikisource revision (the text itself, or the
 * twin that re-spaces an OKHC record); `okhc`: the 공유마당 record whose wording is used; `drop`: its
 * title and author lines; `baseErrata`: exact replacements on that record before it is re-spaced;
 * `spacing` and `minRatio`: see settleSpacing and respaceFromTwin; `errata`: exact replacements on the
 * story's paragraphs (joined by blank lines), each matching exactly once. `parts`: the titles of a
 * story's titled parts, one per scene, which are its section labels (a story without parts is cited
 * by its title); `long`: the opening words of a sentence over the usual cap, grouped on its own with
 * a higher one; `alone`: words found in one paragraph only, which is a passage of its own.
 */
export const STORIES = [
  {
    title: "산골 나그네",
    rev: 250691,
    errata: [
      // The modern edition's glosses (not in the 공유마당 text).
      ["감사나운(억세게 사나운)", "감사나운"],
      ["그잘냥한(알량한)", "그잘냥한"],
      // The modern edition's Arabic numerals, back to the words of the 공유마당 text.
      ["한 초롱에 50~60전", "한 초롱에 오륙십 전"],
      ["한 잔에 5전", "한 잔에 오 전"],
      ["마수거리가 85전, 외상이 2원 각수다. 현금 85전", "마수거리가 팔십오 전, 외상이 이 원 각수다. 현금 팔십오 전"],
      ["40리 길이나", "사십 리 길이나"],
      ["선채금 30원을", "선채금 삼십 원을"],
      ["남의 돈 3원과 집의 돈 5원으로", "남의 돈 삼 원과 집의 돈 오 원으로"],
      ["단지 2원 - 잔치에", "단지 이 원 ― 잔치에"],
      ["30원이란 입내도", "삼십 원이란 입내도"],
      ["돈 2원은 은비녀", "돈 이 원은 은비녀"],
      ["29년 만에", "이십구 년 만에"],
      ["약 10리를", "약 십 리를"],
      ["한 5마장", "한 오 마장"],
      ["10분 가량", "십 분 가량"],
      // Its hyphens for the author's dashes, and a lost space.
      [" - ", " ― ", 3],
      ["잡아끈다.병들은", "잡아끈다. 병들은"],
      // Slips of the edition: a split-off word ('역시 들지'), a wrong particle ('돌아온 것은') and its
      // angle brackets round a song's name ('아리랑 찾는 놈에'), all as in the 공유마당 text.
      ["술군은 역시들지 않는다", "술군은 역시 들지 않는다"],
      ["집에 돌아온 것인 이럭저럭", "집에 돌아온 것은 이럭저럭"],
      ["〈아리랑〉찾는 놈에", "아리랑 찾는 놈에"],
      // Misread syllables ('궃', '모샇나'); the 공유마당 text has '곰상궂게', '소리는 못하나 보다'.
      ["이런 의미를 곰살궃게", "이런 의미를 곰살궂게"],
      ["소리는 모샇나보다", "소리는 못하나 보다"],
    ],
  },
  {
    title: "총각과 맹꽁이",
    rev: 323122,
    // A Hanja gloss written straight after the word.
    errata: [["선채先綵를", "선채를"]],
  },
  {
    title: "소낙비",
    rev: 250697,
    okhc: 9000409,
    drop: ["소낙비", "김유정", "출전:조선일보"],
    // A closing quotation mark set after the space ('가봐 ―― "그는'; the twin closes it after '가봐').
    baseErrata: [['얼른 빗고 가봐 ―― "그는', '얼른 빗고 가봐――" 그는']],
    // The record opens its six single quotations with a straight ' and closes them with a curly ’.
    baseFix: (text) => text.replace(/'/g, "‘"),
    // Where the twin's spacing is wrong, the record's (one word in the record unless noted).
    errata: [
      ["죄나 진 듯이어색하였다", "죄나 진 듯이 어색하였다"],
      ["자기에게 함 정을 두고서", "자기에게 함정을 두고서"],
      ["아주 금 방석에", "아주 금방석에"],
      ["빗방울이 배춧 잎에", "빗방울이 배춧잎에"],
      ["너, 열 아홉이라지?", "너, 열아홉이라지?"],
      ["삼 사 십 원 따서", "삼사십 원 따서"],
      ["골 바람은 지날", "골바람은 지날"],
      ["석윳 불은 없어", "석윳불은 없어"],
      ["등걸 잠에 익달한", "등걸잠에 익달한"],
      ["\"병 나, 방에", "\"병나, 방에"],
    ],
  },
  {
    title: "금 따는 콩밭",
    rev: 354124,
    // A hyphen for the author's dash.
    errata: [["장리를 놓는다 - 그런데", "장리를 놓는다 ― 그런데"]],
  },
  { title: "노다지", rev: 115694 },
  {
    // The Wikisource page (rev 466810) is uncorrected OCR ('풍풍 뚤ㅇㅎ어진 방문', '떨아지낟'), so the
    // 공유마당 text is used, as for the other ten OKHC stories; the page only places the paragraphs.
    title: "금",
    rev: 466810,
    okhc: 9000395,
    drop: ["금"],
    spacing: "base",
    // A doubled syllable of the record (Wikisource: '혼자 먹고 달아날 장번인 듯').
    baseErrata: [["달아날 장번인인 듯", "달아날 장번인 듯"]],
  },
  {
    title: "떡",
    rev: 120356,
    errata: [
      // The modern edition's glosses (none is in the 공유마당 text; '호주(好酒)' goes with the Hanja glosses).
      ["신청부(사소한 일에는 신경을 쓰지 않는 사람)", "신청부"],
      ["난상부른가(나은 성 싶은가)", "난상부른가"],
      ["비대발괄(하소연하여 간절히 청함)", "비대발괄"],
      ["됭(됭 똥)", "됭"],
      ["하기(겨를)", "하기"],
      ["모두(모로)", "모두"],
      ["가진반(골고루 갖춤)", "가진반"],
      ["시래기(말린 무청)", "시래기"],
      ["대선(바짝 가까이 다가가다)", "대선"],
      ["주악(찹쌀가루에 대추를 섞어 꿀에 반죽하여 소를 넣고 송편과 같게 빚어서 기름에 지진 떡)", "주악"],
      ["복고개(보꾹. 지붕과 천정 사이의 빈 공간)", "복고개"],
      ["지우질(목수질)", "지우질"],
      // Transcription slips, checked against the 공유마당 text: a doubled word, a garbled repeat
      // ('몇 번 몇 번 당부를'), a repeat lost by haplography ('그러나 그러나') and a dropped sentence.
      ["찬장 앞으로 가더니 가더니", "찬장 앞으로 가더니"],
      ["일어나 앚아서는", "일어나 앉아서는"],
      ["몇 번 먼 당부를", "몇 번 몇 번 당부를"],
      ["제법 나왔으나 그러나 뚝", "제법 나왔으나 그러나 그러나 뚝"],
      ["손까지 싸늘하고 핏기는 멎었다. 내가", "손까지 싸늘하고 핏기는 멎었다. 시방 생각하면 이때 죽었을 걸 혹 사관으로 살았는지도 모른다. 내가"],
      // Hyphens for the author's dashes ('다 ─', '온 ─' in the 공유마당 text).
      ["한때는 다- 하고", "한때는 다 ― 하고"],
      ["이거 온- 사세가", "이거 온 ― 사세가"],
    ],
  },
  {
    title: "산골",
    rev: 115695,
    // Printed in five titled parts, which are its section labels (the 공유마당 text heads them '산',
    // '마 을', '돌', '물', '길'); the page marks each with {{문단 그림}}, so its scenes are the parts.
    parts: ["산", "마을", "돌", "물", "길"],
    errata: [
      // Twice a sentence runs on through '소리가――' into the speech it introduces, set as the next
      // paragraph; joined, so the dash (which may end a sentence) does not close the passage there.
      // The second has a sixth {{문단 그림}} in between (not a break in the 공유마당 text).
      ["뱃심 유한 소리가――\n\n\"난 지팽이", "뱃심 유한 소리가―― \"난 지팽이"],
      [`하는 소리가――\n\n${BREAK}\n\n`, "하는 소리가―― "],
      // One speech ('"너보고 누가 밭 매달랬어? 가, 어여 가, 가." 하고'), kept whole: groupProse would
      // otherwise finish the run-on paragraph before it ('…더 책하지 않고,') on its first sentence.
      ['누가 밭 매달랬어? 가, 어여 가', `누가 밭 매달랬어?${NOSPLIT} 가, 어여 가`],
    ],
    // One sentence of 445 characters (the mother's confession and warning) with no boundary inside.
    // Two more run on for about 490 and 445 characters ('석숭 아버지는 이놈이 또 어디로 내뺐구나…',
    // '이뿐이가 얼른 올라와야…') and are not listed: the second fits on a card as it is, and the first is
    // broken where a clause ending on a comma meets the speech the page sets as its next paragraph ('…더
    // 책하지 않고, / "어 망할 자식두…" 하고'; the last erratum above keeps the break there), so one passage
    // ends on a comma.
    long: ["징역살이 맨 마지막 밤이 깊었을 제"],
  },
  {
    title: "만무방",
    rev: 157696,
    // Hard wraps inside a word, joined with a space (one word in the 공유마당 text).
    errata: [
      ["옭 아들인", "옭아들인"],
      ["며칠 째 당부하는", "며칠째 당부하는"],
      ["이까 짓 걸 요렇게까지", "이까짓 걸 요렇게까지"],
    ],
  },
  {
    title: "솥",
    rev: 194802,
    okhc: 9000410,
    drop: ["솟"],
    // The record's 1930s spacing ('우리것이', '있을뿐이다') stands: the twin is a modernised edition
    // with punctuation of its own ('망설인다. 허나'), and its spacing glued words and sentences
    // across those differences ('하고에미를', '않을 것이다허나').
    spacing: "base",
    baseErrata: [
      ["참!」 (끝)", "참!」"],
      // The record's brackets around doubtful syllables, read as the Wikisource transcription reads
      // them, and a syllable lost to the encoding ('마WMF라구'; Wikisource '맞을라구').
      ["허둥지둥 (매)인다", "허둥지둥 매인다"],
      ["(엄짓)고늘", "얹혔고 늘"],
      ["집(의) 심은", "집의 심은"],
      ["게숙이, (컹킹)거리", "게숙이, 컹킹거리"],
      ["로를 (붙)고", "로를 붙고"],
      ["벼락을 마WMF라구", "벼락을 맞을라구"],
      // Doubled syllables and a garbled one (Wikisource: '들어오며', '고생도 하직을 하지 하니', '견딜 수가').
      ["뭉태가 들어오며며", "뭉태가 들어오며"],
      ["고생도 하\n직을를 하자하니", "고생도 하\n직을 하자하니"],
      ["당최\n결딀수가", "당최\n견딜수가"],
      // '을' after a vowel, the only one in the eleven records (Wikisource: '근식이를 돌아보고').
      ["서있는 근식이을 돌아다보고", "서있는 근식이를 돌아다보고"],
      // A stray space before a closing bracket, the only one in the records (Wikisource: '아고파!"').
      ["아고파! 」", "아고파!」"],
    ],
    // A speech broken off with a dash, on a line of its own, and the clause after it that finishes
    // the sentence ('…얼마쯤 보다가 「…넘을걸 ―」 마주 싱그레 웃어주었다'): one paragraph, so the dash
    // (which may end a sentence) does not close the passage there.
    errata: [["넘을걸 ―」\n\n마주 싱그레", "넘을걸 ―」 마주 싱그레"]],
  },
  // The record is already spaced to modern norms ('이 자식!', '하고 내 귀를'), and the twin is another
  // edition with spacing of its own, so the record's spacing stands.
  {
    title: "봄·봄",
    rev: 458652,
    okhc: 9000404,
    drop: ["봄 봄", "김유정", "출전:조광2(1935.12)"],
    spacing: "base",
    // Words he would say, unquoted, and the '하곤' that ends the sentence (one sentence in the record).
    errata: [["이런 상년의 자식! 하곤", `이런 상년의 자식!${NOSPLIT} 하곤`]],
  },
  {
    title: "아내",
    rev: 120359,
    okhc: 9000413,
    drop: ["안해"],
    spacing: "base",
    // Two words at a line wrap of the record (each glued in the OCR twin or by wrapDecision).
    errata: [
      ["다행이라안 할", "다행이라 안 할"],
      ["버릇이있다", "버릇이 있다"],
    ],
  },
  // The twins of 심청 and 연기 are raw OCR ('토록' for '도록'), so they align at 88–89% only.
  {
    title: "심청",
    rev: 322220,
    okhc: 9000412,
    drop: ["심청"],
    spacing: "base",
    minRatio: 0.85,
    // The closing sentence, which the record sets on three lines with the swallow's cry on the middle
    // one ('…내려깔기며 / “비리구 배리구.” / 지저귀는 제비의 노래는…'; one sentence in the twin):
    // one paragraph, and no sentence end after the cry, so the story does not end on a bare '지저귀는'.
    errata: [[`내려깔기며\n\n“비리구 배리구.”\n\n지저귀는`, `내려깔기며 “비리구 배리구.”${NOSPLIT} 지저귀는`]],
  },
  {
    title: "봄과 따라지",
    rev: 328215,
    errata: [
      // An eye-skip from '어머니' to '어머니의' (the 공유마당 text has the whole sentence).
      ["구경을 나온 어머니의 치맛자락을", "구경을 나온 어머니. 아들은 어머니의 치맛자락을"],
      // Repeats lost by haplography ('때려라 때려라', '사과 과자도'), as in the 공유마당 text.
      ["주먹이 들어온다. 때려라, 그래도", "주먹이 들어온다. 때려라 때려라, 그래도"],
      ["배도 좋고 사과도 좋고", "배도 좋고 사과 과자도 좋고"],
      // Lifting one's heel with one's right arm: the 공유마당 text has '바른팔로 다는 그 팔꿈치를'
      // (or, with the right arm, that elbow).
      ["또 바른 팔로 발꿈치를", "또 바른 팔로 다는 그 팔꿈치를"],
      // Words split by a space or a hard wrap (one word in the 공유마당 text).
      ["전봇대에 다 비스듬히", "전봇대에다 비스듬히"],
      ["긴치않은 주먹 이 뒤통수를", "긴치않은 주먹이 뒤통수를"],
      ["정면으로 들이 받으며", "정면으로 들이받으며"],
    ],
  },
  {
    title: "가을",
    rev: 380940,
    errata: [
      // An edition's brackets around syllables it restored; the syllables stay.
      ["(꾸)어다 (여)일히", "꾸어다 여일히"],
      ["사(랫)길", "사랫길"],
      ["(꼭두)새벽", "꼭두새벽"],
      ["인조(견)으로", "인조견으로"],
      ["(갈)비를", "갈비를"],
      ["(끓)는", "끓는"],
      // The closing date stamp.
      ["\n\n(을해, 二(이), 八(팔))", ""],
      // Hard wraps of the 공유마당 text that the page set as spaces, splitting a particle off
      // ('복만이⏎가 또다시', '복만이⏎도 영득이도').
      ["복만이 가 또다시", "복만이가 또다시"],
      ["복만이 도 영득이도", "복만이도 영득이도"],
      // The bill of sale keeps its lines (tab-indented lines on the page, one per line in the 공유마당 text).
      [
        "매매게약서 일금 오십원야라 우금은 내 안해의 대금으로써 정히 영수합니다 갑술년 시월 이십일 조복만 황거풍 전",
        ["매매게약서", "일금 오십원야라", "우금은 내 안해의 대금으로써 정히 영수합니다", "갑술년 시월 이십일", "조복만", "황거풍 전"].join(LINE_MARK),
      ],
      // The line the buyer has added to it (tab-indented on the page) goes on its own line after the
      // clause that brings it in.
      ["써주라 하니까\n\n어떠한 일이 있드라도", `써주라 하니까${LINE_MARK}어떠한 일이 있드라도`],
    ],
    // The bill of sale, and the paragraph that ends on the added line, are passages of their own: with
    // no full stop to end them, they would run on into the story.
    alone: ["매매게약서", "물러달라지 않기로 맹세합니다"],
  },
  {
    title: "두꺼비",
    rev: 467444,
    // One sentence of 447 characters (채선's poisoning and her brother's seven foster daughters).
    long: ["잠시 입을 삐죽이 내밀고"],
  },
  {
    title: "이런 음악회",
    rev: 142194,
    okhc: 9000418,
    drop: ["이런音樂會[음악회]"],
    spacing: "base",
    // A space inside a word of the record, which 'base' spacing would keep (the twin: '바이을린도').
    errata: [["바이오린 도 잘했거니와", "바이오린도 잘했거니와"]],
  },
  {
    title: "동백꽃",
    rev: 465103,
    errata: [
      // Words added to the page in 2018 (rev 191316); not in the 공유마당 text or the printed story.
      ["닭벼슬을 좋아한다면서도 사람들이", "사람들이"],
      // Hard wraps inside a word, joined with a space (one word in the 공유마당 text).
      ["언제 구웠는 지 더운", "언제 구웠는지 더운"],
      ["점순 네의 호의였다", "점순네의 호의였다"],
      // A word lost from that same sentence ('아직도 더운 김이') and a doubled particle ('점순의의'), as
      // in the 공유마당 text.
      ["언제 구웠는지 더운", "언제 구웠는지 아직도 더운"],
      ["가무잡잡한 점순의의 얼굴이", "가무잡잡한 점순이의 얼굴이"],
      // A space lost after a comma (the 공유마당 text: '또 죽어라, 죽어라, 하고').
      ["또 죽어라,죽어라, 하고", "또 죽어라, 죽어라, 하고"],
    ],
  },
  {
    title: "야앵",
    rev: 120361,
    okhc: 9000415,
    drop: ["야앵(夜櫻)"],
    spacing: "base",
    // At line wraps of the record: two words glued, a particle split off (the OCR twin has '어\n깨 가').
    errata: [
      ["낳아봐서그래", "낳아봐서 그래"],
      ["그 어깨 가,", "그 어깨가,"],
    ],
  },
  // Left unfinished by the author ('미완').
  {
    title: "생의 반려",
    rev: 204400,
    okhc: 9000408,
    drop: ["生[생]의 伴侶[반여]"],
    spacing: "base",
    baseErrata: [
      // A slip of the record ('었딸', a foster daughter; Wikisource reads '얻딸'), a misplaced comma and
      // a doubled word (Wikisource: '산 지 얼마 안되는 듯 싶은 누런 시계에'). That '듯' and '싶은' meet
      // at a line wrap, so they get the space the record always has there ('있을듯 싶다', '될듯 싶었다').
      ["게집애를 었딸로", "게집애를 얻딸로"],
      ["한숨을 후유 ,하고", "한숨을 후유, 하고"],
      ["안되는 듯\n싶은 듯 누런 시게에", "안되는 듯 싶은 누런 시게에"],
    ],
    // At line wraps of the record: two words glued, a particle split off.
    errata: [
      ["그와가치 생의", "그와 가치 생의"],
      ["그 월급에 서 오원", "그 월급에서 오원"],
    ],
  },
  {
    title: "정조",
    rev: 143833,
    okhc: 9000420,
    drop: ["정조[貞操]"],
    spacing: "base",
    // At line wraps of the record: words glued, and '아내보다도' (than his wife) split in two.
    errata: [
      ["부딪쳐면상을", "부딪쳐 면상을"],
      ["있었는데아마", "있었는데 아마"],
      ["원이어디서", "원이 어디서"],
      ["뭐랬는가. 아 내보다도", "뭐랬는가. 아내보다도"],
    ],
  },
  {
    title: "따라지",
    rev: 228029,
    // The landlady's reply lost its opening quotation mark on the page (the 공유마당 text: '“글쎄 죽는
    // 건'); restored here rather than left to the chunker's quote balancing.
    errata: [['가만있수."\n\n글쎄 죽는 건', '가만있수."\n\n"글쎄 죽는 건']],
  },
  { title: "땡볕", rev: 120264 },
  {
    title: "연기",
    rev: 120367,
    okhc: 9000416,
    drop: ["연기"],
    spacing: "base",
    minRatio: 0.85,
    // A cry glued on at a line wrap of the record ('띠여볼려니까⏎아, 아, 나 죽는다').
    errata: [["띠여볼려니까아,", "띠여볼려니까 아,"]],
  },
];

/**
 * 공유마당 records that scripts/works/ko/_okhc.mjs does not list in OKHC_RANGES yet: the inclusive
 * byte range of each record's JSONL line in the pinned file, measured from the sha256-verified copy.
 * Fetched with the shared fetchRange and checked like okhcRecords does (one whole line, its own id).
 */
const EXTRA_RANGES = { 9000395: [72992642, 73022442] };

async function extraRecord(helpers, n) {
  const [start, end] = EXTRA_RANGES[n];
  const bytes = await fetchRange(helpers, OKHC_URL, `ko/okhc/${n}-${start}-${end}.jsonl`, start, end);
  if (bytes[bytes.length - 1] !== 0x0a) throw new Error(`OKHC gongu:${n}: bytes ${start}-${end} are not one whole line`);
  const record = parseRecord(bytes.subarray(0, bytes.length - 1));
  if (record.n !== n) throw new Error(`OKHC gongu:${n}: bytes ${start}-${end} hold ${record.id}`);
  return record;
}

// ── Re-spacing an OKHC record from its twin ──────────────────────────────────

const [NONE, SPACE, LINE, PARA, BREAK_GAP] = [0, 1, 2, 3, 4];

/** An OKHC body → its non-blank characters and the gap after each: NONE, SPACE (inside a line), LINE (a line end) or PARA (a blank or indented next line). */
function baseStream(base) {
  const chars = [];
  const gaps = [];
  // Whether a PARA gap is a blank line (an indent is the weaker mark).
  const blank = [];
  let pending = NONE;
  let pendingBlank = false;
  for (const line of base.split("\n")) {
    const text = line.trim();
    if (!text) {
      pending = PARA;
      pendingBlank = chars.length > 0;
      continue;
    }
    if (chars.length && /^\s/.test(line)) pending = PARA;
    for (let p = 0; p < text.length; p++) {
      if (/\s/.test(text[p])) {
        pending = Math.max(pending, SPACE);
        continue;
      }
      if (chars.length) {
        gaps[chars.length - 1] = pending;
        blank[chars.length - 1] = pendingBlank;
      }
      chars.push(text[p]);
      gaps.push(NONE);
      blank.push(false);
      pending = NONE;
      pendingBlank = false;
    }
    pending = LINE;
  }
  return { chars, gaps, blank };
}

// Sentence ends and quotation openings, for paragraph breaks the record marks but the twin lacks.
const ENDS_SENTENCE = /[.!?…」』”’"―─]/;
const OPENS_QUOTE = /[「『“‘"]/;
const CLOSING = /[!?,.…」』”’)\]]/;
const OPENING = /[「『“‘(\[]/;
// A fragment that never stands alone after a space: a particle or ending split off by an OCR space ('그러 니?').
const BOUND = new Set(["은", "는", "을", "를", "의", "에", "로", "으로", "와", "과", "니", "며", "냐", "랴", "고", "도", "야", "만"]);

/** Interior words of hard-wrapped lines (a line's first and last words may be wrap fragments). */
function interiorWords(lines) {
  return lines.flatMap((line, k) => {
    const words = line.trim().split(/\s+/).filter(Boolean);
    return words.slice(k > 0 ? 1 : 0, k < lines.length - 1 ? -1 : undefined);
  });
}

/**
 * Settles what respaceFromTwin leaves open, walking its output beside the record (every non-blank
 * character of the record is in the output, in order, which is checked).
 *
 * Inside the record's lines, whose word spacing wins depends on the story (`spacing`):
 * - "twin" (default; 소낙비 only): the twin's. 소낙비's record splits words ('공 연 스 레', '논 두렁
 *   길'), and its twin is a close edition with clean spacing.
 * - "base", for the others: the record's own. The OCR twins carry junk spaces in their lines ('밤거
 *   리를', '있었 다'); the clean twins of 솥 and 봄·봄 are other editions, whose spacing goes wrong
 *   wherever their wording differs, and the records are spaced well (봄·봄) or in the 1930s way (솥).
 * The twin then decides the record's line ends, where the record has no space to go by. Either way
 * the record's gap stands where the twin has words of its own in between ('있는가' against '있나
 * 없는가').
 *
 * The twin is passed with its hard wraps kept, so a wrap in an OCR twin ('참으\n로') comes back as
 * "\n": the record's gap decides there when it has both characters on one line, else wrapDecision.
 * Then: no space before closing punctuation or after an opening quote that the record lacks ('이년아
 * !', '고 .'), a space after every sentence ('내었다.그러나'), none in front of a lone particle or a
 * tense infix ('그러 니?', '윤곽이 었다'); the record's spacing next to a dash and its space after a
 * quotation stand, and a quotation gets a space before a quotative verb on the record's next line
 * ('”⏎하고'). Paragraphs: a blank line in the record always starts one;
 * an indent does when the text before it ends a sentence or the text after it opens a quotation (a
 * few indents are stray: '…뽕이 났 / 다.'); a twin break inside one of the record's words moves on to
 * its next gap, and one inside a sentence or a quotation that the record runs on within a line goes.
 */
function settleSpacing(base, respaced, twinParas, { spacing = "twin" } = {}) {
  const B = baseStream(base);
  // The output as characters and the gap after each: NONE, SPACE, LINE ("\n"), PARA, BREAK_GAP.
  const chars = [];
  const gaps = [];
  let pending = NONE;
  for (const para of respaced) {
    if (isBreak(para)) {
      pending = BREAK_GAP;
      continue;
    }
    if (chars.length) pending = Math.max(pending, PARA);
    for (let p = 0; p < para.length; p++) {
      const c = para[p];
      if (c === "\n") pending = Math.max(pending, LINE);
      else if (/\s/.test(c)) pending = Math.max(pending, SPACE);
      else {
        if (chars.length) gaps[chars.length - 1] = pending;
        chars.push(c);
        gaps.push(NONE);
        pending = NONE;
      }
    }
  }
  if (chars.join("") !== B.chars.join("")) throw new Error("settleSpacing: the re-spaced text lost or changed characters");
  const vocab = buildVocab(
    interiorWords(base.split("\n")),
    twinParas.filter((p) => !isBreak(p)).map((p) => interiorWords(p.split("\n"))),
  );
  // The word around position k, up to the nearest settled gap on that side.
  const wordBefore = (k) => {
    let s = k;
    while (s > 0 && gaps[s - 1] === NONE) s--;
    return chars.slice(s, k + 1).join("");
  };
  const wordAfter = (k) => {
    let e = k;
    while (e < chars.length - 1 && gaps[e] === NONE) e++;
    return chars.slice(k, e + 1).join("");
  };
  // Where the twin has words of its own between two neighbouring characters of the record ('있는가'
  // against '있나 없는가'), its gap says nothing about the record's: the record's own gap stands.
  const twinChars = twinParas.filter((p) => !isBreak(p)).join("").replace(/\s+/g, "");
  const ma = alignChars(B.chars.map(foldChar).join(""), [...twinChars].map(foldChar).join(""), { k: 12 });
  // Whether one of the record's quotations is open after each character, by its own marks; a
  // paragraph of the record starts outside any (so a stray mark cannot reach past it). A ‘…’ thought
  // counts too ('‘망할 년, … 건뜻하면 ‘넌 교양이 없어서 그래─?’ … ─’', one paragraph in the record).
  const quoteOpen = [];
  let depth = 0;
  let thought = 0;
  for (let k = 0; k < B.chars.length; k++) {
    const c = B.chars[k];
    if (/[“「『]/.test(c)) depth++;
    else if (/[”」』]/.test(c)) depth = Math.max(0, depth - 1);
    else if (c === '"') depth = depth > 0 ? depth - 1 : 1;
    else if (c === "‘") thought++;
    else if (c === "’") thought = Math.max(0, thought - 1);
    quoteOpen.push(depth > 0 || thought > 0);
    if (B.gaps[k] === PARA) depth = thought = 0;
  }
  let carried = NONE;
  for (let k = 0; k + 1 < chars.length; k++) {
    const bg = B.gaps[k];
    // A paragraph or scene break the twin puts inside one of the record's words moves on to the
    // record's next gap ('그리 / 고 ‘아아!').
    if (bg === NONE && gaps[k] >= PARA) {
      carried = Math.max(carried, gaps[k]);
      gaps[k] = NONE;
      continue;
    }
    if (carried && bg !== NONE) {
      gaps[k] = Math.max(gaps[k], carried);
      carried = NONE;
    }
    const inserted = ma[k] >= 0 && ma[k + 1] > ma[k] + 1;
    if ((spacing === "base" || inserted) && (bg === NONE || bg === SPACE) && gaps[k] < PARA) gaps[k] = bg;
    if (gaps[k] === LINE) {
      gaps[k] = bg === NONE || bg === SPACE ? bg : wrapDecision(wordBefore(k), wordAfter(k + 1), vocab) === " " ? SPACE : NONE;
    }
    if (gaps[k] === SPACE && bg !== SPACE && (CLOSING.test(chars[k + 1]) || OPENING.test(chars[k]))) gaps[k] = NONE;
    // Nor between a word and the stop or comma that ends it, even where the record has one ('섰을뿐이다 .').
    if (gaps[k] === SPACE && /[가-힣]/.test(chars[k]) && /[.,!?]/.test(chars[k + 1])) gaps[k] = NONE;
    // The record's space after a sentence or a quotation ('자라지유? 다 그만두구', '가봐――" 그는')
    // stays, whatever the twin has there.
    // Not before a particle ('‘하십니까’로').
    const closesQuote = (/[”」』’]/.test(chars[k]) || (chars[k] === '"' && !quoteOpen[k])) && !BOUND.has(wordAfter(k + 1).replace(/[^가-힣]+$/, ""));
    if (gaps[k] === NONE && bg === SPACE && (/[.!?…]/.test(chars[k]) || closesQuote) && !CLOSING.test(chars[k + 1])) gaps[k] = SPACE;
    // A quotation and its quotative verb on two lines of the record ('…할아버지!”⏎하고'): the record
    // says nothing there, so they get the usual space ('“…!” 하고'), whatever the twin has ('”하고').
    if (gaps[k] === NONE && (bg === LINE || bg === PARA) && closesQuote && OPENS_WITH_QUOTATIVE.test(wordAfter(k + 1))) gaps[k] = SPACE;
    // Next to a dash the record's spacing stands ('자기 집――올봄에', where the twin has '집 - 올봄에').
    if ((bg === NONE || bg === SPACE) && gaps[k] < PARA && (/[―─]/.test(chars[k]) || /[―─]/.test(chars[k + 1]))) gaps[k] = bg;
    // A sentence that runs straight into the next one in the record ('내었다.그러나') gets its space.
    if (gaps[k] === NONE && /[.!?]/.test(chars[k]) && /[가-힣]/.test(chars[k + 1])) gaps[k] = SPACE;
    // After a word (not after punctuation: '있는것이다. 고 구녕으로'), no lone particle and no tense
    // infix starts a new word ('그러 니?', '윤곽이 었다').
    const afterWord = /[가-힣]/.test(chars[k]);
    if (afterWord && gaps[k] === SPACE && bg !== SPACE && BOUND.has(wordAfter(k + 1).replace(/[^가-힣]+$/, ""))) gaps[k] = NONE;
    if (afterWord && gaps[k] === SPACE && bg !== SPACE && /[었았였겠]/.test(chars[k + 1])) gaps[k] = NONE;
    if (bg === PARA && gaps[k] < PARA && (B.blank[k] || ENDS_SENTENCE.test(chars[k]) || OPENS_QUOTE.test(chars[k + 1]))) gaps[k] = PARA;
    // A twin paragraph break inside a sentence that the record runs on within one line goes
    // ('적이 없는것도 아니나 / 그러나 다시': the twin has '아니다.' there).
    if (gaps[k] === PARA && (bg === NONE || bg === SPACE) && !ENDS_SENTENCE.test(chars[k]) && !OPENS_QUOTE.test(chars[k + 1])) gaps[k] = bg;
    // So does one inside a quotation that the record keeps open within one line ('“일즉 분재하면 사람
    // 버려. 나처럼되면 어떠커니? 너는 공부 다하고…”', one speech; the twin breaks it in two).
    if (gaps[k] === PARA && (bg === NONE || bg === SPACE) && quoteOpen[k]) gaps[k] = bg;
  }
  const out = [];
  let current = "";
  for (let k = 0; k < chars.length; k++) {
    current += chars[k];
    const g = k + 1 < chars.length ? gaps[k] : PARA;
    if (g === SPACE) current += " ";
    else if (g >= PARA) {
      out.push(current);
      current = "";
      if (g === BREAK_GAP) out.push(BREAK);
    }
  }
  return out;
}

let sources;
/** Every page and record, fetched once per build (all are cached under .cache/web). */
function loadSources(helpers) {
  sources ??= (async () => {
    const pages = await wsBatch(helpers, { revids: STORIES.map((s) => s.rev) }, { name: "kim-yu-jeong" });
    const ids = STORIES.map((s) => s.okhc).filter((n) => n && !EXTRA_RANGES[n]);
    const records = await okhcRecords(helpers, ids);
    for (const n of Object.keys(EXTRA_RANGES).map(Number)) records.set(n, await extraRecord(helpers, n));
    return { pages, records };
  })();
  return sources;
}

/** A Wikisource page → its paragraphs (BREAK for a scene break); `wrap: "keep"` keeps hard wraps as "\n". */
const wikiParagraphs = (content, wrap = "space") =>
  splitHeadings(normalizeKo(cleanWikitext(content))).flatMap((section) => paragraphs(section.body, { wrap }));

/** One story's paragraphs, ready for grouping. */
export function storyParagraphs(story, { page, record }) {
  if (page.revid !== story.rev) throw new Error(`${story.title}: expected revision ${story.rev}, got ${page.revid}`);
  let paras;
  if (story.okhc) {
    // ⎯ (U+23AF) is the record's dash glyph in three stories; the others use ─.
    let base = dropLines(normalizeKo(record.body), story.drop, { label: story.title }).replace(/⎯/g, "─");
    if (story.baseErrata) base = applyErrata(base, story.baseErrata, story.title);
    if (story.baseFix) base = story.baseFix(base);
    const twin = wikiParagraphs(page.content, "keep");
    const respaced = respaceFromTwin(base, twin, { label: story.title, minRatio: story.minRatio ?? 0.9 }).paragraphs;
    paras = settleSpacing(base, respaced, twin, story);
  } else {
    paras = wikiParagraphs(page.content);
  }
  let text = paras.join("\n\n");
  if (story.errata) text = applyErrata(text, story.errata, story.title);
  return joinQuotatives(
    stripHanjaGlosses(text)
      .split("\n\n")
      .map((p) => (isBreak(p) ? p : p.replace(/\s+/g, " ").trim()))
      .filter(Boolean),
  );
}

// A paragraph that opens with a quotative verb finishes the sentence of the quotation before it:
// '“에그머니!” / 하고 외마디를 질렀다.', '“…먹어라.” / 하다가, “…” / 하고 몇 번 내뱉음에도'. The
// pages and the twins set the verb apart; the 공유마당 text often has it on the quotation's line.
// Any word opening with 하고/하구 counts, for the 1930s records glue the next word on ('」 하고대뜸',
// '하고연해', '하고들'), and so do their spellings 하드니/허드니 (하더니) and 하야 (하여), and '할 양으로'
// ('"뭐 울아버지가 그래 고자야?" / 할 양으로 열벙거지가 나서').
// Not '하도 딱하여', '하지만', '하기는', '한참' (adverbs and words that open a new sentence).
const QUOTATIVE =
  "(?:(?:(?:하고|하구)[가-힣]*|하며|하면서|하는(?! 수)|하니|하니까|하자|하자니|하더니|하드니|허드니|하다가|하면|하곤|하야|하여|하였다|하였으나|하기도|라고|이라고|라며|라는|란)(?=[\\s,.!?…]|$)|하기 무섭게|하긴 했|할 양으로)";
const OPENS_WITH_QUOTATIVE = new RegExp(`^${QUOTATIVE}`);
const CLOSES_QUOTE = /[”"」』’']$/;

/**
 * Joins each quotative paragraph to the quotation before it, so the two stay one sentence. Inside a
 * paragraph the chunker itself carries the sentence on through any form of 하다 or 라 after a closing
 * quotation mark ('“이거나 먹어.” 하다가', '「누가 그따위 소릴 해 그래?」 할제에야').
 */
export function joinQuotatives(paras) {
  const out = [];
  for (const p of paras) {
    const previous = out.at(-1);
    if (previous !== undefined && !isBreak(previous) && !isBreak(p) && CLOSES_QUOTE.test(previous) && OPENS_WITH_QUOTATIVE.test(p)) {
      out[out.length - 1] = `${previous} ${p}`;
    } else out.push(p);
  }
  return out;
}

/** The longest sentence protectSpeech makes: the hard maximum (488) less a quotation mark at each end. */
const SENTENCE_CAP = scaled(650, "ko") - 2;
/** A short exclamation or question inside a speech ('쩨!', '점순아!', '술이냐?'): at most this many characters. */
const SHORT_CRY = 6;

/**
 * Marks with NOSPLIT the sentence boundaries where groupProse must not end a passage, so that no
 * passage stops inside a quotation that it then has to close and reopen:
 * - every boundary inside an inner quotation in the other style (‘…’ thoughts in a story quoted with
 *   “” or ""). groupProse follows the story's own marks only, so it would break '‘그것두 … 뭘 보구?
 *   에! 추해!’ 하고 아씨는 …' after '보구?', leaving ‘ in one passage and ’ in the next. Korean
 *   has no apostrophe, so every ‘ opens one; a paragraph whose ‘ and ’ do not pair is left alone.
 * - the boundary after a short cry inside a speech that goes on ('“쩨! 쩨! 쩨!” 하고', '"점순아!
 *   점순아! 이년이 …?"'), which the four-sentence limit of groupProse would cut in mid-speech,
 *   moving the quotative verb onto the last fragment. The cry is measured from the quotation's
 *   opening mark when it is in the same sentence.
 * A boundary stays wherever keeping it would make a sentence longer than SENTENCE_CAP.
 */
export function protectSpeech(paras, quoteStyle, splitSentences) {
  const [open] = QUOTE_MARKS[quoteStyle];
  const stats = { inner: 0, cries: 0, kept: 0 };
  const out = paras.map((p) => {
    if (isBreak(p)) return p;
    const sentences = splitSentences(p);
    if (sentences.length < 2) return p;
    if (sentences.join(" ") !== p) throw new Error(`protectSpeech: the sentences of a paragraph do not rejoin: ${p.slice(0, 40)}…`);
    const pairs = quoteStyle !== "single" && (p.match(/‘/g) ?? []).length === (p.match(/’/g) ?? []).length;
    let depth = 0;
    let inner = 0;
    let text = sentences[0];
    let length = sentences[0].length;
    for (let i = 0; i + 1 < sentences.length; i++) {
      const sentence = sentences[i];
      depth = quoteDepthAfter(sentence, quoteStyle, depth);
      if (pairs) for (const ch of sentence) inner = ch === "‘" ? inner + 1 : ch === "’" ? Math.max(0, inner - 1) : inner;
      const speech = sentence.slice(sentence.lastIndexOf(open) + 1).replace(/^[\s“"「『‘]+/, "");
      const reason = inner > 0 ? "inner" : depth > 0 && speech.length <= SHORT_CRY ? "cries" : null;
      const next = sentences[i + 1];
      if (reason && length + 2 + next.length <= SENTENCE_CAP) {
        stats[reason]++;
        text += `${NOSPLIT} ${next}`;
        length += 2 + next.length;
      } else {
        if (reason) stats.kept++;
        text += ` ${next}`;
        length = next.length;
      }
    }
    return text;
  });
  return { paras: out, stats };
}

/**
 * groupProse per scene, as groupScenes does, except for the story's `alone` paragraphs and `long`
 * sentences, which are grouped on their own. A `long` sentence (about 445 characters, with no
 * boundary inside to split at) is a passage of its own, with the cap raised to 675 characters, the
 * check's ceiling (it allows 0.2% of passages over 488), so it is never left out; the rest of its
 * paragraph is grouped as usual, before and after it. Nothing else changes: a sentence over the usual maximum closes the
 * passage before it and opens none after it either way. Every listed text must be found once.
 *
 * A story printed in titled parts (`parts`) has one section per part, its scenes, labelled with the
 * part's title; the others, one, labelled with the story's title (cited once, as it equals the book's).
 * Returns [{ section, text, opens?, closes? }], the texts still to be finished (with `options.marks`, the marks
 * groupProse added at their edges).
 */
export function groupStory(story, paras, { groupProse, splitSentences }, options) {
  const special = [...(story.alone ?? []).map((text) => ({ text, alone: true })), ...(story.long ?? []).map((text) => ({ text, alone: false }))];
  const used = new Set();
  const parts = story.parts ? splitScenes(paras) : [paras];
  if (story.parts && parts.length !== story.parts.length) throw new Error(`${story.title}: ${parts.length} scenes for ${story.parts.length} parts`);
  const units = parts.flatMap((part, i) => {
    const section = story.parts ? story.parts[i] : story.title;
    // The first passage of each scene after the first opens after a hard break (byScene).
    return byScene(splitScenes(part), (scene) => groupScene(scene)).map((unit) => ({ section, ...unit }));
  });
  for (const s of special) if (!used.has(s)) throw new Error(`${story.title}: no paragraph holds "${s.text}"`);
  return units;

  /** One scene's passages, as texts. */
  function groupScene(scene) {
    const out = [];
    let run = [];
    const flush = () => {
      if (run.length) out.push(...groupProse(run, options));
      run = [];
    };
    for (const p of scene) {
      const s = special.find(({ text }) => p.includes(text));
      if (!s) {
        run.push(p);
        continue;
      }
      if (used.has(s)) throw new Error(`${story.title}: "${s.text}" is in more than one paragraph`);
      used.add(s);
      if (s.alone) {
        flush();
        out.push(...groupProse([p], options));
        continue;
      }
      const sentences = splitSentences(p);
      const at = sentences.findIndex((sentence) => sentence.startsWith(s.text));
      if (at < 0) throw new Error(`${story.title}: no sentence opens with "${s.text}"`);
      if (at > 0) run.push(sentences.slice(0, at).join(" "));
      flush();
      out.push(...groupProse([sentences[at]], { ...options, hardMax: 900 }));
      if (at < sentences.length - 1) run.push(sentences.slice(at + 1).join(" "));
    }
    flush();
    return out;
  }
}

/** A grouped passage → its text: quotatives rejoined, kept line breaks restored. */
const finish = (text) => text.replaceAll(NOSPLIT, "").replaceAll(LINE_MARK, "\n");

/**
 * The units of a story, finished, each after the first of its section with what separates it from the
 * one before (joinBefore): a passage holding kept lines (가을's bill of sale, and the passage that ends
 * on the line added to it) stands apart from its neighbours on lines of its own; any other follows the
 * one before as the two would read in one passage (seamBetween).
 */
function finishUnits(units) {
  const lines = (unit) => unit.text.includes(LINE_MARK);
  return units.map((unit, i) => {
    const previous = units[i - 1];
    const text = finish(unit.text);
    if (previous?.section !== unit.section) return { ...unit, text, ...keepMarks(unit, text) };
    return { ...unit, text, joinBefore: lines(previous) || lines(unit) ? "\n" : seamBetween(previous.text, unit.text, finish), ...keepMarks(unit, text) };
  });
}

export default {
  id: "kim-yu-jeong-stories",
  title: "김유정 단편선",
  englishTitle: "Spring, Spring and Other Stories",
  language: "ko",
  author: "김유정",
  category: "series-canons",
  yearLabel: "1933–1937",
  description: "「봄·봄」과 「동백꽃」을 비롯해 강원도 산골과 서울 뒷골목의 가난한 사람들을 해학으로 그린 단편 스물네 편.",
  books: STORIES.map((story) => ({
    title: story.title,
    load: async (helpers) => {
      const { pages, records } = await loadSources(helpers);
      return { page: wsGet(pages, story.rev), record: story.okhc ? records.get(story.okhc) : null };
    },
    units: (raw, { groupProse, splitSentences, detectQuoteStyle }) => {
      const source = storyParagraphs(story, raw);
      // One quotation style per story, as groupScenes detects it.
      const quoteStyle = detectQuoteStyle(source.filter((p) => !isBreak(p)).join(" "));
      const { paras } = protectSpeech(source, quoteStyle, splitSentences);
      const options = {
        quoteStyle,
        onDrop: (text) => {
          // A passage over the length cap, or a fragment too short to keep that no neighbour can take.
          console.warn(`${story.title}: passage left out (too long, or a fragment too short): ${text.slice(0, 60)}…`);
        },
        // Units with the marks groupProse added at their edges, which they keep for a later merge (finishUnits).
        marks: true,
      };
      const units = finishUnits(groupStory(story, paras, { groupProse, splitSentences }, options));
      return keepPlayable(units, {
        onDrop: (unit, reason) => {
          console.warn(`${story.title}: ${reason}: ${unit.text.slice(0, 80)}`);
        },
      });
    },
  })),
};

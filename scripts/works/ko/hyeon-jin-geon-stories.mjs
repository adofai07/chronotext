// 현진건 단편선: nineteen complete short stories by Hyeon Jin-geon (1900–1943), 1920–1931, one book each,
// in order of first publication.
//
// Sources
// - Text: the Korea Copyright Commission's 공유마당 transcriptions (만료 저작물), read from the pinned OKHC
//   mirror through _okhc.mjs (one HTTP Range slice per story). They are complete, unlike Wikisource,
//   which drops sentences in nine of these stories and repeats ~900 characters of 희생화.
// - Spacing: the gongu lines are hard-wrapped at ~39 characters and lost the word space at each wrap, so
//   every story is re-spaced from its Wikisource "twin" (pinned revisions, below) with respaceFromTwin:
//   the words are always gongu's, the wraps and paragraph breaks the twin's wherever they align, and
//   gongu's own line structure decides where the twin lacks the text. Inside a line gongu's own spacing
//   is kept (preferBaseSpacing), except where it is plainly broken ('그 의', '덮 친') and the twin
//   agrees on the characters around it. The 동정 twin is gongu's own wrapped lines (a space at every
//   wrap), so its wraps are decided from the other twins' vocabulary.
// - 술 권하는 사회 is not in OKHC: it comes from Wikisource alone (revision 425047), with no second
//   witness. Its first line lost '아야”' in an anonymous 2019 edit (revision 199283); it is restored from
//   the same page's earlier revisions (10138–115614, 2008–2014), which agree with the standard text
//   ('“아이그, 아야”'). The three '- 편집자 주*' glosses on that page are an editor's, and are removed.
// - 타락자's gongu text is not hard-wrapped but carelessly spaced ('그 의입후가', '손 이재 불 동하며'),
//   so there the twin decides the word spaces wherever the two align (twinSpacing), within limits.
// - Two sentences gongu lost are restored from the twins (see ERRATA): one in 빈처, one in 타락자.
//
// Citations: each story is a book; the numbered parts of 희생화, 빈처 and 타락자 are cited by their bare
// number ('3'), the other stories by their own title. Grouping: a quotation stays with the clause that
// finishes its sentence (joinQuotatives, SPEECH_TAILS), a short speech or bracketed aside stays whole
// (keepSpeeches), a sentence a dash carries on is not cut (DASH_SEAMS), and a passage under 40
// characters joins a neighbour in its scene (joinShortPassages). Dashes are ― throughout.
//
// Left out: titles, author lines, source citations ('(『개벽』, 1920. 11.)'), '(완결, 1922. 2.)' and the
// date stamps at the ends ('(10월 작)', '(1919년 9월)' …), all-Hanja glosses (the shared policy), and the
// Hangul readings gongu added to some Hanja ('日比谷[ 일 비곡]'). The incomplete pieces (지새는 안개,
// 유린, 새빨간 웃음, 연애의 청산) are not part of the collection.

import { okhcRecords } from "./_okhc.mjs";
import { wsBatch, cleanWikitext, splitHeadings, paragraphs, BREAK, isBreak, splitScenes } from "./_wikisource.mjs";
import { respaceFromTwin, buildVocab, alignChars, foldChar, coreToken } from "./_align.mjs";
import { normalizeKo, stripHanjaGlosses, applyErrata, dropLines, keepPlayable, HANJA } from "./_ko-text.mjs";
import { byScene } from "../../lib/scenes.mjs";
import { scaled } from "../../lib/languages.mjs";
import { detectQuoteStyle, joinMarked, keepMarks } from "../../lib/chunker.mjs";

/**
 * The stories in order of first publication. Each is a book; its section label is its title, or the
 * bare part number for the three in numbered parts (`parts`). `gongu`: the OKHC record
 * (absent for 술 권하는 사회); `twin`: the pinned Wikisource revision and its page title; `head`: the
 * record's title (and author) lines; `tail`: the trailing lines to drop (citations and date stamps);
 * `parts`: the number of numbered parts; `straight`: straight quotes to curl; `repairTwin`: a twin that
 * keeps gongu's hard wraps; `twinSpacing`: the twin decides the word spaces it shares with gongu;
 * `song`: a closing song whose lines are kept. Fixes are in ERRATA.
 */
const STORIES = [
  {
    title: "희생화", gongu: 9002091, twin: [120295, "희생화"], parts: 10,
    head: ["희생화"], tail: ["(10월 작)", "(『개벽』, 1920. 11.)"],
  },
  {
    title: "빈처", gongu: 9002092, twin: [250704, "빈처"], parts: 4,
    head: ["빈처"], tail: [],
  },
  {
    title: "술 권하는 사회", twin: [425047, "술 권하는 사회"], straight: true,
  },
  {
    title: "타락자", gongu: 9002093, twin: [120296, "타락자"], parts: 13, straight: true, twinSpacing: true,
    head: ["타락자"], tail: ["(완결, 1922. 2.)", "(『개벽』,1922. 1. ~ 4.)"],
  },
  {
    title: "피아노", gongu: 9002107, twin: [185935, "피아노"],
    head: ["피아노"], tail: ["(1919년 9월)", "(『개벽』, 1922. 11.)"],
  },
  {
    title: "우편국에서", gongu: 9002112, twin: [120307, "우편국에서"],
    head: ["우편국에서"], tail: ["(『동아일보』, 1923. 1. 1.)"],
  },
  {
    title: "할머니의 죽음", gongu: 9002097, twin: [143104, "할머니의 죽음"],
    head: ["할머니의 죽음"], tail: ["(『백조』, 1923. 9.)"],
  },
  {
    title: "까막잡기", gongu: 9002099, twin: [120306, "까막잡기"],
    head: ["까막잡기"], tail: ["（『개벽』, 1924.1.）"],
  },
  {
    title: "그리운 흘긴 눈", gongu: 9002106, twin: [184250, "그립은 흘긴 눈"],
    head: ["그리운 흘긴 눈"], tail: ["(『폐허이후』, 1924.1.)"],
  },
  {
    title: "발", gongu: 9002113, twin: [402072, "발"],
    head: ["발[簾]"], tail: ["(『시대일보』, 1924. 4. 2~4. 5.)"],
  },
  {
    title: "운수 좋은 날", gongu: 9002094, twin: [468924, "운수 좋은 날"],
    head: ["운수 좋은날", "현진건"], tail: [],
  },
  {
    title: "불", gongu: 9002095, twin: [115667, "불"], straight: true,
    head: ["불"], tail: [],
  },
  {
    title: "B사감과 러브레터", gongu: 9002100, twin: [470248, "B사감과 러브레터"],
    head: ["B사감과 러브 레터"], tail: ["(1925년 1월 4일)", "(『조선문단』,1925. 2.)"],
  },
  {
    title: "사립정신병원장", gongu: 9002101, twin: [181019, "사립 정신병원장"],
    head: ["사립정신병원장"], tail: ["(『개벽』, 1926. 1.)"],
  },
  {
    title: "고향", gongu: 9002117, twin: [120311, "고향 (현진건)"], song: { first: "볏섬이나 나는 전토는", lines: 8 },
    head: ["고향 ［그의 얼굴］"], tail: ["（12월 3일 밤）", "(‘조선일보’, 1926. 1. 3.)", "(『조선의 얼골』,글벗집, 1926.)"],
  },
  {
    title: "동정", gongu: 9002128, twin: [123486, "동정 (현진건)"], repairTwin: true,
    head: ["동정[同情]"], tail: ["(『조선의얼골』,1926.)"],
  },
  {
    title: "신문지와 철창", gongu: 9002120, twin: [149784, "신문지와 철장"],
    head: ["신문지와 철창"], tail: ["(6월 24일)", "(『문예공론』, 1929.7.)"],
  },
  {
    // First printed in 『신소설』, December 1929, by the usual dating (Wikisource files it under 1929);
    // gongu's credit '(『조선의 얼골』, 1926.)' is the only witness for an earlier date.
    title: "정조와 약가", gongu: 9002122, twin: [120312, "정조와 약가"],
    head: ["정조[貞操]와 약가[藥價]"], tail: ["(『조선의 얼골』, 1926.)"],
  },
  {
    title: "서투른 도적", gongu: 9002124, twin: [459781, "서투른 도적"],
    head: ["서투른 도적"], tail: ["(『삼천리』, 1931.10.)"],
  },
];

/**
 * Exact fixes on each story's finished text (paragraphs joined by blank lines), checked by count. Only
 * transcription slips: misplaced spaces and marks of the extraction, editors' notes, the lost syllables,
 * and two sentences gongu dropped, restored from the twin named in the comment. Each comment names
 * the witness: 'the twin' (the pinned Wikisource revision) or 'gongu' (its own spacing, kept where the
 * twin's is worse); 'editorial conjecture' marks the few readings no witness has (학살자(?)를, 곤봉을,
 * 거행을 않는다고).
 */
export const ERRATA = {
  희생화: [
    // The twin runs gongu's next paragraph on without a space; gongu starts a paragraph there.
    ["부를 것이니…….”나도 길게", "부를 것이니…….”\n\n나도 길게"],
    ["“S씨! 부디 안녕히…….”말을 마치자", "“S씨! 부디 안녕히…….”\n\n말을 마치자"],
    ["웃고 즐기게 되었다\n", "웃고 즐기게 되었다.\n"], // the end of part 6; the twin has the full stop
  ],
  타락자: [
    ["흥뎅이치고 말아다.", "흥뎅이치고 말았다."], // the twin: 말았다
    ["오촌 당숙에 별세하시니", "오촌 당숙이 별세하시니"], // the twin: 당숙(五寸堂叔)이
    ["감(())이 그저", "감이 그저"], // an emptied gloss
    ["유야랑(유야랑)과", "유야랑과"], // the twin: 유야랑(游冶郞)
    ["이 박명,, 더구나", "이 박명, 더구나"],
    ["눈 속을 물끄더미 들여다", "눈 속을 물끄러미 들여다"],
    ["어느 구절에 ‘좋다’하여야 옳을지 정신을 모르고", "어느 구절에 ‘좋다’하여야 옳을지 정신을 모으고"], // the twin: 모으고
    ["연분흥 국사저구리", "연분홍 고사저구리"], // gongu's own gloss reads 庫紗[고사]; the twin: 연분홍 고사저고리
    ["나지미가 자녀 ××하나", "나지미가 자네 ××하나"], // the twin: 자네 하나 (자녀 'children' makes no sense)
    // A stray closing mark after '쥔다.' (gongu's line ends '…꼭 쥔다."'); the twin has none.
    ["하면서 나의 손을 꼭 쥔다.\n\n”\n\n", "하면서 나의 손을 꼭 쥔다.\n\n"],
    // gongu never closes this speech; the twin's next line is the narrator's.
    ["나를 덥혀 주셔요! 북돋워 주셔요!\n\n", "나를 덥혀 주셔요! 북돋워 주셔요!”\n\n"],
    // An eye-skip in gongu: the twin (revision 120296) has the parallel sentence, which '거짓이고
    // 희롱인 줄이야' sets up.
    ["거짓이면서도 거짓이 아닌 듯싶었다.", "거짓이면서도 거짓이 아닌 듯싶었다. 희롱이면서도 희롱이 아닌 듯싶었다."],
    // Word spaces that neither edition gets right where the twin decides: gongu's own reading, or the twin's.
    ["사람모양으로나 의 소리는", "사람 모양으로 나의 소리는"],
    ["신 문박을 종이도", "신문 박을 종이도"], // gongu '신 문 박을', the twin '신문박을'
    ["갈거자 설워마라", "갈 거 자 설워 마라"], // gongu '갈 거 ( 去) 자 설워 마라', parallel to '보낼 송 자'
    ["그보담 지 내간들", "그보담 지내간들"], // gongu '지 내 간들', the twin '지나간들'
    ["나는이 요구를", "나는 이 요구를"], // the twin
    ["것이니가 보아야", "것이니 가 보아야"], // the twin
    ["한 잠이나든 것같이", "한잠이나 든 것같이"], // the twin
    ["춘심의 지 주망에", "춘심의 지주망에"], // the twin
    ["반만 대 문안", "반만 대문 안"], // the twin '대문안'
    ["만 날 천 날", "만날 천 날"], // the twin
    ["이 날이 때까지", "이날 이때까지"], // the twin
    ["새 빨갛게", "새빨갛게"], // the twin
    ["뒷 모양이", "뒷모양이"], // the twin
    ["남 몰래 아팠다", "남몰래 아팠다"], // the twin
    ["몹시 시달리는 C 로부터", "몹시 시달리는 C로부터"],
    ["이리로 앉아요? 란 말을", "이리로 앉아요?란 말을"],
    ["당신의 두루 막을", "당신의 두루막을"], // the twin
    ["야단 보.", "야단보."], // the twin
    ["5분전에", "5분 전에"], // gongu
    ["대이기전에", "대이기 전에"], // gongu
    ["후각어데인지", "후각 어데인지"], // gongu
    ["가는금이", "가는 금이"], // gongu
    ["흰선을", "흰 선을"], // gongu
    ["정서준 이를", "정서 준 이를"], // gongu
    ["나는 부지 불식간에", "나는 부지불식간에"], // gongu
    ["생각하온 즉", "생각하온즉"], // gongu
    ["못 알아보 리만큼", "못 알아보리만큼"], // gongu
    ["35 원 템이나", "35 원템이나"], // gongu
    ["둘째 이고", "둘째이고"], // gongu
    ["“더 노시다 가 가시지요", "“더 노시다가 가시지요"], // gongu
    ["콧 소리와 함께", "콧소리와 함께"], // gongu
    ["발을 돌리 랼 때", "발을 돌리랼 때"], // gongu's slip ('돌리려 할'); the twin lacks the passage
    ["가슴 이 메어지는", "가슴이 메어지는"], // gongu's slip; the twin words the sentence differently
    ["야단을 만났습니다.…….", "야단을 만났습니다……."], // the twin: 만났습니다……
    // 'The wife', written 안해 everywhere else in the story; twinSpacing keeps the gap after what it
    // takes for the negation 안. The twin: 아내는 없었다 (it lacks the first sentence).
    ["안 해는 일부러 저녁을", "안해는 일부러 저녁을"],
    ["안 해는 없었다", "안해는 없었다"],
    // An editorial conjecture, the twin having a different sentence here ('이 잔인한 범죄자는'): the
    // author marks his irony with '(?)' ('의분(?)이', '상관(?)은', in both editions), and gongu's bare
    // '학살자?를' reads as a lost syllable (keepPlayable would drop the passage).
    ["이 잔인한 학살자?를", "이 잔인한 학살자(?)를"],
    // Not restored: where the twin has '“저어…….” / 금심은 나를 보고 매우 말하기 어려운 듯이,' before
    // '“저어…… 김 승지 영감이…”', gongu has the speech alone; its next line ('금심이가 미처 대답하기
    // 전에') names the speaker, so this is an edition's difference, not a slip.
  ],
  빈처: [
    ["눈물을 씼었다", "눈물을 씻었다"],
    // A sentence gongu lacks, from the twin (revision 250704; its gloss '〔催促〕' left out).
    ["“어서 펴보구려.”\n\n아내는 이 말을 듣더니,", "“어서 펴보구려.”\n\n아내가 하도 머뭇머뭇하기로 보다못하여 내가 재촉을 하였다.\n\n아내는 이 말을 듣더니,"],
  ],
  피아노: [["일본 xxx대학", "일본 ×××대학"]], // the twin, and the mark used everywhere else
  까막잡기: [
    ["어찌하랴?그의 눈", "어찌하랴?\n\n그의 눈"], // gongu starts a paragraph there
    ["깽깽이시루는", "깽깽이 시루는"], // gongu
    // A syllable gongu lost mid-line: the twin reads '바로 여자석 옆', and the next sentences are about
    // the women in the audience ('여자의 구경꾼도 많았다').
    ["바루 자석 옆", "바루 여자석 옆"],
  ],
  발: [
    ["한끝 가는 미움이있었다.", "한끝 가는 미움이었다."], // the twin: 미움이었다
    // Full stops displaced in gongu ('나타낸다 그 얼골은 . 분명히').
    ["나타낸다 그 얼골은. 분명히", "나타낸다. 그 얼골은 분명히"],
    ["했다나 그래서 웃사람에게. 잘 보여서", "했다나. 그래서 웃사람에게 잘 보여서"],
    ["안방─ 안방 이라느니보담", "안방─안방이라느니보담"], // the twin: 안방――안방이라느니
    ["일어나기 전 날밤 새벽", "일어나기 전날 밤 새벽"], // the twin: 전난(sic) 밤
  ],
  "할머니의 죽음": [
    ["나무아미타불, 나무아비타불.", "나무아미타불, 나무아미타불."],
    // The twin runs gongu's next paragraph on without a space; gongu starts a paragraph there.
    ["보았을까…….”연해연방", "보았을까…….”\n\n연해연방"],
  ],
  "그리운 흘긴 눈": [
    ["벌떡 얼어나", "벌떡 일어나"], // the twin: 일어나
    ["실없는 거것말로", "실없는 거짓말로"], // the twin: 거짓말로
    // gongu wraps right after these dashes, which lost the space; the story spaces its dashes on both
    // sides ('이래로 ─ 삼십도', '일에 ─ 그이로 보면 … 아니겠지만 ─ 나는').
    ["아니야요? ─그 때는", "아니야요? ─ 그 때는"],
    ["그이는 ─죽어가면서도", "그이는 ─ 죽어가면서도"],
  ],
  "운수 좋은 날": [
    ["곱친 것보다고", "곱친 것보다도"], // the twin: 것보다도
  ],
  불: [
    ["나오니. 어 서 방으로", "나오니. 어서 방으로"],
    ["땀을닦느라고", "땀을 닦느라고"],
  ],
  "B사감과 러브레터": [
    ["곁에서 나 나는 듯이", "곁에서나 나는 듯이"],
  ],
  고향: [["‘그 신세도 내 신세만이나 하구나.”", "“그 신세도 내 신세만이나 하구나.”"]], // the twin: "…"
  동정: [
    // Wraps the vocabulary cannot decide ('들\n를', '구실\n이', '갔습니\n까').
    ["들 를 작정이었다", "들를 작정이었다"],
    ["찻삯 깎을 구실 이 될까", "찻삯 깎을 구실이 될까"],
    // The narrator's thoughts open with ‘ and close with ” in both editions.
    ["‘오죽 험한 데를 모시고 갔습니 까?”하고", "‘오죽 험한 데를 모시고 갔습니까?’하고"],
    ["‘어째 이렇게 속히 가나?”", "‘어째 이렇게 속히 가나?’"],
    ["평탄한길을", "평탄한 길을"], // the twin; a wrap in gongu
  ],
  "정조와 약가": [
    // Full stops displaced in gongu; the twin reads '타올랐다. 숨이 턱에 닿고'.
    ["밝았다 그 떼쟁이는. 서슴지", "밝았다. 그 떼쟁이는 서슴지"],
    ["타올랐다 숨이 턱에. 닿고", "타올랐다. 숨이 턱에 닿고"],
    ["모시러 왔어요＂", "모시러 왔어요”"],
    ["제 ‘엄매!” 하고", "제 ‘엄매!’ 하고"], // the twin: ‘엄매!’
    ["밟지 않은 풀팥은", "밟지 않은 풀밭은"], // the twin, and '산기슭 풀밭으로' just before
  ],
  "신문지와 철창": [
    ["“이(虱되나 하고", "“이 되나 하고"], // gloss '(虱)' with its bracket lost, in both editions
    // This twin and the next were made from gongu's lines and keep a space at some mid-word wraps.
    ["앞문 목 책과", "앞문 목책과"],
    ["엄살 말고 일어 나.”", "엄살 말고 일어나.”"],
    ["힐난 이 일어나기는", "힐난이 일어나기는"],
    ["물거품에 돌아가 고 말았다", "물거품에 돌아가고 말았다"],
    ["이 할아범일 줄이 야,", "이 할아범일 줄이야,"],
    ["우리 인식 이는", "우리 인식이는"],
    ["신 이야 넋이야", "신이야 넋이야"],
    ["이래 있는 사 람은", "이래 있는 사람은"],
    ["수색 하는 순사", "수색하는 순사"],
    ["고의 춤에", "고의춤에"],
    ["장면―제명령대로", "장면―제 명령대로"], // gongu ('his orders', not 제명 'expulsion')
    // Editorial conjectures, the twin repeating gongu's reading: '곤봉을 휘갈기매' follows in the same
    // sentence, and '고분고분히 거행을 않는다고' is the only sense ('겨행' is no word, '앓는다' is 'to be ill').
    ["곤붕을 휘두르고", "곤봉을 휘두르고"],
    ["고분고분히 겨행을 앓는다고", "고분고분히 거행을 않는다고"],
  ],
  "서투른 도적": [
    ["코언저리 가 움쑥", "코언저리가 움쑥"],
    ["익어지 자 그의", "익어지자 그의"],
    ["아주 보내 고 말았다", "아주 보내고 말았다"],
    ["했더 니 아마", "했더니 아마"],
    ["대욱이가 제 일 치를", "대욱이가 제일 치를"],
    ["이 한 숨이야말로", "이 한숨이야말로"], // the sigh ('우후우') just before; gongu wraps '한⏎숨'
    ["쉽사리 내어 놓았을까\n\n", "쉽사리 내어 놓았을까?\n\n"], // gongu lost the mark at a line end; the twin: 놓았을까?
  ],
  "술 권하는 사회": [
    // Lost in revision 199283 (2019); revisions 10138–115614 (2008–2014) read '"아이그, 아야”'.
    ["“아이그, 홀로", "“아이그, 아야”\n\n홀로"],
    // Editors' notes inside glosses.
    ["몽경(夢境 : 꿈 속 - 편집자 주*)", "몽경"],
    ["이취자(泥醉者 : 진흙처럼 취한 사람, 즉 곤드레만드레 취한 사람 - 편집자 주*)", "이취자"],
    ["파수(破羞 : 부끄러움이 없어지는 것 - 편집자 주*)", "파수"],
  ],
};

const TWIN_REVIDS = STORIES.map((s) => s.twin[0]);
const GONGU_IDS = STORIES.filter((s) => s.gongu).map((s) => s.gongu);

// One Wikisource request and one set of OKHC slices for the whole work, shared by every book's load.
let sources;
function loadSources(helpers) {
  sources ??= Promise.all([wsBatch(helpers, { revids: TWIN_REVIDS }, { name: "hyeon-jin-geon" }), okhcRecords(helpers, GONGU_IDS)]);
  return sources;
}

// ── Cleaning ─────────────────────────────────────────────────────────────────

const READING_AFTER_HANJA = new RegExp(`(?<=[${HANJA}])[ \\t]*[\\[［][ \\t]*[가-힣][가-힣 \\t]*[\\]］]`, "gu");

/** Hangul readings gongu added after Hanja ('日比谷[ 일 비곡]' → '日比谷'), then the all-Hanja glosses. */
const dropGlosses = (text) => stripHanjaGlosses(text.replace(READING_AFTER_HANJA, ""));

// An all-Hanja gloss that a hard wrap cut or pushed to the next line ('앵화(櫻⏎花)구경', '위황⏎(煒煌)한'):
// it goes, and the wrap stays for the twin to decide.
const WRAPPED_GLOSS = new RegExp(`(?<=[가-힣])[ \\t]*\\n?[ \\t]*[(（][${HANJA}·・,、 \\t\\n]*[${HANJA}][${HANJA}·・,、 \\t\\n]*[)）]`, "gu");
const dropWrappedGlosses = (text) => text.replace(WRAPPED_GLOSS, (gloss) => (gloss.includes("\n") ? "\n" : ""));

// gongu's 타락자 pads many glosses with spaces, which then cut off the particle: '소위( 所爲) 인 줄',
// '굴지( 屈指) 하는', '수표교( 水標橋) 로'. The padding goes before the gloss does (not before a word:
// '우유( 牛乳) 모양으로').
const PADDED_GLOSS = new RegExp(`(?<=[가-힣])\\([ \\t]+([${HANJA}][${HANJA} ]*)\\)[ \\t]+(?=[의가이을를은는에로와과도만하한할함인])`, "gu");
const unpadGlosses = (line) => line.replace(PADDED_GLOSS, "($1)");

/**
 * Straight quotes → curly, for the stories typed with them. In a paragraph (a blank or an indented line
 * starts one) with an even number of marks they alternate, opening first, which also gets
 * '"쾌씸한 것 같으니 "나는' right; otherwise a mark after a blank, an opening bracket or the start
 * opens and any other closes. 타락자 closes its single quotes with ’ already ('부랑자’), so there
 * every ' opens, even where a space is missing ('과'파임’').
 */
function curlQuotes(text) {
  const singlesOpen = (text.match(/'/g) ?? []).length === (text.match(/’/g) ?? []).length;
  const curl = (para, mark, open, close) => {
    const alternate = (para.split(mark).length - 1) % 2 === 0;
    let n = 0;
    return para.replace(new RegExp(mark, "g"), (_, i) => {
      const opens = alternate ? n++ % 2 === 0 : /[\s(\[『「“‘]/.test(i === 0 ? "\n" : para[i - 1]);
      return opens ? open : close;
    });
  };
  return text
    .split(/(?=\n[ \t　]|\n[ \t]*\n)/)
    .map((para) => {
      const doubles = curl(para, '"', "“", "”");
      return singlesOpen ? doubles.replace(/'/g, "‘") : curl(doubles, "'", "‘", "’");
    })
    .join("");
}

/**
 * Typographic spacing, which the twins (and a few gongu lines) get wrong: no blank before a closing
 * mark or after an opening one ('않았다 .', '‘ 악’', '( 요새야'), a blank after a full stop or an
 * exclamation mark that runs into the next sentence ('보인다.너의'), and before an opening quotation
 * mark that a word runs into ('과‘파임’'), and none before a quotative particle ('말이냐?” 고' →
 * '말이냐?”고'). A blank after a comma that a word or a quotation runs into ('찌르자마자,뭐라고',
 * '‘부랑자’,‘타락자’'), between two quotations ('찬담?”“때여'), and none around a middle dot
 * between words ('독서· 정담'). A blank after an ellipsis that ends a sentence ('몰랐어요…….그',
 * '같아요.……그런데') and after a full stop before an initial ('찾았다.C는'). Question marks are
 * left alone: a '?' inside a word marks a lost syllable, which keepPlayable has to see.
 */
const tidySpacing = (text) =>
  text
    .replace(/[ \t]+/g, " ")
    .replace(/(?<=[^\s.…]) (?=[.,!?)”’」』](?![.…]))/g, "")
    .replace(/(?<=[.,!?…]) (?=[”’」』])/g, "")
    .replace(/(?<=[“‘(「『]) /g, "")
    .replace(/(?<=[가-힣][.!])(?=[가-힣A-Z“‘])/g, " ")
    .replace(/(?<=…\.|\.…+)(?=[가-힣“‘])/g, " ")
    .replace(/(?<=[가-힣])(?=[“‘])/g, " ")
    .replace(/(?<=[^\d\s],)(?=[가-힣“‘])/g, " ")
    .replace(/(?<=[”’])(?=[“‘])/g, " ")
    .replace(/(?<=[가-힣]) ?· ?(?=[가-힣])/g, "·")
    .replace(/(?<=[”’]) (?=(?:고|라고|이라|이라고|란|이란|는|라니까|라니|라는|라며)[\s,])/g, "")
    .trim();

/** The gongu body without its title, author and trailer lines, split at its bare part numbers. */
export function baseParts(story, record) {
  const lines = normalizeKo(record.body).split("\n");
  for (const expected of story.head) {
    while (lines.length && !lines[0].trim()) lines.shift();
    if (lines[0]?.trim() !== expected) throw new Error(`${story.title}: expected the line "${expected}", found "${lines[0]}"`);
    lines.shift();
  }
  let body = dropWrappedGlosses(lines.map((line) => dropGlosses(unpadGlosses(line))).join("\n"));
  if (story.tail.length) body = dropLines(body, story.tail, { label: story.title });
  if (story.straight) body = curlQuotes(body);
  if (!story.parts) return [body];
  const parts = [];
  for (const line of body.split("\n")) {
    const m = /^\s*(\d{1,2})\s*$/.exec(line);
    if (m) {
      if (Number(m[1]) !== parts.length + 1) throw new Error(`${story.title}: part ${m[1]} out of order`);
      parts.push([]);
    } else if (parts.length) parts.at(-1).push(line);
    else if (line.trim()) throw new Error(`${story.title}: text before part 1`);
  }
  if (parts.length !== story.parts) throw new Error(`${story.title}: ${parts.length} parts, expected ${story.parts}`);
  return parts.map((p) => p.join("\n"));
}

/** A twin page → its paragraphs (BREAK for its scene ornaments), headings dropped, glosses stripped. */
export function twinParagraphs(page, options) {
  return splitHeadings(cleanWikitext(page.content))
    .flatMap((s) => paragraphs(s.body, options))
    .map((p) => (isBreak(p) ? p : dropGlosses(normalizeKo(p))));
}

let vocabulary;
/** Word counts over the twins, for the wraps no twin decides (not the 동정 twin: it keeps gongu's wraps). */
export function twinVocab(pages) {
  const wrapped = new Set(STORIES.filter((s) => s.repairTwin).map((s) => s.twin[0]));
  vocabulary ??= buildVocab([...pages.values()].filter((page) => !wrapped.has(page.revid)).map((page) => twinParagraphs(page)));
  return vocabulary;
}

/**
 * A song quoted at the end of a story ('볏섬이나 나는 전토는', 고향) keeps its lines: its paragraphs,
 * one per line in the twin, become one paragraph joined by "\n", set off as a scene of its own so it is
 * a passage of its own.
 */
function keepSong(paragraphs, { first, lines }) {
  const at = paragraphs.indexOf(first);
  if (at < 0 || paragraphs.length < at + lines) throw new Error(`song "${first}" not found`);
  const song = paragraphs.slice(at, at + lines);
  if (song.some((line) => isBreak(line) || line.length > 20)) throw new Error(`song "${first}": unexpected lines ${JSON.stringify(song)}`);
  return [...paragraphs.slice(0, at), BREAK, song.join("\n"), ...paragraphs.slice(at + lines)];
}

let gonguVocabulary;
/** Word counts over gongu's lines (not the words a wrap may have cut at either end of a line). */
export function gonguVocab(records) {
  gonguVocabulary ??= buildVocab(
    STORIES.filter((s) => s.gongu).flatMap((s) =>
      baseParts(s, records.get(s.gongu)).flatMap((part) => part.split("\n").map((line) => line.trim().split(/\s+/).slice(1, -1).join(" "))),
    ),
  );
  return gonguVocabulary;
}

// A particle or ending that never stands alone as a word ('누웠어 요', '살 에', '겨를 도', '아내 는').
const BOUND = /^(?:은|는|이|가|을|를|의|에|에서|에게|께|도|만|요|다|고|며|서|지|던|든|니|나|냐|랴|와|과|로|으로|이고|이요|이다|이라|었다|았다|였다|었|았|였|부터|까지|처럼|조차|마다|란|이란)$/;
// Endings that run on from a verb stem or a noun ('달라붙 게', '몰려지 기도', '둔 들', '어데서 인지').
const ENDING = /^(?:게|기도|기는|기를|기만|기에|들|인지|이지|든지|라도|이라도|구나|군|군요|구려|지요|거든|더라|도록|니까|는데|은데)$/;
// A word ending in a particle or a connective ending ('그의', '모양으로', '부딪고', '평탄한').
const PARTICLE_END = /(?:의|로|는|은|을|를|에|와|과|고|며|면|게|가|도|만|나|서|던|한)$/;
// A pronoun with its particle ('나의', '그는').
const PRONOUN = /^(?:나|너|저|그)(?:의|는|를|가|도|만|와|에게|한테)$|^(?:내|네|제)가$/;
// A particle written apart only in the modern twins ('서책 뿐이었다', '그들 뿐은', '쳤다느니 보담').
const NOUN_PARTICLE = /^(?:뿐|만큼|만치|보담|처럼)[가-힣]*$|^(?:같이|보다)$/;
const QUOTATIVE_PARTICLE = /^(?:고|라고|이라고|란|이란|라는|라며|라니|라니까)$/;
const BLANK = /[ \t 　]/;

/**
 * respaceFromTwin lets the twin decide every gap it can reach, including around words the twin has
 * in another form ('괴이하다는' / '괴이하다 하는' → '괴이하다 는'). Here gongu's own spacing inside a
 * line wins wherever the two characters on either side of a gap are not next to each other in the
 * twin (matched, or paired as a same-length variant like 안해/아내), and wherever the twin's space
 * would leave a particle or ending on its own. Wraps and paragraph breaks stay as the twin decided.
 * With `twinSpacing` (타락자, whose gongu spacing is careless throughout) the twin decides every
 * aligned gap instead, within the limits noted in `decide`.
 */
function preferBaseSpacing(base, twin, paragraphs, twinLines, gonguWords, twinWords, { twinSpacing = false } = {}) {
  // gongu's characters and, for each, the gap after it inside its line (" " or ""), or null at a line end.
  const chars = [];
  const inline = [];
  for (const line of base.normalize("NFC").split("\n")) {
    const text = line.trim();
    let blank = false;
    for (const c of text) {
      if (BLANK.test(c)) {
        blank = true;
        continue;
      }
      if (chars.length && inline[chars.length - 1] !== null) inline[chars.length - 1] = blank ? " " : "";
      chars.push(c);
      inline.push("");
      blank = false;
    }
    if (chars.length) inline[chars.length - 1] = null;
  }
  // The twin's characters and the gap after each: "" or " " inside a paragraph, "\n" at its end.
  const twinChars = [];
  const twinGap = [];
  for (const p of twin) {
    if (isBreak(p)) continue;
    let blank = false;
    for (const c of String(p).normalize("NFC")) {
      if (BLANK.test(c) || c === "\n") {
        blank = true;
        continue;
      }
      if (twinChars.length && twinGap[twinChars.length - 1] !== "\n") twinGap[twinChars.length - 1] = blank ? " " : "";
      twinChars.push(c);
      twinGap.push("");
      blank = false;
    }
    if (twinChars.length) twinGap[twinChars.length - 1] = "\n";
  }
  // Where the twin itself is hard-wrapped (정조와 약가, 불), its space at a wrap is no evidence: mark those
  // gaps from its paragraphs with the lines kept (the same characters, plus any gloss a wrap had split).
  const twinWrap = new Uint8Array(twinChars.length);
  let t = 0;
  for (const p of twinLines ?? []) {
    if (isBreak(p)) continue;
    let sawWrap = false;
    for (const c of String(p).normalize("NFC")) {
      if (c === "\n") sawWrap = true;
      if (BLANK.test(c) || c === "\n") continue;
      if (t < twinChars.length && twinChars[t] === c) {
        if (sawWrap && t > 0) twinWrap[t - 1] = 1;
        t++;
        sawWrap = false;
      }
    }
  }
  const ma = alignChars(chars.map(foldChar).join(""), twinChars.map(foldChar).join(""));
  // Same-length variants pair up character by character, as in respaceFromTwin.
  const pair = Int32Array.from(ma);
  for (let i = 0; i < ma.length; ) {
    if (ma[i] >= 0) {
      i++;
      continue;
    }
    let e = i;
    while (e < ma.length && ma[e] < 0) e++;
    const from = i > 0 ? ma[i - 1] + 1 : 0;
    const to = e < ma.length ? ma[e] : twinChars.length;
    if (e - i <= 8 && to - from === e - i) for (let k = 0; k < e - i; k++) pair[i + k] = from + k;
    i = e;
  }
  const adjacent = (i) => pair[i] >= 0 && pair[i + 1] === pair[i] + 1 && !twinWrap[pair[i]];
  // No word space after character j: none inside gongu's line, or a wrap the twin runs on across.
  const joined = (j) => inline[j] === "" || (inline[j] === null && j + 1 < chars.length && adjacent(j) && twinGap[pair[j]] === "");
  // gongu's word running forward from `from`, or back to `to`.
  const word = (from) => {
    let w = "";
    for (let j = from; j < chars.length; j++) {
      w += chars[j];
      if (!joined(j)) break;
    }
    return coreToken(w);
  };
  const wordBefore = (to) => {
    let w = chars[to];
    for (let j = to - 1; j >= 0 && joined(j); j--) w = chars[j] + w;
    return coreToken(w);
  };
  // The twin's word running forward from its character k.
  const twinWord = (k) => {
    let w = "";
    for (let j = k; j < twinChars.length; j++) {
      w += twinChars[j];
      if (twinGap[j] !== "") break;
    }
    return coreToken(w);
  };
  const seen = (w) => gonguWords.get(w) ?? 0;
  const known = (w) => seen(w) + (twinWords.get(w) ?? 0);
  // A form taken by a modifier ('는', '갈', '딴'): '게', '데' after it are nouns ('가는 게', '딴 데').
  const modifier = (w) => {
    const c = w.charCodeAt(w.length - 1) - 0xac00;
    return c >= 0 && c < 11172 && (c % 28 === 4 || c % 28 === 8);
  };
  const ending = (l, r) => ENDING.test(r) && (!modifier(l) || /^(?:들|는데|은데)$/.test(r));
  // A space displaced by one character inside a gongu line ('가슴 이한결', '임자 가보고', '열 점이지
  // 났다', '끊으려면 서아니'), where the twin has it one character over ('가슴이 한결'): the twin's
  // two gaps win when gongu's split leaves a word found nowhere else in either edition and the
  // twin's does not.
  const shifted = new Map();
  for (let i = 0; i + 2 < chars.length; i++) {
    if (inline[i] === null || inline[i + 1] === null || inline[i] === inline[i + 1] || !adjacent(i) || !adjacent(i + 1)) continue;
    if (twinGap[pair[i]] !== inline[i + 1] || twinGap[pair[i + 1]] !== inline[i]) continue;
    const before = inline[i] === " " ? wordBefore(i) : wordBefore(i + 1);
    const ours = inline[i] === " " ? [wordBefore(i), word(i + 1)] : [wordBefore(i + 1), word(i + 2)];
    const theirs = inline[i] === " " ? [before + chars[i + 1], word(i + 2)] : [wordBefore(i), chars[i + 1] + word(i + 2)];
    if ([...ours, ...theirs].some((w) => !/^[가-힣]+$/.test(w))) continue;
    if (Math.min(...ours.map(known)) <= 1 && Math.min(...theirs.map(known)) >= 2) {
      shifted.set(i, inline[i + 1]);
      shifted.set(i + 1, inline[i]);
    }
  }
  // Walk the paragraphs as one stream; "\u0001" stands for a paragraph break.
  const decide = (i, gap) => {
    if (gap === "\n" || inline[i] === null || inline[i] === undefined) return gap;
    if (!adjacent(i)) return inline[i]; // also undoes a paragraph break the twin put inside a gongu line
    if (twinSpacing && gap !== inline[i] && gap !== "\u0001") {
      const l = wordBefore(i);
      const r = word(i + 1);
      if (!l || !r) return inline[i];
      if (gap === " ") {
        // The twin's word space, except before a particle or an ending ('서책뿐이었다', '쌀낟같이'),
        // inside a doubled word ('화끈화끈', '흥흥'), in '듯한', and inside a word gongu writes
        // whole elsewhere ('말할', '눈앞에').
        const next = twinWord(pair[i + 1]);
        if (!/[가-힣]/.test(chars[i])) {
          // After a full stop or a comma, but not '5원', 'C로부터' or '앉아요?란'.
          return /[.,!?…)]/.test(chars[i]) && /[가-힣]/.test(chars[i + 1]) && !QUOTATIVE_PARTICLE.test(next) ? " " : inline[i];
        }
        if (/\d/.test(chars[i + 1])) return inline[i];
        const keep =
          BOUND.test(next) || ending(l, next) || NOUN_PARTICLE.test(next) || /^같/.test(next) || next.startsWith(l) ||
          (/듯$/.test(l) && /^[하한할함해했싶]/.test(next)) || (seen(l + r) >= 3 && !/^(?:수|것|줄|리|데|터)$/.test(r));
        return keep ? "" : " ";
      }
      // The twin's join, except next to a mark, after a negation ('안 된다', '아니 하였다', '말 못할'),
      // before '같은', and where gongu's split is two common words that are rarer joined ('그 날',
      // '한 번', '대이기 전에': the period's spacing). '-하다' verbs are joined ('뒤숭숭하였다'),
      // not a quoted '오라 하고'.
      if (!/[가-힣]/.test(chars[i]) || !/[가-힣]/.test(chars[i + 1])) return inline[i];
      if (/^(?:안|못|아니)$/.test(l) || /^못/.test(r) || /^같/.test(r)) return " ";
      if (BOUND.test(r) || ending(l, r) || /^(?:이었|었|았|였|겠|습니|읍니)/.test(r)) return "";
      if (/^(?:하|한|할|함|해|했)/.test(r) && l.length >= 2 && !/[라다자냐까요]$/.test(l)) return "";
      return known(r) >= 3 && known(l) >= 3 && known(l + r) < Math.min(known(l), known(r)) ? " " : "";
    }
    if (shifted.has(i)) return shifted.get(i);
    if (gap === " " && inline[i] === "") {
      // The twin splits what gongu writes as one word: only when both halves are common words of
      // their own in gongu and the whole is not ('있는우리' → '있는 우리'; not '다다랐다' → '다 다랐다'),
      // or where a particle or ending runs into the next word ('그의입후가', '부딪고서로',
      // '모양으로나의', '인제나의').
      const l = wordBefore(i);
      const r = word(i + 1);
      if (!l || !r) return inline[i]; // a dash or other mark on its own: gongu's spacing
      if (BOUND.test(r) || ending(l, r)) return "";
      if (/고$/.test(l) && /^있/.test(r)) return " "; // '누르고있다' → '누르고 있다'
      if (l.length >= 2 && known(l + r) <= 1 && (PARTICLE_END.test(l) || PRONOUN.test(r))) return " ";
      return seen(l) >= 3 && seen(r) >= 3 && seen(l + r) <= 1 ? " " : "";
    }
    if (gap === "" && inline[i] === " ") {
      // The twin joins what gongu writes apart: only where gongu's space broke a word ('그 의',
      // '항례 이었고', '덮 친', '춘 심이', '달라붙 게', '몰려지 기도'), not '한참 멀거니', '들을
      // 적마다' or '흰 선을'.
      const l = wordBefore(i);
      const r = word(i + 1);
      if (!l || !r) return inline[i];
      // A syllable that is rarely a word of its own in the twins (not gongu: its broken words would count).
      const fragment = (w) => w.length === 1 && (twinWords.get(w) ?? 0) <= 2;
      const broken = BOUND.test(r) || ending(l, r) || /^(?:이었|었|았|였|겠|습니|읍니)/.test(r) || fragment(l) || fragment(r) || (seen(l) <= 1 && seen(r) <= 1) || (seen(l + r) >= 2 && Math.min(seen(l), seen(r)) <= 1);
      return broken ? "" : " ";
    }
    return gap;
  };
  const out = [];
  let current = "";
  let n = 0;
  let pending = null;
  for (const p of paragraphs) {
    if (isBreak(p)) {
      if (current) out.push(current);
      out.push(p);
      current = "";
      pending = null;
      continue;
    }
    if (current) pending = "\u0001";
    for (const c of p) {
      if (c === " " || c === "\n") {
        pending = pending === "\u0001" ? pending : pending === "\n" || c === "\n" ? "\n" : " ";
        continue;
      }
      if (n > 0 && (current || pending === "\u0001")) {
        const gap = decide(n - 1, pending ?? "");
        if (gap === "\u0001") {
          out.push(current);
          current = "";
        } else current += gap;
      }
      if (chars[n] !== c) throw new Error(`preferBaseSpacing: "${c}" is not gongu's "${chars[n]}"`);
      current += c;
      n++;
      pending = null;
    }
  }
  if (current) out.push(current);
  return out;
}

/**
 * U+2063 INVISIBLE SEPARATOR, put where splitSentences would see a sentence boundary that is not one: an
 * unmarked thought and the quotative verb after it ('다행히 우리 방이었으면!⁣ 하는 열망이'), and the
 * sentences of a short speech or aside (keepSpeeches). Removed after grouping. (After a closing quote
 * the chunker's own KO_RUNS_ON keeps '“…와.” 하신다' together.)
 */
const NOSPLIT = "\u2063";
// A quotative verb or particle that finishes the sentence of the quotation before it ('하고 묻는다',
// '하신다', '하였다', '이라 하는'). Not '하도', '하지만', '하기는' (adverbs and conjunctions).
const QUOTATIVE =
  "(?:하고|하고는|하고도|하고서|하구|하며|하면서|하면서도|하는(?! 수)|하니|하니까|하자|하자마자|하여|하여야|하였다|하였습니다|했다|하더니|하던|하다가|하매|하면|하곤|하신다|하신|하시며|하겠지요|하지(?= 않)|라고|이라고|라며|라는|란|라니까|이라|이란)(?=[\\s,.!?…]|$)";
// A paragraph that finishes the quotation before it: a quotative above, a particle ('고 불호령을'), or
// '한다.', '한 뒤', '한 것은', '한 마디 하고', '할 것이다' (not '한참', '한동안', '할머니').
const OPENS_WITH_QUOTATIVE = new RegExp(`^(?:${QUOTATIVE}|(?:고|는)(?=[\\s,])|한다(?=[\\s.,])|한(?= (?:뒤|후|것|마디))|할(?= 것이))`);
// An unmarked thought, then its verb ('…방이었으면! 하는 열망이').
const BEFORE_QUOTATIVE = new RegExp(`(?<=[가-힣][!?]) (?=${QUOTATIVE})`, "g");

/**
 * Clauses that finish, with no subject of their own, the sentence of the quotation before them
 * ('…잡으며, / “거기 무엇이 있다고 날다려 보라니?” / 간신히 귀에 들리리만큼 말하였다.'), though no
 * quotative verb links them. Each must follow a closing quote exactly once, at the start of a
 * paragraph or inside one ('“…걸었네.” 속으로 중얼중얼하였다.').
 */
const SPEECH_TAILS = {
  희생화: ["간신히 귀에 들리리만큼 말하였다.", "묻는다.", "속으로 중얼중얼하였다.", "고함을 지르고 뛰어가려다가", "투덜투덜 하면서 집을 나왔다."],
  빈처: [
    "사나운 어조로 몰풍스럽게 소리를 꽥 질렀다.",
    "혼자 이런 불평을 중얼거리었다.",
    "길이 탄식을 하고 그만 쓰러졌다.",
    "울음 소리를 떨면서 무너지는 듯이",
    "혼자 주고받고 한다.",
    "취한 소리로 중얼거리었다.",
    "말을 하려다가 나를 곁눈으로",
  ],
  "술 권하는 사회": ["스스로 탄식한다."],
  타락자: ["대수롭지 않게 말을 던졌다."],
  "신문지와 철창": ["혼잣말로 중얼중얼한다.", "넋두리를 끈치지 않는다."],
  "정조와 약가": ["메인 목이 짜내는 듯이 대답하였다.", "배앝는 듯이 한마디 던졌다.", "소리를 내자 대번에"],
  "서투른 도적": ["맘속으로 외치며 이 동전을"],
};

/**
 * Sentence ends that a dash carries on: '만일 … 일등표 두 장을 사지 않았던들 ― [the aside] 있었다. ―
 * 구경도 못 하고 돌아설 뻔하였다.' (gongu has it on one line). Each [before, after] must occur exactly
 * once, joined by a blank, which gets NOSPLIT.
 */
const DASH_SEAMS = {
  까막잡기: [["자리를 잡을 수 있었다.", "― 구경도 못 하고 돌아설 뻔하였다."]],
};

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * A paragraph that opens with a quotative ('하고 묻는다', '고 불호령을') continues the quotation before
 * it: gongu sets it on the next line, the twins as a paragraph of its own. It is joined on, so that the
 * chunker keeps the two in one passage; so is a paragraph in `tails` (SPEECH_TAILS). A tail's seam gets
 * NOSPLIT, since no quotative tells the chunker the sentence runs on. `used` counts the tails found.
 */
function joinQuotatives(paragraphs, tails = [], used = new Map()) {
  const out = [];
  for (const p of paragraphs) {
    const previous = out.at(-1);
    const closes = previous !== undefined && !isBreak(previous) && !isBreak(p) && /[”’]$/.test(previous);
    if (closes && tails.some((tail) => p.startsWith(tail))) out[out.length - 1] = `${previous} ${p}`;
    else if (closes && OPENS_WITH_QUOTATIVE.test(p)) {
      out[out.length - 1] = /^(?:고|는|라|란|이라|이란)/.test(p) ? previous + p : `${previous} ${p}`;
    } else out.push(p);
  }
  const markTails = (p) =>
    tails.reduce((text, tail) => text.replace(new RegExp(`(?<=[”’]) (?=${escapeRegExp(tail)})`, "g"), () => {
      used.set(tail, (used.get(tail) ?? 0) + 1);
      return `${NOSPLIT} `;
    }), p);
  return out.map((p) => (isBreak(p) ? p : keepSpeeches(markTails(p).replace(BEFORE_QUOTATIVE, `${NOSPLIT} `))));
}

// A short speech ('“… 오오! 나를 덥혀 주셔요! 북돋워 주셔요!”') or aside ('(이러다간 내가 죽겠구먼!
// 죽겠구먼! 어서 잠을 깨야지, 깨야지) 하면서도') stays in one passage: the blanks between its
// sentences get NOSPLIT, so groupProse never closes and reopens it after two words. That includes a
// blank after an aside inside a speech that ends in a full stop ('“나아래(그는 … 이렇게 발음하였다.) 이래
// 있는 사람은 밥도 안 주는기오?”'). In a longer speech only a short last sentence is bound to the one
// before ('…실상은 그렇지 안해! 본들 모른단 말이요.”'), so that a passage never opens on it alone.
const SPEECH_MAX = 120;
const keepSpeeches = (paragraph) =>
  paragraph.replace(/“[^“”\n]{2,}?”|\([^()\n]{2,}?\)/g, (speech) =>
    speech.length <= SPEECH_MAX
      ? speech.replace(/([.!?…]+\)?) (?=\S)/g, `$1${NOSPLIT} `)
      : speech.replace(/([.!?…]+) (?=[^.!?…“”]{1,20}[.!?…]*”$)/, `$1${NOSPLIT} `),
  );

// Errata apply to the story's whole text; parts are kept apart by a line that cannot occur in it.
const PART_SEPARATOR = "\n\n\u001EPART\u001E\n\n";
const cleanParagraph = (paragraph) => (isBreak(paragraph) ? paragraph : tidySpacing(dropGlosses(paragraph)));
// gongu (and 술 권하는 사회's page) type a dash as an ASCII hyphen ('후 - 한숨을', '오십 전 - 아침',
// '-문득') or a box-drawing ─ ('우리 둘이 ─ C와 나 ─'), where the twins and the rest of the book have
// ―. After the errata, which match the editors' notes ('꿈 속 - 편집자 주*') and some ─.
const dashes = (paragraph) =>
  isBreak(paragraph) ? paragraph : paragraph.replace(/(?<![0-9A-Za-z])-(?![0-9A-Za-z])/g, "―").replaceAll("─", "―");

/**
 * A story's text before its errata: its parts' paragraphs joined by blank lines, the parts by
 * PART_SEPARATOR; and the parts themselves ([{ part, paragraphs, ratio, stats }]).
 */
export function storyText(story, { page, record, pages, records }) {
  const vocab = twinVocab(pages);
  const twin = twinParagraphs(page, story.repairTwin ? { wrap: "repair", vocab } : undefined);
  const twinLines = twinParagraphs(page, { wrap: "keep" });
  const parts = record
    ? baseParts(story, record).map((base, i) => {
        const out = respaceFromTwin(base, twin, { vocab, label: `${story.title}${story.parts ? ` ${i + 1}` : ""}` });
        const paragraphs = preferBaseSpacing(base, twin, out.paragraphs, twinLines, gonguVocab(records), twinVocab(pages), story);
        return { part: story.parts ? i + 1 : 0, paragraphs, ratio: out.alignedRatio, stats: out.stats };
      })
    : [{ part: 0, paragraphs: story.straight ? twin.map(curlQuotes) : twin, ratio: 1 }];
  return { parts, text: parts.map((p) => p.paragraphs.map(cleanParagraph).join("\n\n")).join(PART_SEPARATOR) };
}

/** A story's parts, its errata applied: [{ part (0 when unnumbered), paragraphs (BREAK included), ratio, stats }]. */
export function storyParts(story, raw) {
  const { parts, text } = storyText(story, raw);
  const texts = applyErrata(text, ERRATA[story.title] ?? [], story.title).split(PART_SEPARATOR);
  const tails = SPEECH_TAILS[story.title] ?? [];
  const seams = DASH_SEAMS[story.title] ?? [];
  const used = new Map();
  const seamed = new Map();
  const bindSeams = (p) =>
    seams.reduce((text, [before, after]) => {
      const n = text.split(`${before} ${after}`).length - 1;
      seamed.set(before, (seamed.get(before) ?? 0) + n);
      return text.replace(`${before} ${after}`, `${before}${NOSPLIT} ${after}`);
    }, p);
  const out = parts.map((p, i) => {
    const paras = joinQuotatives(texts[i].split("\n\n").map((paragraph) => cleanParagraph(dashes(paragraph))).filter(Boolean), tails, used)
      .map((p) => (isBreak(p) ? p : bindSeams(p)));
    return { ...p, paragraphs: story.song ? keepSong(paras, story.song) : paras };
  });
  for (const tail of tails) {
    if (used.get(tail) !== 1) throw new Error(`${story.title}: speech tail "${tail}" found ${used.get(tail) ?? 0} time(s), expected 1`);
  }
  for (const [before] of seams) {
    if (seamed.get(before) !== 1) throw new Error(`${story.title}: dash seam "${before}" found ${seamed.get(before) ?? 0} time(s), expected 1`);
  }
  return out;
}

/** ‘ minus ’: above 0 when a passage leaves an inner thought open. */
const openThoughts = (text) => (text.match(/‘/g) ?? []).length - (text.match(/’/g) ?? []).length;

/**
 * groupProse balances only the double quotation marks, so a long inner thought in single ones
 * ('‘이 사람이 누구인가. 아마 이 집 하인인가 보다.’') can be cut in two; the halves are joined again
 * when together they stay under the hard cap.
 */
function joinOpenThoughts(passages) {
  const out = [];
  for (const passage of passages) {
    const previous = out.at(-1);
    if (previous !== undefined && openThoughts(previous.text) > 0 && openThoughts(passage.text) < 0 && previous.text.length + 1 + passage.text.length <= scaled(650, "ko")) {
      out[out.length - 1] = joinMarked(previous, passage);
    } else out.push(passage);
  }
  return out;
}

// A passage this short ('최주부는 눈이 부신 듯이 얼른 고개를 돌리며 혼자 중얼거렸다.', a scene's last
// line after a speech) joins the passage before it in the same scene, or else the one after, when the
// two together stay within groupProse's own limit for merging a fragment (max + 80, scaled).
const SHORT = 40;
const MERGED_MAX = scaled(320 + 80, "ko");
function joinShortPassages(passages) {
  const out = [];
  for (const passage of passages) {
    const previous = out.at(-1);
    if (previous !== undefined && (passage.text.length < SHORT || previous.text.length < SHORT) && previous.text.length + 1 + passage.text.length <= MERGED_MAX) {
      out[out.length - 1] = joinMarked(previous, passage);
    } else out.push(passage);
  }
  return out;
}

export const STORY_LIST = STORIES;

export default {
  id: "hyeon-jin-geon-stories",
  title: "현진건 단편선",
  englishTitle: "A Lucky Day and Other Stories",
  language: "ko",
  author: "현진건",
  category: "series-canons",
  yearLabel: "1920–1931",
  description:
    "「희생화」와 「빈처」에서 「운수 좋은 날」·「B사감과 러브레터」·「고향」을 거쳐 「서투른 도적」까지, 식민지 조선의 가난과 지식인의 번민을 그린 현진건의 단편 열아홉 편.",
  books: STORIES.map((story) => ({
    title: story.title,
    load: async (helpers) => {
      const [pages, records] = await loadSources(helpers);
      const page = pages.get(story.twin[0]);
      if (page.title !== story.twin[1]) throw new Error(`${story.title}: revision ${story.twin[0]} is "${page.title}"`);
      return { page, pages, records, record: story.gongu ? records.get(story.gongu) : null };
    },
    units: (raw, { groupProse }) => {
      const dropped = [];
      const units = storyParts(story, raw).flatMap(({ part, paragraphs: paras }) => {
        // A numbered part is cited by its bare number, a story without parts by its title.
        const section = part ? String(part) : story.title;
        const scenes = splitScenes(paras);
        const quoteStyle = detectQuoteStyle(scenes.flat().join(" "));
        // Each passage after a scene's first keeps what separates it from the one before (joinBefore): a
        // space, as groupProse joins sentences. The first of each scene after the first opens after a hard
        // break (byScene), which no merge crosses: the song (its lines joined by "\n") is a scene of its own.
        const passages = byScene(scenes, (scene) => {
          // Units with the marks groupProse added at their edges, for a later merge (keepMarks).
          const grouped = groupProse(scene, { quoteStyle, onDrop: (text) => dropped.push(`too long or a fragment (${text.length}): ${text.slice(0, 30)}`), marks: true });
          const joined = joinShortPassages(joinOpenThoughts(grouped.map((unit) => ({ ...unit, text: unit.text.replaceAll(NOSPLIT, "") }))));
          return joined.map((unit, i) => ({ section, text: unit.text, ...(i > 0 ? { joinBefore: " " } : {}), ...keepMarks(unit, unit.text) }));
        });
        return keepPlayable(passages, { onDrop: (_, reason) => dropped.push(reason) });
      });
      if (dropped.length) console.warn(`hyeon-jin-geon-stories: ${story.title}: ${dropped.length} passage(s) left out: ${dropped.join(", ")}`);
      return units;
    },
  })),
};

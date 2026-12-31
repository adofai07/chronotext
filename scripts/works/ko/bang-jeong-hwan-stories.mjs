// 방정환 (Bang Jeong-hwan, 1899–1931): his fairy tales, boys' stories and a children's play from 《어린이》,
// 1923–1930, in the modern-spelling Korean Wikisource transcriptions (imported from 공유마당, where the
// Korea Copyright Commission lists them as expired primary works). Pinned revisions, two api.php requests.
//
// Order: 15 tales, then 7 boys' stories, then the play, each group by its first 《어린이》 issue.
// Left out (see the plan): Arabian Nights / Aesop retellings (까치의 옷, 금도끼, 시골쥐 서울 구경), 벚꽃 이야기
// ("as told by 김기전"), 꼬부랑 할머니 (a near-duplicate of a 제일 짧은 동화 section), the old-orthography
// 소문만복래 and 1+1=, his translations and the adult novellas.
//
// Cleaning: the {{머리말}} header, licence tail and categories go (cleanWikitext); so do the serial
// citations in the body ('《어린이》 3권 1호 (1925년 신년호).'), each 칠칠단 chapter's repeated title line,
// the modern editors' glosses ('천냥(재산)', '60척 7촌(약 18.4m)', '父泣(부립 ; 아비는 울고)'), and the
// all-Hanja glosses (shared policy: 효남(孝男), 무도[無蹈]). The author's own asides stay ('나미꼬(순자의
// 일본 이름)'). The play's ';speaker / :line' markup becomes 'speaker: line', one speech per line.

import { cleanWikitext, groupSceneUnits, paragraphs, splitHeadings, wsBatch, wsGet } from "./_wikisource.mjs";
import { applyErrata, dropLines, keepPlayable, normalizeKo, stripHanjaGlosses } from "./_ko-text.mjs";
import { detectQuoteStyle, endsSentence, keepMarks } from "../../lib/chunker.mjs";
import { scaled } from "../../lib/languages.mjs";

/** 칠칠단의 비밀: one subpage per chapter, [revid, its title as printed at the head of the page]. */
const CHILCHILDAN = [
  [340825, "곡마단의 오뉘 꽃"],
  [340824, "슬픈 신세"],
  [340823, "이상한 노인"],
  [340826, "새로운 걱정과 설움"],
  [340827, "어두운 밤에"],
  [340828, "도망! 도망!"],
  [340829, "거리에서 울면서"],
  [340830, "뜻밖에 뜻밖에"],
  [340831, "힘으로보다 꾀로"],
  [340832, "자전거로 충돌"],
  [340833, "○○동 354"],
  [340834, "계교! 계교!"],
  [340835, "경찰서 힘으로"],
  [340836, "맞닥뜨린 불행"],
  [340837, "중국으로 중국으로"],
  [340838, "외로운 활동"],
  [340839, "대문 앞에서"],
  [340840, "이상한 편지"],
  [340841, "봉천의 깊은 밤"],
  [340842, "계교와 계교"],
  [340843, "이상한 암호"],
  [340844, "무서운 모험"],
  [340845, "문에서부터"],
  [340846, "무서운 칠칠단의 떼"],
  [340847, "무서운 죄악 내용"],
  [340848, "이상한 보고"],
  [340849, "땅속의 비밀 출입구"],
  [340850, "마굴을 빠져 나와"],
  [340851, "나다! 상호다"],
  [340853, "귀신 같은 계책"],
  [340854, "땅속의 비밀 길로"],
  [340855, "단장! 단장!"],
  [340856, "그리운 고국으로"],
];

/**
 * The books in reading order. `revid` pins the page. Section labels are the source's own: a story
 * without headings is one section labelled with its title (the citation then shows the title once),
 * and so is the opening before a story's first heading (미련이 나라's and 제일 짧은 동화's prefaces).
 * `sections` names the '== … ==' headings: "numbered" (the parts '1', '2', … as bare numbers), "scene"
 * (the play's '제1장' …, as printed), or the list of a story's titled episodes, in order.
 */
const BOOKS = [
  // Fairy tales (동화)
  // These two transcriptions type straight quotes; the 공유마당 text (and every other book) has curly ones.
  { title: "이상한 샘물", revid: 255459, curly: true },
  { title: "나비의 꿈", revid: 116384, curly: true },
  { title: "두더지의 혼인", revid: 263671 },
  { title: "4월 그믐날 밤", revid: 116291, br: "paragraph" },
  { title: "과거 문제", revid: 263670 },
  { title: "호랑이 형님", revid: 116293, br: "paragraph" },
  { title: "옹기 셈", revid: 263674 },
  {
    title: "미련이 나라",
    revid: 263686,
    sections: ["지고 간 대문", "성 쌓아 새 잡기", "물독 속의 도둑", "송아지와 밀가루 부대", "거꾸로 매단 절구", "자반 비웃을 먹은 뱀장어"],
  },
  { title: "무서운 두꺼비", revid: 263684 },
  { title: "방귀 출신 최덜렁", revid: 263685 },
  { title: "엉터리 병정", revid: 263687 },
  { title: "참된 동정", revid: 263688 },
  { title: "느티나무 신세 이야기", revid: 263689, sections: "numbered" },
  { title: "겁쟁이 도적", revid: 329428 },
  { title: "제일 짧은 동화", revid: 263691, sections: ["촛불", "이상한 실", "꼬부랑 이야기"] },
  // Boys' stories (소년 소설)
  { title: "영길이의 설움", revid: 263587 },
  { title: "동생을 찾으러", revid: 340567, sections: "numbered" },
  // Mostly ‘thoughts’ and one “speech”: track the double marks ('‘부우 ─’하고' defeats the single-mark heuristic).
  { title: "절영도 섬 너머", revid: 263589, quoteStyle: "curly" },
  { title: "칠칠단의 비밀", chilchildan: true },
  { title: "동무를 위하여", revid: 263593, sections: "numbered" },
  { title: "만년 셔츠", revid: 263594, sections: "numbered" },
  { title: "금시계", revid: 279810, sections: "numbered" },
  // Children's play (동화극)
  { title: "노래 주머니", revid: 388538, sections: "scene", play: true },
];

/**
 * Exact-match edits per page, applied to the cleaned text once each paragraph is on one line (each
 * must match exactly once). Four kinds:
 * - the modern editors' parenthetical glosses (천냥(재산), 60척 7촌(약 18.4m), 父泣(부립 ; 아비는 울고)…);
 * - Wikisource's own slips, checked against the 공유마당 text it was imported from (OKHC gongu records,
 *   e.g. gongu:9000571 이상한 샘물): misspellings (나뭇집 → 나뭇짐, 날아길래 → 날아가길래), words and two
 *   clauses it dropped (이상한 샘물's '깨끗한 샘물이 … 그것을 보니까,', 나비의 꿈's '하고, 꿈꾼 이야기를 …
 *   그 말을 듣고,'), and one gloss it added ('진셍 호멘(인천 방면)', absent from the 공유마당 text);
 * - keying slips shared by both transcriptions that make non-words in context (밤나다 → 밤마다, 경찰처 →
 *   경찰서, 상를 → 상을, 차리라 → 차라리, 지나지 목하고 → 못하고), stray spaces before punctuation
 *   ('비웃이었습니다 .') and inside words, often where a line or paragraph break fell ('위하 여', '서울\n\n을');
 * - quotation marks: a reversed or missing closing mark, and two stray opening marks in the play;
 * - punctuation: a period typed for the comma before a quotation its sentence runs into ('듣더니
 *   일시에. “에그머니!” 소리를 쳤습니다.') or after a '-니까' clause the sentence goes on from ('그 이름을
 *   보니까. 전수득, …'); and one typography for the whole book: '……' for the ellipsis ('‥‥‥.', '······.'),
 *   '─' for a dash typed as a hyphen ('두시-.'), an em dash ('뿡—') or the vowel ㅡ ('있거니ㅡ생각하고는'),
 *   the question mark inside the closing mark ('오나”?'),
 *   and with curlyQuotes, the 공유마당 text's own marks.
 */
const ERRATA = {
  "이상한 샘물": [
    ["천냥(재산)", "천냥"],
    ["나뭇집을", "나뭇짐을"],
    ["나느 그만", "나는 그만"],
    ["더 깊이 날아길래", "더 깊이 날아가길래"],
    ["좇아 들아갔었구려", "좇아 들어갔었구려"],
    ["조그만 웅덩이가 있고, 별안간", "조그만 웅덩이가 있고, 깨끗한 샘물이 졸졸졸 솟아서 가득하게 고여 있는데, 그것을 보니까, 별안간"],
  ],
  "나비의 꿈": [
    ["거기서 시골같이", "거기는 시골같이"],
    ["작년처럼 돈산에", "작년처럼 동산에"],
    ["아는 수가 있겠습니다.", "아는 수가 있겠습니까."],
    ["기러기를 봤습니다.", "기러기를 불렀습니다."],
    ['그럽니다."\n\n"아아, 알고말고요', '그럽니다."\n\n하고, 꿈꾼 이야기를 자세히 하였습니다. 기러기는 그 말을 듣고,\n\n"아아, 알고말고요'],
    ['"예그,', '"에그,'],
    ["눈을 점점 광채가", "눈을 점점 점점 광채가"],
    // The sister's speech lost its closing mark.
    ['누나가 쓸쓸하지 않으냐?\n\n분명히', '누나가 쓸쓸하지 않으냐?"\n\n분명히'],
    // Ellipses typed as six middle dots ('꾀꼴꼴꼴······.'), as '……' everywhere else.
    ["······", "……", 4],
  ],
  "두더지의 혼인": [
    ["60척 7촌(약 18.4m)", "60척 7촌"],
    // The Buddha is '60 cheok tall' (키), not '카'.
    ["카가 60척", "키가 60척"],
    ["하는 말들 듣고", "하는 말을 듣고"],
    ["살고 았다네", "살고 있다네"],
    ["옆을 지다나디지만", "옆을 지나다니지만"],
  ],
  "4월 그믐날 밤": [["더 판이 울려졌습니다", "더 판이 어울려졌습니다"]],
  "제일 짧은 동화": [["꼬부랑 강자지의", "꼬부랑 강아지의"]],
  "과거 문제": [
    ["父泣(부립 ; 아비는 울고)", "父泣"],
    ["夫歌(부가 ; 지아비는 노래부르고)", "夫歌"],
    ["婦舞(부무 ; 며느리는 춤추다.)", "婦舞"],
    ["노래를 부르면 불쌍한", "노래를 부르던 불쌍한"],
  ],
  // '아무 말 말고 보기만 하게' / '예, 아무 말 안 할 터입니다' ('날' for '말').
  "옹기 셈": [["아무 날 안할", "아무 말 안 할"]],
  "호랑이 형님": [
    ["잡혀먹히게 되었습니다..", "잡혀먹히게 되었습니다."],
    ["아들인지도 그것도", "아들인지 그것도"],
    ["곡 초하루와", "꼭 초하루와"],
    ["하도 이상에서", "하도 이상해서"],
  ],
  "미련이 나라": [
    ["한 농네에", "한 동네에"],
    ["비웃이었습니다 . 그러나", "비웃이었습니다. 그러나"],
    // A period typed for the comma before the quotation the sentence runs into (also in the 공유마당 text).
    ["좋을 듯해서.", "좋을 듯해서,"],
    // The question mark typed after the closing mark (both texts), as everywhere else inside it.
    ["갔다 오나”?", "갔다 오나?”"],
    ["끌고 오려나”?", "끌고 오려나?”"],
  ],
  "무서운 두꺼비": [["동이(물그릇)", "동이"]],
  "방귀 출신 최덜렁": [
    ["상를 물려", "상을 물려"],
    // An em dash (both texts), as '─' everywhere else.
    ["뿡— 하고", "뿡─ 하고"],
  ],
  "느티나무 신세 이야기": [
    ["병화(전쟁)", "병화"],
    ["자세히 알았습니.", "자세히 알았습니다."],
    // A paragraph break typed inside a word, and a stray space (both in the 공유마당 text too).
    ["봄도 다 가\n\n고 여름이", "봄도 다 가고 여름이"],
    ["늙은이 들이 장기판", "늙은이들이 장기판"],
  ],
  "영길이의 설움": [
    ["가슴을 더울 쓸쓸하게", "가슴을 더욱 쓸쓸하게"],
    ["그 집 때문을", "그 집 대문을"],
  ],
  "동생을 찾으러": [
    ["상호는 소리치면서", "창호는 소리치면서"],
    ["안타깝게 무르던", "안타깝게 부르던"],
    ["진셍 호멘(인천 방면)", "진셍 호멘"],
    ["우편국을 향햐여", "우편국을 향하여"],
    ["외마다 소리", "외마디 소리"],
    ["○○정(동)", "○○정"],
    ["아득한 것 같았습니다\n\n그때 언뜻", "아득한 것 같았습니다.\n\n그때 언뜻"],
    // The whistle had just sounded ('호각 소리가 일어나자').
    ["호각을 본 사람은", "호각을 분 사람은"],
    ["전표가 달려고 또", "전표가 달렸고 또"],
    // The line break the 공유마당 text has here was lost, with its space.
    ["소리가 들렸습니다.네 사람의", "소리가 들렸습니다. 네 사람의"],
    ["아무래도하는 수가", "아무래도 하는 수가"],
    ["지내는 터인데,이제", "지내는 터인데, 이제"],
    ["슬프게 날뿐이었습니다", "슬프게 날 뿐이었습니다"],
    // …and in both texts: a doubled syllable, a missing space after a comma.
    ["이 방이이야요", "이 방이야요"],
    ["네,네, 안녕히", "네, 네, 안녕히"],
    // Periods typed for the comma before a quotation the sentence runs into.
    ["듣더니 일시에.", "듣더니 일시에,"],
    ["뒤축으로 차니까.", "뒤축으로 차니까,"],
    ["버린 것인데.", "버린 것인데,"],
    // A dash typed as hyphens (both texts), as '─' everywhere else.
    ["‘오빠-오빠-’하고", "‘오빠─오빠─’하고"],
  ],
  "절영도 섬 너머": [
    ["밥마다 아침마다", "밤마다 아침마다"],
    ["있었습니다 . 일본으로", "있었습니다. 일본으로"],
    ["야단맞는다…….우리가", "야단맞는다……. 우리가"],
  ],
  // Dashes typed as hyphens, as '─' everywhere else ('두시-.' in both texts; the 공유마당 text drops the other).
  "칠칠단의 비밀/1": [["뛰는 재주-그거야말로", "뛰는 재주─그거야말로"]],
  "칠칠단의 비밀/4": [["차리라 죽여나", "차라리 죽여나"]],
  // A period typed for a comma (both texts): '도망이라도 해나갈까 하였으나, 순자는 … 할 수가 없었습니다.'
  "칠칠단의 비밀/5": [["해나갈까 하였으나.", "해나갈까 하였으나,"]],
  "칠칠단의 비밀/7": [
    ["길을 도록 돌아설", "길을 도로 돌아설"],
    ["캄캄한 밤 새로 두시-.", "캄캄한 밤 새로 두시─."],
  ],
  "칠칠단의 비밀/8": [["아침에 서울\n\n을 떠나고", "아침에 서울을 떠나고"]],
  "칠칠단의 비밀/18": [["젊은 소님은", "젊은 손님은"]],
  "칠칠단의 비밀/15": [["그후에 잡히지", "그 후에 잡히지"]],
  "칠칠단의 비밀/19": [["휘휘 들러보면서", "휘휘 둘러보면서"]],
  "칠칠단의 비밀/21": [["손등으로‘똑똑", "손등으로 ‘똑똑"]],
  "칠칠단의 비밀/25": [
    ["지나지 목하고", "지나지 못하고"],
    ["들렀을 떼에", "들렀을 때에"],
  ],
  "칠칠단의 비밀/26": [
    ["문지가 단원이", "문지기 단원이"],
    ["없는 지라‘이제는", "없는지라 ‘이제는"],
  ],
  "칠칠단의 비밀/27": [
    ["속으로 상초는", "속으로 상호는"],
    // …and the speech's missing closing mark.
    ["세 팬지 네 패인지 있습니다.", "세 패인지 네 패인지 있습니다.”"],
  ],
  "칠칠단의 비밀/32": [
    ["길다린 채찍", "길다란 채찍"],
    ["옆에 쓰러 진 상호", "옆에 쓰러진 상호"],
  ],
  // A stray closing mark inside the thought ('‘아아’ 이제는 큰일 났구나! … 쥐로구나!’).
  "칠칠단의 비밀/33": [["‘아아’ 이제는", "‘아아 이제는"]],
  "동무를 위하여": [
    ["조력(돕는 것)", "조력"],
    ["밤나다 밤마다", "밤마다 밤마다"],
    ["포상식(표창식)", "포상식"],
    ["언해(사전)", "언해"],
    ["군을 위하 여 꼭", "군을 위하여 꼭"],
  ],
  "만년 셔츠": [
    ["수신(도덕)", "수신"],
    ["안창남(安昌南 ; 비행사)", "안창남"],
    ["그를 , 보고", "그를, 보고"],
    ["운동틀(철봉)", "운동틀"],
    // The comma typed one word late, like the period below.
    ["겨울도 겨울 몹시도 , 추운", "겨울도 겨울, 몹시도 추운"],
    ["답보(제자리걸음)", "답보"],
    ["삼 보(세걸음)", "삼 보"],
    ["되란 말이다 누구든지 셔츠가 . 없으면", "되란 말이다. 누구든지 셔츠가 없으면"],
    ["뚜벅뚜벅 걸아가면서", "뚜벅뚜벅 걸어가면서"],
    ["소리는 , 우는", "소리는, 우는"],
    // '…궁둥이를 때리면서 ‘궁둥이가 무거워…’'.
    ["기운 구둥이를", "기운 궁둥이를"],
    // A period typed for a comma (both texts): '우리는 … 있으니까, 두 식구가 … 나눠 주라고 하셨으므로'.
    ["잘 수 있으니까. 두 식구가", "잘 수 있으니까, 두 식구가"],
  ],
  금시계: [
    // An opening mark typed for the closing one.
    ["나올 것이 있어야지.“", "나올 것이 있어야지.”"],
    ["경찰처로", "경찰서로"],
    // 'Money for one packet of medicine': spaced as '약한 첩살' (weak … concubine), over a line wrap.
    ["약한 첩살 돈이나마", "약 한 첩 살 돈이나마"],
    ["잔신부름을", "잔심부름을"],
    ["효남이의 선생님의 찾아보고", "효남이의 선생님을 찾아보고"],
    ["선생을 일변으로 놀라면서", "선생은 일변으로 놀라면서"],
    ["이게 웬이겠습니까", "이게 웬일이겠습니까"],
    ["않느냐…….너는", "않느냐……. 너는"],
    ["‘오오,어머니!", "‘오오, 어머니!"],
    ["눈물이 비 오 듯", "눈물이 비 오듯"],
    // A period typed for a comma (both texts): '그 이름을 보니까, 전수득, 바로 … 그 급사 아이 이름입니다.'
    ["그 이름을 보니까.", "그 이름을 보니까,"],
    // Two-dot leaders ('편지‥‥‥.'), as '……' everywhere else.
    ["‥‥‥", "……", 2],
    // A dash typed as the vowel ㅡ, as '─' everywhere else.
    ["있거니ㅡ생각하고는", "있거니─생각하고는"],
  ],
  "노래 주머니": [
    ["노인(나무 장수)", "노인"],
    ["촌(마을)", "촌"],
    ["촌(시골)", "촌"],
    ["오른편(내의 끝쪽)", "오른편"],
    ["기진맥진하여(지칠 대로 지쳐)", "기진맥진하여"],
    // This edition prints speeches without quotation marks; two opening marks were left behind.
    ["(벙글벙글 웃으면서) “노래도", "(벙글벙글 웃으면서) 노래도"],
    ["큰소리로) “예끼놈!", "큰소리로) 예끼놈!"],
    ["사람이 란 놈들은", "사람이란 놈들은"],
    // '나서⏎서 둘러앉는다' in the 공유마당 text: the line break moved a syllable.
    ["멀찍이 나서 서둘러앉는다", "멀찍이 나서서 둘러앉는다"],
  ],
};

/**
 * The serial citations at the end of an installment ('《어린이》 3권 1호 (1925년 신년호).', '(《어린이》
 * 1926년 4월호의 부록 《어린이세상》 6호)', '(《어린이세상》 호수 알 수 없음)'), and how many each book has.
 */
const CITATION = /^\(?《어린이(세상)?》.{0,50}$/;
const CITATIONS = { "미련이 나라": 5, "느티나무 신세 이야기": 2, "동생을 찾으러": 9, "칠칠단의 비밀": 13 };

// ── Fetching ─────────────────────────────────────────────────────────────────

const REVIDS = BOOKS.flatMap((b) => (b.chilchildan ? CHILCHILDAN.map(([revid]) => revid) : [b.revid]));
let batch;
/** Every page in two pinned api.php requests, shared by all the books' loads. */
const pages = (helpers) => (batch ??= wsBatch(helpers, { revids: REVIDS }, { name: "bang-jeong-hwan" }));

// ── Cleaning ─────────────────────────────────────────────────────────────────

/**
 * A page's plain text: wikitext cleaned, Korean normalised, citations gone, each paragraph on one line
 * (hard wraps joined, so errata can span them; the play keeps its ';speaker' / ':line' lines), then
 * the errata and the all-Hanja glosses (shared policy: 효남(孝男), 무도[無蹈], 밖남산[外南山]).
 */
function cleanPage(content, key, { br = "line", indent = "paragraph", curly = false, citations } = {}) {
  let text = cleanWikitext(content, { br, indent });
  text = normalizeKo(text);
  if (citations) citations.count += text.split("\n").filter((line) => CITATION.test(line.trim())).length;
  text = dropLines(text, [CITATION], { label: key, strict: false });
  const wrap = indent === "keep" ? "keep" : "space";
  text = splitHeadings(text)
    .map((s) => [s.level ? `${"=".repeat(s.level)} ${s.title} ${"=".repeat(s.level)}` : "", ...paragraphs(s.body, { wrap })].filter(Boolean).join("\n\n"))
    .join("\n\n");
  if (ERRATA[key]) text = applyErrata(text, ERRATA[key], key);
  if (curly) text = curlyQuotes(text, key);
  return stripHanjaGlosses(text);
}

/**
 * Straight quotation marks → curly ones, as the 공유마당 text prints them: within each paragraph the
 * marks of each kind alternate open, close ('"아이고, …늦으셨소?" 하고', "'으앙 으앙'하고"). A
 * paragraph with an odd number of either mark, or an opening mark glued to the word before it, throws.
 */
function curlyQuotes(text, key) {
  return text
    .split("\n")
    .map((line) => {
      for (const [mark, open, close] of [['"', "“", "”"], ["'", "‘", "’"]]) {
        const parts = line.split(mark);
        if (parts.length % 2 === 0) throw new Error(`${key}: unpaired ${mark} in "${line.slice(0, 60)}…"`);
        line = parts.reduce((out, part, i) => {
          if (i === 0) return part;
          const opening = i % 2 === 1;
          if (opening && /[가-힣]$/.test(out)) throw new Error(`${key}: ${mark} opens after a word in "…${out.slice(-20)}"`);
          return out + (opening ? open : close) + part;
        }, "");
      }
      return line;
    })
    .join("\n");
}

/** [{ section, paras }] for one book's raw pages. */
function sectionsOf(book, raw) {
  const citations = { count: 0 };
  const checkCitations = () => {
    if (citations.count !== (CITATIONS[book.title] ?? 0)) throw new Error(`${book.title}: ${citations.count} serial citation line(s), expected ${CITATIONS[book.title] ?? 0}`);
  };
  if (book.chilchildan) {
    const chapters = raw.map(({ content }, i) => {
      const [, title] = CHILCHILDAN[i];
      const n = i + 1;
      const key = `칠칠단의 비밀/${n}`;
      // The chapter title heads the page as its first paragraph ('1. 곡마단의 오뉘 꽃'); it becomes the
      // label, as a numbered chapter with its own title ('제1장 곡마단의 오뉘 꽃').
      const paras = paragraphs(cleanPage(content, key, { citations }));
      if (paras[0] !== `${n}. ${title}`) throw new Error(`${key}: expected the title line first, found "${paras[0]}"`);
      return { section: `제${n}장 ${title}`, paras: paras.slice(1) };
    });
    checkCitations();
    return chapters;
  }
  const text = cleanPage(raw.content, book.title, { br: book.br, indent: book.play ? "keep" : "paragraph", curly: book.curly, citations });
  checkCitations();
  const out = [];
  for (const s of splitHeadings(text)) {
    // The author's staging notes ('상연할 때') are not part of the play.
    if (book.play && s.title === "상연할 때") continue;
    // The heading the source has next: '1', '2', … for numbered parts, '제1장' … for the play's scenes.
    const n = out.filter((section) => section.section !== book.title).length + 1;
    const expected =
      s.level === 0 ? "" : book.sections === "numbered" ? `${n}` : book.sections === "scene" ? `제${n}장` : Array.isArray(book.sections) ? book.sections[n - 1] : undefined;
    if (s.title !== expected) throw new Error(`${book.title}: unexpected heading "${s.title}" (expected "${expected}")`);
    out.push({ section: s.level === 0 ? book.title : s.title, paras: book.play ? playParagraphs(s.body) : paragraphs(s.body) });
  }
  if (Array.isArray(book.sections) && out.filter((section) => section.section !== book.title).length !== book.sections.length) {
    throw new Error(`${book.title}: missing episodes`);
  }
  return out;
}

// ── The play ─────────────────────────────────────────────────────────────────

/** The two songs printed line by line: first line → lines per stanza. Lines are joined by '\n', stanzas by '\n\n'. */
const SONGS = { "산 속에 숲 속에 또드락딱": [4], "바가지가 흘러간다.": [4, 4] };

/** Speaker labels were letter-spaced to an even width in print ('괴 수', '소 년1'); read them as names. */
function speakerName(label) {
  return label
    .replace(/^(\S) (\S)$/, "$1$2")
    .replace(/^소 ?년 ?(\d.*)$/, "소년 $1")
    .replace(/^소년 ?일동$/, "소년 일동");
}

/** ';speaker' / ':line' speeches → 'speaker: line'; stage directions stay as they are; songs keep their lines. */
function playParagraphs(body) {
  const blocks = body.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const speech = /^;\s*(.+)\n(:[\s\S]+)$/.exec(block);
    if (speech) {
      const lines = speech[2].split("\n").map((line) => line.replace(/^:\s*/, "").trim());
      out.push(`${speakerName(speech[1].trim())}: ${lines.join(" ")}`);
      continue;
    }
    if (/^[;:]/m.test(block)) throw new Error(`노래 주머니: unexpected speech markup "${block.slice(0, 60)}"`);
    const stanzas = SONGS[block];
    if (stanzas) {
      // One item, so a passage never ends between its stanzas; a stanza break is a blank line (shown as a gap).
      const song = [];
      for (const n of stanzas) {
        song.push(blocks.slice(i, i + n).join("\n"));
        i += n;
      }
      out.push(song.join("\n\n"));
      i--;
      continue;
    }
    out.push(block.replace(/\s*\n\s*/g, " "));
  }
  return out;
}

/** A stage direction that continues the speech before it ('하면서 벌떡벌떡 일어서서…'). */
const RUNS_ON = /^(하고|하면서|하며|하는데|하니까|하고는)[\s,]/;
/** A speech line, 'speaker: line'. */
const SPEECH = /^[가-힣 0-9,]+: /;

/**
 * Play passages: whole speeches and directions, one per line, grouped to the language's passage size
 * (90–240 characters, closing once past 165). A speech is never split (the longest is 340
 * characters, under the 488 cap); a passage does not end on a line that leaves its sentence open
 * ('(독창)', '…우는 소리로,') or just before a direction that continues the speech ('하면서 …').
 */
function groupPlay(items, { target = scaled(220, "ko"), max = scaled(320, "ko"), hardMax = scaled(650, "ko"), min = scaled(120, "ko") } = {}) {
  const passages = [];
  let buffer = [];
  let length = 0;
  const flush = () => {
    if (buffer.length) passages.push(buffer.join("\n"));
    buffer = [];
    length = 0;
  };
  // A stage direction that runs on into a speech it cannot share a passage with ('…좌우로 늘어선다.
  // 괴수는 일일이 그 보고를 듣고 한참이나 고개를 숙이고 있다가,' / '괴수: 흐흠! …') is cut after its last
  // sentence, so the open clause travels with the speech.
  items = items.flatMap((item, i) => {
    const next = items[i + 1];
    if (!next || SPEECH.test(item) || endsSentence(item) || item.length + 1 + next.length <= hardMax) return [item];
    const cut = [...item.matchAll(/[.!?][”’"']* /g)].at(-1);
    return cut ? [item.slice(0, cut.index + cut[0].length - 1), item.slice(cut.index + cut[0].length)] : [item];
  });
  items.forEach((item, i) => {
    if (item.length > hardMax) throw new Error(`노래 주머니: a speech over ${hardMax} characters`);
    const next = length + (buffer.length ? 1 : 0) + item.length;
    const holds = buffer.length && (!endsSentence(buffer.at(-1)) || RUNS_ON.test(item)) && next <= hardMax;
    if (buffer.length && next > max && !holds) flush();
    buffer.push(item);
    length += (length ? 1 : 0) + item.length;
    const following = items[i + 1] ?? "";
    const runsOn = RUNS_ON.test(following) && length + 1 + following.length <= hardMax;
    if (length >= target && endsSentence(item) && !runsOn) flush();
  });
  // A short tail (the closing '─ 막 닫음 ─') joins the passage before it.
  if (buffer.length && length < min && passages.length && passages.at(-1).length + 1 + length <= hardMax) passages.push([passages.pop(), ...buffer].join("\n"));
  else flush();
  return passages;
}

// ── Passages ─────────────────────────────────────────────────────────────────

/**
 * A quotative that finishes the sentence of the quotation before it ('하고, 물었습니다.', '하였습니다.',
 * '부르짖으며, …', '이야기하는 중에도', '할 적에', '할 뿐이었습니다'), or a noun the quotation qualifies ('“아야야!”
 * 소리가 연거푸 나면서', '“…” 말을 듣고', '“…” 말씀하는 외삼촌'); '말' only as a whole word, never '말채찍'.
 */
const TAG_WORD =
  "(?:하고|하고는|하고들|하면서|하며|하는|하는데|하니까|하니|하므로|하자|하다가|하였[가-힣]*|하셨[가-힣]*|하더[가-힣]*|하거[가-힣]*|하기도|하시는|하여|했[가-힣]*|합니다|한다|고|는|라고|라는|란|[가-힣]+(?:하고|으며|며|면서|더니)|[가-힣]+하는|[가-힣]*할(?= (?:때|적|틈|뿐))|소리(?:가|를|와|도|만|에)?|말(?:을|이|에|도)?|말씀[가-힣]*)(?=[\\s,.!?…]|$)";
const TAG = new RegExp(`^${TAG_WORD}`);

/** The same after an unquoted thought or letter ('…만났으면!' / '하는 것이 그들의 소원이었습니다.', '…드나드는구나!' / '생각할 때에'). */
const THOUGHT_TAG = /^(?:하고|하고는|하면서|하며|하는 것[이을은]?|하였습니다|하였다|고|하니까|하자|[가-힣]*할 때[가-힣]*)(?=[\s,.!?…]|$)/;

/**
 * Korean prints each speech on its own line and the quotative that closes the sentence on the next
 * ('“악! 악!”' / '부르짖으며, 얼굴을 숙이고…'). Joining them keeps a speech and its tag in one passage;
 * the words are unchanged (paragraphs are joined by a space inside a passage anyway).
 */
function joinTags(paras) {
  const out = [];
  for (const p of paras) {
    const previous = out.at(-1) ?? "";
    const quoted = /[”’"'」』]$/.test(previous);
    const tagged = quoted ? TAG.test(p) : /[.!?…]$/.test(previous) && THOUGHT_TAG.test(p);
    if (tagged) out[out.length - 1] += ` ${p}`;
    // A tag with its own subject ('상호가 속살거렸습니다.'): the speech and the tag's sentence become one.
    else if (quoted && speechTag(p)) out[out.length - 1] += `${JOINER} ${p}`;
    else out.push(p);
  }
  return out;
}

/**
 * A paragraph whose first sentence reports the speech or thought just before it ('“여기다! …”' /
 * '상호가 속살거렸습니다.', '“앗!”' / '상호의 입에서는 저절로 부르짖는 소리가 나왔습니다.', '“요놈아! …”' /
 * '귀신같이 호령하면서, …', '“…이상한 일이예요.”' / '소년과 소녀는 … 이렇게 수군거렸습니다.', '“앗, 이거
 * 실례하였습니다.”' / '앉았던 손님이 … 사과의 말을 하면서 …', '‘…되려노……?’' / '생각하면, 가슴이 답답하였습니다.'):
 * a speech verb early in it, and no connective opening a new sentence ('그래도 이 미련한 양반은 호령하는
 * 소리도…'). Or it opens on the speaker's voice (VOICE: '“…아직 못 되었니?”' / '수득이 어머니의 근심스런 소리가
 * … 들리었습니다.', '언니의 말 소리도 울음에 떨리면서', '효남이의 말끝은 울음이 섞이어서 떨렸습니다.').
 */
const SPEECH_VERB =
  /속살거|중얼거|수군거|소곤거|부르짖|소리치|소리쳐|소리쳤|소리를 쳤|소리를 질|호령하|호령했|묻는 소리|(?<![가-힣])(?:물었|부르며|부르면서|부르던|불렀|웃었|외치|외쳤|말을 하면서|말을 하며)/;
const VOICE = /^(?:[가-힣]+ ){0,2}[가-힣]+의 (?:[가-힣]+ )?(?:말 ?소리|소리|말끝)[가-힣]? /;
function speechTag(p) {
  if (/^[“‘"'「『]|^(?:그러나|그래도|그리고|그러니까|그래서|그런데|그때|이렇게|이런|이 )/.test(p)) return false;
  if (/^(?:생각하면|생각하니|대답을 하자)/.test(p) || VOICE.test(p)) return true;
  const first = /^.*?[.!?…]+[”’]*(?= |$)/.exec(p)?.[0] ?? p;
  const verb = SPEECH_VERB.exec(first);
  // A verb with its own indirect quotation reports another remark ('일동은 … 어서 가자고 소리쳤습니다').
  return verb !== null && verb.index < 40 && !/[가-힣](?:자|라|냐|다)고 $/.test(first.slice(0, verb.index));
}

/**
 * Hidden from the sentence splitter by a word joiner after the punctuation (removed again after
 * grouping), so no passage ends there: a quotation closed by its quotative ('…알지요.” 하였습니다.',
 * '…무어냐?” 고 묻는 것인데'). The chunker itself runs on only before a 하- or 라-form ('…” 하고',
 * '…” 라고'); this also covers '고', '는', '…하며', '소리가', '말을' and the like.
 */
const JOINER = "\u2060";
const QUOTE_TAG = new RegExp(`([.!?…]+[”’"'」』]+) (?=${TAG_WORD})`, "g");
const THOUGHT_END = new RegExp(`([.!?…]+) (?=${THOUGHT_TAG.source.slice(1)})`, "g");
const guardTags = (paragraph) =>
  paragraph
    .replace(QUOTE_TAG, `$1${JOINER} `)
    .replace(THOUGHT_END, `$1${JOINER} `)
    // …and a quotation reported by the sentence after it, within a paragraph ('…탐지하면 된다!’ 창호는 소리치면서 …').
    .replace(/([.!?…]+[”’]+) (?=\S)/g, (match, end, at, text) => (speechTag(text.slice(at + match.length)) ? `${end}${JOINER} ` : match));
/** Every sentence end in `text` hidden from the splitter. */
const hideEnds = (text) => text.replace(/([.!?…]+[”’"'」』)\]]*) (?=\S)/g, `$1${JOINER} `);

/**
 * A ‘thought’ or quoted remark is one piece of its sentence ('‘최 덜렁이라지? 최 덜렁이라지’ 하고'), so
 * no passage ends inside one: the sentence ends within each ‘…’ (up to THOUGHT_MAX characters) are
 * hidden, and a thought that runs over paragraphs ('‘그렇다! … 수득이가 쫓겨난다.' / '그가 쫓겨나면 …' /
 * '… 더 불쌍하다.’ 효남이는…') is made one paragraph first. The chunker tracks only the double marks.
 */
const THOUGHT_MAX = 300;
/** Where the ’ (or `close`) closing the ‘ (or `open`) at `at` is, or -1. */
function closeOf(text, at, open = "‘", close = "’") {
  let depth = 0;
  for (let i = at; i < text.length; i++) {
    if (text[i] === open) depth++;
    else if (text[i] === close && --depth === 0) return i;
  }
  return -1;
}
/** The first ‘ in `text` left open at its end, or -1. */
function openThought(text) {
  for (let at = text.indexOf("‘"); at >= 0; ) {
    const close = closeOf(text, at);
    if (close < 0) return at;
    at = text.indexOf("‘", close + 1);
  }
  return -1;
}
function guardThoughts(paras) {
  const out = [];
  for (let i = 0; i < paras.length; i++) {
    let paragraph = paras[i];
    const at = openThought(paragraph);
    if (at >= 0) {
      let joined = paragraph;
      for (let j = i + 1; j < paras.length && joined.length - at <= THOUGHT_MAX; j++) {
        joined += ` ${paras[j]}`;
        const close = closeOf(joined, at);
        if (close < 0) continue;
        if (close - at <= THOUGHT_MAX) [paragraph, i] = [joined, j];
        break;
      }
    }
    out.push(hideQuoted(paragraph, "‘", "’", THOUGHT_MAX));
  }
  return out;
}

/** `paragraph` with the sentence ends inside each open…close quotation of up to `max` characters hidden. */
function hideQuoted(paragraph, open, close, max) {
  let hidden = "";
  let from = 0;
  for (let at = paragraph.indexOf(open); at >= 0; at = paragraph.indexOf(open, from)) {
    const end = closeOf(paragraph, at, open, close);
    if (end < 0) break;
    const quotation = paragraph.slice(at, end);
    hidden += paragraph.slice(from, at) + (end - at <= max ? hideEnds(quotation) : quotation);
    from = end;
  }
  return hidden + paragraph.slice(from);
}

/**
 * A short “speech” counts as one sentence too: its inner exclamations ('“여기다! 여기다! 이리 오너라.”')
 * no longer fill the grouper's four-sentence passage before the speech's tag is reached, and no
 * passage closes inside it. A paragraph keeps its speeches' sentence ends when hiding them would make
 * a sentence (lead-in, speech and tag) longer than SENTENCE_MAX.
 */
const SPEECH_MAX = 160;
const SENTENCE_MAX = 300;
function guardSpeech(paras, splitSentences) {
  return paras.map((paragraph) => {
    const hidden = hideQuoted(paragraph, "“", "”", SPEECH_MAX);
    const longest = Math.max(...splitSentences(hidden).map((sentence) => sentence.length));
    return longest <= SENTENCE_MAX ? hidden : paragraph;
  });
}

/**
 * Runs kept in one passage, as [from, to] in a book's paragraphs joined by spaces (`from` occurs once
 * in the book; `to` is its first match after `from`, or `from` itself when left out): the paragraphs
 * are merged and the sentence ends between `from` and the end of `to` hidden. Used for sentences the
 * splitter would cut at an inner '!' or '?', for quotatives with no 하고 ('…그랬습니다.” 능청스럽게
 * 비틀거리면서'), for a lead-in whose sentence runs through several speeches to its tag ('사람들이
 * 모여들면서, “…!” “…!” “…!” 하고 … 보고 들었습니다.'), for a sentence that runs on after a ‘sound’
 * or ‘thought’ ('‘쿵쾅쾅 쿵쾅쾅!’ 안에서 듣기에…', '‘인제는 틀렸구나!’ 쭈뼛하여…'), for an unquoted note
 * with its lead-in and closing sentence, and for a speech a little over SPEECH_MAX that still fits one
 * passage (raising SPEECH_MAX instead cuts three other speeches from their lead-ins or tags).
 */
const KEEP = {
  // An unquoted thought: two questions closed by '하고'.
  "이상한 샘물": [["혹시 다치지나 아니하였을까? 무슨 무서운"]],
  "4월 그믐날 밤": [["사람들이 모여들면서,", "하고 기쁜 낯으로"]],
  // One sentence: the four numbered questions ('1. 네가 제일 좋아하는 게 무어냐? 2. …'), then the four set answers.
  "엉터리 병정": [["시험 문제는,", "하고 대답하여야 하는 것이었습니다."]],
  "겁쟁이 도적": [["서로 얼굴을 바라다보면서,", "하고 중얼거리더니,"]],
  "동생을 찾으러": [
    ["아아, 반가워라! 감사해라!"],
    // 창호's worry runs on into its reason ('…당할는지 모르겠는데. 8시까지면 … 앞이 캄캄한 것 같았습니다.').
    ["8시! 8시! 지금 이러고", "앞이 캄캄한 것 같았습니다."],
  ],
  // 상천 clinging to 언니, 언니's speech, and the sentence that names her voice (196 characters, kept as
  // one: alone, the first sentence would be a 51-character passage).
  "절영도 섬 너머": [["그럴 때마다 어린 상천이는", "언니의 눈물이 방울방울 떨어졌습니다."]],
  "칠칠단의 비밀": [
    ["그랬습니다.” 능청스럽게 비틀거리면서"],
    // …and the sentence after it, which goes on from where he sat down ('돌아왔습니다. 와서는…').
    ["자리로 도로 돌아왔습니다.", "와서는 기호의"],
    ["심부름꾼들을 데리고,", "주거니 받거니 하고 있었습니다."],
    ["‘인제는 틀렸구나!’", "쭈뼛하여"],
    ["벌떡벌떡 일어서서,", "떠들면서 이리저리"],
    ["‘쿵쾅쾅 쿵쾅쾅!’", "안에서 듣기에"],
    // 상호's pencilled notes: in ch. 10 with its signature, in ch. 29 with the lead-in and the sentence
    // that closes it ('연필로 급하게 참말 급하게,' / '나다. 상호다.' / … / '이렇게 휘갈겨 써서는 …').
    ["순자야, 오늘 저녁 안으로", "계신 집이다. 상호."],
    ["급하게 참말 급하게,", "이렇게 휘갈겨 써서는"],
    // One sentence through its first question ('첫째 … 되었을까? … 들어왔을까 하는 궁금한 생각이요, 둘째는 …').
    ["첫째 어찌하여 문지기", "하는 궁금한 생각이요,"],
  ],
  "만년 셔츠": [["가난! 고생! 아아 창남이"]],
  금시계: [
    ["눈물만 뚝!뚝! 떨어졌습니다."],
    // 효남's farewell (196 characters), one speech in one passage.
    ["“아니다. 말을 하면 안 된다.", "무슨 탓이 있겠니…….”"],
  ],
};
function keepTogether(paras, entries, used) {
  entries.forEach(([from, to = from], k) => {
    const starts = [];
    let offset = 0;
    for (const paragraph of paras) {
      starts.push(offset);
      offset += paragraph.length + 1;
    }
    const joined = paras.join(" ");
    const start = joined.indexOf(from);
    if (start < 0) return;
    const stop = joined.indexOf(to, start);
    if (joined.indexOf(from, start + 1) >= 0 || stop < 0) throw new Error(`KEEP "${from}" … "${to}": not a single run`);
    const end = stop + to.length;
    const first = starts.findLastIndex((s) => s <= start);
    const last = starts.findLastIndex((s) => s < end);
    const merged = paras.slice(first, last + 1).join(" ");
    const [s, e] = [start - starts[first], end - starts[first]];
    paras.splice(first, last - first + 1, merged.slice(0, s) + hideEnds(merged.slice(s, e)) + merged.slice(e));
    used[k]++;
  });
  return paras;
}

/**
 * A sign-off line ('─ 동급생 안명환' under 명환's flyer) closes the paragraph before it: glued to its last
 * sentence and marked as a sentence end for the grouper (by SIGNED, removed after grouping), so it
 * ends the flyer's passage instead of opening the narration's.
 */
const SIGN_OFF = /^─ \S+(?: \S+)?$/;
const SIGNED = "⁣—";
const signOffs = (paras) =>
  paras.reduce((out, paragraph) => {
    if (SIGN_OFF.test(paragraph) && /[.!?]$/.test(out.at(-1) ?? "")) out[out.length - 1] += `${JOINER} ${paragraph}${SIGNED}`;
    else out.push(paragraph);
    return out;
  }, []);

/**
 * A section's last passage under SHORT_TAIL characters joins the one before it when they fit, as groupProse joins a
 * fragment (within its max + 80, scaled): '…까닭이었습니다.'. The passages are units (groupSceneUnits'), and the
 * joined one keeps the first's; a last passage that opens a scene after a hard break (`breakBefore`) stays.
 */
const SHORT_TAIL = 40;
function mergeShortTail(passages) {
  const last = passages.at(-1);
  if (passages.length > 1 && !last.breakBefore && last.text.length < SHORT_TAIL && passages.at(-2).text.length + 1 + last.text.length <= scaled(320 + 80, "ko")) {
    // The block keeps the first one's fields, and the marks grouping added at the second one's end.
    const { closes, ...first } = passages.at(-2);
    passages.splice(-2, 2, { ...first, text: `${first.text} ${last.text}`, ...(last.closes ? { closes: last.closes } : {}) });
  }
  return passages;
}

function bookUnits(book, raw, { groupProse, splitSentences }) {
  const sections = sectionsOf(book, raw);
  const quoteStyle = book.quoteStyle ?? detectQuoteStyle(sections.flatMap((s) => s.paras).join(" "));
  // groupProse reports a passage over the length cap, or a fragment too short to keep that it could not merge.
  const onDrop = (text) => console.warn(`bang-jeong-hwan-stories: ${book.title}: dropped a passage (${text.length} characters): "${text.slice(0, 60)}…"`);
  const keeps = KEEP[book.title] ?? [];
  const used = keeps.map(() => 0);
  // Scene by scene: the first passage of each scene after the first opens after a hard break (groupSceneUnits).
  const prose = (paras) =>
    mergeShortTail(
      groupSceneUnits(groupProse, guardSpeech(guardThoughts(keepTogether(signOffs(joinTags(paras)), keeps, used)).map(guardTags), splitSentences), { quoteStyle, onDrop, marks: true }).map(
        (unit) => {
          // With the marks groupProse added at its edges, for a later merge (keepMarks).
          const text = unit.text.replaceAll(JOINER, "").replaceAll(SIGNED, "");
          return { ...unit, text, ...keepMarks(unit, text) };
        },
      ),
    );
  // The play's speeches and directions each take a line, so a passage of it follows the one before on a new line.
  const play = (paras) => groupPlay(paras).map((text, i) => ({ text, ...(i > 0 ? { joinBefore: "\n" } : {}) }));
  const units = sections.flatMap(({ section, paras }) => (book.play ? play(paras) : prose(paras)).map((unit) => ({ section, ...unit })));
  used.forEach((n, k) => {
    if (n !== 1) throw new Error(`${book.title}: KEEP "${keeps[k][0]}" matched ${n} time(s), expected 1`);
  });
  return keepPlayable(units, {
    onDrop: (unit, reason) => console.warn(`bang-jeong-hwan-stories: ${book.title}: dropped an unplayable passage (${reason}): "${unit.text.slice(0, 60)}…"`),
  });
}

export default {
  id: "bang-jeong-hwan-stories",
  title: "방정환 동화·소년소설선",
  englishTitle: "The Secret of the Chilchil Gang and Other Stories for Children",
  language: "ko",
  author: "방정환",
  category: "fairy-tales-kids",
  yearLabel: "1923–1930",
  description:
    "젊어지는 샘물부터 칠칠단에게서 누이를 구해 내는 곡마단 소년, 혹을 노래 주머니로 알고 떼어 간 도깨비들까지, 《어린이》를 펴낸 방정환의 동화와 소년소설과 동화극.",
  books: BOOKS.map((book) => ({
    title: book.title,
    load: async (helpers) => {
      const all = await pages(helpers);
      return book.chilchildan ? CHILCHILDAN.map(([revid]) => wsGet(all, revid)) : wsGet(all, book.revid);
    },
    units: (raw, helpers) => bookUnits(book, raw, helpers),
  })),
};

// 일제강점기 시선 — three posthumous poetry books of the colonial era, from Korean Wikisource:
//   1. 심훈 《그날이 오면》 (1949): 72 of the 73 subpages of 그날이_오면 (index revision 400821 gives the order
//      and groups; 생명의 한 토막 is left out for its Old Hangul). Errata are checked against the 1949 scan on
//      Commons, "CNTS-00124242579 (詩歌隨筆)그 날이 오면.pdf"; the prison letter, which Wikisource gives in a
//      later textbook version, is replaced paragraph by paragraph with the print's text (LETTER_1949)
//   2. 박용철 《박용철 전집》 1권 시집 (1939): the subpages of 박용철_시집 (index revision 397456), less
//      단편, the 1935 《詩苑》 printing that the index links beside 「곻은 날개」 편 (see PAK_GROUPS)
//   3. 윤동주 《하늘과 바람과 별과 시》 (1955 enlarged edition): the scan's Page namespace, pp. 7–165
//      (序詩 and parts 1–4; part 5, the prose, starts on p. 166 and is left out)
// Every page is pinned by revid. Poems keep their lines ("\n") and stanzas ("\n\n"); the essays, the
// preface and the prison letter are prose. Each piece's section label is its own title.

import { BREAK, cleanWikitext, isBreak, joinPages, paragraphs, splitHeadings, splitScenes, wsBatch } from "./_wikisource.mjs";
import { byScene, keepBreaks, textsOf } from "../../lib/scenes.mjs";
import { HANJA, applyErrata, dropLines, keepPlayable, normalizeKo, stripHanjaGlosses } from "./_ko-text.mjs";
import { detectQuoteStyle } from "../../lib/chunker.mjs";
import { scaled } from "../../lib/languages.mjs";

const LANG = "ko";

// ── Sources ──────────────────────────────────────────────────────────────────

/**
 * 그날이 오면: the index's groups in order, each piece [subpage, revid, kind, label?]. A piece's section
 * label is its own title as the page's header gives it (제목, read without its Hanja: '봄의 서곡(序曲)' →
 * 봄의 서곡), given here where it differs from the subpage's name. The groups are the book's own
 * (서시, 봄의 서곡 …); they order the pieces but are not part of the labels.
 */
const SIM_GROUPS = [
  ["", [["머리말씀", 342211, "prose"]]],
  // Printed 「어머님께」 ([9]) under the group 감옥에서 어머님께 올린 글월; its parts are labelled 어머님께 1–11.
  ["감옥에서 어머님께 올린 글월", [["어머님께", 341384, "letter"]]],
  ["서시", [["밤", 342212, "poem"]]],
  [
    "봄의 서곡",
    [
      ["봄의 서곡", 342213, "poem"],
      ["피리", 342214, "poem"],
      ["봄비", 342215, "poem"],
      ["거리의 봄", 342217, "poem"],
      ["영춘 삼수", 342216, "poem"],
      ["나의 강산이여", 342218, "poem"],
      ["어린이날", 342219, "poem", "어린이 날"],
      ["돌아가지이다", 341552, "poem"],
      ["필경", 341553, "poem"],
      ["명사십리", 341554, "poem"],
      ["해당화", 341555, "poem"],
      ["송도원", 341556, "poem"],
      ["총석정", 341557, "poem"],
    ],
  ],
  [
    "그날이 오면",
    [
      ["그날이 오면", 342221, "poem"],
      ["통곡 속에서", 341559, "poem"],
      // 생명의 한 토막 (revid 341560) is left out: its first stanza writes 「샬랴핀」 with an Old
      // Hangul cluster (Old Hangul is deferred), and the poem without its opening stanza is not
      // the poem. The same rule as 박용철's eleven Old Hangul poems.
      ["너에게 무엇을 주랴", 341561, "poem"],
      ["박군의 얼굴", 341388, "poem"],
      ["조선은 술을 먹인다", 341389, "poem"],
      ["독백", 341396, "poem"],
      ["조선의 자매여", 341398, "poem"],
    ],
  ],
  [
    "짝 잃은 기러기",
    [
      ["짝 잃은 기러기", 341399, "poem"],
      ["고독", 341401, "poem"],
      ["한강의 달밤", 341403, "poem"],
      ["풀밭에 누워서", 341407, "poem"],
      ["가배절", 341408, "poem"],
      ["고향은 그리워도", 341409, "poem"],
      ["추야장", 341444, "poem"],
      ["소야락", 341445, "poem"],
      ["첫 눈", 341447, "poem"],
      ["눈 밤", 341448, "poem"],
      ["패성의 가인", 341449, "poem"],
      ["동우", 341450, "poem"],
      ["선생님 생각", 341452, "poem"],
    ],
  ],
  [
    "태양의 임종",
    [
      ["태양의 임종", 341453, "poem"],
      ["광란의 꿈", 341454, "poem"],
      ["마음의 낙인", 341455, "poem"],
      // Printed as one word, as 봄은 어느 곳에 quotes it (『토막생각』).
      ["토막 생각", 341457, "poem", "토막생각"],
      ["어린것에게", 341458, "poem"],
      ["R씨의 초상", 341461, "poem"],
      ["만가", 341462, "poem"],
      ["곡 서해", 341467, "poem"],
    ],
  ],
  [
    "거국편(去國篇)",
    [
      ["잘 있거라 나의 서울이여", 341470, "poem"],
      ["현해탄", 341472, "poem"],
      ["무장야에서", 341478, "poem"],
      ["북경의 걸인", 341480, "poem"],
      ["고루의 삼경", 341481, "poem"],
      ["심야과황하", 341482, "poem"],
      ["상해의 밤", 341506, "poem"],
    ],
  ],
  [
    "항주유기(杭州遊記)",
    [
      ["항주유기", 343311, "prose"],
      ["평호추월", 341514, "poem"],
      ["삼담인월", 341513, "poem"],
      ["채련곡", 341515, "poem"],
      ["소제춘효", 341516, "poem"],
      ["남병만종", 341517, "poem"],
      ["누외루", 341518, "poem"],
      ["방학정", 341520, "poem"],
      ["악왕분", 341521, "poem"],
      ["고려사", 341522, "poem"],
      ["항성의 밤", 341523, "poem"],
      ["전당강상에서", 341525, "poem", "전당강 상에서"],
      ["겨울밤에 내리는 비", 341526, "poem"],
      ["기적", 341527, "poem"],
      ["뻐꾹새가 운다", 341530, "poem"],
    ],
  ],
  [
    "수필",
    [
      ["조선의 영웅", 341531, "prose"],
      // 이월(二月) 초(初)하룻날: the first day of the second lunar month, the farmhands' day (머슴날).
      ["2월 초하룻날", 341534, "prose", "이월 초하룻날"],
      ["적권세심기", 341537, "prose"],
      ["봄은 어느 곳에", 341536, "prose", "봄은 어느 곳에?"],
      ["7월의 바다", 341538, "prose", "칠월의 바다"],
    ],
  ],
  ["절필", [["오오, 조선의 남아여!", 341563, "poem"]]],
];

/**
 * 박용철 시집: the book's parts (I, II 拾遺, III, IIII) in order, each poem [subpage, revid, label?]; the
 * label is the poem's title as the page's header gives it (old spelling and all: '빛나는 자최'), where it
 * differs from the subpage's name. The poet's own English titles, 'Be nobler!' and 'Invocation', are
 * his. The 失題 poems keep Wikisource's numbers (실제 2–8), which tell them apart. Left out: the
 * eleven poems written with Old Hangul clusters (고향, 어디로, 선녀의 노래, 시집가는 시악시의 말,
 * 실제 1, 센티멘탈, 유쾌한 밤, 눈 2, 애사 1, 마음의 추락, 옥향로; Old Hangul is deferred), 한시 습작
 * (Classical Chinese, partly untranscribed) and the three struck-out poems by 이장희, which the index
 * page itself excludes. Also left out: 단편(斷片) (revid 336729), which is not a poem of the 1939 book.
 * Its page gives it as the version printed in 《詩苑》 1 (1935.2), and the index links it on the same
 * line as 「곻은 날개」 편, as a companion. Its 이전/다음 links are empty, and 무제's 이전 skips it.
 * Its three stanzas are the opening of 「곻은 날개」 편's second fragment, its first fragment and Be
 * nobler!'s first stanza, in a later spelling (하늘/하날, 고운/곻은), so keeping it would put the same stanzas on two cards.
 */
const PAK_GROUPS = [
  [
    "I",
    [
      ["떠나가는 배", 336671],
      ["밤기차에 그대를 보내고", 336675],
      ["이대로 가랴마는", 336672],
      ["싸늘한 이마", 336674],
      ["비 나리는 날", 336673],
      ["비", 336738],
      ["소악마", 336859],
      ["고운 날개 편", 336727, "「곻은 날개」 편"],
      ["무제", 337541],
      ["Be nobler", 337540, "Be nobler!"],
      ["절망에서", 337542],
      ["희망과 절망은", 336877],
      // 말 is the horse: the speaker's colt, now a worn-out cart-horse.
      ["사랑하든 말", 336753],
      ["나는 네 것 아니라", 336178],
    ],
  ],
  [
    "II (拾遺)",
    [
      ["부엉이 운다", 336288],
      ["무덤과 달", 336297],
      ["비에 젖은 마음", 336302],
      ["단상 1", 336307],
      ["단상 2", 336310],
      ["기다리던 때", 336315, "기다리든 때"],
      ["실제 2", 336325],
      ["동지", 336330],
      ["망각", 336337],
      ["로-만스", 336348],
      ["새로워진 행복", 336360],
      ["빛나는 자취", 336374, "빛나는 자최"],
      ["삼부곡 (하의 부)", 336731],
    ],
  ],
  [
    "III",
    [
      ["나는 그를 불사르노라", 337277],
      ["다시", 337278],
      ["두 마리의 새", 337279],
      ["샤티-르", 337282],
      ["실제 3", 337284],
      ["실제 4", 337471],
      ["눈 1", 337477],
      ["밤", 337479],
      ["솔개와 푸른 소", 337591, "솔개와 푸른 쏘"],
      ["하염없는 바람의 노래", 337482, "하욤없는 바람의 노래"],
      ["실제 5", 337483],
      ["한 조각 하늘", 337531, "한조각 하날"],
      ["좁은 하늘", 337528, "좁은 하눌"],
      ["너의 그림자", 337530],
      ["해후", 337532],
      ["안 가는 시계", 337533],
      ["인형", 337535],
      ["타이피스트 양", 337536],
      ["연애", 337537],
      ["만폭동", 336891],
      ["그 전날 밤", 336868],
      ["Invocation", 337544],
      ["기원", 337546],
    ],
  ],
  [
    "IIII",
    [
      ["애사 2", 337552],
      ["애사 3", 337557],
      ["우리의 젖 어머니", 336750, "우리의 젓 어머니 (소년의 말)"],
      ["시작 사수", 337559],
      ["실제 6", 337560],
      ["실제 7", 337561],
      ["정희에게", 337585],
      ["정희를 가름하야", 337588],
      ["실제 8", 337590],
    ],
  ],
];

/** 하늘과 바람과 별과 시 (1955), "Page:Sky, Wind, Star and Poem (1955).djvu/n": n → pinned revid. pp. 45 and 129 are blank. */
const YUN_REVIDS = {
  7: 182779, 8: 182696, 9: 183005, 10: 182737, 11: 428553, 12: 428554, 13: 182788, 14: 182757, 15: 428556, 16: 428555,
  17: 182791, 18: 182768, 19: 182843, 20: 182771, 21: 182793, 22: 291858, 23: 291860, 24: 182797, 25: 182841, 26: 182844,
  27: 182847, 28: 182846, 29: 203920, 30: 182849, 31: 203921, 32: 291861, 33: 203922, 34: 182853, 35: 203923, 36: 203924,
  37: 203925, 38: 183004, 39: 203926, 40: 203917, 41: 203927, 42: 182740, 43: 291863, 44: 291862, 46: 182744, 47: 203928,
  48: 291865, 49: 291866, 50: 203931, 51: 428557, 52: 428558, 53: 203934, 54: 182755, 55: 203935, 56: 203936, 57: 182761,
  58: 182762, 59: 203937, 60: 203938, 61: 203939, 62: 203940, 63: 203941, 64: 203942, 65: 203944, 66: 203945, 67: 203946,
  68: 203947, 69: 203948, 70: 291867, 71: 203950, 72: 203951, 73: 203952, 74: 203953, 75: 203954, 76: 203955, 77: 203956,
  78: 182801, 79: 291868, 80: 203958, 81: 203959, 82: 203960, 83: 203961, 84: 291869, 85: 203963, 86: 203964, 87: 203965,
  88: 291870, 89: 203969, 90: 291871, 91: 203971, 92: 291872, 93: 203972, 94: 291873, 95: 291874, 96: 291875, 97: 182826,
  98: 291876, 99: 291878, 100: 182455, 101: 182456, 102: 182457, 103: 182458, 104: 291879, 105: 182460, 106: 182461,
  107: 182462, 108: 182463, 109: 182464, 110: 182466, 111: 182467, 112: 182468, 113: 182469, 114: 182474, 115: 182475,
  116: 182476, 117: 335826, 118: 182478, 119: 182479, 120: 182481, 121: 182482, 122: 182483, 123: 182484, 124: 182485,
  125: 182486, 126: 182487, 127: 182488, 128: 182489, 130: 177853, 131: 182491, 132: 335825, 133: 182493, 134: 182501,
  135: 182503, 136: 182504, 137: 182508, 138: 182509, 139: 182511, 140: 182513, 141: 182515, 142: 182518, 143: 182519,
  144: 182522, 145: 387806, 146: 387807, 147: 182580, 148: 182635, 149: 182582, 150: 182584, 151: 182585, 152: 182634,
  153: 182633, 154: 182632, 155: 182589, 156: 182631, 157: 182591, 158: 182630, 159: 182593, 160: 182627, 161: 182596,
  162: 182626, 163: 182598, 164: 182625, 165: 182601,
};

/**
 * The 1955 edition's poems by part, titles as printed: 序詩 stands before part 1. Each title is the
 * poem's section label; the book has two poems called 봄, which the part tells apart ('봄 (2부)').
 */
const YUN_PARTS = [
  ["", ["序詩"]],
  ["1", [
    "自畵像", "少年", "눈오는 地圖", "돌아와 보는 밤", "病院", "새로운 길", "看板없는 거리", "太初의 아침", "또 太初의 아침",
    "새벽이 올때까지", "무서운 時間", "十字架", "바람이 불어", "슬픈 族屬", "눈 감고 간다", "또 다른 故鄕", "길", "별헤는 밤",
  ]],
  ["2", ["흰 그림자", "사랑스런 追憶", "흐르는 거리", "쉽게 씨워진 詩", "봄"]],
  ["3", [
    "懺悔錄", "肝", "慰勞", "八福", "못자는밤", "달같이", "고추 밭", "아우의 印像畵", "사랑의 殿堂", "異蹟", "비오는 밤", "산골물",
    "遺言", "窓", "바다", "毘盧峰", "山峽의 午後", "瞑想", "소낙비", "寒暖計", "風景", "달밤", "장", "밤", "黃昏이 바다가 되어",
    "아침", "빨래", "꿈은 깨어지고", "山林", "이런날", "山上", "陽地쪽", "닭", "가슴 1", "가슴 2", "비둘기", "黃昏", "南쪽 하늘",
    "蒼空", "거리에서", "삶과 죽음", "초 한대",
  ]],
  ["4", [
    "산울림", "해바라기 얼굴", "귀뜨라미와 나와", "애기의 새벽", "햇빛·바람", "반디불", "둘 다", "거짓부리", "눈", "참새", "버선본",
    "편지", "봄", "무얼 먹구 사나", "굴뚝", "햇비", "빗자루", "기왓장 내외", "오줌싸개지도", "병아리", "조개껍질", "겨울",
  ]],
];
/** Titles printed more than once in the book get their part after them. */
const YUN_REPEATED = new Set(["봄"]);

// ── Cleaning ─────────────────────────────────────────────────────────────────

/**
 * Lines that only mark the parts of a poem or essay (×, ○ ○, ◇, ※, (一), I–IIII, 1–2) become
 * scene breaks: a passage never runs across them unless the part before ends without punctuation.
 */
const PART_MARK = /^[\s:]*(?:×|○(?: ○)?|◇(?: ◇)?|※|\((?:一|二|三)\)|I{1,4}|[12])\s*$/;

/**
 * Pages whose part marks divide pieces that are not one poem, so no passage crosses them:
 * 「곻은 날개」 편 is untitled fragments that the 1939 editors put together under one title, divided by ○.
 */
const HARD_PARTS = new Set(["고운 날개 편"]);

/**
 * Transcription glyphs, not the print's: Wikisource's &bull; (•) stands for the printed interpunct
 * ('예수·그리스도', '푸라트·폼') and for 박용철's dot leaders ('나려와서···', as the OKHC text of 비
 * has them), and an ASCII '--' for the printed dash ('않으리니――').
 */
const glyphs = (text) => text.replace(/•/g, "·").replace(/(?<!-)--(?!-)/g, "――");

/**
 * 어머님께 (the prison letter, 1919), as the 1949 book prints it ([9]–[15]; part, then printed page).
 * Wikisource's text is a later school-textbook version: 습니다 for the print's 읍니다, Arabic numerals,
 * 어머니 for 어머님, and reworded sentences, some with a changed sense ('무리는' for '우리는', '거의
 * 머리' for '그의 머리', '진물을 살살 뜯습니다' for '진물은 살을 뜯습니다'). So each paragraph that differs
 * is replaced, exactly once, by the print's, collated line by line with the scan. Kept as printed: the
 * spelling and spacing ('썼을망정', '시굴서', '근심ㅎ지', '생각할쑤록', '가시발을'), the Hanja numerals
 * (二十八, 二〇〇七, 千, 萬), the 「」 quotes and the sentences the print leaves without a mark ('없겠지요
 * 우리가', '가졌겠읍니까 우리는'). Typographic only: 。、 are written '.' ',' and a dot leader '……'. Left
 * out: the closing date '―一九一九、八、二九―'. One misprint is corrected, as Wikisource has it: [10]
 * '모승처럼' (a ㅁ set for ㄷ) → '도승처럼'.
 */
const LETTER_1949 = [
  // 1 [9]
  ["오늘 아침에 차입해 주신 고의적삼을 받고서야 제가 이 곳에 와 있는 것을 집에서도 아신 줄 알았습니다. 잠시도 어머니의 곁을 떠나지 않던 막내둥이의 생사를 한 달 동안이나 아득히 아실 길 없으셨으니 그 동안에 오죽이나 애를 태우셨겠습니까?", "오늘 아침에 고의 적삼 차입해 주신 것을 받고서야 제가 이곳에 와있는 것을 집에서도 아신줄 알았읍니다. 잠시도 엄마의 곁을 떠나지 않던 막내둥이의 생사를 한 달 동안이나 아득히 아실 길 없으셨으니 그 동안에 오죽이나 애를 태우셨겠읍니까?"],
  ["그러하오나 저는 이 곳까지 굴러 오는 동안에 꿈에도 생각지 못하던 고생을 겪었건만 그래도 몸 성히 배포 유하게 큰집에 와서 지냅니다. 고랑을 차고 용수는 쎴을망정 난생 처음으로 자동차에다가 보호 순사까지 앉히고 거들먹거리며 남산 밑애세 무학재 밑까지 내려 긁는 맛이란 바로 개선문으로 들어가는 듯하였습니다.", "그러하오나 저는 이곳까지 굴러 오는 동안에 꿈에도 생각지 못하던 고생을 겪었건만 그래도 몸 성히 배포 유하게 큰집에 와서 지냅니다. 고랑을 차고 용수는 썼을망정 난생 처음으로 자동차에다가 보호순사를 앉히고 거들먹거리며 남산 밑에서 무학재 밑까지 내려 긁는 맛이란 바로 개선문으로나 들어 가는 듯하였읍니다."],
  // 2 [9–10]
  ["제가 들어 있는 방은 28호실인데 성명 3자도 떼어버리고 2007호로만 행세합니다. 두간도 못되는 방 속에 열 아홉명이나 비웃두름 엮이듯 했는데 그 중에는 목사님도 있고 시골서 온 상투장이도 있구요, 우리 할아버지처럼 수염 잘난 천도교 도사도 계십니다. 그밖에는 그날 함께 날뛰던 저의 동무들인데 제 나이가 제일 어려서 귀염을 받는답니다.", "제가 들어 있는 방은 二十八호실인데 성명 삼자도 떼어버리고 二〇〇七호로만 행세합니다. 두 간도 못되는 방속에 열아홉 명이나 비웃두름 엮이듯 했는데 그중에는 목사님도 있고 시굴서 온 상투장이도 있구요, 우리 할아버지처럼 수염 잘난 천도교 도사도 계십니다. 그 밖에는 그날 함께 날뛰던 저의 동무들인데 제 나이가 제일 어려서 귀염을 받는답니다."],
  // 3 [10]
  ["날이 몹시도 더워서 풀 한 포기 없는 감옥 마당에 뙤약볕이 내리쪼이고, 주황빛의 벽돌담은 화로 속처럼 달고 방 속에는 똥통이 끓습니다. 밤이면 가뜩이나 다리도 뻗어 보지 못하는데, 빈대, 벼룩이 다투어 가며 진물을 살살 뜯습니다. 그래서 한 달 동안이나 쪼그리고 앉은 채 날밤을 새웠습니다. 그렇건만 대단히 이상한 일이 있지 않겠습니까? 생지옥 속에 있으면서 괴로워하는 사람이 하나도 없습니다. 누구의 눈초리에나 뉘우침과 슬픈 빛이 보이지 않고 도리어 그 눈들은 샛별과 같이 빛나고 있습니다.", "날이 몹시도 더워서 풀 한포기 없는 감옥 마당에 뙤약 볕이 내려쪼이고 주황빛의 벽돌 담은 화로 속처럼 달고 방속에서는 똥통이 끓습니다. 밤이면 가뜩이나 다리도 뻗어 보지 못하는데 빈대, 벼룩이 다투어가며 진물은 살을 뜯습니다. 그래서 한달 동안이나 쪼그리고 앉은채 날밤을 새웠읍니다. 그렇건만 대단히 이상한 일이 있지않습니까? 생지옥 속에 있으면서 하나도 괴로워 하는 사람이 없읍니다. 누구의 눈초리에나 뉘우침과 슬픈 빛이 보이지않고 도리어 그 눈들은 샛별과 같이 빛나고 있읍니다그려!"],
  ["더구나 노인네의 얼굴은 앞날을 점치는 선지자처럼, 고행하는 도승처럼 그 표정조차 엄숙합니다. 날마다 이른 아침 전등불이 꺼지는 것을 신호삼아 몇천 명이 같은 시간에 마음을 모아서 정성껏 같은 발원으로 기도를 올릴 때면 극성맞은 간수도 칼자루 소리를 내지 못하며 감히 들여다보지도 못하고 발꿈치를 돌립니다.", "더구나 노인네의 얼굴은 앞날을 점치는 선지자처럼 고행하는 도승처럼 그 표정조차 엄숙합니다. 날마다 이른 아침 전등불 꺼지는 것을 신호삼아 몇 천명이 같은 시간에 마음을 모아서 정성껏 같은 발원으로 기도를 올릴 때면 극성 맞은 간수도 칼자루 소리를 내지 못하며 감히 드려다보지도 못하고 발굼치를 돌립니다."],
  // 4 [11]
  ["우리가 천번 만번 기도를 올리기로서니 굳게 닫힌 옥문이 저절로 열려질 리는 없겠지요.\n\n우리가 아무리 목을 놓고 울며 무르짖어도 크나큰 소원이 하루 아침에 이루어질리도 없겠지요. 그러나 마음을 함하는 것처럼 큰 힘은 없습니다. 한데 뭉쳐 행동을 같이하는 것처럼 무서운 것은 없습니다. 우리들은 언제나 그 큰 힘을 믿고 있습니다.\n\n생사를 같이 할 것을 누구나 맹세하고 있으니까요……. 그러길래 나이 어린 저까지도 이러한 고초를 그다지 괴로와하여 하소연해본 적이 없읍니다.", "우리가 천번 만번 기도를 올리기로서니 굳게 닫힌 옥문이 저절로 열려질 이는 없겠지요 우리가 아무리 목을 놓고 울며 부르짖어도 크나큰 소원이 하루 아침에 이루어질 이도 없겠지요 그러나 마음을 합하는 것처럼 큰 힘은 없읍니다. 한데 뭉쳐 행동을 같이 하는 것처럼 무서운 것은 없읍니다. 우리들은 언제나 그 큰힘을 믿고 있읍니다.\n\n생사를 같이 할것을 누구나 맹서하고 있으니까요…… 그러길래 나어린 저까지도 이러한 고초를 그다지 괴로워하여 하소연 해 본 적이 없읍니다."],
  // 5 [11–12]
  ["어머니께서는 조금도 저를 위하여 근심하지 마십시오. 지금 조선에는 우리 어머니 같으신 어머니가 몇천 분이요, 또 몇만 분이나 계시지 않습니까? 그리고 어머니께서도 이 땅의 이슬을 받고 자라나신 공로 많고 소중한 따님의 한 분이시고, 저는 어머니보다도 더 크신 어머니를 위하여 한 몸을 바치려는 영광스러운 이 땅의 사나이외다.", "어머님께서는 조금도 저를 위하여 근심ㅎ지 마십시오 지금 조선에는 우리 어머님 같으신 어머니가 몇 千분이요 또 몇 萬분이나 계시지 않습니까? 그리고 어머님께서도 이땅에 이슬을 받고 자라나신 공로 많고 소중한 따님의 한분이시고 저는 어머님보다도 더 크신 어머님을 위하여 한몸을 바치려는 영광스러운 이땅의 사나이외다."],
  ["콩밥을 먹는다고 끼니때마다 눈물겨워하지도 마십시오. 어머니께서 마당에서 절구에 메주를 찧으실 때면 그 곁에서 한 주먹씩 주워 먹고 배탈이 나던 그렇게도 삶은 콩을 좋아하던 제가 아닙니까? 한 알만 마루 위에 떨어져도 흘금흘금 쳐다보고 다른 사람이 먹을세라 주워먹기 한 버릇이 되었습니다.", "콩밥을 먹는다고 끼니 때마다 눈물겨워하지도 마십시오 어머님이 마당에서 절구에 메주를 찧실 때면 그 곁에서 한 주먹씩 주워먹고 배탈이 나던, 그렇게도 삶은 콩을 좋아하던 제가 아닙니까? 한알만 마루위에 떨어지면 흘금흘금 치어다보고 다른 사람이 먹을사라 주워먹기 한 버릇이 되었읍니다."],
  // 6 [12]
  ["오늘 아침에는 목사님한테 사식(私食)이 들어왔는데 첫술을 뜨다가 목이 메어 넘기지를 못합니다. 그도 그럴 것이외다. 아내는 태중에 놀라서 병들어 눕고 열 두살 먹은 어린 딸이 아침마다 옥문 밖으로 쌀을 날라다가 지어드리는 밥이라 합니다. 저도 돌아앉으며 남 모르게 소매를 적셨읍니다.", "오늘 아침에는 목사님한테 사식이 들어 왔는데 첫술을 뜨다가 목이 메어 넘기지를 못합디다. 그도 그럴것이외다. 아내는 태중에 놀라서 병들어 눕고 열 두살 먹은 어린 딸이 아침마다 옥문 밖으로 쌀을 날려다가 지어드리는 밥이라 합니다. 저도 돌아 앉으며 남모르게 소매를 적셨읍니다."],
  // 7 [12–13]
  ["=== 7 ===\n어머니!", "=== 7 ===\n어머님!"],
  ["며칠 전에는 생후 처음으로 감방 속에서 죽는 사람의 임종을 같이하였습니다. 돌아간 사람은 먼 시골의 무슨 교를 믿는 노인이었는데, 경찰서에서 다리 하나를 못 쓰게 되어 나와서 이 곳에 온 뒤에도 밤이면 몹시 앓았습니다. 병감은 만원이라고 옮겨 주지도 않고, 쇠잔한 몸에 그 독은 나날이 뼈에 사무쳐 그 날에는 아침부터 신음하는 소리가 더 높았습니다.\n\n밤이 깊어 악박골 약물터에서 단소 부는 소리도 끊어졌을 때, 그는 가슴에 손을 얹고 가쁜 숨을 몰아쉬기 시작했습니다. 우리는 모두 일어나 그의 머리맡을 에워싸고 앉아서 죽음의 그림자가 시시각각으로 덮쳐 오는 그의 얼굴을 묵묵히 지키고 있었습니다.\n\n그는 희미한 눈초리로 5촉밖에 안 되는 전등을 멀거니 쳐다보면서 무슨 깊은 생각에 잠긴 듯 추억의 날개를 펴서 기구한 일생을 더듬는 듯하였습니다. 그의 호흡이 점점 가빠지는 것을 본 저는 무릎을 베게삼아 거의 머리를 괴었더니, 그는 떨리는 손을 더듬더듬하여 제 손을 찾아 쥐더이다. 금세 운명을 할 노인의 손아귀힘이 어쩌면 그다지도 굳셀까요, 전기나 통한 듯이 뜨거울까요?", "며칠 전에는 생후 처음으로 감방 속에서 죽는 사람의 그 임종을 같이 하였읍니다.\n\n돌아간 사람은 먼 시굴의 무슨 교를 믿는 노인이였는데 경찰서에서 다리 하나를 못쓰게 되어 나와서 이 곳에 온 뒤에도 밤이면 몹시 앓았읍니다. 병감은 만원이라고 옮겨 주지도 않고 쇠잔한 몸에 그 독은 나날이 뼈에 사모쳐 어제는 아침부터 신음하는 소리가 더 높았읍니다.\n\n밤은 깊어 악박골 약물 터에서 단소 부는 소리도 끊쳤을 때 그는 가슴에 손을 얹고 가쁜 숨을 몰기 시작했읍니다. 우리는 모두 일어나 그의 머리맡을 에워싸고 앉아서 죽음의 그림자가 시시각각으로 덮어 오는 그의 얼굴을 묵묵히 지키고 있었읍니다.\n\n그는 희미한 눈초리로 오촉밖에 안되는 전등을 멀거니 치어다보면서 무슨 깊은 생각에 잠긴듯 추억의 날개를 펴서 기구한 일생을 더듬는 듯합니다. 그의 호흡이 점점 가빠지는 것을 본 저는 제 무릎을 벼개삼아 그의 머리를 괴였더니 그는 떨리는 손을 더듬더듬하여 제 손을 찾아 쥐더이다. 금새 운명을 할 노인의 손아귀힘이 어쩌면 그다지도 굳셀까요 전기나 통한듯이 뜨거울까요?"],
  // 8 [13–14]
  ["=== 8 ===\n\n어머니!", "=== 8 ===\n\n어머님!"],
  ["그는 마지막 힘을 다하여 몸을 벌떡 솟구치더니 ‘여러분!’하고 큰 목소리로 무겁게 입을 열었습니다. 찢어질 듯이 긴장된 얼굴의 힘줄과 표정, 그날 수천 명 교도 앞에서 연설을 할 때의 그 목소리가 이와 같이 우렁찼을 것입니다. 그러나 무리는 마침내 그의 연설을 듣지 못했습니다. ‘여러분!’하고는 뒤미처 목에 가래가 끓어올랐기 때문에…….", "그는 마지막 힘을 다하여 몸을 벌떡 솟치더니 「여러분!」하고 큰 목소리로 무거히 입을 열였읍니다. 찢어질듯이 긴장된 얼굴의 힘줄과 표정이 그날 수천명 교도 앞에서 연설을 할 때에 그 목소리가 이와 같이 우렁찼을 것입니다. 그러나 우리는 마침내 그의 연설을 듣지 못했읍니다. 「여러분!」하고는 뒤미처 목에 가래가 끓어오르기 때문에……"],
  ["그러면서도 그는 우리에게 무엇을 바라는 것 같았습니다. 그래서 어느 한 분이 유언할 것이 없느냐 물으매 그는 조용히 머리를 흔들어 보였습니다. 그래도 흐려지는 눈은 꼭 무엇을 애원하는 듯합니다마는, 그의 마지막 소청을 들어줄 그 무엇이나 우리가 가졌겠습니까? 우리는 약속이나 한 듯이 나직나직한 목소리로 그 날에 여럿이 떼지어 부르던 노래를 일제히 부르기 시작했습니다. 떨리는 목소리로 첫 소절도 다 부르기 전에 설움이 북받쳐서, 그와 같은 신도인 상투 달린 사람은 목을 놓고 울더이다.", "그러면서도 그는 우리에게 무엇을 바라는 것 같아서 어느 한분이 유언할 것이 없느냐 물으매 그는 조용히 머리를 흔들어 보이나 그래도 흐려가는 눈은 꼭 무엇을 애원하는듯합니다. 마는 그의 마지막 소청을 들어줄 그 무엇이나 우리가 가졌겠읍니까 우리는 약속이나 한듯이 나직나직한 목소리로 그날에 여럿이 떼지어 부르던 노래를 일제히 부르기 시작했읍니다. 떨리는 목소리로 첫절도 다 부르기 전에 설음이 복바쳐서 그와 같은 신도인 상투달린 사람은 목을 놓고 울더이다."],
  // 9 [14–15]
  ["그가 애원하던 것은 그 노래가 틀림없었을 것입니다. 우리는 최후의 일각의 원혼을 위로하기에는 가슴 한복판을 울리는 그 노래밖에 없었습니다. 후렴이 끝나자 그는 한 덩이 시뻘건 선지피를 제 옷자락에 토하고는 영영 숨이 끊어지고 말더이다.", "그가 애원하던 것은 그 노래인 것이 틀림 없었을 것입니다. 우리는 최후의 일각의 원혼을 위로하기에는 가슴 한복판을 울리는 그 노래 밖에 없었읍니다. 후렴이 끝나자 그는 한덩이 시뻘건 선지피를 제 옷자락에 토하고는 영영 숨이 끊어지고 말더이다."],
  ["그러나 야릇한 미소를 띤 그의 영혼은 우리가 부른 노래에 고이고이 싸이고 받들려 쇠창살을 새어 나가 새벽 하늘로 올라갔을 것입니다. 저는 감지 못한 그의 두 눈을 쓰다듬어 내리고 날이 밝도록 그의 머리를 제 무릎에서 내려놓지 않았습니다.", "그러나 야릇한 미소를 띤 그의 영혼은 우리가 부른 노래에 고히고히 싸이고 받들려 쇠창살을 새어서 새벽 하늘로 올라 갔을 것입니다. 저는 감지 못한 그의 두 눈을 쓰다듬어 내리고 날이 밝도록 그의 머리를 제 무릎에서 내려 놓지 않았읍니다."],
  // 10 [15]
  ["생각하면 생각할수록 사록사록이 아프고 쓰라렸던 지난날의 모든 일을 큰 모험삼아 몰래몰래 적어두는 이 글월에 어찌 다 시원스러이 사뢰올 수가 있사오리까? 이제야 겨우 가시밭을 밟기 시작한 저로서 어느새 부러 이만 고생을 호소할 것이오리까?", "생각하면 생각할쑤록 사록사록이 아프고 쓰라렸던 지난 날의 모든 일을 큰 모험삼아 몰래몰래 적어두는 이 글월에 어찌 다 시원스러이 사뢰올 수가 있사오리까? 이제야 겨우 가시발을 밟기 시작한 저로서 어느새부터 이만 고생을 호소할 것이오리까?"],
  ["오늘은 아침부터 창대같이 쏟아지는 비에 더위가 씻겨내리고 높은 담안에 시원한 바람이 휘돕니다. 병든 누에가이 늘어졌던 감방 속의 여러 사람도 하나 둘 생기가 나서 목침돌림 이야기에 꽃이 핍니다.", "오늘은 아침부터 창대 같이 쏟아지는 비에 더위가 씻겨내리고 높은 담안에 시원한 바람이 휘돕니다. 병든 누에 같이 늘어졌던 감방 속의 여러 사람도 하나 둘 생기가 나서 목침돌림 이야기에 꽃이 핍니다."],
  // 11 [15]
  ["=== 11 ===\n\n어머니!", "=== 11 ===\n\n어머님!"],
  ["며칠 동안이나 비밀히 적은 이 글월을 들키지 않고 내어보낼 궁리를 하는 동안에 비는 어느덧 멈추고 날은 오늘도 저물어 갑니다.", "며칠 동안이나 비밀히 적은 이 글월을 들키지 않고 내어보낼 궁리를 하는 동안에 비는 어느듯 멈추고 날은 오늘도 저물어 갑니다."],
  ["구름 걷힌 하늘을 우러러 어머니의 건강을 비올 때, 비 뒤의 신록은 담 밖에 더욱 아름답사온 듯 먼 천의 개구리 소리만 철창에 들리나이다.", "구름 걷힌 하늘을 우러러 어머님의 건강을 비올 때 비 뒤의 신록은 담 밖에 더욱 아름답사온듯 먼 촌의 개구리 소리만 철창에 들리나이다."],
];

/**
 * Private stand-ins for the parentheses of a gloss the print itself gives, so that stripHanjaGlosses
 * (which removes the transcription's 한글(漢字) reading aids) keeps it; cleanPage puts the parentheses back.
 */
const KEEP_GLOSS = [String.fromCharCode(0xe000), String.fromCharCode(0xe001)];
const restoreGlosses = (text) => text.replaceAll(KEEP_GLOSS[0], "(").replaceAll(KEEP_GLOSS[1], ")");

/**
 * Per-page edits to the wikitext, each matched exactly once (applyErrata). Notes the 1949 and 1939
 * books or Wikisource put after a poem (Chinese-word glossaries, Wikisource's own notes, the
 * 1939 editor's notes, the censorship note) go; so does a transcription duplicate.
 */
const PAGE_EDITS = {
  // Glosses of Chinese words after the poem or between its verses.
  "북경의 걸인": [["[호동(胡同)은 골목]", ""]],
  채련곡: [["{{작게|『{{드러냄표|姑娘}}(꾸냥)은 처자(處子).』}}", ""]],
  "고루의 삼경": [["({{드러냄표|촹}}은 나무침상(寢床) {{드러냄표|만터우}}는 밀가루떡)", ""]],
  "상해의 밤": [
    [
      "{{작게|{{드러냄표|농당}}(弄堂)……세(貰)주는집<br>\n{{드러냄표|훈둔}}……조그만 만두속 같은 것을 빚어넣은 탕(湯)<br>\n{{드러냄표|야아지}}……『야계(野鷄)』 매소부(賣笑婦)중(中)에도 저급(低級)한 종류(種類)<br>\n{{드러냄표|까오리}}……고려(高麗)}}",
      "",
    ],
  ],
  // A date line and Wikisource's own note on the river.
  전당강상에서: [
    ["{{작게|사월(四月)팔일(八日)밤}}", ""],
    ["* 錢塘江 (전당강); 쳰탕지앙(钱塘江): 중국(中國) 저장성(浙江省)을 북동으로 흘러 항주만(杭州灣)으로 흐르는 강(江).", ""],
  ],
  // The printed "(以下 十二行 略)" and Wikisource's note on six censored lines: lines are missing
  // there, so no passage runs across the gap.
  어린것에게: [["{{c|(이하(以下) 십이행(十二行) 략(略))}}", "{{경계}}"]],
  // 만가, collated with the print [124–125]: the transcription drops its full stops and misreads '떼메어'.
  만가: [
    ["(이하 6행은 일본 총독부 검열로 잘려져 나감)", "{{경계}}"],
    ["우리들은 동지(同志)의 관(棺)을 메고 나간다\n", "우리들은 동지(同志)의 관(棺)을 메고 나간다.\n"],
    ["엊그제 떠메어", "엊그제 떼메어"],
    ["철벅철벅 말없이 무학재를 넘는다\n", "철벅철벅 말없이 무학재를 넘는다.\n"],
    ["귀화(鬼火)같이", "귀화(鬼火) 같이"],
    ["단거리 옷을 벗어 겹겹이 덮어준다\n", "단거리 옷을 벗어 겹겹이 덮어준다.\n"],
    ["관(棺)을 메고 철벅철벅 무학재를 넘는다\n", "관(棺)을 메고 철벅철벅 무학재를 넘는다.\n"],
  ],
  // "백명(百名)의 이론가 천명(천명)의 예술가": the second gloss repeats the Hangul instead of 千名.
  // Wikisource puts 【…】 round '아꾸다가와(芥川)…의', words the 1949 print leaves out ([177]: '뾰죽한
  // 소리를 한 말이'): the transcriber's restoration from the essay's first printing. The author's
  // words stay (the OKHC text has them too, '뾰족한 소리를 한 아꾸다가와(芥川)의 말이'); the marks go.
  "조선의 영웅": [
    ["천명(천명)", "천명(千名)"],
    ["【아꾸다가와(芥川)<ref>아쿠타가와 류노스케(芥川龍之介). [[파일:Wikipedia-logo.png|16px]][[w:아쿠타가와 류노스케|참조]]</ref>의】", "아꾸다가와(芥川)의"],
  ],
  // "호외(號外) 뒷등에(첩보(捷報))": the transcription repeats 첩보 from the line's start; the poem reads "號外 뒷등에".
  "오오, 조선의 남아여!": [["뒷등에(첩보(捷報))", "뒷등에"]],
  // The 1939 editor's notes ("—編者—") and a place note.
  "애사 3": [["{{오른쪽|{{작게|昭和辛未年 叔父喪을맞나 歸鄕하였을제 적어두었던 것이다. —編者—}}}}", ""]],
  "한 조각 하늘": [["{{오른쪽|(서울서)}}", ""]],
  // The unfinished 삼부곡 and 「곻은 날개」 편: the editor's "unfinished" marks go, and so does the
  // author's note to himself in the draft, "(더길게나갈것)" ('to be carried on longer').
  "삼부곡 (하의 부)": [
    [" (더길게나갈것)", ""],
    ["{{오른쪽|(此項未完)}}", ""],
  ],
  "고운 날개 편": [[" —未 完—", ""]],
  // Transcription errors, each checked against the 1949 print (Commons: "CNTS-00124242579
  // (詩歌隨筆)그 날이 오면.pdf"; printed page in brackets). 머리말씀 [6]: "이따위 변변ㅎ지 못한 記錄".
  // [5]: '三十이면 선(立)다는데' is printed with its gloss, the author's pointer to 三十而立 ('at thirty
  // one stands firm'), so it is kept through stripHanjaGlosses (KEEP_GLOSS).
  머리말씀: [
    ["변변ㅎ자", "변변ㅎ지"],
    ["선(立)다는데", `선${KEEP_GLOSS[0]}立${KEEP_GLOSS[1]}다는데`],
  ],
  // The prison letter: Wikisource gives a later school-textbook text of it, so every paragraph that
  // differs is replaced by the 1949 print's (see LETTER_1949).
  어머님께: LETTER_1949,
  // Pages collated whole against the print, where the transcription drops marks or misreads words;
  // everything on these pages now reads as printed ([49–50], [81], [98], [124–125], [171–172], [185–186]).
  // (Checked elsewhere and printed without a mark: 고루의 삼경 '종이 운다', 전당강상에서 '말아라',
  // 적권세심기 '응 응」', 봄은 어느 곳에 '모르리」'.)
  "그날이 오면": [
    // [49]
    ["그날이 오면 그날이 오면은", "그날이 오면 그날이 오며는"],
    ["용솟음칠", "용솟음 칠"],
    ["와 주기만", "와주기만"],
    ["남으오리까.", "남으오리까"],
    ["육조(六曹) 앞", "육조(六曹)앞"],
    // [50]: the transcription gives '듯 하거던든'.
    ["듯 하거던든", "듯하거든"],
    ["이 몸의", "이몸의"],
    ["한 번이라도", "한번이라도"],
    ["그 자리에 꺼꾸러져도 눈을 감겠소이다\n", "그 자리에 꺼꾸러져도 눈을 감겠소이다.\n"],
  ],
  // [76–78], words and marks collated: the print reads '골안개처럼' (the mist of a valley), which the
  // transcription gives as '물안개처럼', and sets 라고 against the quotation. These pages' other
  // spacing is the transcription's ('죽겠어요」 하던', '한 사람은'; the print: '죽겠어요」하던', '한사람은').
  "한강의 달밤": [
    ["살 수 없어요」 라고", "살 수 없어요」라고"],
    ["물안개처럼 내 품에서", "골안개처럼 내 품에서"],
  ],
  // [81]
  "풀밭에 누워서": [["저 하늘이 새빨갛게 물이 들듯하외다\n", "저 하늘이 새빨갛게 물이 들듯하외다.\n"]],
  // [98]
  동우: [["걸음발 타는 동안에 그 비가 너무나 차구나\n", "걸음발 타는 동안에 그 비가 너무나 차구나!\n"]],
  // [171–172] '깃들였는데' (깃들이다, of birds gone to roost), which the transcription reads as
  // '깃들었는데'; the print sets the quotative 라고 against the quotation, as in 봄은 어느 곳에 [185].
  "뻐꾹새가 운다": [
    ["다른 새는 다 깃들었는데", "다른 새는 다 깃들였는데"],
    ["피나게 우느냐」 라고", "피나게 우느냐」라고"],
    ["밤을 밝히오」 라고.", "밤을 밝히오」라고."],
  ],
  // [185] '아츰침에' is itself a misprint (for 아츰에), kept as printed; the transcription has '아즘침에'.
  // [185–186] The print sets '秋', the letter's words and 「토막 생각」's title and lines in 『』.
  "봄은 어느 곳에": [
    ["「秋」자(字)", "『秋』자(字)"],
    ["오늘 아즘침에", "오늘 아츰침에"],
    ["「어제 오늘 서울은 완연한 봄이외다」 라고", "『어제 오늘 서울은 완연한 봄이외다』라고"],
    ["옹숭거리고", "웅승거리고"],
    ["아직두 추위를", "아직도 추위를"],
    ["보리밭 으로", "보리 밭으로"],
    ["「[[../토막 생각|토막생각]]」이란", "『토막생각』이란"],
    ["튀어나왔다", "튀어 나왔다"],
    ["「오관(五官)으로 스며 드는 봄 가을 바람인듯 몸서리 쳐진다. 조선팔도(朝鮮八道) 어느 구석에 봄이 왔느냐.」", "『오관(五官)으로 스며 드는 봄 가을 바람인듯 몸서리 쳐진다. 조선팔도(朝鮮八道) 어느 구석에 봄이 왔느냐』"],
  ],
};

/** Notes after a poem that end at the page's end (the 1939 editor's note on 실제 6–8 and the like). */
const DROP_FROM = { "실제 6": "{{오른쪽|{{작게|以上九首는" };

/** Lines dropped whole from a page (signature, date and source lines). */
const PAGE_DROP_LINES = {
  머리말씀: ["::一九三二年九月 嘉俳節 이튿날", "::唐津 鄕第에서 沈 熏"],
  "7월의 바다": ["(一九三五 첫여름 당진(唐津)에서)"],
  "사랑하든 말": ["(沈痛篇에서)"],
};

/**
 * Old orthography writes ㅎ as its own letter after a stem ('허무ㅎ다', '무심ㅎ고', '그윽ㅎ고나'); that
 * and the jamo after a long-drawn dash ('후어—ㄴ한', '아—ㅇ', '항구-ㄴ들') are text, not stray jamo.
 */
const ALLOW_JAMO = /(?<=[가-힣])ㅎ(?=[가-힣])|(?<=[—―─-])ㄴ|(?<=[—―─-])ㅇ/g;

// The transcription of 그날이 오면 gives most words as 한글(漢字), whose gloss goes (stripHanjaGlosses);
// a few it gives the other way round, 漢字(한글) ('吸盤(흡반)', '元素(원소)'). As with 漢字[한글]
// (hanjaReadingPairs), the reading replaces the Hanja, so the book reads the same throughout.
const READING_GLOSS = new RegExp(`([${HANJA}]+)\\(([가-힣]+)\\)`, "gu");
const readingGlosses = (text) => text.replace(READING_GLOSS, (m, hanja, reading) => ([...hanja].length === reading.length ? reading : m));

/** Wikitext of one main-namespace page → cleaned text (lines; '== … ==' headings; BREAK markers). */
function cleanPage(sub, wikitext, { kind }) {
  let text = wikitext.replace(/\r\n?/g, "\n");
  if (PAGE_EDITS[sub]) text = applyErrata(text, PAGE_EDITS[sub], `colonial-era-poems: ${sub}`);
  if (DROP_FROM[sub]) {
    const at = text.indexOf(DROP_FROM[sub]);
    if (at < 0 || text.indexOf(DROP_FROM[sub], at + 1) >= 0) throw new Error(`colonial-era-poems: ${sub}: note not found once`);
    text = text.slice(0, at);
  }
  if (PAGE_DROP_LINES[sub]) text = dropLines(text, PAGE_DROP_LINES[sub], { label: `colonial-era-poems: ${sub}` });
  // Outside <poem>, the '::' lines that open with a digit or '(' are date and place lines ('::1930.3.1',
  // '::1923년 겨울, <검은돌> 집에서', '::(2월 16일)'); drop them whole, before any tag handling.
  if (kind === "poem") {
    text = text
      .split(/(<poem>[\s\S]*?<\/poem>)/)
      .map((part, i) => (i % 2 ? part : part.replace(/^::\s*[\d(].*$/gm, "")))
      .join("");
  }
  text = text
    .split("\n")
    .map((line) => (PART_MARK.test(line) ? (HARD_PARTS.has(sub) ? "{{경계}}" : "{{***}}") : line))
    .join("\n");
  // {{경계}} ('boundary') is this module's own mark for a HARD boundary.
  const cleaned = cleanWikitext(text, { poem: "line", indent: "line", templates: { 경계: () => `\n\n${HARD}\n\n` } });
  return restoreGlosses(glyphs(readingGlosses(stripHanjaGlosses(normalizeKo(cleaned)))));
}

/** Cleaned text → blocks: stanzas (arrays of lines), BREAK and HARD markers. */
function blocksOf(text) {
  return paragraphs(text, { wrap: "keep" }).map((p) => (isBreak(p) ? BREAK : p === HARD ? HARD : p.split("\n")));
}

// ── Poem passages ────────────────────────────────────────────────────────────

const BUDGET = { min: scaled(120, LANG), target: scaled(220, LANG), max: scaled(320, LANG), hardMax: scaled(650, LANG), minKeep: scaled(40, LANG) };
/** A line longer than this is cut into its sentences, so a prose poem can be split between them. */
const LONG_LINE = scaled(200, LANG);

// The corpus check for a passage's end (scripts/check-book.mjs): a sentence or clause mark, or a comma.
const COMPLETE = /(?:[.!?…—;:]|\])[\s'"’”」』)\]*_]*$/;
const SIGN_OFF = /,[’”"]?$/;

const OPENERS = { "「": "」", "『": "』", "“": "”", "‘": "’" };
const CLOSERS = new Set(Object.values(OPENERS));
/** Quotation depth after `text`, starting from `depth`. */
function quoteDepth(text, depth) {
  for (const ch of text) {
    if (OPENERS[ch]) depth++;
    else if (CLOSERS.has(ch) && depth > 0) depth--;
  }
  return depth;
}

/**
 * A poem's blocks → segments: each line (a long prose line: each sentence) with how it joins the one
 * before ("line", "stanza", "break" → a newline; "sentence" → a space).
 */
function segmentsOf(blocks, splitSentences, runOnSplits = []) {
  const segments = [];
  let boundary = "start";
  for (const block of blocks) {
    if (isBreak(block)) {
      if (segments.length) boundary = "break";
      continue;
    }
    block.forEach((line, i) => {
      let parts = line.length > LONG_LINE ? splitSentences(line) : [line];
      // A sentence longer than a card, run on without punctuation: split only where listed.
      parts = parts.flatMap((part) => {
        for (const at of runOnSplits) {
          const k = part.indexOf(at);
          if (k >= 0) return [part.slice(0, k + at.length).trim(), part.slice(k + at.length).trim()];
        }
        return [part];
      });
      parts.forEach((text, j) => segments.push({ text, before: j > 0 ? "sentence" : i > 0 ? "line" : segments.length ? boundary : "start" }));
    });
    boundary = "stanza";
  }
  let depth = 0;
  for (const s of segments) s.depth = depth = quoteDepth(s.text, depth);
  return segments;
}

/** A sentence of a long line runs on (" "), a line starts a line ("\n"), a stanza or part leaves a gap ("\n\n"). */
const glue = (before) => (before === "sentence" ? " " : before === "line" ? "\n" : "\n\n");

/**
 * A line that ends on a sentence-final verb ending, though without punctuation ('…감겠소이다', '…간다',
 * the questions '…기다리느뇨', '…만들었는가').
 */
const FINAL_ENDING_RE = /(?:다|까|냐|뇨|라|랴|네|요|오|소|세|자|구나|고나|로다|노라|도다|리라|어라|거라|이로세)$/;
/** The question ending -ㄴ가 ('…기다리는가', '걸려어이 가신가', '어리석단가'): 가 after a syllable ending in ㄴ. */
const NIEUN_GA = /([가-힣])가$/;
const FINAL_ENDING = {
  test: (text) => FINAL_ENDING_RE.test(text) || (NIEUN_GA.test(text) && (NIEUN_GA.exec(text)[1].charCodeAt(0) - 0xac00) % 28 === 4),
};

/** What it costs to end a passage after `seg` when `next` follows. */
function endCost(seg, next) {
  // A listed line (NO_ENDS) introduces the lines after it: no passage ends there.
  if (seg.noEnd) return Infinity;
  const text = seg.text.trim();
  const hard = next.before === "break" || next.before === "stanza";
  let cost;
  // A listed sentence end (SENTENCE_ENDS) counts as punctuated.
  if (seg.final || (COMPLETE.test(text) && !/,['"’”」』)\]]*$/.test(text))) cost = hard ? 0 : next.before === "sentence" ? 2 : 6;
  else if (SIGN_OFF.test(text) || /,['"’”」』)\]]*$/.test(text)) cost = hard ? 12 : 30;
  else if (FINAL_ENDING.test(text)) cost = next.before === "break" ? 40 : next.before === "stanza" ? 45 : 90;
  else cost = next.before === "break" ? 50 : next.before === "stanza" ? 60 : 140;
  if (seg.depth > 0) cost += 150;
  return cost;
}

/**
 * Past LONG characters a card gets hard to read at a glance, so a sijo sequence or a long stanza run
 * is cut at a stanza that ends on a sentence-final ending rather than kept whole (애사 3's six sijo).
 */
const LONG = scaled(420, LANG);

function lengthCost(length) {
  const { min, target, max, minKeep } = BUDGET;
  if (length < minKeep) return 120;
  if (length < min) return (min - length) * 1.2;
  if (length <= max) return Math.abs(length - target) * 0.08;
  return 0.08 * (max - target) + (length - max) * 0.35 + Math.max(0, length - LONG) * 0.4;
}

/**
 * Groups a poem into passages by dynamic programming over its line ends: passages of about
 * 90–240 characters (Korean budgets), ending where a stanza or sentence ends, never inside a
 * quotation when avoidable, and crossing a part mark (×, ○ ○, I/II …) only to avoid ending on a
 * line without punctuation. Lines stay on their own lines ("\n") and stanzas apart ("\n\n"; a
 * stanza gap counts as one character in the budget). A HARD mark splits the poem into parts grouped
 * on their own (the speeches of 삼부곡). Returns units { text, joinBefore }: each passage after the
 * first keeps what separated it from the one before (its first segment's glue; a stanza gap after a
 * HARD mark), so a later merge of the two reads as the poem does.
 */
export function groupPoem(blocks, splitSentences, { runOnSplits, sentenceEnds = [], noEnds = [] } = {}) {
  const hard = blocks.indexOf(HARD);
  if (hard >= 0) {
    const rest = { runOnSplits, sentenceEnds, noEnds };
    const [first, ...after] = groupPoem(blocks.slice(hard + 1), splitSentences, rest);
    return [...groupPoem(blocks.slice(0, hard), splitSentences, rest), ...(first ? [{ ...first, joinBefore: glue("break") }, ...after] : [])];
  }
  const segs = segmentsOf(blocks, splitSentences, runOnSplits);
  for (const s of segs) {
    s.final = sentenceEnds.some((end) => s.text.trimEnd().endsWith(end));
    s.noEnd = noEnds.some((line) => s.text.trim() === line);
  }
  const n = segs.length;
  if (n === 0) return [];
  const best = new Array(n + 1).fill(Infinity);
  const from = new Array(n + 1).fill(-1);
  best[0] = 0;
  for (let j = 1; j <= n; j++) {
    // Passage = segments i..j-1.
    let length = 0;
    let breaks = 0;
    for (let i = j - 1; i >= 0; i--) {
      length += segs[i].text.length + (i < j - 1 ? 1 : 0);
      if (i < j - 1 && segs[i + 1].before === "break") breaks++;
      if (length > BUDGET.hardMax && i < j - 1) break;
      if (best[i] === Infinity) continue;
      const end = j === n ? 0 : endCost(segs[j - 1], segs[j]);
      const cost = best[i] + lengthCost(length) + end + breaks * 35;
      if (cost < best[j]) {
        best[j] = cost;
        from[j] = i;
      }
    }
  }
  const cuts = [];
  for (let j = n; j > 0; j = from[j]) cuts.unshift([from[j], j]);
  return cuts.map(([i, j]) => ({
    text: segs.slice(i, j).map((s, k) => (k === 0 ? s.text : glue(s.before) + s.text)).join(""),
    ...(i > 0 ? { joinBefore: glue(segs[i].before) } : {}),
  }));
}

// ── Pieces ───────────────────────────────────────────────────────────────────

/**
 * The run-on monologue that opens 삼부곡 is one unpunctuated 440-character sentence; it splits at a
 * sentence-final ending near its middle ('…사람은 한편으로만 볼건아니야').
 */
const RUN_ON_SPLITS = { "삼부곡 (하의 부)": ["사람은 한편으로만 볼건아니야"] };

/**
 * Lines that end a sentence without punctuation, by poem, where a cut belongs: in 삼부곡 the last
 * speaker's '너희는 부지런한 개아미 무리' closes one sentence, and '나는' opens the next; in 그날이 오면
 * the first stanza closes on its question '무슨 한이 남으오리까', printed without a mark ([49]); Be
 * nobler!'s first stanza closes on the sentence-final -리 of '…그려봄만 자랑이리'; in 무장야에서 her
 * answer ends the fourth stanza ('…알게 되거든요'), and in 懺悔錄 the confession's question ends the third.
 */
const SENTENCE_ENDS = {
  "삼부곡 (하의 부)": ["너희는 부지런한 개아미 무리"],
  "그날이 오면": ["무슨 한이 남으오리까"],
  "Be nobler": ["별같이 차신님을 그려봄만 자랑이리"],
  무장야에서: ["인제 세상을 알게 되거든요"],
  懺悔錄: ["웨 그런 부끄런 告白을 했든가"],
};

/**
 * Lines no passage may end on, by poem (whole lines): each leads into the lines after it inside its
 * stanza, though its own punctuation would make it look like a place to cut. Be nobler!'s
 * '…잠기나니……' is a -나니 clause whose main clause is the next line; in 무장야에서 and 懺悔錄 the line
 * introduces the two lines that follow it (her answer, the confession's line), which are not cut
 * apart either; in 寒暖計 the thermometer's
 * unquoted speech runs two lines before '이렇게 … 귓속이야기를 하였읍니다' closes it.
 */
const NO_ENDS = {
  "Be nobler": ["내맘의 맑은샘에 네얼굴 잠기나니……"],
  무장야에서: ["그는 조심스러이 입을 열었다.", "내가 좀더 자라거든요"],
  懺悔錄: ["나는 또 한줄의 懺悔錄을 써야한다.", "――그때 그 젊은 나이에"],
  寒暖計: ["어제는 막 소낙비가 퍼붓더니 오늘은 좋은 날세올시다.", "동저고리 바람에 언덕으로, 숲으로 하시구려――"],
};

/** A boundary no passage crosses: between the speeches of 삼부곡, and where censored lines are missing. */
const HARD = "\u001EHARD\u001E";

/** 삼부곡's speakers ('第三人物', '第一人物', '第三人物 (女性)'): each speech is grouped on its own, its name on top. */
const SPEAKER = /^第[一二三四五]人物/;
function speeches(blocks) {
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (!isBreak(block) && SPEAKER.test(block[0])) {
      if (out.length) out.push(HARD);
      // A name standing alone heads the stanza that follows it.
      if (block.length === 1 && Array.isArray(blocks[i + 1])) {
        out.push([block[0], ...blocks[i + 1]]);
        i++;
        continue;
      }
    }
    out.push(block);
  }
  return out;
}

// Quoted verse inside an essay keeps its lines: it is fenced with VERSE marks, which become line
// breaks after grouping (groupProse joins paragraphs with a space).
const VERSE = "\u0001";
/** A space no passage is cut at (see GLUE); it becomes a plain space after grouping. */
const GLUED = "\u0002";
const unfence = (text) =>
  text
    .replace(/[ \t\u0002]*\u0001[ \t\u0002]*/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .replace(/\u0002/g, " ")
    .trim();

/**
 * Sentences that only make sense with the one before, kept together by section: in part 8 of the
 * letter, '「여러분!」하고는 뒤미처 목에 가래가 끓어오르기 때문에……' gives the reason for the sentence
 * before it ('그러나 우리는 마침내 그의 연설을 듣지 못했읍니다.'). In 봄은 어느 곳에?, '그렇다.' answers
 * the quoted question ('…어느 구석에 봄이 왔느냐』') together with the sentence after it ('삼천리 어느
 * 구석에 봄이 왔는지 모른다.').
 */
const GLUE = { "어머님께 8": ["못했읍니다. 「여러분!」하고는"], "봄은 어느 곳에?": ["그렇다. 삼천리"] };
function glueSentences(paras, section) {
  for (const at of GLUE[section] ?? []) {
    const hits = paras.filter((p) => !isBreak(p) && p.includes(at));
    if (hits.length !== 1 || hits[0].split(at).length !== 2) throw new Error(`colonial-era-poems: ${section}: "${at}" not found once`);
    paras = paras.map((p) => (p === hits[0] ? p.replace(at, at.replace(/ /g, GLUED)) : p));
  }
  return paras;
}

/**
 * Paragraphs that end on a lead-in to the quotation that makes up the next paragraph, by section; each
 * is joined to that paragraph with a GLUED space, so no passage separates them. In 봄은 어느 곳에? the
 * author introduces two quotations from his own poems: '…이런 구절이 튀어 나왔다.' / '『오관으로 …』'
 * and '…이러한 끝 구절이 있기 때문이다.' / the six lines '「몇 백년이나 묵어서 …」'.
 */
const LEAD_INS = { "봄은 어느 곳에?": ["이런 구절이 튀어 나왔다.", "이러한 끝 구절이 있기 때문이다."] };
function joinLeadIns(paras, section) {
  for (const end of LEAD_INS[section] ?? []) {
    const at = paras.flatMap((p, i) => (!isBreak(p) && p.endsWith(end) ? [i] : []));
    if (at.length !== 1 || at[0] + 1 >= paras.length || isBreak(paras[at[0] + 1])) throw new Error(`colonial-era-poems: ${section}: lead-in "${end}" not found once before a paragraph`);
    const [i] = at;
    paras = [...paras.slice(0, i), `${paras[i]}${GLUED}${paras[i + 1]}`, ...paras.slice(i + 2)];
  }
  return paras;
}

/** Prose passages shorter than SHORT join a neighbour in the same scene while the two fit in JOIN_MAX. */
const SHORT = 50;
const JOIN_MAX = 260;
/** True when every quotation `text` opens it also closes, and it closes none it did not open. */
function balanced(text) {
  let depth = 0;
  for (const ch of text) {
    if (OPENERS[ch]) depth++;
    else if (CLOSERS.has(ch) && --depth < 0) return false;
  }
  return depth === 0;
}
/** One scene's passages, with a remainder under SHORT characters ('저도 돌아 앉으며 …') joined to the one before (or a short first one to the next). */
function joinShort(texts) {
  const out = [];
  for (const text of texts) {
    const previous = out.at(-1);
    const short = text.length < SHORT || (out.length === 1 && previous.length < SHORT);
    if (previous !== undefined && short && previous.length + 1 + text.length <= JOIN_MAX && balanced(previous) && balanced(text)) out[out.length - 1] = `${previous} ${text}`;
    else out.push(text);
  }
  return out;
}

/**
 * A quotation ends one paragraph and its quotative verb opens the next ('「…자식!」' / '하고 우는 놈의…'):
 * one sentence. splitSentences runs such a sentence on inside a paragraph (any form of 하다 or the
 * quotative 라, as here), but groupProse may cut between paragraphs, so the two are joined first.
 */
const QUOTATIVE = /^(?:하|허|해|했|한|할|함|합|하였|하셨|하시|라|이라|란)[가-힣]{0,6}(?=[\s,.!?…'"”’」』〉》)]|$)/;
function joinQuotatives(paras) {
  const out = [];
  for (const p of paras) {
    const prev = out.at(-1);
    if (prev && !isBreak(prev) && !isBreak(p) && /[」』”’"'〉》]$/.test(prev) && QUOTATIVE.test(p)) out[out.length - 1] = `${prev} ${p}`;
    else out.push(p);
  }
  return out;
}

/**
 * groupProse options for the prison letter (English budgets; groupProse scales them). Each part
 * opens with a one-word salutation ('어머님!') that counts as a sentence, so a passage may hold five,
 * and a little more length (255 characters), so that part 8's opening passage can end on
 * '「여러분!」하고는 … 때문에……' (see GLUE).
 */
const LETTER = { max: 340, maxSentences: 5 };

function simPieces(pages) {
  const pieces = [];
  for (const [, items] of SIM_GROUPS) {
    for (const [sub, , kind, label = sub] of items) {
      const text = cleanPage(sub, pages.get(sub).content, { kind: kind === "poem" ? "poem" : "prose" });
      if (kind === "letter") {
        // 어머님께: the letter's numbered parts ('=== 1 ===' …) become its sections, '어머님께 1' ….
        for (const s of splitHeadings(text)) {
          if (!s.title) throw new Error(`colonial-era-poems: 어머님께: text before the first part`);
          pieces.push({ section: `${label} ${s.title}`, kind: "prose", blocks: blocksOf(s.body), prose: LETTER });
        }
        continue;
      }
      if (/^\s*=/m.test(text)) throw new Error(`colonial-era-poems: ${sub}: unexpected heading`);
      pieces.push({ section: label, kind, blocks: blocksOf(text), sub });
    }
  }
  return pieces;
}

function pakPieces(pages) {
  const pieces = [];
  for (const [, items] of PAK_GROUPS) {
    for (const [sub, , label = sub] of items) {
      const text = cleanPage(sub, pages.get(sub).content, { kind: "poem" });
      if (/^\s*=/m.test(text)) throw new Error(`colonial-era-poems: ${sub}: unexpected heading`);
      pieces.push({ section: label, kind: "poem", blocks: speeches(blocksOf(text)), sub });
    }
  }
  return pieces;
}

/** The 1955 scan: titles ({{더크게|…}}) start poems, {{더더크게|n}} / {{xx-larger|n}} start parts; dates go. */
function yunPieces(pages) {
  // Pages join with a newline after a line break or a template, nothing after {{upe}} (a word runs
  // on) and a space where a prose poem's paragraph runs on (joinPages).
  const wikitext = joinPages(Object.keys(YUN_REVIDS).map((n) => pages.get(Number(n))));
  const cleaned = cleanWikitext(wikitext, {
    poem: "line",
    indent: "line",
    templates: {
      더크게: (t) => `\n\n== ${t.positional[0]} ==\n\n`,
      더더크게: (t) => `\n\n= ${t.positional[0]} =\n\n`,
      "xx-larger": (t) => `\n\n= ${t.positional[0]} =\n\n`,
      // Right-aligned lines are the poems' dates, except the epigraph of 八福 (Matthew 5:3–12).
      오른쪽: (t) => (/福音/.test(t.positional[0]) ? `${t.positional[0]}\n` : ""),
    },
  });
  const text = glyphs(stripHanjaGlosses(normalizeKo(cleaned)));
  const pieces = [];
  let part = "";
  for (const s of splitHeadings(text)) {
    if (s.level === 1) {
      part = s.title;
      if (s.body.trim()) throw new Error(`colonial-era-poems: part ${s.title} has text before its first poem`);
      continue;
    }
    if (s.level !== 2) throw new Error(`colonial-era-poems: unexpected text "${(s.title || s.body).slice(0, 40)}"`);
    const section = YUN_REPEATED.has(s.title) ? `${s.title} (${part}부)` : s.title;
    pieces.push({ section, kind: "poem", blocks: blocksOf(s.body), sub: s.title, part });
  }
  // The poems and their parts are the 1955 edition's (YUN_PARTS), in its order.
  const found = JSON.stringify(pieces.map((p) => [p.part, p.sub]));
  const expected = JSON.stringify(YUN_PARTS.flatMap(([n, titles]) => titles.map((title) => [n, title])));
  if (found !== expected) throw new Error(`colonial-era-poems: the 1955 edition's poems are not as listed in YUN_PARTS: ${found}`);
  return pieces;
}

/**
 * Pieces → units. Prose goes through groupProse scene by scene; poems through groupPoem. Each unit
 * after the first of its piece keeps what separated it from the one before (joinBefore): in a poem a
 * line break or a stanza gap, in prose a space, or a line break where quoted verse meets the prose;
 * one that opens a scene after the first opens after a hard break (`breakBefore`), which no merge crosses.
 */
function unitsOf(pieces, { groupProse, splitSentences, renderUnits }, stats) {
  const units = [];
  for (const piece of pieces) {
    let passages;
    if (piece.kind === "poem") {
      const sentenceEnds = SENTENCE_ENDS[piece.sub] ?? [];
      const noEnds = NO_ENDS[piece.sub] ?? [];
      // Every listed line is in the poem, so a source change cannot silently drop one.
      const lines = piece.blocks.flatMap((b) => (Array.isArray(b) ? b.map((l) => l.trim()) : []));
      for (const end of sentenceEnds) if (!lines.some((l) => l.endsWith(end))) throw new Error(`colonial-era-poems: ${piece.sub}: sentence end "${end}" not found`);
      for (const line of noEnds) if (lines.filter((l) => l === line).length !== 1) throw new Error(`colonial-era-poems: ${piece.sub}: line "${line}" not found once`);
      passages = groupPoem(piece.blocks, splitSentences, { runOnSplits: RUN_ON_SPLITS[piece.sub], sentenceEnds, noEnds });
    } else {
      // Paragraphs are single lines, except quoted verse, which keeps its lines. Scene by scene (one
      // quote style per piece), so no passage spans a break, and the first passage of each scene after
      // the first opens after a hard break (byScene); a short remainder joins its neighbour.
      const paras = joinLeadIns(
        glueSentences(joinQuotatives(piece.blocks.map((b) => (!Array.isArray(b) ? BREAK : b.length > 1 ? VERSE + b.join("\n") + VERSE : b[0]))), piece.section),
        piece.section,
      );
      const scenes = splitScenes(paras);
      const options = { ...piece.prose, quoteStyle: detectQuoteStyle(scenes.flat().join(" ")), onDrop: (t) => stats.long.push(t) };
      const grouped = byScene(scenes, (scene) => joinShort(groupProse(scene, options)));
      passages = keepBreaks(grouped, renderUnits(textsOf(grouped), unfence), `colonial-era-poems: ${piece.section}`);
    }
    for (const passage of passages) units.push({ section: piece.section, ...passage });
  }
  return keepPlayable(units, { allowJamo: ALLOW_JAMO, onDrop: (u, reason) => stats.unplayable.push([reason, u.section, u.text]) });
}

/** Statistics of the last build, for the verbose log and the coverage check. */
export const STATS = {};

function report(name, pieces, units, stats) {
  const hangul = (t) => (t.match(/[가-힣]/g) ?? []).length;
  const source = pieces.reduce((sum, p) => sum + p.blocks.reduce((s, b) => s + (Array.isArray(b) ? hangul(b.join("\n")) : 0), 0), 0);
  const kept = units.reduce((sum, u) => sum + hangul(u.text), 0);
  STATS[name] = { pieces: pieces.length, units: units.length, source, kept, long: stats.long, unplayable: stats.unplayable };
  if (stats.long.length || stats.unplayable.length) {
    console.log(`colonial-era-poems ${name}: dropped ${stats.long.length} over-long and ${stats.unplayable.length} unplayable passage(s)`);
    for (const [reason, section, text] of stats.unplayable) console.log(`  ${reason} · ${section} · ${text.replace(/\n/g, " / ").slice(0, 80)}`);
  }
}

const pagesByRevid = async (helpers, list, name) => {
  const batch = await wsBatch(helpers, { revids: list.map(([, revid]) => revid) }, { name });
  return new Map(list.map(([key, revid]) => [key, batch.get(revid)]));
};

export const internals = { simPieces, pakPieces, yunPieces, unitsOf, cleanPage, groupPoem };

export default {
  id: "colonial-era-poems",
  title: "일제강점기 시선",
  englishTitle: "When That Day Comes: Poems of the Colonial Era",
  language: "ko",
  author: "심훈, 박용철, 윤동주",
  category: "plays-epics",
  yearLabel: "1939–1955",
  description: "심훈의 『그날이 오면』, 『박용철 전집』의 시집, 윤동주의 『하늘과 바람과 별과 시』 — 일제강점기를 살다 간 세 시인의 유고 시집.",
  joiner: "\n",
  books: [
    {
      title: "그날이 오면",
      load: (helpers) =>
        pagesByRevid(
          helpers,
          SIM_GROUPS.flatMap(([, items]) => items.map(([sub, revid]) => [sub, revid])),
          "colonial-poems-sim",
        ),
      units: (pages, helpers) => {
        const pieces = simPieces(pages);
        const stats = { long: [], unplayable: [] };
        const units = unitsOf(pieces, helpers, stats);
        report("sim", pieces, units, stats);
        return units;
      },
    },
    {
      title: "박용철 시집",
      load: (helpers) =>
        pagesByRevid(
          helpers,
          PAK_GROUPS.flatMap(([, items]) => items.map(([sub, revid]) => [sub, revid])),
          "colonial-poems-pak",
        ),
      units: (pages, helpers) => {
        const pieces = pakPieces(pages);
        const stats = { long: [], unplayable: [] };
        const units = unitsOf(pieces, helpers, stats);
        report("pak", pieces, units, stats);
        return units;
      },
    },
    {
      title: "하늘과 바람과 별과 시",
      load: (helpers) =>
        pagesByRevid(
          helpers,
          Object.entries(YUN_REVIDS).map(([n, revid]) => [Number(n), revid]),
          "colonial-poems-yun",
        ),
      units: (pages, helpers) => {
        const pieces = yunPieces(pages);
        const stats = { long: [], unplayable: [] };
        const units = unitsOf(pieces, helpers, stats);
        report("yun", pieces, units, stats);
        return units;
      },
    },
  ],
};

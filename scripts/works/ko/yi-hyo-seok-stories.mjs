// 이효석 단편선: fifty-six of Yi Hyo-seok's Korean stories, one book per story, in order of first
// publication (1926–1943; the undated 사냥 last).
//
// Source: Korean Wikisource, one page per story, pinned by revision (two api.php batches through the
// shared wsBatch). 수난 comes from the Open Korean Historical Corpus (gongu:9001199): the Wikisource
// 수난 page lacks the opening (which sits at the end of the 일기 page) and about 1.2k characters near
// the end, so the OKHC text is re-spaced from those two Wikisource fragments.
//
// Left out:
// - 독백 and 인간산문: their Wikisource pages are damaged OCR (독백: spaces inside words and dropped
//   phrases; 인간산문: every quotation mark lost and many misread syllables). Their OKHC records
//   (gongu:9029439, gongu:9001208) are not in the shared OKHC_RANGES yet.
// - 주리야 and 거리의 목가 (hard-wrapped mid-word with OCR noise), 소복과 청자 (a modern
//   translation of a Japanese-language story), and the novels 화분 and 벽공무한.
//
// Cleanup (per story below): title lines repeated in the body, source credits and composition-date
// stamps go; the editors' notes in 도시와 유령 and 약령기 go; the footnote digits in 낙엽기 go; Hanja
// glosses go (the shared policy, plus the bare ones in 뎃상); the few pages that type '⋯⋯', '‥‥‥'
// or '✕' get the work's usual '……' and '×' (usualMarks). The original censorship marks
// ((三行略), (1행 약), (중략), (30자 생략), ××) stay. The Wikisource transcriptions skipped a number
// of lines (an eye jumping between two occurrences of a word: '매질에 차대끼고'), shorter phrases
// ('휘적휘적 [걷는 세] 사람의') and single words ('영악한 [한편에] 강선생은'); each omission was
// confirmed against the independent OKHC transcription of the same text and is restored in the
// errata below, in the Wikisource page's own quotation, spacing and ellipsis style. Every omitted
// word of three or more syllables is restored, and a two-syllable one where the sentence reads
// wrongly without it or loses a noun ('숯과 [술과] 밥을'). Where OKHC merely repeats a word the page
// has once ('몇번이나 몇번이나'), or words it differently ('뼁끼'/'페인트'), the page is kept.
//
// Periods moved one or two words on ('것이다 이어 . 돌부처의') are a known defect of the Gongu typing
// that both transcriptions share; they are put back by grammar. The Wikisource typists also dropped
// sentence-final periods outright ('거짓말 같은 이야기다 그러나'); OKHC confirms each one put back.
// They also left about two hundred typing errors: non-words ('거어코', '굻은'), wrong particles and
// endings ('공자을', '어루만지면 지갑을'), misspelled names ('현모' for 현보, '간선생' for 강선생) and
// misread words ('달은 지금 긴 산허리에' for 길은, '구리 제련회사' for 글리세린회사). Each is
// corrected from OKHC in TYPOS below. A reading that is a real word and fits the sentence stays.
// Five stories lost the numbered part headings that OKHC prints; `restoreParts` puts them back.
// Embedded verse, a letter's sign-off and the epigraphs keep their line breaks inside a passage
// (`verse`), and so does a paragraph break that is the only mark of a sentence end (`lines`).

import { detectQuoteStyle, joinMarked, PROSE_DEFAULTS } from "../../lib/chunker.mjs";
import { scaled } from "../../lib/languages.mjs";
import { respaceFromTwin } from "./_align.mjs";
import { applyErrata, dropLines, keepPlayable, normalizeKo, stripHanjaGlosses } from "./_ko-text.mjs";
import { byScene, keepBreaks } from "../../lib/scenes.mjs";
import { okhcRecord } from "./_okhc.mjs";
import { BREAK, cleanWikitext, isBreak, paragraphs, splitHeadings, splitScenes, wsBatch } from "./_wikisource.mjs";

/** Gloss-style Hanja printed right after its Hangul reading without brackets: 지령地靈 → 지령. */
const BARE_GLOSS = /(?<=[가-힣]{1,4})[\u3400-\u9FFF\uF900-\uFAFF]{1,4}/gu;

/**
 * The stories in reading order. `page`/`revid`: the Wikisource page and its pinned revision.
 * `dated`: first publication, from the page header (설명), the OKHC record's credit line or the
 * Wikisource author page (year only). `parts`: how internal headings become citation labels (see
 * partName); a story without parts is cited by its own title.
 * `cut`: the page continues with another story from here (dropped). `drop`: whole lines to remove.
 * `errata`: exact replacements on the cleaned, unwrapped text ([from, to, count = 1]).
 * `verse`: one-line paragraphs that stay lines of one block ([first line, lines, occurrences = 1,
 * kind]); kind "signoff" (a signature or a sender's address) ends the passage of the text it signs.
 * `lines`: paragraph endings with no punctuation in either transcription, after which the paragraph
 * break stays a line break (it is the only mark of the sentence end).
 * `restoreParts`: the openings of parts 2…N of a story whose page lost the numbered headings that
 * OKHC prints (see restoreParts).
 */
const STORIES = [
  { title: "가로의 요술사", page: "가로의 요술사", revid: 216173, dated: "1926.4 매일신보" },
  {
    title: "주리면",
    page: "주리면",
    revid: 263099,
    dated: "1927.3 청년",
    errata: [
      ["꾸부러질 때에 빛나는 사람들이", "꾸부러질 때에 건너편 향기로운 식당문이 덜컥 열리면서 얼굴이 영야 좋게 빛나는 사람들이"],
      // '뚱' typed with the keyboard in Latin mode (E-n-d).
      ["몸End아리", "몸뚱아리"],
      ["몇 사람 있지마는", "몇 사람 있기는 있지마는"],
      // The particle belongs to the thought before it (the page set it on a line of its own).
      ["(돼지만도 못한 놈!)\n\n을 연발", "(돼지만도 못한 놈!)을 연발"],
    ],
  },
  {
    title: "도시와 유령",
    page: "도시와 유령",
    revid: 426853,
    dated: "1928.7 조선지광",
    errata: [
      // The page's editor wrote '(원문 탈락)' over the original censorship mark (OKHC: '……(1행 약)…….').
      ["미련둥이들이라 ……(원문 탈락)…… 어떻든", "미련둥이들이라 ……(1행 약)…… 어떻든"],
      ["생각되어서 사실", "생각되어서. 사실"],
      // The sentence runs on after the dash (OKHC: '하자―― 나는 놀라기 전에'); the page broke the paragraph.
      ["하자―\n\n나는 놀라기", "하자― 나는 놀라기"],
    ],
    verse: [["노자 노자", 4]],
  },
  {
    title: "기우",
    page: "기우",
    revid: 426858,
    dated: "1929.6 조선지광",
    // OKHC: the prologue, then parts 1–3.
    parts: "number",
    restoreParts: ["삼년 후―", "바다와 항구와 거리를 헤매이고"],
    errata: [
      ["이야기다 그러나", "이야기다. 그러나"],
      ["총총히 박힌 등불이", "총총히 박힌 무수한 등불이"],
      ["놓았다. 방안에 똑같이 차린", "놓았다. 똑같은 방안에 똑같이 차린"],
    ],
    // 계순's signature under her letter.
    verse: [["계순", 1, 1, "signoff"]],
  },
  {
    title: "행진곡",
    page: "행진곡",
    revid: 426857,
    dated: "1929.6 조선문예",
    errata: [
      ["「정녕 안 왔오?」\n\n「캡 쓰고", "「정녕 안 왔오?」\n\n고개를 다시 갸웃하더니 그 사내는 재차 눌러 물었다. 그러나 「아라사」의 대답은 여일하였다.\n\n「안 왔소!」\n\n「캡 쓰고"],
      ["아내가 있고 일신을", "아내가 있고 안도가 있고 일신을"],
      ["간격이 있다. 어쩔 수 없는", "간격이 있다. 바다가 있다. 어쩔 수 없는"],
      // Editors' glosses whose Hanja could not be read; glosses are dropped anyway.
      ["샤오꽈(小?),", "샤오꽈,"],
      ["마꽈(馬?), 이렇게 끊임없이", "마꽈, 이렇게 여러 겹으로 감쪽같이 차린 호복도 끊임없이"],
      ["행진곡같이 「소년의 핏속에 울려 왔다.」", "행진곡같이 「소년」의 핏속에 울려 왔다."],
      ["레일 위에 바퀴 소리는", "레일 위에 날으는 바퀴 소리는"],
    ],
  },
  {
    title: "북국점경",
    page: "북국점경",
    revid: 426856,
    dated: "1929.11 삼천리",
    // The page heads three of the five sketches in Hanja; OKHC prints them in Hangul ('능 금(林檎)',
    // 'C역 풍경', '비 행 기'), as the labels do.
    parts: { 林檎: "능금", 마우자: "마우자", C驛風景: "C역 풍경", 飛行機: "비행기", "모던거얼 멜론": "모던거얼 멜론" },
    errata: [
      ["승객이 쏟아져 나왔다.\n\n그 가운데에", "승객이 쏟아져 나왔다.\n\n흰옷, 양복, 게다, 중국 군인, 쿠리, 마우자, 국경의 도시에는 이제 국적을 달리한 뭇사람이 쏟아져 나왔다.\n\n그 가운데에"],
      ["서리 맞은 송이송이", "서리 맞은 능금 송이송이"],
      ["소리와 흐르는 맑은 시내", "소리와 엎쳐서 흐르는 맑은 시내"],
      ["두 팔로 옷을 붙들고", "두 팔로 양주의 옷을 붙들고"],
      // A particle typo (OKHC: '아름다운 것은 햇빛과 달빛이다').
      ["아름다운 것을 햇빛과", "아름다운 것은 햇빛과"],
    ],
    // The song of the apple orchard, twice.
    verse: [["그 옛날 이곳에", 4, 2]],
  },
  {
    title: "노령근해",
    page: "노령근해",
    revid: 125536,
    dated: "1930",
    errata: [
      ["보이고 웅크린 반나체", "보이고 어둠 속에 웅크린 반나체"],
      // OKHC prints '또 석탁을 넣고', a slip for 석탄 (the stokers feed the boiler).
      ["불을 쑤시고……", "불을 쑤시고 또 석탄을 넣고……"],
      ["조선말 아닌 말로 지껄인다", "조선말 아닌 말로 은은히 지껄인다"],
      // The same page later has '뼁끼 냄새 새로운 선창에'.
      ["뼁끼 냄새 살롱에서는", "뼁끼 냄새 새로운 살롱에서는"],
      ["숲에 섞여서 무엇인지", "숲에 섞여서 입으로 무엇인지"],
      ["깊은 암흑\n\n이 세상과는", "깊은 암흑.\n\n이 세상과는"],
    ],
  },
  {
    title: "깨뜨려지는 홍등",
    page: "깨뜨려지는 홍등",
    revid: 120331,
    dated: "1930",
    // OKHC: parts 1–6 (part 6 opens with the first of two '「문 열어라.」' paragraphs).
    parts: "number",
    restoreParts: ["몇백원이나 몇천원 계약에", "「아 요런 년들.」", "이렇게 하여 주인과 대전한 지", "「년들 맹랑하거든.」", "「문 열어라.」"],
    errata: [
      ["매질에 차대끼고", "매질에 차차 길든다 하더라도 일년 열두 달 하루도 안 내놓고 밤새도록 부대끼고"],
      ["「…………」\n\n「참을 수 없으면", "「…………」\n\n「이 천대를 더들 참을 수 있겠니.」\n\n「참을 수 없으면"],
      ["그 위에 죽도록 얻어 맞고", "그 위에 죽도록 치고……주인놈이 천하에 고약한 놈이지 지금 저 방에는 죽도록 얻어 맞고"],
      ["받아오지 않았니?」\n\n「몹쓸", "받아오지 않았니?」\n\n「부모 형제 다 버리고 이것이 무슨 죄냐.」\n\n「몹쓸"],
      ["「못 견디겠다.」\n\n하는 패가", "「못 견디겠다.」\n\n「배고파 죽겠다.」\n\n하는 패가"],
      ["한참씩 흔들다가는", "한참씩 문을 흔들다가는"],
      ["큰소리로 위협하였다", "큰소리로 그들을 위협하였다"],
      ["여전히 계속하였다\n\n「저 명자만", "여전히 계속하였다.\n\n「저 명자만"],
      ["벌어주지 않었니 그리고", "벌어주지 않었니. 그리고"],
      ["벌어주면 그만이지 요꼴들에", "벌어주면 그만이지. 요꼴들에"],
      ["깍정이 같은 놈 다시", "깍정이 같은 놈. 다시"],
    ],
  },
  { title: "상륙", page: "상륙", revid: 120332, dated: "1930", errata: [["고국의 어머니가", "고국의 가난한 어머니가"]] },
  {
    title: "추억",
    page: "추억",
    revid: 120333,
    dated: "1930",
    // A lost closing mark (OKHC has it).
    errata: [["「시체 도적은 문명을 해서 그렇답니다.\n\n", "「시체 도적은 문명을 해서 그렇답니다.」\n\n"]],
    // The thief's note and P's letter are signed off on lines of their own.
    verse: [
      ["오전 두시쯤, 가해자", 1, 1, "signoff"],
      ["××역두에서 P", 2, 1, "signoff"],
    ],
  },
  {
    title: "마작철학",
    page: "마작철학",
    revid: 120334,
    dated: "1930",
    errata: [
      ["선체와 붉은 돛을 감아내리더니", "선체와 붉은 돛과 선두에 날리는 우승기가 차차 드러났다. 남풍에 휘날리는 붉은 돛을 감아내리더니"],
      ["순야는 칠판에 쓰였던", "순야는 이 밤에 장개로 가는 목적이 대강 짐작되었다. 그리고 아까 칠판에 쓰였던"],
      [
        "그럴듯이 짐작되었다.\n\n고개를 걸어내려",
        "그럴듯이 짐작되었다. 고개 밑 넓은 해변 모래밭에는 붉은 횃불이 타올랐으니 그곳이 곧 그들의 목적하고 온 곳이다. 파도소리 은은한 캄캄한 해변에 붉게 타오르는 횃불을 멀리 바라볼 때에 그들의 가슴은 이유 모를 감격에 울렁거렸다. 오늘밤에는 파도소리조차 유심히도 은은하다.\n\n고개를 걸어내려",
      ],
      ["사정을 못 살피고 삯전을", "사정을 못 살피고 가증스런 재주 편에만 가담하여 그의 말만 솔곳이 듣고 수백 명의 삯전을"],
      ["어머니―인 동시에 식탁 위에", "어머니―인 동시에 어멈인―를 시켜서 사온 고급 위스키 한 병까지 찬란한 식탁 위에"],
      ["별수없이 다음날부터", "별수없이 그들의 세 가지의 요구 조건은 벼락같이 관철되고 파업을 일으킨 다음날부터"],
      ["감상의 눈물이었으니", "감상의 눈물도 아니요, 분함의 눈물도 아니요, 감격과 희망의 눈물이었으니"],
      ["「명팔이 배 애이요.」\n\n「저―", "「명팔이 배 애이요.」\n\n「우승기 달고 우쭐했소!」\n\n「저―"],
      ["머리속에 번쩍였다", "머리속에 전광적으로 번쩍였다"],
      ["이제까지 계속 되어", "이제까지 변치 않고 계속 되어"],
      ["하늘도 어둡고 바다도 뾰죽한", "하늘도 어둡고 바다도 어둡고 뾰죽한"],
      ["눈이 매섭고 영악한 강선생은", "눈이 매섭고 영악한 한편에 강선생은"],
      ["이 생각에 전율하고", "이 생각에 스스로 전율하고"],
      ["몰라볼 만큼 변하였던", "몰라볼 만큼 풍골이 변하였던"],
      ["다음의 세 요구를", "다음의 세 가지 요구를"],
      ["높이 들렸다 코고는", "높이 들렸다. 코고는"],
      ["초조히 기다렸다 배가", "초조히 기다렸다. 배가"],
      ["어디이던가 위 아니면", "어디이던가. 위 아니면"],
    ],
  },
  {
    title: "약령기",
    page: "약령기",
    revid: 202375,
    dated: "1930.9 삼천리",
    // The newspaper editor's notice that six instalments were cut.
    drop: ["(이 소설은 부득이한 사정으로 중간에서 6회치를 생략하고 오늘로서 최종회를 내어 끝을 막겠읍니다 ―편집자)"],
    errata: [
      ["학수의 괴로움을 학교에 와도", "학수의 괴로움은 그 틀어지는 사랑의 길뿐이 아니다. 집에 가도 괴롭고, 학교에 와도"],
      ["아끼던 돼지를 없애고", "아끼던 돼지를 팔고 밥솥을 찾아내었다. 돼지를 없애고"],
      ["울리는 첫마디를", "울리는 목소리의 첫마디를"],
      // The original censorship gap, on a line of its own (OKHC).
      ["출석할 권리가 없다.」\n\n그는 아무 일도", "출석할 권리가 없다.」\n\n(2백 줄 생략)\n\n그는 아무 일도"],
      // The farewell letter opens with the name, as a sentence of its own (OKHC).
      ["읽혔다.\n\n학수 나는 가오.", "읽혔다.\n\n학수. 나는 가오."],
    ],
    // Two poems that 학수 reads by the sea.
    verse: [
      ["낡아빠진 노래의 가락 가락 음과", 8],
      ["가느다란 갈대 끝으로 모래 위에 쓰기를,", 13],
    ],
  },
  {
    title: "북국사신",
    page: "북국사신",
    revid: 120336,
    dated: "1930",
    errata: [
      [
        "굽 얕은 구두에 전신을",
        "굽 얕은 구두를 신고 건강한 걸음으로 거리를 걸어다니네. 북국의 능금같이 신선한 그들의 얼굴빛, 밋밋하고 탄력 있는 그들의 다리! 굽 높은 구두 끝에 불안정한 체력을 싣고 휘춘휘춘 걸어가는 엷은 다리에 멸망하여 가는 계급의 불건강한 미학이 있다면 굽 얕은 구두에 전신을",
      ],
      ["주위를 휘돌아 보았다. 이분이", "주위를 휘돌아 보았다. 그러나 벌써 더 부를만한 사람은 보이지 않았다. 이분이"],
      ["광태 속에서였다. 그러나", "광태 속에서였다. 사-샤를 뺏겨서는 안되겠다는 열중된 광태 속에서였다. 그러나"],
      // The name is spelled 사-샤 everywhere else (OKHC: 사—샤).
      ["사=샤", "사-샤"],
      ["길게 뻗친 레닌가 그 속에", "길게 뻗친 레닌가. 그 속에"],
      ["모두들 웃음을 금할", "모두들 터지는 웃음을 금할"],
    ],
  },
  {
    title: "오후의 해조",
    page: "오후의 해조",
    revid: 120337,
    dated: "1931",
    // The page goes on with a second copy of 프렐류드.
    cut: "―여기에도 한 序曲이 있다.―",
    errata: [["뜨거워졌다.\n\n붉은 피를", "뜨거워졌다.\n\n밤을 새우며 붉은 피를"]],
  },
  {
    title: "프렐류드",
    page: "프레류드",
    revid: 299762,
    dated: "1931.12–1932.2 동광",
    parts: "number",
    errata: [["빛나리라! ─ 1월 7일 기(記)", "빛나리라!"]],
    // The epigraph, and the sender's address under the postcard.
    verse: [
      ["─ 여기에도 한 서곡이 있다", 1],
      ["××동 89 ─ 주남죽", 1, 1, "signoff"],
    ],
  },
  {
    title: "오리온과 능금",
    page: "오리온과 능금",
    revid: 120338,
    dated: "1932.3 삼천리",
    // OKHC: parts 1–3.
    parts: "number",
    restoreParts: ["이런 일이 있은 후로부터는", "「―그래 나오미는 어떻게"],
    errata: [
      ["신비로운 그림같이", "신비로운 한 폭의 그림같이"],
      ["방안은 어둠 속에", "방안은 별안간 어둠 속에"],
      // The last line ('좀' shows that the page dropped words here rather than OKHC repeating one).
      ["저를 힘껏 안아 주세요.」", "저를 힘껏 힘껏 좀 안아 주세요.」"],
    ],
  },
  {
    title: "10월에 피는 능금꽃",
    page: "10월에 피는 능금꽃",
    revid: 369830,
    dated: "1933.1",
    errata: [
      // Another OKHC copy (gongu:9029438) prints '불(山火)이'.
      ["불산山火이", "불이"],
      ["어려웠다. -11월 26일 밤", "어려웠다."],
      // The censor's marks, typed as Latin X/x in both transcriptions.
      ["세X만 세X이구", "세×만 세×이구"],
      ["면x 서기", "면× 서기"],
      ["위에는 x금", "위에는 ×금"],
      ["x덩이도", "×덩이도"],
    ],
  },
  { title: "돈", page: "돈", revid: 263112, dated: "1933.10 조선문학" },
  { title: "수탉", page: "수탉", revid: 120323, dated: "1933.11 삼천리" },
  {
    title: "마음의 의장",
    page: "마음의 의장",
    revid: 120339,
    dated: "1934.1 매일신보",
    // OKHC: parts 1–5.
    parts: "number",
    restoreParts: ["맑게 개인 다음 일요일", "그날밤 유라는 드디어", "다시 병이 도져서 유라는", "그 해도 못 넘기고 유라는"],
    errata: [["그 그림을 오랫동안", "그 그림을 유심히도 오랫동안"]],
    // Verlaine's 'Chanson d'automne' in Hangul, 'Il pleure dans mon cœur' in French, and a translation of it.
    verse: [
      ["레 쌍로 롱", 6],
      ["Il pleure dans mon coeur", 4],
      ["거리에 비 퍼붓듯", 4],
    ],
  },
  {
    title: "일기",
    page: "일기",
    revid: 120340,
    dated: "1934",
    // The page goes on with the opening of 수난.
    cut: "아내와 나는 각각 의자의 뒷편",
    errata: [
      ["그러나 그 꺼질 목숨이", "그러나 그 바늘과 약이 신기하게도 꺼지는 목숨을 돌리는 것이었다. 금시에 꺼질 목숨이"],
      ["근래의 소식을", "근래의 진기한 소식을"],
      ["철로는 튀이고", "철로는 휘어서 튀이고"],
    ],
  },
  { title: "수난", okhc: 9001199, dated: "1934.12 중앙" },
  {
    title: "계절",
    page: "계절",
    revid: 120342,
    dated: "1935.7 중앙",
    // OKHC: parts 1–4.
    parts: "number",
    restoreParts: ["보배의 기분이 상쾌한 날을", "이튿날 보배는 오래간만에", "몸이 괴로와서 보배는"],
  },
  { title: "성수부", page: "성수부", revid: 263087, dated: "1935.7", drop: ["성 수 부聖樹賦 — 생활의 겨울"] },
  { title: "성화", page: "성화", revid: 120322, dated: "1935.10 조선일보", parts: "number" },
  {
    title: "뎃상",
    page: "뎃상",
    revid: 299768,
    dated: "1935 조선일보",
    drop: ["뎃 상"],
    bareGlosses: ["심서心緖", "다단多端", "내객來客", "임지任地", "대수對手", "강講", "지령地靈"],
    // The opening line has no period in either transcription; its line break is the sentence end.
    lines: ["B부인은 병오생이다"],
  },
  {
    title: "분녀",
    page: "분녀",
    revid: 202366,
    dated: "1936.1–2 중앙",
    parts: "number",
    drop: ["출전:중앙27(1936.1)"],
    // OCR: OKHC prints '닁큼'.
    errata: [["\u9397큼", "닁큼"]],
  },
  // The counting chant follows on a line of its own.
  { title: "산", page: "산 (이효석)", revid: 423080, dated: "1936", parts: "hangul", lines: ["처음부터 고쳐 세곤 하였다"] },
  { title: "들", page: "들", revid: 202357, dated: "1936", parts: "number" },
  {
    title: "메밀꽃 필 무렵",
    page: "메밀꽃 필 무렵",
    revid: 426852,
    dated: "1936 조광",
    errata: [
      ["봉평이 마음에 든 것이 반평생인들", "봉평이 마음에 든 것이 반평생을 두고 다니게 되었네. 반평생인들"],
      ["얽둑배기 상판을 대어설", "얽둑배기 상판을 쳐들고 대어설"],
    ],
  },
  {
    title: "천사와 산문시",
    page: "천사와 산문시",
    revid: 263090,
    dated: "1936",
    // The speech ends here (the next paragraph is narration); both transcriptions lack the closing mark.
    errata: [
      ["흰 치장을 자랑하구요…….\n\n", "흰 치장을 자랑하구요…….”\n\n"],
      // Word spaces lost after a period.
      ["것이다.회화의", "것이다. 회화의"],
      ["않으셔요.아-우.", "않으셔요. 아-우."],
    ],
    // A paragraph that ends without a period in both transcriptions.
    lines: ["회화술을 공부하는 모양인가"],
  },
  { title: "고사리", page: "고사리", revid: 299769, dated: "1936", drop: ["고 사 리"] },
  { title: "석류", page: "석류", revid: 299770, dated: "1936", drop: ["석 류"] },
  {
    title: "낙엽기",
    page: "낙엽기",
    revid: 120344,
    dated: "1937.1 백광",
    errata: [
      // Footnote numbers.
      ["인총1같이", "인총같이"],
      ["글라이올러스2,", "글라이올러스,"],
      ["촉규화3,", "촉규화,"],
      ["하고 겨울 또 크리스마스", "하고 겨울설계를 세워도 본다. 크리스마스에는 올 해도 또 크리스마스"],
      ["느낌이 전신에 끔찍한", "느낌이 전신에 흘렀다. 살이 부르르르 떨렸는지도 모른다. 끔찍한"],
      ["깨금의 맛이 있다 나는", "깨금의 맛이 있다. 나는"],
      ["필부 이상 뛰어날", "필부 이상으로 뛰어날"],
    ],
  },
  { title: "성찬", page: "성찬", revid: 329611, dated: "1937" },
  { title: "삽화", page: "삽화", revid: 263124, dated: "1937" },
  {
    title: "장미 병들다",
    page: "장미 병들다",
    revid: 115707,
    dated: "1938.1 삼천리문학",
    errata: [
      ["옷 말리기에 허비하고 내려올 때,", "옷 말리기에 허비하고 해가 진 후 채 마르지도 못한 축축한 옷을 떨쳐 입고 다시 배를 젓고 내려올 때,"],
      ["생각하였다. 남죽의 허랑한", "생각하였다. 남죽의 마음 또한 그러려니는 생각하면서도 현보는 한편 남자 된 욕심으로 남죽의 허랑한"],
      ["우편에금 통장을 손쉽게 찾아내기는", "우편예금 통장을 손쉽게 집어내서 도장까지 위조하여 소용의 금액을 감쪽같이 찾아내기는"],
      ["돈을 가진 오후는", "돈을 가진 마음은 즐겁고 넉넉하였다. 마음도 가뿐하고 걸음도 시원스럽게 현보는 오후는"],
      ["풀먹던 소는 문득 뿔을 세우고", "풀먹던 염소는 문득 뿔을 세우고 수염을 드리우고"],
      ["아름다우려니와 여름 한철이면", "아름다우려니와 물의 고을이어서 여름 한철이면"],
      ["떴다.나룻배", "떴다. 나룻배"],
      ["심보가 괘씸하게", "심보가 불현듯이 괘씸하게"],
      // Quotation marks: a closing mark set after a space, and a speech closed with ' (whose
      // '원이에요. 데려다 주세요' the copyist skipped).
      ["데려다 주세요. \"", "데려다 주세요.\""],
      ["제발 집에 데려다 주세요…….'", "제발 집에 데려다 주세요. 원이에요. 데려다 주세요…….\""],
      // OCR: OKHC prints '읊조릴'.
      ["?조릴", "읊조릴"],
      // Words split by a blank line (OKHC: '웃음소리는', '동안의'), and a lost space.
      ["웃음\n\n소리는", "웃음소리는"],
      ["7년 동\n\n안의", "7년 동안의"],
      ["없네…….별수", "없네……. 별수"],
      ["그림자를 뛰운 강 위는", "그림자를 뛰운 고요한 강 위는"],
      ["나서며 부랴부랴", "나서며 간밤에 부랴부랴"],
    ],
  },
  {
    title: "막",
    page: "막",
    revid: 346087,
    dated: "1938.5 동아일보",
    // A speech closed with an opening mark, and a word space lost after a period.
    errata: [
      ["치구 그럼─“", "치구 그럼─”"],
      ["것이오.말하자면", "것이오. 말하자면"],
    ],
  },
  {
    title: "공상구락부",
    page: "공상구락부",
    revid: 329610,
    dated: "1938.9 광업조선",
    drop: ["공상구락부"],
    errata: [
      // A period set after a space (the displaced-period defect, below).
      ["지우게 되었다 .", "지우게 되었다."],
      // A lead-in that OKHC ends with a period ('하필 하는 소리가.').
      ["하필 하는 소리가\n\n“두구", "하필 하는 소리가.\n\n“두구"],
    ],
  },
  {
    title: "부록",
    page: "부록",
    revid: 263114,
    dated: "1938.9",
    // Periods moved one or two words on, in both transcriptions: '것이다 이어 . 돌부처의'. Where the
    // page dropped the stray period, OKHC still shows it ('것이다 같은 편집실에서 . 숨을').
    errata: [
      ["것이다 이어 . 돌부처의", "것이다. 이어 돌부처의"],
      ["없는 것이다 같은 편집실에서", "없는 것이다. 같은 편집실에서"],
    ],
  },
  {
    title: "소라",
    page: "소라",
    revid: 346070,
    dated: "1938.9 농업조선",
    errata: [
      ["바다였다 갈아입지 . 못한", "바다였다. 갈아입지 못한"],
      ["되었다 인색하고 . 빽빽한", "되었다. 인색하고 빽빽한"],
      ["이야기했다 범연하게 들으면서 . 그때까지도", "이야기했다. 범연하게 들으면서 그때까지도"],
      // OKHC: '지껄여봐 부랑자 누가 . 부랑자야' (분녀 has just said '부랑자들보다야').
      ["지껄여봐 부랑자 누가", "지껄여봐. 부랑자 누가"],
    ],
  },
  {
    title: "해바라기",
    page: "해바라기(이효석)",
    revid: 344874,
    dated: "1938",
    parts: "hanja",
    errata: [
      ["않았다 고요하기에 . 그는", "않았다. 고요하기에 그는"],
      // A lost opening mark (OKHC has it).
      ["뜨이는 이름 높은 미인’", "뜨이는 ‘이름 높은 미인’"],
    ],
  },
  {
    title: "가을과 산양",
    page: "가을과 산양",
    revid: 345246,
    dated: "1938.12",
    errata: [
      ["닥쳐왔다. 자기의 육체를", "닥쳐왔다. 자기의 패배가 무엇에 원인 되었나를 생각하고 자기의 육체를"],
      // OKHC: '흔들리고 있다. 가을은 어느 구석에든지'.
      ["있다 가을은 . 어느", "있다. 가을은 어느"],
      // OKHC: '완연한 듯하다 해바라기를 비웃는 . 듯'.
      ["완연한듯하다 해바라기를", "완연한듯하다. 해바라기를"],
      // A closing quotation mark read as a ditto mark, and a speech split at a line wrap (OKHC).
      ["운명이라는 것.……〃", "운명이라는 것.……\""],
      ["목적을 가졌다구 다\n\n이루어지는", "목적을 가졌다구 다 이루어지는"],
    ],
  },
  {
    title: "황제",
    page: "황제",
    revid: 322144,
    dated: "1939.7 문장",
    // Napoleon's delirium runs on without punctuation for 600–700 characters, longer than any
    // passage may be: it is cut where an unpunctuated sentence ends (the text is unchanged).
    splitAfter: ["한 모금에 삼켜버려라", "등뒤에 아득하게 멀구나", "생각하고 있었고 기다리고 있었다", "꽃 시들어 버리는 땅이다", "자나 깨나 잊을 날이 없다", "신문과 잡지를 보인단 말인가"],
  },
  {
    title: "향수",
    page: "향수 (이효석)",
    revid: 155344,
    dated: "1939.9 여성",
    errata: [
      ["대답하는 수밖에는 없었다\n\n“제가", "대답하는 수밖에는 없었다.\n\n“제가"],
      ["받은 것이나, 어쩌랴 아내의", "받은 것이나, 어쩌랴. 아내의"],
    ],
  },
  {
    title: "산정",
    page: "산정",
    revid: 115706,
    dated: "1939 문장",
    errata: [
      // OCR: OKHC prints '이를 때까지도'.
      ["이를 ?까지도", "이를 때까지도"],
      ["휘적휘적 사람의", "휘적휘적 걷는 세 사람의"],
      // A word split by a blank line (OKHC: '노동의 일생이어야').
      ["일생\n\n이어야", "일생이어야"],
      ["세 사람의 자유로운", "세 사람의 야인의 자유로운"],
      ["숯과 밥을", "숯과 술과 밥을"],
    ],
  },
  { title: "일표의 공능", page: "일표의 공능", revid: 344878, dated: "1939.10 인문평론" },
  {
    title: "여수",
    page: "여수 (이효석)",
    revid: 202376,
    dated: "1939.11–12 동아일보",
    parts: "number",
    // The page has no heading 10. Instalment 10 starts here: OKHC sets a blank line between
    // instalments (parts 2–9 start its blocks 4–11 and parts 11–17 its blocks 13–19), and its
    // block 12 starts here.
    errata: [
      ["\n\n구라파에 대한 애착을 나는", "\n\n== 10 ==\n\n구라파에 대한 애착을 나는"],
      // The quotative particle belongs to the speech (the page set it on a line of its own).
      ["대할 수 없는 것이야.”\n\n고 대거리를", "대할 수 없는 것이야.”고 대거리를"],
    ],
  },
  {
    title: "하얼빈",
    page: "하얼빈",
    revid: 310920,
    dated: "1940.10 문장",
    // OKHC: '피곤한 일이다 더욱이 유우라들의 . 일건에'.
    errata: [["피곤한 일이다 더욱이", "피곤한 일이다. 더욱이"]],
  },
  {
    title: "라오코왼의 후예",
    page: "라오코왼의 후예",
    revid: 322165,
    dated: "1941.2 문장",
    errata: [
      // Typos (OKHC: '함께 나눌 수'); the page's own spacing is kept.
      ["함끼 난울수", "함께 나눌수"],
      ["수월한것이드냐 오늘은", "수월한것이드냐. 오늘은"],
      ["붓장수도 왔다 어떤때에는", "붓장수도 왔다. 어떤때에는"],
      ["만부당이지 내 예술이", "만부당이지. 내 예술이"],
    ],
  },
  {
    title: "산협",
    page: "산협",
    revid: 329613,
    dated: "1941",
    // A stray closing mark that both transcriptions print: the story has no single quotes, and
    // the narration ends here.
    errata: [["그를 바라본다.’", "그를 바라본다."]],
  },
  { title: "일요일", page: "일요일", revid: 329614, dated: "1942" },
  {
    title: "풀잎",
    page: "풀닢",
    revid: 329615,
    dated: "1942",
    // Two speeches closed with ’ instead of ”.
    errata: [
      ["부끄러워해야 하리.’", "부끄러워해야 하리.”"],
      ["뜨끔하지 않네.’", "뜨끔하지 않네.”"],
    ],
    // The epigraph.
    verse: [["─시인 월트 윌먼을 가졌음은 인류의 행복이다", 1]],
  },
  // A letter: its dateline and sign-off are part of the story.
  { title: "서한", page: "서한", revid: 346071, dated: "1942.6 조광", verse: [["1941년 5월 1일", 2, 1, "signoff"]] },
  {
    title: "만보",
    page: "만보",
    revid: 329612,
    dated: "1943.7 춘추",
    // The page's only two hard wraps fall inside a word.
    errata: [
      ["잡 을 수", "잡을 수"],
      ["따 뜻한", "따뜻한"],
    ],
    // Narration that leads into a speech without a period in either transcription.
    lines: ["호탕스럽게 소리를 친다"],
  },
  {
    title: "사냥",
    page: "사냥",
    revid: 299775,
    dated: "undated",
    drop: ["사냥"],
    // The page opens speeches with " and closes five of them with “.
    errata: [["“", "\"", 5]],
  },
];

/**
 * Typing errors of the Wikisource copies, per story: [from, to] exact replacements on the cleaned
 * text, applied after the errata, in the page's own spacing. OKHC has every correction and never the
 * error. Readings that are real words and fit the sentence are kept ('하늘과 별과 연하여', '뱃속',
 * '정어리 임자', '건넌편'), and so is the page's own spelling ('흐붓한', '얽둑배기', '편즙실').
 */
const TYPOS = {
  "도시와 유령": [
    ["일이 해야지", "일을 해야지"],
  ],
  기우: [
    ["껄걸 웃자", "껄껄 웃자"], ["버렸을이만큼", "버렸으리만큼"], ["계순이의 장례를", "계순이의 장래를"], ["젖어가면 쉬지", "젖어가며 쉬지"], ["흘서서", "흘러서"],
    ["한 마디고 입을", "한 마디도 입을"], ["그의 어미니 아버지", "그의 어머니 아버지"], ["아버지 어미니도", "아버지 어머니도"], ["좋을지를 모랐다", "좋을지를 몰랐다"],
    ["키타야스카야", "키타이스카야"], ["던지며서", "던지면서"], ["붇돋아", "북돋아"], ["그발을", "글발을"], ["사랍답게", "사람답게"],
  ],
  행진곡: [
    ["깡또한", "깡똥한"], ["다 낙은 양복", "다 낡은 양복"], ["조리닫는", "조리닿는"], ["별다는 사항", "별다른 사항"], ["소견이라 말이냐", "소견이란 말이냐"],
    ["연극에서난", "연극에서나"], ["짝달만한", "짝달막한"], ["만날 대에는", "만날 때에는"], ["부서진 의사", "부서진 의자"],
  ],
  북국점경: [
    ["늦을 가을", "늦은 가을"], ["관솔불이 전깃불이 변하고", "관솔불이 전깃불로 변하고"], ["들어을 것인가", "들었을 것인가"],
  ],
  노령근해: [
    ["화저롤", "화저로"], ["시험하려 보려는", "시험하여 보려는"], ["가져 왔던 비스켓을", "가져 왔던 바스켓을"],
  ],
  "깨뜨려지는 홍등": [
    ["오원어치고", "오원어치도"], ["수만은 등불이", "수많은 등불이"], ["한 순에", "한 손에"], ["부서지면 유리가", "부서지며 유리가"], ["들 이지 말일", "들이지 말 일"],
  ],
  상륙: [
    ["숨을 기게", "숨을 길게"], ["가다듬에 올리고", "가다듬어 올리고"], ["오월이랄 항구는", "오월이라 항구는"], ["안개의 시적이었던", "안개의 시절이었던"], ["굻은 기선", "굵은 기선"],
    ["한 걸은 나서", "한 걸음 나서"],
  ],
  추억: [
    ["변하는 소도", "변하는 수도"], ["색다를 이야기", "색다른 이야기"], ["별다를 사람", "별다른 사람"], ["자뭇 놀라운", "자못 놀라운"], ["검은 네모테 안경", "검은 대모테 안경"],
    ["방에였다", "방이었다"], ["종잡는 이 었었다", "종잡는 이 없었다"], ["글발고 안 남겨", "글발도 안 남겨"], ["글발이라고 남겨서", "글발이라도 남겨서"],
    ["불안이라 참", "불안이란 참"], ["무던 착한", "모든 착한"],
  ],
  마작철학: [
    ["안 들어도고", "안 들어오고"], ["수십 체의 구물을", "수십 채의 그물을"], ["공자을", "공장을"], ["소라과는", "소란과는"], ["어확의", "어획의"], ["인제히", "일제히"],
    ["노동자을", "노동자를"], ["해변들로들", "해변으로들"], ["재주가 워 장개에", "재주가 뭐 장개에"], ["간선생은", "강선생은"], ["것히요", "것이요"],
    ["헐떡거리면 분개", "헐떡거리며 분개"], ["사무소롤", "사무소로"], ["부재되고", "부자되고"], ["수백면", "수백명"], ["가슴으 높이", "가슴은 높이"], ["같른", "같은"],
    ["좋을 것인다", "좋을 것인가"], ["사양하며 버리고", "사양하여 버리고"], ["백화점에서고", "백화점에서도"], ["더욱 커지면", "더욱 커지며"],
    ["유미인 그가 대에 어떻게", "유민인 그가 대체 어떻게"], ["한자의 종이", "한장의 종이"], ["던져 보리고", "던져 버리고"], ["여전하기 않았으니", "여전하지 않았으니"],
    ["금년 몸에", "금년 봄에"], ["일년 저의", "일년 전의"], ["하였던 말인가", "하였단 말인가"], ["밟은 길을", "밟을 길을"],
    ["마작호 터지는", "마작 흩어지는"],
    // The buyer of the sardine oil: 合同油脂グリセリン, a glycerine maker (OKHC: '합동유지(合同油脂)글리세린 회사').
    ["구리 제련회사", "글리세린회사"],
  ],
  약령기: [
    ["창수는", "창구는"], ["빈혈증이 일으키니", "빈혈증을 일으키니"], ["지나쳤다부다", "지나쳤나부다"], ["부둥켜한고", "부둥켜안고"], ["즐기차게", "줄기차게"], ["책지도", "책자도"],
    ["사립학교레서", "사립학교에서"], ["얻었던 말이네", "얻었단 말이네"], ["서머서먹한", "서먹서먹한"], ["기와에는", "기왕에는"], ["뜯으면 어지럽게", "뜯으며 어지럽게"],
    ["입에서느", "입에서는"], ["아니랄 말할", "아니라 말할"], ["일존의", "일종의"], ["다를 동무가", "다른 동무가"], ["밥이 이슥하였을", "밤이 이슥하였을"],
    ["세금이 재촉이", "세금의 재촉이"], ["어린 시적을", "어린 시절을"], ["학수를 더한층", "학수는 더한층"],
  ],
  북국사신: [
    ["세시대의", "새시대의"], ["불근 불을", "붉은 불을"], ["북극의 하늘같이", "북국의 하늘같이"], ["둘고 없는", "둘도 없는"], ["웃을을", "웃음을"],
    ["해상 국구 보안부", "해상 국가 보안부"], ["우스은 까닭에", "우스운 까닭에"], ["사라을", "사랑을"], ["앞응로", "앞으로"], ["목욕이나 받은", "모욕이나 받은"],
    ["놓은 시세로", "높은 시세로"], ["있었다..", "있었다."],
  ],
  "오후의 해조": [
    ["늦은 비기", "늦은 비가"], ["끼로 앉아서", "끼고 앉아서"], ["어루만지면 지갑을", "어루만지며 지갑을"],
  ],
  "오리온과 능금": [
    ["인색하지 안았던", "인색하지 않았던"], ["토의하여 가전", "토의하여 가던"], ["답다는니보다는", "답다느니보다는"],
  ],
  "10월에 피는 능금꽃": [
    ["뒤를 좆았다", "뒤를 좇았다"], ["참을 현명한 동무에게 보태는", "참으로 현명한 동무에게 보내는"], ["속이 없는", "속임 없는"],
  ],
  "마음의 의장": [
    ["들까부느", "들까부는"], ["졸재에", "졸지에"], ["아직고", "아직도"], ["두른거리고", "두근거리고"], ["세련되 지혜", "세련된 지혜"], ["반대고 고향에서", "반대로 고향에서"],
    ["재개 떼놓으면서", "재게 떼놓으면서"], ["창백한 두 복", "창백한 두 볼"], ["불을 커 주세요", "불을 켜 주세요"],
  ],
  일기: [
    ["유심히고", "유심히도"], ["산변을", "신변을"], ["중상자을", "중상자를"], ["하루만이라고", "하루만이라도"], ["검으면서고", "검으면서도"], ["피고 솟는", "피가 솟는"],
    ["조금만 봇짐", "조그만 봇짐"], ["갚은 도리도", "갚을 도리도"],
  ],
  계절: [
    ["생갈할", "생각할"], ["얼만 안되는", "얼마 안되는"], ["해매일", "헤매일"], ["부량한 스승", "불량한 스승"], ["복돋우면", "북돋우면"], ["헤저헤적", "헤적헤적"],
    ["행각하우", "생각하우"], ["안자 맥주를", "앉아 맥주를"], ["사기서건", "사기사건"], ["다신 만날", "다시 만날"], ["한 걸은 먼저", "한 걸음 먼저"],
    ["흐른 음성", "흐린 음성"], ["뭐 있나요 할 일", "뭐 있나요. 할 일"], ["삼으시오 품에", "삼으시오. 품에"],
  ],
  성화: [
    ["뜻음 감사하오나", "뜻은 감사하오나"], ["가락나무와", "자작나무와"], ["부량자", "부랑자"],
  ],
  "메밀꽃 필 무렵": [
    ["거어코", "기어코"], ["시절이렸다", "시절이렷다"], ["않으랴 했으나", "않으려 했으나"], ["달은 지금 긴 산허리에", "길은 지금 긴 산허리에"], ["웬일이지 흠뻑", "웬일인지 흠뻑"],
    ["가로채서니", "가로채서는"], ["끊졌다", "끊겼다"], ["장에서가", "장에서나"],
  ],
  낙엽기: [
    ["울같이 괸다", "물같이 괸다"], ["낙엽을 재를 묻어 버림으러써", "낙엽의 재를 묻어 버림으로써"], ["글줄의 쓰는", "글줄을 쓰는"], ["업시여기는", "업신여기는"], ["거피를", "커피를"],
    ["심술궃은", "심술궂은"], ["생활의 조작이", "생활의 조각이"], ["꿈경이었다", "꿈결이었다"], ["꽃발이", "꽃밭이"], ["창기숡", "창기슭"], ["물새들이 못이", "물새들의 못이"],
    ["철말 사이로", "철망 사이로"], ["들어같을", "들어갔을"], ["휠씬", "훨씬"], ["내셔 붕대삼아", "내서 붕대삼아"], ["공연함 마음의", "공연한 마음의"],
    ["휜 손수건", "흰 손수건"], ["물경이다", "물결이다"], ["일행의 앞은 서서", "일행의 앞을 서서"], ["포기의 글거리가", "포기의 줄거리가"],
  ],
  "장미 병들다": [
    ["이엇으나", "이었으나"], ["셈이엇다", "셈이었다"], ["현모와", "현보와"], ["미리 벌던 것이", "미리 벌인 것이"], ["염소의 젓이", "염소의 젖이"], ["머리을", "머리를"],
    ["준구를 손수건을", "준구는 손수건을"], ["몸응", "몸을"], ["한잠이나", "한참이나"], ["벌서 머언", "벌써 머언"], ["시스러워", "스스러워"], ["윳체의", "육체의"],
    ["애욕이 사기로", "애욕의 사기로"], ["뼈져린", "뼈저린"], ["눈앞이 보이는", "눈앞에 보이는"],
  ],
  공상구락부: [
    ["그것을집어먹든", "그것을 집어먹든"],
  ],
  황제: [
    ["빛발이 치고", "빗발이 치고"], ["율법을 무리치는", "율법을 물리치는"], ["구원의 살육", "구월의 살육"], ["루우론", "투우론"], ["사월 유일", "사월 육일"],
    ["애무한 후세의", "애매한 후세의"], ["번개같이 피리의", "번개같이 파리의"],
  ],
  향수: [
    ["맛같지", "맞갖지"],
  ],
  산정: [
    ["과학장의", "과학자의"], ["조화를 디우고", "조화를 띠이고"], ["도와 줄 분이요", "도와 줄 뿐이요"], ["이야기는 전하는 법이", "이야기는 진하는 법이"],
  ],
  "일표의 공능": [
    ["할 번은", "한 번은"],
  ],
};
for (const title of Object.keys(TYPOS)) {
  if (!STORIES.some((s) => s.title === title && s.revid)) throw new Error(`TYPOS: no Wikisource story "${title}"`);
}

/** The Wikisource pages that hold the opening and most of 수난 (its twins). */
const SUNAN_TWINS = { ilgi: 120340, sunan: 120341 };
const SUNAN_ERRATA = [
  // Periods and letters set one word off in the OKHC transcription (the Wikisource page agrees with the fixes).
  ["를 차지하였다 반드시 . 그가", "를 차지하였다. 반드시 그가"],
  ["다 그 소설을 준 잡지의 . 원고", "다. 그 소설을 준 잡지의 원고"],
  ["하소연하였다 드디어 . 유라를", "하소연하였다. 드디어 유라를"],
  ["애초부터의 의 소망이었으나 E 단독으로", "애초부터의 E의 소망이었으나 단독으로"],
  ["처음부터 와 같이 C 가서", "처음부터 C와 같이 가서"],
];
/** Word spaces after re-spacing: two lost on the Wikisource page, and line wraps with no twin text. */
const SUNAN_SPACING = [
  ["되었다.이렇게까지", "되었다. 이렇게까지"],
  ["쉬었다.그의", "쉬었다. 그의"],
  ["있었던 것 이다.", "있었던 것이다."],
  ["다만이것만으로는", "다만 이것만으로는"],
  ["목숨을한 치", "목숨을 한 치"],
  ["동지이던사람들을", "동지이던 사람들을"],
  ["E 도 결국", "E도 결국"],
  ["유라를‘잡을 수 없는’것이다", "유라를 ‘잡을 수 없는’ 것이다"],
  ["위에‘뜻있는 사람’에게", "위에 ‘뜻있는 사람’에게"],
  ["허물과‘도덕적’비난이", "허물과 ‘도덕적’ 비난이"],
];

const REVIDS = [...new Set([...STORIES.filter((s) => s.revid).map((s) => s.revid), ...Object.values(SUNAN_TWINS)])];

let batch;
/** Every pinned revision in one wsBatch (two api.php requests), shared by all the books. */
const pages = (helpers) => (batch ??= wsBatch(helpers, { revids: REVIDS }, { name: "yi-hyo-seok-stories" }));
const pageText = async (helpers, revid) => (await pages(helpers)).get(revid).content;

/** Joins the lines of each wrapped paragraph with a space (headings and breaks stay lines). */
function unwrap(text) {
  return text
    .split(/\n[ \t]*\n/)
    .map((block) => {
      const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
      return lines.some((line) => /^=/.test(line) || line === BREAK) ? lines.join("\n") : lines.join(" ");
    })
    .filter(Boolean)
    .join("\n\n");
}

/**
 * The marks a few pages use where the rest of the work has the usual ones: U+23AF (a horizontal
 * line extension) typed as a dash in 부록 and 10월에 피는 능금꽃; the midline ellipsis '⋯⋯' in 돈 and
 * the two-dot leaders '‥‥‥' in 기우 and 행진곡 (both six dots, '……'); and the blanked name '✕ ✕'
 * in the 서한 sign-off ('×', as in the other stories).
 */
const usualMarks = (text) => text.replace(/⎯/g, "―").replace(/⋯/g, "…").replace(/‥‥‥/g, "……").replace(/✕/g, "×");

/** Cleans one Wikisource page to plain text with '== … ==' heading lines. */
function cleanPage(wikitext, story) {
  const label = story.title;
  let text = unwrap(usualMarks(normalizeKo(cleanWikitext(wikitext), { jamoDash: true })));
  if (story.cut) {
    const at = text.indexOf(story.cut);
    if (at < 0 || text.indexOf(story.cut, at + 1) >= 0) throw new Error(`${label}: cut "${story.cut}" must occur exactly once`);
    text = text.slice(0, at).trimEnd();
  }
  if (story.drop) text = dropLines(text, story.drop, { label });
  if (story.errata) text = applyErrata(text, story.errata, label);
  if (TYPOS[label]) text = applyErrata(text, TYPOS[label], `${label} typos`);
  if (story.restoreParts) text = restoreParts(text, story);
  for (const after of story.splitAfter ?? []) text = applyErrata(text, [[`${after} `, `${after}\n\n`]], `${label} split`);
  if (story.bareGlosses) text = applyErrata(text, story.bareGlosses.map((g) => [g, g.replace(BARE_GLOSS, "")]), `${label} glosses`);
  return stripHanjaGlosses(text);
}

/**
 * `restoreParts`: puts back the numbered headings a page lost. Part 1 starts at the top (so a
 * prologue joins it, as text before a first heading does), and part k + 1 at the first paragraph
 * after part k's start that begins with the k-th opening.
 */
function restoreParts(text, story) {
  const paras = text.split("\n\n");
  const starts = [];
  for (const opening of story.restoreParts) {
    const from = starts.at(-1) ?? 0;
    const at = paras.findIndex((p, i) => i > from && p.startsWith(opening));
    if (at < 0) throw new Error(`${story.title}: part ${starts.length + 2} opening "${opening}" not found`);
    starts.push(at);
  }
  const out = ["== 1 =="];
  paras.forEach((p, i) => {
    if (starts.includes(i)) out.push(`== ${starts.indexOf(i) + 2} ==`);
    out.push(p);
  });
  return out.join("\n\n");
}

const HANGUL_PARTS = "가나다라마바사";
const HANJA_PARTS = "一二三四五六七八九十";

/** Sections of one story: [{ label, paragraphs }]; text before the first heading joins part 1. */
function storySections(text, story) {
  const sections = splitHeadings(text);
  let out;
  if (!story.parts) {
    if (sections.some((s) => s.level > 0)) throw new Error(`${story.title}: unexpected heading "${sections.find((s) => s.level > 0).title}"`);
    out = [{ label: story.title, paragraphs: sections.flatMap((s) => paragraphs(s.body)) }];
  } else {
    out = [];
    let lead = [];
    for (const section of sections) {
      const paras = paragraphs(section.body);
      if (section.level === 0) {
        lead = paras;
        continue;
      }
      out.push({ label: partName(section.title, story), paragraphs: [...lead, ...paras] });
      lead = [];
    }
  }
  const found = new Map();
  const lineEnds = new Map();
  for (const section of out) {
    section.paragraphs = joinQuotatives(markLines(markVerse(section.paragraphs, story.verse ?? [], found), story.lines ?? [], lineEnds));
  }
  for (const [first, , count = 1] of story.verse ?? []) {
    if ((found.get(first) ?? 0) !== count) throw new Error(`${story.title}: verse "${first}" found ${found.get(first) ?? 0} time(s), expected ${count}`);
  }
  for (const end of story.lines ?? []) {
    if (lineEnds.get(end) !== 1) throw new Error(`${story.title}: line end "${end}" found ${lineEnds.get(end) ?? 0} time(s), expected 1`);
  }
  return out;
}

/** `lines`: the paragraph after one ending in a listed phrase starts on a new line of the passage. */
function markLines(input, ends, found) {
  const paras = [...input];
  for (let i = 0; i + 1 < paras.length; i++) {
    const end = ends.find((e) => paras[i].endsWith(e));
    if (!end || isBreak(paras[i + 1])) continue;
    found.set(end, (found.get(end) ?? 0) + 1);
    paras[i + 1] = LINE + paras[i + 1];
  }
  return paras;
}

/** Joins the lines of a poem (or a sign-off) inside one paragraph; restoreLines makes them lines. */
const LINE = "\u001F";
/** A space after a period inside a verse line ('약한 갈대여. 무른 모래여.'), restored as a space. */
const VERSE_SPACE = "\u001D";

/**
 * `verse`: [[first line, number of lines, occurrences = 1]]. Each block of one-line paragraphs
 * becomes one paragraph whose lines are joined by LINE; the block and the paragraph after it start
 * on a new line (after a scene break too, which a passage never spans but a later merge may).
 * Neither LINE nor VERSE_SPACE is whitespace, so no sentence (and no passage) ends inside a block.
 */
function markVerse(input, specs, found) {
  const paras = [...input];
  const out = [];
  for (let i = 0; i < paras.length; i++) {
    const spec = specs.find(([first]) => paras[i].replace(LINE, "").trim() === first);
    if (!spec) {
      out.push(paras[i]);
      continue;
    }
    const [first, n] = spec;
    const lines = paras.slice(i, i + n).map((p) => p.trim());
    if (lines.length < n || lines.some((l) => isBreak(l) || l.includes("\n"))) throw new Error(`verse "${first}": fewer than ${n} lines`);
    found.set(first, (found.get(first) ?? 0) + 1);
    out.push(LINE + lines.join(LINE).replace(/([.!?…]+["”’」』)]*) /g, `$1${VERSE_SPACE}`));
    i += n - 1;
    const next = paras.findIndex((p, j) => j > i && !isBreak(p));
    if (next >= 0) paras[next] = LINE + paras[next];
  }
  return out;
}

/** Turns the LINE marks of a passage into line breaks. */
const restoreLines = (text) =>
  text
    .replace(new RegExp(` ?${LINE} ?`, "g"), "\n")
    .replace(/^\n+|\n+$/g, "")
    .replace(/\n{2,}/g, "\n")
    .replaceAll(VERSE_SPACE, " ");

// A paragraph that opens with a quotative verb finishes the sentence of the speech before it. The
// chunker runs a speech on into any 하/라 form inside a paragraph, but across one this list decides:
// a paragraph may also open with a noun or adverb that only looks like one (한참, 하나, 허 생원).
const QUOTATIVE =
  /^(?:하고|하고는|하고들|하구|하구서|하며|하면서|하는(?! 수| 노릇)|하니|하니까|하자|하자니|하여|하였다|했다|하더니|하던|하매|하면|하곤|할(?= 때)|라고|라며|라면서|라는|란|중얼거리며)(?=[\s,.!?…]|$)/;
const CLOSES_SPEECH = /[”」』"')]$/;
/** Quotative particles, written onto the closing mark ('「…사무소」라고', '“…자이다.”라는'). */
const PARTICLE = /^(?:라고|라며|라면서|라는|란)(?=[\s,.!?…]|$)/;
/** What joins a quotative to the speech before it. */
const quotativeGlue = (text) => (PARTICLE.test(text) ? "" : " ");

/** Joins a '하고 …' paragraph to the speech it completes, so the two stay in one passage. */
function joinQuotatives(paras) {
  const out = [];
  for (const p of paras) {
    if (out.length && p !== BREAK && out.at(-1) !== BREAK && QUOTATIVE.test(p) && CLOSES_SPEECH.test(out.at(-1))) out[out.length - 1] += quotativeGlue(p) + p;
    else out.push(p);
  }
  return out;
}

/**
 * A part's citation label, as the source names it: the bare number ("3"; 해바라기's 一 二 三 too),
 * 산's 가 나 다 라 (both transcriptions letter its parts), or the name `parts` gives.
 */
function partName(title, story) {
  const { parts } = story;
  if (parts === "number" && /^\d+$/.test(title)) return String(Number(title));
  if (parts === "hanja" && title.length === 1 && HANJA_PARTS.includes(title)) return String(HANJA_PARTS.indexOf(title) + 1);
  if (parts === "hangul" && title.length === 1 && HANGUL_PARTS.includes(title)) return title;
  if (typeof parts === "object" && Object.hasOwn(parts, title)) return parts[title];
  throw new Error(`${story.title}: unexpected heading "${title}"`);
}

/** 수난: the OKHC text, re-spaced from the end of the 일기 page and the 수난 page. */
async function loadSunan(helpers, story) {
  const record = await okhcRecord(helpers, story.okhc);
  return { body: record.body, ilgi: await pageText(helpers, SUNAN_TWINS.ilgi), sunan: await pageText(helpers, SUNAN_TWINS.sunan) };
}

function sunanText(raw, story) {
  const ilgi = STORIES.find((s) => s.title === "일기");
  const ilgiText = unwrap(normalizeKo(cleanWikitext(raw.ilgi), { jamoDash: true }));
  const at = ilgiText.indexOf(ilgi.cut);
  if (at < 0) throw new Error("수난: the 일기 page no longer holds its opening");
  const twin = [...paragraphs(ilgiText.slice(at)), ...paragraphs(unwrap(normalizeKo(cleanWikitext(raw.sunan))))];
  let base = normalizeKo(raw.body);
  base = dropLines(base, ["수난", "✽중앙 1934. 12."], { label: "수난" });
  base = applyErrata(base, SUNAN_ERRATA, "수난");
  // About 1.2k characters near the end have no twin; there the OKHC line wraps are decided locally.
  const { paragraphs: paras } = respaceFromTwin(base, twin, { minRatio: 0.8, label: "수난" });
  return stripHanjaGlosses(applyErrata(paras.join("\n\n"), SUNAN_SPACING, "수난 spacing"));
}

const dropped = new Map();
function logDrop(story, reason, text) {
  const key = `${story.title}: ${reason}`;
  dropped.set(key, (dropped.get(key) ?? 0) + 1);
  if (process.env.YHS_DEBUG) console.log(`  dropped (${key}) ${String(text).slice(0, 80)}`);
}

/**
 * The story's speech marks. ‘…’ often only marks a word or a title in these texts ('‘루루’라고나'),
 * so single quotes count as the speech style only when no double style is used at all.
 */
function quoteStyleOf(text) {
  // Without a double style there is no speech to track ("curly" then matches nothing).
  return /[“"「『]/.test(text) ? detectQuoteStyle(text.replace(/[‘’]/g, "")) : "curly";
}

/** The longest passage the build accepts for Korean (groupProse's hardMax). */
const HARD_MAX = scaled(PROSE_DEFAULTS.hardMax, "ko");
/** The shortest passage groupProse keeps for Korean (its minKeep). */
const MIN_KEEP = scaled(PROSE_DEFAULTS.minKeep, "ko");
const parenDepth = (text) => (text.match(/\(/g) ?? []).length - (text.match(/\)/g) ?? []).length;

/** A remainder shorter than this stays with the passage it was split from. */
const MIN_REST = 24;

/**
 * Joins two passages that groupProse split mid-sentence (when the result still fits): inside a
 * parenthesised thought ('(아버지여. 금옥이여. 문오들이여.' | '고향이여―… 있으오리.)'), or before
 * the quotative verb after a speech or a thought ('…보여주자!)' | '하고 처녀답지 않은…').
 * A passage that opens with a sign-off ('계순', '××역두에서 P / 노군에게') gives the sign-off back to
 * the passage it signs. The passages are units { text, opens?, closes? } with the marks groupProse added at their
 * edges (`marks`), which each keeps where they still stand at its edges.
 */
function mendBoundaries(passages, signoffs = []) {
  const out = [];
  for (const unit of passages) {
    const passage = unit.text;
    const previous = out.at(-1);
    const signoff = previous !== undefined && signoffs.some((first) => passage.startsWith(LINE + first));
    if (signoff) {
      // The sign-off's lines are joined by LINE alone; the paragraph after it starts with ' ' + LINE.
      const end = passage.indexOf(` ${LINE}`);
      const block = end < 0 ? passage : passage.slice(0, end);
      let rest = end < 0 ? "" : passage.slice(end + 1);
      if (previous.text.length + 1 + block.length <= HARD_MAX) {
        let joined = `${previous.text} ${block}`;
        if (rest && rest.length < MIN_REST && joined.length + 1 + rest.length <= HARD_MAX) [joined, rest] = [`${joined} ${rest}`, ""];
        // The block ends where the passage did unless a rest of it is left.
        out[out.length - 1] = { text: joined, ...(previous.opens ? { opens: previous.opens } : {}), ...(!rest && unit.closes ? { closes: unit.closes } : {}) };
        if (rest) out.push({ text: rest, ...(unit.closes ? { closes: unit.closes } : {}) });
        if (process.env.YHS_DEBUG) console.log(`  signed off …${previous.text.slice(-30)} | ${block}`);
        continue;
      }
    }
    const inParens = previous !== undefined && parenDepth(previous.text) > 0 && parenDepth(`${previous.text} ${passage}`) <= 0;
    const quotative = previous !== undefined && QUOTATIVE.test(passage) && CLOSES_SPEECH.test(previous.text);
    if ((inParens || quotative) && previous.text.length + 1 + passage.length <= HARD_MAX) {
      out[out.length - 1] = joinMarked(previous, unit, quotative ? quotativeGlue(passage) : " ");
      if (process.env.YHS_DEBUG) console.log(`  mended …${previous.text.slice(-30)} | ${passage.slice(0, 30)}…`);
    } else out.push(unit);
  }
  return out;
}

/**
 * groupProse per scene. It leaves out (and reports) a fragment shorter than its minimum when no
 * passage precedes it, so a short opening line of a scene ('아세아 대륙의 동방 소비에트 연방의
 * 일단.') is put back in front of the scene's first passage. Anything else left out goes to `onDrop`.
 * Returns the passages with their LINE marks, for restoreLines, as units with the marks groupProse added at their
 * edges.
 */
function groupStory(groupProse, paras, options, signoffs, onDrop) {
  // The first passage of each scene after the first opens after a hard break (byScene).
  return byScene(splitScenes(paras), (scene) => {
    const left = [];
    const passages = groupProse(scene, { ...options, onDrop: (text) => left.push(text), marks: true });
    const opener = left[0];
    if (opener !== undefined && opener.length < MIN_KEEP && scene.join(" ").startsWith(opener) && passages.length && opener.length + 1 + passages[0].text.length <= HARD_MAX) {
      passages[0] = joinMarked({ text: left.shift() }, passages[0]);
    }
    for (const text of left) onDrop(text);
    return mendBoundaries(passages, signoffs);
  });
}

function units(story, text, { groupProse, renderUnits }) {
  const sections = storySections(text, story);
  const quoteStyle = quoteStyleOf(sections.flatMap((s) => s.paragraphs).join(" "));
  const signoffs = (story.verse ?? []).filter(([, , , kind]) => kind === "signoff").map(([first]) => first);
  const out = [];
  for (const section of sections) {
    const passages = groupStory(groupProse, section.paragraphs, { quoteStyle }, signoffs, (t) => logDrop(story, t.length < MIN_KEEP ? "too short" : "too long", t));
    // A passage cut where a verse, a sign-off or the line after one starts keeps the line break as its
    // joinBefore, so a later merge sets the block off again.
    const rendered = keepBreaks(passages, renderUnits(passages, restoreLines)).map((unit) => ({ section: section.label, ...unit }));
    out.push(...keepPlayable(rendered, { onDrop: (unit, reason) => logDrop(story, reason, unit.text) }));
  }
  const drops = [...dropped].filter(([key]) => key.startsWith(`${story.title}: `));
  if (drops.length) console.log(`yi-hyo-seok-stories: ${story.title}: dropped ${drops.map(([key, n]) => `${n} (${key.slice(story.title.length + 2)})`).join(", ")}`);
  return out;
}

export const YHS_STORIES = STORIES;
export { cleanPage, sunanText, storySections };

export default {
  id: "yi-hyo-seok-stories",
  title: "이효석 단편선",
  englishTitle: "When the Buckwheat Blooms and Other Stories",
  language: "ko",
  author: "이효석",
  category: "series-canons",
  yearLabel: "1926–1943",
  description: "동반자 작가 시절의 「도시와 유령」과 「노령근해」에서 「메밀꽃 필 무렵」을 거쳐 「하얼빈」과 「풀잎」까지, 발표순으로 엮은 이효석의 단편 쉰여섯 편.",
  books: STORIES.map((story) =>
    story.okhc
      ? {
          title: story.title,
          load: (helpers) => loadSunan(helpers, story),
          units: (raw, helpers) => units(story, sunanText(raw, story), helpers),
        }
      : {
          title: story.title,
          load: (helpers) => pageText(helpers, story.revid),
          units: (raw, helpers) => units(story, cleanPage(raw, story), helpers),
        },
  ),
};

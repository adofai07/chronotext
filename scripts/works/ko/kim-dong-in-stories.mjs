// 김동인 단편선 (1919–1930): Kim Dong-in's stories from 약한 자의 슬픔 (창조, 1919) to 신앙으로 (1930.12),
// one book per story, from Korean Wikisource (pinned revisions, fetched in one batched API call).
//
// Rights: Kim Dong-in died in 1951, so every story kept here was first published before 1931 (checked
// per story against KCC records, the Wikisource headers and Encykorea). 피고 is left out (the Wikisource
// text is a different, undated version), and 구두 is pinned to its modern-spelling revision 122851 (the
// current revision is the 1930 spelling with Old Hangul clusters).
//
// The Wikisource pages were transcribed from hard-wrapped digital texts. Three kinds of transcription
// errors survive in them, and all are fixed here by exact-match errata (applyErrata throws if one no
// longer matches exactly as often as expected):
//   - `fixes`: punctuation, quotation marks and symbols (○, A, digits) displaced by a few words
//     ('이렇게 말하였다 그의 이쁜 . 얼굴에는' → '이렇게 말하였다. 그의 이쁜 얼굴에는'), displaced spaces
//     ('그의 생을' → '그 의생을'), a closing quotation mark of the wrong kind or missing at the end of
//     a speech ('‘나는 왜 죽느냐! … 없어져버려라!”'), and a few garbled spots. Each was checked against
//     the independent KCC text (Open Korean Historical Corpus, gongu.jsonl, the record of the same
//     story) where one exists, or is evident from the text itself (the opening mark decides the closing).
//   - `joins`: spaces left inside a word where a line was wrapped ('지 나가다가'). Each is written with
//     "_" for the spurious space; most sit exactly on a line wrap of the KCC text.
//   - `spaces`: spaces lost between two words ('재래로서홍 선생의', '또다시금패를'), written with "|"
//     for the missing space. Most are confirmed by a real (not wrapped) space in the KCC text; in the
//     nine stories without a KCC text only plain slips are fixed (a name or a word glued to the word
//     before it, '집 앞에가서'). Spacing that is merely old-fashioned is left as printed.
// In the nine stories without a KCC text (마음이 옅은 자여, 유성기, 전제자, 이 잔을, 어즈러움, 눈을 겨우 뜰
// 때, 거칠은 터, X씨, 배회; the KCC copies of some of them are themselves taken from Wikisource), a
// split word or a detached particle ('만 족이', '여름 이 되어서', '가정 이라는') counts as a plain slip:
// the transcription follows modern spacing everywhere else. They were found by reading 배회 and 거칠은
// 터 end to end and by sweeping the other seven against the word spacing of the whole KCC corpus.
// Character slips are fixed only where the sentence itself decides the word: 흑은 for 혹은 ('or';
// 흑은 is not a word, and the stories print 혹은 over a hundred times), 횐 for 흰 ('white': '검은 것과
// 횐 것', '눈같이 횐'; 횐 is not a word either, and the same stories print 흰 elsewhere), '「A, 정 우나?
// 올지 말게.」 ¶ 울지도 않는 A에게 울지 말라고' (울지), '평양 좀 가 볼 밀이 있소' (볼 일이), '며침내'
// (마침내), 'dk' (아 typed on a Latin keyboard), and 죄와 벌's first line, '내가 판사를 시작한 이유
// 말씀이야요?' (사직한: the answer is '그래서 사직했지요'; the KCC text prints 시작한 too). Where the
// intended word is not certain ('그 럼은 벌', '다시 만겠리라', 구두 '새심으로', 딸의 업을 이으려 '달빛이
// 밝에 비추는', 어즈러움 '내 얼굴만 보므는', which the KCC text also prints) the text is left as it is.
//
// Hanja: the transcriber's readings are used (漢江(한강) → 한강, 氏[씨] → 씨), all-Hanja glosses are
// dropped, and bare Hanja is kept. The exception is X씨: there 氏 is read 씨, as in the page title X씨,
// and the bare second 侮辱 is read 모욕, as the transcriber reads the first one (侮辱(모욕)).
//
// Japanese in the texts: where the edition prints a Japanese phrase in Hangul and then restores its
// spelling in kana in parentheses, sometimes with the editors' translation ('데까시다!(でかした, 잘
// 되었다)', '사쿠라가나다(… ─ 술 없이는 무슨 재미냐라는 뜻)', '데부군(テブ君= 뚱뚱보)'), the
// parenthesis is the edition's apparatus, like a Hanja gloss, and is left out. A Korean meaning in
// parentheses after Japanese speech ('히도오쓰(하나)', 'イヤシクモ(적어도)') is kept: the stories gloss
// foreign words in the same way throughout, and nothing tells the editors' glosses apart from those.

import { cleanWikitext, isBreak, paragraphs, splitHeadings, wsBatch } from "./_wikisource.mjs";
import { applyErrata, hanjaReadingPairs, HANJA, keepPlayable, normalizeKo, splitScenes, stripHanjaGlosses } from "./_ko-text.mjs";
import { byScene, keepBreaks } from "../../lib/scenes.mjs";
import { PROSE_DEFAULTS } from "../../lib/chunker.mjs";
import { scaled } from "../../lib/languages.mjs";

/** A line break kept inside a song (restored after grouping; groupProse would turn "\n" into a space). */
const LINE = "\u001F";
/** Separates sections while errata run over a whole story. */
const SECTION = "\u0002";

/** Scene breaks written as two or more blank lines (only for the stories that use them). */
const GAP = /\n[ \t]*\n[ \t]*\n(?:[ \t]*\n)*/g;

/** Hanja followed by the transcriber's reading in parentheses: 漢江(한강) → 한강, 四五步(4, 5보) → 4, 5보. */
const PAREN_READING = new RegExp(`[${HANJA}]+\\(([0-9가-힣][0-9가-힣 ,]*)\\)`, "gu");

/** An errata entry written as a string (or [string, count] for one that occurs more than once). */
const entry = (e) => (Array.isArray(e) ? e : [e, 1]);
/** `joins` entries: "_" marks a spurious space inside a word. */
const joinErrata = (joins = []) => joins.map(entry).map(([s, n]) => [s.replace(/_/g, " "), s.replace(/_/g, ""), n]);
/** `spaces` entries: "|" marks a space lost between two words. */
const spaceErrata = (spaces = []) => spaces.map(entry).map(([s, n]) => [s.replace(/\|/g, ""), s.replace(/\|/g, " "), n]);
/**
 * A `fixes` entry for a song or verse that the source sets one line to a paragraph: its lines are kept
 * as lines (LINE), and the verse and the paragraph after it (which `after` begins) start on a new line,
 * as markSongs does for the songs written with <br />.
 */
const verse = (lines, after) => [`\n\n${lines.join("\n\n")}\n\n${after}`, `\n\n${LINE}${lines.join(LINE)}\n\n${LINE}${after}`];

/**
 * The stories in order of first publication. `revid` pins the Wikisource revision. A section is cited
 * by its heading as the source writes it (the bare number "3", the date "9월 21일"), and the text before
 * the first heading, or a story with none, by the story's title. Options:
 *   parts         → the labels of the story's subpages (`revids`), as their headers name them
 *   prepare(wt)   → raw wikitext fixes (headings the source writes as plain lines, markup slips)
 *   gapBreaks     → two or more blank lines are a scene break
 *   songs         → multi-line paragraphs are songs: keep their lines
 *   readings      → 漢字(한글) is the transcriber's reading: keep the Hangul
 *   dashes        → mixed ─/― runs are one long dash (――)
 *   curlySingles  → a paragraph's straight single quotes (when paired) become ‘…’
 *   fixes, joins, spaces → errata on the story text (paragraphs joined by blank lines), in that order
 *   playable      → options for unplayable() (jamo that are text)
 *   grouping      → extra groupProse options
 */
export const STORIES = [
  {
    title: "약한 자의 슬픔",
    revid: 120284,
    dashes: true,
    fixes: [
      ["있었다.잎", "있었다. 잎"],
      ["아니라―― 』", "아니라――』"],
      // A Hanja gloss with its ending, (細한), after '가는'.
      ["가는 (細한) 광선", "가는 광선"],
      // The song Elisabeth sings on the hill, one line to a paragraph ('처량한 곡조로 엘리자베트는 부르곳 하였다').
      verse(
        [
          "'아― 내 서울아, 내 사랑아",
          "나는 너를 바라본다",
          "붉은 눈으로 더운 사랑으로……",
          "아침 해와 저녁 놀, 잿빛 안개",
          "흩어진 더움 아래서, 나는 너를",
          "아― 나는 너를 바라본다.",
          "천 년을 살겠냐 만 년을 살겠냐.",
          "내 목숨 다하기까지, 내 삶 끝나기까지,",
          "나는 너를 그리리라.'",
        ],
        "처량한 곡조로",
      ),
    ],
    joins: ["사_괴지", "멎었_다.", "엘리_자베트는,", "된 것_을 깨달았다", "흔들리_는", "시원하여지_고"],
    spaces: ["그는|약을"],
  },
  {
    title: "마음이 옅은 자여",
    revid: 120283,
    // K's confession to C: a letter (9월 21일), his diary (4월 6일 … 9월 19일) and his last letter (9월 20일),
    // then parts 1–13. "8월 19일" is the date line of C's letter, not a diary entry, so it stays text. The
    // titles of the diary ('K의 일기의 여기저기') and of the last letter ('K의 유서') stand before the date
    // headings in the wikitext, so they would end the section before; they open their own sections, on a
    // line of their own. ('이상 C에게 보낸 K의 자백' closes the confession and stays where it is.)
    // Adjacent quotations ('세상이란 참 재미있다''여자란…') are not wiki italics; the straight single
    // quotes become ‘…’ so that they cannot read as markup.
    prepare: (wt) =>
      applyErrata(
        wt,
        [
          ["=== 8월 19일 ===", "8월 19일"],
          ["'K의 일기의 여기저기'\n\n=== 4월 6일 ===\n", "=== 4월 6일 ===\n\n'K의 일기의 여기저기'\n"],
          ["'K의 유서(遺書)'\n\n=== 9월 20일 ===\n", "=== 9월 20일 ===\n\n'K의 유서(遺書)'\n"],
        ],
        "마음이 옅은 자여",
      ).replace(/''/g, "'&#39;"),
    curlySingles: true,
    fixes: [
      ["‘K의 일기의 여기저기’\n\n봄날두고도", `‘K의 일기의 여기저기’${LINE}봄날두고도`],
      ["‘K의 유서’\n\n죽기 몇 시간", `‘K의 유서’${LINE}죽기 몇 시간`],
      ["어린애같이 을 기 시작하였다", "어린애같이 울기 시작하였다"],
      // Stray periods opening three paragraphs.
      ["\n\n.이것이 한낱 전설에", "\n\n이것이 한낱 전설에"],
      ["\n\n.K의 Y에 대한 사랑은", "\n\nK의 Y에 대한 사랑은"],
      ["\n\n.병세는 갑자기", "\n\n병세는 갑자기"],
      ["\n\n.나는 이 말을", "\n\n나는 이 말을"],
      ["\n\n.팔월 그믐께", "\n\n팔월 그믐께"],
      // A stray period splits one sentence into two paragraphs.
      ["‘그렇다!’도 마음에서.\n\n떠나지 않았다.", "‘그렇다!’도 마음에서 떠나지 않았다."],
      ["하물며.‘영적이라야", "하물며 ‘영적이라야"],
      ["왔구나!. 』", "왔구나!』"],
      // Displaced spaces at the ends of quotations, and spaces lost after a period.
      ["참사랑스럽다 ’이런", "참사랑스럽다’ 이런"],
      ["Y는 간다. ’부러", "Y는 간다.’ 부러"],
      ["『턱 』", "『턱』"],
      ["운무 』", "운무』"],
      ["《선언 》", "《선언》"],
      ["보아주소서. )", "보아주소서.)"],
      ["사랑! )", "사랑!)"],
      ["잘못하였느냐? )", "잘못하였느냐?)"],
      ["한다.이제는", "한다. 이제는"],
      ["아.아.", "아. 아."],
      ["때문에.살아", "때문에. 살아"],
      ["아.생각키도", "아. 생각키도"],
      ["(아래는 지움).쓰기도", "(아래는 지움). 쓰기도"],
      // 않 for 앉, 흑은 for 혹은 ('or') and 횐 for 흰 ('white'; see the header), and ㅁ for ㅇ.
      ["들어않아서", "들어앉아서"],
      ["흑은", "혹은", 8],
      ["횐", "흰", 3],
      ["가 볼 밀이 있소", "가 볼 일이 있소"],
      // ㅜ for ㅗ and ㅡ for ㅗ: '안 했는지 못 했는지', '잠이 안 오거니와 … 잠 안 올 뿐'.
      ["거절하란 말을 뭇 했다", "거절하란 말을 못 했다"],
      ["잠 안 을 뿐", "잠 안 올 뿐"],
      // Three lines of verse in part 9, one to a paragraph and without a full stop (both copies).
      verse(["아! 하늘에 열린 일만의 별,", "바다에 반짝이는 일만의 물결", "바닷가에 속삭이는 일만의 모래"], "K는 객주집으로 돌아섰다."),
    ],
    joins: ["『눈물이_란!』", "한 것_이다.", "작정_인가?』", "이제_부터는……』", "K_는 안심하여", "K_는 헤아리지를", "K_는 일변", "C_가 K 자기를", "‘사_랑’", "터_이오며", "교수_한 아이들은"],
    spaces: ["C가|있다.", "그만|것은", "흔히|있는", "맞지|않는", "떨고|있다가", "뻗치고|있다", "감고|있다가", "오라고|한다", "모르겠다|뿐으로", "아내를|‘마음이"],
  },
  { title: "유성기", revid: 311680 },
  {
    title: "목숨",
    revid: 122629,
    // M's diary "나와 목숨 ─ M의 감상 일기" in seven fragments ("조각글ㆍ1" …), then the narrator again. The
    // fragments are cited as "조각글 1" …, and the narrator's frame after the diary as "목숨 (계속)": the
    // source gives it no heading, and a label may name only one section of a story. The diary's title
    // opens its first fragment, on a line of its own.
    prepare: (wt) =>
      applyErrata(
        wt.replace(/^조각글ㆍ(\d) *$/gm, "== 조각글 $1 =="),
        [
          ["\n나와 목숨\n\n─ M의 감상 일기 \n\n\n== 조각글 1 ==\n", "\n\n== 조각글 1 ==\n\n나와 목숨 ─ M의 감상 일기\n"],
          ["\n나는 보기를 끝내고 M을 보았다.", "\n== 목숨 (계속) ==\n\n나는 보기를 끝내고 M을 보았다."],
        ],
        "목숨",
      ),
    fixes: [
      ["나와 목숨 ─ M의 감상 일기\n\n생각다 못하여", `나와 목숨 ─ M의 감상 일기${LINE}생각다 못하여`],
      ["죽음을 향하고 맹렬히 ‘달아난다.", "‘죽음을 향하고 맹렬히 달아난다."],
      ["죽음이란 이상한 ‘ ’ 범벅된", "‘죽음’이란 이상한 범벅된"],
      ["올라 누웠다 원장은 내 목숨을 . 보증하지", "올라 누웠다. 원장은 내 목숨을 보증하지"],
      ["그럼 “, 전세.", "“그럼, 전세."],
      ["입원한 지 두 달 수술한 , 지 한 달에", "입원한 지 두 달, 수술한 지 한 달에"],
      ["이 구역은 그것은 영문 ……, 모를 것으로서", "이 구역은…… 그것은, 영문 모를 것으로서"],
      ["이번은 내가 물끄러미, 그를", "이번은, 내가 물끄러미 그를"],
      ["똑똑히 생각나는 악마한테, 가는 길을", "똑똑히 생각나는, 악마한테 가는 길을"],
      ["소리를 낼 때도입은", "소리를 낼 때도 입은"],
      // Closing marks of the wrong kind, or missing, at the end of a speech or a thought.
      ["없어져버려라!”", "없어져버려라!’"],
      ["‘죽음은 갈색이다. 그리구…….”", "‘죽음은 갈색이다. 그리구…….’"],
      ["“사람은 떡으로만 살지 않는다.\n\n", "“사람은 떡으로만 살지 않는다.”\n\n"],
      ["너두 역시 약한 물건이다.\n\n", "너두 역시 약한 물건이다.”\n\n"],
      ["‘응, 악마한테 간댔것다.\n\n", "‘응, 악마한테 간댔것다.’\n\n"],
    ],
    joins: [
      "놀라_서", "하하하_하”", "이상_한", "어_찌", "온_몸에", "되_고,", "수_가", "위생_에", "동_경", "있_는", "보_인", "잡아_당긴다.",
      "그러_나", "신문_이나", "저녁_이라도", "만나거_든?", "안락의자_에서", "나는지_도", "무리들에게_도", "금년_에라도,", "제_일", "돌아가_다가,",
      "그_와는", "소독_한다", "간직해가지_구", "소리_들도",
    ],
    spaces: ["동안|은오절류", "팔로|의지하고", "몸속에서만|나고", "내다|뿜었다", "이삼|척", "사람|떼를", "멀리|서천축까지라도"],
  },
  {
    title: "전제자",
    revid: 122876,
    // A period lost between two sentences ('… 그는 생각하였다 가뜩이나 몸이 약하던 S는 … 죽어 버렸다.').
    fixes: [["그는 생각하였다 가뜩이나", "그는 생각하였다. 가뜩이나"]],
    joins: ["가정_이라는"],
    spaces: ["하나|있는", "어떻다|하든", "한 초|죽음에"],
  },
  {
    title: "배따라기",
    revid: 250693,
    songs: true,
    // The songs are the lines ending in <br />; this line break is a paragraph break.
    prepare: (wt) => applyErrata(wt, [["올라간다.\n하늘에도 봄이 왔다.", "올라간다.\n\n하늘에도 봄이 왔다."]], "배따라기"),
    // A dash lost as '?' (the KCC text: '반 년 전쯤―---다시 말하자면').
    fixes: [["반년 전쯤 ? 다시 말하자면", "반년 전쯤 - 다시 말하자면"]],
  },
  {
    title: "태형",
    revid: 250698,
    fixes: [
      ["싫소.난", "싫소. 난"],
      ["여보,기쇼야,일어나오", "여보, 기쇼야, 일어나오"],
      ["먹여다고,제발", "먹여다고, 제발"],
      ["같구,사람들도", "같구, 사람들도"],
      ["흉내내어,나의", "흉내내어, 나의"],
    ],
    joins: ["한_숨도", "사_람들인가?", "오_락이", "알는_지도", "눈_이 아뜩하여졌다", "일어_섰다"],
    // 태: the flogging of the title ('칠십 줄에 들어서 태 맞으면').
    spaces: ["들어서|태", "되었을|때에", "사람까지|하여", ["양회|담벽", 2], "이삼십|분"],
    // The prison tapping code: 'ㄱㄴ과 ㅏㅑㅓㅕ를 수로 한'.
    playable: { allowJamo: /ㄱㄴ과 ㅏㅑㅓㅕ/g },
  },
  {
    title: "이 잔을",
    revid: 122885,
    gapBreaks: true,
    fixes: [
      ["흑은", "혹은"],
      // A displaced space: '그로서 만약 물에 자기 얼굴을 비치어보았더면'.
      ["그로서만 약물에", "그로서 만약 물에"],
    ],
    joins: [
      "오_는 사정은", "없_는 줄을", "무리_의 애원을", "내_는 데", "모르겠_다.」", "되어간_다.」", "다하_여", "이_만하면", "가_버나움", "모든 제_사장이", "갈릴리_로 가세요", "사두_개",
      "잃어버_리고", "죽음_이 저", "생각_할 때에, 저는",
    ],
  },
  {
    title: "어즈러움",
    revid: 155351,
    gapBreaks: true,
    // ‘…’ marks thoughts and phrases and closes before particles (‘남’이라는); only “…” is speech.
    grouping: { quoteStyle: "curly" },
    fixes: [["’언제면‘", "‘언제면’"]],
    spaces: ["어디|가고", "못한다|하면"],
  },
  {
    title: "눈을 겨우 뜰 때",
    revid: 153090,
    gapBreaks: true,
    songs: true,
    fixes: [
      ["〈 사람〉", "〈사람〉", 2],
      ["〈살림살이 〉", "〈살림살이〉"],
      ["굴 것 도 없다", "굴 것도 없다"],
      // 않 for 앉, and 횐 for 흰 (see the header).
      ["마주않았다", "마주앉았다"],
      ["눈같이 횐", "눈같이 흰"],
      // A particle belongs to the word before the parenthesis.
      ["사람이었는데) 을", "사람이었는데)을"],
      ["몇(W, H, K) 과", "몇(W, H, K)과"],
      // 흑은 for 혹은 (see the header), and ㅁ for ㅇ.
      ["흑은", "혹은", 2],
      ["여학생들메게", "여학생들에게"],
    ],
    joins: [
      "하_나이다.", "나머지_의 넷을", "하었더_면", "빛나_는 것", "헛소리밖에_는", "금패_는 조금", "돌아서_면서", "못하_였다.", "무섭지 않_다.",
      "「여학생_이", "아_우의", "마_상이에", "향_한", "때마_다", "금_패는", "만_족치", "A_라는 사람은", "A_를 내쫓아", "거드럭거리_라", "소리_이었다.", "나_비가 뜰에", "가_진 〈사람〉",
      "다_만 끝없는", "물려_서 쏜살같이", "어젯_밤에", "것 이_상 마음", "보_낸다", "것으로_라도",
    ],
    spaces: ["또다시|금패를", "한참|사랑을", "어두운|데서", "간간|부는", "먹어라|하는", "유명한|〈불놀이〉", "자기는|〈기생각하〉", "월선의|〈아무것도"],
  },
  {
    title: "거칠은 터",
    revid: 311830,
    fixes: [
      ["『중독 같습니다. 』", "『중독 같습니다.』"],
      // 'dk' is 아 typed on a Latin keyboard; 며 for 마.
      ["나dk오며", "나아오며"],
      ["며침내", "마침내"],
    ],
    joins: ["인격_의", "저절로 오_고,", "흐릿_한", "비_친", "이리_하여 고양이", "살기가 가득_하였다", "약제_사게"],
    spaces: ["생각|못할", "가서|「노크」", "그럼 채|지지 않았단"],
  },
  {
    title: "유서",
    revid: 122872,
    // The serial stopped after part 31; the end marker ''미완(未完)'' is not text.
    prepare: (wt) => applyErrata(wt, [["''미완(未完)''", ""]], "유서"),
    fixes: [
      ["꾀는 , 그 신", "꾀는, 그 신"],
      ["말았다 . 나는", "말았다. 나는"],
      ["자네의 “ 의심이", "“자네의 의심이"],
      ["그것보다도 씨에게 그런 일을 묻는 A 것은", "그것보다도 A씨에게 그런 일을 묻는 것은"],
      ["생각하였다 의 아내의 늘 타는 . ○ 정류장", "생각하였다. ○의 아내의 늘 타는 정류장"],
      ["마음대로 의 아내의 물건을 ○ 찾아보면", "마음대로 ○의 아내의 물건을 찾아보면"],
      ["화장탁 세면대 그 밖 , , 서랍이라는", "화장탁, 세면대, 그 밖 서랍이라는"],
      ["나는 의 아내도 ○ 동래온정으로", "나는 ○의 아내도 동래온정으로"],
      ["이렇게 말하였다 그의 이쁜 . 얼굴에는", "이렇게 말하였다. 그의 이쁜 얼굴에는"],
      ["아니었다 나는 힘있는 . 발자국으로", "아니었다. 나는 힘있는 발자국으로"],
      ["아까 “ , 뉘 말을", "“아까, 뉘 말을"],
      // The edition's kana spellings and translations of Japanese phrases (see the header).
      ["사쿠라가나다(사のオルが(앵)かなだ ─ 술 없이는 무슨 재미냐라는 뜻)", "사쿠라가나다"],
      ["데까시다!(でかした, 잘 되었다)", "데까시다!"],
      ["아야시이(ァヤシイ─ 수상한)", "아야시이"],
      ["야쿠와리(역할 ─ やくわり)", "야쿠와리"],
    ],
    joins: [
      "점이었_었다.", "사람이었_었다.", "가리키_며", "그이었_었다.", "지_아버니와", "희_활극을", "무근_일 것이면", "끄을_어다가", "대답이_나 반항", "시골에_든지",
      "편지_이었었다", "수_그리고", "말_하지만", "기다리_네.", "내야_네.", "그_어서 붙여",
    ],
    spaces: ["집을|찾아가서", "군의|마음에", "가운데서|〈할"],
  },
  {
    title: "X씨",
    revid: 385642,
    readings: true,
    // The transcriber reads 侮辱(모욕) at its first occurrence and 氏 as 씨 in the page title, X씨.
    fixes: [
      ["X氏", "X씨", 21],
      ["侮辱당했다는", "모욕당했다는"],
    ],
  },
  { title: "감자", revid: 250692, gapBreaks: true, fixes: [['"복녀, 강짜하갔구만.”', "“복녀, 강짜하갔구만.”"]] },
  {
    title: "명문",
    revid: 122865,
    fixes: [
      ["혹 은 년 남은 여명이라고 70 죽여버려도", "혹은 70년 남은 여명이라고 죽여버려도"],
      ["내 말을 들어라 첫째는 “ . 너는", "“내 말을 들어라. 첫째는 너는"],
      ["가장착하고", "가장 착하고"],
      ["들어옵니다.전", "들어옵니다. 전"],
      ["뿐이외다…….그는", "뿐이외다……. 그는"],
      ["‘님자’이고,‘여편네’이고", "‘님자’이고, ‘여편네’이고"],
      ["‘마누라’요,‘그대’인", "‘마누라’요, ‘그대’인"],
      ["다음부터는,아직껏은", "다음부터는, 아직껏은"],
      ["상인인‘전 서방’", "상인인 ‘전 서방’"],
    ],
    joins: [
      "아_니라, 다만", "아_니라, 인색하다는", "예_수당에", "아_니라, 종들이며", "지_나가다가", "집_안의", "앞에_서", "일이라_고", "하나님_이",
      "아_아,", "주_사로서는", "대_다뇨.", "당시에_도", "세상_이,", "차인_이 문득", "붙여서_)를", "존_친족고살범",
      "이름_하였습니다", "싫어_하는지", "뿌리_치면서", "기도_하고, 정직하고",
    ],
    spaces: ["질투|심한", "지킨|뿐이외다", "이|말 저|말"],
  },
  {
    title: "정희",
    revid: 386827,
    fixes: [
      ["어렵게 되었나 그러나 문제가 ? 어렵게", "어렵게 되었나? 그러나 문제가 어렵게"],
      ["얘 정희야 울 만한 “ , 일이", "“얘 정희야, 울 만한 일이"],
      ["아버지는 나갔다 아버지가. 나간 뒤에", "아버지는 나갔다. 아버지가 나간 뒤에"],
      ["무엇을 쓸까 나는 다만 ? 영구히", "무엇을 쓸까? 나는 다만 영구히"],
      // The phrase opens with ‘ and closes with ’ (both copies print “벙글벙글 대회?’).
      ["“벙글벙글 대회?’", "‘벙글벙글 대회?’"],
      // The edition's kana spellings and translations of Japanese words (see the header).
      ["니꼬니꼬 대회(ニコニコ大會)", "니꼬니꼬 대회"],
      ["데부군(テブ君= 뚱뚱보)", "데부군"],
      ["‘아라(アラ)’ ‘이야(イヤ)’ ‘아레에(アしエ)’", "‘아라’ ‘이야’ ‘아레에’"],
    ],
    joins: [
      "그러_나", "명_의", "만_한 사건이", "있_었다.", "일어_나서", "한_마디는", "없_다.", "다_시 한", "파틸리_샨의", "없_지만", "소나_무",
      "정희_의 쓰리고", "정희_의 방에", "그대_여.", "자_기가", "없_었다.", "다_만", "이_상한", "못하_고", "사_랑", "생각합니_다.”", "지_나서",
      "파틸리샨_의", "아버지_에게", "공_개장이", "아명으로_서", "과_신", "연애_니", "아래급이_던", "성구_이매", "“오도로_이다", "부자유고_말고요",
      "위_선?", "갔을_지도", "설명_할지는", "하여_간,", "파틸리_샨을", "파틸리샨_에게서도", "위로_코자", "불_겋게",
    ],
    spaces: [["영식이가|네", 2], "생각하시구|의심하시면", "자|백만과 기뻐하는 자|백만, 춤추는 자|백만과 통곡하는 자|백만을", "한 달|전"],
  },
  {
    title: "시골 황서방",
    revid: 122882,
    gapBreaks: true,
    fixes: [
      ["그일 이 신문에도", "그 일이 신문에도"],
      ["만한살림을", "만한 살림을"],
      ["×촌에이즈음,", "×촌에 이즈음,"],
      ["늘맡고", "늘 맡고", 2],
    ],
    joins: ["마을이었_었다. 금년에", "마을이었_었다.\n\n한마디로", "양복장_이라고는", "측량기_수밖에는", "백오_십", "구경_하며", "도_회 사람의", "부르자)_의", "소_리, 불", "최풍천이_며", "밤이었는_데"],
  },
  {
    title: "딸의 업을 이으려",
    revid: 122862,
    gapBreaks: true,
    fixes: [
      ["가운데 서 길러난‘도회", "가운데서 길러난 ‘도회"],
      ["최 판서의 딸 미인 이만큼이나 , , 신문지가", "최 판서의 딸, 미인, 이만큼이나 신문지가"],
      ["화순 나도 신문에서 “, 보고", "“화순, 나도 신문에서 보고"],
      ["명하였습니다 그 . 말을", "명하였습니다. 그 말을"],
      ["사람이었습니다.‘봉선’은", "사람이었습니다. ‘봉선’은"],
      ["없었습니다.‘봉선’이가", "없었습니다. ‘봉선’이가"],
      ["맛본‘새’는", "맛본 ‘새’는"],
      ["자기는‘시기 많은", "자기는 ‘시기 많은"],
    ],
    joins: [
      "있_다가,", "주저_하고", "여인_이", "일_이", "무엇이외_까.", "것_이", "있겠_습니까?", "연하_여", "내리_붓는", "없었_습니다.", "복종하_여",
      "아랫_목에서", "시어머니_의", "봉선이_의", "이즈음_의", "백_에서", "만나_서", "깨_워가지고", "외롭_든", "또_한", "그_이 남편의", "말둥말_둥", "여의_었으나",
      "즉 화순_인 줄", "속에_서라도", "거짓_말로서", "아니_오?", "방에 들어_왔습니다",
    ],
    spaces: ["다|짐작했어", "트집|삼으려", "박경애|씨요", "최|판서와"],
  },
  {
    title: "명화 리듸아",
    revid: 384147,
    gapBreaks: true,
    fixes: [
      ["어찌거기 가 섞여", "어찌 거기 가 섞여"],
      ["이 바보야 그건 오히려, 배고파서", "이 바보야, 그건 오히려 배고파서"],
      // The thought opens with ‘ and closes with ’ (both copies print ’…어떠하였나?”).
      ["어떠하였나?”", "어떠하였나?’"],
    ],
    joins: ["Y_씨와", "R_공작을", "돌아_서면서는"],
    spaces: ["반|각이나", "벤트론만|한"],
  },
  {
    title: "눈보라",
    revid: 122860,
    // The dialogue is in “…”; the ‘…’ quote phrases and must not decide the passages.
    grouping: { quoteStyle: "curly" },
    fixes: [
      ["주지 않느냐 그리고 그 증서가 . 없는", "주지 않느냐. 그리고 그 증서가 없는"],
      ["안질이었습 니다 그 밖에 예외적으로 . 시병", "안질이었습니다. 그 밖에 예외적으로 시병"],
      ["먹고사는 ‘ 것’은", "‘먹고사는 것’은"],
      ["있습니다 그러나 . 역정이나", "있습니다. 그러나 역정이나"],
      ["‘인생 도처에 유청산을 인생’ ‘ 도처에 유방해’라도", "‘인생 도처에 유청산’을 ‘인생 도처에 유방해’라도"],
      // 의생(醫生), a country doctor.
      ["그의 생을", "그 의생을"],
      ["그의 생의", "그 의생의"],
    ],
    joins: [
      "없었습니_다. 7년", "않았_습니다.", "국민으_로", "제_이의의", "제_일의의", "거_기도", "몰랐습니_다.", "따_라서", "자기_의", "국경_을", "금_테",
      "선생_의", "흘렸습니_다.", "말하_고", "동여_서", "신봉_한", "없었_습니다.", "쇠_몽치", "없었습니_다.\n\n“대체", "하였습니_다.", "바_였습니다.",
      "뿐_만", "세웠습니_다.", "있_어야만", "대서소_도", "지_난", "세상이_다.’", "정_서를 팔아도", "정_서를 팔아서", "순_회", "사_기한",
      "씻었으_며,", "수단이_요", "시_신경을", "뿐이었_습니다.", "데_만 다니는",
      "이_제 다시", "대신_하고",
    ],
    spaces: ["도덕도|배부른", "무얼|해!", "재래로서|홍", "그가|문에까지", "정|할 수", "환자에게서|홍", "겹|덮였습니다"],
  },
  {
    title: "K박사의 연구",
    revid: 322090,
    fixes: [
      ["시작하였네그려 . 처음에는", "시작하였네그려. 처음에는"],
      ["냄새가 나데 스키야키 비슷하고도 . 더 침이", "냄새가 나데. 스키야키 비슷하고도 더 침이"],
      ["되었어 몸도 녹일 틈이 . 없이", "되었어. 몸도 녹일 틈이 없이"],
    ],
    joins: ["반겨_하면서"],
    spaces: ["온|뿐이지"],
  },
  {
    title: "송동이",
    revid: 312303,
    gapBreaks: true,
    fixes: [
      ["떨어졌다 이것은 확실히 . 흉조였다", "떨어졌다. 이것은 확실히 흉조였다"],
      ["서에서 사면에서, 났다", "서에서, 사면에서 났다"],
      ["가을이 깊어가면서 , 집안은", "가을이 깊어가면서, 집안은"],
      ["담뱃대 만연하여", "담뱃대만 연하여"],
      ["몸소송 서방의", "몸소 송 서방의"],
      ["부리느라고양 ―", "부리느라고 양 ―"],
      // The young lady's halting reply ends there (the KCC text: '…사, 준, 담,' and a new line).
      ["“글, 쎄, 그, 런, 건, 왜, 사, 준, 담, 느릿한", "“글, 쎄, 그, 런, 건, 왜, 사, 준, 담,”\n\n느릿한"],
    ],
    joins: [
      "없어지_고", "칠성_의", "않_으나마", "않_고", "화_기가", "칠성이_의", "나오_는", "돌아_와서", "돌아_왔다.", "없었_다.\n\n그들은", "없_는",
      "없었_다.\n\n밤에도", "의_지하건대,", "오히_려", "향하였_다.", "나가_고,", "아_씨의", "집으려다_가", "그러다가_는", "돌아서_고", "쇳조각_이",
      "내_고 좀", "올빼미_가", "요_것밖에는", "늙은 진_사 내외",
      "그_대로 버려두었던", ["서방_밖에는", 2],
    ],
    // The KCC text has 송 서방, 황 진사 and 황 주사 throughout.
    spaces: [["송|서방", 32], ["황|진사", 15], ["황|주사", 4], "꽃|필", "데리케|의가", "순복네|오마니", "토하면서|까맹이와"],
  },
  { title: "광염 소나타", revid: 143125 },
  {
    title: "구두",
    revid: 122851,
    joins: ["그 집을 나_서서", "되었_다.", "찾_아왔다.", "오늘 아_침", "오빠_도 아시다시피", "그러_나 그 안심이", "얻어_서"],
  },
  {
    title: "아라사 버들",
    revid: 343834,
    // '그' lost before '는' (the KCC text: '물장구를 치면서...... 그는 부지불각 중에').
    fixes: [
      ["물장구를 치면서…… 는 부지불각", "물장구를 치면서…… 그는 부지불각"],
      ["이전도회에서", "이전 도회에서"],
      ["20 여건이", "20여 건이"],
    ],
    joins: ["독립_한", "없으_면,", "어찌_하지는"],
    spaces: [["최|서방", 5], "없었던지|심은", "한|잎 두|잎씩", "뉘|집"],
  },
  {
    title: "순정",
    // Three subpages, in the order of the index page, named by their headers' 부제.
    revids: [186468, 186469, 186470],
    parts: ["연애 편", "부부애 편", "우애 편"],
    gapBreaks: true,
    // Hard wraps: a trailing space or a word boundary, except three that fall inside a word.
    prepare: (wt) => applyErrata(wt, [["시골에\n서도", "시골에서도"], ["지키고 있\n는", "지키고 있는"], ["근심\n뿐이었다", "근심뿐이었다"]].filter(([from]) => wt.includes(from)), "순정"),
    fixes: [["가장 큰 것이다 . 사랑은", "가장 큰 것이다. 사랑은"]],
  },
  {
    title: "배회",
    revid: 122884,
    fixes: [
      ["〈 감동〉", "〈감동〉", 2],
      ["세난도순이라는", "세 난 도순이라는"],
      ["그 들 뜬", "그 들뜬"],
      ["켤레와,〈불량품이", "켤레와, 〈불량품이"],
      ["〈노동은 신성하다. 〉", "〈노동은 신성하다.〉"],
      ["입을 쳐라. 〉", "입을 쳐라.〉"],
      ["〈제기! 〉 와", "〈제기!〉와"],
      ["아버지(?) 와", "아버지(?)와"],
      // 흑은 for 혹은 (see the header), and an editor's note on the song.
      ["흑은", "혹은", 4],
      ["도리나 레바(노래가사)를", "도리나 레바를"],
      // Typing slips that the sentence itself corrects: 'A, 정 우나? 울지 말게.' ¶ '울지도 않는 A에게 울지
      // 말라고 …', '제각기 일어섰다' … '제각기 들고 일어섰다', and single wrong vowels or consonants.
      ["올지 말게", "울지 말게"],
      ["도리어 올지 않을까", "도리어 옳지 않을까"],
      ["한꺼번에 씨 보려는", "한꺼번에 써 보려는"],
      ["제각기 들고 있어섰다", "제각기 들고 일어섰다"],
      ["없윱니다", "없읍니다"],
      ["A를 들아보며", "A를 돌아보며"],
      ["아홉 시쫌", "아홉 시쯤"],
      ["모르는 슬에", "모르는 술에"],
      ["홍분된", "흥분된"],
      ["몰시 걱정", "몹시 걱정"],
    ],
    joins: [
      "어떻_게", "도_순이가", "사람다_이!)", "하_는데", "무_한", "받_지", "갑자_기", "도_회 노동자", "표정도 없_는", "과_부족이", "무지로_다.", "위로_냐?」",
      "있_고 뻔뻔스럽게도", "아_니라, 그 배합에", "뜻밖에_도 도순의", "일 전_도 안 낸다네", "우_리 요구를",
      "사람에게 만_족이", "반대_가 있으리라고는", "그 자_랑을", "지금껏 아_내 이외의", "정 이_해가", "여름_이 되어서", "삼백 명_이 한", "팔십 원_이라는",
      "〈악_의〉", "엄숙함_이 있었다", "B_가 재미있는", "참견하_자나", "모르겠읍니다_만", "향상_욕을", "생각했는_데", "들게—도_라지",
      "언역지_초요", "생각_해 봅시다그려", "달아서 이_전과 같이", "네리_공이 왔다", "그리스도_이데", "지배_하였지만",
    ],
    spaces: [
      "속여서|도순에게", "뒤에|도순의", "앞에|가서", "모이기로|하고", "것이지|배합사를", "많이|나는", "길로|가는", "그러나|〈정당한", "B는|〈그 사건을",
      "제가|져야", "끊어오지요|할", "한 번|뇌면서", "너무|도학적", ["네|브러시", 2], "모금|뻐금뻐금", "A, 정|우나?", "저지르는 제|약함을",
    ],
  },
  {
    title: "벗기운 대금업자",
    revid: 177632,
    gapBreaks: true,
    joins: ["때_마다", "20여 원_어치"],
    // The newspaper article near the end is a single sentence of 390-odd characters.
    grouping: { hardMax: 700 },
  },
  {
    title: "화환",
    revid: 339310,
    gapBreaks: true,
    fixes: [
      ["새벽 시쯤이었다 그가 2. 잠에", "새벽 2시쯤이었다. 그가 잠에"],
      ["제기 아무래도 “, 잡힐", "“제기, 아무래도 잡힐"],
      ["아버지) 과 같이", "아버지)과 같이"],
    ],
    joins: ["까_닭", "그것_이", "들었_던", "장_의사로", "하자_고", "아_이를", "아_들을", "효남이로_서는", "9_시쯤이었다", "40_명의"],
    spaces: ["열세|살이었다", "1평방|리가"],
  },
  {
    title: "무능자의 안해",
    revid: 122622,
    gapBreaks: true,
    fixes: [
      ["없었다 그렇다고 자존심이 . 몹시", "없었다. 그렇다고 자존심이 몹시"],
      ["이봐요 아직 여섯 살 “, 난 어린애가", "“이봐요, 아직 여섯 살 난 어린애가"],
      ["것이었다 더구나 비교적 . 영리한", "것이었다. 더구나 비교적 영리한"],
      ["것이었다 이만한 결심 아래. 그는", "것이었다. 이만한 결심 아래 그는"],
      ["사귀게 되었고 사귀어, 나아가는", "사귀게 되었고, 사귀어 나아가는"],
      ["동정의 사랑 그 이상의, 위대하고", "동정의 사랑, 그 이상의 위대하고"],
      ["말하자면은실이의", "말하자면 은실이의"],
      ["서서영숙이를", "서서 영숙이를"],
    ],
    joins: [
      "일_을", "가_정의", "간단_한", "쳐다_보았다.", "은실이_의", "유예_하지", "대하_여는", "옥순_이에게", "위하_여", "구_할", "자_기를", "그_의",
      "요구_하였다.", "있_는", "돌아다니_던", "이_즈음은", "하_였다.", "실_행성까지", "무책임_한", "자_지", "끊으려_야", "모_양과", "아득해졌_다.",
      "아_니하는", "취소해버리_지", "저녁때_가", "바보였_지만", "자기라_는", "집으려_다가",
      "대하_여서까지", "그_것은 괴롭고", "덩어_리인", "악_물고", "전전긍긍_하였다", "따라가_시지",
    ],
    spaces: ["또한|영숙", "지나서|영숙이", "여전한|살림은", "상기|안|자니", "때려부순|용사", "파파이지야|나이카"],
  },
  { title: "증거", revid: 311114 },
  {
    title: "죄와 벌",
    revid: 122866,
    gapBreaks: true,
    // The judge's story is one long speech in “…”; the ‘…’ quote phrases.
    grouping: { quoteStyle: "curly" },
    fixes: [
      // 시작한 for 사직한 ('resigned'; both copies): the judge is asked why he left the bench, and his answer
      // ('그래서 사직했지요') and his story ('내가 판사라는 지위를 사직한 이유를 …') settle the word.
      ["“내가 판사를 시작한 이유 말씀이야요?", "“내가 판사를 사직한 이유 말씀이야요?"],
      ["물었지요 그러면서도 피고가 . 무슨", "물었지요. 그러면서도 피고가 무슨"],
      ["무얼 하였나 자식을. 감독할", "무얼 하였나. 자식을 감독할"],
      ["없었 다 세상의 질서를 유지하기 . 위하여", "없었다. 세상의 질서를 유지하기 위하여"],
      ["첫여름이었다 . 일없이", "첫여름이었다. 일없이"],
      // A Hanja gloss written without brackets.
      ["사상死傷에", "사상에"],
    ],
    joins: [
      "피고_의", "일_이라", "온량_한", "5학년_생이었다.", "하_는", "그_에게는", "때문_에", "찬_도는 모르는", "하_다가", "찬_도는 목덜미를", "위하_여",
      "아_버지가", "않_았다.", "주_인", "처자_가", "도_로", "손톱_눈만치도", "대_해서", "못_된 성질",
    ],
    spaces: ["스물세|살이라는", "유지하고자|행한", "이하|초심", "내가|지방법원에"],
  },
  {
    title: "신앙으로",
    revid: 122858,
    fixes: [
      ["아버님이시여 이 어린애의 “ , 영혼을", "“아버님이시여, 이 어린애의 영혼을"],
      ["일꾼이었었다 그러한 은희는 . 교회에서는", "일꾼이었었다. 그러한 은희는 교회에서는"],
      ["따라다녔다 어떤 때는 . 그 꼴을", "따라다녔다. 어떤 때는 그 꼴을"],
      ["무서운 죄악이다 이러한 부모의 자식으로 . 아직", "무서운 죄악이다. 이러한 부모의 자식으로 아직"],
      ["매지 않습니까 목사가? 오기까지도", "매지 않습니까? 목사가 오기까지도"],
      // The husband's answer is its own speech (the KCC text: '…못 하였다 "그럽시다. 꼭 다닙시다.').
      ["못하였다 그럽시다 꼭 다닙시다 “.. 그 애가", "못하였다\n\n“그럽시다. 꼭 다닙시다. 그 애가"],
      ["두 번씩만수의", "두 번씩 만수의"],
      ["틈을 타 서은희는", "틈을 타서 은희는"],
      ["아니한 때 가졌던", "아니 한때 가졌던"],
      ["없으면 여니와", "없으면여니와", 2],
      ["한국외의", "한 국외의"],
    ],
    joins: [
      "드리면서_도", "‘구하는 자_에게는", "공부하_고", "받아들_일", "장식_한", "예배당에_를", "대_한 애모의", "의_지하고", "존영_의 사진판",
      "존_영이었었다", "안_해를 꾸짖어서", "미소로_써", "하_여금", "부_은 줄만", "않았는_데도", "없어_졌다", "관련_이", "살_이 풍부하고",
      "그때문_에", "이_쁨을", "어머니_가 새", "지르_감고", "들어오_지도", "어린아_이에게", "그_가 시뻘건", "태_도로", "이_상히도", "신앙_이 부활되었다",
      "예산을 의_산들", "들_석거리는", "다니겠노라_고 맹세를",
      // Printed so in the KCC text too, but the same paragraph has 헤적이며.
      "헤_적였다",
    ],
    spaces: ["비웃음으로|도수가", "쿨쿨|에이", "“이|애가 오늘은", "그|때문에", "평온한|숨을", "한낱|의식에", "한|돌이", "유황불|구렁텅이에", "두 달|된 만치"],
  },
];

const REVIDS = STORIES.flatMap((s) => s.revids ?? [s.revid]);

let batch;
/** Every story's pinned revision, in one API call (cached under .cache/web/ko/ws). */
const fetchAll = (helpers) => (batch ??= wsBatch(helpers, { revids: REVIDS }, { name: "kim-dong-in-stories" }));

/** One page's wikitext → [{ level, title, body }] (cleaned text, headings split). */
function cleanPage(story, wikitext) {
  let wt = story.prepare ? story.prepare(wikitext) : wikitext;
  if (story.gapBreaks) wt = wt.replace(GAP, "\n\n{{문단 그림}}\n\n");
  // A fullwidth full stop after an ellipsis ('……．', 송동이 and 순정) is an encoding variant of '.'.
  let text = normalizeKo(cleanWikitext(wt, { poem: "line" })).replace(/．/g, ".");
  if (story.readings) text = text.replace(PAREN_READING, "$1");
  if (story.dashes) text = text.replace(/[─―]{2,}/g, "――");
  return splitHeadings(stripHanjaGlosses(hanjaReadingPairs(text)));
}

/** Straight single quotes, paired within a paragraph, become ‘…’ (an odd count is left as it is). */
function curlySingles(paragraph) {
  if (isBreak(paragraph) || (paragraph.match(/'/g) ?? []).length % 2) return paragraph;
  let open = true;
  return paragraph.replace(/'/g, () => ((open = !open) ? "’" : "‘"));
}

/**
 * Songs keep their lines: "\n" → LINE, and the song and the paragraph after it start on a new line
 * (after a scene break too, which a passage never spans but a later merge may).
 */
function markSongs(paras) {
  let afterSong = false;
  return paras.map((p) => {
    if (isBreak(p)) return p;
    const song = p.includes("\n");
    const marked = song ? LINE + p.replace(/\n/g, LINE) : afterSong ? LINE + p : p;
    afterSong = song;
    return marked;
  });
}

/** A story → [{ label, paras }] in reading order, with its errata applied. */
export function storySections(story, raw) {
  const pages = story.revids ? raw : [raw];
  const sections = pages.flatMap((wikitext, p) =>
    cleanPage(story, wikitext).map((s) => {
      let paras = paragraphs(s.body, { wrap: story.songs ? "keep" : "space" });
      if (story.songs) paras = markSongs(paras);
      if (story.curlySingles) paras = paras.map(curlySingles);
      const label = story.parts ? story.parts[p] : s.title || story.title;
      return { label, paras };
    }),
  );
  // Errata run over the story as it reads (paragraphs joined by blank lines).
  const text = sections.map((s) => `${SECTION}${s.label}\n\n${s.paras.join("\n\n")}`).join("\n\n");
  const fixed = applyErrata(text, [...(story.fixes ?? []), ...joinErrata(story.joins), ...spaceErrata(story.spaces)], story.title);
  return fixed
    .split(SECTION)
    .filter(Boolean)
    .map((chunk) => {
      const [label, ...rest] = chunk.split("\n\n");
      return { label, paras: joinQuotatives(joinOpenAsides(joinOpenSpeech(joinLeadIns(rest.map((p) => p.trim()).filter(Boolean))))) };
    })
    .filter((s) => s.paras.some((p) => !isBreak(p)));
}

/** A paragraph that ends in a dash after a word, before a speech in the next paragraph. */
const LEAD_IN = /[가-힣][ ]?[─―—-]+$/;
const OPENS_SPEECH = /^[“「『"]/;

/**
 * A lead-in that ends in a dash ('그는 웃으면서 이렇게 말하였다―' ¶ '「이 사람…」', '감독이 그를 찾았다 -' ¶
 * '“복네! 얘 복네!”') runs on into the speech it introduces: the two become one paragraph. groupProse
 * reads a dash as the end of a sentence (a broken-off speech, '저―』'), so it would otherwise end a
 * passage on the lead-in and open the next one with the speech.
 */
export function joinLeadIns(paras) {
  const out = [];
  for (const p of paras) {
    const previous = out.at(-1);
    if (previous !== undefined && !isBreak(previous) && !isBreak(p) && !previous.includes(LINE) && !p.includes(LINE) && LEAD_IN.test(previous) && OPENS_SPEECH.test(p)) {
      out[out.length - 1] = `${previous} ${p}`;
    } else out.push(p);
  }
  return out;
}

// A paragraph whose first word finishes the sentence of the speech, thought or cry before it: the
// source sets the two as separate paragraphs ('『가겠읍니다』 ¶ 고 천연히 대답하였다.', '“우리 예수꾼.” ¶
// 한 뒤에, …', '“확실히 없었습니다.” ¶ 하데그려.', '「…더럽다.」 ¶ 소리까지 내면서 …'). The first word is a
// particle or the copula, a form of 하다 (but not a word or conjunction that opens a sentence: 하늘,
// 하나님, 하하, 하지만, '하는 수 없이' …), 한/할 before 뿐/뒤/마디/때, or the speech heard as a sound.
const QUOTATIVE_WORD = `(?:${[
  "고", "는", "의", "으로", "로", "라", "라고", "라며", "라면", "라면서", "라는", "란", "이라고", "이라는", "이란",
  "(?!하하|하늘|하나|하루|하인|하지만|하물며|하여간|하여튼|하긴|하기야|하마터면|하필|하도|하숙|하품|하녀|하류|하얀|하얗|하는 수)하[가-힣]*",
  "했[가-힣]*", "한다", "한(?= (?:뿐|뒤|마디))", "할(?= (?:뿐|때))", "한마디[가-힣]*",
  "소리[가-힣]*", "고함",
].join("|")})(?=[\\s,.!?…-]|$)`;
const QUOTATIVE = new RegExp(`^${QUOTATIVE_WORD}`);
const CLOSES_SPEECH = /[”」』"'’)]$/;
/** The same inside a paragraph ('‘…있겠느냐?’ 고 묻는 이가', '‘찬도야, 너도……’ 하기를'): its space is kept. */
const INLINE_QUOTATIVE = new RegExp(`([”」』"'’)])\\s+(?=${QUOTATIVE_WORD})`, "g");

/**
 * Joins each such paragraph to the speech it completes. The join is a protected space (KEEP): the
 * chunker runs only some quotatives on after a closing mark ('하고', not '할 때에' or '고'), and none
 * after ')'.
 */
export function joinQuotatives(paras) {
  const out = [];
  for (const p of paras) {
    const previous = out.at(-1);
    const bare = p.startsWith(LINE) ? p.slice(LINE.length) : p;
    if (previous !== undefined && !isBreak(previous) && !isBreak(p) && QUOTATIVE.test(bare) && CLOSES_SPEECH.test(previous)) {
      out[out.length - 1] = `${previous}${KEEP}${p}`;
    } else out.push(p);
  }
  return out;
}

const SPEECH_MARKS = [["“", "”"], ["「", "」"], ["『", "』"]];
/** How many of each kind of speech mark a paragraph leaves open (never below zero). */
const openSpeech = (paragraph, depths = SPEECH_MARKS.map(() => 0)) =>
  SPEECH_MARKS.map(([open, close], k) => {
    let depth = depths[k];
    for (const ch of paragraph) {
      if (ch === open) depth++;
      else if (ch === close) depth = Math.max(0, depth - 1);
    }
    return depth;
  });
/** The longest speech, in paragraphs, that is joined into one. */
const SPEECH_PARAGRAPHS = 8;

/**
 * A speech that runs over several paragraphs with one opening and one closing mark ('“봉선 씨, … 달라요.'
 * ¶ '사고무친이란 … 하겠습니다.' ¶ '자, … 뽑으시겠습니까?”') becomes one paragraph. groupProse would
 * otherwise close the speech at the first paragraph's end, leave the middle paragraphs unmarked and
 * reopen it before the last; joined, every passage it is split into is marked as speech. A speech
 * whose later paragraphs reopen the mark, or that is not closed within SPEECH_PARAGRAPHS paragraphs
 * or before a scene break, is left as it is.
 */
export function joinOpenSpeech(paras) {
  const out = [];
  for (let i = 0; i < paras.length; i++) {
    let p = paras[i];
    let depths = isBreak(p) || p.includes(LINE) ? null : openSpeech(p);
    if (depths?.some((d) => d > 0)) {
      const run = [];
      for (let j = i + 1; j < paras.length && j <= i + SPEECH_PARAGRAPHS; j++) {
        const q = paras[j];
        if (isBreak(q) || q.includes(LINE) || SPEECH_MARKS.some(([open], k) => depths[k] > 0 && q.startsWith(open))) break;
        run.push(q);
        depths = openSpeech(q, depths);
        if (depths.every((d) => d === 0)) {
          p = [p, ...run].join(" ");
          i = j;
          break;
        }
      }
    }
    out.push(p);
  }
  return out;
}

/** The asides a paragraph may leave open for a later one to close. */
const ASIDE_MARKS = [["‘", "’"], ["(", ")"]];
/** The most paragraphs after the first that an aside is joined over. */
const ASIDE_PARAGRAPHS = 2;

/**
 * Tracks the aside marks of `text`, which starts at `offset` of the joined paragraph, on `stacks` (the
 * open marks' positions, one stack per kind). With `untilClosed`, returns the position where no aside
 * is left open (or -1 if none is reached).
 */
function trackAsides(text, offset, stacks, untilClosed = false) {
  for (let i = 0; i < text.length; i++) {
    ASIDE_MARKS.forEach(([open, close], k) => {
      if (text[i] === open) stacks[k].push(offset + i);
      else if (text[i] === close) stacks[k].pop();
    });
    if (untilClosed && stacks.every((s) => s.length === 0)) return offset + i;
  }
  return -1;
}

/**
 * A short thought or aside that the source breaks across paragraphs ('‘죽음을 향하고 … 지워내려라.' ¶
 * '그러면 자줏빛 된다. 자줏빛 불꽃이 된다.’', '(이 날은 서남풍이 … 불었다.' ¶ '하늘에서 구름이 … 떠다녔다.)
 * 그는 …') becomes one paragraph, so that protectAsides keeps it in one passage. Only an aside of at
 * most ASIDE_MAX characters that closes within ASIDE_PARAGRAPHS paragraphs is joined; a long
 * monologue or letter is left as it is.
 */
export function joinOpenAsides(paras) {
  const plain = (p) => !isBreak(p) && !p.includes(LINE);
  const out = [];
  for (let i = 0; i < paras.length; i++) {
    let p = paras[i];
    const stacks = ASIDE_MARKS.map(() => []);
    if (plain(p)) trackAsides(p, 0, stacks);
    if (stacks.some((s) => s.length > 0)) {
      const start = Math.min(...stacks.filter((s) => s.length > 0).map((s) => s[0]));
      let joined = p;
      for (let j = i + 1; j < paras.length && j <= i + ASIDE_PARAGRAPHS && plain(paras[j]); j++) {
        const end = trackAsides(paras[j], joined.length + 1, stacks, true);
        joined = `${joined} ${paras[j]}`;
        if (end >= 0) {
          if (end - start + 1 <= ASIDE_MAX) {
            p = joined;
            i = j;
          }
          break;
        }
      }
    }
    out.push(p);
  }
  return out;
}

/** Restores the kept song lines. */
const restoreLines = (text) => text.replace(new RegExp(` ?${LINE} ?`, "g"), "\n").replace(/^\n+|\n+$/g, "").replace(/\n{2,}/g, "\n");

// A short inner monologue or aside inside one paragraph (‘…’, '…', (…)) stays in one passage: the
// spaces between its sentences become KEEP while grouping, so that no passage ends inside it (a
// longer one is kept in even pieces; see protectSpan).
const KEEP = "\u001D";
const ASIDE_MAX = 200;
const ASIDE = /‘[^‘’“”\n]{2,}?’|(?<=^|[\s(“「『])'[^'\n]{2,}?'|\([^()\n]{2,}\)/g;
const INNER_BOUNDARY = /([.!?…]+["'”’」』)]*)\s+(?=\S)/g;
/** A list number ('1. 배합사의 해고에 …', '… 2. 대우 개선') stays with its item. */
const LIST_NUMBER = /(?<=^|\s)(\d{1,2}\.)\s+(?=\S)/g;
/** A doubled cry ('위로! 위로!', '아. 아.') stays together, even inside a monologue too long to keep whole. */
const REPEATED_CRY = new RegExp(`(?<=^|[\\s${KEEP}])([^\\s${KEEP}]{1,8}?[.!?…]+)\\s+(?=\\1(?:[\\s${KEEP}]|$))`, "g");
/**
 * An aside of up to ASIDE_MAX characters is kept whole. A longer one (Elisabeth's racing thoughts in
 * 약한 자의 슬픔, '아! 잘못하였군. … 참 무엇이 우스울까?') is kept in as few pieces of even length as it
 * takes, cut at the sentence ends nearest to the even points; groupProse would otherwise cut it every
 * four of its very short sentences.
 */
function protectSpan(span) {
  const pieces = Math.ceil(span.length / ASIDE_MAX);
  const ends = [...span.matchAll(INNER_BOUNDARY)].map((m) => m.index + m[1].length);
  const cuts = new Set();
  for (let k = 1; k < pieces && ends.length; k++) {
    const goal = (span.length * k) / pieces;
    cuts.add(ends.reduce((best, end) => (Math.abs(end - goal) < Math.abs(best - goal) ? end : best)));
  }
  return span.replace(INNER_BOUNDARY, (match, end, offset) => (cuts.has(offset + end.length) ? match : `${end}${KEEP}`));
}
const protectAsides = (paragraph) =>
  isBreak(paragraph)
    ? paragraph
    : paragraph
        .replace(ASIDE, protectSpan)
        .replace(LIST_NUMBER, `$1${KEEP}`)
        .replace(INLINE_QUOTATIVE, `$1${KEEP}`)
        .replace(REPEATED_CRY, `$1${KEEP}`);
const releaseAsides = (text) => text.replaceAll(KEEP, " ");

const MARK = /[“”"‘’'「」『』]/;
const marksOf = (text) => [...text].filter((ch) => MARK.test(ch)).join("");

/** groupProse's minKeep for Korean text (no story overrides it). */
const MIN_KEEP = scaled(PROSE_DEFAULTS.minKeep, "ko");

/**
 * groupProse over one scene, keeping every sentence. groupProse leaves out a fragment shorter than its
 * minKeep when there is no earlier passage to merge it into (and reports it through onDrop): a short first paragraph before a
 * long sentence ('위아래, 동서남북, 모두 불이다.'), or the first of a run of very short sentences ('사랑?
 * 즐거움? 정신적? 육적? …'). Each such fragment goes back at the start of the next passage (or the end
 * of the last one), with its own quotation marks. Passages left out for being over-long stay out. Returns units
 * { text, opens?, closes? } with the marks groupProse added at their edges (`marks`), for a later merge: a passage a
 * fragment goes before or after keeps only those still at its edges.
 */
function groupKeepingAll(groupProse, scene, options, dropped) {
  const passages = groupProse(scene, { ...options, marks: true });
  const src = scene.join(" ");
  // Compared without blanks and quotation marks (groupProse adds marks to balance its passages).
  const skip = /[\s“”"‘’'「」『』]/;
  const squash = (t) => [...t].filter((ch) => !skip.test(ch)).join("");
  const at = []; // positions of the compared characters
  let flat = "";
  for (let i = 0; i < src.length; i++) {
    if (!skip.test(src[i])) {
      at.push(i);
      flat += src[i];
    }
  }
  /**
   * The source of flat[from, to), with the quotation marks around it that are its own: of the marks
   * before it, those the previous passage already ends with are left out, and of the marks after it,
   * those the next passage already starts with.
   */
  const restore = (from, to, before, after) => {
    let lead = marksOf(src.slice(from > 0 ? at[from - 1] + 1 : 0, at[from]));
    let tail = marksOf(src.slice(at[to - 1] + 1, to < at.length ? at[to] : src.length));
    const prevTail = marksOf(/[\s“”"‘’'「」『』]*$/.exec(before ?? "")[0]);
    const nextHead = marksOf(/^[\s“”"‘’'「」『』]*/.exec(after ?? "")[0]);
    let i = 0;
    while (i < lead.length && i < prevTail.length && lead[i] === prevTail[i]) i++;
    lead = lead.slice(i);
    let j = 0;
    while (j < tail.length && j < nextHead.length && tail.at(-1 - j) === nextHead.at(-1 - j)) j++;
    tail = tail.slice(0, tail.length - j);
    return `${lead}${src.slice(at[from], at[to - 1] + 1)}${tail}`;
  };
  const out = [];
  let done = 0;
  passages.forEach((passage, k) => {
    const core = squash(passage.text);
    const found = flat.indexOf(core, done);
    if (found < 0) throw new Error(`kim-dong-in-stories: lost track of a passage: ${passage.text.slice(0, 60)}`);
    const lost = found > done ? restore(done, found, passages[k - 1]?.text, passage.text) : "";
    const isDropped = lost && dropped.some((d) => squash(lost).includes(squash(d)));
    out.push(lost && !isDropped ? { text: `${lost} ${passage.text}`, ...(passage.closes ? { closes: passage.closes } : {}) } : passage);
    done = found + core.length;
  });
  if (done < flat.length && out.length) {
    const last = out.at(-1);
    out[out.length - 1] = { text: `${last.text} ${restore(done, flat.length, passages.at(-1).text, undefined)}`, ...(last.opens ? { opens: last.opens } : {}) };
  }
  return out;
}

function storyUnits(story, raw, { groupProse, detectQuoteStyle, renderUnits }) {
  const sections = storySections(story, raw);
  const quoteStyle = detectQuoteStyle(sections.flatMap((s) => s.paras.filter((p) => !isBreak(p))).join(" "));
  const dropped = [];
  const onDrop = (text) => {
    // A fragment under minKeep is not lost: groupKeepingAll puts it back.
    if (text.length < MIN_KEEP) return;
    dropped.push(text);
    console.warn(`kim-dong-in-stories: ${story.title}: dropped an over-long passage (${text.length} chars): ${text.slice(0, 60)}…`);
  };
  const options = { quoteStyle, onDrop, ...story.grouping };
  // A passage cut where a song's line starts (or the line after it) keeps the line break as its
  // joinBefore, so a later merge sets the song off again; one that opens a scene after the first opens
  // after a hard break (byScene).
  const units = sections.flatMap((s) => {
    const passages = byScene(splitScenes(s.paras.map(protectAsides)), (scene) => groupKeepingAll(groupProse, scene, options, dropped));
    return keepBreaks(passages, renderUnits(passages, (text) => releaseAsides(restoreLines(text)))).map((unit) => ({ section: s.label, ...unit }));
  });
  return keepPlayable(units, {
    ...story.playable,
    onDrop: (unit, reason) => console.warn(`kim-dong-in-stories: ${story.title}: left out (${reason}): ${unit.text.slice(0, 80)}`),
  });
}

export default {
  id: "kim-dong-in-stories",
  title: "김동인 단편선",
  englishTitle: "Potatoes and Other Stories",
  language: "ko",
  author: "김동인",
  category: "series-canons",
  yearLabel: "1919–1930",
  description: "『창조』의 「약한 자의 슬픔」부터 「신앙으로」까지, 「배따라기」·「감자」·「광염 소나타」를 비롯한 김동인의 단편 서른세 편.",
  books: STORIES.map((story) => ({
    title: story.title,
    load: async (helpers) => {
      const pages = await fetchAll(helpers);
      return story.revids ? story.revids.map((id) => pages.get(id).content) : pages.get(story.revid).content;
    },
    units: (raw, helpers) => storyUnits(story, raw, helpers),
  })),
};

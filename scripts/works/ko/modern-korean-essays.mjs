// 근대 수필선 (Modern Korean Essays): 62 essays and sketches by five colonial-era writers, one book
// per author, from Korean Wikisource at pinned revisions (two api.php batches of at most 50 revids).
// All five authors died before 1946 (나도향 1926, 이상 1937, 김유정 1937, 이효석 1942, 현진건 1943), so
// their own texts are public domain in Korea and the US.
//
// Left out on purpose (see the research plan): 이상's seven Japanese-language pieces, which Wikisource
// gives in modern (copyrighted) translation (애야, 첫번째 방랑, 객혈의 아침, 황의 기, 작품 제3번, 공포의 성채,
// 야색); 문학을 버리고 문화를 상상할 수 없다 (a Hanja-heavy newspaper piece with headers) and 내가 좋아하는
// 화초와 내 집의 화초 (109 characters); 이효석's 마음에 남은 풍경 (a duplicate of 마음에 남는 풍경); 나도향's
// 뿌르니 푸로니 할 수는 없지만 (139 characters with a censorship blank); 현진건's 무명 영웅 (a summary of
// Rostand), 같잖은 소설로 문제 (Old Hangul), 장주와 프랑스 (Hanja-heavy), 결혼제도 없는 사회 and 신년 신계획
// (questionnaire answers).
//
// Order: the books follow the plan's rule, the date of each author's earliest essay: 현진건 (6호 잡기,
// 1922.5), 나도향 (지난 일년…, end of 1922), 이효석 (여인, 1925.1), 이상 (혈서삼태, 1934.6), 김유정 (1935).
// (The plan's own list, 나도향 · 현진건 · 이효석 · 김유정 · 이상, contradicts that rule.) Inside each book
// the essays follow their first publication (dates from the Wikisource headers and the OKHC/공유마당
// metadata). Each essay is a section labelled with its own title (`title`): the title the page's
// header (제목) and the OKHC copy give it, in the modern spelling of the text (달의 파란 웃음, not the
// page name's 우숨), without the author in brackets, a subtitle set off by " ― ", a magazine or a work
// in brackets (『시와 소설』 편집후기, 「깨트려지는 홍등」의 평을 읽고), in Hangul (에피그램, as the OKHC
// 한국저작권위원회 copy titles 이상's EPIGRAM), and Hanja only where the bare Hangul reads as another
// word: 여인(旅人) 'traveller', 동경(東京) 'Tokyo'. An essay in parts adds the part's own title without
// its Hanja gloss ("실낙원 · 면경") or, where the parts are only numbered, the number ("권태 · 3"), both
// checked against the page's headings. 고도 순례 ― 경주's 51 newspaper subheads ({{larger}}) are dropped
// as text, but no passage crosses one.
//
// Cleanup, essay by essay, is declared in BOOKS below:
// - {{머리말}}, licence tails, <ref> editorial notes, wiki markup: cleanWikitext
// - title, subtitle and header lines repeated in the body: `drop`
// - all-Hanja glosses go (the shared policy); the 1925–26 이효석 pages and one 김유정 page give the same
//   glosses without brackets (훤조喧噪, 적敵), which go the same way (`bareGlosses`, counted). A few
//   glosses stay (`keepGlosses`, counted) where the Hanja is the author's word and the bare Hangul reads
//   as a different word or as nothing: 동해(童孩) 'children' (not 동해, the East Sea), 적(寂), 좌(左)/우(右),
//   연이(然而), Y자(子) (a woman's name, not the letter Y), 답(沓) 'paddy', 연(聯), 역(亦) (not 'station'),
//   조(嘲), 여(勵), 이(利), the surnames 권(權)/피(皮) (not 'blood'), 인(人)/도(道), 도(度) (lens power)
// - 김유정's three pages in the 漢字[한글] format keep the Hangul reading (`readings`)
// - wraps: most hard-wrapped pages break between words (checked against the OKHC copies), so wraps
//   become spaces; 고도 순례 is wrapped mid-word: each wrap is decided by wrapDecision with the corpus
//   vocabulary, and the decisions it gets wrong (checked by hand, 67 of 429) are fixed in WRAP_FIXES;
//   four 김유정 wraps inside words are joined by errata
// - Wikisource joined some wraps without a space (산책의 가을, 슬픈 이야기, a few others): `spaced(…)`
//   errata, each confirmed by the line breaks of the OKHC (공유마당) copy
// - 혈서삼태's part 2 is on the page twice (the OKHC copy has it once): the first copy goes (`dedupe`)
// - errata: exact, counted replacements for transcription slips, each confirmed by the OKHC copy (a
//   wording diff of the built text against the OKHC records of 54 of the essays) or by the page's own
//   Hanja (국악(極惡) → 극악); where both editions read sensibly (죄인/죄수, 마치/미처) the page stays; 슬픈
//   이야기's transcription modernised some of 이상's words (토박한 → 메마른, 주접이 들었습니다 → 너절한
//   행색입니다, …) and garbled three sentences; the OKHC wording is restored
// - 밤이 조금만 짧았다면: the Wikisource page switches to a modernised edition at the friend's letter
//   (시간은 … 5분이, dropping 저리고); its last paragraphs are restored to the OKHC wording in the
//   page's own 1936 spelling (`tail`)
// - dashes typed as other marks become the dash the book uses (`dashes`, counted): 산촌여정's full-width
//   hyphen-minus (자리물 － 심해처럼, in both editions) as " ― ", 여인's typewriter --/--- as ―― (the
//   other 1925–26 이효석 pages' dash), 낙엽을 태우면서's " - " as " ― " (OKHC: 물과 불과 ―), and 실낙원's
//   one " - " as the —— of the rest of that essay; 병상 이후 keeps its hyphens, its one convention for
//   dashes and drawn-out cries (아 - 아 -)
// - editors' Hangul readings of Hanja quotations go, like the other glosses: 고도 순례's two
//   (長尺有九寸…之, with a misreading, 동십일월 for 冬十二月) and 추등잡필's epitaph (公廉正直 信義友篤)
// - verse quoted inside an essay (folk songs, sijo) keeps its line breaks: `verse`, with a blank line
//   ("\n\n", shown as a gap) where the page sets poems apart (벽파상의 일엽주's three sijo, one passage;
//   서망율도's two short poems); sijo the page runs together stay together, except 고도 순례's four on
//   박제상 and his wife, two to a passage (`split`)
// - a sentence with a lost syllable (a stray jamo such as '밥 ㅈ고') that no source can restore is cut
//   out, and no passage spans the gap (a scene break); the rest of its paragraph stays
// - a quotative verb or continuation ("…” 하고", "…” 하신다.", "…더 슬프다. 고 매운", "… ─ 사람이 셋인
//   것이다") never opens a passage: the chunker keeps one with its quotation inside a paragraph, and one
//   that opens a paragraph joins the passage before it (`joinContinuations`); a sentence the chunker
//   cuts at a quotation it embeds moves to the passage that completes it (`keepWithNext`)
// - a ‘’ or '' quotation (which the chunker does not track) that runs over several passages is joined
//   or closed and reopened at each break (`joinSplitQuotes`), so every passage balances its marks

import { BREAK, cleanWikitext, groupSceneUnits, isBreak, paragraphs, splitHeadings, wsBatch } from "./_wikisource.mjs";
import { keepBreaks, textsOf } from "../../lib/scenes.mjs";
import { HANJA, applyErrata, dropLines, hanjaReadingPairs, keepPlayable, normalizeKo, stripHanjaGlosses, unplayable } from "./_ko-text.mjs";
import { buildVocab, wrapDecision } from "./_align.mjs";
import { shortHash } from "./_http.mjs";
import { endsSentence } from "../../lib/chunker.mjs";
import { scaled } from "../../lib/languages.mjs";

const BATCH_NAME = "modern-korean-essays";

/** "left|right" → an errata entry that puts a space where Wikisource joined two words. */
const spaced = (key) => {
  const [left, right] = key.split("|");
  return [left + right, `${left} ${right}`];
};

// ── 고도 순례 ― 경주: wrap decisions wrapDecision gets wrong ─────────────────────
// Keys are "end of a line|start of the next" in the cleaned text; each must occur exactly once.
const WRAP_FIXES = {
  space: [
    "추 나라에나|가지 ", "레 둘렀으되|이 너", "판 여기저기|하얀선", "물관에서나|볼 수", "는 특이점만|추려보", ". 관 위엔|반달 ",
    "없이 푸른|옥을 ", "것은 매미|비슷하", "한 그릇에|이 유", "의 제품인|것은 ", "황대 서편|반쯤 ", "요요히 내|귓가에",
    "의 사랑 담|속에서", "사를 향해|오매 ", "쉬시며 그|대의 ", "운 노릇인|병란과", "동하고 이|공양탑", ", 아마도|총 근",
    "히 기르는데|봉덕사", "라고 믿기|어려우", "을 나왔는데|난생처", "양을 역시|새겼으", "주 전경을|한 번", "떠오를 제|백만 ",
    "적도 그럴|상싶다", "이 나무로|된 문", "날 돈 등|수십점", ". 잇대었던|자최를", "곱게 다룬|것을 ", "은 오히려|고만둘",
    "는 재조란|것은 ", "라 석수는|그 두", "지 천도하려|한 것", "데 어우러진|곳에 ",
  ],
  join: [
    "쁜 산들(나|종에 ", "넓적한 축|에 부", "을 파내었다|느니보", "하고 아가|리는 ", "품이 당나|라를 ", "대가 하나|가 되",
    "으로 살아|서 움", "목이 한편|에 떨", "경 7척 5|촌으로", "이상한 아|이를 ", "어 넣어 맨|들은 ", "가지고 놀|고 싶",
    "축한 것이|라는데", "같이 번쩍|이는 ", "소매와 한|데 어", "으나마 시|조 2", "(黃龍寺)|의 옛", "데 전에 새|지 않",
    "은 전설 이|외에 ", "한껏 피로|하지마", "앞에는 칼|등 같", "년, 10|년, ", "두고 눈물|에 젖", "인력을 들|인 것",
    "려 그림배|를 타", "에 그림배|를 저", "둥이 있는|데 설", "라로 건너|오게 ", "을 들여다|보며 ", "당나라 석|수가 ",
    "던가. 앞|길이 ", "다. 여기|서 1", "이다. 단|신 홀",
  ],
  // Every wrap of the page after the fixes: wraps that become a space, and wraps joined inside a word.
  expect: { spaces: 178, joins: 251 },
};

// ── Books ─────────────────────────────────────────────────────────────────────

// 밤이 조금만 짧았다면 from the friend's letter to the end, in the OKHC (공유마당) wording: its 漢字[한글]
// pairs read as Hangul like the rest of the page, its 1936 spelling and spacing kept, its line wraps
// joined (a space between words, nothing inside one: 아|우가, 찌|들은, 안밝는|가).
const NIGHT_TAIL = [
  "김형께",
  "심히 놀랍습니다.",
  "이처럼 사람의 일이 막막할수가 없읍니다. 울어서 조곰이라도 이 답답한 가슴이 풀릴수있다면 을마든지 울것같읍니다.",
  "이것은 나의 이 사실을 인편으로 듣고 너머도놀란 마음에 황황히 뛰올랴 하였으나, 때마츰 자기의 아우가 과한 객혈로 말미아마 정신없이 누었고, 그도 그렇건만 돈 없이 약 못쓰니 형된 마음에 좋을 리 없을테니 이럴가 저럴가 양난지세로 그 앞에 우울히 지키고만 앉었는 그 동무의편지였다. 한편에는 아우가 누었고, 또 한편에는 동무가 누었고, 그리고 이렇게 시급히 돈이 필요하련만 그에게는 왜 그리 없는것이 많었든지, 간교한 교제술이 없었고, 비굴한 아첨이 없었고 게다 때에 찌들은 자존심마저 없고보매, 세상은 이런 어리석은 청년에게 처세의 길을 열어줄수 없어 그대로 내굴렸으니 드듸어 말 없는 변질이 되어 우두머니, 앉었는 그를 눈앞에 보는듯하다. 아 나에게 돈이 왜 없었든가, 싶어 부질없은 한숨이터저나올때, 동무의 편지를 다시 집어들고 읽어보니 그 자자구구에 맺혀진, 어리석은 그의 순정은 나의 가슴을 커다랗게 때려놓고, 그리고 앞으로 내가 마땅히 걸어야할 길을 엄숙히 암시하야 주는듯하야 우정을 저리고 넘는 그 무엇을 느끼고는 감격끝에 눈물이 먹으머진다.",
  "며칠 있으면 그는 나를 찾아 오려니, 그때까지 이 편지를 고이 접어두었다 이것이 형에게 보내는 나의 답장입니다. 고 그주머니에 도루 넣어주리라고 이렇게 마음을 먹고, 봉투에 편지를 넣어 요밑에다가 깔아둔다. 지금의 나에게는 한 권의 성서보다 몇줄의 이글발이 지극히 은혜롭고, 거츠러가는 나의 감정을 매만저 주는것이니, 그것을 몇번 거듭읽는 동안에 더운 몸이 점차로 식어옴을 알자, 또 한번 람프의불을 낮혀놓고 어렴풋이 눈을 감아본다. 그러다 허공에 둥실높이 떠올라 중심을 잃은 몸이 삐끗 하였을때 정신이 고만 아찔하야 눈을 떠 보니 시계는 석점이 될랴면 아즉도 오분이 남았고, 넓은 뜰에서 허황히 궁구는 바람에 법당의 풍경이 온온히 울리어 오는것이니, 아 아 가을밤은 왜이리 안밝는가, 고 안타깝게도 더진 시간이 나에게는 너머나 원망스럽다.",
].join("\n\n");

/** The books, declared by author; BOOKS below puts them in order. */
const BY_AUTHOR = [
  {
    title: "나도향 수필",
    essays: [
      {
        // Written at the end of 1922 (the author is 21 and back from teaching in 안동); undated on Wikisource.
        page: "지난 일년의 알쏭달쏭 수놓은 돗자리",
        title: "지난 일년의 알쏭달쏭 수놓은 돗자리", // The Motley Embroidered Mat of the Past Year
        revid: 300508,
      },
      {
        page: "그믐달 (나도향)",
        title: "그믐달", // The Waning Moon; 《조선문단》 4호, 1925.1
        revid: 386836,
        // OKHC: 초생달 (Wikisource writes 초승달 everywhere else).
        errata: [["내 눈에는 초등달 빛은", "내 눈에는 초승달 빛은"]],
      },
      {
        page: "단상 두 개",
        title: "단상 두 개", // Two Stray Thoughts; 《조선문단》 4호, 1925.1
        revid: 386838,
        wikiErrata: [["{[문단 그림}}", "{{문단 그림}}"]],
      },
      {
        page: "별호",
        title: "별호", // My Pen Name; 《조선문단》 4호, 1925.1
        revid: 386840,
        errata: [
          ["'도향'이라는 거시다.", "'도향'이라는 것이다."], // OKHC: 것이다
          ["그러나 위가 배가 고플 때", "그러나 우리가 배가 고플 때"], // OKHC: 우리가
        ],
      },
      {
        page: "문단으로 본 경성",
        title: "문단으로 본 경성", // Seoul as Seen from the Literary World; 1925.2
        revid: 310159,
        drop: ["「문단으로 본 경성」"],
        errata: [spaced("성운기(星雲期)를 지나지 못하였다.|존재가")],
      },
      {
        page: "하고 싶은 말 두엇",
        title: "하고 싶은 말 두엇", // A Couple of Things I Want to Say; 1925.3
        revid: 310157,
      },
      {
        page: "환희 - 처녀작 발표 당시의 감상",
        title: "환희 ― 처녀작 발표 당시의 감상", // On Hwanhui, My First Published Work; 《조선문단》 1925.3
        revid: 310160,
      },
      {
        page: "쓴다는 것이 죄악 같다",
        title: "쓴다는 것이 죄악 같다", // Writing Feels Like a Sin; 《조선문단》 8호, 1925.5
        revid: 386828,
      },
      {
        page: "벽파상에 일엽주",
        // The page's header and the OKHC copy: 벽파상(碧波上)의 일엽주(一葉舟).
        title: "벽파상의 일엽주", // A Leaf of a Boat on the Blue Waves; 1925.7
        revid: 310146,
        // The three sijo the essay opens with, a blank line apart as on the page: one passage.
        verse: [
          {
            standalone: true,
            lines: [
              "청산도 절로절로 녹수라도 절로절로",
              "산절로 수절로한데 산수간에 나도절로",
              "그 중에 절로 자란 몸이니 늙기도 절로 하리",
              "",
              "짚방석 내지 마라. 낙엽엔들 못 앉으랴.",
              "솔불 켜지 마라 어제 진달 돋아온다.",
              "아이야 박주산채일 망정 없다 말고 내어라.",
              "",
              "샛별 지자 종다리 떴다 호미 메고 사립 나니",
              "긴 수풀 찬이슬에 베잠방이 다 젖겠다.",
              "아이야 시절 좋을세면 옷이 젖다 관계하랴.",
            ],
          },
        ],
      },
      {
        page: "내가 믿는 문구 몇 개",
        title: "내가 믿는 문구 몇 개", // A Few Sayings I Believe In; undated (諸家의 연애관, a symposium on love)
        revid: 310154,
        drop: ["── 諸家[제가]의 연애관 ──"],
        keepGlosses: [["이(利)", 1]], // 감천이 반드시 이(利)되는 'does good' (bare, 이 reads as 'this')
      },
      {
        page: "유행",
        title: "유행", // Fashion; undated
        revid: 120346,
        parts: true,
        keepGlosses: [["여(勵)", 1]], // 충실하기를 여(勵)한다 'urges' (bare, 여한다 is opaque)
      },
      {
        page: "병상예어",
        title: "병상예어", // Art Talk from a Sickbed; 1926.8
        revid: 300567,
        // The Motoring Craze, The Moon and the Stars, Eom Bok-dong (the cycling champion), First Under Heaven
        parts: ["자동차 도락", "달과 별", "천하제일 엄복동"],
        errata: [
          ["엄복동 ⎯─ 자전거 잘 탄다는 ⎯─ 이라고", "엄복동 ―― 자전거 잘 탄다는 ―― 이라고"],
          // A typesetter's space before the question mark (both editions; the only one in the book).
          ["욕을 해 ?』", "욕을 해?』"],
          // The editor's reading of 繹 (역, as in 絡繹不絶 'an unbroken stream'), confirmed by the Hanja
          // the page itself gives; the OKHC copy shares the misreading.
          ["낙택부절(絡繹不絶)", "낙역부절(絡繹不絶)"],
        ],
      },
    ],
  },
  {
    title: "현진건 수필",
    essays: [
      {
        page: "6호 잡기",
        title: "6호 잡기", // Notes in Small Type; 《백조》 1922.5
        revid: 190934,
        errata: [spaced("유감천만이다.|「몽롱한 기억」")],
      },
      {
        page: "이러쿵 저러쿵",
        title: "이러쿵저러쿵", // This and That; 1924.2 (the OKHC copy's heading, the one-word adverb)
        revid: 116696,
        drop: ["이러쿵 저러쿵"],
        errata: [
          ["남들을 상에도 창피한", "남 들을 상에도 창피한"], // OKHC: 남 들을 'for others to hear'
          ["그 까닭으 우리같은", "그 까닭은 우리같은"], // OKHC: 까닭은
          ["몰의를 일으킨", "물의를 일으킨"], // 物議
          ["어떤 작품은 일어보면", "어떤 작품은 읽어보면"], // OKHC: 읽어보면
          ["어떠헤 설명해야", "어떻게 설명해야"], // OKHC: 어떻게
          ["입센의 근대국", "입센의 근대극"],
          ["귀한 오느랄에는", "귀한 오늘날에는"],
          ["기고만장에서 어르딱딱거리며", "기고만장해서 어르딱딱거리며"], // OKHC
          ["철학자의 風度가 있거나와", "철학자의 風度가 있거니와"], // OKHC
          ["대략만 따먼 이러하다", "대략만 따면 이러하다"], // OKHC
          ["턱없는 빈저어림과", "턱없는 빈정거림과"], // OKHC
          ["어느결에니 헌책전의", "어느결엔지 헌책전의"], // OKHC: 어느 결엔지
          ["이름이라도 저하는 이는", "이름이라도 전하는 이는"], // OKHC: 전(傳)하는
          ["錦繡文章이 천수만세를", "錦繡文章이 천추만세를"], // OKHC: 천추만세 (千秋萬歲)
          // OKHC: 청백 (淸白, 'clean-handed'), the virtue the next sentences picture (皓月, 玉壺의 氷心).
          ["순결하고 창백하다.", "순결하고 청백하다."],
        ],
      },
      {
        page: "설 때의 유쾌와 낳을 때의 고통",
        title: "설 때의 유쾌와 낳을 때의 고통", // The Joy of Conceiving and the Pain of Giving Birth; 《조선문단》 1925.5
        revid: 386834,
        errata: [["각가 다른 성격으로", "각각 다른 성격으로"]], // OKHC: 각각
      },
      {
        page: "고도 순례 ― 경주",
        title: "고도 순례 ― 경주", // A Pilgrimage to the Old Capital: Gyeongju; 〈동아일보〉 1929.7.18–8.19
        revid: 190932,
        // The 51 subheads become section breaks (no passage crosses one) and are not text.
        templates: { larger: (t) => `\n\n== ${t.positional[0]} ==\n\n` },
        subheads: true,
        wrap: "repair",
        wikiErrata: [
          // Two Hanja quotations, each with an editor's Hangul reading on its own line (in the OKHC copy
          // too; the second misreads 冬十二月 as 동십일월): the author's Hanja stay, inline, and the
          // reading goes, as in 추등잡필.
          [
            "<poem>長尺有九寸其聲淸亮俗云東海龍所獻歷代傳寶之\n[장척유구촌기성청량속운동해룡소헌력대전보지]</poem>\n라 하였으니",
            "長尺有九寸其聲淸亮俗云東海龍所獻歷代傳寶之라 하였으니",
          ],
          [
            "<poem>智證王六年冬十二月 始命有司藏氷\n[지증왕육년동십일월 시명유사장빙]</poem>\n이라 하였으니",
            "智證王六年冬十二月 始命有司藏氷이라 하였으니",
          ],
        ],
        // Unwrapped sections of the page where Wikisource lost a space.
        errata: [spaced("선뜻 벽을|떠나서"), spaced("것처럼, 나는|그 팔뚝을")],
        verse: [
          { lines: ["끼치신 좋은 보배 볼수록에 고개숙다", "솜씨도 놀랍고야 맨들어도 의젓하다", "뒷사람 이을이 없으니 그를 슬퍼 하노라"] },
          {
            // 시조 2수, run together as on the page (no blank line): one passage with its lead-in.
            lines: [
              "청학백학 나래 속에 춤소매가 어지럽고", "옥수에 금잔 날아 달그림자 깨쳤나니", "어찌타 파립어옹만 긴 낚시를 드리웠노",
              "어여쁜 궁녀들은 연꽃 위에 피어나고", "청풍에 노래 뜨니 풍류성사 어제런 듯", "수면도 옛일을 그려 수멸수멸 울더라",
            ],
          },
          {
            // Four sijo run together as on the page, two on 박제상 and two on his wife: a passage for each
            // pair, since twelve lines make too tall a card.
            split: 6,
            lines: [
              "끓는 물도 차다시고 모진 매도 달다시네", "살을 씹는 쇠사슬도 헌 새끼만 여기시네", "비수가 살을 오려도 태연자약하시다",
              "왼 몸에 불이 붙어 지글지글 타오르되", "웃음 띤 화한 얼굴 봄바람이 넘노는 듯", "이 몸이 연기 되거든 고국으로 날려라",
              "동해에 배 떠나니 가신 님을 어이하리", "속절없는 피눈물에 잦아지니 목숨이라", "사후에 넋이 곧 있으면 님의 뒤를 따르리라",
              "치술령 빼난 봉을 묻어 넘은 이 빗발아", "열녀의 남은 한을 이제도 실었느냐", "나그네 소매 젖으니 눈물인가 하노라",
            ],
          },
        ],
      },
    ],
  },
  {
    title: "이효석 수필",
    essays: [
      {
        page: "여인",
        title: "여인(旅人)", // The Traveller; 매일신보 1925.1
        revid: 263095,
        bareGlosses: 7,
        // Typed dashes (무서운--사람의, 오---춥고, ---무거운 보조로; the same in the OKHC copy) as the ――
        // of the other 1925–26 pages (외삼촌댁――거진 오십이나 되는――은).
        dashes: [[/-{2,3}/g, "――", 6]],
      },
      {
        page: "나는 말 못했다",
        title: "나는 말 못했다", // I Could Not Speak; 매일신보 1925.9.13
        revid: 263096,
        bareGlosses: 6,
        // 嘲 'mockery' (bare, 조 is opaque): kept, bracketed like every other gloss.
        keepGlosses: [["조(嘲)", 1]],
        errata: [
          ["그 조嘲의 과녁이", "그 조(嘲)의 과녁이"],
          // Typing slips into Old Hangul jamo inside modern words.
          ["눈ᄊᅠᆸ이", "눈썹이"],
          ["ᄊᆞ인 살풍경", "싸인 살풍경"],
          ["말질이 뭐야, 응?‘", "말질이 뭐야, 응?”"],
        ],
      },
      {
        page: "달의 파란 우숨",
        // The page's header and the OKHC copy's heading (the text writes 웃음 throughout).
        title: "달의 파란 웃음", // The Moon's Blue Smile; 매일신보 1926.1.1
        revid: 263097,
        bareGlosses: 10,
      },
      {
        page: "노인의 죽엄",
        title: "노인의 죽음", // An Old Man's Death; 매일신보 1926.2.14 (the OKHC copy's heading, in the text's spelling)
        revid: 263098,
        bareGlosses: 4,
        errata: [
          ["그러나 짧은 밥이 점점 깊어", "그러나 짧은 밤이 점점 깊어"], // the night deepens
          ["피로를 아주 일ㅈ어버린듯한", "피로를 아주 잊어버린듯한"], // a broken syllable
        ],
      },
      {
        page: "「깨뜨려지는 홍등」의 평을 읽고",
        // As the essay names its story (졸작 「깨트려지는 홍등」은), the page's header and the OKHC copy.
        title: "「깨트려지는 홍등」의 평을 읽고", // On Reading a Review of 'Red Lanterns Smashed'; 중외일보 1930.4.23–24
        revid: 263103,
        drop: ["깨트려지는 홍등의 평을 읽고", "─ 작가로서 일언"],
      },
      {
        page: "이등변삼각형의 경우",
        title: "이등변삼각형의 경우", // The Case of the Isosceles Triangle; 월간매신 1934.9
        revid: 263083,
        errata: [
          ["쓰야고는 말괄량이같이", "쓰야꼬는 말괄량이같이"],
          ["비삠을 하지 하지 않을", "비삠을 하지 않을"],
          ["끝가지 변함없이", "끝까지 변함없이"],
        ],
      },
      {
        page: "내가 꾸미는 여인",
        title: "내가 꾸미는 여인", // The Woman I Would Fashion; 조광 1936.2
        revid: 263069,
        drop: ["─ 순진한 정미(情味)를 느끼게 하는 ‘쁘량슈’ 급의 여인"],
      },
      {
        page: "동해의 여인",
        title: "동해의 여인", // A Beauty of the East Coast; 신동아 1936.6
        revid: 263068,
        // The surnames 權 and 皮 (bare, ‘피’ reads as 'blood').
        keepGlosses: [
          ["권(權)", 1],
          ["피(皮)", 1],
        ],
      },
      {
        page: "마음에 남는 풍경",
        title: "마음에 남는 풍경", // A Scene That Stays with Me; 1937.5
        revid: 120324,
        errata: [
          // OKHC: 하아얀 백양 나무 (the trees the essay is about; the transcription lost 백양)
          ["하이얀(白楊) 나무의 자태", "하이얀 백양(白楊) 나무의 자태"],
          // A clause the transcription skipped (OKHC): "…간수는 바로 그의 곁에 있었다. 원체 구르는 수레는
          // 빠른지라 꼬꾸라진 그는 미처 일어나지도…" (in the page's own spelling, 고꾸라진)
          ["간수는 바로 그의 미처 일어나지도", "간수는 바로 그의 곁에 있었다. 원체 구르는 수레는 빠른지라 고꾸라진 그는 미처 일어나지도"],
          ["어찌된 서술엔지 별안간", "어찌된 서슬엔지 별안간"], // OKHC (and the page's own 서슬엔지 later)
        ],
      },
      {
        page: "스크린의 여왕에게 보내는 편지",
        title: "스크린의 여왕에게 보내는 편지", // A Letter to the Queen of the Screen; 조광 1938.9
        revid: 310923,
        errata: [spaced("망칙한 한 장이|있다."), ["파리의 감상의 에술적 표현", "파리의 감상의 예술적 표현"]],
      },
      {
        page: "낙엽을 태우면서",
        title: "낙엽을 태우면서", // Burning Fallen Leaves; 조선문학독본 1938.12
        revid: 264425,
        dashes: [[/ - /g, " ― ", 3]], // 낙엽의 재를 - 죽어버린 꿈의 시체를 -; 물과 불과 - (OKHC: 물과 불과 ―)
        // Slips into other words, each giving nonsense in its sentence (OKHC has the essay's familiar wording).
        errata: [
          ["꿈을 매이기에는", "꿈을 배이기에는"],
          ["화단의 뒷바라지를 깊게", "화단의 뒷자리를 깊게"],
          ["감사의 마음을 비친다.", "감사의 마음을 바친다."],
          ["숯불은 이글이글 되어야", "숯불은 이글이글 피어야"],
          ["커피의 낱을 찧어", "커피의 낟을 찧어"],
          ["색전기도 장식할", "색전기로 장식할"],
        ],
      },
      {
        page: "강의 유혹",
        title: "강의 유혹", // The Lure of the River; 조선일보 1939
        revid: 263132,
        drop: ["강의 유혹", "─ 5월의 불만…(하)"],
      },
      {
        page: "이성 간의 우정",
        title: "이성 간의 우정", // Friendship Between the Sexes; 여성 1940.2
        revid: 263133,
        drop: ["이성 간의 우정", "─ 와일드의 여드름 청년"],
      },
    ],
  },
  {
    title: "김유정 수필",
    essays: [
      {
        page: "잎이 푸르러 가시던 님이",
        title: "잎이 푸르러 가시던 님이", // My Love Who Left When the Leaves Were Green; 1935
        revid: 115704,
        bareGlosses: 3,
        // The same song comes back at the end as 백설이 흩날려도.
        errata: [["백석이 흩날려도 아니오시네", "백설이 흩날려도 아니오시네"]],
        verse: [
          { lines: ["잎이 푸르러 가시던 님이", "백설이 흩날려도 아니오시네"] },
          { lines: ["잘 살고 못살긴 내 분복이요", "하이칼라 서방님만 얻어주게유"] },
          { lines: ["잎이 푸르러 가시던 님", "백설이 흩날려도 아니오시네"] },
        ],
      },
      {
        page: "조선의 집시-들병이 철학",
        title: "조선의 집시 ― 들병이 철학", // The Gypsies of Korea: A Philosophy of the Deulbyeongi; 매일신보 1935.10
        revid: 324235,
        errata: [["“머릴 깍가야 할텐데-“", "“머릴 깍가야 할텐데-”"]],
      },
      {
        page: "나와 귀뚜라미",
        title: "나와 귀뚜라미", // Me and the Cricket; 조광 1935
        revid: 186456,
        readings: true,
        drop: ["나와 귀뚜람이"],
        wikiErrata: [["穩々[온온]히지고", "온온히지고"]],
      },
      {
        page: "오월의 산골짜기",
        title: "오월의 산골짜기", // A Mountain Valley in May; 조광 1936
        revid: 186454,
        readings: true,
        drop: ["오월의 산골작이"],
        errata: [["무슨 명절이\n나처럼", "무슨 명절이나처럼"]], // a wrap inside a word
      },
      {
        page: "어떠한 부인을 맞이할까",
        title: "어떠한 부인을 맞이할까", // What Kind of Wife Should I Take?; 1936
        revid: 328292,
        verse: [{ lines: ["이몸이 죽어저서 무엇이 될고하니", "봉래산 제일봉에 낙낙장송 되어다가", "백설이 만건곤할제 독야청청하리라"] }],
      },
      {
        page: "전차가 희극을 낳아",
        title: "전차가 희극을 낳아", // The Streetcar Makes a Comedy; 조광 1936.6
        revid: 186455,
        readings: true,
        drop: ["전차가 희극을 낳어"],
        wikiErrata: [
          ["압축 壓縮[ ]되였든", "壓縮[압축]되였든"], // a pair whose reading was typed in front of it
          ["끊어지々[지지] 않었지요", "끊어지지 않었지요"],
        ],
        errata: [
          // Wraps inside words.
          ["극히 육감적이\n다.", "극히 육감적이다."],
          ["손님이 많은때\n라면", "손님이 많은때라면"],
          ["구식이려\n니와", "구식이려니와"],
        ],
      },
      {
        page: "길-아무도 모를 내 비밀",
        title: "길 ― 아무도 모를 내 비밀", // The Way: A Secret No One Knows; 1936
        revid: 328293,
      },
      {
        page: "행복을 등진 정열",
        title: "행복을 등진 정열", // Passion with Its Back to Happiness; 1936
        revid: 328294,
      },
      {
        page: "밤이 조금만 짧았다면",
        title: "밤이 조금만 짧았다면", // If Only the Night Were a Little Shorter; 조광 1936
        revid: 328302,
        // From the friend's letter on, the page is a modernised edition: restored to the 1936 wording.
        tail: { from: "金兄께", hash: "c57414430f0c", text: NIGHT_TAIL },
        // The letter's salutation and first line keep their own lines (as in the OKHC copy).
        verse: [{ lines: ["김형께", "심히 놀랍습니다."] }],
        // Slips confirmed by the OKHC copy (時間[시간], 밝아진 時計板 …).
        errata: [
          ["내던졌던 로-드안락을", "내던졌던 로-드안약을"], // OKHC: 로 ─ 드 眼藥[안약]을 (Rohto eye drops)
          ["불구하고, 그댈 들어누운채", "불구하고, 그대로 들어누운채"], // OKHC
          ["이르 꽉 깨물고는", "이를 꽉 깨물고는"],
          ["밝아지 시계판에서", "밝아진 시계판에서"],
          ["그 새간의 위협이", "그 시간의 위협이"],
          ["생가하야보니", "생각하야보니"],
          ["이 사간을 보낼수", "이 시간을 보낼수"],
          ["가벼히 숨을 돌라어본다", "가벼히 숨을 돌리어본다"],
          ["비열한 자신을 열러보다", "비열한 자신을 얼러보다"],
        ],
      },
      {
        page: "강원도 여성",
        title: "강원도 여성", // The Women of Gangwon Province; 1937.1
        revid: 328295,
        verse: [
          {
            lines: [
              "아리랑 아리랑 아라리요",
              "아리랑 띠어라 노다가게",
              "강원도 금강산 일만이천봉,",
              "팔만구암자, 재재봉봉에",
              "아들 딸 날라고 백일기도두 말게우,",
              "타관객리 나슨 손님을 괄세두마라.",
            ],
          },
          { lines: ["논밭전토 쓸만한건 기름방울이 두둥실,", "게집애 쓸만한건 직조간만 간다네."] },
          { lines: ["아주까리 동백아 흐내지마라", "산골의 큰 애기 떼난봉난다"] },
          {
            lines: [
              "네팔짜나 내팔짜나 잘먹구 잘입구 소라반자 미다지 각장장판 샛별같은 놋요강 온앙금침 잔모벼개에 깔구덮구 잠자기는 삶은 개다리 뒤틀리듯 뒤틀렸으니, 웅틀붕틀 멍석자리에 깊은 정이나 드리세-",
            ],
          },
        ],
      },
      {
        page: "병상영춘기",
        title: "병상영춘기", // Greeting Spring from a Sickbed; 1937.2
        revid: 328296,
        errata: [
          ["구름 한점업네-“", "구름 한점업네-”"],
          ["“재-약 좀-“", "“재-약 좀-”"],
          ["ㄷ서요-“", "ㄷ서요-”"],
        ],
      },
      {
        page: "네가 봄이런가",
        title: "네가 봄이런가", // Are You Spring?; 1937.4
        revid: 186366,
      },
    ],
  },
  {
    title: "이상 수필",
    essays: [
      {
        page: "혈서삼태",
        title: "혈서삼태", // Three Letters in Blood; 〈신여성〉 1934.6
        revid: 221336,
        // Oscar Wilde, Counterfeit Sensuality, Mr Hyde, The Sentiments of an Evil Spirit, The Third Letter in Blood
        parts: ["오스카 와일드", "관능 위조", "하이드 씨", "악령의 감상", "혈서기삼"],
        keepGlosses: [["Y자(子)", 1]], // Y子, a woman's name (Y-ko), not the letter Y
        // Wikisource gives part 2's first ten paragraphs twice (the OKHC copy has them once).
        dedupe: "생활에 면허가 없는 욱의 눈에 매춘부와 성모의 구별은 어려웠다.",
      },
      {
        page: "산책의 가을",
        title: "산책의 가을", // Autumn on a Stroll; 〈신동아〉 1934.10
        revid: 221375,
        // 童孩 'children' (bare, 동해 reads as the East Sea); 寂 'deserted'; 左/右 'left'/'right'.
        keepGlosses: [
          ["동해(童孩)", 1],
          ["적(寂)", 1],
          ["좌(左)", 2],
          ["우(右)", 1],
        ],
        // The transcription joined these line wraps without a space (the OKHC copy breaks the line there).
        errata: [
          "발라 놓은|레테르의", "즐거움밖에는|없는 법이니", "그림자나 조용히|보존하고", "바른 살갗이|찾을 길", "상자 속에는|물건보다도",
          "사진의 간줄간줄한|소녀", "복숭아의 향훈에|복숭아에", "밥 먹을|때도", "그들의 서술은|우(右)다", "직장 밖에 있는|조건인",
          "죄다 회충이다.|그래서", "배 아픈 것을|잊어버린다", "또 계절의 웬|계절 위조", "소름끼치며|땀 흘린다",
        ].map(spaced),
      },
      {
        page: "산촌여정",
        title: "산촌여정", // Lingering Sentiments of a Mountain Village; 산촌여정(山村餘情), 〈매일신보〉 1935.9.27–10.11
        revid: 221339,
        parts: true,
        // The dashes, a full-width hyphen-minus in both editions (자리물 － 심해처럼, 편전지(便箋紙)－ 스크린이,
        // 여인들－‘넥타이’), spaced on both sides as the OKHC copy's line breaks mostly have them.
        dashes: [[/[ \t]*－[ \t]*/g, " ― ", 14]],
        // 「인(人)의 도(道)」 (幸田露伴's 人の道, 'The Way of Man') and 노방의 인(人) 'a passer-by': bare, 인 and
        // 도 are opaque.
        keepGlosses: [
          ["인(人)", 2],
          ["도(道)", 1],
        ],
        // The transcription joined this line wrap without a space (the OKHC copy breaks the line there).
        errata: [spaced("참신하다는 여성들을|연상하여 봅니다")],
      },
      {
        page: "서망율도",
        title: "서망율도", // Looking West to Yuldo; 〈조광〉 1936.3
        revid: 221340,
        keepGlosses: [["도(度)", 1]], // 도(度) 없는 안경알 'plain lenses' (bare, 도 reads as 'also')
        errata: [
          ["죄수들이 죄토를 헐어낸다", "죄수들이 적토를 헐어낸다"], // OKHC: 적토
          ["갯가에서 한 짐 목로를", "갯가에서 한 집 목로를"], // OKHC: 한 집
        ],
        verse: [
          { lines: ["향방의 풍토는 모발 같아", "건드리면 새빨개진다"] },
          {
            // Two short poems with a line of prose between them, each set apart by blank lines on the page.
            lines: [
              "향방의 풍토는", "모발 같아", "건드리면", "새빨개진다", "", "그러고 나서는,", "", "혈족이 저물도록", "내 아픈 데가 닿아서",
              "부드러운 구두 속에서도", "일마다 아리다",
            ],
          },
        ],
      },
      {
        page: "조춘점묘",
        title: "조춘점묘", // Sketches of Early Spring; 〈매일신보〉 1936.3
        revid: 401067,
        // A Fire Without Insurance, The Girl Who Cut Off Her Finger, Transmigration in This Life, On an Empty Lot,
        // The Heart of the City, A Mania for Antiques, A Procession of Young Hearts
        parts: ["보험 없는 화재", "단지한 처녀", "차생윤회", "공지에서", "도회의 인심", "골동벽", "동심행렬"],
        keepGlosses: [
          ["답(沓)", 1], // 沓 'paddy field' (bare, 답 reads as 'answer')
          ["연(聯)", 1], // 소름이 연(聯) 쫙 'in a row' (bare, 연 reads as 'kite' or 'year')
          ["역(亦)", 2], // 亦 'also' (bare, 역 reads as 'station')
        ],
        errata: [
          // Misread syllables (OKHC: 극악, 인가, 두 다리를, 유(類)의; the first two also by the Hanja).
          ["어떤 국악(極惡)의 범죄", "어떤 극악(極惡)의 범죄"],
          ["골목 한편 안가(人家) 담벼락", "골목 한편 인가(人家) 담벼락"],
          ["그러나 구 다리를 뻗고", "그러나 두 다리를 뻗고"],
          ["벙어리 같은 유희, 그야말로", "벙어리 같은 유(類)의, 그야말로"],
          // Keyboard slips (the OKHC copy has the plain words).
          ["뭐 이따ㅣ위 나부랭이가", "뭐 이따위 나부랭이가"],
          ["시대와 생활ㅇ 시스템의", "시대와 생활 시스템의"], // OKHC: 생활 시스템의
          ["적지ㅏ 않은 공지가", "적지 않은 공지가"],
          ["공지가 없ㄴ은 이 세상에", "공지가 없는 이 세상에"],
          ["애 어머니 지방ㄹ분을", "애 어머니 지방분을"],
          ["고고학적 의ㅡ이에서", "고고학적 의의에서"],
          ["속은 사람ㄴ이 또 속이고", "속은 사람이 또 속이고"],
          ["서야 할 계제에ㅡ 돈", "서야 할 계제에― 돈"],
          ["거기 따른 s, 역시", "거기 따르는 역시"], // OKHC: 따르는 역시
          // Typing slips (the OKHC copy has the plain words).
          ["놓고 보나까 뜻밖에", "놓고 보니까 뜻밖에"],
          ["하릴없이 까치다.", "하릴없이 깝친다."],
          ["기명(器皿)을 끓어내느라고", "기명(器皿)을 끌어내느라고"],
          ["복잘질들을", "복닥질들을"],
          ["타려나 보가.", "타려나 보다."],
          ["임종(臨終)에 완손", "임종(臨終)에 왼손"],
          ["사뭇 삭도(食刀)로다", "사뭇 식도(食刀)로다"],
          ["프로그램으로 제어 보아도", "프로그램으로 재어 보아도"],
          ["각설이때체", "각설이떼체"],
          ["가르쳐 줄 수 잇을 만한", "가르쳐 줄 수 있을 만한"],
          ["크낙한 술픔이", "크낙한 슬픔이"],
          ["어느 신문 시회면", "어느 신문 사회면"],
          ["기다릴 것이다., 의아", "기다릴 것이다. 의아"],
          ["있다면, 자상은 그야말로", "있다면, 지상은 그야말로"],
          ["역연히 자상에 있다는", "역연히 지상에 있다는"],
          ["아니 제판소도", "아니 재판소도"],
          ["격별한 땅이나", "각별한 땅이나"],
          ["놀아야 h할 연못", "놀아야 할 연못"],
          ["금잉어 공지가", "금잉어 꽁지가"],
          ["이치대로 하자면,m 우리는", "이치대로 하자면, 우리는"],
          ["묵허(黙許)해 주나까", "묵허(黙許)해 주니까"],
          ["탄로가 날고 해서", "탄로가 나고 해서"],
          ["작라(昨夏)", "작하(昨夏)"],
          ["사금파리 조작이", "사금파리 조각이"],
          ["혀로 핧고", "혀로 핥고"],
          ["아름다운 삼정은", "아름다운 심정은"],
          ["그윽한 행수(鄕愁)", "그윽한 향수(鄕愁)"],
          ["소멸(消滅)활 뿐", "소멸(消滅)할 뿐"],
          ["같은 시대 갓,", "같은 시대 것,"],
          ["모씨는 하우 이런", "모씨는 하루 이런"],
          ["고가(高價)애 샀다가", "고가(高價)에 샀다가"],
          ["성공미당(成功美談)", "성공미담(成功美談)"],
          ["분들엑서 위(僞)졸―랑은", "분들에게 위조이걸랑은"],
          ["훨신 무서운", "훨씬 무서운"],
          ["경편우누동화(輕便運動靴)", "경편운동화(輕便運動靴)"],
          ["금태안경", "금테안경"],
          ["사용화여 오히려", "사용하여 오히려"],
          ["예의(銳意)( 학동들의", "예의(銳意) 학동들의"],
          // Quotation marks turned the wrong way.
          ["'네 놈이 어디 나 같은 인간이 될 수 있나 해 보아라.‘ 하는", "‘네 놈이 어디 나 같은 인간이 될 수 있나 해 보아라.’ 하는"],
          ["’저게 겨우내 안 죽고 또 살앗‘’ 하는", "‘저게 겨우내 안 죽고 또 살앗’ 하는"],
        ],
      },
      {
        page: "시와 소설 편집후기",
        title: "『시와 소설』 편집후기", // Afterword to 'Poetry and Fiction'; 〈시와 소설〉 1936.3 (the magazine's title bracketed)
        revid: 221341,
        jamoDash: true, // '설영(雪英)'ㅡ 장래
      },
      {
        page: "여상 사제",
        title: "여상 사제", // Four Portraits of Women; 『조선일보』 1936.4 (the 1936 spelling, 사이시옷 ㅅ and all)
        revid: 248553,
        playable: { allowJamo: /이렇ㄴ/g }, // the author's spelling of 이런 before 處女
        // 乃 is the Korean IME's first Hanja for 내: the word is 겨울내 'all winter' (the OKHC edition reads
        // 겨우내 목초 내가), and the same phrase spells the next 내 in Hangul (牧草ㅅ내가).
        errata: [["겨을ㅅ乃 牧草ㅅ내가", "겨을ㅅ내 牧草ㅅ내가"]],
      },
      {
        page: "약수 (이상)",
        title: "약수", // Mineral Water; 〈중앙〉 1936.7
        revid: 221342,
        errata: [
          ["악발골", "악박골", 2], // the spring at 악박골 (OKHC)
          ["백부는 공연히 약물을", "백모는 공연히 약물을"], // the uncle has died; his widow regrets (OKHC)
          ["퍼먹고 급기해 하여 배탈이", "퍼먹고 급기야 체하여 배탈이"], // OKHC
        ],
      },
      {
        page: "EPIGRAM",
        // In Hangul, as the OKHC 한국저작권위원회 copy titles it (〈여성〉 printed EPIGRAM).
        title: "에피그램", // Epigram; 〈여성〉 1936.8
        revid: 221343,
      },
      {
        page: "아름다운 조선말",
        title: "아름다운 조선말", // Beautiful Korean Words; 〈중앙〉 1936.9
        revid: 221344,
      },
      {
        page: "행복 (이상)",
        title: "행복", // Happiness; 〈여성〉 1936.10
        revid: 221345,
        errata: [
          ["축은 모래와", "축인 모래와"], // OKHC
          ["남자에게 있어어도", "남자에게 있어서도"],
          ["빗소리가 내 낙태를", "빗소리가 내 나태를"], // OKHC: 나태
        ],
      },
      {
        page: "가을의 탐승처",
        title: "가을의 탐승처", // An Autumn Excursion Spot; 〈조광〉 1936.10
        revid: 291650,
        keepGlosses: [["연이(然而)", 1]], // 然而 'and yet' (bare, 연이 reads as a name or 'kite')
      },
      {
        page: "추등잡필",
        title: "추등잡필", // Miscellany by an Autumn Lamp; 〈매일신보〉 1936.10.14–28
        revid: 221346,
        // A Chuseok Episode, Sightseeing, Courtesy, Contribution, A Blunder
        parts: ["추석삽화", "구경", "예의", "기여", "실수"],
        errata: [
          ["깨뜨림이 지극힌 큰", "깨뜨림이 지극히 큰"], // OKHC
          ["누구나 적든 많은 문화를", "누구나 적든 많든 문화를"], // OKHC
          ["생활에 건물 제조를 어떻게", "생활에 건물 구조를 어떻게"], // OKHC
          ["본연의 발로가 아니고, 다름없는", "본연의 발로와 다름없는"], // OKHC
          // Mencius, 仰不愧於天 俯不怍於人, as OKHC gives it (the page garbles the second half, Hanja and all).
          ["앙불괴어천 부천쾌어인(仰不愧於天 俯天快於人)", "앙불괴어천 부불작어인(仰不愧於天 俯不怍於人)"],
          // The editors' Hangul readings after each line of the epitaph (in both editions) go, like
          // 고도 순례's.
          ["(공렴정직 신의우독)", ""],
          ["(금란결계 시동우락)", ""],
          ["(중세최절 사우함통)", ""],
          ["(한산편석 이표애정)", ""],
        ],
        // The epitaph the author wrote for his uncle's tombstone.
        verse: [{ lines: ["公廉正直 信義友篤", "金蘭結契 矢同憂樂", "中世摧折 士友咸慟", "寒山片石 以表哀情"] }],
      },
      {
        page: "19세기식",
        title: "19세기식", // Nineteenth-Century Style; 〈삼사문학〉 1937.4
        revid: 369829,
        parts: ["정조", "비밀", "이유", "악덕"], // Chastity, Secrets, Reasons, Vice
        headings: ["정조(貞操)", "비밀", "이유", "악덕(惡德)"], // set as plain lines on Wikisource
        errata: [
          ["‘저를 용서할 수는 없었습니까.\" 한다.", "‘저를 용서할 수는 없었습니까.’ 한다."],
          ["한 번도 ’용서‘라는 것을", "한 번도 ‘용서’라는 것을"],
          ["“될 수 있으면, 그것이 간음은 아니라는 결론이 나도록‘", "‘될 수 있으면, 그것이 간음은 아니라는 결론이 나도록’"],
          ["최대의 악적이다.", "최대의 악덕이다."], // OKHC: 악덕
          ["맛을 들인 게집은", "맛을 들인 계집은"],
          ["실로 첫 번 때 보지", "실로 첫 번째 보지"], // OKHC
        ],
      },
      {
        page: "권태",
        title: "권태", // Ennui; 〈조선일보〉 1937.5.4–11
        revid: 387146,
        parts: true,
        errata: [
          ["허더허덕하도록", "허덕허덕하도록"], // OKHC
          ["희망이 있던가 가을에", "희망이 있던가? 가을에"], // OKHC
          ["놓는다. 서방의 조카는 하품을", "놓는다. 최서방의 조카는 하품을"], // OKHC
          ["열 번 내리 이기는 는 장난이란", "열 번 내리 이기는 장난이란"],
          ["역설적으로 향략하는", "역설적으로 향락하는"],
          ["내 생면에 위해를", "내 생명에 위해를"],
          ["도적맞기 수운 위험한", "도적맞기 쉬운 위험한"], // OKHC: 쉬운
          ["또 있으까?", "또 있을까?"],
          ["그저 들었을 분이다", "그저 들었을 뿐이다"],
          ["똑같은 짓을 반복하다.", "똑같은 짓을 반복한다."], // OKHC
          ["그리하여, 망상할 때보다도", "그리하여, 망쇄할 때보다도"], // OKHC: 망쇄(忙殺) 'being rushed off one's feet'
          ["아마 이집 부인 아주머니가", "아마 이집 주인 아주머니가"], // OKHC (the 주인집 of the next passages)
          ["호박 넝쿨의 뿌리 돌친 데를", "호박 넝쿨의 뿌리 돋친 데를"], // OKHC
          ["툇마루에 걸터앉았다니까,", "툇마루에 걸터앉았자니까,"], // OKHC
        ],
      },
      {
        page: "슬픈 이야기 (이상)",
        title: "슬픈 이야기", // A Sad Story; 〈조광〉 1937.6
        revid: 291010,
        drop: ["― 어떤 두 주일 동안"], // the subtitle
        errata: [
          // The author's words where the transcription modernised them (OKHC).
          ["거기서 시냇물을 따라", "게서 시냇물을 따라"],
          ["사진을 찍던 나무 다리가", "사진을 찍던 목교(木橋)가"],
          ["나는 거기까지는 가지 않고 의자처럼 생긴 어느 나무 토막에 앉아서", "나는 게까지는 가지 않고 걸상처럼 생긴 어느 나무 토막에 가 앉아서"],
          ["거꾸로 물속에 비쳤습니다.", "거꾸로 물속에 가 비쳤습니다."],
          ["백주(白晝, 대낮)를", "백주(白晝)를"],
          ["땅으로 치면 메마른 불모지 같은 셈일 테니까.", "땅으로 치면 토박한 불모지 셈일 게니까."],
          ["너절한 행색입니다.", "주접이 들었습니다."],
          ["다 윤기가 없습니다.", "다 윤택이 없습니다."],
          ["모양으로 우중충합니다.", "모양으로 구중중합니다."],
          ["그들이 어지간히 가엾고", "그네들이 여간 가엾고"],
          ["그냥 없이 하면서 나는 망하려", "그냥 없이 하고 모체 나는 망하려"],
          ["좋은 담배를 피우고어떤 별은", "좋은 궐련을 피우고 어떤 별은"],
          ["체(滯)한 채그러렵니다 이 여인은 . 내 마음의", "체(滯)한 채 그러렵니다. 이 여인은 내 마음의"],
          ["실감개 같지…….자 안녕히 계십시오 “ , .” 골목은", "실감개 같지……. “자, 안녕히 계십시오.” 골목은"],
          ["당신은 초콜릿이나", "당신을랑 초콜릿이나"],
          ["여보 서럽지는 않소?", "여보 섧지는 않소?"],
          ["한마디 하시구려 하늘은 차고 . 땅은", "한마디 하시구려. 하늘은 차고 땅은"],
          // Line wraps the transcription joined without a space (the OKHC copy breaks the line there).
          ...[
            "헝클어진|채 끽소리가", "쳐다보기도|하고", "기념촬영을 하는 패도|있나", "끔벅하는 이들도|있나", "다 꺼버렸습니다.|그때",
            "모두들|일찍 돌아가시라", "보기 좋습니다.|에나멜", "꽈리 부는|소리처럼", "텅 빈 것 같고|군데군데", "어둡고 답답한|하늘",
            "헤어져 있습니다.|무슨 일이", "친정이|없는 까닭", "절을 해본 일도|없습니다", "못을|박으셨습니다", "뚝심도|없습니다",
            "무슨 생각을|그렇게", "몰래|다 내다", "파문이 어지럽습니다.|고무신", "경성|근방에서는", "서 있는 채입니다.|나는",
            "저런 얼굴에……|그러나", "그렇건만 이|여인의", "부분들도 이|모체의", "손가락|하나 대지", "오늘이|11월",
            "그리로|웃음이", "악보처럼 생긴|글자로", "같이 죽어|드리기로", "좋아하는 노래를|생각하고", "있다니 정말|불을",
            "물이 뚝뚝 떨어집니다.|두루마기는", "아무도|보는 사람이", "우체통에|편지를", "젊은|사람은 입맛을",
            "여기저기|헤어졌습니다", "에그,|여기도", "누가 암살을|하면", "갈매기가 나네.|오늘은", "자, 탑시다.|선벽", "선벽(船壁)은|검고",
            "그러지 마우.|담배를", "못 견디겠습니다.|초저녁이", "마흔아홉 개요.|일어나요", "남은 담배에|불을", "그림 한구석에|차근차근히",
            "사인을 하였습니다.|두 주일이", "유달리|키가", "천연(遷延)되는|데에서", "동화 같은 풍경을|한없이", "그러나|사람은 하나도",
            "그렇게까지 해서라도|꼭", "빌려 주실|수는", "저당을 붙여도?”|네.", "지금 나로서는|혼자", "수양이 못 되었습니다.|그러나",
          ].map(spaced),
        ],
      },
      {
        page: "문학과 정치",
        title: "문학과 정치", // Literature and Politics; 〈사해공론〉 1938.7
        revid: 221351,
        jamoDash: true, // 문학자ㅡ가장 유능한ㅡ의, 선ㅡ허니, 아니하리라ㅡ.
      },
      {
        page: "실낙원 (이상)",
        title: "실낙원", // Paradise Lost; 〈조광〉 1939.2
        revid: 221352,
        // The Girl, A Chapter on Kin, Paradise Lost, The Hand Mirror, Self-Portrait (A Study), The Wounded Moon.
        // The page's heading 자화상 (습작) is labelled as the OKHC copy sets it, 자화상(습작).
        parts: ["소녀", "육친의 장", "실낙원", "면경", "자화상(습작)", "월상"],
        errata: [["내 후공(鼻孔)으로", "내 비공(鼻孔)으로"]], // OKHC
        dashes: [[/만신창이 - 아마/g, "만신창이—— 아마", 1]], // the essay's own dash (그러나—— 내게, 마치 웅봉처럼——)
      },
      {
        page: "병상 이후",
        title: "병상 이후", // After the Sickbed; 〈청색지〉 1939.5
        revid: 221355,
        // The closing full stop and the author's dateline, which the transcription lost (OKHC).
        errata: [
          ["광명을 보고 있다.' 고", "광명을 보고 있다.' 고.\n\n─ 의주통(義州通) 공사장에서."],
          ["아니 하기에 저렇지. '하는 생각도", "아니 하기에 저렇지.' 하는 생각도"], // a closing mark set after the space
          ["(절어고 그에게는", "(적어도 그에게는"], // OKHC
          ["점점 더 높아 기고", "점점 더 높아 가고"], // OKHC
          ["무한히 곧센", "무한히 굳센"], // OKHC
          // Spaces inside words (OKHC: 불건강한, 오래인 양미간은 더 한층이나).
          ["몸이 불 건강한 것이", "몸이 불건강한 것이"],
          ["오래 인 양미간은 더 한 층이나", "오래인 양미간은 더 한층이나"],
          // A closing mark set after the space, and a wrap joined without one (OKHC: ‘인간’ 이, ‘인간’이,
          // ‘죽어 왔다’ 는, ‘동지’ 라는, 것으로만 자신(自信)되었다), and 시 for 씨 (OKHC: ‘○○씨!’).
          ["'인간 ' 이 되었다", "'인간' 이 되었다"],
          ["'인간 '이 되었다", "'인간'이 되었다"],
          ["'죽어 왔다 '는", "'죽어 왔다' 는"],
          ["'동지 '라는", "'동지' 라는"],
          spaced("아닌 것으로만|자신(自信)되었다"),
          ["'××시! 아무쪼록", "'××씨! 아무쪼록"],
          ["묵은 그대로 타 들어온다.", "목은 그대로 타 들어온다."], // OKHC (his throat, slaked a page later)
          spaced("몽현간(夢現間)을 왕래하고,|바른편"), // OKHC
        ],
      },
      {
        page: "동경",
        title: "동경(東京)", // Tokyo; 〈문장〉 1939.5
        revid: 221356,
      },
      {
        page: "최저낙원",
        title: "최저낙원", // The Lowest Paradise; 〈조선문학〉 1939.5
        revid: 221357,
        parts: true,
        errata: [["너는 저럴 테냐 네가 . 좋아하는", "너는 저럴 테냐. 네가 좋아하는"]], // OKHC
      },
    ],
  },
];

/** The books in order: by the date of each author's earliest essay (see the header). */
const BOOKS = ["현진건 수필", "나도향 수필", "이효석 수필", "이상 수필", "김유정 수필"].map((title) => {
  const book = BY_AUTHOR.find((b) => b.title === title);
  if (!book) throw new Error(`modern-korean-essays: no book "${title}"`);
  return book;
});
if (BOOKS.length !== BY_AUTHOR.length) throw new Error("modern-korean-essays: a book is missing from the order");

// ── Loading ───────────────────────────────────────────────────────────────────

const ALL_ESSAYS = BOOKS.flatMap((book) => book.essays);
const REVIDS = ALL_ESSAYS.map((essay) => essay.revid);

/** Every essay's pinned revision, fetched once (two cached api.php batches) and shared by the books. */
let batch;
const loadAll = (helpers) => (batch ??= wsBatch(helpers, { revids: REVIDS }, { name: BATCH_NAME }));

// ── Text ──────────────────────────────────────────────────────────────────────

const BARE_GLOSS = new RegExp(`([가-힣]+)([${HANJA}]+)`, "gu");

/** 훤조喧噪 → 훤조: the same all-Hanja gloss as 훤조(喧噪), set without brackets. Counted by the caller. */
function stripBareGlosses(text, label, counter) {
  return text.replace(BARE_GLOSS, (match, hangul, hanja) => {
    if ([...hanja].length > hangul.length) throw new Error(`${label}: "${match}" is not a reading followed by its Hanja`);
    counter.n++;
    return hangul;
  });
}

/**
 * Replaces the text from `from` to the end with `text`; `hash` pins the replaced Wikisource text, so a
 * change to the page is noticed.
 */
function replaceTail(text, { from, hash, text: replacement }, label) {
  const at = text.indexOf(from);
  if (at < 0 || text.indexOf(from, at + from.length) >= 0) throw new Error(`${label}: expected one "${from}"`);
  const old = text.slice(at);
  if (shortHash(old) !== hash) throw new Error(`${label}: the text from "${from}" changed (hash ${shortHash(old)}, expected ${hash})`);
  return text.slice(0, at) + replacement;
}

/** Counted RegExp replacements ([re (global), replacement, count]) for dashes typed as other marks. */
function retypeDashes(text, entries, label) {
  return entries.reduce((out, [re, to, count]) => {
    const found = (out.match(re) ?? []).length;
    if (!re.global || found !== count) throw new Error(`${label}: dash ${re} found ${found} time(s), expected ${count}`);
    return out.replace(re, to);
  }, text);
}

/** Removes the first of two copies of a run of paragraphs that starts at `marker`. */
function dedupe(text, marker, label) {
  const first = text.indexOf(marker);
  const second = text.indexOf(marker, first + marker.length);
  if (first < 0 || second < 0 || text.indexOf(marker, second + marker.length) >= 0) throw new Error(`${label}: expected two copies of "${marker}"`);
  return text.slice(0, first) + text.slice(second);
}

/**
 * The cleaned text of one essay: Wikisource markup gone, normalised, errata applied, with '== … =='
 * heading lines where the essay has parts (or 고도 순례 its subheads). Glosses go later, once wrapped
 * lines are joined, since a gloss may open a line (봉황대 / (鳳凰臺) in 고도 순례).
 */
function essayText(essay, page) {
  const label = essay.page;
  let wikitext = page.content;
  if (essay.wikiErrata) wikitext = applyErrata(wikitext, essay.wikiErrata, `${label} (wikitext)`);
  let text = cleanWikitext(wikitext, { templates: essay.templates });
  text = normalizeKo(text, { jamoDash: Boolean(essay.jamoDash) })
    // Half-width corner brackets and full-width Latin letters (｢몰핀｣, Ｗ카페, 영어 ‘Ｔ’ 자).
    .replace(/｢/g, "「")
    .replace(/｣/g, "」")
    .replace(/[Ａ-Ｚａ-ｚ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  if (essay.tail) text = replaceTail(text, essay.tail, label);
  if (essay.readings) text = hanjaReadingPairs(text);
  if (essay.errata) text = applyErrata(text, essay.errata, label);
  if (essay.dashes) text = retypeDashes(text, essay.dashes, label);
  if (essay.drop) text = dropLines(text, essay.drop, { label });
  if (essay.dedupe) text = dedupe(text, essay.dedupe, label);
  if (essay.headings) text = markHeadings(text, essay.headings, label);
  return text;
}

/** Turns lines that are a part's title (set as plain text) into '== … ==' heading lines. */
function markHeadings(text, headings, label) {
  let found = 0;
  const out = text
    .split("\n")
    .map((line) => (headings.includes(line.trim()) ? (found++, `== ${line.trim()} ==`) : line))
    .join("\n");
  if (found !== headings.length) throw new Error(`${label}: found ${found} of ${headings.length} part titles`);
  return out;
}

// ── 고도 순례: wraps inside words ──────────────────────────────────────────────

/**
 * The vocabulary wrapDecision consults: every word of every essay as cleaned from the raw wikitext,
 * leaving out the words at the ends of hard-wrapped lines (they may be fragments).
 */
function corpusVocab(pages) {
  const words = [];
  for (const page of pages) {
    const text = cleanWikitext(page.content, { unknownTemplates: "drop" });
    for (const block of text.split(/\n\s*\n/)) {
      const lines = block.split("\n").filter(Boolean);
      if (lines.length === 1) words.push(lines[0]);
      else for (const line of lines) words.push(line.split(/\s+/).slice(1, -1).join(" "));
    }
  }
  return buildVocab(words);
}

/** Applies WRAP_FIXES, then joins the remaining wraps of each paragraph with wrapDecision; counts both. */
function repairWraps(text, vocab, label) {
  const fixes = [
    ...WRAP_FIXES.space.map((key) => [key.replace("|", "\n"), key.replace("|", " ")]),
    ...WRAP_FIXES.join.map((key) => [key.replace("|", "\n"), key.replace("|", "")]),
  ];
  const fixed = applyErrata(text, fixes, `${label} (wrap fixes)`);
  let spaces = WRAP_FIXES.space.length;
  let joins = WRAP_FIXES.join.length;
  const out = fixed
    .split(/\n[ \t]*\n/)
    .map((block) => {
      const lines = block.split("\n").filter((line) => line.trim() !== "");
      if (lines.some((line) => /^==/.test(line))) return block;
      let joined = "";
      lines.forEach((line, i) => {
        const text = line.trim();
        if (i === 0) return void (joined = text);
        const sep = /\s$/.test(lines[i - 1]) ? " " : wrapDecision(joined, text, vocab);
        if (sep === " ") spaces++;
        else joins++;
        joined += sep + text;
      });
      return joined;
    })
    .join("\n\n");
  const { expect } = WRAP_FIXES;
  if (spaces !== expect.spaces || joins !== expect.joins) {
    throw new Error(`${label}: ${spaces} wraps became spaces and ${joins} were joined, expected ${expect.spaces} and ${expect.joins}`);
  }
  return out;
}

// ── Verse ─────────────────────────────────────────────────────────────────────

/** A verse block's lines as they stand in the paragraphs (each its own paragraph); "" marks a stanza break. */
const verseLines = (block) => block.lines.filter((line) => line !== "");

/**
 * The passages a verse block becomes: its lines joined with "\n" and a stanza break ("") as a blank
 * line, which the card shows as a gap. With `split`, a new passage starts every `split` lines.
 */
function verseChunks({ lines, split = Infinity }) {
  const chunks = [[]];
  let count = 0;
  for (const line of lines) {
    if (line !== "" && count > 0 && count % split === 0) chunks.push([]);
    if (line !== "") count++;
    chunks.at(-1).push(line);
  }
  return chunks.map((chunk) => chunk.join("\n").trim());
}

/** What sets a verse passage off from the prose it joins: a line break, or a blank line around verse in stanzas. */
const verseBreak = (verse) => (verse.includes("\n\n") ? "\n\n" : "\n");

/**
 * A verse block's passages (verseChunks), each with what goes before it: the first is set off from
 * the prose before it (verseBreak), the others follow the one before on a new line, or after a blank
 * line where they part at a stanza break. Returns [passage, separator] pairs.
 */
function verseSeams(block) {
  const full = block.lines.join("\n");
  let end = 0;
  return verseChunks(block).map((chunk, k) => {
    const at = full.indexOf(chunk, end);
    const seam = k === 0 ? verseBreak(chunk) : full.slice(end, at);
    end = at + chunk.length;
    return [chunk, seam];
  });
}

/**
 * Verse quoted in an essay keeps its line breaks: each block's lines (consecutive paragraphs) become
 * one paragraph joined with "\n", which opens the next paragraph (or, at the end of a section, closes
 * the previous one), so the chunker keeps the lines together. A `standalone` block is returned as a
 * passage of its own instead, and a block in several passages (`split`) gives each but the one next
 * to its prose a passage of its own. Returns the paragraphs, with { verse: text } for each verse
 * passage that stands alone.
 */
function applyVerse(paras, blocks, label) {
  let out = [...paras];
  for (const block of blocks) {
    const lines = verseLines(block);
    const at = out.findIndex((_, i) => lines.every((line, j) => out[i + j] === line));
    if (at < 0) throw new Error(`${label}: verse "${lines[0]}" not found`);
    if (out.findIndex((_, i) => i > at && lines.every((line, j) => out[i + j] === line)) >= 0) throw new Error(`${label}: verse "${lines[0]}" found twice`);
    const chunks = verseChunks(block);
    const alone = (texts) => texts.map((verse) => ({ verse }));
    const next = out[at + lines.length];
    if (block.standalone) out.splice(at, lines.length, ...alone(chunks));
    else if (next !== undefined && typeof next === "string" && !isBreak(next)) {
      out.splice(at, lines.length + 1, ...alone(chunks.slice(0, -1)), `${chunks.at(-1)}${verseBreak(chunks.at(-1))}${next}`);
    } else if (at > 0 && typeof out[at - 1] === "string" && !isBreak(out[at - 1])) {
      out.splice(at - 1, lines.length + 1, `${out[at - 1]}${verseBreak(chunks[0])}${chunks[0]}`, ...alone(chunks.slice(1)));
    } else throw new Error(`${label}: verse "${lines[0]}" has nothing to attach to`);
  }
  return out;
}

// ── Units ─────────────────────────────────────────────────────────────────────

/**
 * The quotation marks the chunker tracks for an essay: the most used of “”, "", 「」 and 『』 (the
 * marks whose balance the corpus checks). Several essays mix ‘’ for thoughts with “” for speech, and
 * the speech must not be cut. ‘’ are never tracked: in Korean a closing ’ is mostly followed by a
 * particle (‘권’이니), which the chunker reads as an apostrophe, leaving a quotation open.
 */
function quoteStyleOf(text) {
  const counts = { curly: /“/g, straight: /"/g, corner: /「/g, whiteCorner: /『/g };
  const [style, n] = Object.entries(counts)
    .map(([name, re]) => [name, (text.match(re) ?? []).length])
    .sort((a, b) => b[1] - a[1])[0];
  return n > 0 ? style : "curly";
}

/**
 * Where a verse block met prose at a sentence boundary, the chunker joined the two with a space;
 * the break the paragraph carried there is put back.
 */
function restoreVerseBreaks(text, verses) {
  let out = text;
  for (const verse of verses) {
    out = out.replace(` ${verse}`, `${verseBreak(verse)}${verse}`).replace(`${verse} `, `${verse}${verseBreak(verse)}`);
  }
  return out;
}

/**
 * ‘’ and '' quotations are not tracked (see quoteStyleOf), so a passage may end inside one. When a later
 * passage of the section closes it, the passages between (whose marks, if any, pair up among
 * themselves: 병상 이후's '인간' inside the hero's written 'confession') are inside the quotation too.
 * Each passage of the run joins the one before if that stays a playable length; where it does not,
 * the quotation is closed at the end of the one and reopened at the start of the next, as the chunker
 * does for the tracked marks. Never across a hard break (`breakBefore`), where a scene ends. (These
 * essays use the ASCII ' only as a quotation mark.) Returns the units and the number of passage breaks a
 * quotation was closed and reopened across.
 */
function joinSplitQuotes(units, max = 300) {
  const count = (text, mark) => text.split(mark).length - 1;
  const marks = [
    {
      open: "‘",
      close: "’",
      opens: (t) => count(t, "‘") > count(t, "’"),
      closes: (t) => count(t, "’") > count(t, "‘"),
      paired: (t) => count(t, "‘") === count(t, "’"),
    },
    {
      open: "'",
      close: "'",
      opens: (t) => count(t, "'") % 2 === 1,
      closes: (t) => count(t, "'") % 2 === 1,
      paired: (t) => count(t, "'") % 2 === 0,
    },
  ];
  // The quotation open at the end of the passage before units[i] goes on through units[i]: it closes
  // there, or units[i]'s marks pair up and one of the next few passages of the section closes it.
  const continues = (m, i) => {
    for (let j = i; j < Math.min(units.length, i + 4) && units[j].section === units[i].section; j++) {
      if (m.closes(units[j].text)) return true;
      if (!m.paired(units[j].text)) return false;
    }
    return false;
  };
  const out = [];
  let carried = 0;
  units.forEach((unit, i) => {
    const previous = out.at(-1);
    const split = previous?.section === unit.section && !unit.breakBefore && marks.find((m) => m.opens(previous.text) && continues(m, i));
    if (split && previous.text.length + 1 + unit.text.length <= max) previous.text = `${previous.text} ${unit.text}`;
    else if (split) {
      carried++;
      previous.text += split.close;
      out.push({ ...unit, text: split.open + unit.text });
    } else out.push({ ...unit });
  });
  return { units: out, carried };
}

// A quotative verb or a clause that completes the sentence before it ("“…아니?” 하고 …", "…더 슬프다.
// 고 매운 눈초리를", "…슬프려니. 하면 …"). Inside a paragraph the chunker keeps these with their
// quotation; a paragraph that opens on one ("“…아니냐―”" / "하신다. …") is joined here. After a closing
// quotation mark any form of 하다 or of the quotative 라 runs on, as in the chunker's KO_RUNS_ON (also
// unspaced: 하고물어본다); elsewhere only these words followed by a space or punctuation, and never the
// idiom 하는 수 없이 ('there being no choice'), which does open sentences.
const KO_RUNS_ON = /^(?:하|허|해|했|한|할|함|합|하였|하셨|하시|라|이라|란)[가-힣]{0,6}(?=[\s,.!?…'"”’」』〉》)]|$)/;
const RUNS_ON_AFTER_QUOTE = {
  test: (text) => KO_RUNS_ON.test(text) || /^(?:하(?:고|구|며|면|는|던|더|니|자|여|였|매|므로|기에|길래)|고(?=[\s,]))/.test(text),
};
const RUNS_ON = /^(?:하고|하고는|하구|하며|하면서|하는|하던|하더니|하면|하니|하자|하여|고|라고|이라고|라는|란)(?=[\s,.!?…]|$)/;
const OPENS_SENTENCE = /^하는 ?수/;
const ENDS_IN_QUOTE = /[”’」』〉》'"]$/;
// A dash clause that completes the sentence before it ("…발전할 수 없었다. / ─ 사람이 셋인 것이다.").
const OPENS_ON_DASH = /^[─―—]/;

/**
 * A passage that opens on a quotative verb or continuation joins the passage before it (same section,
 * and not across a hard break, `breakBefore`), so a quotation and the verb that reports it stay
 * together. When both together would pass `hardMax`, the previous passage's last sentence moves forward
 * instead. Returns the units and the count joined.
 */
function joinContinuations(units, splitSentences, label, hardMax = scaled(650, "ko")) {
  const out = [];
  let joined = 0;
  for (const unit of units) {
    const previous = out.at(-1);
    const runsOn =
      previous?.section === unit.section &&
      !unit.breakBefore &&
      !OPENS_SENTENCE.test(unit.text) &&
      ((ENDS_IN_QUOTE.test(previous.text) ? RUNS_ON_AFTER_QUOTE : RUNS_ON).test(unit.text) || OPENS_ON_DASH.test(unit.text));
    if (!runsOn) {
      out.push({ ...unit });
      continue;
    }
    joined++;
    if (previous.text.length + 1 + unit.text.length <= hardMax) {
      previous.text = `${previous.text} ${unit.text}`;
      continue;
    }
    const sentences = splitSentences(previous.text);
    const last = sentences.pop();
    if (!sentences.length || last.length + 1 + unit.text.length > hardMax) throw new Error(`${label}: cannot keep "${unit.text.slice(0, 20)}…" with its quotation`);
    // The moved sentence is parted from the rest of its passage as it was before it (joinBefore).
    const seam = /\s*$/.exec(previous.text.slice(0, previous.text.lastIndexOf(last)))[0] || " ";
    previous.text = sentences.join(" ");
    out.push({ ...unit, text: `${last} ${unit.text}`, joinBefore: seam });
  }
  return { units: out, joined };
}

/**
 * A sentence that goes on after a quotation it embeds ('그러는 동안에도 "…합니다." 의사가 권하는 … 소리와
 * 함께 … 않았다.') is cut by the chunker at the quotation's full stop. Where such a cut ends a passage,
 * the sentence's start (`starts`, each found once) moves to the next passage of the section, never
 * across a hard break (`breakBefore`).
 */
function keepWithNext(units, starts, splitSentences, label, hardMax = scaled(650, "ko")) {
  const found = starts.map(() => 0);
  units.forEach((unit, i) => {
    const last = splitSentences(unit.text).at(-1);
    const k = starts.findIndex((start) => last.startsWith(start));
    if (k < 0) return;
    found[k]++;
    const next = units[i + 1];
    const kept = unit.text.slice(0, unit.text.lastIndexOf(last)).trimEnd();
    if (next?.section !== unit.section || next.breakBefore || !kept || last.length + 1 + next.text.length > hardMax) throw new Error(`${label}: cannot move "${starts[k]}…" forward`);
    // The next passage now opens on the moved sentence, parted from this one as it was (joinBefore).
    next.joinBefore = unit.text.slice(kept.length, unit.text.lastIndexOf(last));
    unit.text = kept;
    next.text = `${last} ${next.text}`;
  });
  starts.forEach((start, k) => {
    if (found[k] !== 1) throw new Error(`${label}: "${start}…" ends ${found[k]} passages, expected 1`);
  });
  return units;
}

/**
 * A paragraph with an unplayable sentence (a lost syllable typed as a stray jamo, '밥 ㅈ고') loses only
 * that sentence; a scene break takes its place, so no passage reads across the gap. A sentence that
 * runs on into the cut one from the paragraph before ("…느러저 잇노라면" / "“…ㄷ서요-”") goes with it.
 */
function cutUnplayable(paras, splitSentences, playable, onCut) {
  const out = [];
  const cutBefore = () => {
    const previous = out.at(-1);
    if (typeof previous === "string" && !isBreak(previous) && !endsSentence(previous)) {
      const sentences = splitSentences(previous);
      onCut(sentences.pop(), "runs on into a cut sentence");
      if (sentences.length) out[out.length - 1] = sentences.join(" ");
      else out.pop();
    }
    out.push(BREAK);
  };
  for (const p of paras) {
    if (isBreak(p) || !unplayable(p, playable)) {
      out.push(p);
      continue;
    }
    let run = [];
    for (const sentence of splitSentences(p)) {
      const reason = unplayable(sentence, playable);
      if (!reason) {
        run.push(sentence);
        continue;
      }
      onCut(sentence, reason);
      if (run.length) out.push(run.join(" "));
      run = [];
      cutBefore();
    }
    if (run.length) out.push(run.join(" "));
  }
  return out;
}

/** Hides the glosses an essay keeps (`keepGlosses`) from stripHanjaGlosses; `restore` puts them back. */
function glossKeeper(keep, label) {
  const found = keep.map(() => 0);
  const token = (i) => `\u0002${i}\u0003`;
  return {
    hide: (text) =>
      keep.reduce((out, [gloss], i) => {
        const parts = out.split(gloss);
        found[i] += parts.length - 1;
        return parts.join(token(i));
      }, text),
    restore: (text) => keep.reduce((out, [gloss], i) => out.split(token(i)).join(gloss), text),
    check: () =>
      keep.forEach(([gloss, count], i) => {
        if (found[i] !== count) throw new Error(`${label}: kept gloss "${gloss}" found ${found[i]} time(s), expected ${count}`);
      }),
  };
}

function essayUnits(essay, page, { groupProse, splitSentences, renderUnits }, vocab, counts) {
  const label = essay.page;
  let text = essayText(essay, page);
  if (essay.wrap === "repair") text = repairWraps(text, vocab, label);
  const sections = splitHeadings(text);
  const headed = sections.filter((s) => s.level > 0);
  if ((essay.parts || essay.subheads) && sections[0].level === 0) throw new Error(`${label}: text before the first heading`);
  if (!essay.parts && !essay.subheads && headed.length) throw new Error(`${label}: unexpected heading "${headed[0].title}"`);
  // The source's own part titles, without their Hanja glosses (관능 위조(官能僞造) → 관능 위조) and with a
  // parenthesis set against its word (자화상 (습작) → 자화상(습작)), or numbers.
  const partTitles = essay.parts ? sections.map((s) => stripHanjaGlosses(s.title).replace(/\s+\(/g, "(")) : [];
  const expected = Array.isArray(essay.parts) ? essay.parts : essay.parts ? sections.map((_, i) => String(i + 1)) : [];
  if (partTitles.join("|") !== expected.join("|")) throw new Error(`${label}: part titles ${partTitles.join(", ")}, expected ${expected.join(", ")}`);
  // Glosses go paragraph by paragraph (the shared policy, plus the bracketless ones where declared).
  const bare = { n: 0 };
  const keeper = glossKeeper(essay.keepGlosses ?? [], label);
  const unglossed = (p) => {
    if (isBreak(p)) return p;
    const out = stripHanjaGlosses(keeper.hide(p));
    return keeper.restore(essay.bareGlosses ? stripBareGlosses(out, label, bare) : out);
  };
  const onCut = (sentence, reason) => {
    counts.cut++;
    console.warn(`modern-korean-essays: ${label}: cut a sentence (${reason}): "${sentence}"`);
  };
  const paraLists = sections.map((s) => cutUnplayable(paragraphs(s.body).map(unglossed), splitSentences, essay.playable, onCut));
  if ((essay.bareGlosses ?? 0) !== bare.n) throw new Error(`${label}: ${bare.n} bare glosses, expected ${essay.bareGlosses}`);
  keeper.check();
  const quoteStyle = quoteStyleOf(paraLists.flat().filter((p) => !isBreak(p)).join(" "));
  // The chunker reports each passage it leaves out: one over `hardMax`, or a fragment under `minKeep`
  // that no neighbour could take.
  const onDrop = (passage) => {
    counts.dropped++;
    console.warn(`modern-korean-essays: ${label}: the chunker left out "${passage.slice(0, 60)}…" (${passage.length} characters)`);
  };
  const units = [];
  const placed = new Set();
  // Across a subheading (a section of the same label), a passage follows the one before as a verse is
  // set off from the prose it meets (verseBreak), or after a space.
  const chunks = (essay.verse ?? []).flatMap(verseChunks);
  const across = (a, b) => {
    const verse = chunks.find((chunk) => a.endsWith(chunk)) ?? chunks.find((chunk) => b.startsWith(chunk));
    return verse ? verseBreak(verse) : " ";
  };
  sections.forEach((section, i) => {
    // The essay's title, and for an essay in parts the part's title or number: "권태 · 3", "실낙원 · 면경".
    const sectionLabel = essay.parts ? `${essay.title} · ${partTitles[i]}` : essay.title;
    let paras = paraLists[i];
    const verse = (essay.verse ?? []).filter((block) => verseLines(block).every((line) => paras.includes(line)));
    verse.forEach((block) => placed.add(block));
    if (verse.length) paras = applyVerse(paras, verse, label);
    // Standalone verse passages split the section into runs of prose.
    const verses = verse.filter((block) => !block.standalone).flatMap(verseChunks);
    // Each passage keeps what parts it from the one before (joinBefore), for a later merge: inside a run
    // as the chunker joined them (verse set off again by restoreVerseBreaks), around a verse passage
    // as its block parts it (verseSeams).
    const seams = new Map(verse.flatMap(verseSeams));
    const first = units.length;
    let run = [];
    let after = null; // the verse passage before the run
    const flush = () => {
      if (!run.length) return;
      // Scene by scene: the first passage of each scene after the first opens after a hard break (groupSceneUnits).
      const grouped = groupSceneUnits(groupProse, run, { quoteStyle, onDrop });
      const passages = keepBreaks(grouped, renderUnits(textsOf(grouped), (t) => restoreVerseBreaks(t, verses)));
      const head = verses.find((v) => run[0].startsWith(v));
      if (after !== null && passages.length) passages[0].joinBefore = head ? seams.get(head) : verseBreak(after);
      units.push(...passages.map((unit) => ({ section: sectionLabel, ...unit })));
      run = [];
      after = null;
    };
    for (const p of paras) {
      if (typeof p === "string") run.push(p);
      else {
        flush();
        units.push({ section: sectionLabel, text: p.verse, joinBefore: seams.get(p.verse) });
        after = p.verse;
      }
    }
    flush();
    const opening = units[first];
    if (opening && units[first - 1]?.section === sectionLabel) opening.joinBefore = across(units[first - 1].text, opening.text);
    else if (opening) delete opening.joinBefore;
  });
  if (placed.size !== (essay.verse ?? []).length) throw new Error(`${label}: verse not placed`);
  const quoted = joinSplitQuotes(units);
  counts.carried += quoted.carried;
  const continued = joinContinuations(quoted.units, splitSentences, label);
  counts.joined += continued.joined;
  const kept = keepWithNext(continued.units, essay.keepWithNext ?? [], splitSentences, label);
  // A safety net: every unplayable sentence was cut above.
  return keepPlayable(kept, {
    ...essay.playable,
    onDrop: (unit, reason) => {
      counts.unplayable++;
      console.warn(`modern-korean-essays: ${label}: left out a passage (${reason}): "${unit.text.slice(0, 70)}…"`);
    },
  });
}

function bookUnits(book, pages, helpers) {
  const byRevid = new Map([...pages.values()].map((page) => [page.revid, page]));
  const vocab = book.essays.some((e) => e.wrap === "repair") ? corpusVocab([...pages.values()]) : null;
  const counts = { dropped: 0, unplayable: 0, cut: 0, joined: 0, carried: 0 };
  const units = book.essays.flatMap((essay) => {
    const page = byRevid.get(essay.revid);
    if (!page) throw new Error(`modern-korean-essays: revid ${essay.revid} (${essay.page}) missing`);
    if (page.title !== essay.page) throw new Error(`modern-korean-essays: revid ${essay.revid} is "${page.title}", not "${essay.page}"`);
    return essayUnits(essay, page, helpers, vocab, counts);
  });
  console.warn(
    `modern-korean-essays: ${book.title}: ${units.length} passages; ${counts.joined} continuations joined; ` +
      `quotation marks carried across ${counts.carried} passage breaks; ` +
      `${counts.cut} unplayable sentences cut; left out ${counts.dropped} over-long or unplaceable and ${counts.unplayable} unplayable passages`,
  );
  return units;
}

export default {
  id: "modern-korean-essays",
  title: "근대 수필선",
  englishTitle: "Modern Korean Essays",
  language: "ko",
  author: "현진건, 나도향, 이효석, 이상, 김유정",
  category: "memoirs-letters",
  yearLabel: "1922–1940",
  description: "현진건의 「고도 순례 ― 경주」와 나도향의 「그믐달」에서 이효석의 「낙엽을 태우면서」와 이상의 「권태」까지, 일제강점기 작가 다섯 사람의 수필 예순두 편.",
  books: BOOKS.map((book) => ({
    title: book.title,
    load: (helpers) => loadAll(helpers),
    units: (pages, helpers) => bookUnits(book, pages, helpers),
  })),
};

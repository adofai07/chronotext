// 강경애 소설선: the fiction of Kang Kyeong-ae (1906–1944) — the novel 인간문제, the serial novels 어머니와 딸 and
// 소금 and sixteen short stories, 1931–1937, one book each, in order of first publication.
//
// Source: Korean Wikisource, nineteen pages pinned to the revisions below and fetched in one API request.
// They are modern-spelling transcriptions of the Korea Copyright Commission's 공유마당 texts (축구전 keeps
// its older spelling). Paragraphs are separated by blank lines and hard-wrapped at word boundaries, so
// wrapped lines are joined with a space.
//
// Left out: the page furniture ({{머리말}} with its 출전 credits, licence and category lines), the all-Hanja
// glosses (the shared policy) and the modern editors' glosses of Japanese, Chinese and dialect words
// ('보툴[홀아비]', '팡둥(중국인 지주)', '아라마 이야다와(어머 싫어요)' …), and the words of the modern
// editors' lacuna marks '……(원문 탈락)……' (인간문제, 소금). Each gap ends a scene, so no passage spans
// it; where the text breaks off mid-sentence (both gaps in 소금) the marks' own '……' stay, so the passage
// visibly ends at an omission. 소금's printed text ends at its censored close ('……(이하 원문 탈락)……');
// the paragraph a 2020 edit appended after it — a scholar's reconstruction with ○ for unread characters,
// and its footnote — is not part of the work. The ×× censorship marks are the printed text and stay, and
// so do 파금's '(중략)' and '(하략)': '(하략)' is followed by more of the story, so it is not an editor's
// 'rest omitted' but, like the ××, the 1931 newspaper's own mark of a cut (each ends a scene too).
//
// Fixes: the exact errata below. Most are transcription slips confirmed by the independent OKHC/공유마당
// transcriptions (gongu 9000002–9000018), including four sentences or clauses the Wikisource text skipped
// (원고료 이백원, 해고, 산남), restored in the page's own spelling; the rest are evident from the text
// itself (a quotation closed with the wrong mark or never closed before narration, a thought quotation
// closed twice, a doubled sentence, two sentences or two words run together without a space — where an
// editor's gloss took the space's place, the space comes back with the gloss gone — quote marks and stops
// that slid to the next line in 어머니와 딸's 2026 re-transcription, where a few speeches split over two
// paragraphs are also joined again). 그 여자 and 축구전 agree letter for letter with their editions in
// the full 공유마당 dump (gongu 13313775, 13313776), glosses aside, so they need no errata. 축구전's
// speeches are set in 《》, as in that North Korean-style edition; they take the 『』 of the other
// independent transcription (gongu 9021678), since the chunker balances 『』 but not 《》. Only the
// author's words are kept; nothing is modernised.
//
// Typing artefacts (punctuation only, each rule with a counted number of hits): 지하촌's ellipses typed
// as runs of commas and dots (',,,,,,', ',,....', '....,.') become '……', its hyphen dashes ('---', '-왜-')
// become '――' / '―', and the space typed before '!' / '?' goes; 모자's and 원고료 이백원's ellipses typed
// as full stops ('......', '...... .') become '……' / '…….'; 어머니와 딸's box-drawing dash '──' becomes
// '――' and its '……..' becomes '……'. 지하촌 has no independent transcription.
// Its full stops after connective endings ('…먼지가 연기같이 끼어. 그의 코밑이') are left as they stand,
// but a passage never ends at one (see `noSplit`).
//
// Sentences that run on past a '?', '!' or closing quotation mark: a quotation or an unquoted question
// followed by its quotative ('…갔누?" / 하고 중얼거렸다', '…있는가? 하는 생각이', '땅! 땅! 쳤다') is one
// sentence, and so is a chain of short questions or exclamations before it ('어디 갔을까? 어머니가?
// 하고'). A paragraph that opens with the quotative is joined to the speech before it, and so is
// narration with no subject of its own after a speech whose speaker's clause ends in a comma
// ('이서방은, "첫째야!"' / '부르고 나서 …'); no passage boundary falls between the two. So, listed per
// story (`joinSpeech`), is a paragraph that reports the speech or thought before it ('이렇게 …', '이런 말을
// …') and so finishes the sentence of a lead-in that has no verb of its own, where its only subject is the
// speaker taken up again ('장사는 … 옳은 듯하여, "네, 그러면 곧 마련합쇼."' / '장사는 이렇게 말하고
// 뛰어나왔다.') or sits in a clause of its own ('덕호가 들으라고 일부러 이렇게 말하였다.'), or the thought
// is in another style than the book's speech; within one paragraph the same is done by `noSplit`. An inner thought
// in ‘…’, '…' or 〈…〉 is likewise kept whole, and a few exclamations inside a sentence ('그들은 순사가
// 오는구나! 직각되자 …') are listed per story (`noSplit`). A speech that runs over several paragraphs
// (유무, 번뇌, 동정, 인간문제) reopens its quotation mark on each paragraph, as letters do, so every
// passage of it reads as speech. The songs of 파금 and 인간문제, whose every line is a paragraph of
// its own, keep one line per '\n', are never cut, and are set off by a line break from the prose
// before and after them in a passage (`songs`); so is 채전's numbered list of two conditions. A song
// or list framed by the sentences that announce and name it ('…김매기 소리가 처량하게 들린다.' / the
// song / '하루 종일 피땀을 흘리고 집으로 돌아오는 평화의 노래이다.') stays in one passage with them.

import { wsBatch, wsGet, cleanWikitext, splitHeadings, paragraphs, BREAK, isBreak, groupSceneUnits } from "./_wikisource.mjs";
import { keepBreaks } from "../../lib/scenes.mjs";
import { normalizeKo, stripHanjaGlosses, applyErrata, keepPlayable } from "./_ko-text.mjs";
import { QUOTE_MARKS, continuesQuotation, quoteDepthAfter } from "../../lib/chunker.mjs";
import { scaled } from "../../lib/languages.mjs";

const GAP = `\n\n${BREAK}\n\n`;

/**
 * The works in order of first publication. `revid`: the pinned Wikisource revision; `chapters`: the
 * '== … ==' headings in order (each chapter is labelled '제N장 <heading>'; a story without them is one
 * section labelled with its own title); `errata`: exact fixes on the story's paragraphs (joined by blank
 * lines), each checked by count; `noSplit`: words after which a sentence runs on inside a paragraph (each
 * occurs once, followed by a space); `joinSpeech`: openings of paragraphs that finish the sentence of the
 * speech or thought before them (each found once, after a closing mark).
 */
const STORIES = [
  {
    title: "파금", revid: 120286, // 조선일보 1931.1.27–2.3
    errata: [
      ["햇발이 음습한 안개를 일시를 거두어", "햇발이 음습한 안개를 일시에 거두어"],
      ["바위에 부딪치고 부서지고 파도는", "바위에 부딪치고 부서지는 파도는"],
      ["구미표(九美浦)", "구미포(九美浦)"],
      ["형철이가 먼저 자취를 내 발자국을", "형철이가 먼저 자취를 낸 발자국을"],
      ["고다지고 알뜰히", "고다지도 알뜰히"],
      ["가을이 되며 다 빼앗기고", "가을이 되면 다 빼앗기고"],
      ["대주은 창자를", "대중은 창자를"],
      ["벌써 가을의 첫걸음은 내밟은", "벌써 가을의 첫걸음을 내밟은"],
      ["생명을 덩어가지고", "생명을 얻어가지고"],
      ["그러나 극서은 극도로", "그러나 그것은 극도로"],
      ["일본 거리까지라도", "일본 거지까지라도"],
      ["넓은 마다에서", "넓은 마당에서"],
      ["더욱 일이키고", "더욱 일으키고"],
      ["넘치는 누물은", "넘치는 눈물은"],
      ['"평안히 가세요."', '"평안히 계세요."'],
      ["언덕 위헤서", "언덕 위에서"],
      ["세상이 얿다고", "세상이 넓다고"],
      ["바라보며 간다 .형철이는", "바라보며 간다. 형철이는"],
      // The closing mark of 형철's soliloquy, on its own line in gongu 9000017.
      ["나아갈 용기가 없었던 것이다.\n\n", "나아갈 용기가 없었던 것이다.\"\n\n"],
      // The newspaper's two marks of a cut stay; each ends a scene.
      ["펄펄거린다.(중략)", `펄펄거린다.(중략)${GAP}`],
      ["미친 사람 모양으로 (하략)", `미친 사람 모양으로 (하략)${GAP}`],
    ],
    // The afterthought '주먹을 부르쥐고……' stays with its sentence, and so do the short comparisons
    // '마치 목장에서 기르는 소와 같다. 양과 같다. 돼지와 같다.'.
    noSplit: ["형철이는 이같이 부르짖었다.", "목장에서 기르는 소와 같다.", "양과 같다."],
    // 은숙's song, eight lines (one passage, one line per '\n'), and the weeders' two-line song, kept with
    // the sentence that announces it and the one that names it.
    songs: [
      { from: "오빠여! 어머니는 울으시어요.", to: "수염난 할아버님 뺏어 갔대요.", lines: 8 },
      { from: "왜 생겨, 왜 생겼나, 왜 생겨, 고다지도 알뜰히 왜 생겼노.", to: "억배기 신짝을 발에다 칠칠 끌며 정든 님을 따라갈까 보다.", lines: 2, framed: true },
    ],
  },
  {
    title: "어머니와 딸", revid: 465106, // 혜성 1931.5–1932.4, 제일선
    chapters: ["번민", "추억", "남편", "세 친구", "짝사랑", "옥이"],
    errata: [
      ["주부[의원]", "주부"],
      // Quote marks and stops that slid to the start of a wrapped line in this re-transcription (OKHC has them in place).
      ["“아가, 남한테 사탕 받아먹으면 곱다저고리 해서 너 안 줘.”\n\n그는 사탕을 입에 넣고 예쁜이를 쳐다보았다.\n\n후일에 감구가 사주면 “ 받아 가지고 올 테냐? 후일에는 안 그렇게 하지?\n\n응, 대답해.”",
        "“아가, 남한테 사탕 받아먹으면 곱다저고리 해서 너 안 줘.”\n\n그는 사탕을 입에 넣고 예쁜이를 쳐다보았다.\n\n“후일에 감구가 사주면 받아 가지고 올 테냐? 후일에는 안 그렇게 하지? 응, 대답해.”"],
      ["배아지 전과 비슷하였다 그는 쫑깃 . 웃고", "배아지 전과 비슷하였다. 그는 쫑깃 웃고"],
      ["그들은 웃으며, 보나 다름 있겠습니까 “ ? 내일", "그들은 웃으며,\n\n“보나 다름 있겠습니까? 내일"],
      ["춘식은 벌렁 누웠다 어멈은 . 도로", "춘식은 벌렁 누웠다. 어멈은 도로"],
      ["개에게까지 먹인다 이런 . 생각을", "개에게까지 먹인다. 이런 생각을"],
      ["그에게는 돈 그것이 , 악마같이", "그에게는 돈, 그것이 악마같이"],
      ["맨들어놔야 할 텐데 이렇게 ……’ 생각할 때", "맨들어놔야 할 텐데……’ 이렇게 생각할 때"],
      ["이상히 생각하였다 이것이야말로 . 실연의", "이상히 생각하였다. 이것이야말로 실연의"],
      ["글쎄 나가 보게나 “ , . 늘 나가다가", "“글쎄, 나가 보게나. 늘 나가다가"],
      ["방학하고 곧 내려오지 “ 무엇하기", "“방학하고 곧 내려오지 무엇하기"],
      ["너무 감상적으로 나가지 “ 말고 이왕이면 좀더 자네 마음을 기다려보게.\n\n행여", "“너무 감상적으로 나가지 말고 이왕이면 좀더 자네 마음을 기다려보게. 행여"],
      ["어 없다면 사진 도루 “ , 내게.", "“어, 없다면 사진 도루 내게."],
      ["원선은 일어났다 재일도 . 그의", "원선은 일어났다. 재일도 그의"],
      ["어쩐 일일까 ‘ , 내가 벙어리", "‘어쩐 일일까, 내가 벙어리"],
      ["오빠는 금방 “ 나갔는데요", "“오빠는 금방 나갔는데요"],
      ["아무렴 자네 “ 전에는", "“아무렴 자네 전에는"],
      ["너를 위하여 울어라 좀더 나아가 . 여러 사람을", "너를 위하여 울어라. 좀더 나아가 여러 사람을"],
      ["싫었다 그래서 . 머리를", "싫었다. 그래서 머리를"],
      ["전신이 산뜻함을 느꼈다 . 그는", "전신이 산뜻함을 느꼈다. 그는"],
      ["이혼해 달라고 졸랐지요 ? 한데", "이혼해 달라고 졸랐지요? 한데"],
      ["가슴 복판을 가리켰다 . 옥이는", "가슴 복판을 가리켰다. 옥이는"],
      // Speeches broken into two paragraphs where OKHC runs them on.
      ["“강수 씨, 당신은 그러한 번민으로 아까운 시간을 허송할 때가 아닙니다.\n\n만일", "“강수 씨, 당신은 그러한 번민으로 아까운 시간을 허송할 때가 아닙니다. 만일"],
      ["물어주마.\n\n응?”", "물어주마. 응?”"],
      ["그 좀 재미있나?\n\n그래 심심한데", "그 좀 재미있나? 그래 심심한데"],
      ["대강은 짐작하였네.\n\n그래서 그 애를", "대강은 짐작하였네. 그래서 그 애를"],
      ["이제부터는 여학생인가?\n\n숙희와 연희와", "이제부터는 여학생인가? 숙희와 연희와"],
      ["‘흥!\n\n몰랐다!", "‘흥! 몰랐다!"],
      ["“쓸데없는 생각하지 말고 열심으로 공부하게. 그러고 자조자조 기도해.\n\n내일 예배당에", "“쓸데없는 생각하지 말고 열심으로 공부하게. 그러고 자조자조 기도해. 내일 예배당에"],
      ["만수란 놈아!\n\n날도적놈아!”", "만수란 놈아! 날도적놈아!”"],
      ["태워주니!\n\n이 야이 못난 년아!”", "태워주니! 이 야이 못난 년아!”"],
      ["‘어쩌면 나도 남과 같이 남편을 얻어 아들 딸 낳고 자미있게 살아볼까.\n\n에라!", "‘어쩌면 나도 남과 같이 남편을 얻어 아들 딸 낳고 자미있게 살아볼까. 에라!"],
      ["“여보! 나는 당신의 아내가 아닙니다. 이런 무례한 짓을 어따가 합니까?\n\n가요!”", "“여보! 나는 당신의 아내가 아닙니다. 이런 무례한 짓을 어따가 합니까? 가요!”"],
      // Closing and opening marks missing in both transcriptions where narration follows.
      ["“글쎄 딱하기는 하지만 그 애가 말을 들어주어야지.’", "“글쎄 딱하기는 하지만 그 애가 말을 들어주어야지.”"],
      ["\n\n무슨 볼일이 있세요?”", "\n\n“무슨 볼일이 있세요?”"],
      ["늦은 가을쯤 가서 내어놓겠네. 아껴 쓰도록 하게.\n\n", "늦은 가을쯤 가서 내어놓겠네. 아껴 쓰도록 하게.”\n\n"],
      ["“네? 팔라고 합데까?\n\n", "“네? 팔라고 합데까?”\n\n"],
      ["“요즘 지었다. 좋지?\n\n", "“요즘 지었다. 좋지?”\n\n"],
      ["“불쌍하지?\n\n", "“불쌍하지?”\n\n"],
      ["“숙희야, 너의 동무들 왔다.\n\n", "“숙희야, 너의 동무들 왔다.”\n\n"],
      ["비슷한 사람이 또 있는가 해서 하는 말이지요.\n\n", "비슷한 사람이 또 있는가 해서 하는 말이지요.”\n\n"],
      ["“선생님! 저는 가겠습니다.\n\n", "“선생님! 저는 가겠습니다.”\n\n"],
      ["영감님네를 굶으라 하겠수?\n\n", "영감님네를 굶으라 하겠수?”\n\n"],
      // Inner thoughts: two never closed before the narration resumes, and two closed twice (both
      // transcriptions), where the thought plainly runs on to the second mark.
      ["‘참으로 남편이 왔을까? 하는", "‘참으로 남편이 왔을까?’ 하는"],
      ["내가 벙어리 되려나? 하기까지", "내가 벙어리 되려나?’ 하기까지"],
      ["‘그러면 나는 어쩔까?’ 이혼을", "‘그러면 나는 어쩔까? 이혼을"],
      ["‘어쩔까?’ 낙제만 되었다면", "‘어쩔까? 낙제만 되었다면"],
      ["‘어떻게 붙었을까?’그 많은", "‘어떻게 붙었을까? 그 많은"],
      // Sentences run together at a thought's opening or closing mark (OKHC has the same), and two
      // particles set apart from their nouns (OKHC: 세인이도, 봉준이도).
      ["후회가 났다.‘어린 것이", "후회가 났다. ‘어린 것이"],
      ["생각되지 않았다.‘그들은", "생각되지 않았다. ‘그들은"],
      ["나도 배우면 되겠지.’이리하여", "나도 배우면 되겠지.’ 이리하여"],
      ["화끈 달았다.‘그렇겠지!’이렇게", "화끈 달았다. ‘그렇겠지!’ 이렇게"],
      ["보이는 듯하였다.‘어떻게", "보이는 듯하였다. ‘어떻게"],
      ["잘못 불렀지!’이런 생각을", "잘못 불렀지!’ 이런 생각을"],
      ["도로 책을 놓고‘어머니! 나는 어찌라우!’이렇게", "도로 책을 놓고 ‘어머니! 나는 어찌라우!’ 이렇게"],
      ["바라보던 옥이는‘저것은 또 무엔고’", "바라보던 옥이는 ‘저것은 또 무엔고’"],
      ["남자를 믿지 말아라!’번개같이", "남자를 믿지 말아라!’ 번개같이"],
      ["남자를 믿지 말아라!’다시 한번 불러보았다.‘얼마나", "남자를 믿지 말아라!’ 다시 한번 불러보았다. ‘얼마나"],
      ["하신 말씀이랴!’그는", "하신 말씀이랴!’ 그는"],
      ["따라서‘이것이 꿈인가?’", "따라서 ‘이것이 꿈인가?’"],
      ["‘봉준이다’하였다.‘무엇하러", "‘봉준이다’하였다. ‘무엇하러"],
      ["어머니와 세인이 도 이 소식을", "어머니와 세인이도 이 소식을"],
      ["봉준이 도 멀거니", "봉준이도 멀거니"],
    ],
    // Typing artefacts in both transcriptions: a box-drawing dash and a dot run after an ellipsis.
    punctuation: [
      [/──/g, "――", 2],
      [/(?<=어떻게)……\.\.(?=”)/g, "……", 1],
    ],
    // '순간에 그는 누구일까! 숙희가 얼핏 생각키웠다.' and '‘…어찌 해야 좋아요?’ 향하여 정면 위에 걸린 …
    // 사진을 쳐다보았다.' (so in both transcriptions): one sentence each, and so is '…그리고 시어머님이
    // 임종시까지도 “봉준을 잘 길러라. … 옥아!” 어린 옥은 … 입 속으로 외우건마는……', the dying words 옥
    // recites. The thought '‘어쩔까? … 배워 가지고 오지!’' stays with '겨우 이렇게 가라앉혔다.' after it.
    noSplit: ["순간에 그는 누구일까!", "나는 이 일을 어찌 해야 좋아요?’", "잘살아야 한다. 옥아!”", "배워 가지고 오지!’"],
  },
  {
    title: "그 여자", revid: 120275, // 삼천리 1932.9
    // '어째서 가산을 탕패케 되었나?를' is the author's question mark, not a lost syllable.
    playable: { questionMarks: false },
    errata: [
      ["얼두거우(二頭거)", "얼두거우"],
    ],
  },
  {
    title: "월사금", revid: 120267, // 신동아 1933.2
    errata: [
      ["깅산사이[김셋째]", "깅산사이"],
      ["그리고 저텬 울타리로", "그리고 저켠 울타리로"],
      ["우리 아부지 압고 다니는", "우리 아부지 입고 다니는"],
      ["있으면 영기서 쫓겨나지", "있으면 여기서 쫓겨나지"],
      ["국어도못 배우고", "국어도 못 배우고"],
    ],
  },
  {
    title: "부자", revid: 197523, // 제일선 1933.3
    errata: [
      ["아들의 뒷멀미를", "아들의 뒷덜미를"],
      ["먹을 것이 업는 터이라", "먹을 것이 없는 터이라"],
      ["기쁨으로 변해 가로 날로", "기쁨으로 변해 가고 날로"],
      ["멈추고 붕당대든", "멈추고 봉당대든"],
      ["몸도 튼튼히 못한 채", "몸도 튼튼치 못한 채"],
      ["저 술막으로 나가십니다.", "저 술막으로 나가십시다."],
      ["그는 하는 쑤 없이", "그는 하는 수 없이"],
      ["장사의 모양이 장사의 모양이", "장사의 모양이"],
      ['" 저 낮에 순사가', '"저 낮에 순사가'],
    ],
    // '…우뚝 일어서며 "옳다! 나는 ××회원의 한 사람이다!" 이렇게 힘있게 부르짖었다.': one sentence.
    noSplit: ['나는 ××회원의 한 사람이다!"'],
    joinSpeech: ["장사는 이렇게 말하고 뛰어나왔다.", "자기가 이제 감옥으로 갈 생각을 하며 이런 말을 하였다."],
  },
  {
    title: "채전", revid: 120287, // 신가정 1933.9
    errata: [
      ["걱정인 듯싶었다. 그것은 아버지와 어머니의 집안 살림에 대한 걱정인 듯싶었다.", "걱정인 듯싶었다."],
      ["어둠속으로 층층 걸어나가는", "어둠속으로 충충 걸어나가는"],
      ["못 입느니……", "못 입으니……"],
      ["그래서는 남보는 줄 모르게.", "그래서 그는 남보는 줄 모르게,"],
      ["그들은 그렇지 않아 머리핀을", "그들은 그렇지 않아 하고 머리핀을"],
      ["그는 뜨것운 햇볕을", "그는 뜨거운 햇볕을"],
      // A space lost after the comma (gongu 9000016: '“맹서방, 이거 보우!”').
      ['"맹서방,이거 보우!"', '"맹서방, 이거 보우!"'],
    ],
    // An exclamation or question inside a sentence ('…귀고리! 걸음발을 따라 무서운 빛을 발하였다.').
    noSplit: ["맹서방일지 누가 아나?", "빛나는 어머니의 귀고리!"],
    // 맹서방's two numbered conditions, one per line as the source sets them (it is a list, not a song),
    // kept with '…이러한 조건을 제출하였다.' and '이 두 조건을 듣지 않으면 …'.
    songs: [{ from: "1. 어떠한 일이 있더라도 우리들을 겨울까지 내보내지 말 일.", to: "2. 우리들의 옷을 한 번씩 해줄 일.", lines: 2, framed: true }],
  },
  {
    title: "축구전", revid: 120289, // 신가정 1933.12
    errata: [
      ["이십오세(마차 이름)", "이십오세"],
      // The speeches are set in 《》 here; the independent transcription (gongu 9021678) has 『』.
      ["《", "『", 23],
      ["》", "』", 23],
    ],
  },
  {
    title: "유무", revid: 120268, // 신가정 1934.2
    errata: [
      ["그는 방안을 들어 앉았습니다", "그는 방안으로 들어 앉았습니다"],
      ["전날부다 한층", "전날보다 한층"],
      ["회상하며 어른 밥을", "회상하며 얼른 밥을"],
      ["본순의 그 눈동자가", "복순의 그 눈동자가"],
      ["몽롱한 말끝은 내놓았습니다", "몽롱한 말끝을 내놓았습니다"],
      ["우릳들은", "우리들은"],
      ["비로소 나느 삶의", "비로소 나는 삶의"],
      ["만큼 되었수.그래서", "만큼 되었수. 그래서"],
    ],
    joinSpeech: ["나는 막연하게 이렇게 말하였습니다."],
  },
  {
    title: "소금", revid: 208840, // 신가정 17–22, 1934.5–10
    chapters: ["농가", "유랑", "해산", "유모", "어머니의 마음", "밀수입"],
    // The printed text breaks off here; what follows is the 2020 reconstruction (see the header). The
    // mark's '……' stays, since the last sentence breaks off.
    end: { at: " ……(이하 원문 탈락)……", keep: "……" },
    errata: [
      ["팡둥(중국인 지주)", "팡둥"],
      ["자×단(自×團)", "자×단"],
      // The gloss took the place of the space between the words.
      ["이십오세〔馬車〕소리에", "이십오세 소리에"],
      // A gap mid-sentence: both sides keep the mark's '……'.
      [" ……(원문 탈락)…… ", `……${GAP}……`],
    ],
    // '그들은 옳다! 공산당이구나! 소금은 빼앗기지 않겠구나. 저들에게 뭐라구 사정하면 될까 하고 두루
    // 생각하였다.' and '봉염이는 아차 내가 공연한 말을 했구나! 후회하면서 …': one sentence each.
    noSplit: ["그들은 옳다!", "공산당이구나!", "소금은 빼앗기지 않겠구나.", "내가 공연한 말을 했구나!"],
    joinSpeech: ["무의식간에 봉염이는 이런 말을 하고도"],
  },
  {
    title: "인간문제", revid: 250705, // 동아일보 1934.8.1–12.22
    // The 원소 legend before the novel's only ornament (🙝🙟; '*' in gongu 9000014) has no heading; it is
    // labelled 서장 (an editorial label, not the source's) and the rest of the novel, whose instalment
    // numbers are lost, takes the novel's title.
    prologue: "서장",
    errata: [
      ["옥점이(덕호의 딸)", "옥점이"],
      ["아라마 이야다와(어머 싫어요)", "아라마 이야다와"],
      ["(이게 당신의 마음)", ""],
      ["(당신은 고지식도 하셔)", ""],
      ["와가마마 갓데(제멋대로 굴다)", "와가마마 갓데"],
      ["야키구리(군밤)", "야키구리"],
      ["혼다테(책꽂이)", "혼다테"],
      ["미다시(제목)", "미다시"],
      ["곤니치와(안녕하세요)", "곤니치와"],
      ["지카다비(작업화)", "지카다비"],
      ["와꾸(자새)", "와꾸"],
      ["미하리(망)", "미하리"],
      ["하꼬(상자)", "하꼬"],
      ["'깅 바아(キンパ―)'", "'깅 바아'"],
      ["{자본론}", "자본론"],
      ["{법화경(法華經)}", "법화경"],
      ["빠스赉라던가", "빠스껠라던가"],
      ["……(원문 탈락)……", BREAK],
    ],
    // An exclamation or question inside a sentence ('그들은 순사가 오는구나! 직각되자 사방으로 흩어지기
    // 시작하였다', '불타산? 원소? 무엇무엇을 생각하다가', '아직도 안 자나? 밤이 오랬는데 하고, 그는 …',
    // '그는 누가 볼까? 조바심하여 …', '선비는 덕호가 왜 이러는지? 아뜩하고 …') or a thought before its '이렇게 …'
    // ('그때마다 그는 '간난아!' 이렇게 목이 메어 입 속으로 부르면서, …').
    noSplit: [
      "그들은 순사가 오는구나!", "불타산?", "원소?", "윤택해 보이는 그의 얼굴!", "의젓한 얼굴과 그 손!",
      "오냐 나도 견디자!", "들어오는 저 햇빛!", "아직도 안 자나?", "그는 누가 볼까?", "선비는 덕호가 왜 이러는지?",
      "그때마다 그는 '간난아!'",
    ],
    joinSpeech: [
      "이렇게 속으로 다투나,", "덕호가 들으라고 일부러 이렇게 말하였다.", "풍헌은 이렇게 말하며", "간난이는 겨우 이렇게 말하고",
      "간난 어머니는 나오는 줄 모르게 이렇게 지껄였다.", "선비 어머니는 선비를 물끄러미 바라보며 이렇게",
      "그는 눈치를 채지 못한 체하고 이렇게 말하였다.", "신철이가 덕호에게 대하여 말을 낮추어 하라고 한 후부터",
    ],
    // The songs: the weeders' songs and the 감내기, the children's chant (sung twice), the song inside
    // the speech of 첫째's drunken workmate, and the reelers' song (the longer second round first, so
    // that its opening two lines are not taken for the first round).
    songs: [
      { from: "흙이야 돌이야", to: "가을 묻었지", lines: 4 },
      { from: "눈에나 가시 같은", to: "가을 묻었나", lines: 4 },
      { from: "내가 바친 조알은", to: "구르는 조알", lines: 4 },
      { from: "장재 첨지 조알은", to: "맺히는 조알", lines: 4 },
      { from: "임 따라가세 임 따라가세", to: "정든 임 따라가세", lines: 4 },
      { from: "앉을방 줄방", to: "파리 잡아 줄방", lines: 2, times: 2 },
      { from: "오동동 추야에", to: "저리 둥둥 나누나.", lines: 4 },
      { from: "와꾸 와꾸 잘 돌아라", to: "네가 못 돌면 벌금", lines: 4 },
      { from: "와꾸 와꾸 잘 돌아라", to: "핑핑 잘 돌아라", lines: 2 },
    ],
  },
  {
    title: "동정", revid: 143723, // 청년조선 1934.10
    errata: [
      ["미처 자기 얻기가", "미처 자리 얻기가"],
      ["물을 긷스빈다", "물을 긷습니다"],
      ["병을 말하시 싫고", "병을 말하기 싫고"],
      ["시인해 버렸스빈다", "시인해 버렸습니다"],
      ["목마픈데", "목마른데"],
      ["지금 몸갑이", "지금 몸값이"],
      ["돈 벌이 처 넣었지요", "돈 벌어 처 넣었지요"],
      ["남편을 생가하며", "남편을 생각하며"],
      ["포켓어 넣어줄 때마나", "포켓에 넣어줄 때마다"],
      ["그래서 팍 막 쓰며", "그래서 이불을 팍 막 쓰며"],
    ],
    // '…동정을 해서 죽었는지? 안해서 죽었는지? 어느 한 가지에 있으리라고 …': one sentence.
    noSplit: ["동정을 해서 죽었는지?", "안해서 죽었는지?"],
  },
  {
    title: "모자", revid: 250851, // 개벽 1935.1
    errata: [
      ["애희네 집에서 쫑기어", "애희네 집에서 쫓기어"],
      ["설마한들 내쫑을까", "설마한들 내쫓을까"],
      ["아팠다. 다라서 그의", "아팠다. 따라서 그의"],
      ["「 우리는 아무리", "「우리는 아무리"],
      [" 」", "」", 3],
      ["그는 눈을 들었다.눈송이에", "그는 눈을 들었다. 눈송이에"],
    ],
    // Ellipses typed as full stops in both transcriptions ('……' and '…….' in print).
    punctuation: [
      [/\.{6} \./g, "…….", 2],
      [/\.{6}/g, "……", 4],
      [/(?<=[가-힣]) +(?=[!?])/g, "", 1],
    ],
    // '…직각하였을 때, 나는 죽는 구나! 참말 죽는구나 하는 생각이 버쩍 들었다.'
    noSplit: ["나는 죽는 구나!"],
  },
  {
    title: "원고료 이백원", revid: 120266, // 신가정 1935.2
    errata: [
      // A line the Wikisource text skipped (gongu 9000011).
      ["나 역시 별다른 인간이 어떻거나, 동경으로", "나 역시 별다른 인간이 못 된다는 것을 깨닫자 그 말로는 타락할 것밖에 없는 듯…… 그러면 어디로 어떡허나. 동경으로"],
      ["무시무시할이만큼", "무시무시하리만큼"],
      // Another skipped line, and two slips (gongu 9000011).
      ["그 괴롬은 없어지지 않고 날마다 털목도리 자켓을 짠다 시계를 가진다 지금 생각하면", "그 괴롬은 없어지지 않고 날마다 달마다 자라만 가더구나. 동무들은 양산을 가진다, 세루 치마 저고리를 입는다, 털목도리 자켓을 짠다, 시계를 가진다. 지금 생각하면"],
      ["그 실을 만져 보다는 앞서는", "그 실을 만져 보다가는 앞서는"],
      ["지식까지라고 우리", "지식까지라도 우리"],
      ["지금은 염집 부인들도 양산을 가자지만", "지금은 여염집 부인들도 양산을 가지지만"],
      ["내 머리를 메만진다", "내 머리를 매만진다"],
      // Ellipses typed as full stops; the gongu text has '……'.
      ["....", "……", 7],
      ["...", "……", 2],
    ],
  },
  {
    title: "해고", revid: 120288, // 신동아 1935.3
    errata: [
      ["그더러 도와달아지", "그더러 도와달라지"],
      ["구구하면 산산이 해졌다", "구구하면 산산이 헤졌다"],
      ["온 전식이", "온 전신이"],
      ["아버니 앞으로", "아버지 앞으로"],
      ["극상하여 어엉초로나", "극상하여 이엉초로나"],
      ["짚신을 알마든지", "짚신을 얼마든지"],
      ["만일 그가 곁에 엤다면", "만일 그가 곁에 있다면"],
      ["요 간사한 놈만!", "요 간사한 놈아!"],
      ["무릎이 아파 한참 못 자고도", "무릎이 아파 한잠 못 자고도"],
      ["온몸을 부르르 떨면 이렇게", "온몸을 부르르 떨며 이렇게"],
      ["등에 거머지고", "등에 걸머지고"],
      // A sentence the Wikisource text skipped, and two dropped words (gongu 9000018).
      ["면장 앞에 섰는 듯이 그는 눈물이 글썽글썽하였다.", "면장 앞에 섰는 듯이 그는 눈을 부릅뜨고 소리쳤다. 그때 무심히 눈에 띈 볏짚 낟가리며 조짚 낟가리! 그는 눈물이 글썽글썽하였다."],
      ["볏짚으로터 옮아오는", "볏짚으로부터 옮아오는"],
      ["주인 영감의 말에 헛된 삶을", "주인 영감의 말에 마취되어 헛된 삶을"],
      // Words run together (gongu 9000018: '그는 머리를', '긴 왕골대를').
      ["그는머리를", "그는 머리를"],
      ["긴왕골대를", "긴 왕골대를"],
    ],
  },
  {
    title: "번뇌", revid: 120271, // 신가정 1935.6–7
    errata: [
      ["보툴[홀아비]", "보툴"],
      ["'사께와 나미다가(술은 눈물인가?)를", "'사께와 나미다가'를"],
      ["가께아시(달음박질)", "가께아시"],
      ['"……글세……?"', '"……글쎄……?"'],
      ["그러데 어느 날 나는 적다엥게", "그런데 어느 날 나는 적당에게"],
      ["만두 몇 개만 포켓어 넣어", "만두 몇 개만 포켓에 넣어"],
      ["모임이 아닙니까. 어쨌든 간도의 군중처럼 각오를 하고 뛰쳐나온 사람들의 모임이 아닙니까. 어쨌든 간도의", "모임이 아닙니까. 어쨌든 간도의"],
      ["돈벌이 더나고", "돈벌이 떠나고"],
      ["저목공우너에서", "저목공원에서"],
      ["눈치만은 알아습니다", "눈치만은 알았습니다"],
      ["나느 ", "나는 ", 4],
      ["되었느며", "되었으며"],
      ["바로 말하며 지금이라도", "바로 말하면 지금이라도"],
      ["이러 타락할 일이", "이런 타락한 일이"],
      ["들어가기 때무네", "들어가기 때문에"],
      ["나는 도룩 주저앉았지요", "나는 도루 주저앉았지요"],
      ["머리털이 떨이도록", "머리털이 떨리도록"],
      ["아차 대문이다 걸고", "아차 대문이나 걸고"],
      // R's account closes here before the listener's reply (OKHC 9000005: '빨아주었습니다.”').
      ["동지들의 옷까지도 빨아주었습니다.\n\n", "동지들의 옷까지도 빨아주었습니다.\"\n\n"],
      // Stops that slid past the space (OKHC 9000005: '들리더이다. 나는', '왔습니다. 그러고').
      ["들리더이다 .나는", "들리더이다. 나는"],
      ["왔습니다 .그러고", "왔습니다. 그러고"],
      ["중국인의상점까지", "중국인의 상점까지"],
    ],
    // The short last sentences of two of R's paragraphs stay with the sentence before them.
    noSplit: ["빙빙 돌았지요.", "그만 참을 수 없어서 일어났나이다."],
  },
  {
    title: "지하촌", revid: 324171, // 조선일보 1936.3.12–4.3
    errata: [
      ["「너까짓 것에게 시집가 -하는 큰년의 말이 들리는 듯해서 그는 시름없이 밖을 내다보았다,", "「너까짓 것에게 시집가」 하는 큰년의 말이 들리는 듯해서 그는 시름없이 밖을 내다보았다."],
      ["응 .그래.", "응. 그래."],
      [" 」", "」", 8],
      // A name split from its suffix, the only one in the story (everywhere else '칠성이는').
      ["칠성 이는 잠잠히", "칠성이는 잠잠히"],
    ],
    // Typing artefacts: ellipses typed as comma and dot runs (with any spaces in and before them), hyphen
    // dashes, and the space before '!' / '?'.
    punctuation: [
      [/ ?(?:[,.] ?)*(?:,[,.]|\.\.)(?: ?[,.])*/g, "……", 34],
      [/-{2,}/g, "――", 13],
      [/(?<=[가-힣 ,.])-(?=[가-힣])|(?<=[가-힣])-(?=$|\n)/g, "―", 4],
      [/(?<=[가-힣]) +(?=[!?])/g, "", 17],
    ],
    // Full stops after connective endings in the narration ('…끼어. 그의 코밑이 매워'): left as they stand,
    // but never a passage boundary.
    noSplit: [
      "밀짚모자를 연신 내려쓰나.", "먼지가 연기같이 끼어.", "햇발이 길게 드리웠고.", "새삼스러이 더 쏘고.", "햇빛같이 빛나고.",
      "숨이 하늘에 닿고.", "눈을 크게 뜨고.", "파리가 와그르.", "땀이 비오듯하고.", "똥내가 훅 끼치므로.", "눈치를 살피나.",
      "어루만지기만 하고.", "몸이 고달팠겠고.", "물어야지 할 때.", "군데군데 해졌고.", "하는 생각이 들며.", "겁을 먹었으나.",
      "사람들이 연락부절하고.", "날아오는 것같다가도.", "맞으면서도 가겠으나.", "낙수물 소리 요란하고.", "엿보려 할 때.",
      "손을 내밀었으나.", "시선이 옮겨질 때.", "귀에 거치지 않고.", "밖을 바라보고.", "잠잠히 들으며.",
      "떨어지지 않을 뿐 아니라.", "무슨 말이든지 해야 할 터인데.", "뻐개고 들여다보니.",
    ],
    joinSpeech: ["어머니는 흥분이 되어 이렇게 중얼거린다."],
  },
  {
    title: "산남", revid: 120270, // 신동아 1936.8
    errata: [
      ["편지를 읽고 난 뒷면 무뚝 이렇게", "편지를 읽고 난 뒤면 문뜩 이렇게"],
      ["턱이 보이고 그리고부터 얼굴", "턱이 보이고 그리로부터 얼굴"],
      ["이번 가서 만이르 어머니를", "이번 가서 만일 어머니를"],
      ["치맛자락을 쥐어 당시면서", "치맛자락을 쥐어 당기면서"],
      ["홍수에 묻혀 머르만 들고", "홍수에 묻혀 머리만 들고"],
      ["공포에 떨고 지는 듯하였습니다", "공포에 떨고 있는 듯하였습니다"],
      ["절벽에 반즘 내밀고", "절벽에 반쯤 내밀고"],
      ["한참이나 갈핀를 못 잡고", "한참이나 갈피를 못 잡고"],
      ["잠방이 가랑이 짖어진", "잠방이 가랑이 찢어진"],
      ["흙을 허비고 돌를 꺼내어", "흙을 허비고 돌을 꺼내어"],
      ["차는 미는 승객들은", "차를 미는 승객들은"],
      ["이듵날 오후", "이튿날 오후"],
      ["보통 키에서 훨씬넘어", "보통 키에서 훨씬 넘어"],
      // A sentence the Wikisource text skipped (gongu 9000007).
      ["차는 그 물을 박차고 내달았습니다.", "차는 그 물을 박차고 내달았습니다. 가솔린내는 향기롭게 풍기고 발동기는 용기있게 퉁퉁거렸습니다."],
    ],
    // The afterthought '근년에 내 신경이 좀 과민해진 데서 이러한지는 몰라도.' stays with its sentence.
    noSplit: ["소름이 끼치곤 하였습니다."],
  },
  {
    title: "어둠", revid: 120269, // 여성 1937.1–2
    errata: [
      // Broken glosses of the Japanese hospital words.
      ["십뿌( :찜질수건)", "십뿌"],
      ["가오루( :향기)", "가오루"],
      ["도다나(戶 :찬장)", "도다나"],
      ["쯔메쇼(話所:대기실)", "쯔메쇼"],
      ["소독가마[消독 ]곁으로", "소독가마 곁으로"],
      ["후꾸마꾸간즈[ ]", "후꾸마꾸간즈"],
      ["아끼라메(체념)", "아끼라메"],
      ["땀에 어릉진 옷은 유리같이", "땀에 어룽진 옷은 유지같이"],
      // The lost marks of '오빠!' and a lost space (gongu 9000009).
      ["해쓱해서?오빠!?하고", "해쓱해서 ‘오빠!’ 하고"],
      ["뜨거워진다.그는", "뜨거워진다. 그는"],
      ["침대에 걸어않았다", "침대에 걸어앉았다"],
      ["때는 흘렸다", "때는 흘렀다"],
      ["책상 위를 정동하는", "책상 위를 정돈하는"],
      ["저 사니이를", "저 사나이를"],
      ["흰수염 긑이", "흰수염 끝이"],
      ["입원화자들의", "입원환자들의"],
      ["흩어졌고 기기로부터", "흩어졌고 거기로부터"],
      ["전등을 문정에 달고", "전등을 문전에 달고"],
      ["손끝에서는 그림 냄새가", "손끝에서는 크림 냄새가"],
      ["털썩 주저앉아다", "털썩 주저앉았다"],
      ["영실이를 탈의소롤", "영실이를 탈의소로"],
      ["다리를 곡 누르니", "다리를 꼭 누르니"],
      ["환자가 없을 알았던지", "환자가 없음을 알았던지"],
      ["병원 현에 들어서니", "병원 현관에 들어서니"],
      ["그는 얼른손등을", "그는 얼른 손등을"],
    ],
    // The siren's words and the verb that reports them ('"너의 오빠는 사형당하였단다. 우웅우웅." 외치는
    // 듯 호소하는 듯 땅을 울리고 …'): one sentence.
    noSplit: ['사형당하였단다. 우웅우웅."'],
    joinSpeech: ["이렇게 얼리면서도 오빠도"],
  },
  {
    title: "마약", revid: 120273, // 여성 1937.11
    errata: [
      ["구두밭에 채여", "구두발에 채여"],
      ["부딪치는 풀입", "부딪치는 풀잎"],
      ["보득일 어절꼬'", "보득일 어쩔꼬'"],
      ["퍼렇게 멍인 진 자욱", "퍼렇게 멍이 진 자욱"],
      ["누린대가", "누린내가"],
      ["보득 어머니는 이 바에", "보득 어머니는 이 밤에"],
      ["자정이 훨씬 지나 가는 머리를", "자정이 훨씬 지나 그는 머리를"],
      // A stray stop after the cry (gongu 9000003: '떼야!떼야!정신이').
      ["떼야! 떼야!. 정신이", "떼야! 떼야! 정신이"],
    ],
    // '떼야! 떼야! 정신이 까무루루해서 이렇게 부르짖다가 …': one sentence.
    noSplit: ["떼야! 떼야!"],
  },
];

const REVIDS = STORIES.map((s) => s.revid);

// One Wikisource request for the whole work, shared by every book's load (cached under .cache/web/ko/ws).
let batch;
const pageOf = async (helpers, revid) => {
  batch ??= wsBatch(helpers, { revids: REVIDS }, { name: "kang-kyeong-ae" });
  return wsGet(await batch, revid).content;
};

/** Applies [regex (global), replacement, count] rules in order; each must match exactly `count` times. */
function applyCounted(text, rules, label) {
  let out = text;
  for (const [re, to, count] of rules) {
    const found = (out.match(re) ?? []).length;
    if (found !== count) throw new Error(`${label}: ${re} matched ${found} time(s), expected ${count}`);
    out = out.replace(re, to);
  }
  return out;
}

/** The story as one text: headings as '== … ==' lines, one paragraph per block, errata applied, glosses gone. */
export function storyText(story, raw) {
  const label = `kang-kyeong-ae-fiction ${story.title}`;
  const cleaned = normalizeKo(cleanWikitext(raw));
  let text = splitHeadings(cleaned)
    .map((s) => [s.title ? `== ${s.title} ==` : "", ...paragraphs(s.body)].filter(Boolean).join("\n\n"))
    .join("\n\n");
  if (story.end) {
    const at = text.indexOf(story.end.at);
    if (at < 0 || text.indexOf(story.end.at, at + 1) >= 0) throw new Error(`${label}: end mark not found once`);
    text = text.slice(0, at) + story.end.keep;
  }
  text = applyErrata(text, story.errata ?? [], label);
  text = applyCounted(text, story.punctuation ?? [], `${label} punctuation`);
  return stripHanjaGlosses(text);
}

/** [{ label, paragraphs }] for one story. */
export function storySections(story, raw) {
  const sections = splitHeadings(storyText(story, raw)).map((s) => ({ title: s.title, paras: paragraphs(s.body) }));
  if (story.chapters) {
    const titles = sections.map((s) => s.title);
    if (titles.join("|") !== story.chapters.join("|")) throw new Error(`kang-kyeong-ae-fiction ${story.title}: chapters ${titles.join(", ")}`);
    return sections.map((s, i) => ({ label: `제${i + 1}장 ${s.title}`, paras: s.paras }));
  }
  if (sections.length !== 1 || sections[0].title) throw new Error(`kang-kyeong-ae-fiction ${story.title}: unexpected headings`);
  const paras = sections[0].paras;
  if (story.prologue) {
    // The 원소 legend, before the novel's only ornament (🙝🙟).
    const cut = paras.findIndex(isBreak);
    if (cut < 0) throw new Error(`kang-kyeong-ae-fiction ${story.title}: no prologue break`);
    return [
      { label: story.prologue, paras: paras.slice(0, cut) },
      { label: story.title, paras: paras.slice(cut + 1) },
    ];
  }
  return [{ label: story.title, paras }];
}

// ── Sentences that run on ─────────────────────────────────────────────────────
// The chunker ends a Korean sentence at '.', '?' or '!' (optionally inside a closing quotation mark)
// before a space. It runs on only after a closing mark followed by a form of 하다 or the quotative 라
// ('…랴오." 했습니다'), so it would still end a sentence at a bare '?' or '!' ('…있는가? 하는 생각이',
// '땅! 땅! 쳤다', '왜 그러냐? 고 반문을'), before the other continuations ('…" 소리를 냅다 지르고') and
// inside every thought in ‘…’ / '…' / 〈…〉, and it never joins a paragraph that opens with the quotative
// ('"…갔누?"' / '하고 중얼거렸다'). Such places get NOSPLIT (U+2063 INVISIBLE SEPARATOR) between the
// punctuation and the space: no boundary is seen there, and it is removed from the finished passages.
// (Where a closing mark is followed by a form of 하다, the mark only repeats what the chunker does.)
const NOSPLIT = String.fromCharCode(0x2063);
const unmark = (text) => text.split(NOSPLIT).join("");
/** A protected sentence may not grow past this (the Korean passage cap is 488; most passages are ≤ 240). */
const SENTENCE_MAX = 300;
/** The Korean `min` (120 × 0.75): a shorter paragraph inside a multi-paragraph speech joins the next one. */
const RUN_MIN = scaled(120, "ko");

// What continues the sentence of a quotation or a question: the quotative verbs and particles.
const CONTINUES = "하고는|하고|하는(?! 수)|하였다|하였고|하였수|하였습니다|했습니다|했다|하며|하면서|하여|하던|하기까지|하리만큼|하니|라고|고|는|쳤다|소리를|소리까지";
/** '…?' / '…!' or terminal punctuation inside a closing mark, a space, then a continuation. */
const BEFORE_CONTINUATION = new RegExp(`([!?]+|(?:[.!?]+|…+)["'”’」』〉]+)(?= (?:(?:${CONTINUES})(?=[\\s,.!?…]|$)|하자(?=[\\s,])|소리[치질]))`, "g");
/**
 * A short question or exclamation (≤ 15 characters) that runs on into a protected continuation drags
 * the '?' / '!' before it along: '어디 갔을까? 어머니가? 하고', '그리고 이십원! 이십원 배당! 하고',
 * '내일은 병원에를 가야지! 꼭 가야지! 하였다'.
 */
const SHORT_CHAIN = new RegExp(`([!?]+)(?= [^\\s.!?…"'”’」』〉“‘「『〈${NOSPLIT}][^.!?…"'”’」』〉“‘「『〈${NOSPLIT}]{0,14}[!?]+${NOSPLIT})`, "g");
/** A paragraph that opens with a quotative finishes the speech before it ('"…!"' / '하고 불렀다.'). */
const QUOTATIVE_START = /^(?:(?:하고는|하고|하는(?! 수)|하였다|하며|하던|했다|했습니다|하였습니다|소리를|소리까지)(?=[\s,.!?…]|$)|하자(?=[\s,])|소리[치질])/;
const CLOSES_SPEECH = /["'”’」』〉]$/;
const OPENS_QUOTE = /^["'“‘「『〈]/;

/**
 * Where the paragraph's closing speech starts, when the paragraph ends with a whole quotation in the
 * book's style: the offset of its opening mark (0 when the paragraph is all speech), else -1.
 */
function finalSpeechStart(p, style) {
  const [open, close] = QUOTE_MARKS[style];
  if (!p.endsWith(close) || quoteDepthAfter(p, style) !== 0 || continuesQuotation(p, style)) return -1;
  let start = -1;
  for (let at = p.indexOf(open); at >= 0; at = p.indexOf(open, at + 1)) {
    if (quoteDepthAfter(p.slice(0, at), style) === 0 && (style !== "straight" || at === 0 || /[\s(\[]/.test(p[at - 1]))) start = at;
  }
  return start;
}

/** The book's nouns and pronouns, as far as the narration shows them: every word that takes the genitive 의 or the dative 에게 ('그의', '선비에게'). */
export function nounsOf(text) {
  const nouns = new Set();
  for (const m of text.matchAll(/(?<![가-힣])([가-힣]+?)(?:의|에게)(?![가-힣])/g)) nouns.add(m[1]);
  return nouns;
}

/**
 * True when the paragraph's first clause names a subject or topic of its own ('그는 …', '할멈은 …',
 * '그때 첫째는 …', '옥이도 …') before its verb, so it does not finish the sentence of a speech's lead-in.
 * A subject is a noun of the book with 은/는/이/가/도/께서; a name with the suffix 이 counts by its bare
 * form ('예쁜이는': '예쁜의').
 */
export function opensWithSubject(p, nouns) {
  for (const word of p.split(/[,.!?…]/)[0].split(" ").slice(0, 3)) {
    const m = /^([가-힣]+?)(?:은|는|이|가|도|께서)$/.exec(word);
    if (m && (nouns.has(m[1]) || (m[1].length > 1 && m[1].endsWith("이") && nouns.has(m[1].slice(0, -1))))) return true;
    // The clause's own verb came first ('부르고 나서 …', '찾으나 대답이 없었다', '생긋 웃었다').
    if (/(?:고|며|면서|으나|니|자|다가|다)$/.test(word)) return false;
  }
  return false;
}

/**
 * Joins a paragraph to the speech whose sentence it finishes: one that opens with a quotative
 * ('"…!"' / '하고 불렀다.'), and narration with no subject of its own after a speech whose lead-in
 * ends with a comma — the speaker's clause still waits for its verb ('이서방은, "첫째야!"' / '부르고
 * 나서 …', '그는 하늘을 쳐다보며, "눈이 오는데……."' / '이렇게 중얼거렸다.'). A join that would make a
 * sentence longer than SENTENCE_MAX is not made. A paragraph that opens with one of `joinSpeech` (the
 * story's list) is always joined; it must follow a closing mark and keep the sentence within SENTENCE_MAX.
 * `joinFound[n]` counts the paragraphs joined by `joinSpeech[n]`.
 */
function joinQuotatives(paras, style, splitSentences, nouns, joinSpeech = [], joinFound = []) {
  const out = [];
  const tooLong = (text) => splitSentences(text).some((s) => s.length > SENTENCE_MAX);
  for (const p of paras) {
    const prev = out.at(-1);
    let join = false;
    const listed = joinSpeech.findIndex((opening) => p.startsWith(opening));
    if (listed >= 0) {
      const what = `kang-kyeong-ae-fiction: joinSpeech "${joinSpeech[listed]}"`;
      if (prev === undefined || isBreak(prev) || !CLOSES_SPEECH.test(prev)) throw new Error(`${what} does not follow a closing mark`);
      if (tooLong(`${prev}${NOSPLIT} ${p}`)) throw new Error(`${what} makes a sentence over ${SENTENCE_MAX} characters`);
      joinFound[listed]++;
      join = true;
    } else if (prev !== undefined && !isBreak(prev) && !isBreak(p) && CLOSES_SPEECH.test(prev)) {
      if (QUOTATIVE_START.test(p)) join = true;
      else if (!OPENS_QUOTE.test(p) && !opensWithSubject(p, nouns)) {
        const start = finalSpeechStart(prev, style);
        const leadIn = start > 0 ? prev.slice(0, start).trim() : start === 0 ? out.at(-2) : undefined;
        join =
          leadIn !== undefined && !isBreak(leadIn) && /[^"'”’」』〉],$/.test(leadIn) &&
          quoteDepthAfter(leadIn, style) === 0 && !continuesQuotation(leadIn, style) && !tooLong(`${prev}${NOSPLIT} ${p}`);
      }
    }
    if (join) out[out.length - 1] = `${prev}${NOSPLIT} ${p}`;
    else out.push(p);
  }
  return out;
}

/**
 * Each song ({ from, to, lines }: its first and last line and its length in lines; the source sets
 * every line as a paragraph of its own) becomes one paragraph with one line per '\n', every sentence
 * end in it protected, so it is never cut. A `framed` song is also joined to the paragraphs on either
 * side, protected where they meet it, so the sentence that announces it and the one after it stay in
 * its passage. `found[n]` counts the songs joined; `texts` collects each song's text for setOffSongs.
 */
function joinSongs(paras, songs, found, texts) {
  let out = paras;
  for (const [n, { from, to, lines, framed = false }] of songs.entries()) {
    for (let first = out.indexOf(from); first >= 0; first = out.indexOf(from, first + 1)) {
      if (out[first + lines - 1] !== to) continue;
      const block = out.slice(first, first + lines);
      if (block.some((p) => isBreak(p) || p.length > 40)) throw new Error(`kang-kyeong-ae-fiction: song "${from}" is not ${lines} lines ending "${to}"`);
      texts?.add(block.join("\n"));
      let song = block.join("\n").replace(/([.!?]+|…+)(?=[ \n])/g, `$1${NOSPLIT}`);
      let [start, end] = [first, first + lines];
      if (framed) {
        const [before, after] = [out[first - 1], out[end]];
        if (before === undefined || after === undefined || isBreak(before) || isBreak(after)) throw new Error(`kang-kyeong-ae-fiction: song "${from}" has no prose on both sides`);
        song = `${before}${NOSPLIT} ${song}${NOSPLIT} ${after}`;
        [start, end] = [first - 1, end + 1];
      }
      out = [...out.slice(0, start), song, ...out.slice(end)];
      found[n]++;
    }
  }
  return out;
}

/** Sets each song off from the prose around it in a passage by a line break, as its lines are. */
export function setOffSongs(text, songTexts) {
  let out = text;
  for (const song of songTexts) out = out.split(` ${song}`).join(`\n${song}`).split(`${song} `).join(`${song}\n`);
  return out;
}

/**
 * A speech that runs over several paragraphs opens a quotation mark and closes it only at the end of
 * its last paragraph (the source's convention). The paragraphs between get the opening mark, as letters
 * do, so the chunker closes and reopens it at every passage boundary and no passage of the speech reads
 * as narration. Paragraphs shorter than RUN_MIN (a shout or the lines of a song inside the speech) join
 * the paragraph after them, as the chunker groups short paragraphs outside a quotation. Only runs that
 * close before any break or freshly opened quotation are changed. A quotation inside the speech, set
 * as its own paragraph after a lead-in that ends with a comma (R's '…조금 있다가,' / '"세수허세요."' in
 * 번뇌), is passed over and kept as it stands.
 */
export function reopenSpeeches(paras, style) {
  const [open] = QUOTE_MARKS[style];
  const out = [];
  const nested = (j) => paras[j].startsWith(open) && /,$/.test(paras[j - 1]) && finalSpeechStart(paras[j], style) === 0;
  for (let i = 0; i < paras.length; i++) {
    const p = paras[i];
    out.push(p);
    if (isBreak(p) || quoteDepthAfter(p, style) === 0) continue;
    let end = -1;
    for (let j = i + 1; j < paras.length; j++) {
      if (isBreak(paras[j]) || (paras[j].startsWith(open) && !nested(j))) break;
      if (continuesQuotation(paras[j], style)) {
        end = j;
        break;
      }
    }
    if (end < 0) continue;
    let pending = "";
    for (let j = i + 1; j <= end; j++) {
      if (nested(j)) {
        if (pending) out.push(open + pending);
        out.push(paras[j]);
        pending = "";
        continue;
      }
      const text = pending ? `${pending} ${paras[j]}` : paras[j];
      if (text.length < RUN_MIN && j < end) pending = text;
      else {
        out.push(open + text);
        pending = "";
      }
    }
    i = end;
  }
  return out;
}

/** The spans of inner thoughts — ‘…’, '…' and 〈…〉 — that are not the book's speech marks. */
function thoughtSpans(p, style) {
  const spans = [];
  const pairs = [["‘", "’"], ["〈", "〉"]].filter(([o]) => o !== QUOTE_MARKS[style][0]);
  for (const [o, c] of pairs) {
    for (let at = p.indexOf(o); at >= 0; at = p.indexOf(o, at + 1)) {
      const close = p.indexOf(c, at + 1);
      const reopen = p.indexOf(o, at + 1);
      if (close >= 0 && (reopen < 0 || close < reopen)) spans.push([at, close + 1]);
    }
  }
  // Straight single quotes: one opens after a space, a bracket or another mark, and the next one closes it.
  let start = -1;
  for (let i = 0; i < p.length; i++) {
    if (p[i] !== "'") continue;
    if (start < 0 && (i === 0 || /[\s(\[“"「『‘]/.test(p[i - 1]))) start = i;
    else if (start >= 0) {
      spans.push([start, i + 1]);
      start = -1;
    }
  }
  return spans;
}

/**
 * Protects the sentence ends in one paragraph that must not be passage boundaries: inside a thought,
 * before a quotative, and the story's `noSplit` list. A thought or quotative is left alone when
 * protecting it would make a sentence longer than SENTENCE_MAX.
 */
function protect(p, { style, noSplit }, splitSentences) {
  if (isBreak(p)) return p;
  const tooLong = (text) => splitSentences(text).some((s) => s.length > SENTENCE_MAX);
  let out = p;
  // Thoughts, from the last to the first so that the offsets of the earlier ones stay valid.
  const spans = thoughtSpans(p, style)
    .sort((a, b) => a[0] - b[0])
    .filter((span, i, all) => i === 0 || span[0] >= all[i - 1][1]);
  for (const [from, to] of spans.reverse()) {
    const span = out.slice(from, to);
    const inner = span.replace(/([.!?]+|…+)(?= )/g, `$1${NOSPLIT}`);
    const candidate = out.slice(0, from) + inner + out.slice(to);
    if (inner !== span && !tooLong(candidate)) out = candidate;
  }
  // Quotatives after a question, an exclamation or a closed quotation.
  out = out.replace(BEFORE_CONTINUATION, (m, punct, offset, whole) =>
    tooLong(whole.slice(0, offset) + punct + NOSPLIT + whole.slice(offset + m.length)) ? m : punct + NOSPLIT,
  );
  // … and the short questions and exclamations chained before them, one link per pass.
  for (let before = ""; before !== out; ) {
    before = out;
    out = out.replace(SHORT_CHAIN, (m, punct, offset, whole) =>
      tooLong(whole.slice(0, offset) + punct + NOSPLIT + whole.slice(offset + m.length)) ? m : punct + NOSPLIT,
    );
  }
  // The story's own list ('…끼어. 그의 코밑이').
  for (const words of noSplit) out = out.split(`${words} `).join(`${words}${NOSPLIT} `);
  if (tooLong(out) && !tooLong(p)) throw new Error(`kang-kyeong-ae-fiction: a protected sentence is over ${SENTENCE_MAX} characters near "${unmark(out).slice(0, 40)}"`);
  return out;
}

/** Checks that each of the story's `noSplit` entries occurs exactly once, followed by a space. */
function checkNoSplit(story, sections) {
  const all = sections.flatMap((s) => s.paras).join("\n");
  for (const words of story.noSplit ?? []) {
    const n = all.split(`${words} `).length - 1;
    if (n !== 1) throw new Error(`kang-kyeong-ae-fiction ${story.title}: noSplit "${words}" found ${n} time(s)`);
  }
}

/**
 * One section's paragraphs, ready for grouping: songs joined, speeches reopened, quotatives joined (a
 * reopened paragraph's lead-in is inside the speech, so it is not taken for the narrator's),
 * run-ons protected. `nouns`: the book's nouns (nounsOf); `songsFound` counts how often each of
 * `songs` was joined, and `songTexts` (a Set) collects their texts; `joinFound` likewise counts the
 * paragraphs joined by each of `joinSpeech`.
 */
export function prepareParagraphs(paras, { style, noSplit = [], songs = [], songsFound = songs.map(() => 0), songTexts, joinSpeech = [], joinFound = joinSpeech.map(() => 0), nouns = nounsOf(paras.join("\n")), splitSentences }) {
  const reopened = reopenSpeeches(joinSongs(paras, songs, songsFound, songTexts), style);
  return joinQuotatives(reopened, style, splitSentences, nouns, joinSpeech, joinFound).map((p) => protect(p, { style, noSplit }, splitSentences));
}

const books = STORIES.map((story) => ({
  title: story.title,
  load: (helpers) => pageOf(helpers, story.revid),
  units: (raw, { groupProse, splitSentences, detectQuoteStyle, renderUnits }) => {
    const sections = storySections(story, raw);
    checkNoSplit(story, sections);
    const quoteStyle = detectQuoteStyle(sections.flatMap((s) => s.paras).join(" "));
    const songs = story.songs ?? [];
    const songsFound = songs.map(() => 0);
    const songTexts = new Set();
    const nouns = nounsOf(sections.flatMap((s) => s.paras).filter((p) => !isBreak(p)).join("\n"));
    const joinSpeech = story.joinSpeech ?? [];
    const joinFound = joinSpeech.map(() => 0);
    const options = { style: quoteStyle, noSplit: story.noSplit, songs, songsFound, songTexts, joinSpeech, joinFound, nouns, splitSentences };
    const prepared = sections.map(({ label, paras }) => ({ label, paras: prepareParagraphs(paras, options) }));
    songs.forEach((song, n) => {
      const times = song.times ?? 1;
      if (songsFound[n] !== times) throw new Error(`kang-kyeong-ae-fiction ${story.title}: song "${song.from}" found ${songsFound[n]} time(s), expected ${times}`);
    });
    joinSpeech.forEach((opening, n) => {
      if (joinFound[n] !== 1) throw new Error(`kang-kyeong-ae-fiction ${story.title}: joinSpeech "${opening}" found ${joinFound[n]} time(s)`);
    });
    // A passage cut where a song starts or ends keeps the line break that sets the song off as its
    // joinBefore, so a later merge sets it off again; one that opens a scene after the first opens after
    // a hard break (groupSceneUnits).
    const units = prepared.flatMap(({ label, paras }) => {
      const passages = groupSceneUnits(groupProse, paras, {
        quoteStyle,
        onDrop: (text) => {
          // Over the length cap, or a fragment under minKeep that could not merge into the passage before it.
          console.warn(`kang-kyeong-ae-fiction ${story.title}: dropped a passage (${text.length} characters): ${text.slice(0, 60)}…`);
        },
        // With the marks groupProse added at each passage's edges, which its unit keeps for a later merge.
        marks: true,
      });
      return keepBreaks(passages, renderUnits(passages, (text) => setOffSongs(unmark(text), songTexts))).map((unit) => ({ section: label, ...unit }));
    });
    return keepPlayable(units, {
      ...story.playable,
      onDrop: (unit, reason) => {
        console.warn(`kang-kyeong-ae-fiction ${story.title}: unplayable (${reason}): ${unit.text.slice(0, 60)}…`);
      },
    });
  },
}));

export default {
  id: "kang-kyeong-ae-fiction",
  title: "강경애 소설선",
  englishTitle: "The Human Problem and Other Stories",
  language: "ko",
  author: "강경애",
  category: "series-canons",
  yearLabel: "1931–1937",
  description: "장편 『인간문제』와 「소금」, 「지하촌」을 비롯해 황해도 농촌에서 간도까지 굶주림과 계급, 여성의 삶을 그린 소설 열아홉 편.",
  books,
};

export { STORIES };

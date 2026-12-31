// 마의태자 (The Hemp-Clad Crown Prince), 이광수, serialised in 동아일보 1926-05-10 – 1927-01-09.
//
// Source: Korean Wikisource, the 17 chapter subpages 마의태자/제1장 … 제17장, pinned by revid (one
// api.php batch). 공유마당/OKHC has the same keyed transcription with page numbers and extra spaces,
// so it was used only to check the errata below, never as text.
//
// Cleaning, per chapter: the wiki furniture goes (header, footer, heading, categories), hard wraps
// (all at word boundaries) are joined with a space, the 40 ASCII <…> inner-speech marks become 〈…〉
// (cleanWikitext), the errata table fixes the keyed text's confirmed slips, and the shared policy
// strips the all-Hanja glosses after Hangul words. The Classical Chinese lines the characters quote or
// write stay, with the author's Korean renderings after them.
//
// What the errata fix (each entry must match exactly once, or the build throws):
// - Displaced punctuation. Where a sentence ended at a line end, its period or comma slipped one to
//   three words into the next line ('들어간다 노인들과 길가에 있던 . 백성들은'); a speech's opening 『
//   and its first words' marks slipped the same way ('…들어와, 마마 마마 지금 『 , , 용덕아기를'),
//   which also lost the paragraph break before the speech. The marks go back, in their order.
// - Dittographies: a line or a block typed twice ('…원망스러운 듯 하고 부른다. 이 소리에 …'). Only
//   copies that break the sentence are removed; deliberate repetitions ('이 원수를 갚고야 말아요! 이
//   원수를 갚고야 말아요!', 王事急王事急) stay.
// - Stray jamo and keyboard slips: 'ㅓ떤' → '어떤', '보인,ㄴ' (',' for ㅡ) → '보이는', 'ㅍ' for the
//   space bar, ']' and ';' next to Enter and ㅣ, 'ㅡ' typed as a dash.
// - Whole-syllable slips, only where the right form is certain: the same words stand correctly
//   nearby ('나물 캐던 처녀를', '살아 남은 군사를', '조정에서', '젊은 남녀가') or the slip is one
//   adjacent key in an otherwise impossible word ('버리를 조아리며' ㅂ/ㅁ, '상감마나' ㄴ/ㅁ, '곤에
//   잡는다' ㄱ/ㅅ, '섹시들' ㅔ/ㅐ). The typist also wrote the king's name 궁예 for 궁에 after a palace
//   thirteen times ('남별궁예 다다랐다'), split 왕후 into 오아후 three times, and read ㅓ as ㅣ in
//   names and titles (신종 for 선종, 시불한 for 서불한 舒佛邯, '무시운'). One-off misspellings of
//   names are put right (헌승, 원뢰, 유럼, 왕률, 난연, 지헌, 간서).
//   Each chapter's list ends with the slips found by a scan of the whole text: a word used once or
//   twice that is one keystroke (a jamo swapped for another, one dropped or added, two typed out of
//   order) from a word or name used many times, or that the same neighbours surround elsewhere, or a
//   word split by a space. Each was read in its sentence and kept only when the right form is certain;
//   about 390 entries, among them 오아건 for 왕건 (six times), 춘신 for 충신, 얼굴울 for 얼굴을 (10
//   times, beside 53 얼굴을 in the same chapters), 세 달사 for 세달사 (3 of 21) and 어는 for 어느 (10,
//   beside 47; '어제는 어는 고을, 오늘은 어느 고을').
//   Readable oddities that might be the author's (dialect, old spellings, '몸을 숨졌다') stay, and so
//   do consistent variants: 원희 for 원회 (all six times in one stretch of chapter 9, after 25 원회),
//   김 율 for 김률 金律 (every time in chapters 15–16), and the aside '親弓攘薽' (薽 may stand for 甄
//   or 萱; which one cannot be told). So do the text's own spellings: 합창 for 合掌 (57 times, against
//   10 합장), 몽동이 beside 몽둥이, the vowel-harmony 돌어/잡어/닫어, and 잇다/들엇다 for 있다/들었다.
// - A few missing sentence-final periods, wraps and spaces inside a word ('야광 주', '선종·소 허두',
//   '가 노쇠 두레로' for 가노 쇠두레로), the '× ×' / 'x xx x' scene breaks, glosses holding an
//   unreadable Hanja (天□星; the gloss policy removes them anyway), and the closing colophon.
// - Spaces after a gloss: the keyed text has none ('행궁(行宮)앞에'), so stripping the gloss would
//   glue two words; where a new word follows, a space is put after the gloss (gap()).
// Lost syllables (private-use code points), unreadable Hanja in two Classical Chinese lines (一〇之,
// 臣〇等) and the nine spots where words were dropped (LOST_TEXT) are not guessed: the sentences that
// hold them are left out (29 passages; the rest of the card each fell in stays, apartLost), with the
// lead-in that introduces a left-out speech and the end of such a speech when the next card opens with it.
// The 28 asides in Hangul parentheses stay, as the plan says, including the two that read like
// glosses ('수라(임금에게 드리는 밥)', '실싸퀴(실속)'): with no access to the 1926 newspaper or the
// 1928 박문서관 book there is no evidence that an editor added them.
//
// Grouping: each speech is its own paragraph, and the next paragraph finishes the sentence ('하고 …',
// '을 불렀다'), so that line is joined to the speech (joinContinuations); a speech that runs over
// several paragraphs is opened only once in this edition, so its paragraphs are joined too
// (joinSpeeches); sentence ends inside 〈inner speech〉 and 「quoted songs」 are held so that a passage
// never starts in the middle of one. The passages are then aligned with the text, so nothing the
// chunker drops is lost (restoreGaps), and evened out (tidy): a paragraph's short last sentence that
// groupProse pushed onto the next card goes back to its paragraph, a lead-in such as '…하던 끝에,'
// goes with its speech (up to 578 characters when the two are one sentence), and a card under 40
// characters joins a neighbour. The chunker itself now runs any
// 하다/라 form on after a closing mark (〉 included); the joins here still cover what it does not:
// quotatives across paragraphs, particles after a mark ('『…』을 불렀다'), and '통! 하고' with no mark.
//
// Labels: '상편 제1장 허두' … '하편 제17장 마의태자', the parts and chapter titles of the Wikisource
// table of contents.

import { BREAK, cleanWikitext, isBreak, paragraphs, splitHeadings, splitScenes, wsBatch } from "./_wikisource.mjs";
import { applyErrata, normalizeKo, stripHanjaGlosses, unplayable } from "./_ko-text.mjs";
import { keepMarks } from "../../lib/chunker.mjs";
import { byScene } from "../../lib/scenes.mjs";
import { scaled } from "../../lib/languages.mjs";

/**
 * The 17 chapters: pinned revision and the page's heading. The table of contents (page 마의태자) puts
 * 1–12 under 上篇 and 13–17 under 下篇. A chapter's title is its heading without the Hanja gloss
 * ('포석정(鮑石亭)'), as the text drops its glosses.
 */
export const CHAPTERS = [
  [124266, "허두"],
  [124267, "국상"],
  [124268, "아버지"],
  [124269, "수리재"],
  [124270, "원수"],
  [124271, "태백산"],
  [124272, "백의 국선"],
  [124273, "징조"],
  [124274, "풍운"],
  [124275, "사랑과 원수"],
  [124276, "객사"],
  [223599, "배반"],
  [124278, "의는 죽는다"],
  [124279, "사랑은 섧다"],
  [124280, "포석정(鮑石亭)"],
  [124281, "오호 경순"],
  [173106, "마의태자"],
].map(([revid, heading], i) => ({
  n: i + 1,
  revid,
  heading,
  title: heading.replace(/\([一-鿿]+\)/g, ""),
  part: i < 12 ? "상편" : "하편",
}));

/** Citation label: the part (上篇/下篇, read 상편/하편), the continuously numbered chapter and its title. */
export const label = (chapter) => `${chapter.part} 제${chapter.n}장 ${chapter.title}`;

/**
 * A gloss marks where the word before it ends, and the keyed text has no space after it: stripping
 * '행궁(行宮)앞에' would give '행궁앞에'. Where the next word is a new word (not a particle, an ending,
 * 하다 or a title such as 왕자/아기/마마), a space goes after the gloss.
 */
const gap = (glossed) => [glossed, glossed.replace(/([)）])(?=[가-힣])/, "$1 ")];

/** Confirmed slips of the keyed text, by chapter, applied in order to the joined paragraphs. */
export const ERRATA = {
  1: [
    ["들어간다 노인들과 길가에 있던 . 백성들은", "들어간다. 노인들과 길가에 있던 백성들은"],
    ["부르시었다 . 버금마마를", "부르시었다. 버금마마를"],
    gap("문내(門川)물도"), // the next line has '문내 물이야'
    gap("금상(今上)때"),
    gap("이손(伊飡)이하"),
    ["엿듣지나 어니하나", "엿듣지나 아니하나"], // ㅓ for ㅏ
    // Slips found by the rare-word scan (see the header), each confirmed in context:
    ["좋지 않은 모양은 압 보아야", "좋지 않은 모양은 안 보아야"], // ㅂ for ㄴ: 'would rather not see'
    ["듯이 시방을 둘러보더니", "듯이 사방을 둘러보더니"], // ㅣ for ㅏ; 사방을 11 times
  ],
  2: [
    ["하고 부른다. 이 소리에 애꾸눈이 대장은 원망스러운 듯 하고 부른다. 이 소리에 애꾸눈이 대장은 원망스러운 듯이", "하고 부른다. 이 소리에 애꾸눈이 대장은 원망스러운 듯이"],
    ["그 중 ㅓ떤 아이들은", "그 중 어떤 아이들은"],
    ["한다는 것이너, 대궐", "한다는 것이나, 대궐"], // the list runs '…것이나, …것이나'
    ["긴 활도를 둘러", "긴 환도를 둘러"], // the sword (환도) the boy wears; '활도' is no word
    // Slips found by the rare-word scan (see the header), each confirmed in context:
    ["지동이 세 버너이나 난", "지동이 세 번이나 난"], // an extra ㅓ; 번이나 22 times
    ["활을 쏘고 탈을 두르며", "활을 쏘고 칼을 두르며"], // ㅌ for ㅋ; 칼을 두르 elsewhere
    ["북문 밖대숲에서 「 귀기리죽으리", "북문 밖 대숲에서 「귀기리죽으리"], // chapter 1 has '북문 밖 대숲에서'
    ["장난 군이 아이들", "장난군이 아이들"], // 장난군이 five times
  ],
  3: [
    ["왕께서는 욍자의 용모와", "왕께서는 왕자의 용모와"], // ㅣ for ㅏ
    ["무시운 사람이다", "무서운 사람이다"], // ㅣ for ㅓ, as in 시불한/신종 below
    ["마침 그 떼에", "마침 그 때에"], // ㅔ for ㅐ
    ["물었다 일관은 처음에는 . 주저하였으나", "물었다. 일관은 처음에는 주저하였으나"],
    ["누가알랴 . 어서", "누가알랴. 어서"],
    ["아니하였다 . 할 수 없이", "아니하였다. 할 수 없이"],
    ["장난군이 모양이다 사라지고", "장난군이 모양이 다 사라지고"],
    ["폐하께옵서 신의 『 말을 안 믿으실진대", "『폐하께옵서 신의 말을 안 믿으실진대"],
    ["뛰어 들어와, 마마 마마 지금 『 , , 용덕아기를", "뛰어 들어와,\n\n『마마, 마마, 지금 용덕아기를"],
    ["듯하였다. 그러나 자기의 친어머니를 모함한 두 왕후와 듯하였다. 그러나 자기의 친어머니를 모함한 두 왕후와 그 꾀임을", "듯하였다. 그러나 자기의 친어머니를 모함한 두 왕후와 그 꾀임을"],
    ["이를 부드득 같았다. 어머니는 미륵이가 주먹을 불끈 쥐고 이를 부드득 갈았다. 어머니는 미륵이가 주먹을 불끈 쥐고 이를 가는", "이를 부드득 갈았다. 어머니는 미륵이가 주먹을 불끈 쥐고 이를 가는"],
    ["천정성(天□星)", "천정성"],
    ["수리재(□述嶺)", "수리재"],
    // The court astrologer is '간성 일관' and '간성 대내마' in the next lines: the ㅇ of 성 slid onto 이란.
    ["대내마(大奈麻) 간서이란", "대내마(大奈麻) 간성이란"],
    ["『용덕왕저께서", "『용덕왕자께서"], // ㅓ for ㅏ; the same speech has '왕자께서' twice
    // Slips found by the rare-word scan (see the header), each confirmed in context:
    ["옛정을 잊이 못하여", "옛정을 잊지 못하여"], // ㅣ for ㅈ
    ["형제의 정도 잊이 버리고", "형제의 정도 잊어 버리고"], // ㅣ for ㅓ, as 신종/시불한
    ["설 부인을 국문하기로", "설부인을 국문하기로"], // the name 설부인
    ["얼굴울", "얼굴을", 2], // ㅜ for ㅡ; 얼굴을 53 times, in the same chapters
    ["윤훙과 흡사하다", "윤흥과 흡사하다"], // ㅜ for ㅡ; 윤흥 throughout
  ],
  4: [
    ["사람이다 . 그는 어떠한", "사람이다. 그는 어떠한"],
    // Slips found by the rare-word scan (see the header), each confirmed in context:
    ["미륵은 아주 마마에 흡족하여", "미륵은 아주 맘에 흡족하여"], // an extra ㅏ; 맘에 28 times
    ["성 있는 삼도 있고 없는 사람도", "성 있는 사람도 있고 없는 사람도"], // a syllable lost: the parallel '없는 사람도'
  ],
  5: [
    ["것이다 영화마마는 . 뒷대궐마마를", "것이다. 영화마마는 뒷대궐마마를"],
    ["많았다 용덕왕자의 . 무서운 살", "많았다. 용덕왕자의 무서운 살"],
    ["모실 때 다 그때에 위진은 . 경문대왕이라고 쓰는 것이 옳다고 하고, 인홍과 최치원은 당나라 법을 주장하는 젊은 벼슬아치를 보면,\n\n『너희들은 당나라에 가서 살아라!』\n\n하고 소리를 지르는 일이 있었다.\n\n위진파와 인홍파의 싸움이 가장 격렬하기는 대행대왕의 명령을 모실 때다. 그때에 위진은 경문대왕이라고 쓰는 것이 옳다고 하고, 인홍과 최치원은 당나라 벼슬로", "모실 때다. 그때에 위진은 경문대왕이라고 쓰는 것이 옳다고 하고, 인홍과 최치원은 당나라 벼슬로"],
    ["놓지 못하였다. 참새 한 마리가 대관들은 잠시도 맘을 놓지 못하였다.\n\n참새 한 마리가 대관들은 잠시도 맘을 놓지 못하였다. 참새 한 마리가 휘날 아", "놓지 못하였다. 참새 한 마리가 휘날아"],
    ["아프시겠어.』‘하고", "아프시겠어.』 하고"],
    ["없었다.\n\n× × 그러나 이때에", `없었다.\n\n${BREAK}\n\n그러나 이때에`],
    ["이 여화마마를 폐하여", "이 영화마마를 폐하여"], // 영화마마, as 39 times elsewhere
    ["그때에 상내등 위진은", "그때에 상대등 위진은"], // 상대등 위진, as throughout
    ["지그까지 길을 막던", "지금까지 길을 막던"],
    gap("빙고(氷庫)쪽으로"),
    gap("공작터(孔雀址)능에"),
    // Slips found by the rare-word scan (see the header), each confirmed in context:
    ["내기 왜 저 문을", "내가 왜 저 문을"], // ㅣ for ㅏ; the clause before has 내 아버지
    ["큰마마께서 관성 일관을", "큰마마께서 간성 일관을"], // the astrologer 간성 (간성 일관, 간성 대내마)
    ["새로 당나라에 나녀 와당인 모양으로", "새로 당나라에 다녀 와 당인 모양으로"], // ㄴ for ㄷ and a misplaced space: back from 唐 like a 당인 (Tang man)
    ["청련 각 연못", "청련각 연못"], // 청련각 three times
    ["생각 해 본 일은", "생각해 본 일은"], // a space inside the word
    ["이 고아경을 보았다", "이 광경을 보았다"], // ㅇ and ㅏ swapped, as 오아후; 광경을 seven times
    gap("도독(漢州都督)망에"), // the gloss stood between 도독 and 망 (望, candidacy): '한주 도독 망에 오른'
    ["참례하러 들어 온 나는 고목이", "참례하러 들어 온다는 고목이"], // ㄴ for ㄷ and a stray space: a report (고목) that he came
    ["최 지원", "최 치원"], // ㅈ for ㅊ: 최치원 (崔致遠), 치원 49 times
    ["달아나 버렀다", "달아나 버렸다"], // ㅓ for ㅕ
    ["하는 소문이 상안에", "하는 소문이 장안에"], // ㅅ for ㅈ
    ["말을 내거든 만대하는 것이", "말을 내거든 반대하는 것이"], // ㅁ for ㅂ (adjacent keys)
    ["영화마나는 겨우", "영화마마는 겨우"], // ㄴ for ㅁ (adjacent keys)
    ["위진으 곧 빈전", "위진은 곧 빈전"], // the ㄴ lost
    ["큰 활도 빼 들고", "큰 환도 빼 들고"], // ㄹ for ㄴ, as '긴 활도를' in chapter 2
  ],
  6: [
    ["좋아하였다 가끔 . 중으로", "좋아하였다. 가끔 중으로"],
    ["중이 그것을 보더니, 어 그놈 불을 곧잘 『 때겠다.", "중이 그것을 보더니,\n\n『어 그놈 불을 곧잘 때겠다."],
    ["턱을 받치고 서서 쉰다.\n\n미륵은 얼른 소경 모양으로 턱을 받치고 서서 쉰다. 미륵은 얼른 소경 모양으로 지팡이를", "턱을 받치고 서서 쉰다.\n\n미륵은 얼른 소경 모양으로 지팡이를"],
    ["갈길을 잃고 헤맨다. 미륵은 문뜩 자기의 고요한 수풀 속에 갈 길을 잃고 헤맨다. 미륵은 문뜩 자기의 신세를", "갈길을 잃고 헤맨다. 미륵은 문뜩 자기의 신세를"],
    ["그렇다고 참선을 하는 모양도 안 보이고 그렇다고 참선을 하는 모양도 안 보이고", "그렇다고 참선을 하는 모양도 안 보이고"],
    ["대개 선종에게 한두 번씩 혼이 났어도, 좀 못 난 듯한 중이나 약한 중 어린 중들은 대개 선종에게 한두 번씩 혼이 났어도, 좀 못난 듯한 중이나", "대개 선종에게 한두 번씩 혼이 났어도, 좀 못난 듯한 중이나"],
    ["뒷대궐마마가 미륵블을 꿈에 보고 자기를 낳았다고 하던 말대궐마마가 미륵불을 꿈에 보고 자기를 낳았다고 하던 말도", "뒷대궐마마가 미륵불을 꿈에 보고 자기를 낳았다고 하던 말도"],
    // Slips found by the rare-word scan (see the header), each confirmed in context:
    ["미륵은 그 중의 한 초막에서 불을 때아 주고", "미륵은 그 중의 한 초막에서 불을 때어 주고"], // ㅏ for ㅓ; 불을 때어 elsewhere
    ["우리 집에 가서 볼 때어 주면", "우리 집에 가서 불 때어 주면"], // ㅗ for ㅜ: the monk offers food for tending the fire
    ["한번씩 혼 나 중들은", "한번씩 혼난 중들은"], // a split word
    ["남의 싸움이라도 가로 맏았다", "남의 싸움이라도 가로맡았다"], // ㄷ for ㅌ and a split word: 가로맡다
    ["그러나 이려다가는 마침내 붙들린 근심이", "그러나 이러다가는 마침내 붙들릴 근심이"], // ㅕ for ㅓ and ㄴ for ㄹ: the fear of being caught
    ["머리를 까고 중이 되었다", "머리를 깎고 중이 되었다"], // the final ㄲ lost; 머리를 깎 ten times
    ["이런한 생각 이 들어", "이러한 생각이 들어"], // ㄴ for ㄹ (이러한 56 times) and a split word
    ["세 달사", "세달사"], // the temple 세달사 (世達寺), 18 times
    ["마른 중들 같으면", "다른 중들 같으면"], // ㅁ for ㄷ: other monks his age would have disciples
  ],
  7: [
    ["몰랐다 소허가 . 매양", "몰랐다. 소허가 매양"],
    ["싫을 뿐더러 장차 , 천하를", "싫을 뿐더러, 장차 천하를"],
    // 선종 (the young 궁예's name as a monk, 140 times) read as 신종 (ㅓ as ㅣ), here and in chapter 9.
    ["신종은 일찍 지렁이라는", "선종은 일찍 지렁이라는"],
    // Slips found by the rare-word scan (see the header), each confirmed in context:
    ["얼굴울", "얼굴을"], // ㅜ for ㅡ; 얼굴을 53 times, in the same chapters
  ],
  8: [
    ["하였다 이때에 젊은 왕족들 . 중에는", "하였다. 이때에 젊은 왕족들 중에는"],
    ["시작되었다 부드러운 거문고 . 소리와", "시작되었다. 부드러운 거문고 소리와"],
    ["올라 왔다 . 몸에는", "올라 왔다. 몸에는"],
    ["질렀다 그래서 근시하는 . 궁녀들은", "질렀다. 그래서 근시하는 궁녀들은"],
    ["가시었다 문밖에 지키던 . 궁녀들은", "가시었다. 문밖에 지키던 궁녀들은"],
    ["기다렸다 오늘까지라는 . 것이", "기다렸다. 오늘까지라는 것이"],
    ["뿌리치려 하였다 . 그러나", "뿌리치려 하였다. 그러나"],
    ["하였다 그리하였거늘 . 어젯밤", "하였다. 그리하였거늘 어젯밤"],
    ["있었다 혹시 두 . 분이", "있었다. 혹시 두 분이"],
    ["태웠다 향나무가 타서 . 올라", "태웠다. 향나무가 타서 올라"],
    ["점점 더하여졌다 나라에", "점점 더하여졌다. 나라에"],
    ["촛불을 바라보며, 이제 밤이 『 깊었으니", "촛불을 바라보며,\n\n『이제 밤이 깊었으니"],
    ["그는 몸에 비수를 품고 있었다. 그는 몸에 비수를 품고 있었다.", "그는 몸에 비수를 품고 있었다."],
    ["귀신들도 운수 좋은 사람에게는 못 덤빕니다. 사람이 운수가 기울어지게 되면 귀신들도 업신여겨서", "귀신들도 업신여겨서"],
    ["벌써 아내를 내어 쫓은 것은 물로이어니와, 왕과 때에 벌써 아내를 내어 쫓은 것은 물로 이어니와, 왕과 좋아하기", "벌써 아내를 내어 쫓은 것은 물로이어니와, 왕과 좋아하기"],
    ["또 개가 짖는다.\n\n난희가 먹을 같다 말고 이런 생각을 하고 있을 때에, 등잔가로 돌아 갔던 나비가 마주 불을 치고 등잔 밑에 등잔가로 돌아 가던 나비가 마주 불을 치고 등잔 밑ㅇ[ 떨어져 바르르 떨었다. 또 개가 짖는다.", "또 개가 짖는다."],
    ["말을 ㄸ고,", "말을 듣고,"],
    ["무덤이라ㅗ 하였고", "무덤이라고 하였고"],
    ["『역적 위홍아!』] 하고", "『역적 위홍아!』\n\n하고"],
    // Spaces inside a word: 소허 is a name ('선종과 소허'), 야광주 (夜光珠) is one word (a hard wrap), and
    // the song's two verses run '…어느 임 따라 가리 / 한 몸을 둘에 내…' and '우리나 마누라 / 두 임 다…'.
    ["선종·소 허두 사람의", "선종·소허 두 사람의"],
    ["야광 주 모양으로", "야광주 모양으로"],
    ["어느 임 따라 가리한 몸을", "어느 임 따라 가리 한 몸을"],
    ["우리나 마누라두 임 다", "우리나 마누라 두 임 다"],
    // Whole-syllable slips, read from the same words elsewhere in the chapter: '나물 캐던 처녀를' (a dash
    // stood in for 녀), '왕을 모실 처녀' (ㅑ for ㅕ), '왕의 앞에' (황), '항상' (ㅓ for ㅏ).
    ["나물 캐던 처——의", "나물 캐던 처녀의"],
    ["처녀 열 명을 황의 앞에", "처녀 열 명을 왕의 앞에"],
    ["왕을 모실 처냐를", "왕을 모실 처녀를"],
    ["국선은 항성 마음을", "국선은 항상 마음을"],
    // The title 서불한 (舒佛邯, as the gloss reads) read as 시불한, here and in chapter 15; the gloss
    // also stood between the title and '다 무엇이랴' (what is it all).
    ["시불한(舒佛邯)다 무엇이랴", "서불한(舒佛邯) 다 무엇이랴"],
    ["「소 샅은 것」", "「소 같은 것」"], // ㅅ for ㄱ (adjacent keys)
    ["소허와는 항성 튀각", "소허와는 항상 튀각"], // as '국선은 항성' above
    ["표석정 물맞이", "포석정 물맞이"], // ㅛ for ㅗ (adjacent keys); 포석정 25 times, and chapter 15's title
    ["채색 옷을 입고 겨울을 대하니", "채색 옷을 입고 거울을 대하니"], // ㅕ for ㅓ; the paragraph before has '거울을 대하여'
    gap("행궁(行宮)앞에"),
    gap("동녀(童女)열"),
    // Slips found by the rare-word scan (see the header), each confirmed in context:
    ["왕이 없는 공안에", "왕이 없는 동안에"], // ㄱ for ㄷ (adjacent keys)
    ["과연 심홍의 집", "과연 신홍의 집"], // ㅁ for ㄴ; 신홍 throughout
    ["원종은 의기가 있고 애 노는 모략이", "원종은 의기가 있고 애노는 모략이"], // the name 애노 (애노는 14 times)
    ["원종과 예노는 본래", "원종과 애노는 본래"], // ㅖ for ㅐ
    ["아직도 창춘의 호화로운", "아직도 청춘의 호화로운"], // ㅏ for ㅓ
    ["다시 난희를 보고 곁애 있는", "다시 난희를 보고 곁에 있는"], // ㅐ for ㅔ
    ["잠이 둘려 할 때에", "잠이 들려 할 때에"], // ㅜ for ㅡ
    ["위홍의 얼굴과 웃에 묻은", "위홍의 얼굴과 옷에 묻은"], // ㅜ for ㅗ
    ["기록하여 바방 곡곡에", "기록하여 방방 곡곡에"], // the ㅇ lost
    ["신홍의 버리를 단 곳을", "신홍의 머리를 단 곳을"], // ㅂ for ㅁ, as '버리를 조아리며'
    ["손에 있는 주 생각하였다", "손에 있는 줄 생각하였다"], // the ㄹ lost
    ["아무리 늙은 줄울 모르는", "아무리 늙은 줄을 모르는"], // ㅜ for ㅡ, as 얼굴울
    ["젊은 남자도 여려 번", "젊은 남자도 여러 번"], // ㅕ for ㅓ
    ["깨끗한 젊은 가람들이", "깨끗한 젊은 사람들이"], // ㄱ for ㅅ (adjacent keys)
    ["국학의 박사와 이음 난", "국학의 박사와 이름 난"], // the ㄹ lost
    ["좌우의 문인을 부러 놓고", "좌우의 문인을 불러 놓고"], // the ㄹ lost
    ["피눈물이 흐르도 다 남산이", "피눈물이 흐르도다 남산이"], // a split word in the song
    ["장안 백성들은 무두 길에", "장안 백성들은 모두 길에"], // ㅜ for ㅗ
    ["냄새를 따라 데 여 위로", "냄새를 따라 대여 위로"], // the hearse 대여 (大輿), as '대여에서는' just before
    ["무가 먼저 부르기 시작한", "누가 먼저 부르기 시작한"], // ㅁ for ㄴ (adjacent keys)
    ["고개도 도리지 아니하고", "고개도 돌리지 아니하고"], // the ㄹ lost
    ["향곡에 돌아다니는 노래와 글이 자기가 쓴 것은 아니나. 다 뜻이 옳고", "향곡에 돌아다니는 노래와 글이 자기가 쓴 것은 아니나, 다 뜻이 옳고"], // a period after the connective -나 for a comma: one sentence
    ["얼굴울", "얼굴을"], // ㅜ for ㅡ; 얼굴을 53 times, in the same chapters
    ["그래서 선홍은 이미", "그래서 신홍은 이미"], // ㅓ for ㅣ
    ["돌리는 애겸을 꺼려", "돌리는 예겸을 꺼려"], // ㅐ for ㅖ
    ["예감은 마침내 쫓겨", "예겸은 마침내 쫓겨"], // ㅏ for ㅕ
    ["장안대로 상에는", "장안 대로상에는"], // a moved space
    ["희천에 웅도를 가지심이", "회천의 웅도를 가지심이"], // ㅢ for ㅚ, as '회천의 웅도' (回天)
    ["땅에 끓어 엎드려", "땅에 꿇어 엎드려"], // ㅡ for ㅜ
    ["아니하고 배후와 의논하여", "아니하고 태후와 의논하여"], // ㅂ for ㅌ
    ["군사를 임해궁 사문에", "군사를 임해궁 삼문에"], // the ㅁ lost
    ["강론도 들으시고 도 당나라나", "강론도 들으시고 또 당나라나"], // ㄷ for ㄸ
    ["위홍은 문박에", "위홍은 문밖에"], // ㅂ for ㄲ
    ["되었다. 이달은 무섭게 더운 날이었다", "되었다. 이날은 무섭게 더운 날이었다"], // ㄷ for ㄴ
    ["청화마마와 위홍을", "정화마마와 위홍을"], // ㅊ for ㅈ: 정화마마
    ["정화마나", "정화마마", 2], // ㄴ for ㅁ (adjacent keys)
    ["황룡서 마당으로", "황룡사 마당으로"], // ㅓ for ㅏ (adjacent keys)
  ],
  9: [
    ["왔다 더구나 새로 . 즉위한", "왔다. 더구나 새로 즉위한"],
    ["것이요 또 우리들의 , 말이라면", "것이요, 또 우리들의 말이라면"],
    ["울었다 아직 만데 . 사람이", "울었다. 아직 만데 사람이"],
    ["부끄러워하거니와 , 창생을", "부끄러워하거니와, 창생을"],
    ["하는 일이 없었다 본래는", "하는 일이 없었다. 본래는"],
    ["이빨이다 빠지어서", "이빨이 다 빠지어서"],
    ["가만히 귀를 기울여 스님의 종은 주먹으로 눈물을 씻고 가만히 귀를 기울여 스님의 고르지", "가만히 귀를 기울여 스님의 고르지"],
    ["장끼 깃으로 꼬리를 사고 은같이 반짝거리는 날카로운 장끼 깃으로 꼬리를 삼고", "장끼 깃으로 꼬리를 삼고"],
    ["건너 갈 때 울었다. 궁예의 말이 물바래를 치고 샛강을 건너 갈 때에", "건너 갈 때에"],
    ["양길의 몸은 마치 바하고 이러하기를 몇 번 하였건마는 양길의 몸은 마치 바람으로", "양길의 몸은 마치 바람으로"],
    ["아니요, ㅁ맘도", "아니요, 맘도"],
    ["궁예는 맟ㅁ내 더", "궁예는 마침내 더"],
    ["이천 활이; 일제히", "이천 활이 일제히"],
    ["궁예도 그것을 안다 그러나 일년", "궁예도 그것을 안다. 그러나 일년"],
    // the letter's closing mark, after the signature
    ["국궁(北原大將軍梁吉鞠躬) 이라 하였다.", "국궁(北原大將軍梁吉鞠躬)』 이라 하였다."],
    ["신종의 마음에는", "선종의 마음에는"], // see chapter 7
    // a stretch typed twice, the second time with ㄴ for ㅇ: '…다시 강 언덕으로 달려 [다시 강 너덕으로 달려] 왔다'
    ["다시 강 언덕으로 달려 다시 강 너덕으로 달려 왔다", "다시 강 언덕으로 달려 왔다"],
    ["뒷벌(北原)깢 무인지경", "뒷벌(北原)까지 무인지경"], // the ㅣ of 까지 lost
    ["당할 수 없이 쿤 것이라", "당할 수 없이 큰 것이라"], // ㅜ for ㅡ; the sentence goes on '그 큰 괴로움을'
    ["먼지 구름이 높이 피어 롤라", "먼지 구름이 높이 피어 올라"], // ㄹ for ㅇ (adjacent keys)
    ["자기가 왕저라고 나서기로", "자기가 왕자라고 나서기로"], // ㅓ for ㅏ, after '〈나는 왕자다.〉' in the same paragraph
    gap("본진(本陣)중으로"), // the same passage has '본진 중에는'
    // Slips found by the rare-word scan (see the header), each confirmed in context:
    ["선종은 칼을 지에 꽂아", "선종은 칼을 집에 꽂아"], // the ㅂ lost: 칼집
    ["피을", "피를", 2], // ㅇ for ㄹ, twice
    ["어 둠 속애 사라지고", "어둠 속에 사라지고"], // a split word and ㅐ for ㅔ
    ["몇 번 씩 칼을", "몇 번씩 칼을"], // a split word
    ["하고 운회가 더 말하려는", "하고 원회가 더 말하려는"], // ㅜ for ㅝ; 원회 throughout
    ["『그것은 물의일쎄.", "『그것은 불의일쎄."], // ㅁ for ㅂ (adjacent keys); the next sentence has 불의를
    ["아랫 사람이 우리에게 또 물의를", "아랫 사람이 우리에게 또 불의를"], // the parallel '윗사람에게 불의를 하면'
    ["양길이 대리고 온 군사", "양길이 데리고 온 군사"], // ㅐ for ㅔ; 데리고 40 times
    ["사람들이 뛰아 내려 오는", "사람들이 뛰어 내려 오는"], // ㅏ for ㅓ
    ["무서운 다병 접전", "무서운 단병 접전"], // the ㄴ lost: 短兵接戰
    ["칼 든 찰을 바로", "칼 든 팔을 바로"], // ㅊ for ㅍ (adjacent keys)
    ["세 사라마의 검은 갑옷", "세 사람의 검은 갑옷"], // the ㅁ and an extra ㅏ
    ["궁예는 작의 칼이 족히", "궁예는 자기의 칼이 족히"], // ㄱ moved: 자기의
    ["군사들의 눈에는 사도 없고, 들도 없는", "군사들의 눈에는 산도 없고, 들도 없는"], // the ㄴ lost: neither hills nor plains
    ["망대에 사내려 가려는", "망대에서 내려 가려는"], // a moved space and ㅏ for ㅓ
    ["무르팍 절음으로", "무르팍 걸음으로"], // ㅈ for ㄱ
    ["궁예는 눈을 들어 기원을 보았다", "궁예는 눈을 들어 치원을 보았다"], // ㄱ for ㅊ: 치원, as in the lines around
    ["그녀석을 두고야 백서의 원망에", "그녀석을 두고야 백성의 원망에"], // the ㅇ lost
    ["황금 두구에", "황금 투구에"], // ㄷ for ㅌ
  ],
  10: [
    ["생각하여 보았다 . 다리가", "생각하여 보았다. 다리가"],
    ["버리고 남아 있는 군사라고는 , 궁예라는", "버리고, 남아 있는 군사라고는 궁예라는"],
    ["가리었다 그러나 . 얼마", "가리었다. 그러나 얼마"],
    ["올랐다 현승은 주먹으로 . 가슴을", "올랐다. 현승은 주먹으로 가슴을"],
    ["달아났사옵고 그런 , 후로는", "달아났사옵고, 그런 후로는"],
    ["또 이것이다 자기의", "또 이것이 다 자기의"],
    ["한 군사가 내달으며, 어이 아가씨 큰일 『 , 납니다.", "한 군사가 내달으며,\n\n『어이, 아가씨 큰일 납니다."],
    ["이별은 슬프구나 『 , 영우의", "『이별은 슬프구나, 영우의"],
    ["오 이놈 평생이 『 , ! 네 세상인", "『오, 이놈! 평생이 네 세상인"],
    ["평심서기를 꾸미고, 듣사온 즉 궁예는 『 태백산", "평심서기를 꾸미고,\n\n『듣사온 즉 궁예는 태백산"],
    ["밤에도 잠을 이루지 못하였다. 며칠 동안 잠을 이루지 못하였다.\n\n며칠 동안 잠을 못 자고", "밤에도 잠을 이루지 못하였다.\n\n며칠 동안 잠을 못 자고"],
    ["궁예는 놀랐다. 그러나 궁예는 놀랐다. 그러나 궁예는 아무", "궁예는 놀랐다. 그러나 궁예는 아무"],
    ["월향을 불러 들여서 궁예를 불러 들여서 궁예를 붙들어", "월향을 불러 들여서 궁예를 붙들어"],
    ["무슨 죄를 짓고 옥에 갇히었다가 무슨 죄를 짓고 옥에 갇히었다가 옥을", "무슨 죄를 짓고 옥에 갇히었다가 옥을"],
    ["서불한이라는 높은 자리에 앉아 아무 말도 못하고 있는 것이, 서불한이라는 높은 자리에 앉아 아무 말도 못하고 있는 것이,", "서불한이라는 높은 자리에 앉아 아무 말도 못하고 있는 것이,"],
    ["갑작 목ㅇ 마른", "갑작 목이 마른"],
    ["어찌하오리까마는 서응ㄹ 버린", "어찌하오리까마는 성을 버린"],
    ["윤음(綸音)ㄹ 내리시었다", "윤음(綸音)을 내리시었다"],
    ["도솔천(〇率天)", "도솔천"],
    // Adjacent-key slips (ㅂ for ㅁ, ㄴ for ㅁ) and 궁예 typed for 궁에 (see chapter 15).
    ["세 번 버리를 조아리며", "세 번 머리를 조아리며"],
    ["인제는 상감마나 능행길에", "인제는 상감마마 능행길에"],
    ["상감님이 이해궁예나", "상감님이 이해궁에나"],
    ["헌승의 상계가", "현승의 상계가"], // 현승, as 38 times elsewhere
    ["궁예나 진헌의 칸에 목에서 피가", "궁예나 진헌의 칼에 목에서 피가"], // '…떨어진 목을 다시 주워 붙일 수는 없는'
    ["계숫가지라 감히 껶을", "계숫가지라 감히 꺾을"], // as '껶지' for 겪지 in chapter 15
    ["투구를 쓰고 벾에 걸린", "투구를 쓰고 벽에 걸린"],
    // 난영 (양길's daughter, about 300 times) with ㄴ for ㅇ (adjacent keys), twice in this chapter.
    ["난연은 아버지를", "난영은 아버지를"],
    ["난연과 월향이", "난영과 월향이"],
    ["그 통통한 몸을 글려 옥좌", "그 통통한 몸을 굴려 옥좌"], // ㅡ for ㅜ (adjacent keys), as '읏음' in chapter 17
    gap("선종(善宗)이놈이"), // '선종 이놈이 아니 왔나?'
    // Slips found by the rare-word scan (see the header), each confirmed in context:
    ["애꾸장군 「 궁예」란", "애꾸장군 「궁예」란"], // a space after the opening mark
    ["세 달사", "세달사"], // the temple 세달사 (世達寺), 18 times
    ["미리 기미를 알고 일이 나기 잔에", "미리 기미를 알고 일이 나기 전에"], // ㅏ for ㅓ
    ["난영은 이상하게 머리카락 끝까지 맥이 펄떡펄떡 뚜미을", "난영은 이상하게 머리카락 끝까지 맥이 펄떡펄떡 뜀을"], // ㅣ and ㅁ swapped: 뜀을 (the pulse leaping)
    ["그러면 어찌하여 양질이가", "그러면 어찌하여 양길이가"], // the name 양길
    ["무서워서 두리로 물러 앉았다", "무서워서 뒤로 물러 앉았다"], // an extra ㄹ; 뒤로 47 times
    ["궁예가 새 기운을 내어 공을 이루기를 바란 갓이요, 이렇게 달안 버리기를", "궁예가 새 기운을 내어 공을 이루기를 바란 것이요, 이렇게 달아나 버리기를"], // ㅏ for ㅓ (것이요) and 나 lost (달아나)
    ["궁예는 반쯤 눈을 감소 혼자", "궁예는 반쯤 눈을 감고 혼자"], // ㅅ for ㄱ (adjacent keys)
    ["두 근사의 그림자가", "두 군사의 그림자가"], // ㅡ for ㅜ
    ["손수 아장을 지었다", "손수 안장을 지었다"], // the ㄴ lost
    ["버렸단 말에 곤에 들었던", "버렸단 말에 손에 들었던"], // ㄱ for ㅅ, as '곤에 잡는다'
    ["고함을 피며 태수 아문", "고함을 치며 태수 아문"], // ㅍ for ㅊ (adjacent keys)
    ["궁예는 첨 듣는 이름이로 구나", "궁예는 첨 듣는 이름이로구나"], // a split word
    ["『인신(人臣)의 도리에 도리에 도둑이", "『인신(人臣)의 도리에 도둑이"], // a word typed twice
    ["딸을 바치는 자가 있어도 물리친다 하는 고문이", "딸을 바치는 자가 있어도 물리친다 하는 소문이"], // ㄱ for ㅅ (adjacent keys)
    ["벽에 갈린 칼을", "벽에 걸린 칼을"], // ㅏ for ㅓ
    ["궁예가 자안을 향하고", "궁예가 장안을 향하고"], // the ㅇ lost
    ["가슴을 두군거렸다", "가슴을 두근거렸다"], // ㅜ for ㅡ
    ["가서 구예와 화친을", "가서 궁예와 화친을"], // the ㅇ lost
    ["일변 몸소 주이 되어", "일변 몸소 중이 되어"], // the ㅇ lost: 궁예, once a monk, holds the requiem (재) himself
    ["그 빛에 비치 이는", "그 빛에 비치이는"], // a split word
    ["또 어떤 대수는", "또 어떤 태수는"], // ㄷ for ㅌ; '어떤 태수는' twice before
    ["한 놈은 아주 흉물스럽소 간사한 놈이옵고", "한 놈은 아주 흉물스럽고 간사한 놈이옵고"], // ㅅ for ㄱ (adjacent keys)
    ["그 군사를 데리고 궁예를 막을 길은 황소하오나", "그 군사를 데리고 궁예를 막을 길은 황송하오나"], // the ㅇ lost; the speech opens '아뢰옵기 황송하오나'
    ["볼 때에 마마에 심히 불만 하여", "볼 때에 맘에 심히 불만하여"], // an extra ㅏ, as in chapter 4
    ["어는 누구가", "어느 누구가"], // 어느, as 47 times
    ["어제는 어는 고을", "어제는 어느 고을"], // '어제는 어는 고을, 오늘은 어느 고을'
    ["그어는 해 늦은 가을", "그 어느 해 늦은 가을"], // 어느, and a lost space
    ["것이나, 어는 것이 없었다", "것이나, 어느 것이 없었다"], // 어느
    ["그래도 추천 태수 모양으로", "그래도 주천 태수 모양으로"], // ㅊ for ㅈ: the town 주천 (酒泉), whose 태수 was taken
    ["최 지원", "최 치원"], // ㅈ for ㅊ: 최치원 (崔致遠), 치원 49 times
    ["계 하에 끌어", "계하에 끌어"], // 계하 19 times
    ["얼굴울", "얼굴을", 5], // ㅜ for ㅡ; 얼굴을 53 times, in the same chapters
    ["한번 싸와 장우을 결단하기로", "한번 싸와 자웅을 결단하기로"], // ㅇ and ㅜ swapped: 자웅 (雌雄)
    ["보고 볼라는 눈으로", "보고 놀라는 눈으로"], // ㅂ for ㄴ
    ["백 가지 어지 어지러움이 있는지라. 이제서에 진헌이", "백 가지 어지러움이 있는지라. 이제 서에 진헌이"], // a stammer typed twice, and a lost space: '서에 진헌 … 동에 궁예'
    ["아제 문제 되는 것은", "이제 문제 되는 것은"], // ㅏ for ㅣ (adjacent keys)
    ["마마대로 당기었다", "맘대로 당기었다"], // an extra ㅏ, as 마마에 for 맘에
    ["목을 베어 박관을 징계하리라", "목을 베어 백관을 징계하리라"], // ㅏ for ㅐ
    ["무룬 하담 회상뿐 아니라", "물론 허담 화상뿐 아니라"], // the monk 허담 화상, three slips
    ["몸소는 못 오다리도", "몸소는 못 오더라도"], // ㅏ and ㅣ for ㅓ and ㅏ
    ["사람이 압을 열기만", "사람이 입을 열기만"], // ㅏ for ㅣ (adjacent keys)
    ["『자우를 몰리시오면 사뢰을 말씀이", "『좌우를 물리시오면 사뢸 말씀이"], // '좌우를 물리치시오면 바로 아뢰오리다' in chapter 3
    ["몸소 마방 일천과 보병 일천", "몸소 마병 일천과 보병 일천"], // ㅏ for ㅕ: 馬兵
    ["백관의 그궁 사배의", "백관의 국궁 사배의"], // 국궁 (鞠躬), the ㄱ moved
    ["벌려 선신하들에게", "벌려 선 신하들에게"], // a lost space
    ["궁예에게서 나 싸운다는", "궁예에게서나 싸운다는"], // a split word
    ["촛불울 얻어", "촛불을 얻어"], // ㅜ for ㅡ, as 얼굴울
  ],
  11: [
    ["괴로왔다 그렇다고 . 체면에", "괴로왔다. 그렇다고 체면에"],
    ["하고 두 분이 관세음보살의 , 금상(金像)을", "하고, 두 분이 관세음보살의 금상(金像)을"],
    ["앉았다 원회는 . 이렇게", "앉았다. 원회는 이렇게"],
    ["지나갔다 그러나 난영이가 . 기도를", "지나갔다. 그러나 난영이가 기도를"],
    ["말과 자기도 궁예 때문에 , 양길의", "말과, 자기도 궁예 때문에 양길의"],
    ["끄떡였다 . 사람의", "끄떡였다. 사람의"],
    ["대답이 없었다 여기 있는", "대답이 없었다. 여기 있는"],
    ["놓아 보낼 것이다 난영은", "놓아 보낼 것이다. 난영은"],
    ["안으로 가면서도, 이놈 날 따라 가련 『 ? 왜 중놈이", "안으로 가면서도,\n\n『이놈 날 따라 가련? 왜 중놈이"],
    ["정화마마도 따라서, 일생에 『 찼던 영화가", "정화마마도 따라서,\n\n『일생에 찼던 영화가"],
    ["그놈은 벌써 몇 리를 『 갔겠으니", "『그놈은 벌써 몇 리를 갔겠으니"],
    ["벌떡 일어나며, 작은솔아 고맙다 『 , . 네 신세는", "벌떡 일어나며,\n\n『작은솔아, 고맙다. 네 신세는"],
    ["허리를 굽히며, 우리 길이 심히 급한 길이오니 『 우리를 곧", "허리를 굽히며,\n\n『우리 길이 심히 급한 길이오니 우리를 곧"],
    ["안정을 지으라 하고, 진실로 그러할진댄 『 , 군사들을", "안정을 지으라 하고,\n\n『진실로 그러할진댄, 군사들을"],
    ["원회의 앞을 막아 서며, 원회의 『 칼은 독이", "원회의 앞을 막아 서며,\n\n『원회의 칼은 독이"],
    ["마루에 먼지를 쓸고 마루에 먼지를 쓸고,", "마루에 먼지를 쓸고,"],
    ["붉은 띠를 늘이 고장심보다고 고깔로 머리와 낯을 가리고 왼편 어깨서 오른편 옆구리로 붉은 띠를 느리고 자삼보다도", "붉은 띠를 느리고 장삼보다도"],
    ["쓸 데 없이 두 사람은 창든 군사를 보고 무수히 애걸하여 쓸 데 없이 두 사람은 창든 군사에게", "쓸 데 없이 두 사람은 창든 군사에게"],
    ["죄를 달을 ㄸ깨에", "죄를 달을 때에"],
    ["황토를 ㅕ고", "황토를 펴고"],
    ["양길에게 보인,ㄴ 것이", "양길에게 보이는 것이"],
    ["입을ㄹ 다문다", "입을 다문다"],
    ["사람이요ㅡ 이 일을", "사람이요—— 이 일을"],
    // a speech whose opening mark was lost entirely
    ["억제하면서, 응. 엊저녁", "억제하면서,\n\n『응. 엊저녁"],
    ["두 분마마나 상감마나나", "두 분마마나 상감마마나"], // ㄴ for ㅁ, as in chapter 10
    ["살아 돌아 올는지 죽어 돌아 울는지", "살아 돌아 올는지 죽어 돌아 올는지"], // ㅜ for ㅗ, against the parallel
    // '새긴 인' (a carved seal: the gloss 印 belongs to 인 alone), ㅅ for ㄱ (adjacent keys)
    ["남산자옥으로 새신인(印)하나와", "남산자옥으로 새긴 인(印) 하나와"],
    // Slips found by the rare-word scan (see the header), each confirmed in context:
    ["원하는 뜻은 이르지 못하고", "원하는 뜻은 이루지 못하고"], // ㅡ for ㅜ: 뜻을 이루다
    ["흰고깔에 북은 띠", "흰고깔에 붉은 띠"], // the ㄹ lost; 붉은 띠 elsewhere
    ["비스듬히 몸을 수레 나간에", "비스듬히 몸을 수레 난간에"], // the ㄴ lost
    ["눈들이 둥그레져 사로 바라보았다", "눈들이 둥그레져 서로 바라보았다"], // ㅏ for ㅓ; '서로 바라보니' follows
    ["돌아 보지고 아니하고", "돌아 보지도 아니하고"], // ㄱ for ㄷ (adjacent keys)
    ["한걸음 디로 물러서며", "한걸음 뒤로 물러서며"], // ㅣ for ㅟ
    ["아녀자에게 말하는 갓도", "아녀자에게 말하는 것도"], // ㅏ for ㅓ
    ["충성된 주인을 바리고", "충성된 주인을 버리고"], // ㅏ for ㅓ
    ["밝은 날에는 무서운 갈을", "밝은 날에는 무서운 길을"], // ㅏ for ㅣ; '다시 살아 돌아 올지도 모르는 길이니' follows
    ["피곤한 몸을 사문 기둥에", "피곤한 몸을 삼문 기둥에"], // the ㅁ lost; 삼문 earlier on the same card
    ["들리고 두북은 띠가", "들리고 두 붉은 띠가"], // a lost space and the ㄹ: the two red sashes (난영, 운영)
    ["개 짖는 초락 앞을", "개 짖는 촌락 앞을"], // the ㄴ lost
    ["역시 난영에게 관한 이로만", "역시 난영에게 관한 일로만"], // the ㄹ lost; '난영의 일로만' just before
    ["난여의", "난영의", 2], // the ㅇ lost; 난영 throughout
    ["장삼 손매를", "장삼 소매를"], // an extra ㄴ
    ["수정 여주를", "수정 염주를"], // the ㅁ lost
    ["동남도 장군위 부인", "동남도 장군의 부인"], // ㅟ for ㅢ
    ["다시 마날 때도", "다시 만날 때도"], // the ㄴ lost
    ["두 사람은 말을 다려 가는", "두 사람은 말을 달려 가는"], // the ㄹ lost
    ["원회가 가장 슬이 대취한", "원회가 가장 술이 대취한"], // ㅡ for ㅜ
    ["충서이 사무친", "충성이 사무친"], // the ㅇ lost
    ["고개를 덜려 버렸다", "고개를 돌려 버렸다"], // ㅓ for ㅗ
    ["염불 서리가 나고", "염불 소리가 나고"], // ㅓ for ㅗ
    ["태연한 두 분 마마를 위로하렸다", "태연한 두 분 마마를 위로하였다"], // ㄹ for ㅇ (adjacent keys)
    ["늙은 궁녀들은 하나씩 둘씩 감이 들어 버리고 사경 북이 올 때에는", "늙은 궁녀들은 하나씩 둘씩 잠이 들어 버리고 사경 북이 울 때에는"], // ㄱ for ㅈ and ㅗ for ㅜ: they fell asleep when the drum struck the fourth watch
    ["늙은 여승이나 청하여 다가 진언 이나 (眞言) 외고", "늙은 여승이나 청하여다가 진언(眞言)이나 외고"], // the gloss slipped past its word
    ["형제로 의 좋게", "형제로 의좋게"], // a split word
    ["양길로 비장(裨將)일삼고", "양길로 비장(裨將)을 삼고"], // ㅣ for ㅡ and a lost space: X로 Y를 삼다
    ["마치 등 신 같으며", "마치 등신 같으며"], // a split word
    ["원회 에게 보이고", "원회에게 보이고"], // a stray space
    ["난영의 말을 끌 만한", "난영의 맘을 끌 만한"], // ㄹ for ㅁ: 맘을 끌다, as '선종의 맘을 끌지'
    ["얼굴울", "얼굴을"], // ㅜ for ㅡ; 얼굴을 53 times, in the same chapters
    ["치원을 진헌을 손에 넣어", "치원은 진헌을 손에 넣어"], // ㄹ for ㄴ: the subject
    ["비록 대적이라고 죽은 후에는", "비록 대적이라도 죽은 후에는"], // ㄱ for ㄷ (adjacent keys)
    ["어떤 구 소년이", "어떤 두 소년이"], // ㄱ for ㄷ (adjacent keys); '그 두 소년이' follows
    ["죽이러 온 양갈의 자객", "죽이러 온 양길의 자객"], // ㅏ for ㅣ (adjacent keys)
    ["은방을 소리같이", "은방울 소리같이"], // ㅡ for ㅜ: a silver bell
    ["그러나 신헌은 수상한 듯이", "그러나 신훤은 수상한 듯이"], // ㅓ for ㅝ: 신훤, 궁예's companion
    ["안영에게 합창하고", "난영에게 합창하고"], // the ㄴ lost
    ["젊은신 두 분 선비신데", "젊으신 두 분 선비신데"], // ㄴ moved
    ["촌가에 들어 가비를", "촌가에 들어가 비를"], // a moved space: to shelter from the rain
    ["난영·운연도", "난영·운영도"], // ㄴ for ㅇ (adjacent keys)
    ["큰일난 줄을 하느냐", "큰일난 줄을 아느냐"], // ㅎ for ㅇ
    ["춘신", "충신", 2], // ㄴ for ㅇ (adjacent keys)
    ["원회의 맘이 탁 풀리도록 꾀하렸다", "원회의 맘이 탁 풀리도록 꾀하였다"], // ㄹ for ㅇ (adjacent keys), as 위로하렸다
    ["말 안정을 짓나", "말 안장을 짓나"], // ㅓ for ㅏ (adjacent keys)
    ["미륵당에 시북이 울고", "미륵당에 쇠북이 울고"], // ㅣ for ㅚ
  ],
  12: [
    ["원보(元輔)· 원종(元宗)", "원보(元輔)·원종(元宗)"],
    ["왕건(王建) , 이 모양으로", "왕건(王建), 이 모양으로"],
    ["괴로왔다 왕후를 . 대하는", "괴로왔다. 왕후를 대하는"],
    ["수그러지었다 . 지금까지도", "수그러지었다. 지금까지도"],
    ["자리에 올랐다 . 그리고", "자리에 올랐다. 그리고"],
    ["떨어졌고 말에서 , 떨어진", "떨어졌고, 말에서 떨어진"],
    ["집이 보이매 , 둘째와", "집이 보이매, 둘째와"],
    ["씌우느냐 내 ? 이 눈으로", "씌우느냐? 내 이 눈으로"],
    ["아니었을까 하고 궁예왕은 ? 스스로", "아니었을까? 하고 궁예왕은 스스로"],
    ["까딱도 아니하었다 원홍은", "까딱도 아니하었다. 원홍은"],
    ["원종이 나서며, 굴모마마께오서 『 노래를", "원종이 나서며,\n\n『굴모마마께오서 노래를"],
    ["궁예왕은 『 이름뿐이지", "『궁예왕은 이름뿐이지"],
    ["옥좌 앞에 엎드리며, 상감마마 왕건이 『 , 배반하여", "옥좌 앞에 엎드리며,\n\n『상감마마, 왕건이 배반하여"],
    ["상감마마 국모마마께서는 『 ! 반드시", "『상감마마! 국모마마께서는 반드시"],
    ["눈물을 흘리며, 병석에 『 누우신", "눈물을 흘리며,\n\n『병석에 누우신"],
    ["왕건의 원수만 위하여서라도 『 나는 살아야", "『왕건의 원수만 위하여서라도 나는 살아야"],
    ["신라 조저에는 사람은 하나도 신라 조정에는 사람은 하나도 없었다", "신라 조정에는 사람은 하나도 없었다"],
    ["늦도록 붙들게 되고 늦도록 붙들게 되고", "늦도록 붙들게 되고"],
    ["자리옷 바람으로 섰는 난영과 방안에 비치고 그 불빛에는 자리옷 바람으로 섰는 난영과 왕건이", "자리옷 바람으로 섰는 난영과 왕건이"],
    ["간하여 천명었다.\n\n왕후와 왕건과의 추한 관계는 세상에 소문이 아니 날리가 없었다.\n\n처음에는 궐내에서 궁녀들 사이에 속삭이던 이야깃 거리가 되고 얼마 아니하여서는 싯내벌 백성들의 이야깃 거리가 되었다. 그러나 이 말이 궁예왕의 귀에 들어 갈 리는 없었다.\n\n만일 신훤(申煊)이 이때까지 살아 있었던 반드시 궁예왕을 간하여 천명 처녀라는", "간하여 천명 처녀라는"],
    ["애육하심을 보았고, 인자하오신 상감마마께오서 너를 혈육같이 애육하심을 보았고,", "애육하심을 보았고,"],
    ["김매는 농부들도 세 사람을 보고 손가락질을 할뿐더러 김매는 농부들도 세 사람을 보고 손가락질을 할뿐더러,", "김매는 농부들도 세 사람을 보고 손가락질을 할뿐더러,"],
    ["뿐이요ㅡ 진헌은", "뿐이요—— 진헌은"],
    ["모르게 親弓攘薽=궁예를", "모르게 (親弓攘薽=궁예를"],
    ["경훈(景〇)", "경훈"],
    ["하고소리를 질렀다", "하고 소리를 질렀다"],
    // Slips read from the context: '왕이 자는 줄만 알고 … 활을 손에 잡는다' (ㄱ for ㅅ), '조정에서' (as in
    // '신라 조정에는' above), a stray ㅏ in '이삼일', '원종과 애노' (as a few lines on), '만세궁에'.
    ["왕이 자는 줄만 날고", "왕이 자는 줄만 알고"],
    ["활을 곤에 잡는다", "활을 손에 잡는다"],
    ["정변이 일어날 때마다 조저에서", "정변이 일어날 때마다 조정에서"],
    ["궁예는 이사마일 내로", "궁예는 이삼일 내로"],
    ["원종과는 애 노는 며칠만", "원종과 애노는 며칠만"],
    ["싯내벌 만세궁예", "싯내벌 만세궁에"],
    ["큰 뜻에 좀이 먹었도다! 큰 뜻에 종이 먹었도다!", "큰 뜻에 좀이 먹었도다! 큰 뜻에 좀이 먹었도다!"], // the cry repeated
    ["자기를 죽이려던 원뢰의 원수도", "자기를 죽이려던 원회의 원수도"], // ㄹ for ㅎ (adjacent keys)
    ["흥이 끝엇빙 오르매", "흥이 끝없이 오르매"], // the jamo of 없이, two pairs swapped
    ["사색에 뱐함이", "사색에 변함이"], // ㅑ for ㅕ (adjacent keys)
    ["컴컴한 일생에 사장 환한 날같이", "컴컴한 일생에 가장 환한 날같이"], // ㅅ for ㄱ (adjacent keys), as '소 샅은 것'
    // 왕후 keyed as 오아후 (ㅘ split into ㅗ and ㅏ), here and in chapters 15 and 17.
    ["계하에 엎어진 오아후와", "계하에 엎어진 왕후와"],
    // The children's song '어디메로 가노 / 쇠두레로 가네 / 무엇하러 가노 / 쇠두레나 …': 쇠두레 (鐵圓)
    // is named in the next sentence, which also lists the 새김장이 (engraver) among the craftsmen.
    ["어디메로 가 노쇠 두레로 가네 무엇하러 가 노쇠 두레나", "어디메로 가노 쇠두레로 가네 무엇하러 가노 쇠두레나"],
    ["대장장이·새 김장이·환장이", "대장장이·새김장이·환장이"],
    ["들어 가는 날 ———을 축년 사월", "들어 가는 날 ———을축년 사월"], // the next paragraph opens '을축년 사월 팔일'
    // Slips found by the rare-word scan (see the header), each confirmed in context:
    ["세 달사", "세달사"], // the temple 세달사 (世達寺), 18 times
    ["원종과 애 노는 사냥군을", "원종과 애노는 사냥군을"], // the name 애노
    ["오아건", "왕건"], // ㅇ and ㅏ swapped, as 오아후
    ["옥좌에사 일어나", "옥좌에서 일어나"], // ㅏ for ㅓ
    ["시녀들이 담을 깨어", "시녀들이 잠을 깨어"], // ㄷ for ㅈ (adjacent keys)
    ["위신이 떨어지게 되었고 구고에 돈이", "위신이 떨어지게 되었고 국고에 돈이"], // the ㄱ moved
    ["이때에 게하로서", "이때에 계하로서"], // ㅔ for ㅖ; 계하 19 times
    ["나날이 좀 이 먹어", "나날이 좀이 먹어"], // a split word; '큰 뜻에 좀이 먹었도다'
    ["오! 이놈 너까지고", "오! 이놈 너까지도"], // ㄱ for ㄷ (adjacent keys)
    ["일선군(一善郡)이 남 십여", "일선군(一善郡) 이남 십여"], // a misplaced space: 以南
    ["고 이 섬(皐夷島)", "고이섬(皐夷島)"], // spaces inside the name
    ["후백제 따위는 어는 구석에", "후백제 따위는 어느 구석에"], // 어느
    ["하고 어는 것이 상감님인가", "하고 어느 것이 상감님인가"], // 어느
    ["연을 몰았다.\n\n무든 것이", "연을 몰았다.\n\n모든 것이"], // ㅜ for ㅗ
    ["맘에 미분 강개함을", "맘에 비분 강개함을"], // ㅁ for ㅂ (adjacent keys)
    ["사람을 모조리 잡라 죽이었다", "사람을 모조리 잡아 죽이었다"], // ㄹ for ㅇ (adjacent keys)
    ["더욱 쓱 들어 가고", "더욱 쑥 들어 가고"], // ㅡ for ㅜ
    ["왕후가 다기를 보고", "왕후가 자기를 보고"], // ㄷ for ㅈ (adjacent keys)
    ["막아선 원중과 애노를", "막아선 원종과 애노를"], // ㅜ for ㅗ
    ["두 왕자는 분명하 상감마마의", "두 왕자는 분명히 상감마마의"], // ㅏ for ㅣ
    ["이 네 시람은", "이 네 사람은"], // ㅣ for ㅏ
    ["왕건은 다만 구사를 시켜", "왕건은 다만 군사를 시켜"], // the ㄴ lost
    ["바로 아까 긍예왕이", "바로 아까 궁예왕이"], // ㅡ for ㅜ
    ["읍한 팔을 들었다가 다기 엎드린다", "읍한 팔을 들었다가 다시 엎드린다"], // ㄱ for ㅅ (adjacent keys)
    ["마디마디 자기에게 재한 충성이", "마디마디 자기에게 대한 충성이"], // ㅈ for ㄷ (adjacent keys)
    ["옛날 일긴손 신홍", "옛날 일길손 신홍"], // ㄴ for ㄹ; 일길손 14 times
    ["노인은 판을 내어 두르며", "노인은 팔을 내어 두르며"], // ㄴ for ㄹ
    ["못 이루아도 황천 길이 라도", "못 이루아도 황천 길이라도"], // a split word
    ["살아 오던 윤종과 애노", "살아 오던 원종과 애노"], // ㅠ for ㅝ
    ["말 발굽 소이 요란히", "말 발굽 소리 요란히"], // the ㄹ lost
    ["처녀 천명을 잘아 들이는", "처녀 천명을 잡아 들이는"], // ㄹ for ㅂ
    ["마침내 한 가리에 자는", "마침내 한 자리에 자는"], // ㄱ for ㅈ
    ["궁예를 마난 일도", "궁예를 만난 일도"], // ㅏ and ㄴ swapped
    ["『네, 해뜨기 잔에 말", "『네, 해뜨기 전에 말"], // ㅏ for ㅓ
    ["세째는 그제야 말께서", "세째는 그제야 말에서"], // ㄲ for ㅇ: off the horse
    ["하고 트게 외치었다", "하고 크게 외치었다"], // ㅌ for ㅋ (adjacent keys)
    ["가 버렀다", "가 버렸다"], // ㅓ for ㅕ
    ["위옹 으로 (魏鷹)", "위응(魏鷹)으로"], // ㅗ for ㅡ, and the gloss slipped past its word
    ["『한전 임금께", "『한번 임금께"], // ㅈ for ㅂ (adjacent keys)
    ["조공을 오개 하리라", "조공을 오게 하리라"], // ㅐ for ㅔ (adjacent keys)
    ["근사들은 왕후의", "군사들은 왕후의"], // ㅡ for ㅜ, as '두 근사의'
    ["원조은 허연 수염을", "원종은 허연 수염을"], // the ㅇ lost
    ["입에 가득 끊는 피를", "입에 가득 끓는 피를"], // ㄶ for ㅀ
    ["늙은 정나무 밑", "늙은 전나무 밑"], // ㅇ for ㄴ (adjacent keys); 전나무 elsewhere
    ["못났거나 다이 손이요", "못났거나 다 이손이요"], // a moved space: 이손 (伊飡)
    ["헛소문을 아니다", "헛소문은 아니다"], // ㄹ for ㄴ
    ["목목이 둥들이", "목목이 중들이"], // ㄷ for ㅈ (adjacent keys)
    ["일마를 오니", "얼마를 오니"], // ㅣ for ㅓ
    ["경명와이 서매", "경명왕이 서매"], // the ㅇ lost
    ["예날의 것처럼", "옛날의 것처럼"], // the ㅅ lost
    ["이루어 놓은 갓을", "이루어 놓은 것을"], // ㅏ for ㅓ (adjacent keys)
    ["생각하되 하그리 슬픈", "생각하되 하 그리 슬픈"], // a lost space
    ["일백번 죽사와 도임 배반하는", "일백번 죽사와도 임 배반하는"], // a moved space
    ["배관들은 흙을 받던", "백관들은 흙을 받던"], // the ㄱ lost
    ["세갈사의 가난뱅이 중", "세달사의 가난뱅이 중"], // ㄱ for ㄷ (adjacent keys)
    ["섬기라. 궁예와이야말로", "섬기라. 궁예왕이야말로"], // the ㅇ lost, as 경명와이
  ],
  13: [
    ["것이오니 , 이 어찌", "것이오니, 이 어찌"],
    ["하였다 아무도 그들을 . 막을", "하였다. 아무도 그들을 막을"],
    ["당당한 것이었다 높이 용상에", "당당한 것이었다. 높이 용상에"],
    ["혹은 저 도적을 화하시지 못하여 그 천하의 의인이 마음을 거두시려니와, 혹은 이 도적을 친하고 록은 저도적을 화하시면", "혹은 저 도적을 화하시면"],
    ["이 이 제이(以夷制夷)", "이이제이(以夷制夷)"],
    ["비로소 천허가 내 것인", "비로소 천하가 내 것인"], // ㅓ for ㅏ; 천하 throughout
    ["물론 지헌이 왕건의", "물론 진헌이 왕건의"], // the ㄴ lost; the sentence before has '진헌은' (316 times)
    // Slips found by the rare-word scan (see the header), each confirmed in context:
    ["오아건", "왕건", 2], // ㅇ and ㅏ swapped, as 오아후
    ["외응이 평소부터", "위응이 평소부터"], // ㅚ for ㅟ; the same sentence has 위응 twice
    ["몇 천갑덜이나", "몇 천갑절이나"], // ㄷ for ㅈ (adjacent keys); '몇 십갑절이나' just before
    ["대국에 조공하어", "대국에 조공하여"], // the ㅕ as ㅓ
    ["또 백고나 유사에게", "또 백관 유사에게"], // ㄴ and ㅏ swapped; '너희 백관 유사는'
    ["국가 대서를 의논하는", "국가 대사를 의논하는"], // ㅓ for ㅏ
    ["감히 소개를 들지", "감히 고개를 들지"], // ㅅ for ㄱ (adjacent keys)
    ["말 잘한다는 어손 김률을", "말 잘한다는 아손 김률을"], // ㅓ for ㅏ: 아손 (阿飡)
    ["대궐에는 비길 수사 없었다", "대궐에는 비길 수가 없었다"], // ㅅ for ㄱ (adjacent keys)
    ["술을 마시고 늘지 못하였다", "술을 마시고 놀지 못하였다"], // ㅡ for ㅗ
    ["그러하디 때문에 왕건은", "그러하기 때문에 왕건은"], // ㄷ for ㄱ (adjacent keys)
    ["사신을 고려에 보내이 왕건과", "사신을 고려에 보내어 왕건과"], // ㅣ for ㅓ, as 신종/시불한
    ["후백제사 아직은 강하나", "후백제가 아직은 강하나"], // ㅅ for ㄱ (adjacent keys)
    ["주장하는 파이 말은", "주장하는 파의 말은"], // ㅣ for ㅢ
    ["어이 제이의 묘책", "이이제이의 묘책"], // ㅓ for ㅣ: 以夷制夷, as in the speech before
    ["주물성에서 왕건이", "조물성에서 왕건이"], // ㅜ for ㅗ: 조물성 (曹物城)
    ["먼저 처지하기로", "먼저 처치하기로"], // ㅈ for ㅊ
    ["고려 왕의 국시를 가진", "고려 왕의 국서를 가진"], // ㅣ for ㅓ: the letter of state
    ["아나, 암침에 간에 붙고", "아나, 아침에 간에 붙고"], // an extra ㅁ
  ],
  14: [
    ["아니다 오늘 . 사사로이", "아니다. 오늘 사사로이"],
    ["소리언마는 마음에 , 슬픔이", "소리언마는, 마음에 슬픔이"],
    ["동지들이다 말하자면 . , 지나간", "동지들이다. 말하자면, 지나간"],
    ["하고 옥잔을 들어 소반 , 위에", "하고, 옥잔을 들어 소반 위에"],
    ["예 남교 『 , (南郊) 유렴", "『예, 남교(南郊) 유렴"],
    ["인도하기를 명한 뒤에, 이놈 오늘 술잔이나 『 , 취한 김에", "인도하기를 명한 뒤에,\n\n『이놈, 오늘 술잔이나 취한 김에"],
    ["계영의 앞을 막아 서며, 허 못난놈 전장에를 『 , ! 나가면", "계영의 앞을 막아 서며,\n\n『허, 못난놈! 전장에를 나가면"],
    ["여전히 웃으며, 그렇게 함부로 칼을 『 빼지도", "여전히 웃으며,\n\n『그렇게 함부로 칼을 빼지도"],
    ["나리마님 칼이 『 울겠소.", "『나리마님 칼이 울겠소."],
    ["김 성은 떠날 때에, 내가 어두웠소 『 . 지금", "김 성은 떠날 때에,\n\n『내가 어두웠소. 지금"],
    ["김 충을 향하여, 변변치 못한 거문고언마는 『 제가", "김 충을 향하여,\n\n『변변치 못한 거문고언마는 제가"],
    ["하고 김충은 두껍쇠는 시치미를 뚝뗀다.\n\n『아까 나와 같이 마지막 바퀴를 돌던 이 말인다.』\n\n하고 김충은 두껍쇠를", "하고 김충은 두껍쇠를"],
    ["것이라고요. 상감마마께서 남 교정자로 나가신 담에는 일절 출입을 금하시다가 오늘은 특별히 나오시게 한 것이라고요.", "것이라고요."],
    ["분연히 일어난 것이다. 그러나 다정한 젊은 김 충은 사랑하는 분연히 일어난 것이다. 그러나 다정한 젊은 김 충은 사랑하는 난희가", "분연히 일어난 것이다. 그러나 다정한 젊은 김 충은 사랑하는 난희가"],
    ["난희도 생각지 말자 난희도 생각지 말자 하였다.", "난희도 생각지 말자 하였다."],
    ["사ㄱㅚ인지", "사괴인지"],
    ["놀고ㅡ 다만", "놀고—— 다만"],
    ["계영(〇英)", "계영"],
    ["일학(群鷄의 一鶴)", "일학"],
    // the song's verse lines, run together without a space
    ["남교가 어드메냐구름 밑에", "남교가 어드메냐 구름 밑에"],
    ["모르놋다왕사(王事)를", "모르놋다 왕사(王事)를"],
    ["총각과 섹시들의", "총각과 색시들의"], // ㅔ for ㅐ
    ["오려와 잚은 남녀의", "오려와 젊은 남녀의"], // ㅏ for ㅓ; the next sentence has '젊은 남녀가'
    ["그날 밥으로 죽었다는", "그날 밤으로 죽었다는"], // ㅂ for ㅁ (adjacent keys): he died the same night
    gap("선필(善弼)장군"),
    gap("성당(盛唐)이래의"),
    gap("조물성(曹物城)싸움"),
    // Slips found by the rare-word scan (see the header), each confirmed in context:
    ["김 충도 함께 작은 재를 저어", "김 충도 함께 작은 배를 저어"], // ㅈ for ㅂ (adjacent keys): rowing a boat
    ["김률 아손 댁 작은 사라마마", "김률 아손 댁 작은 나리마마"], // the list runs '작은 나리마마 … 나리마마'
    ["몸에 입에 옷 머리 단장", "몸에 입은 옷 머리 단장"], // 입은 옷 (the clothes worn): ㅡㄴ typed as ㅔ
    ["구김살 하나까지고 그 주인을", "구김살 하나까지도 그 주인을"], // ㄱ for ㄷ (adjacent keys)
    ["處世岩大夢", "處世若大夢"], // Li Bai's 春日醉起言志; the gloss '세상이 꿈 같으니'
    ["胡烏勞其生", "胡爲勞其生"], // '애는 써서 무엇하리' (why toil)
    ["所以終日酒", "所以終日醉"], // '종일 취코' (drunk all day)
    ["頭然臥前楹", "頹然臥前楹"], // '앞 퇴에 누웠노라' (slumped on the porch)
    ["이태백(李太白)의 시를 읊조리는 것도 돌린다", "이태백(李太白)의 시를 읊조리는 것도 들린다"], // ㅗ for ㅡ; the sentence before has '이런 구절도 들리고'
    ["늘은 주이 근심하는 것은", "늙은 중이 근심하는 것은"], // two finals lost; the next lines have '허리 꾸부러진 늙은 중들은, 『또 무슨 일이나 아니 생기고'
    ["유령 집", "유렴 집"], // ㅇ for ㅁ; 유렴 throughout
    ["한편으로 짐 술은", "한편으로 김 술은"], // ㅈ for ㄱ
    ["어는 누구든지", "어느 누구든지"], // 어느
    ["종이기로 어는 안전이라도", "종이기로 어느 안전이라도"], // 어느
    ["마일 그처럼 네 소원이어든", "만일 그처럼 네 소원이어든"], // the ㄴ lost
    ["모가지를 눌여 내 칼을", "모가지를 늘여 내 칼을"], // ㅜ for ㅡ; '어서 목을 늘여 내 칼을 받아라'
    ["몽둥이를 들었다 놓아다 하면서도", "몽둥이를 들었다 놓았다 하면서도"], // the ㅆ lost
    ["김술은 손을 내밀아", "김술은 손을 내밀어"], // ㅏ for ㅓ
    ["보고는 더욱 의의로 생각하였다", "보고는 더욱 의외로 생각하였다"], // ㅢ for ㅚ
    ["남교(南郊)에 류렴을", "남교(南郊)에 유렴을"], // 유렴, as throughout
    ["김충을 친아들같이 귀애하는 저을", "김충을 친아들같이 귀애하는 정을"], // the ㅇ lost
    ["비록 뜻 같은 사람을 차아", "비록 뜻 같은 사람을 찾아"], // the ㅈ lost
    ["늙은 아버지룰 위로하고", "늙은 아버지를 위로하고"], // ㅜ for ㅡ
    ["차림차림은 허술하더라도의 기 있는 남아를", "차림차림은 허술하더라도 의기 있는 남아를"], // a misplaced space: 의기 (義氣)
    ["의사와 호걸을 모와", "의사와 호걸을 모아"], // ㅘ for ㅏ
    ["진실로 회천에 웅도를", "진실로 회천의 웅도를"], // ㅔ for ㅢ; '회천의 웅도를 세워 보자'
    ["모든 것을 잊어 바릴 만한", "모든 것을 잊어 버릴 만한"], // ㅏ for ㅓ
    ["마침 내 뜻을", "마침내 뜻을"], // a split word; 마침내 93 times
    ["무르 녹은 송순주", "무르녹은 송순주"], // a split word
    ["따라 돌아 가건 마는", "따라 돌아 가건마는"], // a split word
    ["청루 주시로", "청루 주사로"], // ㅣ for ㅏ: 주사 (酒肆)
    ["돌팔매를 치거나 독한 활을 겨누기로 날아날 생각이너 하랴", "돌팔매를 치거나 독한 활을 겨누기로 달아날 생각이나 하랴"], // ㄴ for ㄷ (adjacent keys) and ㅓ for ㅏ
    ["스승에게 드던", "스승에게 듣던"], // the ㄷ lost
    ["그런 뒤에는 사암들은 탑을", "그런 뒤에는 사람들은 탑을"], // ㅇ for ㄹ (adjacent keys)
    ["앞에 서서 심충의", "앞에 서서 김충의"], // ㅅ for ㄱ (adjacent keys)
    ["김 충과 난희기 알기", "김 충과 난희가 알기"], // ㅣ for ㅏ (adjacent keys)
    ["처년 만년", "천년 만년"], // the ㄴ lost
    ["수없이 많은 처녀들 속애", "수없이 많은 처녀들 속에"], // ㅐ for ㅔ (adjacent keys)
    ["왕의 두 빰에는", "왕의 두 뺨에는"], // the cheeks: ㅂ and ㅏ for ㅃ and ㅑ
    ["유령이놈의", "유렴이놈의"], // ㅇ for ㅁ, as 유령 집
    ["소인의 몽두이가", "소인의 몽둥이가"], // the ㅇ lost
    ["마음에 술픔만", "마음에 슬픔만"], // ㅜ for ㅡ
  ],
  15: [
    ["청하였다 첫번과 둘쨋번은 . 계영이", "청하였다. 첫번과 둘쨋번은 계영이"],
    ["찌푸렸다 대청 . 정면에", "찌푸렸다. 대청 정면에"],
    ["하고 부인의 대답도 , 듣기", "하고, 부인의 대답도 듣기"],
    ["있었다 . 김 충의 집에는", "있었다. 김 충의 집에는"],
    ["김 술이다 시중이", "김 술이다. 시중이"],
    ["것으로 만 알았으나", "것으로만 알았으나"],
    ["편지를 보이고, 신라 왕의 좌익이 『 관영하여", "편지를 보이고,\n\n『신라 왕의 좌익이 관영하여"],
    ["길게 한숨을 쉬며, 무사만 하였으면 『 작히", "길게 한숨을 쉬며,\n\n『무사만 하였으면 작히"],
    ["대내마 김 충의 무리는 『 모두", "『대내마 김 충의 무리는 모두"],
    ["어성을 높여, 불 켜라 간신 『 ! 김 성이", "어성을 높여,\n\n『불 켜라! 간신 김 성이"],
    ["왕후의 모양을 보고, 어허 아름다운지고 『 , , 오늘 밤엔", "왕후의 모양을 보고,\n\n『어허, 아름다운지고, 오늘 밤엔"],
    ["진헌은 다시 진호의 죽은데 대하여 사신에게 물었다. 처음에는 대답하지 아니하였으나 혁편으로 등을 갈기고 둥근 몽둥이로 주리를 틀어 몸에 유혈이 낭자하게 하고, 까무러치기를 여러 번 하다가 마침내 김 성이 자객을 보내어 진호를 죽인 뜻을 바로 말하였다.\n\n이 말을 들을 때에 진헌은 복받치어 오르는 분노에 전신을 부르르 떨었다.\n\n진헌은 다시 진호의 죽은데 대하여 사신에게 물었다. 처음에는 대답하지 아니하였으나 혁편으로 등을 갈기고 둥근 몽둥이로 주리를 틀어 몸에 유혈이 낭자하게 하고, 까무러치기를 여러 번 하다가 마침내 김 성이 자객을 보내어 진호를 죽인 뜻을 바로 말하였다.\n\n이 말을 들을 때에 진헌은 복받치어 오르는 분노에 전신을 부르르 떨었다.", "진헌은 다시 진호의 죽은데 대하여 사신에게 물었다. 처음에는 대답하지 아니하였으나 혁편으로 등을 갈기고 둥근 몽둥이로 주리를 틀어 몸에 유혈이 낭자하게 하고, 까무러치기를 여러 번 하다가 마침내 김 성이 자객을 보내어 진호를 죽인 뜻을 바로 말하였다.\n\n이 말을 들을 때에 진헌은 복받치어 오르는 분노에 전신을 부르르 떨었다."],
    ["낯을 바라 뒤론,ㄴ 몸에 병이 생겨 다시 생산을 못하였고, 아버지 김부는 몸에 병이 생겨 다시 생산을 못하였고, 아버지 김부는 색을", "낯을 바라 뒤로는 몸에 병이 생겨 다시 생산을 못하였고, 아버지 김부는 색을"],
    ["상대등이 되느니 상대등이 되느니", "상대등이 되느니"],
    ["내일 들어 온다 내일 들어 온다", "내일 들어 온다"],
    ["『ㅏ를 붙들지", "『나를 붙들지"],
    ["김 서응ㄹ 바라보며", "김 성을 바라보며"],
    // A stretch typed twice: '…알고 계하에 내려 중문까지 마주 나와 시월을 시켜 문 [again] 빗장을 열게'.
    ["시월을 시켜 문 계하에 내려 중문까지 마주 나와 시월을 시켜 문 빗장을", "시월을 시켜 문 빗장을"],
    // The previous sentence's '왕은' typed again before the new subject.
    ["밀어 내어라 하였다. 왕은 궁녀들은 김 성을", "밀어 내어라 하였다. 궁녀들은 김 성을"],
    // The typist's 궁예 (the king's name) for 궁에 after a palace's name: 남별궁에, 별궁에, 후궁에, and
    // once 남멸궁 (ㅁ for ㅂ) as well. Chapters 10, 12 and 16 have the same slip.
    ["남별궁예", "남별궁에", 3],
    ["왕은 별궁예 들어", "왕은 별궁에 들어"],
    ["마침내 후궁예 불이", "마침내 후궁에 불이"],
    ["새 왕은 남멸궁예 내어", "새 왕은 남별궁에 내어"],
    ["큰 난리는 껶지 못하였다", "큰 난리는 겪지 못하였다"],
    ["김 성이 피투성이사 되어", "김 성이 피투성이가 되어"], // ㅅ for ㄱ
    ["왕과 오아후를 쉬게", "왕과 왕후를 쉬게"], // see chapter 12
    ["유렴 시중 부인돠 계영아기를", "유렴 시중 부인과 계영아기를"], // ㄷ for ㄱ (adjacent keys)
    ["시불한은 눈을 번히", "서불한은 눈을 번히"], // see chapter 8
    gap("정보(廷輔)나리"),
    // Slips found by the rare-word scan (see the header), each confirmed in context:
    ["팔에 매어 다린 시월을", "팔에 매어 달린 시월을"], // the ㄹ lost
    ["유령 집", "유렴 집"], // ㅇ for ㅁ; 유렴 throughout
    ["효종과 심 부와 김 충과", "효종과 김 부와 김 충과"], // ㅅ for ㄱ (adjacent keys)
    ["시중 댁에 달려 가 무근 일이", "시중 댁에 달려 가 무슨 일이"], // ㄱ for ㅅ (adjacent keys)
    ["죽이지는 아노고 옥에", "죽이지는 않고 옥에"], // ㅗ for ㅎ: 않고
    ["아름다운 사람이라는고는 모두", "아름다운 사람이라고는 모두"], // 는 typed twice
    ["게영을 흔들어", "계영을 흔들어"], // ㅔ for ㅖ
    ["후회막급할 것을 누눈이", "후회막급할 것을 누누이"], // an extra ㄴ
    ["김 성과 김 율과 고겨 사신은", "김 성과 김 율과 고려 사신은"], // ㄱ for ㄹ
    ["흘러 끝이 없을 뜻하였다", "흘러 끝이 없을 듯하였다"], // ㄸ for ㄷ
    ["그러할 때에 금순 도독이", "그러할 때에 금군 도독이"], // ㅅ for ㄱ (adjacent keys); 금군 도독 below
    ["어는 주석에서", "어느 주석에서"], // 어느
    ["값가는 것은 다 없이지고", "값가는 것은 다 없어지고"], // ㅣ for ㅓ
    ["시주 집 사자가", "시중 집 사자가"], // the ㅇ lost: the envoy from 유렴 시중's house
    ["놀래어 부르 짖는", "놀래어 부르짖는"], // a split word
    ["들아 가신지가", "들어 가신지가"], // ㅏ for ㅓ (adjacent keys)
    ["아가씨에게 장신이 다", "아가씨에게 정신이 다"], // ㅏ for ㅓ (adjacent keys)
    ["김 성서불한 이 우리", "김 성 서불한이 우리"], // a moved space
    ["서불안의 수레", "서불한의 수레"], // the ㅎ lost
  ],
  16: [
    ["자들이다 그러나 . 진헌이", "자들이다. 그러나 진헌이"],
    ["보였다 그중에 . 둥 두렷이", "보였다. 그중에 둥 두렷이"],
    ["없거니와 아직 건국한 , 수십년", "없거니와, 아직 건국한 수십년"],
    ["김봉휴 였다 (金封休) . 왕건이", "김봉휴(金封休)였다. 왕건이"],
    ["항복하였다 항복하는 . 대로", "항복하였다. 항복하는 대로"],
    ["하고 몽둥이로 선필의 , 머리를", "하고, 몽둥이로 선필의 머리를"],
    ["어머니요 , 왕후 되는", "어머니요, 왕후 되는"],
    ["하는고? 』", "하는고?』"],
    ["바라. 』", "바라.』"],
    ["손가락 이 모두다", "손가락이 모두다"],
    ["허리를 굽히며, 대왕은 과인보다 연치가 『 위시니", "허리를 굽히며,\n\n『대왕은 과인보다 연치가 위시니"],
    ["소매로 눈을 씻으며, 폐하는 슬퍼 『 마옵소서.", "소매로 눈을 씻으며,\n\n『폐하는 슬퍼 마옵소서."],
    ["귀를 기울이며, 어허 시끄러운 『 , 통곡 소리여", "귀를 기울이며,\n\n『어허, 시끄러운 통곡 소리여"],
    ["고개를 숙이며, 고려에는 아직도 『 눈물이", "고개를 숙이며,\n\n『고려에는 아직도 눈물이"],
    ["손을 잡아 끌며, 동궁 『 미친 줄을", "손을 잡아 끌며,\n\n『동궁 미친 줄을"],
    ["어깨에 손을 얹으며, 공주여 가라 『 ! 신라에", "어깨에 손을 얹으며,\n\n『공주여 가라! 신라에"],
    ["옥좌에 올라 앉으며, 들으라 『 , 짐은", "옥좌에 올라 앉으며,\n\n『들으라, 짐은"],
    ["궁녀들을 보며, 너희는 어디를 『 따르러", "궁녀들을 보며,\n\n『너희는 어디를 따르러"],
    ["양국 백관에게 준 후에 연을 가지런히 하여 서울로 들어 와 양국 백관에게 준 후에 연을 가지런히 하여 서울로 들어 와", "양국 백관에게 준 후에 연을 가지런히 하여 서울로 들어 와"],
    ["둘째 모책이요, 낙랑 공주를 신라로 데리고 온 것은 둘째 모책이요, 낙랑 공주를 신라로 데리고 온 것은 첫 계책이다.", "둘째 모책이요, 낙랑 공주를 신라로 데리고 온 것은 첫 계책이다."],
    ["임해전에 몸을 두시고 혼이 여기 오시였거나 임해전에 몸을 두시고 혼이 여기 오시었거나", "임해전에 몸을 두시고 혼이 여기 오시었거나"],
    ["또 왕건이 하려던 또 왕건이 하려던", "또 왕건이 하려던"],
    ["퇴락하는ㅍ대신에", "퇴락하는 대신에"],
    ["듣지 아ㅣ할뿐더러", "듣지 아니할뿐더러"],
    ["뛰어 들어간다.] 밥을", "뛰어 들어간다.\n\n밥을"],
    ["불인 일병(不〇一兵)", "불인 일병", 2],
    // 궁예 for 궁에 (see chapter 15), and slips read from the same sentence ('금필은 살아 남은 군사를').
    ["남별궁예서 목숨을", "남별궁에서 목숨을"],
    ["왕후궁예 자주", "왕후궁에 자주"],
    ["동궁예", "동궁에", 2],
    ["별 빛이 비치이고 임해궁예선", "별 빛이 비치이고 임해궁에선"],
    ["금필은 살안 남은 군사들을 앞에 세우고 이렇게 달하였다", "금필은 살아 남은 군사들을 앞에 세우고 이렇게 말하였다"],
    ["한 사람의 것이 나니오니", "한 사람의 것이 아니오니"], // ㄴ for ㅇ
    ["타시와, 엤날에 입으시던", "타시와, 옛날에 입으시던"],
    ["진헌을 유페하여", "진헌을 유폐하여"], // the sentence before has '금산사에 유폐되어'
    ["유럼은 여러 번", "유렴은 여러 번"],
    ["한산주 도독(漢山州都督)이던 왕률의 아들", "한산주 도독(漢山州都督)이던 왕륭의 아들"], // 왕건's father 왕륭
    ["신라와 같이 쳔여 년이나", "신라와 같이 천여 년이나"],
    ["아우 금가을 죽이고", "아우 금강을 죽이고"], // the ㅇ lost; the same sentence goes on '또 금강의 처첩과'
    ["계영아기와 겨를 만큼 아름다왔다", "계영아기와 겨룰 만큼 아름다왔다"], // ㅡ for ㅜ (adjacent keys)
    // The gloss names the place: 순주 장군 (順州將軍) 원봉, as '강주 장군 유문(康州將軍有文)'; and 서악재
    // (西岳峴), as the next sentence has it ('서악재까지 나갔다').
    ["순 주장군(順州將軍)원봉", "순주 장군(順州將軍) 원봉"],
    ["거느리고서 악재(西岳峴)까지", "거느리고 서악재(西岳峴)까지"],
    gap("잠룡(潛龍)때에"),
    gap("행재(行在)앞에"),
    gap("상원(上苑)속으로"),
    gap("사빈경(司賓卿)이유"), // the envoy 이유 (李儒)
    gap("왕(王)성은"), // '왕 선필이라는 왕 성은 왕건에게 받은 성이다'
    // Slips found by the rare-word scan (see the header), each confirmed in context:
    ["오아건", "왕건", 3], // ㅇ and ㅏ swapped, as 오아후
    ["이리하여 유염은", "이리하여 유렴은"], // ㅇ for ㄹ
    ["그래서 태자를 철없는 젊음 사람이라고", "그래서 태자를 철없는 젊은 사람이라고"], // ㅁ for ㄴ
    ["하고, 신하늘이 대답하면", "하고, 신하들이 대답하면"], // ㄴ for ㄷ and ㅡ: 신하들이
    ["술을 마시고 음률과 미회를 꾀게", "술을 마시고 음률과 미희를 꾀게"], // ㅚ for ㅢ: 미희 (美姬)
    ["『그덧도 아니라 하면", "『그것도 아니라 하면"], // ㄷ for ㄱ (adjacent keys)
    ["『아마 황룡사 기울어진 탑을 보려고, 그럴지 아니하면", "『아마 황룡사 기울어진 탑을 보려고, 그렇지 아니하면"], // ㄹ for ㅎ (adjacent keys)
    ["하고 엉성을 높이어", "하고 어성을 높이어"], // an extra ㅇ
    ["진헌의 앞에 하리를 굽히고", "진헌의 앞에 허리를 굽히고"], // ㅏ for ㅓ
    ["누라 왕의 귀를", "누가 왕의 귀를"], // ㄹ for ㄱ
    ["『삼천 대둔을 거느리고", "『삼천 대군을 거느리고"], // ㄷ for ㄱ (adjacent keys)
    ["후백제에는 평안하 날이", "후백제에는 평안한 날이"], // the ㄴ lost
    ["선필은 마치 신라 왕고 자기와", "선필은 마치 신라 왕과 자기와"], // ㅗ for ㅘ
    ["얼 빠지 만조 백관의", "얼 빠진 만조 백관의"], // the ㄴ lost
    ["금필이 거느린 고랴 군사가", "금필이 거느린 고려 군사가"], // ㅑ for ㅕ
    ["상소를 받고 고여 왕은", "상소를 받고 고려 왕은"], // the ㄹ lost
    ["어는 아비나 아비를", "어느 아비나 아비를"], // 어느
    ["진헌을 유폐하여 금강을 죽인 신검은 백제 왕이 되어 극내의", "진헌을 유폐하여 금강을 죽인 신검은 백제 왕이 되어 국내의"], // ㅡ for ㅜ
    ["스스로 경륜으로 맏으시고", "스스로 경륜으로 맡으시고"], // ㄷ for ㅌ
    ["거기는 과연 초롱한 쌍이", "거기는 과연 초롱 한 쌍이"], // a misplaced space: a pair of lanterns
    ["이때를 넘기면 천라 백성이", "이때를 넘기면 천하 백성이"], // ㄹ for ㅎ (adjacent keys)
    ["긴 말이어든 후생에 만나서 하 사이다", "긴 말이어든 후생에 만나서 하사이다"], // a split word
    ["거울을 들여 다 보고", "거울을 들여다 보고"], // a split word
    ["하고 왕건을 꾸짖었다. 금 성 태수라", "하고 왕건을 꾸짖었다. 금성 태수라"], // a split word: 金城太守 just before
    ["고려 군사가 아슬라 성을", "고려 군사가 아슬라성을"], // a split word; 아슬라성 throughout
    ["이 말을 먼저 내이지 못하는 이유는 또 하나 있다. 그 것은", "이 말을 먼저 내이지 못하는 이유는 또 하나 있다. 그것은"], // a split word
    ["왕은 계하에 내려 금필을 마자 그 손을", "왕은 계하에 내려 금필을 맞아 그 손을"], // a word spelled as said: 맞아
    ["『큰 잔키 무섭더라", "『큰 잔치 무섭더라"], // ㅋ for ㅊ; '포석정 큰 잔치나' follows
    ["군사를 모집하여 도 와서 응하는 이가 없고, 온다 하면 한들 두 달", "군사를 모집하여도 와서 응하는 이가 없고, 온다 하면 한두 달"], // a split word and a stray ㄹ: 한두 달
    ["구고", "국고", 2], // the ㄱ moved, as 구고에 in chapter 12
    ["하고 완건이 눈이 한번", "하고 왕건의 눈이 한번"], // ㄴ for ㅇ and 이 for 의
    ["안 듯이 채자에게", "안 듯이 태자에게"], // ㅊ for ㅌ (adjacent keys)
    ["왕은 한 잘 동안", "왕은 한 달 동안"], // ㅈ for ㄷ (adjacent keys)
    ["태자는 마무에 머리를", "태자는 나무에 머리를"], // ㅁ for ㄴ (adjacent keys)
    ["정신이 희리 바람처럼", "정신이 회리 바람처럼"], // ㅢ for ㅚ: 회리바람 (a whirlwind)
    ["사방을 둘러 버며", "사방을 둘러 보며"], // ㅓ for ㅗ
    ["모시던 궁년가", "모시던 궁녀가"], // the ㄴ moved
  ],
  17: [
    ["수탐하였다 어디서 반란이 . 일어나면", "수탐하였다. 어디서 반란이 일어나면"],
    ["아니하였는가 , 더구나", "아니하였는가, 더구나"],
    ["하였다 그리고는 볼일 . 다 보았다는", "하였다. 그리고는 볼일 다 보았다는"],
    ["생각하였다 . 그러나 그 모양도", "생각하였다. 그러나 그 모양도"],
    ["그것이다 무엇이냐/ 색 밖엔", "그것이 다 무엇이냐? 색 밖엔"],
    ["헐성루 에서 만 (歇惺樓) 이천", "헐성루(歇惺樓)에서 만이천"],
    ["고개를 흔들며, 천하는 앗을지라도 『 한 사람의", "고개를 흔들며,\n\n『천하는 앗을지라도 한 사람의"],
    ["무릎을 꿇며, 동궁마마 동궁마마 『 ! ! 돌아", "무릎을 꿇며,\n\n『동궁마마! 동궁마마! 돌아"],
    ["태자는, 열 두 번 죽으려도 『 죽지", "태자는,\n\n『열 두 번 죽으려도 죽지"],
    ["군사를 제지하며, 태자는 마음대로 『 원한을", "군사를 제지하며,\n\n『태자는 마음대로 원한을"],
    ["없는ㅍ슬픔을", "없는 슬픔을"],
    ["당나라도망하지 아니하였는가", "당나라도 망하지 아니하였는가"],
    ["둥궁마마 살아", "동궁마마 살아"],
    ["하시나뇨? 오아후는 아마도", "하시나뇨? 왕후는 아마도"], // see chapter 12; the question before has '왕후라'
    ["오랜 수도승이 로소이다", "오랜 수도승이로소이다"], // a wrap inside the word
    ["그러나 그 읏음은", "그러나 그 웃음은"], // ㅡ for ㅜ; the lines before: '시월도 웃었다 … 백화부인도 웃었다'
    ["불러 내어 귓속마로,", "불러 내어 귓속말로,"],
    ["들린다.\n\nx xx x 사자가", `들린다.\n\n${BREAK}\n\n사자가`],
    ["\n\n(一九二六年五月十日~一九二七年一月九日 《東亞日報》所載)", ""],
    // Slips found by the rare-word scan (see the header), each confirmed in context:
    ["모양과 복색은 뱐하였다", "모양과 복색은 변하였다"], // ㅑ for ㅕ, as 뱐함
    ["옛모습을 차장 볼", "옛모습을 찾아 볼"], // ㅏ and ㅇ swapped
    ["그 어깨에 손을 없는다", "그 어깨에 손을 얹는다"], // ㅂ for ㅈ
    ["혹은 입시 만이라 하였다", "혹은 이십 만이라 하였다"], // ㅂ and ㅅ swapped and a space: 이십 만
    ["아무도 아는 이기 없었다", "아무도 아는 이가 없었다"], // ㅣ for ㅏ
    ["시월이까지 방으로 부러 들인", "시월이까지 방으로 불러 들인"], // the ㄹ lost
    ["입산 하온지 오룩년이", "입산 하온지 오륙년이"], // ㅜ for ㅠ
    ["또 구가 만년의 운을", "또 국가 만년의 운을"], // the ㄱ lost
    ["산에 숨어 숭이 되었을", "산에 숨어 승이 되었을"], // ㅜ for ㅡ
    ["마당에 향토를 펴고", "마당에 황토를 펴고"], // ㅑ for ㅘ; '황토를 펴고' in chapter 11
    ["티끌만한 흐린 마음도 있을 것 같디 아니하다", "티끌만한 흐린 마음도 있을 것 같지 아니하다"], // ㄷ for ㅈ (adjacent keys)
    ["매아 달리는", "매어 달리는"], // ㅏ for ㅓ
    ["옷자락을 잡고 매아 달렸다", "옷자락을 잡고 매어 달렸다"], // ㅏ for ㅓ
    ["낙랑을 곡이지 못하시리이다", "낙랑을 속이지 못하시리이다"], // ㄱ for ㅅ (adjacent keys)
    ["이 말에 동주는", "이 말에 공주는"], // ㄷ for ㄱ (adjacent keys)
    ["깊은 산, 깊은 빰에", "깊은 산, 깊은 밤에"], // ㅃ for ㅂ
    ["가서 아바마마께 그 연우를", "가서 아바마마께 그 연유를"], // ㅜ for ㅠ
    ["무삼 그리 노라운 일이리이꼬", "무삼 그리 놀라운 일이리이꼬"], // the ㄹ lost
    ["한 달에 한부 번", "한 달에 한두 번"], // ㅂ for ㄷ
    ["계영부인은 만 타라(蔓陀羅)", "계영부인은 만타라(蔓陀羅)"], // a space inside the name
    ["계영부이의 눈에도", "계영부인의 눈에도"], // the ㄴ lost
    ["가만히 서서 공주이 하는 양을", "가만히 서서 공주의 하는 양을"], // the ㅡ lost
    ["대왕마마를 알 지 못하오니", "대왕마마를 알지 못하오니"], // a split word
    ["제 나라인 후백제를 떨하고", "제 나라인 후백제를 멸하고"], // ㄸ for ㅁ: 滅
    ["죽지고 못하게 하고 살지도", "죽지도 못하게 하고 살지도"], // ㄱ for ㄷ (adjacent keys); the parallel '살지도'
    ["이날에는 배자가 두껍쇠를", "이날에는 태자가 두껍쇠를"], // ㅂ for ㅌ
    ["『아아 동구마마!』", "『아아 동궁마마!』"], // the ㅇ lost
    ["날고 기은 새", "날고 기는 새"], // ㅇ for ㄴ (adjacent keys)
    ["비치임을 까달을 때에", "비치임을 깨달을 때에"], // ㅏ for ㅐ
    ["두 분 아기 수북 강녕하소서", "두 분 아기 수복 강녕하소서"], // ㅜ for ㅗ: 壽福康寧
    ["『몸소 돈도암애 가리다", "『몸소 돈도암에 가리다"], // ㅐ for ㅔ (adjacent keys)
  ],
};

/**
 * Spots where the keyed text lost words (Wikisource and 공유마당 alike), so the sentence no longer
 * reads: a passage containing one is left out rather than guessed at.
 */
export const LOST_TEXT = [
  "미륵은 그 부드러운 비단 저고리 하나가 나왔다", // ch3: the bundle is never opened
  "수단인 줄을 왕건을 원망하지", // ch14: '…수단인 줄을 [알고 진헌은] 왕건을 원망하지'
  "낯을 바라 뒤로는 몸에 병이", // ch15: '낯을 바라[보지 못하였다. …] 뒤로는'
  "와 같이 신라에 있으라", // ch16: a line opens with '와 같이' ('나와 같이'?), in 공유마당 too
  "왕의 사랑은 설부인 분 왕후에게", // ch3: '설부인[에게로 가고 두] 분 왕후에게'
  "그러나 준비 아뢰었고", // ch8: what was not ready, and who reported it, is lost
  "예겸이다. 시중지 않게 여기는", // ch8: '시중 [예겸이 …]지 않게 여기는'
  "읍하니 군사는 운영은 기가 막혀", // ch11: what the guard did is lost, and the next words are typed twice
  // ch10: '———평할 때에 국록을 배불리 먹다가 이제 일이 잇은 물러간다': a dash stands for a lost syllable
  // ('태평할'?, as the king's next speech has '태평한 때에 국록을 먹던') and '잇은' has lost its ending
  "이제 일이 잇은 물러간다",
];

/** Why a passage is left out, beyond the shared checks (lost syllables, placeholders, jamo, markup). */
export function lostText(text) {
  if (text.includes("〇")) return "placeholder 〇"; // 一〇之, 臣〇等: unreadable Hanja next to a numeral
  return LOST_TEXT.some((s) => text.includes(s)) ? "lost words" : false;
}

/** The 17 pinned chapter pages, in order: [{ n, revid, content }]. */
export async function loadChapters(helpers) {
  const pages = await wsBatch(helpers, { revids: CHAPTERS.map((c) => c.revid) }, { name: "maui-taeja" });
  return CHAPTERS.map((chapter) => {
    const page = pages.get(chapter.revid);
    if (page.title !== `마의태자/제${chapter.n}장`) throw new Error(`maui-taeja: revid ${chapter.revid} is "${page.title}", expected chapter ${chapter.n}`);
    return { n: chapter.n, revid: chapter.revid, content: page.content };
  });
}

/** One chapter's text before the errata: its paragraphs, separated by blank lines. */
export function chapterSource(chapter, content) {
  const sections = splitHeadings(cleanWikitext(content));
  if (sections.length !== 1 || sections[0].title !== chapter.heading) {
    throw new Error(`maui-taeja: chapter ${chapter.n} headings ${JSON.stringify(sections.map((s) => s.title))}`);
  }
  // U+2027 (hyphenation point) is a mistyped middle dot ('난영‧운영').
  return normalizeKo(paragraphs(sections[0].body).join("\n\n")).replace(/‧/g, "·");
}

/** One chapter's paragraphs (BREAK for a scene break), errata applied and glosses stripped. */
export function chapterParagraphs(chapter, content) {
  const text = applyErrata(chapterSource(chapter, content), ERRATA[chapter.n] ?? [], `maui-taeja ch${chapter.n}`);
  return stripHanjaGlosses(text)
    .split("\n\n")
    .map((p) => p.trim())
    .filter(Boolean);
}

// groupProse tracks only the dialogue marks 『』, so a sentence end inside 〈inner speech〉 or a
// 「quoted song」 could start a new passage in mid-quotation. Inside such a span (up to 250
// characters) the space after a sentence end is held as U+001F while grouping, then given back.
const HELD = /\u001F/g;
const holdInnerQuotes = (paragraph) =>
  paragraph.replace(/〈[^〈〉]{1,250}〉|「[^「」]{1,250}」/g, (span) => span.replace(/([.!?]+) (?=\S)/g, "$1\u001F"));

/** How many 『 are still open after `text`, starting from `depth` (a stray 』 is ignored). */
const speechDepth = (text, depth = 0) => {
  for (const ch of text) {
    if (ch === "『") depth++;
    else if (ch === "』" && depth > 0) depth--;
  }
  return depth;
};

/**
 * This edition opens a speech once even when it runs over several paragraphs ('『…살았다.' /
 * '시불한다 무엇이랴.』'), where groupProse would treat the later paragraphs as narration. A speech
 * left open at a paragraph's end is joined with the following paragraphs up to the one that closes
 * it, when that comes within `reach` paragraphs without a new 『 or a scene break; groupProse then
 * closes and reopens the marks wherever it splits the speech.
 */
export function joinSpeeches(paragraphs, { reach = 6 } = {}) {
  const out = [];
  for (let i = 0; i < paragraphs.length; i++) {
    let end = i;
    if (!isBreak(paragraphs[i]) && speechDepth(paragraphs[i]) > 0) {
      let depth = speechDepth(paragraphs[i]);
      for (let j = i + 1; j < paragraphs.length && j <= i + reach; j++) {
        if (isBreak(paragraphs[j]) || paragraphs[j].includes("『")) break;
        depth = speechDepth(paragraphs[j], depth);
        if (depth === 0) {
          end = j;
          break;
        }
      }
    }
    out.push(paragraphs.slice(i, end + 1).join(" "));
    i = end;
  }
  return out;
}

// The edition sets each speech on its own line and finishes the sentence on the next one ('『…』' /
// '하고 …', '『나무아미타불.』' / '을 불렀다.', '『…』' / '할 뿐이었다.'). groupProse keeps a quotative
// with its quotation only inside one paragraph, so about a quarter of the passages would open with
// '하고' or '하였다'. Such a line is joined to the one before it: a particle attaches to the closing
// mark ('…있다.』는 궁예왕의 말은'), anything else follows a held space, so the joined sentence is never
// split there, unless the sentence would then be too long to play.
const QUOTATIVE =
  /^(?:하(?:고는?|였[가-힣]*|시[가-힣]*|신다|는|여|며|면(?:서도?)?|던|니|기도|지|다가|게|더니)|한(?:다|즉)?|할|함이었다|고만|한마디를|소리를)(?![가-힣])/;
const PARTICLE = /^(?:을|를|는|고|라고|이라고|라는|이라는|으로|란)(?![가-힣])/;
/** '하고' always continues; the rest only after a closing mark ('한 달이 지나서', '할 수 없이' start sentences). */
const continues = (prev, paragraph) =>
  /^하고(?![가-힣])/.test(paragraph) || (/[』」〉]$/.test(prev) && (QUOTATIVE.test(paragraph) || PARTICLE.test(paragraph)));
/** The Korean caps (scripts/lib/languages.mjs): hardMax 488, less two quotation marks groupProse may add; minKeep. */
const HARD_MAX = scaled(650, "ko");
const SENTENCE_MAX = HARD_MAX - 2;
const MIN_KEEP = scaled(40, "ko");
/** A single sentence longer than HARD_MAX is still kept up to this length (check-book allows ≤ 0.2% over 488). */
const LONG_KEEP = scaled(770, "ko");

export function joinContinuations(paragraphs, splitSentences) {
  const out = [];
  for (const paragraph of paragraphs) {
    const prev = out.at(-1);
    if (prev !== undefined && !isBreak(prev) && !isBreak(paragraph) && continues(prev, paragraph)) {
      const joined = `${prev}${PARTICLE.test(paragraph) ? "" : "\u001F"}${paragraph}`;
      if (splitSentences(joined).every((sentence) => sentence.length <= SENTENCE_MAX)) {
        out[out.length - 1] = joined;
        continue;
      }
    }
    out.push(paragraph);
  }
  return out.map((paragraph) => (isBreak(paragraph) ? paragraph : holdQuotatives(paragraph, splitSentences)));
}

/**
 * Inside a paragraph the chunker runs a quotative on only after a closing mark and only for its own
 * list ('하고', '하였다' …), so '…튀겨 통! 하고 울 때에' or '…』 할 뿐이다' would still split there: the
 * space before such a continuation is held as well.
 */
function holdQuotatives(paragraph, splitSentences) {
  const out = [];
  for (const sentence of splitSentences(paragraph)) {
    const prev = out.at(-1);
    if (prev !== undefined && continues(prev, sentence) && prev.length + 1 + sentence.length <= SENTENCE_MAX) out[out.length - 1] = `${prev}\u001F${sentence}`;
    else out.push(sentence);
  }
  return out.join(" ");
}

/** Opens a quotation the text continues and closes one it leaves open (『』 only). */
const balanceSpeech = (text) => {
  let depth = 0;
  let unmatched = 0;
  for (const ch of text) {
    if (ch === "『") depth++;
    else if (ch === "』") depth > 0 ? depth-- : unmatched++;
  }
  return `${"『".repeat(unmatched)}${text}${"』".repeat(depth)}`;
};

/**
 * groupProse leaves out a sentence longer than its cap, and a fragment under minKeep that it cannot
 * merge into the passage before (chapter 16's '이리하여 큰 역사가 시작되었다.', a paragraph's last
 * sentence before a long one). It reports both to an onDrop, but this module passes it none and puts
 * them back instead: the passages are aligned with the scene's text, and
 * each piece missing from them is put back: a long sentence (up to LONG_KEEP) as a passage of its own,
 * a short fragment onto the passage before it (or after it). Only what is still too long is reported
 * to `onDrop`. Throws if the passages do not follow the text.
 */
export function restoreGaps(sceneText, passages, { onDrop } = {}) {
  const skip = /[\s\u001F『』]/;
  const at = [];
  for (let i = 0; i < sceneText.length; i++) if (!skip.test(sceneText[i])) at.push(i);
  const plain = at.map((i) => sceneText[i]).join("");
  const out = [];
  let pos = 0;
  let prefix = "";
  const restore = (from, to) => {
    let [start, end] = [at[from], at[to - 1] + 1];
    while (start > 0 && sceneText[start - 1] === "『") start--;
    while (end < sceneText.length && sceneText[end] === "』") end++;
    const text = balanceSpeech(sceneText.slice(start, end).trim());
    if (text.length > LONG_KEEP) return void onDrop?.({ text }, "too long");
    if (text.length >= MIN_KEEP) return void out.push(text);
    const prev = out.at(-1);
    if (prev !== undefined && prev.length + 1 + text.length <= HARD_MAX) out[out.length - 1] = `${prev} ${text}`;
    else prefix = text;
  };
  for (const passage of passages) {
    const bare = passage.replace(/[\s\u001F『』]/g, "");
    const found = plain.indexOf(bare, pos);
    if (found < 0) throw new Error(`maui-taeja: a passage does not follow the text: "${passage.slice(0, 40)}"`);
    if (found > pos) restore(pos, found);
    out.push(prefix ? `${prefix} ${passage}` : passage);
    prefix = "";
    pos = found + bare.length;
  }
  if (pos < plain.length) restore(pos, plain.length);
  if (prefix) out.length ? (out[out.length - 1] += ` ${prefix}`) : out.push(prefix);
  return out;
}

/** A sentence that only leads in to the speech after it ('…이렇게 주장하였다 ————', '…하던 끝에,'). */
const LEAD_IN = /(?:,|:|[—―]+)$/;
/** A card that opens a quotation. */
const OPENS = /^[『「〈]/;
/** A card shorter than this joins a neighbour when the two fit in HARD_MAX. */
const SHORT = 40;
/** A paragraph's end that groupProse put on the next card goes back when it is this short and ends a sentence. */
const TAIL = 30;
const TAIL_ENDS = /[.!?…』」〉]$/;

/**
 * A scene's text, with its cards as spans [start, end) of it. `render(span)` gives a card's text with
 * the speech marks it needs, as groupProse renders them: a speech begun before the card is reopened,
 * one that goes on after it is closed; `added(span)` gives the marks it adds there, as { opens?, closes? }.
 * `spans(passages)` places the passages in the text (it throws unless each renders back to itself);
 * `closesInside` tells whether a card ends in the middle of a speech, `finishesSpeech` whether it opens in the
 * middle of one that ends within it.
 */
export function sceneCards(sceneText) {
  const depth = new Int32Array(sceneText.length + 1); // the 『 still open before each index
  for (let i = 0, d = 0; i <= sceneText.length; i++) {
    depth[i] = d;
    if (sceneText[i] === "『") d++;
    else if (sceneText[i] === "』" && d > 0) d--;
  }
  const blank = /[\s\u001F]/;
  const trim = ([start, end]) => {
    while (start < end && blank.test(sceneText[start])) start++;
    while (end > start && blank.test(sceneText[end - 1])) end--;
    return [start, end];
  };
  /** A card's marks reopened before it, its text, and its marks closed after it. */
  const parts = (span) => {
    const [start, end] = trim(span);
    let d = depth[start];
    let unmatched = 0;
    for (let i = start; i < end; i++) {
      if (sceneText[i] === "『") d++;
      else if (sceneText[i] === "』") d > 0 ? d-- : unmatched++;
    }
    return ["『".repeat(Math.max(unmatched, depth[start] > 0 ? 1 : 0)), sceneText.slice(start, end), "』".repeat(d)];
  };
  const render = (span) => parts(span).join("");
  const added = (span) => {
    const [opens, , closes] = parts(span);
    return { ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
  };
  const skip = /[\s\u001F『』]/;
  const at = [];
  for (let i = 0; i < sceneText.length; i++) if (!skip.test(sceneText[i])) at.push(i);
  const plain = at.map((i) => sceneText[i]).join("");
  const spans = (passages) => {
    let pos = 0;
    return passages.map((passage) => {
      const bare = passage.replace(/[\s\u001F『』]/g, "");
      const found = plain.indexOf(bare, pos);
      let [start, end] = found < 0 ? [0, 0] : [at[found], at[found + bare.length - 1] + 1];
      while (start > 0 && sceneText[start - 1] === "『") start--;
      while (end < sceneText.length && sceneText[end] === "』") end++;
      if (found < 0 || render([start, end]) !== passage) throw new Error(`maui-taeja: cannot place the passage "${passage.slice(0, 40)}"`);
      pos = found + bare.length;
      return [start, end];
    });
  };
  /** Whether a card opens in the middle of a speech and that speech ends within the card. */
  const finishesSpeech = (span) => {
    const [start, end] = trim(span);
    if (depth[start] === 0) return false;
    for (let i = start + 1; i <= end; i++) if (depth[i] === 0) return true;
    return false;
  };
  return {
    sceneText,
    render,
    added,
    spans,
    closesInside: (span) => depth[trim(span)[1]] > 0,
    finishesSpeech,
  };
}

/**
 * Evens out the cards groupProse leaves. A card that only leads in to the speech on the next card
 * ('…권하였다 ————', '…하던 끝에,') goes with that speech: the whole card when both fit in HARD_MAX,
 * otherwise its last sentence, when that fits, or joins a card that is over HARD_MAX already, or
 * comes from a card under SHORT, or makes one sentence with the speech (then up to LONG_KEEP). Then a card under SHORT joins the card before
 * it, or else the one after it, when the two fit in HARD_MAX.
 *
 * First, though, the end of a paragraph that opens the next card goes back to the card it finishes
 * (`paragraphs`: the [start, end) of each paragraph in the scene text). groupProse closes a card
 * before a paragraph's last sentence once the card is long enough, and when that sentence is short it
 * opens the next card ahead of a new paragraph: '…흙 속으로 깊이 흘러 들어 갔다.' | '뜻없이 깊이깊이.
 * 만세문이 열린 모양이다.', or a long speech's '…가라!』' | '『나를 홀로 이곳에 있게 하라.』 하였다.
 * 궁녀들은 …'. An end of up to TAIL characters that ends a sentence moves back when the card it joins
 * stays within HARD_MAX and playable, and the card it leaves keeps SHORT.
 */
export function tidy(cards, spans, splitSentences, paragraphs = []) {
  const { sceneText, render } = cards;
  const length = (span) => render(span).length;
  const out = spans.map((span) => [...span]);
  for (let i = 0; i + 1 < out.length; i++) {
    let start = out[i + 1][0];
    while (start < out[i + 1][1] && /[\s\u001F]/.test(sceneText[start])) start++;
    const paragraph = paragraphs.find(([from, to]) => from < start && start < to);
    if (!paragraph) continue; // the card opens a paragraph
    const end = paragraph[1];
    const tail = render([start, end]);
    if (tail.length > TAIL || !TAIL_ENDS.test(tail)) continue;
    if (length([out[i][0], end]) > HARD_MAX || length([end, out[i + 1][1]]) < SHORT) continue;
    // Not onto a card that is left out (a lost syllable), where the end would be lost with it.
    const joined = render([out[i][0], end]).replace(HELD, " ");
    if (unplayable(joined) || lostText(joined)) continue;
    out[i][1] = end;
    out[i + 1][0] = end;
  }
  for (let i = 0; i + 1 < out.length; i++) {
    const card = render(out[i]);
    const next = render(out[i + 1]);
    if (!LEAD_IN.test(card) || !OPENS.test(next)) continue;
    if (card.length + 1 + next.length <= HARD_MAX) {
      out.splice(i, 2, [out[i][0], out[i + 1][1]]);
      i--;
      continue;
    }
    const [start, end] = out[i];
    const text = sceneText.slice(start, end);
    const last = splitSentences(text).at(-1);
    const offset = last === undefined ? -1 : text.lastIndexOf(last);
    if (offset < 0) continue;
    const moved = length([start + offset, out[i + 1][1]]);
    // One sentence over HARD_MAX cannot be split anyway, so a lead-in and its speech that make one
    // sentence stay together up to LONG_KEEP ('…손이 발이 되도록,' + '『…』 하고 빌기도 하고, …').
    const oneSentence = () => splitSentences(render([start + offset, out[i + 1][1]]).replace(HELD, " ")).length === 1;
    if (moved <= HARD_MAX || (moved <= LONG_KEEP && (next.length > HARD_MAX || card.length < SHORT || oneSentence()))) {
      out[i + 1] = [start + offset, out[i + 1][1]];
      if (text.slice(0, offset).trim()) out[i] = [start, start + offset];
      else out.splice(i--, 1);
    }
  }
  for (let i = 0; i < out.length && out.length > 1; i++) {
    const card = render(out[i]);
    if (card.length >= SHORT) continue;
    if (i > 0 && !LEAD_IN.test(card) && length([out[i - 1][0], out[i][1]]) <= HARD_MAX) {
      out.splice(i - 1, 2, [out[i - 1][0], out[i][1]]);
      i--;
    } else if (i + 1 < out.length && length([out[i][0], out[i + 1][1]]) <= HARD_MAX) {
      out.splice(i, 2, [out[i][0], out[i + 1][1]]);
      i--;
    }
  }
  return out;
}

/**
 * What follows the speech that a card opens in the middle of, after the quotative that finishes its
 * sentence ('『…묘책이 아닌가.』 함이었다. 두 편이 …' gives '두 편이 …'): "" when nothing does, null
 * when the speech goes on past the card.
 */
function afterSpeech(text, splitSentences) {
  const sentences = splitSentences(text);
  let k = 0;
  for (let depth = 0; k < sentences.length; k++) if ((depth = speechDepth(sentences[k], depth)) === 0) break;
  if (k === sentences.length) return null;
  while (k + 1 < sentences.length && continues(sentences[k], sentences[k + 1])) k++;
  if (k + 1 >= sentences.length) return "";
  let offset = 0;
  for (let j = 0; j <= k; j++) {
    const at = text.indexOf(sentences[j], offset);
    if (at < 0) return sentences.slice(k + 1).join(" ");
    offset = at + sentences[j].length;
  }
  return text.slice(offset).trim();
}

/**
 * Leaves out what keepPlayable and lostText reject. With a left-out speech go the lead-in that ends
 * the card before it, which would otherwise dangle before a different speech, and the end of the
 * speech when the next card opens with it ('『차라리 … 묘책이 아닌가.』 함이었다.'), which would
 * otherwise read as the argument of whoever spoke last. A speech that runs on over whole cards keeps
 * them: they stand as the chunker cut them. A card that opens a scene after a hard break
 * (`breakBefore`) passes it on to the next card of its section kept when it is left out.
 */
function playable(units, splitSentences, onDrop) {
  const out = [];
  let previousKept = false;
  let cutSpeech = null; // a left-out card that ended in the middle of a speech
  let pendingBreak = null; // the section of a left-out card that opened after a hard break
  for (const unit of units) {
    const opensBreak = Boolean(unit.breakBefore) || pendingBreak === unit.section;
    pendingBreak = null;
    const card = { section: unit.section, text: unit.text, ...(opensBreak ? { breakBefore: true } : {}), ...(unit.opens ? { opens: unit.opens } : {}), ...(unit.closes ? { closes: unit.closes } : {}) };
    const rest = cutSpeech?.section === unit.section && unit.finishesSpeech ? afterSpeech(card.text, splitSentences) : null;
    cutSpeech = null;
    if (rest !== null) {
      const end = rest ? card.text.slice(0, card.text.lastIndexOf(rest)).trim() : card.text;
      onDrop?.({ text: end }, "end of a left-out speech");
      if (rest.length < MIN_KEEP) {
        if (rest) onDrop?.({ text: rest }, "end of a left-out speech");
        if (opensBreak) pendingBreak = card.section;
        previousKept = false;
        continue;
      }
      card.text = rest;
      delete card.opens;
    }
    const reason = unplayable(card.text) || lostText(card.text);
    if (!reason) {
      out.push(card);
      previousKept = true;
      continue;
    }
    onDrop?.(card, reason);
    if (opensBreak) pendingBreak = card.section;
    const prev = out.at(-1);
    if (previousKept && prev.section === card.section && card.text.startsWith("『")) {
      const sentences = splitSentences(prev.text);
      if (LEAD_IN.test(sentences.at(-1)) && speechDepth(prev.text) === 0) {
        const rest = sentences.slice(0, -1).join(" ");
        onDrop?.({ text: sentences.at(-1) }, "lead-in of a left-out speech");
        if (rest.length >= MIN_KEEP) {
          prev.text = rest;
          delete prev.closes;
        } else out.pop();
      }
    }
    if (unit.closesInside) cutSpeech = unit;
    previousKept = false;
  }
  return out;
}

/** Why a stretch of the text would be left out (playable's checks), or false. */
const unreadable = (text) => unplayable(text.replace(HELD, " ")) || lostText(text);

/**
 * A card that would be left out loses only the sentences that make it so (one a lost-text marker
 * crosses, or one unreadable on its own): the readable sentences before and after them stay, as cards
 * of their own when they come to SHORT characters or more, so that a longer card takes no more of the
 * story out with it than a short one. Returns the card's spans, the unreadable one among them.
 */
function apartLost(cards, span, splitSentences) {
  const { sceneText, render } = cards;
  if (!unreadable(render(span))) return [span];
  const [start, end] = span;
  const text = sceneText.slice(start, end);
  const bounds = [];
  for (const sentence of splitSentences(text)) {
    const at = text.indexOf(sentence, bounds.length ? bounds.at(-1)[1] - start : 0);
    if (at < 0) return [span];
    bounds.push([start + at, start + at + sentence.length]);
  }
  const markers = LOST_TEXT.flatMap((marker) => {
    const at = text.indexOf(marker);
    return at < 0 ? [] : [[start + at, start + at + marker.length]];
  });
  const bad = bounds.map(([from, to]) => Boolean(unreadable(sceneText.slice(from, to))) || markers.some(([a, b]) => a < to && b > from));
  const [first, last] = [bad.indexOf(true), bad.lastIndexOf(true)];
  if (first < 0) return [span];
  let [before, lost, after] = [[start, bounds[first][0]], [bounds[first][0], bounds[last][1]], [bounds[last][1], end]];
  const short = (part) => render(part).replace(/[\s『』]/g, "").length === 0 || render(part).length < SHORT;
  if (short(before)) [before, lost] = [null, [start, lost[1]]];
  if (short(after)) [lost, after] = [[lost[0], end], null];
  return [before, lost, after].filter(Boolean);
}

/**
 * All passages, in reading order: [{ section, text }]. `chunker` is { groupProse, splitSentences }
 * as the build passes them (lang "ko"); `onDrop(unit, reason)` hears about each piece left out.
 */
export function buildUnits(pages, { groupProse, splitSentences }, { onDrop } = {}) {
  if (pages.length !== CHAPTERS.length) throw new Error(`maui-taeja: ${pages.length} chapters`);
  const chapters = pages.map((page) => ({ chapter: CHAPTERS[page.n - 1], paragraphs: chapterParagraphs(CHAPTERS[page.n - 1], page.content) }));
  // Each lost-text marker must still be in the source exactly once (so a passage is really dropped).
  const all = chapters.map((c) => c.paragraphs.join("\n")).join("\n");
  for (const marker of LOST_TEXT) {
    if (all.split(marker).length !== 2) throw new Error(`maui-taeja: lost-text marker "${marker}" found ${all.split(marker).length - 1} time(s)`);
  }
  const units = chapters.flatMap(({ chapter, paragraphs }) => {
    const paras = joinSpeeches(joinContinuations(paragraphs, splitSentences)).map(holdInnerQuotes);
    // Each scene is grouped on its own, so no passage spans a scene break, and the first passage of each scene after
    // the first opens after a hard break (byScene), which no merge crosses.
    return byScene(splitScenes(paras), (scene) => {
      const cards = sceneCards(scene.join(" "));
      let offset = 0;
      const bounds = scene.map((paragraph) => [offset, (offset += paragraph.length + 1) - 1]);
      const passages = restoreGaps(cards.sceneText, groupProse(scene, { quoteStyle: "whiteCorner" }), { onDrop });
      const spans = tidy(cards, cards.spans(passages), splitSentences, bounds).flatMap((span) => apartLost(cards, span, splitSentences));
      return spans.map((span) => ({
        section: label(chapter),
        text: cards.render(span).replace(HELD, " "),
        // The speech marks the card adds at its edges, for a later merge (keepMarks).
        ...keepMarks(cards.added(span), cards.render(span).replace(HELD, " ")),
        finishesSpeech: cards.finishesSpeech(span),
        closesInside: cards.closesInside(span),
      }));
    });
  });
  return playable(units, splitSentences, onDrop);
}

export default {
  id: "maui-taeja",
  title: "마의태자",
  englishTitle: "The Hemp-Clad Crown Prince",
  language: "ko",
  author: "이광수",
  category: "novels",
  yearLabel: "1926–1927",
  description: "버림받은 왕자 궁예의 흥망에서 고려에 항복하기를 거부하고 베옷 차림으로 금강산에 든 마지막 태자까지, 신라의 몰락을 그린 역사 소설.",
  books: [
    {
      title: "마의태자",
      load: loadChapters,
      units: (pages, chunker) => {
        const dropped = {};
        const units = buildUnits(pages, chunker, {
          onDrop: (_, reason) => (dropped[reason] = (dropped[reason] ?? 0) + 1),
        });
        const long = units.filter((unit) => unit.text.length > HARD_MAX).length;
        const summary = Object.entries(dropped).map(([reason, n]) => `${n} ${reason}`);
        console.log(`maui-taeja: ${units.length} passages (${long} over ${HARD_MAX} characters); left out ${summary.join(", ") || "nothing"}`);
        return units;
      },
    },
  ],
};

// 口語訳聖書 (the Colloquial Japanese Bible): 日本聖書協会's 口語訳, its New Testament of 1954 and its Old
// Testament of 1955, the whole Protestant canon in 66 books and 1,189 chapters, built like kjv-bible and
// krv-bible: one work in verse format, a book of the work for each book of the Bible, a section for each chapter.
//
// Source: Japanese Wikisource, one page per book ('創世記(口語訳)', 'マタイによる福音書 (口語訳)'), each pinned
// to the last revision that holds its text (BOOKS) and fetched through scripts/works/ja/_wikisource.mjs (cached
// as .cache/web/ja/ws/rev-<revid>.json). The pages were imported in 2009 from the transcription at
// bible.salterrae.net and edited until 2018–2023. In May 2023 every page was blanked under a deletion request
// (Wikisource:削除依頼, 口語旧約聖書 and 口語新約聖書, both still open in December 2026): their current revisions
// hold only the notice, so the text is pinned to the revision before the removal. The Old Testament pages mark
// verses with {{verse|c|v}}, the New Testament ones with '==== c:v ====' headings; both set a '== 第N章 =='
// heading (詩篇: '第N篇') over each chapter, which is checked against the verses, and open with the edition
// ('『聖書　[口語]』日本聖書協会、1955年', '『口語　新約聖書』日本聖書協会、1954年'), which is checked too and left
// out with the rest of the page's header (navigation, the book's name) and its footer (sort key, categories).
// Verses are numbered as the KJV numbers them, except in three chapters numbered as modern editions of the Greek
// text number them: コリント人への第二の手紙 13 has 13 verses, ヨハネの第三の手紙 15 and ヨハネの黙示録 12 has 18.
//
// Copyright: the 日本聖書協会 says that the copyright of the 1955 edition has expired, that its moral rights
// (著作者人格権) forbid altering the text, and that the words it has corrected since are still protected. The
// deletion request argues that the US restored its copyright (URAA). By the repo's rule (published before
// 1931, or already public domain at home on 1 January 1996) it does not qualify on its own; it is served under
// the exception the README records, and taken down if a rights holder objects.
//
// The 1955 wording: the society's 聖書語句訂正一覧 (https://www.bible.or.jp/read/si_word_correction/
// jc_word_correction.html) lists the 132 words and phrases it corrected in 1975, 1984 and 2002. None of its
// corrections is in this text: every one of those verses still has its 1955 words, which the build checks
// (WORDS_1955, quoted as the transcription has them: 出エジプト記 4:11 without a comma the list has, レビ記
// 13:13 without a space).
//
// Restored (RESTORED, SPLIT): 14 edits made on Wikisource after the import that are not the 1955 text, each put
// back to the import's wording: a verse rewritten (詩篇 17:8) or replaced with another translation's (箴言 2:9),
// words turned into their opposites (詩篇 78:63, 89:45, 92:14, 104:21), the text's spelling modernised (しえたげ
// in 詩篇 43:2 and イザヤ書 14:2, パロ in エゼキエル書 29:2), the wrong king (エゼキエル書 1:2), a stray insertion
// (ヨシュア記 3:10), a clause deleted (箴言 31:4), words written into a verse the translation renders with the
// next (詩篇 63:5) and a verse cut in two (詩篇 47:9, which an edit split into a 47:10 the translation does not
// have). Seven more edits may correct the import as well as depart from the print, and stay as the pinned
// revisions have them: 創世記 1:22 (海たる水), 士師記 9:53 (頭蓋骨), サムエル記上 17:11 (非常に), エゼキエル書 35:6
// (a closing 。), 47:1 (水が宮), ゼカリヤ書 14:15 (騾, where the import had a garbled 途n) and ヨハネの黙示録 17:9
// (ここに知恵, without its comma); an eighth, the '22|1' of 出エジプト記 22:3, goes with the note it is in (below).
//
// Cleaning: each verse is cleaned as wikitext (cleanJaWikitext: it has no markup but the ':' that indents the
// quotations of the prophets set as verse in Matthew and 1 Peter, whose lines run together as the rest of the
// text does) and normalised to NFC. Besides (ERRATA):
// - the three dashes the import typed as '"' (列王紀下 6:30, 歴代志下 6:36, 30:3) are ―, as Wikisource's editors
//   set its other ones (民数記 5:20–21, 士師記 20:27–28 …);
// - 出エジプト記 22:3 loses the transcriber's notes '(上)' and '(下 22:1の後に)' (an edit made the second
//   '22|1'), which say that the print sets the verse's second half after 22:1, as the RSV orders the passage;
//   the verse keeps its halves in the order of their numbers, as every verse here is cited;
// - two marks the transcription lost: the 」 that closes the 「 歴代志上 17:7 opens (17:14 ends '」』」。'), and the
//   〔 of マルコによる福音書 9:46, bracketed as 9:44 is;
// - a stray '==' line after 民数記 18:32 goes;
// - the names of the Hebrew letters the print sets over the stanzas of 詩篇 119 (ベス over 9–16 … タウ over
//   169–176; アレフ, over 1–8, is not in the transcription), which the transcription appends to the verse before
//   each stanza, go: they are headings, and the Bibles here keep none (STANZAS).
// The opening 〔 of a bracketed verse or passage (the verses later manuscripts add: マタイによる福音書 17:21,
// マルコによる福音書 16:9–20 …) sits at the end of the verse before it in the transcription, 17 times, and so does
// the （ of the aside in 使徒行伝 1:18–19: each moves to the verse it opens. Kept as printed: the 〔…〕
// themselves, 〔セラ in ハバクク書 3, which the print leaves unclosed (the transcription has no セラ in 詩篇),
// and the asides in （…）. Where 〔セラ ends a verse, the verse after it follows a full-width space, as it does
// where セラ stands inside a verse (3:9: '〔セラ　あなたは'), rather than running into it.
// Joined verses: 17 verse numbers have no text of their own, as the translation renders them with the next verse
// (民数記 15:4–5, 詩篇 132:3–5 …: JOINED): each joins its number to that verse's.
//
// Grouping: groupVerses per chapter, as for the other Bibles: two or three short verses to a passage, and a
// passage keeps going to the end of its sentence. Quotations run across verses and chapters (a prophet's
// oracle, the Sermon on the Mount from マタイによる福音書 5:3 to 7:27), so the marks still open before a
// passage's first verse are reopened at its start, and those open after its last closed at its end, nested as
// printed (「『「); a bracketed passage (〔…〕) and an aside (（…）) the same way. Each unit lists the marks it
// added (`opens`, `closes`), so that a merge drops them again.

import { BIBLE_CANON } from "../../lib/canon.mjs";
import { endsSentence } from "../../lib/chunker.mjs";
import { applyErrata } from "../ko/_ko-text.mjs";
import { cleanJaWikitext, wsRevisions } from "./_wikisource.mjs";

const ID = "kogoyaku-seisho";

/** The 66 books as the 口語訳 names them, in BIBLE_CANON order: [name, Wikisource page, pinned revid]. */
export const BOOKS = [
  ["創世記", "創世記(口語訳)", 173561],
  ["出エジプト記", "出エジプト記(口語訳)", 203513],
  ["レビ記", "レビ記(口語訳)", 115183],
  ["民数記", "民数記(口語訳)", 115184],
  ["申命記", "申命記(口語訳)", 178136],
  ["ヨシュア記", "ヨシュア記(口語訳)", 115186],
  ["士師記", "士師記(口語訳)", 198194],
  ["ルツ記", "ルツ記(口語訳)", 115188],
  ["サムエル記上", "サムエル記上 (口語訳)", 193384],
  ["サムエル記下", "サムエル記下 (口語訳)", 193386],
  ["列王紀上", "列王紀上(口語訳)", 115191],
  ["列王紀下", "列王紀下(口語訳)", 172109],
  ["歴代志上", "歴代志上(口語訳)", 115193],
  ["歴代志下", "歴代志下(口語訳)", 115221],
  ["エズラ記", "エズラ記(口語訳)", 115195],
  ["ネヘミヤ記", "ネヘミヤ記 (口語訳)", 193400],
  ["エステル記", "エステル記 (口語訳)", 193368],
  ["ヨブ記", "ヨブ記(口語訳)", 115198],
  ["詩篇", "詩篇(口語訳)", 187713],
  ["箴言", "箴言(口語訳)", 115200],
  ["伝道の書", "伝道の書(口語訳)", 115201],
  ["雅歌", "雅歌(口語訳)", 175255],
  ["イザヤ書", "イザヤ書 (口語訳)", 193346],
  ["エレミヤ書", "エレミヤ書(口語訳)", 115205],
  ["哀歌", "哀歌(口語訳)", 115204],
  ["エゼキエル書", "エゼキエル書(口語訳)", 182161],
  ["ダニエル書", "ダニエル書 (口語訳)", 193388],
  ["ホセア書", "ホセア書(口語訳)", 115208],
  ["ヨエル書", "ヨエル書(口語訳)", 115209],
  ["アモス書", "アモス書(口語訳)", 115210],
  ["オバデヤ書", "オバデヤ書 (口語訳)", 193374],
  ["ヨナ書", "ヨナ書(口語訳)", 194815],
  ["ミカ書", "ミカ書(口語訳)", 115213],
  ["ナホム書", "ナホム書 (口語訳)", 193430],
  ["ハバクク書", "ハバクク書 (口語訳)", 193424],
  ["ゼパニヤ書", "ゼパニヤ書 (口語訳)", 193396],
  ["ハガイ書", "ハガイ書 (口語訳)", 193420],
  ["ゼカリヤ書", "ゼカリヤ書 (口語訳)", 193392],
  ["マラキ書", "マラキ書 (口語訳)", 193450],
  ["マタイによる福音書", "マタイによる福音書 (口語訳)", 194598],
  ["マルコによる福音書", "マルコによる福音書 (口語訳)", 194941],
  ["ルカによる福音書", "ルカによる福音書 (口語訳)", 194666],
  ["ヨハネによる福音書", "ヨハネによる福音書 (口語訳)", 192995],
  ["使徒行伝", "使徒行伝 (口語訳)", 189825],
  ["ローマ人への手紙", "ローマ人への手紙 (口語訳)", 192961],
  ["コリント人への第一の手紙", "コリント人への第一の手紙 (口語訳)", 192987],
  ["コリント人への第二の手紙", "コリント人への第二の手紙 (口語訳)", 197041],
  ["ガラテヤ人への手紙", "ガラテヤ人への手紙 (口語訳)", 192971],
  ["エペソ人への手紙", "エペソ人への手紙 (口語訳)", 192955],
  ["ピリピ人への手紙", "ピリピ人への手紙 (口語訳)", 192983],
  ["コロサイ人への手紙", "コロサイ人への手紙 (口語訳)", 192985],
  ["テサロニケ人への第一の手紙", "テサロニケ人への第一の手紙 (口語訳)", 192977],
  ["テサロニケ人への第二の手紙", "テサロニケ人への第二の手紙 (口語訳)", 192979],
  ["テモテへの第一の手紙", "テモテへの第一の手紙 (口語訳)", 192975],
  ["テモテへの第二の手紙", "テモテへの第二の手紙 (口語訳)", 192969],
  ["テトスへの手紙", "テトスへの手紙 (口語訳)", 192973],
  ["ピレモンへの手紙", "ピレモンへの手紙 (口語訳)", 192981],
  ["ヘブル人への手紙", "ヘブル人への手紙 (口語訳)", 193001],
  ["ヤコブの手紙", "ヤコブの手紙 (口語訳)", 192957],
  ["ペテロの第一の手紙", "ペテロの第一の手紙 (口語訳)", 193005],
  ["ペテロの第二の手紙", "ペテロの第二の手紙 (口語訳)", 193003],
  ["ヨハネの第一の手紙", "ヨハネの第一の手紙 (口語訳)", 192993],
  ["ヨハネの第二の手紙", "ヨハネの第二の手紙 (口語訳)", 192997],
  ["ヨハネの第三の手紙", "ヨハネの第三の手紙 (口語訳)", 192999],
  ["ユダの手紙", "ユダの手紙 (口語訳)", 192959],
  ["ヨハネの黙示録", "ヨハネの黙示録 (口語訳)", 192991],
].map(([name, page, revid]) => ({ name, page, revid }));

/** The first book of the New Testament: the books before it are the Old Testament of 1955, the rest the New of 1954. */
const NEW_TESTAMENT = BOOKS.findIndex((book) => book.name === "マタイによる福音書");

/** Verses in all, as numbered here (the KJV's 31,102, less 2 Cor 13:14, plus 3 John 1:15 and Rev 12:18). */
const VERSES = 31103;

/** The edition a page names in its header: the Old Testament's 1955 volume or the New Testament's 1954 one. */
const EDITION = { old: /日本聖書協会(?:\]\])?、1955年/, new: /『口語\s新約聖書』日本聖書協会、1954年/ };

/**
 * Wikisource edits since the 2009 import that are not the 1955 text, put back to the import's wording
 * ("<book> <chapter>:<verse>" → [edited, imported] pairs, each matching exactly once in its verse).
 */
const RESTORED = {
  "ヨシュア記 3:10": [["生ける神ら、が", "生ける神が"]],
  "詩篇 17:8": [["目に入れても痛くない存在のように", "ひとみのように"]],
  "詩篇 43:2": [["敵の虐げ", "敵のしえたげ"]],
  // The translation renders 63:5 with 63:6: the edit filled the empty verse with another translation's words.
  "詩篇 63:5": [["こうして、ついには身も心も満ち足りるのです。 わたしは喜びにあふれて賛美します。", ""]],
  "詩篇 78:63": [["年老いた者たち", "若者たち"]],
  "詩篇 89:45": [["年老いた日", "若き日"]],
  "詩篇 92:14": [["若いころからなお", "年老いてなお"]],
  "詩篇 104:21": [["老いた年寄りしし", "若きしし"]],
  "箴言 2:9": [["また、あなたは悟るだろう。正義と裁きと公平はすべて幸いに導く、と。", "そのとき、あなたは、ついに正義と公正、公平とすべての良い道を悟る。"]],
  "箴言 31:4": [["王のすることではない。濃い酒", "王のすることではない、王のすることではない、濃い酒"]],
  "イザヤ書 14:2": [["しいたげた者", "しえたげた者"]],
  "エゼキエル書 1:2": [["エホヤキム王", "エホヤキン王"]],
  "エゼキエル書 29:2": [["王ファラオ", "王パロ"]],
};

/** A verse an edit cut in two, the second half numbered as a verse of its own: it is put back into the first. */
const SPLIT = { verse: "詩篇 47:10", into: "詩篇 47:9", text: "地のもろもろの盾は神のものである。神は大いにあがめられる。" };

/** The transcription's slips and notes, by verse; each [from, to] must match exactly once in its verse. */
const ERRATA = {
  // The transcriber's notes on where the print sets the verse's halves (an edit made the second '22|1').
  "出エジプト記 22:3": [
    ["(上)", ""],
    ["(下 22|1の後に)", ""],
  ],
  // Dashes the import typed as '"'.
  "列王紀下 6:30": [
    ['衣を裂き、"王は', "衣を裂き、―王は"],
    ['着けていた"', "着けていた―"],
  ],
  "歴代志下 6:36": [
    ['あって、"罪を', "あって、―罪を"],
    ['ないゆえ、"あなたが', "ないゆえ、―あなたが"],
  ],
  "歴代志下 30:3": [
    ['"これは', "―これは"],
    ['からである"', "からである―"],
  ],
  // The 「 17:7 opens ('『万軍の主はこう仰せられる、「わたしはあなたを…') is never closed.
  "歴代志上 17:14": [["立つであろう』」。", "立つであろう」』」。"]],
  // Bracketed as 9:44 is (and as the 〕 at its end shows).
  "マルコによる福音書 9:46": [["地獄では", "〔地獄では"]],
};

/**
 * The letters over the stanzas of 詩篇 119 from the second on, which the transcription appends to verses 8, 16 …
 * 168: each verse 8k ends with the k-th.
 */
const STANZAS = ["ベス", "ギメル", "ダレス", "ヘ", "ワウ", "ザイン", "ヘス", "テス", "ヨード", "カフ", "ラメド", "メム", "ヌン", "サメク", "アイン", "ペ", "ツァデー", "コフ", "レシ", "シン", "タウ"];

/** Verse numbers with no text of their own: the translation renders each with the verse after it. */
export const JOINED = [
  "民数記 15:4", "歴代志上 16:12", "詩篇 49:8", "詩篇 58:4", "詩篇 63:5", "詩篇 65:2", "詩篇 76:8", "詩篇 89:50", "詩篇 105:5",
  "詩篇 106:21", "詩篇 132:3", "詩篇 132:4", "箴言 26:18", "イザヤ書 4:3", "ローマ人への手紙 1:9", "ローマ人への手紙 2:19",
  "ローマ人への手紙 16:25",
];

/**
 * The 1955 words of every verse the society has corrected since (its 聖書語句訂正一覧: 8 corrections of 1975,
 * 34 of 1984, 90 of 2002), one "<book> <chapter>:<verse> <words>" per line: each verse must still contain them.
 * Only the 1955 words are listed here; the corrected ones are the society's.
 */
export const WORDS_1955 = `
レビ記 22:22 めくら
申命記 15:21 めくら
イザヤ書 29:9 盲となれ
ゼカリヤ書 12:4 めくらとする
ヨハネによる福音書 9:25 盲
ヨハネによる福音書 9:32 盲
ヨハネによる福音書 9:40 盲
使徒行伝 13:11 盲
創世記 32:31 びっこを引いていた
出エジプト記 4:11 おし、耳しい、目あき、目しいにだれがするのか
レビ記 21:18 目しい、足なえ、鼻のかけた者、手足の不つりあいの者
レビ記 21:20 せむし、こびと
サムエル記上 21:13 気違いのふり
サムエル記上 21:14 気違いだ
サムエル記上 21:15 気違い
列王紀下 9:11 気違い
詩篇 31:17 彼らをおしのようにして
詩篇 38:13 耳しい
詩篇 38:13 おしのように口を開きません
箴言 26:19 気違い
イザヤ書 35:5 目しい
イザヤ書 35:5 耳しいの耳はあけられる
イザヤ書 35:6 足なえ
イザヤ書 35:6 おし
エゼキエル書 3:26 おし
マタイによる福音書 9:32 つかれたおし
マタイによる福音書 9:33 おし
マタイによる福音書 12:22 盲人のおし
マタイによる福音書 15:30 足なえ、不具者、盲人、おし
マタイによる福音書 15:31 おしが物を言い、不具者が直り、足なえが歩き
マルコによる福音書 9:17 おしの霊
マルコによる福音書 9:25 おしとつんぼの霊
マルコによる福音書 9:43 かたわ
ルカによる福音書 1:20 おしになり
ルカによる福音書 11:14 おしの霊
ルカによる福音書 11:14 おし
ルカによる福音書 14:13 貧乏人、不具者、足なえ、盲人
ルカによる福音書 14:21 貧乏人、不具者、盲人、足なえ
ルカによる福音書 16:20 貧乏人
ルカによる福音書 16:22 貧乏人
コリント人への第一の手紙 14:23 気違いだ
ガラテヤ人への手紙 5:12 不具になる
出エジプト記 4:6 らい病
レビ記 13:2 らい病
レビ記 13:3 らい病
レビ記 13:8 らい病
レビ記 13:9 らい病
レビ記 13:11 古いらい病
レビ記 13:12 もしらい病が広く皮に出て、
レビ記 13:12 そのらい病が、
レビ記 13:12 その患者の皮を頭から足まで、
レビ記 13:13 もしらい病がその身をことごとくおおっておれば、
レビ記 13:15 らい病
レビ記 13:20 らい病
レビ記 13:25 らい病で
レビ記 13:25 らい病の
レビ記 13:27 らい病
レビ記 13:30 らい病
レビ記 13:42 らい病
レビ記 13:43 らい病
レビ記 13:44 らい病
レビ記 13:45 患部のあるらい病人
レビ記 13:47 らい病の患部
レビ記 13:49 もしその衣服あるいは皮、あるいは縦糸、あるいは横糸、あるいは皮で作ったどのような物であれ、その患部が青みをおびているか、あるいは赤みをおびているならば、これはらい病の患部である。これを祭司に見せなければならない。
レビ記 13:50 患部を見て、
レビ記 13:50 患部のある物
レビ記 13:51 患部を見て、
レビ記 13:51 患部が広がっているならば、
レビ記 13:51 その患部は悪性のらい病であって、それは汚れた物である。
レビ記 13:52 患部
レビ記 13:52 悪性のらい病
レビ記 13:53 患部
レビ記 13:54 患部
レビ記 13:55 患部を洗った後、
レビ記 13:55 患部の色
レビ記 13:55 患部が広がらなくても、
レビ記 13:56 その患部
レビ記 13:57 患部
レビ記 13:58 患部
レビ記 13:59 らい病の患部
レビ記 14:2 らい病人
レビ記 14:3 らい病
レビ記 14:7 らい病
レビ記 14:32 らい病
レビ記 14:34 家にわたしがらい病の患部を生じさせることがあれば、
レビ記 14:35 患部
レビ記 14:36 患部
レビ記 14:37 患部を見て、
レビ記 14:37 患部が家の壁にあって、
レビ記 14:39 患部
レビ記 14:40 その患部のある石
レビ記 14:43 その患部がもし再び家に出るならば、
レビ記 14:44 患部
レビ記 14:44 悪性のらい病
レビ記 14:48 患部が家に広がって
レビ記 14:48 患部がいえたのであるから、
レビ記 14:54 らい病
レビ記 14:55 らい病
レビ記 14:57 らい病
レビ記 22:4 らい病の者
民数記 5:2 らい病人
民数記 12:10 らい病と
民数記 12:10 らい病に
申命記 24:8 らい病の起った時は
サムエル記下 3:29 らい病人
列王紀下 5:1 らい病
列王紀下 5:3 らい病
列王紀下 5:6 らい病
列王紀下 5:7 らい病人
列王紀下 5:11 らい病
列王紀下 5:27 らい病は
列王紀下 5:27 らい病が
列王紀下 7:3 らい病人
列王紀下 7:8 らい病人たち
列王紀下 15:5 らい病人となって、
歴代志下 26:19 らい病
歴代志下 26:20 らい病
歴代志下 26:21 ウジヤ王は、死ぬ日までらい病人であった。彼はらい病人であったので、
歴代志下 26:23 らい病人
マタイによる福音書 8:2 らい病人
マタイによる福音書 8:3 らい病
マタイによる福音書 10:8 らい病人
マタイによる福音書 11:5 らい病人
マタイによる福音書 26:6 らい病人
マルコによる福音書 1:40 らい病人
マルコによる福音書 1:42 らい病
マルコによる福音書 14:3 らい病人
ルカによる福音書 4:27 多くのらい病人
ルカによる福音書 5:12 らい病になっている人
ルカによる福音書 5:13 らい病
ルカによる福音書 7:22 らい病人
ルカによる福音書 17:12 十人のらい病人
`
  .trim()
  .split("\n")
  .map((line) => {
    const [, book, chapter, verse, words] = /^(\S+) (\d+):(\d+) (.+)$/.exec(line);
    return { ref: `${book} ${chapter}:${verse}`, words };
  });

/** A verse marker: '{{verse|c|v}}' (Old Testament, spaces allowed) or a '==== c:v ====' line (New Testament). */
const VERSE_MARK = /\{\{verse\|\s*(\d+)\s*\|\s*(\d+)\s*\}\}|^====\s*(\d+):(\d+)\s*====[ \t]*$/gm;
/** A chapter heading: '==第1章==', '== 第1章 ==', '==第1篇=='. */
const CHAPTER_HEADING = /^==\s*第(\d+)[章篇]\s*==[ \t]*$/;
/** What may stand after the last verse: the sort key and the categories. */
const FOOTER = /^\s*(?:\{\{DEFAULTSORT:[^}]*\}\}|\[\[Category:[^\]]*\]\]|\s)*$/;

/** The marks that open a quotation, a bracketed passage or an aside, and the marks that close them. */
const OPENERS = { "「": "」", "『": "』", "〔": "〕", "（": "）" };
const CLOSERS = Object.fromEntries(Object.entries(OPENERS).map(([open, close]) => [close, open]));
/** 'Selah' in ハバクク書 3, which the print opens with 〔 and never closes. */
const SELAH = /〔セラ/g;

/**
 * One book's page as chapters of verses ({ verse, text }), cleaned, with its chapter headings checked:
 * every verse marker in order, each chapter opening at its heading, the header naming the edition.
 */
export function parseBook(content, { name, testament }) {
  const text = String(content).replace(/\r\n?/g, "\n");
  const marks = [...text.matchAll(VERSE_MARK)];
  if (!marks.length) throw new Error(`${ID}: ${name}: no verses`);
  const header = text.slice(0, marks[0].index);
  if (!EDITION[testament].test(header)) throw new Error(`${ID}: ${name}: the header does not name the ${testament === "old" ? "1955" : "1954"} edition`);
  const headings = header.split("\n").filter((line) => CHAPTER_HEADING.test(line.trim()));
  if (headings.length !== 1 || CHAPTER_HEADING.exec(headings[0].trim())[1] !== "1") throw new Error(`${ID}: ${name}: no chapter heading before 1:1`);

  const chapters = [];
  marks.forEach((m, i) => {
    const chapter = Number(m[1] ?? m[3]);
    const verse = Number(m[2] ?? m[4]);
    const end = i + 1 < marks.length ? marks[i + 1].index : text.length;
    let raw = text.slice(m.index + m[0].length, end);
    if (i === marks.length - 1) {
      // The page's footer follows the last verse.
      const cut = raw.search(/^\{\{DEFAULTSORT|^\[\[Category:/m);
      if (cut < 0 || !FOOTER.test(raw.slice(cut))) throw new Error(`${ID}: ${name}: unexpected text after the last verse`);
      raw = raw.slice(0, cut);
    }
    // The heading of the next chapter, which must be that chapter; a stray '==' line (民数記 18:32) goes.
    const lines = raw.split("\n").filter((line) => {
      const heading = CHAPTER_HEADING.exec(line.trim());
      if (heading) {
        const next = marks[i + 1];
        if (!next || Number(heading[1]) !== chapter + 1 || Number(next[1] ?? next[3]) !== chapter + 1 || Number(next[2] ?? next[4]) !== 1) {
          throw new Error(`${ID}: ${name} ${chapter}:${verse}: heading '${line.trim()}' out of place`);
        }
        return false;
      }
      return !/^=+$/.test(line.trim());
    });
    if (lines.some((line) => /^=/.test(line.trim()))) throw new Error(`${ID}: ${name} ${chapter}:${verse}: unexpected heading`);
    const cleaned = cleanJaWikitext(lines.join("\n"), { tail: false })
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .join("");
    if (chapter === chapters.length + 1) chapters.push([]);
    const verses = chapters[chapter - 1];
    if (chapter !== chapters.length || !verses || verse !== verses.length + 1) throw new Error(`${ID}: ${name} ${chapter}:${verse} is out of order`);
    verses.push({ verse, text: cleaned });
  });
  return chapters;
}

/** The verse `ref` ("詩篇 47:9") of `books` (a Map of name → chapters); throws when it is not there. */
function verseAt(books, ref) {
  const [, name, chapter, verse] = /^(\S+) (\d+):(\d+)$/.exec(ref);
  const found = books.get(name)?.[Number(chapter) - 1]?.find((v) => v.verse === Number(verse));
  if (!found) throw new Error(`${ID}: no verse ${ref}`);
  return found;
}

/**
 * The 66 books, parsed, restored and corrected, with each verse number that has no text of its own joined to
 * the next verse's ({ verse, lastVerse, text }), and each 〔 moved to the verse it opens. Checks the shape:
 * BIBLE_CANON's chapter counts, VERSES verses in all, every restoration, erratum and join used, and the 1955
 * words in place (WORDS_1955).
 */
export function parseBible(pages) {
  if (pages.length !== BOOKS.length) throw new Error(`${ID}: ${pages.length} pages, expected ${BOOKS.length}`);
  const books = new Map();
  BOOKS.forEach((book, b) => {
    const chapters = parseBook(pages[b].content, { name: book.name, testament: b < NEW_TESTAMENT ? "old" : "new" });
    if (chapters.length !== BIBLE_CANON[b].chapters) throw new Error(`${ID}: ${book.name} has ${chapters.length} chapters, expected ${BIBLE_CANON[b].chapters}`);
    books.set(book.name, chapters);
  });

  // The verse an edit split off goes back into the verse it came from.
  const [, splitName, splitChapter] = /^(\S+) (\d+):/.exec(SPLIT.verse);
  const split = verseAt(books, SPLIT.verse);
  if (split.text !== SPLIT.text) throw new Error(`${ID}: ${SPLIT.verse} reads ${JSON.stringify(split.text)}`);
  const host = verseAt(books, SPLIT.into);
  host.text += split.text;
  const chapter = books.get(splitName)[Number(splitChapter) - 1];
  if (chapter.at(-1) !== split) throw new Error(`${ID}: ${SPLIT.verse} is not the last verse of its chapter`);
  chapter.pop();

  for (const [ref, entries] of [...Object.entries(RESTORED), ...Object.entries(ERRATA)]) {
    const verse = verseAt(books, ref);
    verse.text = applyErrata(verse.text, entries, `${ID} ${ref}`);
  }
  STANZAS.forEach((letter, k) => {
    const verse = verseAt(books, `詩篇 119:${8 * (k + 1)}`);
    if (!verse.text.endsWith(`。${letter}`)) throw new Error(`${ID}: 詩篇 119:${verse.verse} does not end on the stanza letter ${letter}`);
    verse.text = verse.text.slice(0, -letter.length);
  });

  let total = 0;
  const joined = [];
  for (const [name, chapters] of books) {
    chapters.forEach((verses, c) => {
      total += verses.length;
      // An opening 〔 or （ at the end of a verse belongs to the next one.
      verses.forEach((v, i) => {
        const mark = v.text.at(-1);
        if (!OPENERS[mark]) return;
        if (!verses[i + 1]) throw new Error(`${ID}: ${name} ${c + 1}:${v.verse} ends a chapter on ${mark}`);
        v.text = v.text.slice(0, -1);
        verses[i + 1].text = `${mark}${verses[i + 1].text}`;
      });
      // A verse number with no text joins the next verse's.
      const kept = [];
      let pending = null;
      for (const v of verses) {
        if (v.text === "") {
          joined.push(`${name} ${c + 1}:${v.verse}`);
          pending ??= v.verse;
          continue;
        }
        if (/[A-Za-z0-9{}[\]<>|=*#'"_&]/.test(v.text)) throw new Error(`${ID}: ${name} ${c + 1}:${v.verse} keeps markup: ${v.text}`);
        kept.push(pending === null ? v : { verse: pending, lastVerse: v.verse, text: v.text });
        pending = null;
      }
      if (pending !== null) throw new Error(`${ID}: ${name} ${c + 1}:${pending} has no text and no verse after it`);
      chapters[c] = kept;
    });
  }
  if (total !== VERSES) throw new Error(`${ID}: ${total} verses, expected ${VERSES}`);
  if (joined.join("|") !== JOINED.join("|")) throw new Error(`${ID}: verses without text: ${joined.join(", ")}; expected ${JOINED.join(", ")}`);

  for (const { ref, words } of WORDS_1955) {
    const [, name, chapter, verse] = /^(\S+) (\d+):(\d+)$/.exec(ref);
    const found = books.get(name)[Number(chapter) - 1].find((v) => v.verse <= Number(verse) && Number(verse) <= (v.lastVerse ?? v.verse));
    if (!found?.text.includes(words)) throw new Error(`${ID}: ${ref} lacks its 1955 words '${words}'`);
  }
  return BOOKS.map(({ name }) => ({ name, chapters: books.get(name) }));
}

/**
 * Marks each verse of a book with the quotations, bracketed passages and asides open before it
 * (`openBefore`) and after it (`openAfter`), as strings of their opening marks, outermost first ("「『"). They
 * run across verses and chapters. Throws when a mark closes what is not open, or the book ends with one open.
 */
export function markOpenQuotes({ name, chapters }) {
  const stack = [];
  chapters.forEach((verses, c) => {
    for (const v of verses) {
      v.openBefore = stack.join("");
      for (const ch of v.text.replace(SELAH, "")) {
        if (OPENERS[ch]) stack.push(ch);
        else if (CLOSERS[ch]) {
          if (stack.at(-1) !== CLOSERS[ch]) throw new Error(`${ID}: ${name} ${c + 1}:${v.verse}: ${ch} closes ${stack.join("") || "nothing"}`);
          stack.pop();
        }
      }
      v.openAfter = stack.join("");
    }
  });
  if (stack.length) throw new Error(`${ID}: ${name} ends with ${stack.join("")} open`);
}

/** The closing marks for what `open` leaves open, innermost first: "「『" → "』」". */
const closing = (open) => [...open].reverse().map((mark) => OPENERS[mark]).join("");

/** A 〔セラ that runs into the verse after it, which a full-width space sets apart. */
const SELAH_END = /〔セラ$/;
const SELAH_SPACE = "\u3000";

/**
 * One book's passages: verses grouped per chapter, each passage reopening and closing what runs through it.
 * A passage after one that ends on 〔セラ records the full-width space between them (`joinBefore`).
 */
export function bookUnits({ name, chapters }, groupVerses) {
  markOpenQuotes({ name, chapters });
  return chapters.flatMap((verses, c) => {
    const byFirst = new Map(verses.map((v) => [v.verse, v]));
    const byLast = new Map(verses.map((v) => [v.lastVerse ?? v.verse, v]));
    return groupVerses(verses).map((g, i, groups) => {
      const opens = byFirst.get(g.from).openBefore;
      const closes = closing(byLast.get(g.to).openAfter);
      const text = g.text.replace(/〔セラ(?=[^\s])/g, `〔セラ${SELAH_SPACE}`);
      return {
        book: name,
        section: `${name} ${c + 1}:`,
        suffix: g.from === g.to ? String(g.from) : `${g.from}–${g.to}`,
        text: `${opens}${text}${closes}`,
        ...(opens ? { opens } : {}),
        ...(closes ? { closes } : {}),
        ...(i > 0 && SELAH_END.test(groups[i - 1].text) ? { joinBefore: SELAH_SPACE } : {}),
      };
    });
  });
}

export default {
  id: ID,
  title: "口語訳聖書",
  englishTitle: "Colloquial Japanese Bible (1955)",
  language: "ja",
  author: "日本聖書協会",
  category: "series-canons",
  yearLabel: "1954–1955",
  description: "創世記からヨハネの黙示録まで、日本聖書協会の口語訳（新約1954年・旧約1955年）による旧新約聖書66巻の全文。",
  format: "verse",
  books: [
    {
      title: "聖書",
      load: (helpers) => wsRevisions(helpers, BOOKS.map(({ revid, page }) => [revid, page])),
      units: (pages, { groupVerses }) => {
        const units = parseBible(pages).flatMap((book) => bookUnits(book, groupVerses));
        const cut = units.filter((u) => !endsSentence(u.text, "ja")).length;
        console.log(`${ID}: ${units.length} passages, ${cut} not ending on a sentence end (${((cut / units.length) * 100).toFixed(2)}%)`);
        return units;
      },
    },
  ],
};

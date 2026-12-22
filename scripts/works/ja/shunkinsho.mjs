// 春琴抄 (A Portrait of Shunkin), 谷崎潤一郎 (Tanizaki Jun'ichirō, 1886–1965), first printed in 中央公論, June 1933.
//
// Source: 青空文庫 card 56866 (https://www.aozora.gr.jp/cards/001383/card56866.html), 新字新仮名, the ZIP
// 56866_ruby_58168.zip, pinned by its SHA-256 and read with scripts/works/ja/_aozora.mjs. 底本: ちくま日本文学 014
// 谷崎潤一郎 (筑摩書房, 2008), from 谷崎潤一郎全集 13 (中央公論社, 1982).
//
// Rights: 谷崎潤一郎 died in 1965, so the text is in the public domain in Japan (since 2016), and so in Korea (Copyright
// Act Art. 3(4)). Published in 1933, its US copyright was restored in 1996 and runs to the end of 2028; it is
// served under the exception the README records, and taken down if a rights holder objects.
//
// Cleaning: parseAozora's, which keeps each ruby base and drops its reading and leaves out the header and the
// colophon; its twelve 外字 all resolve through their code point or JIS X 0213 (鵙, 咜, 毮 …). The ○ lines that
// divide the story are scene breaks; the text opens with one, which marks no break. The date set flush right
// under the last line, "（昭和八年六月）", is left out, as the Korean works leave out the dates at the ends of their
// stories.
//
// Sections: the story has no headings. Its twenty-seven parts, each after a ○, are numbered "1" to "27".
//
// Passages: Tanizaki writes 春琴抄 almost without punctuation: a 。 often closes a run of several sentences, and
// the last sentence of a part has none. groupProse cuts only at 。 and the like, and leaves out a sentence longer
// than a card (325 characters), so the twenty-four runs that are longer are cut first, each where one of its
// sentences ends (CUTS: the words the next piece opens with), or in two places where one cut would leave a piece
// longer than a card; where no sentence ends near enough, at the comma Tanizaki puts after one ("…手を握ったか何か
// であろう、", "…異れり、"). A passage therefore ends on a 。, a closing mark, or a sentence's last kana with no mark
// after it; PASSAGE_END is that rule, for the corpus tests' OWN_ENDINGS and `node scripts/check-book.mjs
// shunkinsho --lang=ja --ends=…`. groupProse groups each part's pieces as one paragraph's sentences, so two pieces
// that fit on one card together may still share it. Where a passage ends inside a quotation (春琴伝's long ones),
// groupProse closes it there and reopens it in the next. Tanizaki's notes in 〔…〕, set inside or between his
// sentences (…手本とせよ〔注、大阪では「お嬢さん」のことを…〕今に腕一本で…), are kept whole as quotations are: the
// sentence marks inside one are hidden from groupProse's splitter while the sentence holding it fits on a card
// (keepAsides in scripts/works/ja/_lines.mjs), and one a passage still ended inside would be closed there and
// reopened in the next (closeAsides). The longest, on 春琴's meals (〔盲人が物を食う時は…骨を綺麗に抜き取った〕,
// 298 characters), fits on a card only alone, so CUTS also cuts the run it sits in after its 〕, where the next
// sentence starts; a passage may end on that 〕 too. The units record the marks added there and by groupProse as
// `closes` and `opens`.

import { detectQuoteStyle } from "../../lib/chunker.mjs";
import { sentenceEndFor } from "../../lib/corpus-rules.mjs";
import { BREAK, loadAozora, parseAozora, splitScenes } from "./_aozora.mjs";
import { closeAsides, cutBefore, keepAsides, showAsides } from "./_lines.mjs";

const ZIP = "https://www.aozora.gr.jp/cards/001383/files/56866_ruby_58168.zip";
const SHA256 = "728b6f05656ed4ddbf224181a9effd51eadd8d1e6fbc3691bcc48b714005115c";

/** The line the print sets before each part. */
const PART_MARK = "○";
/** How many parts the ○ lines open. */
const PARTS = 27;
/** The date under the last line. */
const DATE_LINE = "（昭和八年六月）";

/**
 * Where the runs of sentences longer than a card are cut: the words each later piece opens with, in the order of
 * the text. Each starts one sentence of its run, after the sentence before it ends without a mark ("…その頃の習慣
 * でござりました" | "お師匠さまは十の歳に…"), after Tanizaki's comma (the two marked so), or after the note on 春琴's
 * meals, which a cut inside its run would otherwise fall inside (the one marked so).
 */
export const CUTS = [
  "お師匠さまは十の歳にあのむずかしい",
  "また文楽座の人形使い吉田玉次郎",
  "師匠団平は蚊帳を吊って",
  "およそかくのごとき逸話は",
  "あれでは佐助どんも可哀そうだし",
  "もうこれからは時間を定めて",
  "ではそのお腹の子の父親はと聞けば",
  "拠ん所なく二人を対決させてみると",
  "〔盲人が物を食う時は",
  "頭髪もまた非常に多量で", // after the note's "…骨を綺麗に抜き取った〕"
  "普通鶯の擦り餌を作るには",
  "人あるいは云わん、", // after "…全く野生の鶯と異れり、"
  "もちろん事と品によっては",
  "あの子は厚かましいだけが取柄で",
  "作者の知っている老芸人に",
  "今や春琴の身に降りかかった第二の災難を",
  "近頃師匠の晩酌の相手をして",
  "それでもきっと引き締めて七分通りは",
  "いえいえやはり佐助を呼んで下されと", // after "…手を握ったか何かであろう、"
  "何ぼ修行だからと云って",
  "春琴は真っ青になって慄え上り",
  "検校と云えば昔は京都より",
  "佐助は最初春琴が夢に魘されているのだと思い",
  "黒眼を狙って突き入れるのは",
  "佐助は今こそ外界の眼を失った代りに",
  "定めし神様も私の志を憐れみ",
  "俄盲目の悲しさには",
  "盲人の体を盲人が洗ってやるのは",
  "畢竟めしいの佐助は",
  "かつててる女に語って云うのに",
  "その外手足の柔かさ",
];

/**
 * Where a passage of 春琴抄 may end: where the corpus rule has it (a sentence mark or a closing 」 or 』, and any
 * closing marks after it: sentenceEndFor in scripts/lib/corpus-rules.mjs), or on the last kana of a sentence that
 * has no mark, perhaps with the comma Tanizaki puts after one or the 〕 that closes an aside ("…それが堪えられなかった
 * のであろう〕").
 */
export const PASSAGE_END = new RegExp(`(?:${sentenceEndFor("ja").source}|\\p{Script=Hiragana}[、〕]?)$`, "u");

/** The story's parts: each a list of paragraphs, in order, without the closing date. */
export function storyParts(text) {
  const { header, sections } = parseAozora(text);
  if (header.join("/") !== "春琴抄/谷崎潤一郎") throw new Error(`shunkinsho: unexpected header ${header.join("/")}`);
  if (sections.length !== 1) throw new Error(`shunkinsho: expected no headings, found ${sections.length - 1}`);
  const paragraphs = sections[0].paragraphs;
  if (paragraphs[0] !== PART_MARK) throw new Error(`shunkinsho: the text opens with "${paragraphs[0].slice(0, 20)}", not ${PART_MARK}`);
  if (paragraphs.at(-1) !== DATE_LINE) throw new Error(`shunkinsho: the last line is "${paragraphs.at(-1)}", not the date`);
  const parts = splitScenes(paragraphs.slice(0, -1).map((p) => (p === PART_MARK ? BREAK : p)));
  if (parts.length !== PARTS) throw new Error(`shunkinsho: ${parts.length} parts, expected ${PARTS}`);
  return parts;
}

export default {
  id: "shunkinsho",
  title: "春琴抄",
  englishTitle: "A Portrait of Shunkin",
  language: "ja",
  author: "谷崎潤一郎",
  category: "novels",
  yearLabel: "1933",
  description: "下寺町の寺に春琴の墓を訪ねるところから、その祥月命日に佐助が八十三歳で死ぬまで、盲目の琴三絃の師匠春琴と、自ら両眼を突いて仕えた佐助の生涯。",
  credit: { text: "青空文庫", url: "https://www.aozora.gr.jp/cards/001383/card56866.html" },
  books: [
    {
      title: "春琴抄",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text, { groupProse }) => {
        const parts = storyParts(text);
        const quoteStyle = detectQuoteStyle(parts.flat().join(""));
        const seen = new Map();
        const dropped = [];
        const units = parts.flatMap((part, i) => {
          const pieces = keepAsides(cutBefore(part, CUTS, seen));
          const passages = groupProse(pieces, { quoteStyle, onDrop: (t) => dropped.push(t) });
          // Every sentence now fits on a card, and every fragment finds a neighbour: nothing may be left out.
          if (dropped.length) throw new Error(`shunkinsho: groupProse left out ${dropped.length} passage(s), e.g. "${dropped[0].slice(0, 40)}"`);
          return closeAsides(passages.map((passage) => ({ text: showAsides(passage) })), pieces, "shunkinsho").map((unit) => ({ section: String(i + 1), ...unit }));
        });
        const missed = CUTS.filter((opening) => seen.get(opening) !== 1);
        if (missed.length) throw new Error(`shunkinsho: ${missed.length} cut(s) not found once, e.g. "${missed[0]}"`);
        return units;
      },
    },
  ],
};

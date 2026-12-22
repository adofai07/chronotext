// たけくらべ (Child's Play), 樋口一葉 (Higuchi Ichiyō, 1872–1896), 「文学界」 January 1895 to January 1896 (in seven
// instalments), then whole in 「文芸倶楽部」 in April 1896.
//
// Source: 青空文庫 card 56041 (https://www.aozora.gr.jp/cards/000064/card56041.html), 新字旧仮名, the ZIP
// 56041_ruby_54720.zip (SHA-256 110072c2c31ab39aa189c696ae66f2f5c04cddce709ff82f9cb064b53dcd162c), read with
// scripts/works/ja/_aozora.mjs. 底本: 「にごりえ・たけくらべ」新潮文庫 (1949, revised 2003; the 128th printing of
// 2008). Its 外字 all resolve through JIS X 0213, so the work needs no map of its own; the historical kana stay
// as printed. Cleaning is parseAozora's (ruby readings and emphasis dropped); nothing else is left out.
//
// Passages: 一葉 writes in the 雅俗折衷 style, where a comma ends most sentences: the text has 1,479 、 and 66 。,
// no other mark and no quotation marks (speech runs in the narration, 乱暴かも知れないが口惜しい事は口惜しいや、
// なあ聞いとくれ信さん、…). Its sentences run to 1,800 characters, far over a card, so groupProse would leave
// out three quarters of the text. Instead each chapter is cut into its clauses, at every 、 and 。, and the
// clauses are grouped into passages of about groupProse's lengths (60–160 characters, aiming at 110), each
// ending at the end of a clause: preferably on a 。, then on a 、 after a form that closes a sentence (…と住みた
// る人の申き、 …此髷をこの頃の流行とて良家の令嬢も遊ばさるるぞかし、 …聞かば胆もつぶれぬべし、: FINAL), then on
// any 、 (groupClauses, which finds the cheapest cutting by dynamic programming). So a passage never ends inside
// a clause, and PASSAGE_END is the rule the corpus tests and check-book apply to this work in place of the
// sentence ends (--ends).
//
// Labels: the sixteen chapters 一 … 十六 as "1" … "16", as their 中見出し number them.

import { scaled } from "../../lib/languages.mjs";
import { loadAozora, parseAozora } from "./_aozora.mjs";

const CARD_PAGE = "https://www.aozora.gr.jp/cards/000064/card56041.html";
const ZIP = "https://www.aozora.gr.jp/cards/000064/files/56041_ruby_54720.zip";
const SHA256 = "110072c2c31ab39aa189c696ae66f2f5c04cddce709ff82f9cb064b53dcd162c";

/** Where a passage of this work may end: at the end of a clause, on 、 or 。 (the only marks the text has). */
export const PASSAGE_END = /[、。]$/u;

/**
 * A clause ending that closes a sentence in 一葉's prose, before its 、: the classical finals (…申き, けり, なり,
 * たり, あり, べし, まじ, かし and ぞかし, なし, よし, らん) and the spoken ones of the children's talk (…だ, だね,
 * よ, ね, さ, わ, ぞ, か, や, ない, らう, ます, まする, ませう, です, た, まい).
 */
export const FINAL = /(?:き|けり|なり|たり|あり|をり|べし|まじ|かし|なし|よし|らん|だ|だね|よ|ね|さ|わ|ぞ|か|や|ない|無い|らう|ます|まする|ませう|です|た|まい)$/u;

/** groupProse's lengths for Japanese (scripts/lib/chunker.mjs PROSE_DEFAULTS, scaled by 0.5). */
const TARGET = scaled(220, "ja");
const MAX = scaled(320, "ja");
const MIN_KEEP = scaled(40, "ja");
/** The longest a passage may be: groupProse's card. */
const CARD = scaled(650, "ja");
/** What ending a passage costs, by where it ends: on a 。 (or the chapter's end), after a FINAL form, on any other 、. */
const END_COST = { sentence: 0, final: 1, clause: 3 };

/** A chapter's clauses, in order: each runs to and includes its 、 or 。 (or the end of its paragraph). */
export function clauses(paragraphs) {
  return paragraphs.flatMap((p) => p.split(/(?<=[、。])/u).filter((clause) => clause !== ""));
}

/** What ending a passage after `clause` costs (END_COST). */
const endCost = (clause, last) => (last || clause.endsWith("。") ? END_COST.sentence : FINAL.test(clause.slice(0, -1)) ? END_COST.final : END_COST.clause);

/** What a passage of `length` characters costs: nothing at TARGET, more the further it strays, past MAX and under MIN_KEEP far more. */
const lengthCost = (length) => ((length - TARGET) / 50) ** 2 + (length > MAX ? (length - MAX) / 5 : 0) + (length < MIN_KEEP ? 20 : 0);

/**
 * A chapter's passages: its clauses grouped by dynamic programming into the cutting that costs least, each
 * passage at most CARD characters and paying for its length (lengthCost) and for where it ends (endCost).
 */
export function groupClauses(paragraphs) {
  const parts = clauses(paragraphs);
  const best = [{ cost: 0, from: -1 }];
  for (let j = 1; j <= parts.length; j++) {
    let length = 0;
    best[j] = { cost: Infinity, from: -1 };
    for (let i = j - 1; i >= 0; i--) {
      length += parts[i].length;
      if (length > CARD) break;
      const cost = best[i].cost + lengthCost(length) + endCost(parts[j - 1], j === parts.length);
      if (cost < best[j].cost) best[j] = { cost, from: i };
    }
    if (best[j].cost === Infinity) throw new Error(`takekurabe: a clause longer than a card: "${parts[j - 1].slice(0, 40)}…"`);
  }
  const passages = [];
  for (let j = parts.length; j > 0; j = best[j].from) passages.unshift(parts.slice(best[j].from, j).join(""));
  return passages;
}

/** The sixteen chapters, parsed. */
export function parse(text) {
  const { sections } = parseAozora(text);
  const labels = sections.map((s) => s.label);
  if (labels.join() !== Array.from({ length: 16 }, (_, i) => String(i + 1)).join()) throw new Error(`takekurabe: chapters ${labels.join(", ")}, expected 1 … 16`);
  return sections;
}

/** All passages, in reading order: [{ section, text }]. */
export const buildUnits = (text) =>
  parse(text).flatMap(({ label, paragraphs }) =>
    groupClauses(paragraphs).map((passage) => {
      if (!PASSAGE_END.test(passage)) throw new Error(`takekurabe: a passage ends inside a clause: "…${passage.slice(-30)}"`);
      return { section: label, text: passage };
    }),
  );

export default {
  id: "takekurabe",
  title: "たけくらべ",
  englishTitle: "Child's Play",
  language: "ja",
  author: "樋口一葉",
  category: "novels",
  yearLabel: "1895–1896",
  description: "千束神社の祭りに横町組と表町組が張り合う大音寺前の夏から、信如が修業に旅立つ朝の水仙の作り花まで、吉原の傍らに育つ美登利と少年たちの物語。",
  credit: { text: "青空文庫", url: CARD_PAGE },
  books: [
    {
      title: "たけくらべ",
      load: (helpers) => loadAozora(helpers, ZIP, SHA256),
      units: (text) => {
        const units = buildUnits(text);
        const ends = Object.groupBy(units, (unit) => (unit.text.endsWith("。") ? "。" : FINAL.test(unit.text.slice(0, -1)) ? "final" : "、"));
        console.log(`takekurabe: ${units.length} passages; ending on 。 ${ends["。"]?.length ?? 0}, on a closing form and 、 ${ends.final?.length ?? 0}, on another 、 ${ends["、"]?.length ?? 0}`);
        return units;
      },
    },
  ],
};

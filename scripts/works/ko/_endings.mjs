// Sentence ends in unpunctuated Korean prose, for the Korean work modules (a helper, not a work: the
// name starts with "_").
//
// Court prose of the 18th and 19th centuries (한중록) has no punctuation: a sentence closes with a
// final ending ('…ᄒᆞ더니라', '…이로다', '…ᄒᆞ리오') and runs on through connectives ('…ᄒᆞ시니',
// '…ᄒᆞ고'), often for hundreds of syllables. A final ending followed by a quotative or speech verb is
// a quotation inside the sentence ('…ᄒᆞ라 ᄒᆞ시니'), not its end.
//
// - sentenceEnd(word, next, ...after) / splitSentences(paragraph): where sentences end, by the endings
//   below
// - clauseEnd(word, next) / splitClauses(sentence, { max }): a sentence longer than a card, cut at its
//   connectives into as few pieces as fit in `max` characters
// - groupSentences(paragraphs, options): passages, like groupProse but cutting only where a sentence
//   ends, or at a connective inside a sentence longer than `hardMax`
// - PASSAGE_END: what such a passage ends on, for the corpus tests (OWN_ENDINGS) and check-book --ends
//
// Lengths are UTF-16 code units, as the corpus tests count them (an Old Hangul syllable written in
// conjoining jamo counts two or three).

import { PROSE_DEFAULTS } from "../../lib/chunker.mjs";
import { scaleFor } from "../../lib/languages.mjs";

/**
 * Word-final endings that close a sentence: declaratives (-니라, -더라, -노라, -리라, -ᄂᆞᆫ디라),
 * exclamations (-로다, -도다, 슬프다), rhetorical and plain questions (-리오, also -니오 after ㄹ as in
 * '뉘 알니오'; -냐, -뇨, -잇가), formal speech (-이다) and the copula after a noun or a nominalised
 * verb (-이라, -미라, -시라, 연괴라). Run on: '아니라' ('not X but …'), '아냐', the noun 마노라 and
 * 무어시라 ('what').
 */
export const SENTENCE_ENDINGS = [
  "(?<!아)니라", "더라", "러라", "너라", "(?<!마)노라", "리라", "디라", "지라", "이라", "미라", "(?<!무어)시라", "괴라",
  "로다", "도다", "슬프다", "셟다", "이다",
  "리오", "리요", "(?:알|살|들)니오", "(?<!아)냐", "뇨", "잇가",
];

/**
 * Endings found only where a paragraph ends, which always ends a sentence: a rhetorical -랴 ('…업다
 * ᄒᆞ랴'; elsewhere -랴 is mostly 'so as to') or question in -고 ('…ᄒᆞ엿던고', '엇디 ᄎᆞ말고'; elsewhere
 * mostly 'and', or a question someone asks), and the date the author put under a part ('을튝 ᄉᆞ월일').
 */
export const PARAGRAPH_ENDINGS = ["랴", "던고", "ᄎᆞ말고", "월일"];

/**
 * A next word that makes the ending before it a quotation, so the sentence goes on: 하다 in any form
 * ('…ᄒᆞ라 ᄒᆞ시니', '…이라 ᄒᆞᄂᆞᆫ', also the modern 하-), the verbs of saying, asking, urging and
 * thinking ('…리오 니ᄅᆞ시고', '…잇가 알외니', '…잇가 뭇ᄌᆞ온즉', '…가 시브더라', '…이라 너기샤',
 * '…소이다 아니ᄒᆞ야시니', '튱신이라 ᄌᆞ쳐ᄒᆞ니'), of praising, scolding, threatening, begging, thanking,
 * worrying, reporting and coaxing ('…부녀시라 칭찬ᄒᆞ시니', '…근심이라 ᄭᅮ즁ᄒᆞ시고', '…보랴노라 저히셔',
 * '…사라디라 ᄋᆡ걸ᄒᆞ니', '…어더노라 ᄎᆞᄉᆞᄒᆞ더라', '…놀나시리라 념녀ᄒᆞ니', '…못ᄒᆞ리라 계ᄉᆞᄒᆞ니',
 * '…영화로오리라 달ᄂᆡ고'), of approving and intending ('…쇼년지심이라 가랍ᄒᆞ시고', '…다ᄉᆞ리려노라
 * 벼르신다'), 'cannot say' ('…공이라 못ᄒᆞ고'), naming ('슈영이라 지어', '원빈이라 일홈ᄒᆞ야', '…죄목이라
 * 모화시니') and the words a quotation names ('…이라 말을', '부언이라 거시'). Not the words that only
 * begin with ᄒᆞ or 하: ᄒᆞ믈며 ('let alone'), ᄒᆞᄅᆞ ('one day'), ᄒᆞᆫ가지 ('together'), ᄒᆞᆫ갓 ('only'),
 * ᄒᆞ나흔 ('one'), 하 ('very'), 하ᄂᆞᆯ ('heaven'), 할일/하일 ('…업서', nothing to be done), nor 간ᄒᆞᆯ
 * ('…터히 업시', no room to remonstrate), which open sentences.
 */
export const QUOTATIVE =
  /^(?:ᄒᆞ(?!믈며|ᄆᆞᆯ며|ᄅᆞ|ᆫ가지|ᆫ갓|나[흔흘히도토])|하(?!ᄂᆞᆯ|날|일|$)|한$|할$|니ᄅᆞ|니르|닐|ᄀᆞᆯ오|말ᄉᆞᆷ|알외|녓ᄌᆞ|뭇ᄌᆞ|무ᄅᆞ|무르|권ᄒᆞ(?!ᆯ)|권권ᄒᆞ|간ᄒᆞ(?!ᆯ)|울며|아니ᄒᆞ|시브|시부|녀기|너기|넉이|일ᄏᆞ|칭ᄒᆞ|ᄌᆞ쳐ᄒᆞ|칭찬ᄒᆞ|ᄭᅮ즁ᄒᆞ|[저져]히|ᄋᆡ걸ᄒᆞ|ᄎᆞᄉᆞᄒᆞ|념녀ᄒᆞ|계ᄉᆞᄒᆞ|달ᄂᆡ|가랍ᄒᆞ|벼르|못ᄒᆞ|지어|일홈|모화|말[을이은도]|거시)/;

/**
 * Endings that close a short quotation of speech: an imperative ('물너가라'), the first person -노라
 * ('죽으련노라') and a plea (-쇼셔). When one comes, with its quotative, within the three words after a
 * sentence ending, the quotation runs on through that ending ('…ᄌᆞ식을 알냐 물너가라 ᄒᆞ시니').
 */
const SPEECH_END = /(?:가라|(?<!마)노라|쇼셔|소셔)$/;

/**
 * Word-final connectives where a sentence too long for one card may be cut, strongest first: -니
 * after a verb or the copula ('ᄒᆞ시니', '이러ᄒᆞ니', '…더니', '보ᄎᆡ니', not '아니'), then -거ᄂᆞᆯ, -ᄆᆡ,
 * -며, -나 ('but') and -고 after a verb ('ᄒᆞ시고', '업고'; not '가지고', which binds to what follows,
 * nor 저ᄒᆞ고, 'with them').
 */
export const CLAUSE_ENDINGS = [
  ["(?:시|ᄒᆞ|하|더|터|이|오|ᄉᆞ|나|되|흐|ᄂᆡ|ᄎᆡ|가|ᄂᆞ|으|보|리|드|러|르|스)니"],
  ["거ᄂᆞᆯ", "거늘", "ᄆᆡ", "매", "며", "(?:시|ᄒᆞ|하|오)나", "(?:시|(?<!(?:^|\\s)저)ᄒᆞ|하|옵|ᄌᆞᆸ|ᄉᆞᆸ|업|잇|되)고"],
];

const wordEnd = (endings) => new RegExp(`(?:${endings.join("|")})$`);
const SENTENCE_END = wordEnd(SENTENCE_ENDINGS);
const CLAUSE_TIERS = CLAUSE_ENDINGS.map(wordEnd);

/**
 * What a passage of such a text ends on (tested against its trimmed text): a sentence ending, a
 * paragraph's last word, or a connective where a sentence longer than a card is cut; perhaps with one
 * of the transcription's two periods.
 */
export const PASSAGE_END = new RegExp(`(?:${[...SENTENCE_ENDINGS, ...PARAGRAPH_ENDINGS, ...CLAUSE_ENDINGS.flat()].join("|")})[.]?$`);

/**
 * True when a sentence ends after `word`, given the `next` word (undefined at the end of a paragraph)
 * and, when known, the words `after` it. A quotation runs on when the next three words close it with
 * a quotative: a short speech ('…알냐 물너가라 ᄒᆞ시니', '…무엇ᄒᆞ리오 졀식ᄒᆞ고 죽으련노라 울며') or one
 * more quoted word ('튱이라 공이라 못ᄒᆞ고').
 */
export function sentenceEnd(word, next, ...after) {
  if (next === undefined) return true;
  if (!SENTENCE_END.test(word) || QUOTATIVE.test(next)) return false;
  const ahead = [next, ...after];
  for (let j = 0; j < Math.min(3, ahead.length - 1); j++) {
    const closes = SPEECH_END.test(ahead[j]) || (j === 0 && SENTENCE_END.test(ahead[j]));
    if (closes && QUOTATIVE.test(ahead[j + 1])) return false;
    if (SENTENCE_END.test(ahead[j])) break;
  }
  return true;
}

/** How strong a cut after `word` is inside a sentence: 1 (-니), 2 (another connective) or 0 (none). */
export function clauseEnd(word, next) {
  if (next === undefined || QUOTATIVE.test(next)) return 0;
  const tier = CLAUSE_TIERS.findIndex((re) => re.test(word));
  return tier < 0 ? 0 : tier + 1;
}

/**
 * The words of a text with their offsets: [{ word, start, end, quoted }]. A word inside a 「…」
 * quotation is `quoted`: no cut falls after it.
 */
function words(text) {
  const out = [];
  let depth = 0;
  for (const m of text.matchAll(/\S+/g)) {
    for (const ch of m[0]) depth = ch === "「" ? depth + 1 : ch === "」" ? Math.max(0, depth - 1) : depth;
    out.push({ word: m[0], start: m.index, end: m.index + m[0].length, quoted: depth > 0 });
  }
  return out;
}

/** `text` cut after the words at `indexes` (ascending); the spaces at the cuts go. */
function cutAfter(text, list, indexes) {
  const pieces = [];
  let from = 0;
  for (const i of indexes) {
    pieces.push(text.slice(from, list[i].end));
    from = list[i + 1].start;
  }
  pieces.push(text.slice(from));
  return pieces;
}

/** A paragraph's sentences, in order; joined with spaces they give the paragraph back. */
export function splitSentences(paragraph) {
  const list = words(paragraph);
  const ends = [];
  for (let i = 0; i < list.length - 1; i++) {
    if (!list[i].quoted && sentenceEnd(...list.slice(i, i + 5).map((w) => w.word))) ends.push(i);
  }
  return cutAfter(paragraph, list, ends);
}

/**
 * A sentence cut at its connectives into as few pieces as keep each within `max` characters, each cut
 * at the connective nearest to an even share (a -니 is preferred to a weaker connective up to 1.6
 * times as far away). A sentence of `max` or less comes back whole; where the connectives allow no
 * cut within `max`, the pieces come out longer.
 */
export function splitClauses(sentence, { max }) {
  if (sentence.length <= max) return [sentence];
  const list = words(sentence);
  const candidates = [];
  for (let i = 0; i < list.length - 1; i++) {
    const tier = list[i].quoted ? 0 : clauseEnd(list[i].word, list[i + 1].word);
    if (tier) candidates.push({ i, at: list[i].end, tier });
  }
  let pieces = [sentence];
  for (let k = Math.ceil(sentence.length / max); k <= candidates.length + 1; k++) {
    const cuts = [];
    for (let j = 1; j < k; j++) {
      const goal = (sentence.length * j) / k;
      let best;
      for (const c of candidates) {
        if (cuts.length && c.i <= cuts.at(-1)) continue;
        const score = Math.abs(c.at - goal) * (c.tier === 1 ? 1 : 1.6);
        if (!best || score < best.score) best = { i: c.i, score };
      }
      if (best) cuts.push(best.i);
    }
    pieces = cutAfter(sentence, list, cuts);
    if (pieces.every((piece) => piece.length <= max)) break;
  }
  return pieces;
}

/**
 * Groups paragraphs of unpunctuated prose into passages, the way groupProse groups punctuated prose:
 * 1–`maxSentences` sentences of about `min`…`max` characters, a passage closing once it reaches
 * `target` at a sentence end, or at a paragraph break once it reaches `min`. A passage still short of
 * `min` takes the next sentence even past `max`, while the two stay within `hardMax`. A sentence
 * longer than `max` is a passage of its own, and one longer than `hardMax` is cut at its connectives
 * into as few pieces as fit in `hardMax` (splitClauses), so that as few passages as possible end
 * inside a sentence. A paragraph's last words, shorter than `minKeep`, left over when a passage closed
 * inside the paragraph, go back to that passage within `hardMax` (the date under 권이's preface) rather
 * than open the next paragraph's; a passage shorter than `minKeep` at the end joins the one before.
 * Nothing is dropped: the passages joined with spaces give the paragraphs back.
 *
 * Budgets are for English, scaled by `lang` like groupProse's (PROSE_DEFAULTS).
 * Returns [{ text, cut }], `cut` being true for a passage that ends inside a sentence.
 */
export function groupSentences(paragraphs, options = {}) {
  const { lang = "en", ...rest } = options;
  const settings = { ...PROSE_DEFAULTS, ...rest };
  for (const key of ["min", "target", "max", "minKeep", "hardMax"]) settings[key] = Math.round(settings[key] * scaleFor(lang));
  const { min, target, max, maxSentences, minKeep, hardMax } = settings;
  const passages = [];
  let buffer = [];
  let length = 0;
  let open = false; // the buffer ends inside a sentence
  let closedInParagraph = false; // a passage closed inside the current paragraph
  const flush = () => {
    if (buffer.length === 0) return;
    passages.push({ text: buffer.join(" "), cut: open });
    buffer = [];
    length = 0;
    closedInParagraph = true;
  };
  for (const paragraph of paragraphs) {
    const previous = passages.at(-1);
    if (closedInParagraph && buffer.length > 0 && length < minKeep && previous.text.length + 1 + length <= hardMax) {
      previous.text = `${previous.text} ${buffer.join(" ")}`;
      previous.cut = open;
      buffer = [];
      length = 0;
    }
    if (length >= min) flush();
    closedInParagraph = false;
    // A sentence over hardMax comes in pieces, each of which may close a passage.
    const units = splitSentences(paragraph).flatMap((sentence) => {
      const pieces = sentence.length > hardMax ? splitClauses(sentence, { max: hardMax }) : [sentence];
      return pieces.map((text, i) => ({ text, ends: i === pieces.length - 1 }));
    });
    units.forEach((unit, i) => {
      const next = length === 0 ? unit.text.length : length + 1 + unit.text.length;
      const fits = buffer.length < maxSentences && next <= max;
      if (buffer.length > 0 && ((!fits && length >= min) || next > hardMax)) flush();
      buffer.push(unit.text);
      length = length === 0 ? unit.text.length : length + 1 + unit.text.length;
      open = !unit.ends;
      // The paragraph's last sentence waits for the break, where a short next paragraph can join.
      if (length >= target && !open && i < units.length - 1) flush();
    });
  }
  if (length < minKeep && passages.length > 0) buffer.unshift(passages.pop().text);
  flush();
  return passages;
}

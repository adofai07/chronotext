// Tests for scripts/works/ko/_endings.mjs: sentence ends in unpunctuated Korean prose (한중록).
//
// The "real source" suite reads the six pinned 한중록 revisions from .cache/web (it never downloads):
// it is skipped when the cache is missing, e.g. on a fresh clone, and runs once a build has cached them.

import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PROSE_DEFAULTS } from "../../lib/chunker.mjs";
import { scaled } from "../../lib/languages.mjs";
import { cachePath } from "./_http.mjs";
import { wsBatchCacheNames } from "./_wikisource.mjs";
import { CLAUSE_ENDINGS, PASSAGE_END, QUOTATIVE, SENTENCE_ENDINGS, clauseEnd, groupSentences, sentenceEnd, splitClauses, splitSentences } from "./_endings.mjs";
import { VOLUMES, loadVolumes, volumeParagraphs } from "./hanjungnok.mjs";

// Sentences of 한중록 권일 (the opening and the grandfather's words).
const OPENING = "ᄇᆡᆨ딜 슈영이 ᄆᆡ양 본집의 마노라 슈젹이 머믄 거시 업ᄉᆞ니 그 말이 올히여 쎠 쥬고져 ᄒᆞ되 틈 업셔 못ᄒᆞ엿더니";
const ENDS = "ᄒᆞ나흘 건디고 ᄇᆡᆨ을 ᄲᅡ디오노라";
const QUOTED = "이 아ᄒᆡ 다른 아ᄒᆡ와 다르니 잘 길으라 ᄒᆞ오셔 유모를 친히 갈ᄒᆡ여 보내오시니 곳 ᄂᆡ 아지러라";

describe("sentenceEnd", () => {
  it("ends a sentence on a final ending that no quotative verb follows", () => {
    for (const word of ["ᄒᆞ시더니라", "ᄉᆡᆼ각이 잇더라", "ᄲᅡ디오노라", "ᄲᅮᆫ이로다", "업도다", "ᄒᆞ리오", "젹은디라", "뎐ᄒᆞ미라", "니르뇨", "말이냐", "ᄒᆞ오리잇가", "ᄒᆞ엿ᄂᆞ이다", "알니오", "슬프다"]) {
      expect(sentenceEnd(word.split(" ").at(-1), "ᄂᆡ"), word).toBe(true);
    }
  });
  it("runs on after a connective, a negation and the noun 마노라", () => {
    for (const word of ["ᄒᆞ시니", "ᄒᆞ고", "아니라", "아냐", "마노라", "아니오", "다", "ᄒᆞ랴"]) expect(sentenceEnd(word, "ᄂᆡ"), word).toBe(false);
  });
  it("runs on when a quotative or speech verb follows ('…ᄒᆞ라 ᄒᆞ시니')", () => {
    for (const next of ["ᄒᆞ시니", "ᄒᆞ오셔", "ᄒᆞᄂᆞᆫ", "하시고", "할", "니ᄅᆞ시고", "알외니", "뭇ᄌᆞ온즉", "간ᄒᆞ고", "시브더라", "너기시고", "아니ᄒᆞ야시니"]) {
      expect(sentenceEnd("길으라ᄂᆞᆫ 일이라", next), next).toBe(false);
      expect(QUOTATIVE.test(next), next).toBe(true);
    }
  });
  it("runs on before a verb of praising, scolding, threatening, begging, worrying or naming (권삼–권륙)", () => {
    const pairs = [
      ["부녀시라", "칭찬ᄒᆞ시니"], ["근심이라", "ᄭᅮ즁ᄒᆞ시고"], ["보랴노라", "저히셔"], ["사라디라", "ᄋᆡ걸ᄒᆞ니"], ["어더노라", "ᄎᆞᄉᆞᄒᆞ더라"],
      ["놀나시리라", "념녀ᄒᆞ니"], ["못ᄒᆞ리라", "계ᄉᆞᄒᆞ니"], ["영화로오리라", "달ᄂᆡ고"], ["쇼년지심이라", "가랍ᄒᆞ시고"],
      ["다ᄉᆞ리려노라", "벼르신다"], ["공이라", "못ᄒᆞ고"], ["죄목이라", "모화시니"],
    ];
    for (const [word, next] of pairs) expect(sentenceEnd(word, next), `${word} ${next}`).toBe(false);
  });
  it("runs on through a short speech that closes on a quotative within three words", () => {
    expect(sentenceEnd("알냐", "물너가라", "ᄒᆞ시니", "구")).toBe(false);
    expect(sentenceEnd("시브냐", "다", "나가라", "ᄒᆞ시니")).toBe(false);
    expect(sentenceEnd("무엇ᄒᆞ리오", "졀식ᄒᆞ고", "죽으련노라", "울며")).toBe(false);
    expect(sentenceEnd("보오니잇가", "ᄃᆡᄃᆡᆫ이", "마ᄋᆞᆸ쇼셔", "알외시노니")).toBe(false);
    expect(sentenceEnd("튱이라", "공이라", "못ᄒᆞ고", "다힐")).toBe(false);
    // Not a name or a quotation that opens the next sentence, nor one after a sentence that ends first.
    expect(sentenceEnd("잇시리오", "방직이", "박셰근이라", "ᄒᆞᄂᆞᆫ")).toBe(true);
    expect(sentenceEnd("보리오", "호왈", "원빈이라", "ᄒᆞ고")).toBe(true);
    expect(sentenceEnd("미봉ᄒᆞ노라", "아라", "무엇ᄒᆞ오시릿가", "ᄒᆞᆫ")).toBe(true);
    expect(sentenceEnd("ᄒᆞ더니라", "일이로다", "물너가라", "ᄒᆞ시니")).toBe(true);
    expect(sentenceEnd("알냐", "물너가라")).toBe(true);
  });
  it("lets the words that only begin with ᄒᆞ open a sentence", () => {
    for (const next of ["ᄒᆞ믈며", "ᄒᆞᄅᆞᄂᆞᆫ", "ᄒᆞᆫ가지로", "ᄒᆞᆫ갓", "ᄒᆞ나흔", "하", "하ᄂᆞᆯ이", "할일", "하일업ᄉᆞᆫ", "간ᄒᆞᆯ", "ᄒᆡ"]) {
      expect(sentenceEnd("ᄒᆞ더니라", next), next).toBe(true);
    }
  });
  it("always ends one at the end of a paragraph", () => expect(sentenceEnd("ᄉᆞ월일", undefined)).toBe(true));
});

describe("clauseEnd", () => {
  it("ranks -니 after a verb above the other connectives", () => {
    expect(clauseEnd("ᄒᆞ시니", "ᄂᆡ")).toBe(1);
    expect(clauseEnd("이시니", "ᄂᆡ")).toBe(1);
    expect(clauseEnd("ᄒᆞ거ᄂᆞᆯ", "ᄂᆡ")).toBe(2);
    expect(clauseEnd("ᄒᆞ시며", "ᄂᆡ")).toBe(2);
    expect(clauseEnd("ᄒᆞ시고", "ᄂᆡ")).toBe(2);
    expect(clauseEnd("보ᄎᆡ니", "션친이")).toBe(1);
  });
  it("never cuts after 아니, a noun, 저ᄒᆞ고 ('with them'), or before a quotative", () => {
    expect(clauseEnd("저ᄒᆞ고", "보ᄂᆞᆫ")).toBe(0);
    expect(clauseEnd("아니", "ᄒᆞ시니")).toBe(0);
    expect(clauseEnd("아니", "됴흐랴")).toBe(0);
    expect(clauseEnd("궐ᄂᆡ의", "드러와")).toBe(0);
    expect(clauseEnd("ᄒᆞ시니", "ᄒᆞ고")).toBe(0);
    expect(clauseEnd("ᄒᆞ시니", undefined)).toBe(0);
  });
});

describe("splitSentences", () => {
  it("splits a paragraph after each sentence ending, keeping every character", () => {
    const paragraph = `${OPENING} ${ENDS} ${QUOTED}`;
    const sentences = splitSentences(paragraph);
    expect(sentences).toEqual([`${OPENING} ${ENDS}`, QUOTED]);
    expect(sentences.join(" ")).toBe(paragraph);
  });
  it("keeps a quotation and its quotative verb in one sentence", () => {
    const text = "ᄆᆡ양 말ᄉᆞᆷᄒᆞ오시ᄃᆡ 이 아ᄒᆡ가 쟈근 어룬이니 셩인을 일ᄌᆞᆨᄒᆞ리라 ᄒᆞ오시니 ᄂᆡ 어려셔 듯ᄌᆞ왓던 일이로다";
    expect(splitSentences(text)).toEqual([text]);
  });
  it("keeps a short speech after a sentence ending with the quotative that closes it", () => {
    const text = "고셩ᄒᆞ오셔 부모 모ᄅᆞᆯ 것시 ᄌᆞ식을 알냐 물너가라 ᄒᆞ시니 구 셰 칠 셰 오 셰니 아ᄃᆞᆯ이 아바님 탄일이오시다";
    expect(splitSentences(text)).toEqual([text]);
  });
  it("never ends one inside a 「…」 quotation", () => {
    const text = "근심이 만흔디라 「션희궁겨오셔 ᄒᆞ시ᄃᆡ 응당ᄒᆞᆫ 일이라 덕ᄒᆡᆼ이 거룩ᄒᆞ오신디라」가례 익일의 됴현ᄒᆞ니라 ᄂᆡ 듯ᄌᆞ오니";
    expect(splitSentences(text)).toEqual(["근심이 만흔디라", "「션희궁겨오셔 ᄒᆞ시ᄃᆡ 응당ᄒᆞᆫ 일이라 덕ᄒᆡᆼ이 거룩ᄒᆞ오신디라」가례 익일의 됴현ᄒᆞ니라", "ᄂᆡ 듯ᄌᆞ오니"]);
  });
  it("returns a paragraph with no ending whole", () => expect(splitSentences("ᄂᆡ 유시의 궐ᄂᆡ의 드러와")).toEqual(["ᄂᆡ 유시의 궐ᄂᆡ의 드러와"]));
});

describe("splitClauses", () => {
  // Six clauses of 50–51 characters, ending -고 and -시니 in turn, then a short close: 328 characters.
  const clause = (end) => `ᄂᆡ 그 ᄯᆡ 일을 ᄉᆡᆼ각ᄒᆞ면 쳔만ᄉᆞ가 다 망극ᄒᆞᆫ 일이오 ᄆᆞ음이 ᄯᅩ 엇더ᄒᆞ${end}`;
  const sentence = [clause("고"), clause("시니"), clause("고"), clause("시니"), clause("고"), clause("시니"), "그 일을 니ᄅᆞᆯ 길이 업ᄂᆞᆫ디라"].join(" ");

  it("cuts a long sentence into as few pieces as fit, at the -니 nearest an even share", () => {
    const pieces = splitClauses(sentence, { max: 150 });
    expect(pieces.map((p) => p.length)).toEqual([102, 102, 122]);
    expect(pieces.join(" ")).toBe(sentence);
    for (const piece of pieces.slice(0, -1)) expect(piece).toMatch(/ᄒᆞ시니$/);
  });
  it("takes a weaker connective when it is much nearer the even share", () => {
    const pieces = splitClauses(sentence, { max: 200 });
    expect(pieces.map((p) => p.length)).toEqual([153, 174]);
    expect(pieces[0]).toMatch(/ᄒᆞ고$/);
  });
  it("adds a piece when the nearest cuts leave one over max", () => {
    const pieces = splitClauses(sentence, { max: 110 });
    expect(pieces.length).toBeGreaterThan(Math.ceil(sentence.length / 110));
    for (const piece of pieces) expect(piece.length).toBeLessThanOrEqual(110);
  });
  it("leaves a sentence within max, or one with no connective, whole", () => {
    expect(splitClauses(clause("고"), { max: 200 })).toEqual([clause("고")]);
    const plain = Array(30).fill("ᄂᆡ 집의").join(" ");
    expect(splitClauses(plain, { max: 50 })).toEqual([plain]);
  });
});

describe("groupSentences", () => {
  // n clauses and a final ending: 16n + 5 characters (sentence(6) is 101, sentence(30) is 485).
  const sentence = (n, end = "ᄒᆞ더니라") => `${"ᄂᆡ 그 일을 ᄉᆡᆼ각ᄒᆞ니 ".repeat(n)}${end}`;
  const join = (passages) => passages.map((p) => p.text).join(" ");
  const [MIN, MAX, HARD_MAX] = [PROSE_DEFAULTS.min, PROSE_DEFAULTS.max, PROSE_DEFAULTS.hardMax].map((n) => scaled(n, "ko"));

  it("packs short sentences into passages within the scaled budgets and keeps every character", () => {
    const paragraphs = [Array.from({ length: 12 }, () => sentence(2)).join(" "), Array.from({ length: 6 }, () => sentence(4)).join(" ")];
    const passages = groupSentences(paragraphs, { lang: "ko" });
    expect(join(passages)).toBe(paragraphs.join(" "));
    expect(passages.length).toBe(5);
    for (const p of passages) {
      expect(p.text.length).toBeGreaterThanOrEqual(MIN);
      expect(p.text.length).toBeLessThanOrEqual(MAX);
      expect(p).toMatchObject({ cut: false, text: expect.stringMatching(/ᄒᆞ더니라$/) });
    }
  });
  it("closes a passage at a paragraph break once it has reached min", () => {
    expect(groupSentences([sentence(6), sentence(6)], { lang: "ko" }).map((p) => p.text)).toEqual([sentence(6), sentence(6)]);
  });
  it("lets a passage short of min take the next sentence, even past max", () => {
    expect(groupSentences([`${sentence(1)} ${sentence(14)}`], { lang: "ko" })).toEqual([{ text: `${sentence(1)} ${sentence(14)}`, cut: false }]);
  });
  it("keeps a sentence up to hardMax whole and cuts a longer one at its connectives", () => {
    expect(sentence(30).length).toBeLessThanOrEqual(HARD_MAX);
    expect(groupSentences([sentence(30)], { lang: "ko" })).toEqual([{ text: sentence(30), cut: false }]);
    const passages = groupSentences([sentence(75)], { lang: "ko" });
    expect(join(passages)).toBe(sentence(75));
    expect(passages.map((p) => p.cut)).toEqual([true, true, false]);
    for (const p of passages) expect(p.text.length).toBeLessThanOrEqual(HARD_MAX);
  });
  it("gives a paragraph's short last words back to its passage rather than to the next paragraph's", () => {
    // sentence(14) fills a passage (229 of 240), so the date is left over; it stays in its paragraph.
    const date = "을튝 ᄉᆞ월일";
    expect(groupSentences([`${sentence(14)} ${date}`, sentence(8)], { lang: "ko" })).toEqual([
      { text: `${sentence(14)} ${date}`, cut: false },
      { text: sentence(8), cut: false },
    ]);
    // Left over words of `minKeep` or more open the next passage as before.
    expect(groupSentences([`${sentence(14)} ${sentence(2)}`, sentence(8)], { lang: "ko" }).map((p) => p.text)).toEqual([sentence(14), `${sentence(2)} ${sentence(8)}`]);
  });
  it("joins a short last passage to the one before", () => {
    expect(groupSentences([sentence(20), "그 ᄯᆡ 일이라"], { lang: "ko" })).toEqual([{ text: `${sentence(20)} 그 ᄯᆡ 일이라`, cut: false }]);
  });
});

describe("PASSAGE_END", () => {
  it("accepts sentence endings, paragraph endings and connectives, with a period", () => {
    for (const text of ["…ᄒᆞ더니라", "…ᄲᅮᆫ이로다", "…ᄇᆞ라노라.", "…업다 ᄒᆞ랴", "…을튝 ᄉᆞ월일", "…ᄒᆞ오시니", "…ᄒᆞ시고"]) expect(PASSAGE_END.test(text), text).toBe(true);
  });
  it("rejects words that end nothing", () => {
    for (const text of ["…궐ᄂᆡ의", "…아니", "…마노라", "…드러와", "…셔찰", "…소년들가지 저ᄒᆞ고"]) expect(PASSAGE_END.test(text), text).toBe(false);
  });
  it("is built from the endings lists", () => {
    for (const ending of [...SENTENCE_ENDINGS, ...CLAUSE_ENDINGS.flat()]) expect(PASSAGE_END.source).toContain(ending);
  });
});

const offline = {
  refresh: false,
  fetchBytes: async (url, name) => {
    throw new Error(`offline test: ${name} is not cached`);
  },
};
const sourceCached = wsBatchCacheNames({ revids: VOLUMES.map((v) => v.revid) }, { name: "hanjungnok" }).every((name) => existsSync(cachePath(name)));

describe.skipIf(!sourceCached)("real source: 한중록's six 권", () => {
  it("splits about a thousand sentences, a tenth of them longer than a card", async () => {
    const volumes = await loadVolumes(offline);
    const sentences = volumes.flatMap((v) => volumeParagraphs(v)).flatMap(splitSentences);
    expect(sentences.length).toBeGreaterThan(900);
    expect(sentences.length).toBeLessThan(1200);
    const long = sentences.filter((s) => s.length > scaled(650, "ko")).length;
    expect(long / sentences.length).toBeLessThan(0.12);
    // Only a paragraph's last sentence may end on something else (the date under 권이's preface).
    for (const v of volumes) for (const p of volumeParagraphs(v)) for (const s of splitSentences(p).slice(0, -1)) expect(PASSAGE_END.test(s), s.slice(-30)).toBe(true);
  });
});

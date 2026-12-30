// 일제강점기 시선 (scripts/works/ko/colonial-era-poems.mjs): checks the built book file directly.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type Book = { v: number; id: string; books: string[]; sections: [number, string][]; passages: [number, number, string, string?][] };
type Work = { id: string; title: string; englishTitle: string; language: string; author: string; yearLabel: string; description: string; books: { title: string }[] };

const book = JSON.parse(readFileSync(new URL("../../../public/books/colonial-era-poems.json", import.meta.url), "utf8")) as Book;
const texts = book.passages.map(([, , text]) => text);
// The boundary review may merge neighbouring passages of a piece up to 488 characters, joining them as the
// cut parted them: with a line break between lines, a blank line between stanzas, a space in prose. `all`
// joins passages with a line break, so a check on it holds however many are merged unless it spans a cut in
// prose or needs the gap at a cut between stanzas. The checks hold before and after the review (checked
// against simulated merges from none to all).
const all = texts.join("\n");
/**
 * `text` is `piece`, or opens with it and the passages joined after it, on a new line or after a blank line
 * (closes: likewise, before it); in prose, after a space (opensProse).
 */
const opens = (text: string, piece: string) => `${text}\n`.startsWith(`${piece}\n`);
const closes = (text: string, piece: string) => `\n${text}`.endsWith(`\n${piece}`);
const opensProse = (text: string, piece: string) => `${text} `.startsWith(`${piece} `);
const bookOf = (passage: Book["passages"][number]) => book.books[book.sections[passage[0]][0]];
const labelOf = (passage: Book["passages"][number]) => book.sections[passage[0]][1];
const passagesOf = (title: string) => book.passages.filter((p) => bookOf(p) === title).map(([, , text]) => text);
const passagesIn = (label: string) => book.passages.filter((p) => labelOf(p) === label).map(([, , text]) => text);
const labelsOf = (title: string) => book.sections.filter(([b]) => book.books[b] === title).map(([, label]) => label);
const sectionOf = (fragment: string) => {
  const passage = book.passages.find(([, , text]) => text.includes(fragment));
  return passage && labelOf(passage);
};
const loadWork = async () =>
  ((await import(/* @vite-ignore */ new URL("../../../scripts/works/ko/colonial-era-poems.mjs", import.meta.url).href)) as { default: Work }).default;

const HANJA = "\\u3400-\\u4DBF\\u4E00-\\u9FFF\\uF900-\\uFAFF";

// Each piece's own title, as the source prints it (심훈's read without the Hanja the transcription glosses).
const SIM_LABELS = [
  "머리말씀",
  ...Array.from({ length: 11 }, (_, i) => `어머님께 ${i + 1}`),
  "밤",
  "봄의 서곡", "피리", "봄비", "거리의 봄", "영춘 삼수", "나의 강산이여", "어린이 날", "돌아가지이다", "필경", "명사십리", "해당화", "송도원", "총석정",
  "그날이 오면", "통곡 속에서", "너에게 무엇을 주랴", "박군의 얼굴", "조선은 술을 먹인다", "독백", "조선의 자매여",
  "짝 잃은 기러기", "고독", "한강의 달밤", "풀밭에 누워서", "가배절", "고향은 그리워도", "추야장", "소야락", "첫 눈", "눈 밤", "패성의 가인", "동우", "선생님 생각",
  "태양의 임종", "광란의 꿈", "마음의 낙인", "토막생각", "어린것에게", "R씨의 초상", "만가", "곡 서해",
  "잘 있거라 나의 서울이여", "현해탄", "무장야에서", "북경의 걸인", "고루의 삼경", "심야과황하", "상해의 밤",
  "항주유기", "평호추월", "삼담인월", "채련곡", "소제춘효", "남병만종", "누외루", "방학정", "악왕분", "고려사", "항성의 밤", "전당강 상에서", "겨울밤에 내리는 비", "기적", "뻐꾹새가 운다",
  "조선의 영웅", "이월 초하룻날", "적권세심기", "봄은 어느 곳에?", "칠월의 바다",
  "오오, 조선의 남아여!",
];
const PAK_LABELS = [
  "떠나가는 배", "밤기차에 그대를 보내고", "이대로 가랴마는", "싸늘한 이마", "비 나리는 날", "비", "소악마", "「곻은 날개」 편", "무제", "Be nobler!", "절망에서", "희망과 절망은", "사랑하든 말", "나는 네 것 아니라",
  "부엉이 운다", "무덤과 달", "비에 젖은 마음", "단상 1", "단상 2", "기다리든 때", "실제 2", "동지", "망각", "로-만스", "새로워진 행복", "빛나는 자최", "삼부곡 (하의 부)",
  "나는 그를 불사르노라", "다시", "두 마리의 새", "샤티-르", "실제 3", "실제 4", "눈 1", "밤", "솔개와 푸른 쏘", "하욤없는 바람의 노래", "실제 5", "한조각 하날", "좁은 하눌", "너의 그림자", "해후", "안 가는 시계", "인형", "타이피스트 양", "연애", "만폭동", "그 전날 밤", "Invocation", "기원",
  "애사 2", "애사 3", "우리의 젓 어머니 (소년의 말)", "시작 사수", "실제 6", "실제 7", "정희에게", "정희를 가름하야", "실제 8",
];
// The 1955 edition's titles as printed; its two poems called 봄 carry their part.
const YUN_LABELS = [
  "序詩",
  "自畵像", "少年", "눈오는 地圖", "돌아와 보는 밤", "病院", "새로운 길", "看板없는 거리", "太初의 아침", "또 太初의 아침", "새벽이 올때까지", "무서운 時間", "十字架", "바람이 불어", "슬픈 族屬", "눈 감고 간다", "또 다른 故鄕", "길", "별헤는 밤",
  "흰 그림자", "사랑스런 追憶", "흐르는 거리", "쉽게 씨워진 詩", "봄 (2부)",
  "懺悔錄", "肝", "慰勞", "八福", "못자는밤", "달같이", "고추 밭", "아우의 印像畵", "사랑의 殿堂", "異蹟", "비오는 밤", "산골물", "遺言", "窓", "바다", "毘盧峰", "山峽의 午後", "瞑想", "소낙비", "寒暖計", "風景", "달밤", "장", "밤", "黃昏이 바다가 되어", "아침", "빨래", "꿈은 깨어지고", "山林", "이런날", "山上", "陽地쪽", "닭", "가슴 1", "가슴 2", "비둘기", "黃昏", "南쪽 하늘", "蒼空", "거리에서", "삶과 죽음", "초 한대",
  "산울림", "해바라기 얼굴", "귀뜨라미와 나와", "애기의 새벽", "햇빛·바람", "반디불", "둘 다", "거짓부리", "눈", "참새", "버선본", "편지", "봄 (4부)", "무얼 먹구 사나", "굴뚝", "햇비", "빗자루", "기왓장 내외", "오줌싸개지도", "병아리", "조개껍질", "겨울",
];
/** The poets' own titles in Latin letters; nothing else in a label is. */
const LATIN_TITLES = ["R씨의 초상", "Be nobler!", "Invocation"];
/** Prose pieces: the preface, the prison letter, 항주유기's foreword and the essays. */
const PROSE = new Set(["머리말씀", ...SIM_LABELS.filter((l) => l.startsWith("어머님께 ")), "항주유기", "조선의 영웅", "이월 초하룻날", "적권세심기", "봄은 어느 곳에?", "칠월의 바다"]);

describe("colonial-era-poems", () => {
  it("has the three books in order", () => {
    expect(book.id).toBe("colonial-era-poems");
    expect(book.books).toEqual(["그날이 오면", "박용철 시집", "하늘과 바람과 별과 시"]);
    // 441 before the review; merging every boundary the review may merge would leave 286.
    expect(book.passages.length).toBeGreaterThanOrEqual(275);
    expect(book.passages.length).toBeLessThan(470);
    expect(book.sections).toHaveLength(229);
  });

  it("gives its metadata in Korean", async () => {
    const work = await loadWork();
    expect(work.id).toBe("colonial-era-poems");
    expect(work.language).toBe("ko");
    expect(work.title).toBe("일제강점기 시선");
    expect(work.englishTitle).toBe("When That Day Comes: Poems of the Colonial Era");
    expect(work.author).toBe("심훈, 박용철, 윤동주");
    expect(work.yearLabel).toBe("1939–1955");
    expect(work.description).toBe("심훈의 『그날이 오면』, 『박용철 전집』의 시집, 윤동주의 『하늘과 바람과 별과 시』 — 일제강점기를 살다 간 세 시인의 유고 시집.");
    expect(work.books.map((b) => b.title)).toEqual(book.books);
    for (const text of [work.title, work.author, work.yearLabel, work.description, ...book.books]) expect(text).not.toMatch(/[A-Za-z]/);
  });

  it("labels each piece with its own title, as the source prints it", () => {
    expect(labelsOf("그날이 오면")).toEqual(SIM_LABELS);
    expect(labelsOf("박용철 시집")).toEqual(PAK_LABELS);
    expect(labelsOf("하늘과 바람과 별과 시")).toEqual(YUN_LABELS);
    for (const [, label] of book.sections) {
      expect(label).not.toMatch(/ · |^\s|\s$/);
      if (LATIN_TITLES.includes(label)) continue;
      expect(label).not.toMatch(/[A-Za-z]/);
      expect(label).toMatch(/[가-힣一-龥]/);
    }
    // A label names one piece of its book: no two pieces share one.
    for (const title of book.books) expect(new Set(labelsOf(title)).size).toBe(labelsOf(title).length);
    // The title poem is named after its book, so its citation shows the title once.
    expect(sectionOf("그날이 오면 그날이 오며는\n삼각산이 일어나")).toBe("그날이 오면");
    // 사랑하든 말: 말 is the horse. 이월 초하루 is the first day of the second lunar month.
    expect(sectionOf("나 두 야 간다")).toBe("떠나가는 배");
    expect(sectionOf("죽는 날까지 하늘을 우러러")).toBe("序詩");
    expect(sectionOf("봄이 血管속에 시내처럼 흘러")).toBe("봄 (2부)");
    expect(sectionOf("우리 애기는\n아래발치에서 코올코올")).toBe("봄 (4부)");
  });

  it("runs from 심훈's preface to the last lines of 윤동주's 「겨울」, in reading order", () => {
    expect(
      opensProse(
        texts[0],
        "나는 쓰기를 위해서 詩를 써 본 적이 없읍니다. 더구나 詩人이 되려는 생각도 해 보지 아니하였읍니다. " +
          "다만 닫다가 미칠 듯이 波濤치는 情熱에 마음이 부다끼면 罪囚가 손톱 끝으로 監房의 벽을 긁어 落書하듯한 것이 " +
          "그럭저럭 近百首나 되기에 한곳에 묶어보다가 이 보잘것없는 詩歌集이 이루어진 것입니다.",
      ),
    ).toBe(true);
    expect(labelOf(book.passages[0])).toBe("머리말씀");
    expect(closes(texts.at(-1)!, "처마 밑에\n시래기 다래미\n바삭바삭\n추어요.\n\n길바닥에\n말똥 동그램이\n달랑달랑\n얼어요.")).toBe(true);
    expect(labelOf(book.passages.at(-1)!)).toBe("겨울");
    const percents = book.passages.map(([, percent]) => percent);
    expect(percents.every((p, i) => i === 0 || p >= percents[i - 1])).toBe(true);
  });

  it("keeps the poems' lines and stanzas, and the books' best-known poems whole", () => {
    expect(
      opens(
        passagesOf("하늘과 바람과 별과 시")[0],
        "죽는 날까지 하늘을 우러러\n한점 부끄럼이 없기를,\n잎새에 이는 바람에도\n나는 괴로워했다.\n" +
          "별을 노래하는 마음으로\n모든 죽어가는것을 사랑해야지\n그리고 나한테 주어진 길을\n걸어가야겠다.\n\n" +
          "오늘밤에도 별이 바람에 스치운다.",
      ),
    ).toBe(true);
    // 自畵像's fourth stanza runs across a page of the scan (its second passage, which the review may join to the first).
    expect(
      closes(
        passagesIn("自畵像").at(-1)!,
        "돌아가다 생각하니 그 사나이가 가엽서집니다.\n도로가 들여다 보니 사나이는 그대로 있읍니다.\n\n" +
          "다시 그 사나이가 미워져 돌아갑니다.\n돌아가다 생각하니 그 사나이가 그리워집니다.\n\n" +
          "우물속에는 달이 밝고 구름이 흐르고 하늘이\n펼치고 파아란 바람이 불고 가을이 있고\n追憶처럼 사나이가 있읍니다.",
      ),
    ).toBe(true);
    // 그날이 오면 as printed in 1949 ([49–50]), one stanza a passage (or one set apart by a blank line, after the review).
    expect(texts.some((t) => /(?:^|\n\n)그날이 오면 그날이 오며는\n[^]*\n기뻐서 죽사오매 오히려 무슨 한이 남으오리까(?:\n\n|$)/.test(t))).toBe(true);
    expect(all).toContain("\n그날이 와서 오오 그날이 와서\n육조앞 넓은 길을");
    expect(all).toContain("우렁찬 그 소리를 한번이라도 듣기만 하면\n그 자리에 꺼꾸러져도 눈을 감겠소이다.");
    expect(passagesOf("박용철 시집")[0]).toMatch(/^나 두 야 간다\n나의 이 젊은 나이를\n눈물로야 보낼거냐\n나 두 야 가련다\n\n안윽한 이 항구-ㄴ들/);
    expect(all).toContain("내 이름자 묻힌 언덕우에도\n자랑처럼 풀이 무성할게외다.");
    // 삼부곡's speeches each open a passage (or, joined by the review, follow a blank line) under the speaker's name.
    for (const speaker of ["第一人物\n우리는 영웅이로세", "第三人物 (女性)\n오라 동모야", "第三人物\n자리를 걷치고"]) {
      expect(texts.some((t) => `\n\n${t}`.includes(`\n\n${speaker}`)), speaker).toBe(true);
    }
    // Quoted verse in an essay keeps its lines too.
    expect(all).toContain("「불꺼진 화로를 헤집어\n담배 꼬토리를 찾아 내듯이\n식어버린 정열을\n더듬어 보는 봄 저녁」");
    // A stanza gap is one empty line inside a poem; prose has none. (430 gaps inside passages, and the
    // review's joins put back those at the cuts it joins.)
    expect((all.match(/\n\n/g) ?? []).length).toBeGreaterThan(400);
    for (const [section, , text] of book.passages) {
      expect(text).not.toMatch(/\n\n\n|\s\n\n|\n\n\s/);
      if (PROSE.has(book.sections[section][1])) expect(text, text).not.toContain("\n\n");
    }
  });

  it("leaves out the Old Hangul poems, dates, notes and censorship remarks, and applies the errata", () => {
    expect(all).not.toMatch(/[ᄀ-ᇿꥠ-꥿ힰ-퟿]/);
    // 심훈's 생명의 한 토막 ('「샬랴핀」' in Old Hangul) goes whole, like 박용철's eleven.
    for (const title of ["고향", "선녀의 노래", "옥향로", "생명의 한 토막", "실제 1", "눈 2", "애사 1"]) {
      expect(book.sections.some(([, l]) => l === title), title).toBe(false);
    }
    expect(all).not.toMatch(/카루소|성량껏 내뽑다가/);
    // 단편 is the 1935 《詩苑》 printing of 「곻은 날개」 편's stanzas and Be nobler!'s, not a poem of the 1939 book.
    expect(book.sections.some(([, l]) => l === "단편")).toBe(false);
    expect(all).not.toMatch(/고운날개를 너는|하늘에는 집없는 새들만|머언 하늘 푸른사리/);
    // Dates and places under the poems, the 1939 editor's notes, Wikisource's notes and glossaries.
    expect(all).not.toMatch(/\b19[0-9]{2}\.\d|一九[三四][〇一二三四五六七八九]•|검은돌|此項未完|未 完|編者|以上九首|검열로 잘려|以下|십이행|沈痛篇에서|첫여름 당진|호동은 골목|밀가루떡|세주는집|쳰탕지앙|사월팔일밤|二九·十二/);
    // Errata and the reading-for-Hanja glosses.
    expect(all).toContain("호외 뒷등에\n");
    expect(all).not.toContain("(첩보");
    expect(all).toContain("백명의 이론가 천명의 예술가");
    expect(all).toContain("낙지발 같은 흡반으로");
    // Errata checked against the 1949 print, and the transcriber's 【】 and the author's draft note gone.
    // The one gloss the print itself gives ([5], the author's pointer to 三十而立) is kept.
    // (It opens a line or a passage, or follows the space where the review joined that passage to the one before.)
    const pointer = "三十이면 선(立)다는데 나는 아직 배밀이도 하지 못합니다.";
    expect(passagesIn("머리말씀").some((t) => `\n${t}`.includes(`\n${pointer}`) || ` ${t}`.includes(` ${pointer}`))).toBe(true);
    for (const fixed of ["이따위 변변ㅎ지 못한", "미어질 듯하거든", "뾰죽한 소리를 한 아꾸다가와의 말이"]) {
      expect(all, fixed).toContain(fixed);
    }
    expect(all).not.toMatch(/변변ㅎ자|거던든|오면은|[【】]|더길게나갈것/);
    // Punctuation the transcription dropped and the print has, at the ends of poems and stanzas.
    for (const end of ["눈을 감겠소이다.", "물이 들듯하외다.", "그 비가 너무나 차구나!", "겹겹이 덮어준다.", "철벅철벅 무학재를 넘는다.", "말없이 무학재를 넘는다."]) {
      expect(`${all}\n`, end).toContain(`${end}\n`);
    }
    // 만가 [124] and 봄은 어느 곳에 [185–186], collated with the print.
    for (const printed of ["동지의 관을 메고 나간다.\n", "엊그제 떼메어", "가등은 귀화 같이", "오늘 아츰침에 체부가", "『어제 오늘 서울은 완연한 봄이외다』라고", "웅승거리고 앉은 까치", "아직도 추위를", "보리 밭으로", "『토막생각』이란 제목아래에 이런 구절이 튀어 나왔다."]) {
      expect(all, printed).toContain(printed);
    }
    expect(all).not.toMatch(/떠메어|아즘침에|옹숭|아직두|보리밭 으로/);
    // 한강의 달밤 [78] and 뻐꾹새가 운다 [171], collated with the print: its readings, and 라고 set
    // against the quotation as everywhere else in the book.
    for (const printed of [
      "「집 한 간도 없는 당신과는 살 수 없어요」라고\n",
      "골안개처럼 내 품에서 감돌다가는",
      "「밤은 깊어 다른 새는 다 깃들였는데\n너는 무엇이 설기에 피나게 우느냐」라고\n",
      "당신은 왜 울며 밤을 밝히오」라고.",
    ]) {
      expect(all, printed).toContain(printed);
    }
    expect(all).not.toMatch(/[」』] 라고|물안개처럼|깃들었는데/);
    // Transcription glyphs: &bull; is the interpunct or the dot leader, ASCII '--' the dash.
    expect(all).not.toMatch(/•|--/);
    expect(all).toContain("幸福한 예수·그리스도에게");
    expect(all).toContain("비가 조록 조록 세염없이 나려와서···");
    expect(all).toContain("저절로 굴러들지 않으리니――");
  });

  it("cuts where the text allows: fragments, speeches and sentences stay whole", () => {
    // 「곻은 날개」 편's first fragment stands alone; the second ends on its question. (Here and below, a cut
    // the review may undo is checked as the end of a block: the passage's, or a line's or a stanza's where it
    // joined the next.)
    const wings = passagesIn("「곻은 날개」 편");
    expect(opens(wings[0], "곻은 날개를 너는 헡되이 나래질 치나니\n푸른 하날은 다흘길없어라\n꿈속의ㅅ길은 히미하여라\n곻은 날개를 너는 힘없이 나래질치나니")).toBe(true);
    expect(wings.some((t) => /(?:^|\n)이길은 어드메로[\s\S]*너는 참으로 무엇을 기다리느뇨(?:\n|$)/.test(t))).toBe(true);
    // 삼부곡: the last speech is cut where '나는' opens a sentence, not inside one.
    expect(all).toContain("\n나는\n다듬지 못한 몸맵시");
    expect(texts.some((t) => t.endsWith("참아 잡지못하야"))).toBe(false);
    // The prison letter, part 8: the reason stays with the sentence it explains.
    expect(all).toContain("그러나 우리는 마침내 그의 연설을 듣지 못했읍니다. 「여러분!」하고는 뒤미처 목에 가래가 끓어오르기 때문에……");
    expect(passagesIn("어머님께 8")[0]).toMatch(/가래가 끓어오르기 때문에……(?: |$)/);
    // A quotation ends one paragraph of 적권세심기 and its quotative verb opens the next: one sentence.
    expect(all).toContain("「예에라 요눔의 자식!」 하고 우는 놈의 귀퉁이를 쥐어 박았다.");
    expect(all).toContain("「가만 있어 사주께」 하면서도 아비는");
    // A line that leads into the next stays with it: a -나니 clause and its main clause, a speaker and
    // the words, the thermometer's unquoted speech and '…하였읍니다'.
    expect(`${passagesIn("Be nobler!")[0]}\n`).toContain("내맘의 맑은샘에 네얼굴 잠기나니……\n별같이 차신님을 그려봄만 자랑이리\n");
    expect(passagesIn("무장야에서").some((t) => `${t}\n`.includes("그는 조심스러이 입을 열었다.\n내가 좀더 자라거든요\n인제 세상을 알게 되거든요\n"))).toBe(true);
    expect(all).toContain("나는 또 한줄의 懺悔錄을 써야한다.\n――그때 그 젊은 나이에\n웨 그런 부끄런 告白을 했든가");
    expect(all).toContain("어제는 막 소낙비가 퍼붓더니 오늘은 좋은 날세올시다.\n동저고리 바람에 언덕으로, 숲으로 하시구려――\n이렇게 가만 가만 혼자서 귓속이야기를 하였읍니다.");
    // The essay's lead-ins stay with the quotations they introduce, and '그렇다.' with what it answers.
    expect(all).toContain("이런 구절이 튀어 나왔다. 『오관으로 스며 드는 봄 가을 바람인듯 몸서리 쳐진다. 조선팔도 어느 구석에 봄이 왔느냐』 그렇다. 삼천리 어느 구석에 봄이 왔는지 모른다.");
    expect(all).toContain("그것은 졸시에 이러한 끝 구절이 있기 때문이다.\n「몇 백년이나 묵어서\n");
    // 애사 3's six sijo make two passages of three, each ending where a sijo ends (one, if the review joins them
    // after a blank line).
    const elegy = passagesIn("애사 3");
    expect(elegy.length).toBeLessThanOrEqual(2);
    expect(elegy[0]).toMatch(/\n한우름 어울어지니 걸려어이 가신가(?:\n\n|$)/);
    // No prose card is a stray remainder: the letter's and the essays' passages are 50 characters or more.
    for (const [section, , text] of book.passages) {
      if (PROSE.has(book.sections[section][1])) expect(text.length, text).toBeGreaterThanOrEqual(50);
    }
    // A card holds 488 characters at most, however the review joins passages.
    for (const text of texts) expect(text.length, text).toBeLessThanOrEqual(488);
  });

  it("gives the prison letter as the 1949 book prints it, not the later textbook text", () => {
    const letter = book.passages.filter((p) => labelOf(p).startsWith("어머님께 ")).map(([, , text]) => text);
    const body = letter.join(" ");
    // Every part opens with the salutation the print gives it.
    expect(letter.filter((t) => t.startsWith("어머님! "))).toHaveLength(11);
    expect(body).not.toMatch(/어머니!/);
    // The print's words where the textbook text rewords them, and its spelling (읍니다, Hanja numerals).
    for (const printed of [
      "오늘 아침에 고의 적삼 차입해 주신 것을 받고서야",
      "잠시도 엄마의 곁을 떠나지 않던",
      "용수는 썼을망정",
      "남산 밑에서 무학재 밑까지",
      "방은 二十八호실인데 성명 삼자도 떼어버리고 二〇〇七호로만 행세합니다.",
      "빈대, 벼룩이 다투어가며 진물은 살을 뜯습니다.",
      "샛별과 같이 빛나고 있읍니다그려!",
      "마음을 합하는 것처럼",
      "근심ㅎ지 마십시오",
      "제 무릎을 벼개삼아 그의 머리를 괴였더니",
      "그러나 우리는 마침내",
      "어느새부터 이만 고생을",
      "병든 누에 같이 늘어졌던",
      "먼 촌의 개구리 소리만 철창에 들리나이다.",
    ]) {
      expect(body, printed).toContain(printed);
    }
    expect(body).not.toMatch(/[았었였있없]습니|겠습니까|무리는 마침내|거의 머리|진물을 살살|어느새 부러|먼 천의|쎴을|밑애세|함하는|누에가이|一九一九|사식\(/);
    expect(body).not.toMatch(/[0-9]/);
    expect(
      opensProse(
        passagesIn("어머님께 1")[0],
        "어머님! 오늘 아침에 고의 적삼 차입해 주신 것을 받고서야 제가 이곳에 와있는 것을 집에서도 아신줄 알았읍니다. " +
          "잠시도 엄마의 곁을 떠나지 않던 막내둥이의 생사를 한 달 동안이나 아득히 아실 길 없으셨으니 그 동안에 오죽이나 애를 태우셨겠읍니까?",
      ),
    ).toBe(true);
  });

  it("leaves out markup, glosses and placeholders", () => {
    for (const text of texts) {
      expect(text).not.toMatch(/[{}]|\[\[|\]\]|''|<\/?[A-Za-z][^>]*>|&[a-z]+;|&#\d+;|==|__/);
      // No all-Hanja gloss after a Hangul syllable (the shared policy), except the one the print gives.
      expect(text.replace("선(立)다는데", "")).not.toMatch(new RegExp(`[가-힣]\\s?[(（][${HANJA}·, ]+[)）]`, "u"));
      // Private-use glyphs, replacement characters, placeholder boxes and control characters.
      expect(text).not.toMatch(/[-�□\u0000-\u0009\u000B-\u001F]/);
      expect(text).not.toMatch(/^\s|\s$/);
    }
  });

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["느낄 때가 많다.", "표면에 나서서 행동하지"], // 조선의 영웅
      ["예술일는지도 모른다.", "그러나 물 위의"], // 조선의 영웅
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});

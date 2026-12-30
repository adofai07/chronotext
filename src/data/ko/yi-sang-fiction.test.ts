// 이상 소설선 (scripts/works/ko/yi-sang-fiction.mjs): the built book file, read directly.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const work = JSON.parse(readFileSync(new URL("../../../public/books/yi-sang-fiction.json", import.meta.url), "utf8")) as CompactWork;
const texts = work.passages.map(([, , text]) => text);
const bookOf = (passage: CompactWork["passages"][number]) => work.books[work.sections[passage[0]][0]];
const passagesOf = (book: string) => work.passages.filter((p) => bookOf(p) === book).map(([, , text]) => text);
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const codePoints = (text: string) => [...text].map((ch) => ch.codePointAt(0)!);
const range = (from: number, to: number) => `${String.fromCodePoint(from)}-${String.fromCodePoint(to)}`;
/** CJK Unified Ideographs (with Extension A) and the compatibility block, as in scripts/works/ko/_ko-text.mjs. */
const HANJA = range(0x3400, 0x4dbf) + range(0x4e00, 0x9fff) + range(0xf900, 0xfaff);
/** ○ (U+25CB), the sources' mark for a blank or a lost character. */
const CIRCLE = String.fromCodePoint(0x25cb);

/**
 * The thirteen books in order of first publication, with their sections' citation labels: numbered
 * parts by their bare numbers, 동해's parts by their own titles, and a story without parts (and the
 * untitled opening of 12월 12일) by its own title, which the citation then shows once.
 */
const BOOKS: Array<[string, string[]]> = [
  ["12월 12일", ["12월 12일", "1", "2", "3", "4"]],
  ["지도의 암실", ["지도의 암실"]],
  ["휴업과 사정", ["휴업과 사정"]],
  ["지팽이 역사", ["지팽이 역사"]],
  ["지주회시", ["1", "2"]],
  ["날개", ["날개"]],
  ["봉별기", ["1", "2", "3", "4"]],
  ["동해", ["촉각", "패배 시작", "걸입반대", "명시", "TEXT", "전질"]],
  ["종생기", ["종생기"]],
  ["환시기", ["환시기"]],
  ["실화", ["1", "2", "3", "4", "5", "6", "7", "8", "9"]],
  ["단발", ["단발"]],
  ["김유정", ["김유정"]],
];

/** Parenthesised Hanja the author wrote (letter numbers, homophone marks, the characters 종생기 discusses, a date, its closing pun). */
const AUTHORS_HANJA = [
  "편지(第一信)",
  "편지(二信)",
  "편지(三信)",
  "편지(四信)",
  "편지(五信)",
  "편지(六信)",
  "산(生)다",
  "말(言)이",
  "사(生)는지",
  "극유산호(郤遺珊瑚)",
  "오늘(三月三日)",
  "이상(以上)",
];

describe("이상 소설선", () => {
  it("has the thirteen books in order of first publication", () => {
    expect(work.books).toEqual(BOOKS.map(([title]) => title));
  });

  it("cites each book's sections in Korean, in reading order", () => {
    expect(work.sections).toEqual(BOOKS.flatMap(([, labels], book) => labels.map((label) => [book, label])));
    // Hangul, digits and spaces only, but for 동해's 'TEXT', the author's own heading in Latin letters.
    for (const [, label] of work.sections) expect(label).toMatch(/^(?:[가-힣0-9 ]+|TEXT)$/);
    const order = work.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section >= order[i - 1])).toBe(true);
    // More than 4,500 characters each (김유정 has 4,717): 25 passages or more before the boundary review,
    // which may join neighbours of a section with a space up to 488 characters, and 12 or more after it.
    for (const [title] of BOOKS) expect(passagesOf(title).join(" ").length, title).toBeGreaterThan(4500);
  });

  it("has Korean metadata", async () => {
    const meta = (await import(new URL("../../../scripts/works/ko/yi-sang-fiction.mjs", import.meta.url).href)).default;
    expect(meta).toMatchObject({
      id: "yi-sang-fiction",
      title: "이상 소설선",
      englishTitle: "Wings and Other Fiction", // for search only
      language: "ko",
      author: "이상",
      category: "series-canons",
      yearLabel: "1930–1939",
      description: "유일한 장편 『12월 12일』에서 「지주회시」와 「날개」를 거쳐 「실화」와 「김유정」까지, 이상의 소설 열세 편.",
    });
    expect(meta.books.map((book: { title: string }) => book.title)).toEqual(BOOKS.map(([title]) => title));
    for (const text of [meta.title, meta.author, meta.description, meta.yearLabel, ...work.books]) expect(text, text).not.toMatch(/[A-Za-z]/);
  });

  it("opens with the first lines of 12월 12일 and closes with the last of 김유정", () => {
    // The first and last passages, or the first and last of a run the review joined with a space.
    expect(
      `${texts[0]} `.startsWith(
        "이때나 저때나 박행에 우는 내가 십유여 년 전 그 해도 저무려는 어느 날 지향도 없이 고향을 등지고 떠나가려 할 때에 과거의 나의 파란 많은 생활에도 적지않은 인연을 가지고 있는 죽마의 구우 M군이 나를 보내려 먼 곳까지 쫓아나와 갈림을 아끼는 정으로 나의 손을 붙들고 「세상이라는 것은 우리가 생각하는 것과 같은 것은 아니라네」 하며 처창한 낯빛으로 나에게 말하던 그때의 그 말을 나는 오늘까지도 기억하여 새롭거니와 과연 그 후의 나는 M군의 그 말과 같이 내가 생각던 바 그러한 것과 같은 세상은 어느 한 모도 찾아내일 수는 없이 모두가 돌연적이었고 모두가 우연적이었고 모두가 숙명적일 뿐이었었다. ",
      ),
    ).toBe(true);
    expect(
      ` ${texts.at(-1)}`.endsWith(
        " 유정은 폐가 거의 결단이 나다시피 못 쓰게 되었다. 그가 웃통 벗은 것을 보았는데 기구한 유신이 나와 비슷하다. 늘, “김형이 그저 두 달만 약주를 끊었으면 건강해질 텐데.” 해도 막무가내하더니, 지난 7월 달부터 마음을 돌려 정릉리 어느 절간에 숨어 정양중이라니, 추풍이 점기에 건강한 유정을 맞을 생각을 하면 나도 독자도 함께 기쁘다.",
      ),
    ).toBe(true);
  });

  it("starts and ends each book on its own first and last lines", () => {
    const edges: Record<string, [string, string]> = {
      "12월 12일": ["이때나 저때나 박행에 우는 내가", "「으아!」 「으아!」 이 소리가 약하게 그리하여 점점 강하게 들려오고 있을 뿐이었다."],
      "지도의 암실": ["기인동안잠자고 짧은동안누웠던것이", "얼마나모든것을 다잊을수있어편할까하고그는잔다."],
      "휴업과 사정": ["삼년전이보산과SS와 두사람사이에", "어슬렁어슬렁걸어서는간다는것이 와보니보산의마당이다."],
      "지팽이 역사": ["아침에 깨이기는 일찍 깨었다는 증거로", "역시 소름이 끼쳤으리라고 생각합니다."],
      지주회시: ["그날밤에그의안해가층계에서굴러떨어지고", "걷어차거든두말말고층계에서내리굴러라."],
      날개: ["‘박제가 되어 버린 천재’를 아시오?", "한 번만 더 날자꾸나. 한 번만 더 날아 보자꾸나."],
      봉별기: ["스물세 살이오―삼월이오―각혈이다.", "그늘진 심정에 불질러 버려라 운운.”"],
      동해: ["촉각이 이런 정경을 도해한다.", "방울지지 않는 눈물이 핑 돌기 시작하였다."],
      종생기: ["극유산호(郤遺珊瑚)— 요 다섯 자 동안에", "아니, 아니. 자네는 자네의 먼 조상일세. 이상(以上)"],
      환시기: ["태석에 좌우를 난변하는 천치 있더니\n그 불길한 자손이 백대를 겪으매\n이에 가지가지 천형병자를 낳았더라\n", "베제처럼 바싹 맞다가스구 말 테니."],
      실화: ["사람이 비밀이 없다는 것은", "더 가난하외다그려! 나를 좀 보시지요?"],
      단발: ["그는 쓸데없이 자기가 애정의 거자인 것을", "차라리 더 그에게는 흥미 깊은 우선 유혹이었다."],
      김유정: ["암만해도 성을 안 낼 뿐만 아니라", "건강한 유정을 맞을 생각을 하면 나도 독자도 함께 기쁘다."],
    };
    for (const [title, [first, last]] of Object.entries(edges)) {
      const book = passagesOf(title);
      expect(book[0].startsWith(first), title).toBe(true);
      // (Over the last passage or the last two, which the review may join with a space.)
      expect(book.slice(-2).join(" ").endsWith(last), title).toBe(true);
    }
  });

  it("keeps the preface once, in its original place, and the letters under their headings", () => {
    const all = texts.join("\n");
    expect(count(all, /펜은 나의 최후의 칼이다/g)).toBe(1); // the editor's front copy is left out
    expect(all).not.toContain("제4회 시작부분");
    expect(all).toContain(`펜은 나의 최후의 칼이다.\n(李 ${CIRCLE})」\n어디로 가나?`);
    for (const n of ["第一", "二", "三", "四", "五", "六"]) {
      const heading = `M에게 보내는 편지(${n}信)`;
      const passage = texts.find((text) => text.includes(heading))!;
      // A heading opens a passage or a line, also where the boundary review joined the passage before to it.
      expect(passage.startsWith(`${heading}\n`) || passage.includes(`\n${heading}\n`), heading).toBe(true);
    }
    expect(all).toContain("머물렀다.\nDECEMBER12\n이 숫자는");
    // A sijo quoted in 휴업과 사정 keeps its three lines.
    expect(all).toContain("개선가를부르면\n삭풍은나무끝에불고 명월은눈위에찬데\n만리변성에일장검짚고서서\n수파람한큰소리에 거칠것이없어라\n한시간만자고");
    // The zoo's French sign in 지도의 암실 keeps its lines and word spaces (the Hangul around it is unspaced).
    const sign = texts.find((text) => text.includes("JARDIN ZOOLOGIQUE"))!;
    expect(sign).toContain("JARDIN ZOOLOGIQUE\nCETTE DAME EST-ELLE LA FEMME DE\nMONSIEUR LICHAN?\n앵무새당신은 이렇게지껄이면");
    expect(all).not.toMatch(/ZOOLOGIQUECETTE|DEMONSIEUR/);
  });

  it("closes each letter with its own signature and sign-off lines", () => {
    const all = texts.join("\n");
    // 12월 12일: signatures on a line of their own, in their letter (not opening the next one).
    expect(all).toContain("자네의 건강을 빌며.\nX로부터.");
    expect(all).toContain("은근히 바라며.\nX로부터\nM에게 보내는 편지(五信)\n자네의 장문의 편지");
    for (const text of texts) expect(text, text).not.toMatch(/^X로부터/);
    // The C간호부 letter's address and name close its last passage (OKHC: 올림), or a line where the review joined the next.
    expect(texts.some((text) => /건강을 빌며\n\S+통 \S+정목 \S+ C변명 \S+올림」(?:\n|$)/.test(text))).toBe(true);
    // 종생기: the sign-off lines of 정희's letter and S's stay with their letters, on lines of their own.
    expect(all).toContain("못하리다.\n만 19세 2개월을 맞이하는\n정희 올림\n이상 선생님 께\n물론 이것은 죄다 거짓부렁이다.");
    expect(all).toContain("의논하여 봅시다.\n3월 3일 아침 S'\n내게 속달을 띄우고");
    // The letter's omission mark stays with the sentence it follows.
    for (const text of texts) expect(text, text).not.toMatch(/^\(中略\)/);
    // A letter, or the preface, that begins after other text starts a new line.
    expect(all).toContain("그때까지 평안히― X로부터……\n「나의 지난 날의 일은");
    expect(all).toContain("소녀에게서다.\n선생님! 어제 저녁 꿈에도");
    // Lines standing on their own in the source open the text after them: 김유정's subheading and
    // 동해's display line 주마가편(走馬加鞭). (Each opens a passage or a line, also where the review joined the passage before.)
    expect(texts.filter((text) => /(?:^|\n)김유정 편\n이 유정은 겨울이면/.test(text))).toHaveLength(1);
    expect(texts.filter((text) => /(?:^|\n)주마가편\n이런 느낌이다\./.test(text))).toHaveLength(1);
    expect(all).not.toMatch(/김유정 편 이 유정은|주마가편 이런/);
  });

  it("keeps short asides and quotations whole, with the sentence around them", () => {
    for (const whole of [
      "앓고 있노라니까 (나는 일시일각을 허송하지는 않는다. 나는 없는 지혜를 끊치지 않고 쥐어 짠다) 속달 편지가 왔다.",
      "(그러나 철부지 C양이여. 연이는 약속한 지 두 주일 되는 날 죽지 말고 우리 살자고 그럽디다.",
      "(그가 과연 그의 훈련된 동물성을 가지고 소녀 위에 스탬프를 찍거든 소녀는 그가 보는 데서 그 스탬프와 얼굴 위에 침을 뱉는다. 그가 초조하면서도",
      "'P.M. 여섯시까지 집으로 저녁을 토식하러 가리로다. 물경 부처.' 주고 나왔다.",
      "'작년에 났던 초목이 올해에도 또 돋으려누. 귀불귀란 무엇인가.'라는 둥—",
      "눈은 ‘너는 서울 가니? 나는 부산 간다’ 하는 듯이",
      // 종생기's aside closes where OKHC closes it ('매끽하여 버렸다.)').
      "딸— (전기 치사한 소녀 운운은 어디 까지든지 이 바보 이상의 호의에서 나온 곡해다.",
      "강행으로 매끽하여 버렸다.)",
      // A date in the narration closes the sentence before it.
      "앉아서 나는 듣는다. (12월 23일)",
      // A cry broken off on a dash at a paragraph end runs on into the next paragraph (12월 12일), and
      // so does a thought the next paragraph's clause completes (환시기).
      "「아우야―T― 조카―업―네가 업이지……」",
      "아니 처음부터 올 필요도 없다― 사람은 살아야만 한다",
      "어디 오나 안 오나 기다려 보자꾸나― 싶어서 나는 저녁이면",
    ]) {
      expect(texts.filter((text) => text.includes(whole)), whole).toHaveLength(1);
    }
    const aside = texts.find((text) => text.includes("딸— (전기 치사한"))!;
    expect(aside).toContain("매끽하여 버렸다.)");
    // 임이's text in 동해 · TEXT is one quotation over three paragraphs: '자각된 연애니까요.' stays
    // inside it (the quotation is closed and reopened only at passage edges).
    const quoted = texts.filter((t) => t.includes("자각된 연애니까요."));
    expect(quoted).toHaveLength(1);
    expect(count(quoted[0].slice(0, quoted[0].indexOf("자각된 연애니까요.")), /"/g) % 2).toBe(1);
    expect(texts.join("\n")).not.toContain('것입니다." 자각된');
    for (const text of texts) expect(text, text).not.toMatch(/^(?:주고 나왔다|귀불귀란|나는 없는 지혜를|그가 초조하면서도|\(12월 23일\))/);
  });

  it("leaves out editors' notes, source credits, date stamps, the serial's end mark and wiki markup", () => {
    const all = texts.join("\n");
    for (const leftover of ["완(完)", "〈조선〉", "〈조광〉", "라이선스", "PD-old", "용감한 개", "공유마당", "띄어쓰기", "소설체로 쓴"]) {
      expect(all, leftover).not.toContain(leftover);
    }
    // Composition dates and places: 12월 12일's instalment stamp and preface dateline, and the dates
    // closing 지도의 암실, 종생기 and 환시기.
    for (const stamp of ["義州通工事場", "1930. 5.", "一九三", "1932, 2, 13", "十一月二十日", "2월 13일 미명"]) {
      expect(all, stamp).not.toContain(stamp);
    }
    expect(all).toContain("것만은 사실이었다.");
    for (const text of texts) {
      expect(text, text).not.toMatch(/[{}<>|=]|\[\[|\]\]|''|&[a-z]+;|&#\d+;/);
      expect(text, text).not.toContain("BREAK");
      // No control character or leftover build marker (U+2028, U+2062–U+2064); "\n" separates lines.
      expect(codePoints(text).filter((cp) => (cp < 0x20 && cp !== 0x0a) || cp === 0x2028 || (cp >= 0x2062 && cp <= 0x2064)), text).toEqual([]);
    }
  });

  it("strips the editors' glosses and keeps no placeholder or private-use character", () => {
    const gloss = new RegExp(`[가-힣][ \\t]*[(（〔［\\[][${HANJA}·・,、 ]+[)）〕］\\]]`, "u");
    const all = texts.join("\n");
    const withoutAuthors = AUTHORS_HANJA.reduce((text, keep) => text.split(keep).join(""), all);
    expect(withoutAuthors.match(new RegExp(`.{0,6}${gloss.source}`, "gu")) ?? []).toEqual([]);
    for (const keep of AUTHORS_HANJA) expect(count(all, new RegExp(keep.replace(/[()]/g, "\\$&"), "g")), keep).toBe(1);
    // Glosses the shared filter cannot see: after a bracket or dash, with Hangul or a lost character inside.
    for (const leftover of ["(外來의", "(傾斜)", "(底)", "(靈과", "上那兒去", "(笑", "소슬("]) expect(all, leftover).not.toContain(leftover);
    // Kana glosses in 실화 go like the Hanja ones; no kana is left anywhere.
    expect(all).toContain("진따――(옛날 활동사진 상설관에서 사용하던 취주악대) 진동야의 진따가 슬프다.");
    expect(all).not.toMatch(/[぀-ヿ]/);
    expect(all).toContain("외래의 자극 즉 환경에");
    expect(all).toContain("사회적으로도 영과 영끼리만이");
    expect(all).toContain("치명적 「슬로우프」이었을 것일세");
    expect(all).toContain("자못 소슬한 내 구중중한 방에");
    expect(all).toContain("德不孤 必有隣"); // bare Hanja the author wrote
    expect(all).not.toMatch(/[｢｣]/); // half-width corner brackets are 「」
    expect(all).toContain("요코미쓰 리이치의 「기계」 같소그려");
    for (const text of texts) {
      // No private-use character, replacement character, □ placeholder or Old Hangul (conjoining jamo).
      const bad = codePoints(text).filter((cp) => (cp >= 0xe000 && cp <= 0xf8ff) || cp === 0xfffd || cp === 0x25a1 || (cp >= 0x1100 && cp <= 0x11ff));
      expect(bad, text).toEqual([]);
    }
    expect(all).not.toMatch(/\(\s*\)/); // no emptied parentheses
  });

  it("fixes the confirmed transcription slips and keeps the author's unspaced style", () => {
    const all = texts.join("\n");
    for (const typo of [
      "샤람",
      "반드스",
      "마딩",
      "군에띄는",
      "지저분분히",
      "육박하리 라",
      "들이대이 면",
      "까치는영 영",
      "저 것은분명히",
      "노래 와 목도",
      "꿈 과 같이",
      "어디서 B 획득",
      "유루없 이",
      "기다리고 있 습니다",
      "우 리 둘이서",
      // Letters dropped or misread (OKHC), and readings the edition's own Hanja contradict (종생기).
      "오늘가지",
      "때가지",
      "출입구가지",
      "끝가지",
      "어디가지라도",
      "보았을 대,",
      "수박에",
      "위세서",
      "세 번째 도한",
      "믿으며 도한",
      "환경에 다라",
      "전단을",
      "시티는",
      "시장 어떻게",
      "’」",
      "아니한가?’",
      "혹호",
      "불작",
      "오곤하여야만",
      "아래의만큼",
      "배 앞으로",
      "매끽하여 벌었다",
      "총살을하여버리라",
      "SS를보아라",
      "황새선",
      "되다 바른쪽",
      "배제처럼",
      "古물",
      "작정입니다는",
      "…… ,",
      "요란하다 .",
      "죽음가지도",
      "크로드 도",
      "봐니스 도",
      "태허 가",
      "아내 와",
    ]) {
      expect(all, typo).not.toContain(typo);
    }
    for (const fixed of [
      "나! 오늘까지 나 역시",
      "어디까지라도 두 사람의",
      "나는 세 번째 또한 거의",
      "「그래 시방 어떻게 해서",
      "정희의 확호 부동자세야말로",
      "가엾은 부작으로",
      "절차를 온고하여야만",
      "일념 아래 이만큼",
      "총살을하여버리리라",
      "그러면SS들어보아라",
      "이 황해선이라는 철도의",
      "다른 물건이 죄다 바른쪽으루",
      "베제처럼 바싹",
      "고물장사를 불러다가",
      "안 쓸 작정입니다……는 즉 거짓말이고, 이 경우에",
      "나는 자네의 죽음까지도 우려하고 자네는 나의 죽음까지도",
      "책상을 덮어 쌌던 크로드도 책상의 봐니스도 나타나고",
      "무한대의 태허가 있을 뿐이었다.",
      "나는 반드시 내 아내와 의논하여야 할 것이고",
    ]) {
      expect(all, fixed).toContain(fixed);
    }
    expect(all).toContain("사람에게는생리적으로보다도심리적으로위생이더필요한것이아닐까"); // restored from OKHC
    expect(all).toContain("부채 하나를 들었을 뿐인데 바깥어른은 뚱뚱한 「튜렁크」를 하나 낑낑 매어가면서 들고 들어왔습니다.");
    expect(all).toContain("그는하루치씩만잔뜩산(生)다.");
    // Sentence ends the author left unspaced stay unspaced (the build splits there without adding a space).
    expect(all).toContain("구더기만큼이나보이겠소?이사람을어떻게");
    expect(all).toContain("근신하라.이만.");
    expect(all).not.toContain("하였다. K는그에게");
    // Unspaced quotatives stay with their quotation (지주회시).
    expect(all).toContain("안해는꼭거미. 라고그는믿는다.");
    expect(all).toContain("어떻게되더라? 하고망싯망싯하다가");
    for (const text of passagesOf("지주회시")) expect(text, text).not.toMatch(/^(?:라고|하고)/);
    // Lines standing between paragraphs of 지도의 암실 open the paragraph after them.
    expect(all).toContain("소 파 노\n시가지한복판에");
    expect(all).toContain(`니상나아거 이차 주심${CIRCLE}\n슬픈먼지가옷에`);
  });

  it("types the author's dash as ―, and breaks over-long run-ons at a dash or at one sentence or clause end", () => {
    const all = texts.join("\n");
    // Hyphens Wikisource types for the author's dash (OKHC ─, ㅡ) are dashes; the engine's hiss 픽- stays.
    expect(passagesOf("휴업과 사정").join("\n")).not.toContain("-");
    expect(passagesOf("지팽이 역사").join("\n")).not.toContain(" - ");
    expect(all).toContain("까치가사는집 ― 사람으로치면 ― 이있는것을");
    expect(all).toContain("근신하라.이만. ―");
    expect(all).toContain("― 『SS야 내가어떠한사람인가 너의부인에게물어보아라 너의부인은조금도 미인은아니다』 ―");
    expect(all).toContain("다섯 가지 ― 내 마음에 꼭 들었습니다.");
    expect(all).toContain("기관차에서 픽- 소리가");
    // Each break: the passage ending there, and the start of the next.
    const breaks: Array<[string, string]> = [
      ["밤은낮보다좁거나하다고늘생각하여왔지만그래도 그에게는 별일별로없이 좋았거니와―", "그는엄격히걸으며도 유기된그의기억을안고"],
      ["넓적한체격을 그는여자뿐아니라 아무에게서도싫어하는것이다 넷―", "하나둘셋넷이렇게 그거추장스러이 굴지말고"],
      ["등에서비치는햇볕이너무따뜻하여 그런지잠은번쩍번쩍한다", "왜잠이아니오느냐 자나안자나마찬가지"],
      ["영감님하고 기생이 활쏘는 것을 맨처음에 보고 ―", "그래서 무슨 기생이 새벽부터 활을 쏘느냐고"],
      ["이 냉수 한 지게에 오전 하는 줄은 김상이 서울살아도 ―", "서울사니까 모르리라고 그리길래"],
      ["경우가 옳은 것이 아니냐고 아주머니는 그러는지라", "그것 참 수고가 많으시다고"],
    ];
    // (The review may join the passages on either side of a break, with a space.)
    for (const [end, start] of breaks) {
      expect(texts.some((text) => `${text} `.includes(`${end} `)), end).toBe(true);
      expect(texts.join(" ")).toContain(`${end} ${start}`);
    }
  });

  it("keeps the title event of 지팽이 역사, broken only between clauses", () => {
    const book = passagesOf("지팽이 역사");
    // Three pieces, each a passage as cut, then the next sentence; the review may join any two of them with a space,
    // so every passage from the first piece to that sentence opens on one of them.
    const pieces = ["내가 너무 「모나리사」만을 바라다보니까", "그것이 대단히 실례 행동 같고", "두 미인은 또 일시에 시선을", "영감님은 그것도 모르고"];
    const first = book.findIndex((text) => text.includes(pieces[0]));
    const last = book.findIndex((text) => text.includes(pieces[3]));
    expect(first).toBeGreaterThan(0);
    expect(` ${book[first]}`.includes(` ${pieces[0]}`)).toBe(true);
    for (let i = first + 1; i <= last; i++) expect(pieces.some((piece) => book[i].startsWith(piece)), book[i].slice(0, 30)).toBe(true);
    const event = book.slice(first, last + 1).join(" ");
    for (const seam of ["S를 향하여 마조 싱그레 웃었더니 그것이 대단히 실례 행동 같고", "저것 좀 보라고 소리를 질렀더니 두 미인은 또 일시에 시선을", "그 길다란 지팽이가 간데 온 데가 없읍니다. 영감님은 그것도 모르고"]) {
      expect(event, seam).toContain(seam);
    }
  });

  it("keeps every passage playable: balanced quotation marks, within the caps, no repeats", () => {
    for (const text of texts) {
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(count(text, /「/g), text).toBe(count(text, /」/g));
      expect(count(text, /『/g), text).toBe(count(text, /』/g));
      expect(count(text, /"/g) % 2, text).toBe(0);
      expect(text.length, text).toBeGreaterThanOrEqual(10);
      expect(text.length, text).toBeLessThanOrEqual(675);
    }
    // One unpunctuated run-on sentence is kept whole beyond the usual 488 (the corpus allows 0.2%): the first
    // letter of 12월 12일. In 지팽이 역사, S's sentence about her bag and the last third of the title event (453
    // and 435 characters) are kept whole too, each in one passage.
    const long = texts.filter((text) => text.length > 488);
    expect(long.map((text) => text.split("\n")[0])).toEqual(["M에게 보내는 편지(第一信)"]);
    for (const [start, end] of [
      ["S의 그 인생관을", "중지하는 모양입니다."],
      ["두 미인은 또 일시에", "그 길다란 지팽이가 간데 온 데가 없읍니다."],
    ]) {
      const text = passagesOf("지팽이 역사").find((t) => t.includes(start))!;
      expect(text.indexOf(end, text.indexOf(start)), start).toBeGreaterThan(0);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["그렇지는 않은 셈이여.", "이불과 옷을 모두"], // 2
      ["없이 유쾌하게 일하고 있는 것일세.", "어머님이 돌아가시던"], // 2
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});

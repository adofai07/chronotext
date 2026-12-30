// 이효석 단편선 (scripts/works/ko/yi-hyo-seok-stories.mjs): the built book file, read directly.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const work = JSON.parse(readFileSync(new URL("../../../public/books/yi-hyo-seok-stories.json", import.meta.url), "utf8")) as CompactWork;
const texts = work.passages.map(([, , text]) => text);
const bookOf = (passage: CompactWork["passages"][number]) => work.books[work.sections[passage[0]][0]];
/**
 * A passage opens with `piece`. The boundary review may join the passage before to it with a space in prose,
 * so the piece may also follow that space; where a verse or a signature meets the join, a line break
 * (opensLine, and closesLine for a passage that a signature closes).
 */
const opensWith = (text: string, piece: string) => ` ${text}`.includes(` ${piece}`);
const opensLine = (text: string, piece: string) => `\n${text}`.includes(`\n${piece}`);
const closesLine = (text: string, piece: string) => `${text}\n`.includes(`${piece}\n`);

/** The work module, for the metadata the book file does not hold (a variable path: it has no type declarations). */
const MODULE = "../../../scripts/works/ko/yi-hyo-seok-stories.mjs";

/** Each story (book) in reading order. */
const STORIES = [
  "가로의 요술사", "주리면", "도시와 유령", "기우", "행진곡", "북국점경", "노령근해", "깨뜨려지는 홍등", "상륙", "추억",
  "마작철학", "약령기", "북국사신", "오후의 해조", "프렐류드", "오리온과 능금", "10월에 피는 능금꽃", "돈", "수탉", "마음의 의장",
  "일기", "수난", "계절", "성수부", "성화", "뎃상", "분녀", "산", "들", "메밀꽃 필 무렵",
  "천사와 산문시", "고사리", "석류", "낙엽기", "성찬", "삽화", "장미 병들다", "막", "공상구락부", "부록",
  "소라", "해바라기", "가을과 산양", "황제", "향수", "산정", "일표의 공능", "여수", "하얼빈", "라오코왼의 후예",
  "산협", "일요일", "풀잎", "서한", "만보", "사냥",
];

/**
 * Stories divided into parts, with their labels in order, as the source names them: bare numbers
 * (해바라기's 一 二 三 too; 여수's missing heading 10 is restored, and so are all the headings of
 * five stories whose pages lost them), 산's 가 나 다 라, and the five sketches of 북국점경 (the page's
 * 林檎, C驛風景 and 飛行機 in Hangul, as OKHC prints them).
 */
const PARTS: Record<string, string[]> = {
  기우: ["1", "2", "3"],
  북국점경: ["능금", "마우자", "C역 풍경", "비행기", "모던거얼 멜론"],
  "깨뜨려지는 홍등": ["1", "2", "3", "4", "5", "6"],
  프렐류드: ["1", "2", "3", "4", "5"],
  "오리온과 능금": ["1", "2", "3"],
  "마음의 의장": ["1", "2", "3", "4", "5"],
  계절: ["1", "2", "3", "4"],
  성화: ["1", "2", "3", "4", "5"],
  분녀: ["1", "2", "3", "4", "5", "6", "7"],
  산: ["가", "나", "다", "라"],
  들: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
  해바라기: ["1", "2", "3"],
  여수: Array.from({ length: 20 }, (_, i) => String(i + 1)),
};

describe("yi-hyo-seok-stories", () => {
  it("has Korean metadata, with the English title kept for search", async () => {
    const { default: meta } = await import(/* @vite-ignore */ MODULE);
    expect(meta.id).toBe("yi-hyo-seok-stories");
    expect(meta.language).toBe("ko");
    expect(meta.title).toBe("이효석 단편선");
    expect(meta.englishTitle).toBe("When the Buckwheat Blooms and Other Stories");
    expect(meta.author).toBe("이효석");
    expect(meta.category).toBe("series-canons");
    expect(meta.yearLabel).toBe("1926–1943");
    expect(meta.description).toBe(
      "동반자 작가 시절의 「도시와 유령」과 「노령근해」에서 「메밀꽃 필 무렵」을 거쳐 「하얼빈」과 「풀잎」까지, 발표순으로 엮은 이효석의 단편 쉰여섯 편.",
    );
    expect(meta.books.map((book: { title: string }) => book.title)).toEqual(STORIES);
    for (const value of [meta.title, meta.author, meta.yearLabel, meta.description, ...STORIES]) expect(value).not.toMatch(/[A-Za-z]/);
  });

  it("has the fifty-six stories as books, in order of publication", () => {
    expect(work.id).toBe("yi-hyo-seok-stories");
    expect(work.books).toEqual(STORIES);
    // 4,592 before the boundary review; merging every boundary it may merge would leave 1,627.
    expect(texts.length).toBeGreaterThan(1600);
    expect(texts.length).toBeLessThan(4750);
    // Every story is there, in its own run of passages.
    const order = work.passages.map((p) => work.sections[p[0]][0]);
    expect(order.every((b, i) => i === 0 || b >= order[i - 1])).toBe(true);
    expect(new Set(order).size).toBe(STORIES.length);
  });

  it("cites a story without parts by its own title (shown once), and a part by its own label", () => {
    for (const [bookIndex, label] of work.sections) {
      const book = work.books[bookIndex];
      const parts = PARTS[book];
      if (!parts) expect(label).toBe(book);
      else expect(parts).toContain(label);
      // Korean only: the one Latin letter is the station's initial in 'C역 풍경'.
      expect(label.replace(/^C역/, "")).not.toMatch(/[A-Za-z]/);
    }
    for (const [book, parts] of Object.entries(PARTS)) {
      expect(work.sections.filter(([b]) => work.books[b] === book).map(([, label]) => label)).toEqual(parts);
    }
    expect(work.sections).toHaveLength(STORIES.length - Object.keys(PARTS).length + Object.values(PARTS).flat().length);
  });

  it("opens with '가로의 요술사' and closes with the end of '사냥'", () => {
    // The review may join the next passage to the first, and the one before to the last.
    expect(
      texts[0].startsWith(
        "“자 똑똑히 들어보세요, 똑똑히.” 다 낡아서 구리쇠빛으로 변한 양복바지를 푸른빛 나는 오버로 감추고 머리에는 합 같은 검은 토이기 모자를 쓴 호리호리한 사나이는 부르짖었다.",
      ),
    ).toBe(true);
    expect(
      texts.at(-1)!.endsWith(
        "퉁명스런 짜증에 어머니는 도리어 어안이 벙벙한 모양이었다. 학보는 먹은 것을 모두 게우고도 싶었다. 결국 고기를 먹지 말아야 옳을까. 하기는 다시 더 생각이 날 것 같지도 않았다.",
      ),
    ).toBe(true);
    expect(bookOf(work.passages[0])).toBe("가로의 요술사");
    expect(bookOf(work.passages.at(-1)!)).toBe("사냥");
  });

  it("keeps each story's own opening and closing lines", () => {
    const first = (book: string) => texts[work.passages.findIndex((p) => bookOf(p) === book)];
    const last = (book: string) => texts.filter((_, i) => bookOf(work.passages[i]) === book).at(-1)!;
    expect(first("메밀꽃 필 무렵").startsWith("여름장이란 애시당초에 글러서,")).toBe(true);
    expect(last("메밀꽃 필 무렵").endsWith("달이 어지간히 기울어졌다.")).toBe(true);
    expect(first("상륙").startsWith("아세아 대륙의 동방 소비에트 연방의 일단.")).toBe(true);
    expect(last("오후의 해조").endsWith("오후의 인쇄소 안에 그윽히 울릴 뿐이다.")).toBe(true);
    expect(last("일기").endsWith("문득 아침에 소문 들은 순회 극단 일행의 사변이 또한번 생각났다.")).toBe(true);
    expect(first("수난").startsWith("아내와 나는 각각 의자의 뒤편 양쪽에 나누어 섰고")).toBe(true);
    expect(last("수난").endsWith("이러한 권고는 쓸데없는 나의 역설이고 할일없는 감상에 지나지 못하는 것일까.")).toBe(true);
    expect(last("들").endsWith("시절이 무르녹았다.")).toBe(true);
    expect(last("산").endsWith("세는 동안에 중실은 제 몸이 스스로 별이 됨을 느꼈다.")).toBe(true);
    const part10 = work.passages.findIndex((p) => bookOf(p) === "여수" && work.sections[p[0]][1] === "10");
    expect(texts[part10].startsWith("구라파에 대한 애착을 나는 가령 구라파 사람이")).toBe(true);
  });

  it("puts back the part headings the pages lost, where OKHC numbers the parts", () => {
    const opens: Record<string, string[]> = {
      // 기우's prologue joins part 1.
      기우: ["계순이와 나와는 그의 평생에", "삼년 후― 이 짧은 삼년 동안", "바다와 항구와 거리를 헤매이고 헤매이고"],
      "깨뜨려지는 홍등": ["「여보세요.」", "몇백원이나 몇천원 계약에 팔려서", "「아 요런 년들.」", "이렇게 하여 주인과 대전한 지 사흘이었다.", "「년들 맹랑하거든.」", "「문 열어라.」 「자고 가자.」"],
      "오리온과 능금": ["나오미가 입회한 지는 두 주일밖에", "이런 일이 있은 후로부터는", "「―그래 나오미는 어떻게 생각하시오?」"],
      "마음의 의장": ["유라가 소파에 걸어앉아", "맑게 개인 다음 일요일", "그날밤 유라는 드디어 나의 꿈속에", "다시 병이 도져서 유라는", "그 해도 못 넘기고 유라는 드디어 떠나 버렸다."],
      계절: ["「천당에 못갈 바에야", "보배의 기분이 상쾌한 날을 가려", "이튿날 보배는 오래간만에", "몸이 괴로와서 보배는 다음날부터"],
    };
    for (const [book, starts] of Object.entries(opens)) {
      starts.forEach((start, k) => {
        const first = work.passages.findIndex((p) => bookOf(p) === book && work.sections[p[0]][1] === String(k + 1));
        expect(texts[first].startsWith(start)).toBe(true);
      });
    }
  });

  it("corrects the typing errors of the Wikisource copies (OKHC has each reading)", () => {
    // (The passages joined with a space, as the review joins prose, so that a check may span a cut.)
    const all = texts.join(" ");
    for (const fixed of [
      "길은 지금 긴 산허리에 걸려 있다.",
      "현보와 역시 별 목표없이",
      "횃불 밑에 선 강선생은",
      "굵은 기선의 선체",
      "사람답게 살았습니다",
      "기어코 견딜 수 없어",
      "공장을 늘려서",
      "노동자를 기다리면서",
      "부서진 의자",
      "합동유지 글리세린회사의",
      "번개같이 파리의 교외로",
      "가져 왔던 바스켓을 열고",
      "마작 흩어지는 소리가",
      "유민인 그가 대체 어떻게",
      "참으로 현명한 동무에게 보내는 터이외다",
      "타 버린 낙엽의 재를 묻어 버림으로써",
      "작정이나 뭐 있나요. 할 일 없으니까",
    ]) {
      expect(all).toContain(fixed);
    }
    for (const typo of ["달은 지금 긴 산허리에", "거어코", "현모와", "간선생", "공자을", "노동자을", "부서진 의사", "구리 제련", "피리의 교외", "비스켓", "마작호", "사랍답게", "굻은"]) {
      expect(all).not.toContain(typo);
    }
    // Readings that are real words and fit the sentence stay as the page has them.
    for (const kept of ["하늘과 별과 연하여", "괴상한 뱃속에서", "정어리 임자가", "벌판 건넌편으로", "흐붓한 달빛"]) {
      expect(all).toContain(kept);
    }
    // A sentence that runs on after a dash, which the page had broken into two paragraphs.
    expect(all).toContain("그 자리에 푹 주저앉았다. 하자― 나는 놀라기 전에 간이 싸늘해졌다.");
    // The work's usual ellipsis and blanking marks ('⋯⋯', '‥‥‥' and '✕' on three pages).
    expect(all).not.toMatch(/[⋯‥✕]/);
    expect(all).toContain("못살기는 일반이니…… 분이 있는 곳이");
  });

  it("restores the phrases the Wikisource copies skipped, and mends broken words", () => {
    const all = texts.join(" ");
    for (const kept of [
      "휘적휘적 걷는 세 사람의 야릇한 풍채",
      "「못 견디겠다.」 「배고파 죽겠다.」 하는 패가",
      "「명팔이 배 애이요.」 「우승기 달고 우쭐했소!」",
      "눈이 뜨거워졌다. 밤을 새우며 붉은 피를",
      "제발 집에 데려다 주세요. 원이에요. 데려다 주세요…….\"",
      "불을 쑤시고 또 석탄을 넣고……",
      "하늘도 어둡고 바다도 어둡고 뾰죽한 초생달이",
      "출석할 권리가 없다.」 (2백 줄 생략) 그는",
      // Periods put back where the typists moved them one word on.
      "물러 나온 것이다.",
      "곳이 역시 바다였다. 갈아입지 못한 옷이",
      "흔들리고 있다.",
      // Single words the page skipped (OKHC has them).
      "눈이 매섭고 영악한 한편에 강선생은",
      "두 팔로 양주의 옷을 붙들고",
      "깊은 어둠 속에 총총히 박힌 무수한 등불이",
      "뼁끼 냄새 새로운 살롱에서는",
      "그러나 변치 않고 아름다운 것은 햇빛과 달빛이다.",
      "얽둑배기 상판을 쳐들고 대어설 숫기도 없었으나",
      "쇠고기 항아리와 석쇠와 숯과 술과 밥을 짊어지고",
      "「안아 주세요 ! 저를 힘껏 힘껏 좀 안아 주세요.」",
      // The original censorship mark, which the page's editor had replaced.
      "―어리석은 미련둥이들이라 ……(1행 약)…… 어떻든",
      // Words split by a hard wrap or a blank line, and an IME slip.
      "따뜻한 아침 황소를 타고",
      "확실히 잡을 수 없었다",
      "과거 7년 동안의 괄호 속의 비밀",
      "노동의 일생이어야 되나",
      "그는 자기 몸뚱아리를 한번 훑어보았다",
    ]) {
      expect(all).toContain(kept);
    }
    for (const text of texts) {
      // A period set after a word ('것이다 이어 .'), Latin letters inside a Hangul word ('몸End아리').
      expect(text).not.toMatch(/[가-힣] \.(?=\s|$)/);
      expect(text).not.toMatch(/[가-힣][A-Za-z]|[A-Za-z]{2,}[가-힣]/);
      // A quotative particle or an object marker cut off from the speech it follows.
      expect(text).not.toMatch(/[”」』")] (?:라고|라는|라며|라면서|란|을|를|고)(?=[ ,.])/);
    }
    for (const glued of ["「정구태 온어공장 사무소」라고 굵게", "(돼지만도 못한 놈!)을 연발하면서", "“예의를 모르는 자이다.”라는", "것이야.”고 대거리를"]) {
      expect(all).toContain(glued);
    }
  });

  it("puts back the sentence ends that the Wikisource typists dropped (OKHC has each)", () => {
    const all = texts.join(" ");
    // [run-on as the page had it, the sentence end put back]. Where the period now ends a passage,
    // only the end of the first sentence is checked.
    const ends: Array<[string, string]> = [
      ["생각되어서 사실 한다하는", "유령장군같이도 생각되어서."],
      ["거짓말 같은 이야기다 그러나", "거짓말 같은 이야기다. 그러나"],
      ["깊은 암흑 이 세상과는", "깊은 암흑. 이 세상과는"],
      ["여전히 계속하였다 「저", "여전히 계속하였다. 「저"],
      ["벌어주지 않었니 그리고", "벌어주지 않었니. 그리고"],
      ["벌어주면 그만이지 요꼴들에", "벌어주면 그만이지. 요꼴들에"],
      ["깍정이 같은 놈 다시", "깍정이 같은 놈. 다시"],
      ["높이 들렸다 코고는", "박군의 코고는 소리가 높이 들렸다."],
      ["초조히 기다렸다 배가", "초조히 기다렸다. 배가"],
      ["어디이던가 위 아니면", "그의 갈 길은 어디이던가."],
      ["학수 나는 가오", "학수. 나는 가오."],
      ["길게 뻗친 레닌가 그 속에", "길게 뻗친 레닌가."],
      ["깨금의 맛이 있다 나는", "잘익은 깨금의 맛이 있다."],
      ["하필 하는 소리가 “두구", "하필 하는 소리가. “두구"],
      ["없는 것이다 같은 편집실에서", "없는 것이다. 같은 편집실에서"],
      ["지껄여봐 부랑자 누가", "어째 또 한번 지껄여봐. 부랑자 누가 부랑자야"],
      ["완연한듯하다 해바라기를", "벌써 가을이 완연한듯하다. 해바라기를"],
      ["수밖에는 없었다 “제가", "얼삥삥하게 대답하는 수밖에는 없었다."],
      ["어쩌랴 아내의", "오만 원의 약속을 받은 것이나, 어쩌랴."],
      ["피곤한 일이다 더욱이", "답답하고 피곤한 일이다."],
      ["수월한것이드냐 오늘은", "수월한것이드냐. 오늘은"],
      ["붓장수도 왔다 어떤때에는", "약장수도 오고 붓장수도 왔다."],
      ["만부당이지 내 예술이", "천만에 천부당 만부당이지. 내 예술이"],
    ];
    for (const [runOn, fixed] of ends) {
      expect(all).not.toContain(runOn);
      expect(all).toContain(fixed);
    }
  });

  it("keeps the lines of embedded verse and sign-offs, and no sentence split before its verb", () => {
    expect(texts.some((t) => t.includes("그 옛날 이곳에\n그대여 아는가\n꽃 피고 열매 맺던\n향기로운 능금밭 !\n언덕 위에서 시작되어 경사를 지으면서 개울가까지 뻗친 능금밭. 북국의 찬 눈이 녹아 개울가 버들가지에 물 오를 때 자주빛 능금나무 가지가지에 햇빛 흘러 동으로 십리 남으로 십리 펑퍼짐한 능금밭이 기름지게 아름아름 빛났다."))).toBe(true);
    expect(texts.some((t) => t.includes("Il pleure dans mon coeur\nComme il pleut sur la ville,\nQuelle est cette langueur\nQui penetre mon coeur?"))).toBe(true);
    expect(texts.some((t) => opensWith(t, "─ 여기에도 한 서곡이 있다\n“나 ─ 한 사람의 마르크시스트라고"))).toBe(true);
    expect(texts.some((t) => closesLine(t, "반장님의 앞날이 길기를 축수하겠습니다.\n1941년 5월 1일\n이효석 배 × × 님에게"))).toBe(true);
    // The second Heine poem in 약령기 is one passage (or a block of one), its lines whole.
    expect(texts.some((t) => opensLine(t, "가느다란 갈대 끝으로 모래 위에 쓰기를,\n") && t.includes("\n깨어지기 쉬운 파도여. 너희들은 벌써 믿을 수 없구나.\n"))).toBe(true);
    // A signature or a sender's address closes the passage of the text it signs.
    expect(texts.some((t) => closesLine(t, "양해를 비는 바이올시다.\n오전 두시쯤, 가해자"))).toBe(true);
    expect(texts.some((t) => closesLine(t, "또 편지함세.\n××역두에서 P\n노군에게"))).toBe(true);
    expect(texts.some((t) => closesLine(t, "두어 자 적어 올리는 터입니다.\n××동 89 ─ 주남죽"))).toBe(true);
    expect(texts.some((t) => closesLine(t, "더 없는 기쁨이겠읍니다.\n계순"))).toBe(true);
    expect(texts.join("\n")).toContain("더 없는 기쁨이겠읍니다.\n계순\n쏟아지는 눈물을");
    expect(texts.filter((t) => /^(?:계순|××역두에서 P|오전 두시쯤, 가해자|××동 89 ─ 주남죽|1941년 5월 1일)\n/.test(t))).toEqual([]);
    // A paragraph break that is the only mark of a sentence end stays a line break.
    expect(texts.some((t) => opensWith(t, "B부인은 병오생이다\n병오생의 여자란"))).toBe(true);
    for (const kept of ["처음부터 고쳐 세곤 하였다\n별 하나 나 하나", "회화술을 공부하는 모양인가\n술집을 몇 번", "호탕스럽게 소리를 친다\n“버릇없는 망나니,”"]) {
      expect(texts.some((t) => t.includes(kept))).toBe(true);
    }
    const books = new Set(["도시와 유령", "기우", "북국점경", "추억", "약령기", "프렐류드", "마음의 의장", "뎃상", "산", "천사와 산문시", "풀잎", "서한", "만보"]);
    work.passages.forEach((passage, i) => {
      if (texts[i].includes("\n")) expect(books).toContain(bookOf(passage));
      expect(texts[i]).not.toMatch(/\n\n| \n|\n |^\n|\n$/);
      // Parentheses balance, and a quotative verb never opens a passage after a speech or a thought.
      expect((texts[i].match(/\(/g) ?? []).length).toBe((texts[i].match(/\)/g) ?? []).length);
      if (i > 0 && /[)」”"']$/.test(texts[i - 1])) expect(texts[i]).not.toMatch(/^(하고|하고들|하며|하면서|중얼거리며|라고|할 때) /);
    });
    expect(texts.some((t) => t.includes("보여주자!) 하고 처녀답지 않은 용감스런 결심을"))).toBe(true);
    // A speech the page ends a paragraph with, and the clause that completes it on the next.
    expect(texts.some((t) => t.includes("모든 것이 얼음장같이…….\" 할 때에 박서방의 곁에 시커먼 것이 나타났다."))).toBe(true);
    expect(texts.some((t) => t.includes("어떻게 된단 말유.” 하고들 남의 일 같지 않게"))).toBe(true);
  });

  it("leaves out page furniture, editors' notes, title lines, credits and date stamps", () => {
    const all = texts.join("\n");
    for (const left of ["원문 탈락", "―편집자", "출전", "1월 7일 기", "11월 26일 밤", "인총1", "글라이올러스2", "촉규화3", "序曲", "성 수 부", "고 사 리"]) {
      expect(all).not.toContain(left);
    }
    // The duplicate of 프렐류드 on the 오후의 해조 page and the opening of 수난 on the 일기 page are cut.
    const occurrences = (needle: string) => all.split(needle).length - 1;
    expect(occurrences("한 사람의 마르크시스트라고 자칭한들")).toBe(1);
    expect(occurrences("아내와 나는 각각 의자의")).toBe(1);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("has no markup, Hanja glosses, private-use characters or placeholders", () => {
    for (const text of texts) {
      expect(text).not.toMatch(/[{}[\]<>|=]|''|&[a-z]+;|&#\d+;|[\u001D\u001E\u001F]/);
      // An all-Hanja gloss after a Hangul word, bracketed or bare (기우(奇遇), 지령地靈).
      expect(text).not.toMatch(/[가-힣]\s?[(（〔［][\u3400-\u9FFF\uF900-\uFAFF·,、 ]+[)）〕］]/u);
      expect(text).not.toMatch(/[가-힣][\u3400-\u9FFF\uF900-\uFAFF]/u);
      expect(text).not.toMatch(/[\uE000-\uF8FF\uFFFD□]/u);
      // A '?' standing for a lost syllable.
      expect(text).not.toMatch(/[가-힣]\?[가-힣]|(^|\s)\?[가-힣]/);
      expect(text).not.toMatch(/[ᄀ-ᇿ]/);
    }
  });

  it("balances its quotation marks and sizes passages for Korean", () => {
    const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
    for (const text of texts) {
      expect(count(text, /“/g)).toBe(count(text, /”/g));
      expect(count(text, /「/g)).toBe(count(text, /」/g));
      expect(count(text, /『/g)).toBe(count(text, /』/g));
      expect(count(text, /"/g) % 2).toBe(0);
      expect(text.length).toBeGreaterThanOrEqual(6);
      expect(text.length).toBeLessThanOrEqual(488);
    }
  });

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["가을을 맞이해 왔다.", "며칠 전 준보에게서"], // 가을과 산양
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});

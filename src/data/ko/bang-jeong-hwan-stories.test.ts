// 방정환 동화·소년소설선 (scripts/works/ko/bang-jeong-hwan-stories.mjs): checks the built book file directly
// (public/books/bang-jeong-hwan-stories.json), so it runs before the work is in the catalog, and the
// module's own metadata. Rebuild with
//   node scripts/build-books.mjs --only=bang-jeong-hwan-stories --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/bang-jeong-hwan-stories.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const HANJA = "\\u3400-\\u4DBF\\u4E00-\\u9FFF\\uF900-\\uFAFF";

/** 15 tales, 7 boys' stories, then the play, each group by its first 《어린이》 issue (1923–1930). */
const BOOKS = [
  "이상한 샘물", "나비의 꿈", "두더지의 혼인", "4월 그믐날 밤", "과거 문제", "호랑이 형님", "옹기 셈", "미련이 나라",
  "무서운 두꺼비", "방귀 출신 최덜렁", "엉터리 병정", "참된 동정", "느티나무 신세 이야기", "겁쟁이 도적", "제일 짧은 동화",
  "영길이의 설움", "동생을 찾으러", "절영도 섬 너머", "칠칠단의 비밀", "동무를 위하여", "만년 셔츠", "금시계",
  "노래 주머니",
];
/** A story's numbered parts, as the source heads them: bare numbers. */
const parts = (n: number) => Array.from({ length: n }, (_, i) => `${i + 1}`);
/** 칠칠단의 비밀's 33 chapter titles, as printed at the head of each installment ('1. 곡마단의 오뉘 꽃'). */
const CHILCHILDAN = [
  "곡마단의 오뉘 꽃", "슬픈 신세", "이상한 노인", "새로운 걱정과 설움", "어두운 밤에", "도망! 도망!", "거리에서 울면서",
  "뜻밖에 뜻밖에", "힘으로보다 꾀로", "자전거로 충돌", "○○동 354", "계교! 계교!", "경찰서 힘으로", "맞닥뜨린 불행",
  "중국으로 중국으로", "외로운 활동", "대문 앞에서", "이상한 편지", "봉천의 깊은 밤", "계교와 계교", "이상한 암호",
  "무서운 모험", "문에서부터", "무서운 칠칠단의 떼", "무서운 죄악 내용", "이상한 보고", "땅속의 비밀 출입구",
  "마굴을 빠져 나와", "나다! 상호다", "귀신 같은 계책", "땅속의 비밀 길로", "단장! 단장!", "그리운 고국으로",
];
/**
 * Each book's sections, labelled as the source heads them. A story without headings is one section
 * under its own title, and so is the preface before a story's first episode (미련이 나라, 제일 짧은 동화).
 */
const SECTIONS: string[][] = [
  ...BOOKS.slice(0, 7).map((title) => [title]),
  ["미련이 나라", "지고 간 대문", "성 쌓아 새 잡기", "물독 속의 도둑", "송아지와 밀가루 부대", "거꾸로 매단 절구", "자반 비웃을 먹은 뱀장어"],
  ["무서운 두꺼비"],
  ["방귀 출신 최덜렁"],
  ["엉터리 병정"],
  ["참된 동정"],
  parts(2),
  ["겁쟁이 도적"],
  ["제일 짧은 동화", "촛불", "이상한 실", "꼬부랑 이야기"],
  ["영길이의 설움"],
  parts(18),
  ["절영도 섬 너머"],
  CHILCHILDAN.map((title, i) => `제${i + 1}장 ${title}`),
  parts(4),
  parts(4),
  parts(9),
  ["제1장", "제2장", "제3장"],
];

describe("방정환 동화·소년소설선 (bang-jeong-hwan-stories)", () => {
  it("has Korean metadata: the author's Korean name, a Korean description, the English title only for search", async () => {
    const work = (await import(new URL("../../../scripts/works/ko/bang-jeong-hwan-stories.mjs", import.meta.url).href)).default;
    expect(work).toMatchObject({
      id: "bang-jeong-hwan-stories",
      title: "방정환 동화·소년소설선",
      englishTitle: "The Secret of the Chilchil Gang and Other Stories for Children",
      language: "ko",
      author: "방정환",
      category: "fairy-tales-kids",
      yearLabel: "1923–1930",
      description:
        "젊어지는 샘물부터 칠칠단에게서 누이를 구해 내는 곡마단 소년, 혹을 노래 주머니로 알고 떼어 간 도깨비들까지, 《어린이》를 펴낸 방정환의 동화와 소년소설과 동화극.",
    });
    expect(work.books.map((b: { title: string }) => b.title)).toEqual(BOOKS);
    // No English anywhere a Korean reader sees it.
    for (const field of [work.title, work.author, work.description, work.yearLabel, ...book.books, ...book.sections.map(([, label]) => label)]) {
      expect(field, field).not.toMatch(/[A-Za-z]/);
    }
  });

  it("has the 23 stories and the play, in order", () => {
    expect(book.id).toBe("bang-jeong-hwan-stories");
    expect(book.books).toEqual(BOOKS);
    // 1,304 before the boundary review; merging every boundary it may merge would leave 572.
    expect(book.passages.length).toBeGreaterThan(550);
    expect(book.passages.length).toBeLessThan(1400);
  });

  it("labels sections as the source heads them: story and episode titles, numbered parts, 칠칠단's chapters, the play's 장", () => {
    expect(book.sections).toEqual(SECTIONS.flatMap((labels, b) => labels.map((label) => [b, label])));
    // A one-section story's label is its title, so the citation shows the title once.
    for (const b of [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 13, 15, 17]) {
      expect(book.sections.filter(([s]) => s === b)).toEqual([[b, BOOKS[b]]]);
    }
    // Numbered parts are bare numbers (a grid in the contents menu).
    for (const b of [12, 16, 19, 20, 21]) {
      expect(book.sections.filter(([s]) => s === b).every(([, label]) => /^\d+$/.test(label))).toBe(true);
    }
    // Passages run through the sections in order, and every section has some.
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(new Set(order).size).toBe(book.sections.length);
  });

  it("opens with the childless old couple and closes on the curtain of the goblin play", () => {
    // The review may join the next passage to the first, and the one before to the last.
    expect(
      texts[0].startsWith(
        "옛날, 어느 산 밑에 아들도 딸도 없는 늙은이 내외가 살고 있었습니다. 천냥이 없어서 가난하기는 하였지만, 영감님이나 마나님이나 똑같이 마음이 착해서, 남에게 폐를 끼치거나 신세를 지지 아니하고 부지런히 일을 하면서 살아갔습니다.",
      ),
    ).toBe(true);
    expect(
      texts.at(-1)!.endsWith(
        [
          "일동은 나란히 서서 또드락딱 합창을 하면서 들어간다. 괴수는 맨 나중에 천천히 따라서 들어간다. 저 속에서부터 합창 소리가 들리고, 그것이 끝난 후 새 소리가 후루룩 후루룩 들린다. 김 서방은 그제서야 고개를 들고 기운 없이 일어서서 두 손으로 두 혹을 만지고 우는 소리로,",
          "김 서방: 허허, 이 노릇을 어쩐단 말이냐. 혹을 떼러 왔다가 마저 붙이고 가는구나. 아이 부끄러워……. 어쩌면 좋단 말이냐……. (하고 탄식을 한다.)",
          "새벽 닭 우는 소리가 나면서, ─ 막 닫음 ─",
        ].join("\n"),
      ),
    ).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("opens and closes 칠칠단의 비밀 on the serial's first and last lines", () => {
    const serial = book.passages.filter(([section]) => book.sections[section][0] === 18);
    expect(book.sections[serial[0][0]][1]).toBe("제1장 곡마단의 오뉘 꽃");
    expect(
      serial[0][2].startsWith(
        "여러 가지 꽃들이 만발해서, 온 장안 사람이 꽃에 취할 때였습니다. 서울 명동 진고개 어귀에는 며칠 전에 새로 온 곡마단의 재주가 서울 왔다 간 곡마단 중에 제일 재미있고 제일 신기하다 하여, 동물원 구경보다 더 많은 사람이 낮과 밤으로 그칠 새 없이 들이밀려서 들어가지 못하고 도로 돌아가는 이가 더 많을 지경이었습니다.",
      ),
    ).toBe(true);
    expect(book.sections[serial.at(-1)![0]][1]).toBe("제33장 그리운 고국으로");
    expect(
      serial.at(-1)![2].endsWith(
        "“만세! 만세!” 기쁨을 다하여 부르는 우리말 만세 소리를 들으며, “잠깐 다녀오겠노라.” 약속하고, 떠나는 회장과 상호와 순자와 기호와 그리고 세 소녀를 태운 기차는 고국을 향하여 먼 길을 떠났습니다.",
      ),
    ).toBe(true);
    // The chapter titles are labels, not text ('1. 곡마단의 오뉘 꽃').
    expect(serial.some(([, , text]) => /^\d+\. /.test(text))).toBe(false);
  });

  it("sets the play as one speech per line, 'speaker: line', with its songs line by line and a gap between stanzas", () => {
    const play = book.passages.filter(([section]) => book.sections[section][0] === 22).map(([, , text]) => text);
    const SPEAKERS = ["괴수", "김 서방", "노인", "도깨비 1", "도깨비 2", "도깨비 3", "도깨비 4", "도깨비 5", "박 서방", "소년 1", "소년 2", "소년 2, 3", "소년 3", "소년 일동", "일동"];
    // The boundary review joins passages with a space (the work's joiner), so a speech it joins to the
    // passage before runs on after the previous line's space instead of opening a line.
    const reviewJoin = new RegExp(`(?<=[.?!…)]) (?=(?:${SPEAKERS.join("|")}): )`);
    const speeches = play.flatMap((text) => text.split("\n").flatMap((line) => line.split(reviewJoin))).filter((line) => /^[가-힣 0-9,]+: /.test(line));
    expect(speeches).toHaveLength(159);
    const speakers = new Set(speeches.map((line) => line.slice(0, line.indexOf(": "))));
    expect([...speakers].sort()).toEqual([...SPEAKERS].sort());
    const all = play.join("\n");
    expect(all).toContain("산 속에 숲 속에 또드락딱\n금 나라 은 나라 또드락딱,\n첫닭이 울기 전에 또드락딱\n또드락 또드락 또드락딱.");
    expect(all).toContain(
      "(독창)\n바가지가 흘러간다.\n금바가지 은바가지\n은바가지 금바가지\n둥둥 떠서 흘러간다.\n\n금바가지 잡아 내어\n구슬샘을 길어 내고,\n은바가지 잡아내어\n은하수를 길읍시다.\n하면서 춤을",
    );
    // That is the only stanza break; nothing else in the work has a blank line.
    expect(texts.filter((text) => text.includes("\n\n"))).toHaveLength(1);
    expect(all).not.toMatch(/^[;:]|☆|상연할 때/m); // wiki speech markup, the staging notes
  });

  it("leaves out markup, editors' glosses, serial citations and placeholders", () => {
    const gloss = new RegExp(`[\\uAC00-\\uD7A3] ?[(（〔［\\[][${HANJA}·,、 ]+[)）〕］\\]]`, "u");
    for (const text of texts) {
      expect(text).not.toMatch(/[{}<>|=\[\]]|''|&[a-z]+;|&#\d+;/); // wiki or HTML markup
      expect(text).not.toMatch(gloss); // 효남(孝男), 무도[無蹈], 밖남산[外南山]
      expect(text).not.toMatch(/[-□�]/); // private-use glyphs, placeholders
      expect(text).not.toMatch(/[\u0000-\u0009\u000B-\u001F⁠]/); // control characters, a leaked word joiner
      expect(text).not.toMatch(/[ㄱ-ㅣ]/); // stray jamo (금시계's ㅡ typed as a dash)
      expect(text).not.toMatch(/《어린이(세상)?》/); // the serial citations ('《어린이》 3권 1호 (1925년 신년호).')
      // The modern editors' glosses.
      expect(text).not.toMatch(/\((?:재산|약 18\.4m|부립|부가|부무|물그릇|전쟁|동|돕는 것|표창식|사전|도덕|철봉|제자리걸음|세걸음|나무 장수|마을|시골|내의 끝쪽|지칠 대로 지쳐|인천 방면)[ ;)]/);
      expect(text).not.toMatch(/安昌南/);
    }
    // Hanja is left only in the examination question itself.
    const hanja = texts.filter((text) => new RegExp(`[${HANJA}]`, "u").test(text));
    expect(hanja).toHaveLength(1);
    expect(hanja[0]).toContain("문제를 보니까, 父泣 夫歌 婦舞 이러하였습니다.");
  });

  it("keeps the author's own asides", () => {
    const all = texts.join(" ");
    for (const aside of ["나미꼬(순자의 일본 이름)", "그 날(목요일)", "문지기(상호)", "다른 소녀(9살 한 사람, 11살 한 사람)", "진셍 호멘……."]) {
      expect(all).toContain(aside);
    }
  });

  it("restores what the transcription lost or mistyped (checked against the 공유마당 text)", () => {
    const all = texts.join(" ");
    for (const fixed of [
      "웅덩이가 있고, 깨끗한 샘물이 졸졸졸 솟아서 가득하게 고여 있는데, 그것을 보니까, 별안간",
      "그럽니다.” 하고, 꿈꾼 이야기를 자세히 하였습니다. 기러기는 그 말을 듣고,",
      "누나가 쓸쓸하지 않으냐?” 분명히",
      "나뭇짐을 지고",
      "더 깊이 날아가길래, 그냥 따라서 자꾸 좇아 들어갔었구려.",
      "기러기를 불렀습니다.",
      "갑자기 더 판이 어울려졌습니다.",
      "두더지 한 마리가 살고 있다네.",
      "한 동네에 전에 못 보던",
      "그를, 보고 비행가 비행가",
      "용감한 사람이 되란 말이다.",
      "누구든지 셔츠가 없으면, 추운 것을 둘째요,",
      "차라리 죽여나 주소서",
      "세 패인지 네 패인지 있습니다.”",
      "나올 것이 있어야지.” 하니까,",
      "경찰서로 끌려가기 전에",
      "밤마다 아침마다 남모르게",
      "창호는 소리치면서 벌떡 일어섰습니다.",
      // Keying slips in both transcriptions, and spaces typed inside words (often at a line or paragraph break).
      "겉 문패에 지나지 못하고",
      "오던 길을 도로 돌아설",
      "호각을 분 사람은 창호였습니다.",
      "전표가 달렸고 또",
      "정신이 아득한 것 같았습니다.",
      "우는 소리가 들렸습니다.",
      "잔심부름을 하는 급사",
      "효남이의 선생님을 찾아보고",
      "선생은 일변으로 놀라면서",
      "겨울도 겨울, 몹시도 추운 날이었다.",
      "김칠성 군을 위하여 꼭",
      "사람이란 놈들은",
      "봄도 다 가고 여름이",
      "늙은이들이 장기판",
      "오늘 아침에 서울을 떠나고",
      "순자 옆에 쓰러진 상호",
      "약 한 첩 살 돈이나마",
      "키가 60척 7촌이나",
      "“예, 아무 말 안 할 터입니다.”",
      "“여기 이 방이야요. 내가 갇혔던 방이야요.”",
      "누덕누덕 기운 궁둥이를 때리면서",
      "이게 웬일이겠습니까.",
      "조선 경성에 들렀을 때에",
      "지금은 아무래도 하는 수가",
      "지내는 터인데, 이제 순희의",
      "슬프게 날 뿐이었습니다.",
      "그 후에 잡히지 아니하고",
      "다들 멀찍이 나서서 둘러앉는다.",
      "야단맞는다……. 우리가",
      "않느냐……. 너는",
      "‘오오, 어머니!",
      "손등으로 ‘똑똑똑똑똑똑똑’",
      "꾀가 없는지라 ‘이제는",
      "네, 네, 안녕히",
      "눈물이 비 오듯 하였습니다.",
      // Periods typed for the comma before a quotation the sentence runs into.
      "듣더니 일시에, “에그머니!” 소리를 쳤습니다.",
      "구두 뒤축으로 차니까, ‘제꺽!’하고,",
      "버린 것인데, 거기에는",
      "좋을 듯해서, “그렇게 하자!” 하고,",
      // …and after a '-니까' or '-으나' clause the sentence goes on from.
      "그 이름을 보니까, 전수득, 바로 지금 부르러 왔던 그 급사 아이 이름입니다.",
      "우리는 먹고 잘 수 있으니까, 두 식구가 당장에",
      "도망이라도 해나갈까 하였으나, 순자는",
      // Dashes typed as hyphens, an em dash or the vowel ㅡ, and question marks typed after the closing mark.
      "캄캄한 밤 새로 두시─. 홀로",
      "옮겨 뛰는 재주─그거야말로",
      "‘오빠─오빠─’하고",
      "거침없이 뿡─ 하고 나왔습니다.",
      "축수하고 있거니─생각하고는,",
      "첫째 “자네 어디 갔다 오나?”",
      "어느 길로 끌고 오려나?”",
    ]) {
      expect(all).toContain(fixed);
    }
    expect(all).not.toMatch(/보니까\. 전수득|있으니까\. 두 식구가|하였으나\.|-|[”’][?!.,]/);
    expect(all).not.toMatch(/나느 그만|날아길래|들아갔었구려|돈산에|예그,|았다네|지다나디|농네|상를 물려|밤나다|경찰처|걸아가|문지가 단원|상초는|팬지|길다린|들러보면서|차리라|소님은|향햐여|외마다|무르던|강자지|때문을 나설|더울 쓸쓸/);
    expect(all).not.toMatch(/지나지 목하고|도록 돌아설|호각을 본|달려고 또|잔신부름|선생님의 찾아보고|선생을 일변|위하 여|사람이 란|다 가 고|늙은이 들이|서울 을|쓰러 진|첩살|습니다\.네/);
    expect(all).not.toMatch(/카가 60척|아무 날|방이이야요|구둥이|웬이겠|을 떼에|아무래도하는|터인데,이제|날뿐|그후에|서둘러앉|……\.[가-힣]|오오,어|손등으로‘|지라‘|네,네|오 듯|일시에\.|차니까\.|것인데\.|듯해서\./);
    // One typography throughout: curly quotation marks (the 공유마당 text's, also for 이상한 샘물 and 나비의 꿈), '……' and '─'.
    expect(all).not.toMatch(/["'‥—―]|·{2,}/);
    expect(all).not.toMatch(/ [,.](?![.…])/); // no stray space before a comma or period
  });

  it("keeps every passage whole: balanced quotations, a playable length, no repeats", () => {
    for (const text of texts) {
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      // ‘Thoughts’ are never cut either, even over paragraphs.
      expect(count(text, /‘/g), text).toBe(count(text, /’/g));
      // No passage opens on the quotative of the speech before it, or on the noun it qualifies.
      expect(text, text).not.toMatch(/^(?:하고|하며|하면서|하였습니다|라고|고 |는 |소리[가를와도]? |말을 |말씀|[가-힣]*할 (?:뿐|적|틈|때))/);
      expect(text.length).toBeGreaterThanOrEqual(24);
      expect(text.length).toBeLessThanOrEqual(390);
    }
    // 엉터리 병정's numbered questions and set answers are one sentence, in one passage. (Here and below a
    // passage the review may join to its neighbours is matched between passage ends or the joining space.)
    expect(texts.some((text) => /\d\.$/.test(text))).toBe(false);
    expect(texts).toContainEqual(expect.stringMatching(/(?:^| )시험 문제는, 1\. 네가 제일 좋아하는 게 무어냐\? 2\. .* 4는 적국의 간첩이올시다\. 하고 대답하여야 하는 것이었습니다\.(?: |$)/));
    // 상호's pencilled notes stay whole (ch. 29's with its lead-in and closing sentence), and 명환's flyer ends with its signature.
    expect(texts.some((text) => text.includes("순자야, 오늘 저녁 안으로 어떻게든지 틈을 타 나와서 중학동 354번지로 찾아오너라. 거기서 온종일 기다리마. 거기는 외삼촌이 계신 집이다. 상호."))).toBe(true);
    expect(
      texts.some((text) =>
        text.includes("연필로 급하게 참말 급하게, 나다. 상호다. 염려 말고 있거라. 오늘밤으로 기호 씨와 함께 구하러 오마! 이렇게 휘갈겨 써서는 읽어 볼 사이도 없이 손아귀에 웅크려 쥐고 다시 일어섰습니다."),
      ),
    ).toBe(true);
    // 효남's farewell (196 characters, over the speech limit) is one passage, with the sentence about his voice.
    expect(texts).toContainEqual(
      expect.stringMatching(/(?:^| )“아니다\. 말을 하면 안 된다\. .* 내가 가야 한다\. .* 무슨 탓이 있겠니…….” 효남이의 말끝은 울음이 섞이어서 떨렸습니다\.(?: |$)/),
    );
    expect(texts.some((text) => `${text} `.includes("꼭 그 집에서 물건을 사시기 바랍니다. ─ 동급생 안명환 "))).toBe(true);
    // Sentences the splitter would cut at an inner '!' or '?'.
    for (const sentence of [
      "한 이파리! 두 이파리! 훌쩍이면서",
      "눈물만 뚝!뚝! 떨어졌습니다.",
      "가난! 고생! 아아 창남이",
      "아니하였을까? 무슨 무서운 짐승에게",
      "첫째 어찌하여 문지기 놈이 자유로운 몸이 되었을까? 기호의 손에 묶이어 있을 그놈이 기호를 어떻게 해 놓고 들어왔을까 하는 궁금한 생각이요,",
      // …or at a '-는데.' that runs on into its reason (as printed in both texts).
      "8시! 8시! 지금 이러고 있는 동안에도 어린 순희가 또 무슨 고생을 당할는지 모르겠는데. 8시까지면 인제도 거의 세 시간은 기다려야 할 모양이니 앞이 캄캄한 것 같았습니다.",
    ]) {
      expect(texts.some((text) => text.includes(sentence)), sentence).toBe(true);
    }
    // A speech stays with the sentence that reports it, and a lead-in with the speeches its sentence runs through.
    for (const sentence of [
      "“여기다! 여기다! 이리 오너라.” 상호가 속살거렸습니다.",
      "“앗!” 상호의 입에서는 저절로 부르짖는 소리가 나왔습니다.",
      "“요놈아! 어서 이리 나오너라.” 귀신같이 호령하면서,",
      "“들키기 전에 얼른 나와야 할 터인데…….” 하도 무섭고 갑갑하여 상호는 또 중얼거렸습니다.",
      "“에그머니!” 겁쟁이 도적이 얼떨결에 놀라 소리를 쳤습니다.",
      "탐지하면 된다!’ 창호는 소리치면서 벌떡 일어섰습니다.",
      "죽여나 주소서…….’ 입 속으로 부르짖으며",
      "갚아야지…….” 혼자 중얼거리고 있을 때,",
      "사람들이 모여들면서, “아이구, 복사꽃이 어느 틈에 저렇게 활짝 피었나!” “아이구, 이게 웬 나비들이야!” “이제 아주 봄이 익었는걸!” 하고 기쁜 낯으로 이야기하면서 보고 들었습니다.",
      "서로 얼굴을 바라다보면서, “잠들은 모양이지?” “그런 모양일세. 내가 먼저 들어가 보지.” 하고 중얼거리더니,",
      "벌떡벌떡 일어서서, “에그머니, 에그머니.” “잡아라! 잡아라!” 떠들면서 이리저리 새를 쫓아다니기 시작하였습니다.",
      "흔들어 일으키고, “이애 효남아! 큰일났다. 지금 네 책상 서랍을 주인이 뒤져 보았단다.” 합니다.",
      "누구든지, “오냐! 염려 마라.",
      "하기도 하고, “아니다. 그놈은 불 속에다 넣어서 태워 죽여야 한다.” 하고, 제각기 야단들이었습니다.",
      "불쌍한 일도 많지…….” 이런 이야기를 주거니 받거니 하고 있었습니다.",
      "‘인제는 틀렸구나!’ 쭈뼛하여 가랑이를",
      "‘쿵쾅쾅 쿵쾅쾅!’ 안에서 듣기에",
      "자기 자리로 도로 돌아왔습니다. 와서는 기호의 넓적다리를",
      // …and a speech with the sentence that names its speaker after it (a whisper, an apology, a voice).
      "이상한 일이예요.” 소년과 소녀는 가늘고 힘없는 소리로 이렇게 수군거렸습니다.",
      "“앗, 이거 실례하였습니다.” 앉았던 손님이 벌떡 일어나더니 사과의 말을 하면서",
      "아직 못 되었니?” 수득이 어머니의 근심스런 소리가 그 옆을",
      "슬프게 울었는지 모릅니다. “상천아, 울지 마라.",
      "실컨 울자…….” 언니의 말 소리도 울음에 떨리면서",
    ]) {
      expect(texts.some((text) => text.includes(sentence)), sentence).toBe(true);
    }
    // No passage opens on a sentence that reports the speech or thought closing the passage before it,
    // or on the speaker's voice ('수득이 어머니의 근심스런 소리가 …', '효남이의 말끝은 …').
    const SPEECH_VERB =
      /속살거|중얼거|수군거|소곤거|부르짖|소리치|소리쳐|소리쳤|소리를 쳤|호령하|호령했|(?<![가-힣])(?:물었|부르며|부르면서|불렀|외치|외쳤|말을 하면서|말을 하며)/;
    const VOICE = /^(?:[가-힣]+ ){0,2}[가-힣]+의 (?:[가-힣]+ )?(?:말 ?소리|소리|말끝)[가-힣]? /;
    book.passages.forEach(([section, , text], i) => {
      const previous = book.passages[i - 1];
      if (!previous || previous[0] !== section || !/[”’]$/.test(previous[2]) || /^[“‘]|^(?:그러나|그래도|그리고|그러니까|그래서|그런데|그때|이렇게|이런|이 )/.test(text)) return;
      expect(VOICE.test(text), text).toBe(false);
      const first = /^.*?[.!?…]+[”’]*(?= |$)/.exec(text)?.[0] ?? text;
      const verb = SPEECH_VERB.exec(first);
      // A verb with its own indirect quotation answers the speech instead ('일동은 … 어서 가자고 소리쳤습니다.').
      expect(verb !== null && verb.index < 40 && !/[가-힣](?:자|라|냐|다)고 $/.test(first.slice(0, verb.index)), text).toBe(false);
    });
    // No chapter ends on a scrap: a section's last passage under 40 characters joins the one before it.
    book.passages.forEach(([section, , text], i) => {
      if (book.passages[i + 1]?.[0] !== section) expect(text.length, text).toBeGreaterThanOrEqual(40);
    });
    expect(new Set(texts).size).toBe(texts.length);
  });
});

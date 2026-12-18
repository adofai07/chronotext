// 제헌국회 헌법 제정 회의록 (scripts/works/ko/constituent-assembly-1948.mjs): checks the built book file
// directly (public/books/constituent-assembly-1948.json), so it runs before the work is in the catalog,
// and compares it with the module's own reading of the vendored HWP files. Rebuild with
//   node scripts/build-books.mjs --only=constituent-assembly-1948 --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork, WorkCredit } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/constituent-assembly-1948.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
// The boundary review may merge neighbouring passages of a sitting up to 488 characters, joining them as the
// cut parted them: with a line break where a turn or a line starts, with a space inside a line. `all` joins
// passages with a line break, so a check on it holds however many are merged unless it spans a cut inside a
// line. The checks hold before and after the review (checked against simulated merges from none to all).
const all = texts.join("\n");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** The passages of section `index`, in order. */
const sectionTexts = (index: number) => book.passages.filter(([section]) => section === index).map(([, , text]) => text);

type Sitting = { n: number; month: number; day: number };
type Part = { n: number; from?: string; until?: string };
type Module = {
  default: { id: string; title: string; englishTitle: string; language: string; author: string; category: string; yearLabel: string; description: string; credit: WorkCredit; joiner: string };
  SITTINGS: Sitting[];
  BOOKS: { title: string; parts: Part[] }[];
  label: (s: Sitting) => string;
  readSitting: (s: Sitting) => Uint8Array;
  sittingLines: (s: Sitting, bytes: Uint8Array) => string[];
  partLines: (lines: string[], part: Part) => string[];
  parseTurns: (lines: string[]) => { label?: string; lines: string[] }[];
};
const loadModule = async () => (await import(/* @vite-ignore */ new URL("../../../scripts/works/ko/constituent-assembly-1948.mjs", import.meta.url).href)) as Module;

const BOOKS = ["개원", "헌법안 제1독회", "헌법안 제2독회", "헌법안 제3독회", "정부 수립"];
/** One section per sitting; 제27차 (7.7) is cut between the second and third readings. */
const SECTIONS: [number, string][] = [
  [0, "제1차 (5월 31일)"],
  [1, "제17차 (6월 23일)"], [1, "제18차 (6월 26일)"], [1, "제19차 (6월 28일)"], [1, "제20차 (6월 29일)"], [1, "제21차 (6월 30일)"],
  [2, "제22차 (7월 1일)"], [2, "제23차 (7월 2일)"], [2, "제24차 (7월 3일)"], [2, "제25차 (7월 5일)"], [2, "제26차 (7월 6일)"], [2, "제27차 (7월 7일)"],
  [3, "제27차 (7월 7일)"], [3, "제28차 (7월 12일)"],
  [4, "제33차 (7월 20일)"], [4, "제34차 (7월 24일)"],
];
/** Each sitting's recorded opening and closing time, in the order of SECTIONS (제27차's two parts as one). */
const TIMES = [
  ["(상오 10시20분 개의)", "(하오 1시20분 휴회)"],
  ["(상오 10시 개의)", "(하오 12시10분 산회)"], ["(상오 10시 개의)", "(하오 5시 산회)"], ["(상오 10시 개의)", "(하오 5시 산회)"],
  ["(상오 10시 개의)", "(하오 5시 산회)"], ["(상오 10시 개의)", "(하오 4시 산회)"], ["(상오 10시5분 개의)", "(하오 5시 산회)"],
  ["(상오 10시5분 개의)", "(하오 5시5분 산회)"], ["(상오 10시 개의)", "(하오 4시20분 산회)"], ["(상오 10시 개의)", "(하오 4시55분 산회)"],
  ["(상오 10시 개의)", "(하오 6시50분 산회)"], ["(상오 10시5분 개의)", "(하오 3시37분 산회)"], ["(상오 10시 개의)", "(하오 0시35분 산회)"],
  ["(상오 10시 개의)", "(하오 4시23분 산회)"], ["(상오 10시15분 개의)", "(상오 11시15분 산회)"],
];
/** The speaker labels as the edition prints them, after ○ (김 식: the print left a character blank). */
const LABEL = /^○(?:[가-힣]{2,4} 의원|김 식 의원|오세창씨|(?:임시의장|의장|부의장|사무총장|의사국장|사무국장|전문위원|기초위원|대통령|부통령|국회선거위원장|국회선거위원회사무총장) [가-힣]{2,4})(?: |$)/;
const HANJA = /[㐀-䶿一-鿿豈-﫿]/u;
const COMPLETE = /(?:[.!?…—―;:。！？；：]|\])[\s'"’”」』〉》)\]*_]*$/;
const SIGN_OFF = /,[’”"]?$/;
/** Where the text proper is compared: no spaces or line breaks, and no 「」 (groupProse closes and reopens long quotations). */
const letters = (text: string) => text.replace(/[\s「」]/g, "");

describe("제헌국회 헌법 제정 회의록 (constituent-assembly-1948)", () => {
  it("is five books by stage, one section per sitting", () => {
    expect(book.id).toBe("constituent-assembly-1948");
    expect(book.books).toEqual(BOOKS);
    expect(book.sections).toEqual(SECTIONS);
    // 4,286 before the review; merging every boundary it may merge would leave 1,819.
    expect(book.passages.length).toBeGreaterThan(1750);
    expect(book.passages.length).toBeLessThan(4500);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(SECTIONS.length - 1);
  });

  it("gives its metadata in Korean and credits its source", async () => {
    const work = (await loadModule()).default;
    expect(work.id).toBe("constituent-assembly-1948");
    expect(work.language).toBe("ko");
    expect(work.title).toBe("제헌국회 헌법 제정 회의록");
    expect(work.englishTitle).toBe("Minutes of the Constituent National Assembly: Making the 1948 Constitution");
    expect(work.author).toBe("제헌국회");
    expect(work.category).toBe("history-documents");
    expect(work.yearLabel).toBe("1948");
    expect(work.description).toBe("1948년 제헌국회의 개원부터 헌법안의 세 차례 독회와 통과, 초대 대통령 선출과 취임식까지 열다섯 차례 본회의의 회의록(국회사무처 한글본).");
    expect(work.credit).toEqual({ text: "국회회의록(국회사무처), 공공누리 제1유형", url: "https://record.assembly.go.kr" });
    // Turns stay on lines of their own when the build joins two passages.
    expect(work.joiner).toBe("\n");
    for (const text of [work.title, work.author, work.yearLabel, work.description, work.credit.text, ...book.books, ...book.sections.map(([, label]) => label)]) {
      expect(text).not.toMatch(/[A-Za-z]/);
    }
  });

  it("keeps every word of each sitting's record, in order", async () => {
    // The module's reading of the vendored HWP (cover, headings, manuscripts and song left out), turn by
    // turn, against the built passages of the same part.
    const module = await loadModule();
    let section = 0;
    for (const [b, { parts }] of module.BOOKS.entries()) {
      for (const part of parts) {
        const sitting = module.SITTINGS.find((s) => s.n === part.n)!;
        expect(book.sections[section]).toEqual([b, module.label(sitting)]);
        const lines = module.partLines(module.sittingLines(sitting, module.readSitting(sitting)), part);
        const expected = module.parseTurns(lines).flatMap((turn) => turn.lines).join("");
        expect(letters(sectionTexts(section).join("")), module.label(sitting)).toBe(letters(expected));
        section++;
      }
    }
    expect(section).toBe(SECTIONS.length);
  });

  it("opens each sitting on its recorded opening and closes it on its closing", () => {
    const sittings = SECTIONS.map((_, i) => sectionTexts(i));
    // 제27차's two parts, one in each reading's book, are one sitting.
    const merged = [...sittings.slice(0, 11), [...sittings[11], ...sittings[12]], ...sittings.slice(13)];
    merged.forEach((passages, i) => {
      expect(passages[0].split("\n")[0], SECTIONS[i][1]).toBe(TIMES[i][0]);
      expect(passages.at(-1)!.split("\n").at(-1), SECTIONS[i][1]).toBe(TIMES[i][1]);
    });
    // The first passage, or the first of a run the review joined.
    expect(
      `${texts[0]}\n`.startsWith(
        "(상오 10시20분 개의)\n○국회선거위원회사무총장 전규홍 지금부터 국회 제1차 회의를 시작합니다.\n(애국가 봉창)\n(국기에 향하야 경례)\n(순국선열을 위하야 묵념)\n○국회선거위원회사무총장 전규홍 잠간 보고해 드리겠습니다.\n",
      ),
    ).toBe(true);
    expect(texts.at(-1)!.endsWith("이것을 선포해 드리니까 그리 아시고 이로서 폐회합니다.\n(상오 11시15분 산회)")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("cuts 제27차 where the third reading opens", () => {
    expect(`\n${sectionTexts(11).at(-1)}`.endsWith("\n○의장 이승만 또 무슨 얘기하시겠어요……. 말씀하세요.")).toBe(true);
    expect(sectionTexts(12)[0]).toMatch(/^○이윤영 의원 우리가 헌법 초안이 상정된 후 2주일에 걸쳐서 열의있는 토의를 하고 오전까지에 제2 독회를 종료한/);
    expect(all).not.toMatch(/헌법안\(제[123]독회\)|§/);
  });

  it("puts every turn on a line of its own, labelled as the edition prints it", () => {
    const lines = texts.flatMap((text) => text.split("\n"));
    const turns = lines.filter((line) => line.startsWith("○"));
    expect(turns).toHaveLength(2149);
    for (const line of turns) expect(line, line.slice(0, 40)).toMatch(LABEL);
    // ○ appears nowhere else, and the edition's oversized ◯ nowhere.
    expect(count(all, /○/g)).toBe(turns.length);
    expect(all).not.toContain("◯");
    for (const text of texts) expect(text, text.slice(0, 40)).not.toMatch(/^\n|\n$|\n\n| \n|\n | {2}/);
    // A turn opens a line; a passage cut after its first sentence goes on after a space where the review joins the next.
    expect(passageWith("○부의장 김동원 제17차 회의 개회하겠읍니다.")).toMatch(/(?:^|\n)○부의장 김동원 제17차 회의 개회하겠읍니다\.(?: |$)/);
    passageWith("○김 식 의원 제2장 8조의 「모든 국민은 법률 앞에 평등하며");
    passageWith("○의장 이승만 이의없으면 이 조문을 접수합니다.");
    passageWith("○국회선거위원회사무총장 전규홍 지금부터 국회 제1차 회의를 시작합니다.");
    passageWith("○오세창씨\n(등단)\n(박수)\n대한민국 초대 대통령의 취임식은");
    // A label never ends a passage on its own.
    expect(texts.filter((text) => LABEL.test(text.split("\n").at(-1)!) && /^○[^ ]+(?: [^ ]+)?$/.test(text.split("\n").at(-1)!))).toEqual([]);
  });

  it("keeps the stage directions, the stenographers' notes and the documents read out", () => {
    expect(count(all, /\(거수표결\)/g)).toBeGreaterThan(100);
    expect(count(all, /\(박수\)/g)).toBeGreaterThan(30);
    passageWith("제가 들은 말씀은(이하 중복되므로 약, 전 발언 요지)");
    passageWith("(부의장, 속기사 불러 제24차 속기록 참조함)");
    passageWith("(득표 기입 개시 도중 「서재필」이라고 창표됨)");
    passageWith("이승만 의원 180, 김구 씨 13, 안재홍 씨 2, 무효 하나, 계 196, 꼭 마졌습니다.");
    // The draft constitution as read in the first reading, its articles on lines of their own.
    passageWith("제1장 총강\n제1조 대한민국은 민주공화국이다.\n제2조 대한민국의 주권은 국민에게 있고 모든 권력은 국민으로부터 발한다.");
    // The 1948 oath, and the signature lines of the addresses read into the record.
    passageWith("○대통령 이승만 나 이승만은 국헌을 준수하며 국민의 복리를 증진하며 국가를 보위하여 대통령의 직무를 성실히 수행할 것을 국민과 하나님 앞에 엄숙히 선서한다.");
    passageWith("대한민국 30년7월24일\n대한민국 부통령 이시영\n(일동 박수)");
    // A list read out keeps its items on lines, the period of an item number no sentence end.
    passageWith("二. 집회한 의원은 당선증서를 사무처에 제시하고 의원등록부에 서명 등록할 것\n三. 집회한 의원이");
    // An item's number stays with its item, at a line's start or inside a line.
    passageWith("-. 성명 류성갑\n-. 입후보시 소속 정당 단민당");
    passageWith("참고 1. 도별, 2. 추첨」\n○배헌 의원");
    // The edition's one line break inside a sentence is joined (ERRATA).
    passageWith("권리까지 제한하자는 이 때에 우리로서는");
  });

  it("leaves out the unspoken manuscripts, the inauguration song, the edition's notes and headings", () => {
    for (const absent of [
      "미발언",
      "단원제는 불란서 대혁명", // 서순영's manuscript
      "대한 국호에 찬성하는 이유", // 장병만's
      "존경하는 국회의원 동지 여러분", // 조봉암's
      "4. 대통령제, 내각제", // the rest of 서상일's turn
      "대통령 취임 축하가",
      "성스럽다 대통령 취임의 날",
      "박종화",
      "또는 기록원",
      "1. 헌법기초위원회의보고및헌법안",
      "제1회－제",
      "國會",
    ]) {
      expect(all, absent).not.toContain(absent);
    }
    // What was spoken around them stays.
    passageWith("본 의원이 시간제한상 발언치 못한 부분을 서면으로 게재하겠읍니다.");
    passageWith("송봉해 의원을 말씀하시기를 말씀할 것은 속기록에 보내겠다고 말씀합니다.");
    passageWith("(합창 예술대학합창단)\n○사무총장 전규홍 지금은 축사가 있겠읍니다.");
    // The article that followed the edition's note stays, in the turn before it, on the next line.
    expect(all).toContain("○의장 이승만 24조 이의가 없으면 그대로 접수합니다.\n「제25조 모든 국민은 법률에 정하는 바에 의하야 공무를 담임할 권리가 있다.」");
  });

  it("normalises the marks and keeps every quotation whole", () => {
    expect(all).not.toMatch(/[｢｣․]/);
    expect(all).toContain("3·1운동");
    for (const text of texts) {
      expect(count(text, /「/g), text.slice(0, 60)).toBe(count(text, /」/g));
      expect(count(text, /“/g), text.slice(0, 60)).toBe(count(text, /”/g));
      expect(text).not.toMatch(/[\u0000-\u0009\u000B-\u001F-�]/);
    }
    // Quotations whose other mark the edition dropped (ERRATA).
    passageWith("본 헌법 제3조에 「대한민국의 국민되는 요건은 법률로써 정한다.」");
    passageWith("(「아니에요.」 하는 이 있음)");
    passageWith("김병회 의원께서 「「비상사태」라는 것은 실례를 들면 무엇이냐 또 그것을 누가 인정하느냐」그것까지");
  });

  it("strips the edition's Hanja glosses, but for the characters under discussion", () => {
    const withHanja = texts.filter((text) => HANJA.test(text));
    // Bare Hanja numerals number the rules read out in 제1차 ('一. 국회의원은 …', '「二. 집회한 …').
    const numerals = (text: string) => text.replace(/(?<=^|\n|「)[一二三四五六七八九十]{1,3}\. /g, "");
    // (In reading order, over the passages that hold them, which the review may join.)
    expect(withHanja.filter((text) => HANJA.test(numerals(text))).map((text) => text.match(new RegExp(HANJA.source, "gu"))!.join("")).join("")).toBe("太連連連延連");
    passageWith("저 생각에는 역시 콩태(太)자, 즉 의미가 태양이지마는");
    passageWith("○류성갑 의원 연(連)자가 이 연(連)자가 아닌 것 같읍니다.");
    passageWith("이 모든 간난한 문제를 앞에 놓은 우리들은"); // 간난(艱難)
  });

  it("shows the characters the record could not read as □", () => {
    expect(texts.filter((text) => text.includes("□")).map((text) => text.match(/\S*□+\S*/g)!.join(" "))).toEqual(["□곳", "□□하기로", "□□하고서", "□", "□□□"]);
  });

  it("ends passages on a sentence, but for the closing records and one list too long for a card", () => {
    const open = texts.filter((text) => !COMPLETE.test(text) && !SIGN_OFF.test(text)).map((text) => text.split("\n").at(-1)!);
    const closings = TIMES.map(([, closing]) => closing);
    expect(open.filter((line) => closings.includes(line))).toHaveLength(15);
    // The rules for the opening sitting, read out in 제1차, run on for over 1,000 characters unpunctuated: their
    // second half ends on its last item, as the turn after it does not fit on its card (nor may a merge join them).
    expect(open.filter((line) => !closings.includes(line))).toEqual(["十一. 폐회"]);
    expect(`${all}\n`).toContain("\n각 위원회에는 전문지식을 가진 직원(차를 전문위원이라 칭함)과 녹사(서기)를 둘 것\n");
    // Sentences too long for a passage are cut after a clause's comma: 2 passages before the review, which
    // may join the next to one, with a space (the line goes on); the 13 lines that end on a comma stay.
    const commaCuts = texts.filter((text) => /,$/.test(text)).length;
    expect(commaCuts).toBeLessThanOrEqual(2);
    expect(count(`${all}\n`, /,\n/g)).toBe(13 + commaCuts);
    expect(passageWith("민족의 단결을 공고히 하며,")).toMatch(/민족의 단결을 공고히 하며,(?: |$)/);
    expect(passageWith("민족의 단결을 공고히 하며,")).toMatch(/(?:^|\n)○조헌영 의원 \(낭독\)\n목차\n전문\n제1장 총강/);
  });

  it("is sized for cards, only the list read out in 제1차 running past 488 characters", () => {
    const lengths = texts.map((text) => text.length).sort((a, b) => a - b);
    expect(lengths[0]).toBeGreaterThanOrEqual(20);
    expect(lengths.at(-1)).toBeLessThanOrEqual(675);
    expect(lengths[Math.floor(lengths.length / 2)]).toBeGreaterThan(150);
    // The two halves of the rules of 제1차.
    const long = texts.filter((text) => text.length > 488);
    expect(long.map((text) => text.split("\n")[0])).toEqual(["一. 국회구성과국회준칙에관한결의(안)", "만일 과반수를 얻은 자가 없으면 다점자 순위로 1인을 선정하여 결선투표를 행할 것"]);
    expect(new Set(texts).size).toBe(texts.length);
  });
});

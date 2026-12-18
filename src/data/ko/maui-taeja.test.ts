// 마의태자 (The Hemp-Clad Crown Prince), 이광수: checks the built book file directly
// (public/books/maui-taeja.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=maui-taeja --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/maui-taeja.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/ko/maui-taeja.mjs", import.meta.url), "utf8");
const meta = (key: string) => source.match(new RegExp(`^  ${key}: "([^"]*)",$`, "m"))?.[1];
const texts = book.passages.map(([, , text]) => text);
// The boundary review may merge neighbouring passages of a chapter, joining them with a space (so `all`
// reads the same), up to 488 characters; the checks hold before and after it (checked against simulated
// merges from none to all).
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;

/** The 17 chapter titles of the Wikisource table of contents; 1–12 are 上篇 (상편), 13–17 下篇 (하편). */
const CHAPTERS = [
  "허두",
  "국상",
  "아버지",
  "수리재",
  "원수",
  "태백산",
  "백의 국선",
  "징조",
  "풍운",
  "사랑과 원수",
  "객사",
  "배반",
  "의는 죽는다",
  "사랑은 섧다",
  "포석정", // '포석정(鮑石亭)' on the page; the gloss goes, as in the text
  "오호 경순",
  "마의태자",
];
const HANJA = "\\u3400-\\u4DBF\\u4E00-\\u9FFF\\uF900-\\uFAFF";

describe("마의태자 (maui-taeja)", () => {
  it("is one book, 마의태자", () => {
    expect(book.id).toBe("maui-taeja");
    expect(book.books).toEqual(["마의태자"]);
    // 2,400 before the review; merging every boundary it may merge would leave 933.
    expect(book.passages.length).toBeGreaterThan(900);
    expect(book.passages.length).toBeLessThan(2500);
  });

  it("has Korean metadata, with the English title kept only for search", () => {
    expect(meta("title")).toBe("마의태자");
    expect(meta("englishTitle")).toBe("The Hemp-Clad Crown Prince");
    expect(meta("author")).toBe("이광수");
    expect(meta("yearLabel")).toBe("1926–1927");
    expect(meta("description")).toBe(
      "버림받은 왕자 궁예의 흥망에서 고려에 항복하기를 거부하고 베옷 차림으로 금강산에 든 마지막 태자까지, 신라의 몰락을 그린 역사 소설.",
    );
    for (const text of [meta("title"), meta("author"), meta("yearLabel"), meta("description"), ...book.books, ...book.sections.map(([, label]) => label)]) {
      expect(text, text).not.toMatch(/[A-Za-z]/);
    }
  });

  it("keeps each quotative with the speech it finishes", () => {
    // Each speech is its own line in the source and the next line finishes the sentence ('하고 …').
    const continuation = /^(?:하(?:고|였|시|는|여|며|면|던|니|지|다가|게)[가-힣]*(?![가-힣])|한(?:다|즉)?[ .,]|할 |함이었다|이라는|라고|고 |[을를는] )/;
    // Under 0.2% of the 2,400 cards before the review, which only takes openings away: 3, none a quotative of a speech.
    const opening = texts.filter((text) => continuation.test(text));
    expect(opening.length).toBeLessThanOrEqual(3);
    for (const joined of [
      "국사는 들어오는 길로 연해 합장하여, 『나무아미타불.』을 불렀다.",
      "『나는 여기서 왕건을 만나서 할 말이 있다.』는 궁예왕의 말은",
      "『幽輩足以亡國嗚呼 蒼天安得其人.』이라는 글을 써 놓고는",
      "『못 오지요.』 하고 미륵은 국선을 바라보았다.",
      "하지 아니하였느냐? 〈생각하면",
      "활 줄을 한번 튀겨 통! 하고 울 때에",
    ]) {
      expect(all.includes(joined), joined).toBe(true);
    }
  });

  it("keeps the longest sentences whole, and drops a left-out speech's lead-in and end", () => {
    expect(all.includes("엄벌할 것을 말하였다. 이리하여 큰 역사가 시작되었다.")).toBe(true); // a short scene end
    // Every sentence fits on a card (488 characters), the longest of them some 430 to 450 characters each.
    expect(texts.filter((text) => text.length > 488)).toEqual([]);
    for (const [start, end] of [
      ["노승은 여러 말을 하던 끝에, 『이 산중에 무슨 아뢸 만한 일이", "저 밝은대 꼭대기에 섰는 양이 보이나이다.』"], // the hermits, ch17
      ["맹공은 세 번 머리를 조아리며, 『아뢰옵기 황송하오나", "궁예를 막게 하시옵소서 하고 아뢰오.』"],
      // ch10: one sentence of 443 characters whose lead-in ('…손이 발이 되도록,') stays with its speech.
      ["손이 발이 되도록, 『먹은 것은 다 토해 놓을 것이니", "팔다리가 비비 꼬여 나둥그러지기도 하였다."],
    ]) {
      expect(texts.some((text) => text.includes(start) && text.indexOf(end, text.indexOf(start)) > 0), start).toBe(true);
    }
    // ch13: the second faction's speech has a lost syllable, so its lead-in and its last sentence
    // (which the next card would open with, as if the first faction said it) go too.
    expect(all.includes("이렇게 주장하였다")).toBe(false);
    expect(all.includes("이이제이의 묘책이 아닌가")).toBe(false); // 김충's later speech has '이이제이의 묘책인 것도'
    expect(all.includes("또 위응이 평소부터 진헌의 편이었던 까닭이다. 두 편이 서로 논쟁하는 동안에")).toBe(true);
    // ch10: the king's speech with lost words ('———평할 …잇은 물러간다') is left out between its neighbours.
    expect(all.includes("평할 때에 국록을")).toBe(false);
    expect(all.includes("그 말이 옳은 말이로고.』 모든 신하들은 갑자기 무슨 벼락이")).toBe(true);
  });

  it("puts a lead-in with its speech and leaves no fragment cards", () => {
    expect(Math.min(...texts.map((text) => text.length))).toBeGreaterThanOrEqual(40);
    for (const joined of [
      "원종은 그래도 정성으로 궁예더러 잠시 몸을 피하기를 권하였다 ———— 『여기서 북으로 백리를",
      "받지 말자고 주장하는 파의 말은 이러하였다 ———— 『첫째 왕건은",
      "『땅딸보 땅달보 배통만 커서, 삼만 명 녹미를 다 삼킨다. 네 땅딸보 배통이 왜 자리 큰가, 삼만 명 군사가 들어 있다네.』 이러한 동욧거리가 되는 터이다.",
      "마침내 왕건이 서울을 떠날 날이 왔다. 그날은 삼월에도 삼질날 제비들이 오는 날이었다.",
    ]) {
      expect(all.includes(joined), joined).toBe(true);
    }
    // Only a sentence too long to join even up to 578 still ends in a lead-in ('…뜻을 말하고,' + its speech).
    expect(texts.filter((text) => /(?:,|:|[—―]+)$/.test(text)).length).toBeLessThanOrEqual(1);
  });

  it("ends a card with its paragraph instead of opening the next card with the paragraph's last words", () => {
    // `end` is whole on one card, and `next` follows it (on the next card, or after the space where the review
    // joined the two).
    const endsBefore = (end: string, next: string) => texts.some((text) => text.includes(end)) && all.includes(`${end} ${next}`);
    // '…흙 속으로 깊이 흘러 들어 갔다. 뜻없이 깊이깊이.' / '만세문이 열린 모양이다.' (a new paragraph)
    expect(endsBefore("흙 속으로 깊이 흘러 들어 갔다. 뜻없이 깊이깊이.", "만세문이 열린 모양이다.")).toBe(true);
    // A long speech's last words stay with it rather than reopening on the next card.
    expect(endsBefore("누구나 살기를 원하는 자는 가라! 나를 홀로 이곳에 있게 하라.』 하였다.", "궁녀들은 네 구석에 있는 초에 불을 켰다.")).toBe(true);
    expect(endsBefore("만나지 말라. 해를 받을까 두려워하라.』 하였다.", "공주는 노염을 발하는 듯이")).toBe(true);
    expect(endsBefore("못하리이다. 못하리이다.』 하고 피눈물을 뿌렸다.", "태자가 옥좌 앞에 나서는 무서운 양을")).toBe(true);
    // Not onto a card that is left out: '그는 마치 천하사에 …' follows a paragraph with a lost syllable.
    expect(texts.some((text) => ` ${text}`.includes(" 그는 마치 천하사에 대하여서는 야심이 없는 것 같았다. 이것을 보고"))).toBe(true);
    // The chunker splits after an inner speech's closing mark when no quotative follows.
    expect(endsBefore("〈왕! 왕은 다 무엇인고?〉", "생각하면 왕이 된 뒤에 궁예는 낙을 본 것이 없었다.")).toBe(true);
  });

  it("has the 17 chapters in their two parts, in order", () => {
    expect(book.sections).toEqual(CHAPTERS.map((title, i) => [0, `${i < 12 ? "상편" : "하편"} 제${i + 1}장 ${title}`]));
    expect(book.sections[0][1]).toBe("상편 제1장 허두");
    expect(book.sections[12][1]).toBe("하편 제13장 의는 죽는다");
    expect(book.sections[16][1]).toBe("하편 제17장 마의태자");
    for (const [, label] of book.sections) expect(label).toMatch(/^(?:상편|하편) 제(?:[1-9]|1[0-7])장 [가-힣]+(?: [가-힣]+)*$/);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(16);
  });

  it("opens with the old men at 황룡사 and closes at the crown prince's tomb", () => {
    expect(
      texts[0].startsWith(
        "『허, 오늘도 비가 아니 올 모양인걸.』 신라 서울 황룡사 절 담 모퉁이 홰나무 그늘에는 노인 사오인이 모여 앉았다. 그중에 한 노인이 까만 안개 속으로 보이는 빨간 해를 보며 이렇게 한탄한 것이다.",
      ),
    ).toBe(true);
    expect(
      texts.at(-1)!.endsWith(
        "삼성동에는 지금도 태자의 무덤이 있어 해마다 산 뫼 타는 사람들이 정성으로 벌초를 하고 「벙어리 처사」있던 곳을 웃대궐 터 아랫대궐 터라 하여 지금도 지나가는 사람들의 눈물을 자아낸다.",
      ),
    ).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(all).not.toMatch(/東亞日報|所載|一九二六/); // the colophon
  });

  it("leaves out markup, Hanja glosses, lost syllables and placeholders", () => {
    const gloss = new RegExp(`[\\uAC00-\\uD7A3] ?[(（〔［\\[][${HANJA}·,、 ]+[)）〕］\\]]`, "u");
    for (const text of texts) {
      expect(text).not.toMatch(/[{}<>|\[\]#*_]|''|&[a-z]+;|&#\d+;/); // wiki or HTML markup; ASCII <…> became 〈…〉
      expect(text).not.toMatch(gloss); // 황룡사(皇龍寺), 김봉휴(金封休)
      expect(text).not.toMatch(/[-□〇�]/); // private-use glyphs (lost syllables), placeholders
      expect(text).not.toMatch(/[\u0000-\u001F]/); // a leaked scene-break or held-space token
      expect(text).not.toMatch(/[ㄱ-ㆎ]/); // stray jamo ('ㅓ떤', '보인,ㄴ', 'ㅡ' for a dash)
      expect(text).not.toMatch(/ [.,!?]|× ×|x xx x|[가-힣][;/]/); // displaced marks, typed scene breaks, keyboard slips
    }
    // Hanja is left only where the author printed it: the Classical Chinese lines and letters the
    // characters write or quote, and two asides (親弓攘薽=…, 達之火 … 大邱).
    const hanja = texts.filter((text) => new RegExp(`[${HANJA}]`, "u").test(text));
    expect(hanja.length).toBeLessThanOrEqual(14);
    for (const line of ["主失遺, 孤隱身伊", "『弓裔將軍幕下』", "『王事急王事急 (나라 일이 급하다. 나라 일이 급하다.)』", "皇天無語伯蒼蒼", "달구벌(達之火"]) {
      expect(all.includes(line), line).toBe(true);
    }
  });

  it("keeps every quotation balanced within a passage", () => {
    for (const text of texts) {
      expect(count(text, /『/g)).toBe(count(text, /』/g));
      expect(count(text, /「/g)).toBe(count(text, /」/g));
      expect(count(text, /〈/g)).toBe(count(text, /〉/g));
    }
    expect(count(all, /〈/g)).toBeGreaterThan(30); // the inner-speech marks, as 〈…〉
  });

  it("puts back the displaced punctuation and opening quotes", () => {
    for (const fixed of [
      "대궐로 들어간다. 노인들과 길가에 있던 백성들은",
      "무서움이 많았다. 용덕왕자의 무서운 살",
      "뛰어 들어와, 『마마, 마마, 지금 용덕아기를 죽이러 옵니다.",
      "『오, 이놈! 평생이 네 세상인 줄만 알았더냐?",
      "『작은솔아, 고맙다. 네 신세는 꼭 갚으마.",
      "무릎을 꿇며, 『동궁마마! 동궁마마!",
      "『예, 남교 유렴 시중 댁 아가씨의 몸종이란 말씀이요",
      "시랑 김봉휴였다. 왕건이 서울에 와 있는",
    ]) {
      expect(all.includes(fixed), fixed).toBe(true);
    }
    expect(all).not.toMatch(/『 [,.!?]|[가-힣] 『 /);
  });

  it("removes the typed-twice lines but keeps the author's own repetitions", () => {
    for (const twice of [
      "원망스러운 듯 하고 부른다",
      "참새 한 마리가 대관들은",
      "그는 몸에 비수를 품고 있었다. 그는 몸에 비수를",
      "난희가 먹을 같다 말고",
      "간하여 천명었다",
      "둘째 모책이요, 낙랑 공주를 신라로 데리고 온 것은 둘째 모책이요",
      "시월을 시켜 문 계하에 내려",
      "왕은 궁녀들은",
      "다시 강 너덕으로",
    ]) {
      expect(all.includes(twice), twice).toBe(false);
    }
    expect(count(all, /진헌은 다시 진호의 죽은데 대하여 사신에게 물었다/g)).toBe(1);
    expect(count(all, /오늘은 특별히 나오시게 한 것이라고요/g)).toBe(1);
    expect(all.includes("말머리를 돌려 다시 강 언덕으로 달려 왔다.")).toBe(true);
    expect(all.includes("이 원수를 갚고야 말아요! 이 원수를 갚고야 말아요!")).toBe(true);
    expect(all.includes("王事急王事急")).toBe(true);
  });

  it("fixes the stray jamo and keyboard slips", () => {
    for (const fixed of ["그 중 어떤 아이들은", "위홍의 무덤이라고 하였고", "궁예는 마침내 더", "성을 버린 죄는", "윤음을 내리시었다", "양길에게 보이는 것이", "『나를 붙들지 마라.", "퇴락하는 대신에"]) {
      expect(all.includes(fixed), fixed).toBe(true);
    }
  });

  it("fixes the whole-syllable slips and split words that the context confirms", () => {
    for (const fixed of [
      "그러나 왕은 아까 나물 캐던 처녀의 모양만",
      "노래하던 처녀 열 명을 왕의 앞에 불러 세우고 그날 밤 왕을 모실 처녀를",
      "세 번 머리를 조아리며",
      "왕이 자는 줄만 알고 소리 안 나게 가만히 일어나 활을 손에 잡는다",
      "진헌이 몸소 일대 병마를 거느리고 남별궁에 다다랐다",
      "밤에 금필은 살아 남은 군사들을 앞에 세우고 이렇게 말하였다.",
      "선종·소허 두 사람의",
      "마치 돌 틈에 떨어진 야광주 모양으로",
      "어느 임 따라 가리 한 몸을 둘에 내 두 임 다 따를까. 우리나 마누라 두 임 다 따라 가도",
      "신라의 아름다운 총각과 색시들의 가슴에서도",
      "큰 뜻에 좀이 먹었도다! 큰 뜻에 좀이 먹었도다!",
      "살아 돌아 올는지 죽어 돌아 올는지",
      "흥이 끝없이 오르매",
      "남산자옥으로 새긴 인 하나와",
      "선종은 일찍 지렁이라는 별명을 듣던 소허가",
      "서불한 다 무엇이랴.』",
      "『어디메로 가노 쇠두레로 가네 무엇하러 가노 쇠두레나 싯내벌에 대궐 역사 모르나.』",
      "목수·미장이·대장장이·새김장이·환장이",
      "들어 가는 날 ———을축년 사월 초팔일",
      "왕은 백관을 거느리고 서악재까지 나가 맞았다",
      "순주 장군 원봉은 진헌에게 항복하여",
      "한산주 도독이던 왕륭의 아들이요",
      "일관 대내마 간성이란 사람을", // '간성 일관', '간성 대내마' in the next lines
      "『용덕왕자께서 탄강하옵시던 날에",
      "자기가 왕자라고 나서기로",
      "왕이 만조 백관을 데리고 포석정 물맞이 놀이를 한다",
      "단장을 하고 채색 옷을 입고 거울을 대하니",
      "간 뒤에 난영은 아버지를 근심하여",
      "난영과 월향이 이별이 설은 이야기와",
      "왕은 조금도 사색에 변함이 없어",
      "컴컴한 일생에 가장 환한 날같이 보였다",
      "계하에 엎어진 왕후와 왕후에게 매어 달려 우는 두 왕자뿐이다",
      "비로소 천하가 내 것인 줄을 믿은 것이다",
      "물론 진헌이 왕건의 삼천기를 두려워서",
      "그날 밤으로 죽었다는 소문이 돌았다",
      "왕과 왕후를 쉬게 하고",
      "『노신을 왕후라 하시나뇨? 왕후는 아마도 전생의 일인가, 노신은 산에 들어 세상을 잊은 지 오랜 수도승이로소이다.』",
      "아우 금강을 죽이고 또 금강의 처첩과",
      "맹공은 그 통통한 몸을 굴려 옥좌 앞으로",
      "낙랑 공주는 태자비 계영아기와 겨룰 만큼 아름다왔다",
    ]) {
      expect(all.includes(fixed), fixed).toBe(true);
    }
    expect(all).not.toMatch(/[가-힣]궁예[는서선 ]|궁예에서|처——의/); // 궁예 typed for 궁에 after a palace
    expect(all).not.toMatch(/섹시|욍자|왕저|간서이란|표석정|겨울을 대하|난연|뱐함|사장 환한|오아후|천허|지헌|밥으로 죽|금가을|몸을 글려|겨를 만큼|잚은|엤날|읏음|부인돠|귓속마로|유페|유럼|왕률|헌승|원뢰|신종|시불한|무시운|쿤 것|피어 롤라|칸에 목|껶|벾/);
    // A gloss sat between two words with no space: '행궁(行宮)앞에' must not become '행궁앞에'.
    for (const spaced of ["행궁 앞에", "동녀 열 사람이", "본진 중으로", "문내 물도", "선종 이놈이", "상원 속으로", "조물성 싸움", "사빈경 이유다"]) {
      expect(all.includes(spaced), spaced).toBe(true);
    }
    // Passages whose words were lost in the keyed text are left out rather than guessed at.
    for (const lost of ["그러나 준비 아뢰었고", "설부인 분 왕후에게", "시중지 않게 여기는", "군사는 운영은 기가 막혀"]) {
      expect(all.includes(lost), lost).toBe(false);
    }
  });

  it("fixes the slips found by the rare-word scan", () => {
    for (const fixed of [
      // adjacent keys and lost or moved jamo, each confirmed in its sentence
      "백화부인이 태자의 곁으로 걸어 와 그 어깨에 손을 얹는다.",
      "하고, 신하들이 대답하면 태자는",
      "몇 천갑절이나 되는 듯하여 마치 조그마한 나라의 초라한 사신이 대국에 조공하여 들어 오는",
      "김 충도 함께 작은 배를 저어",
      "태자를 철없는 젊은 사람이라고",
      "맥이 펄떡펄떡 뜀을 깨달았다",
      "밝은 날에는 무서운 길을 떠나야 한다",
      "한걸음 뒤로 물러서며",
      "말하는 것도 속절없는 일이요. 내 길을 막아 서느니보다 충성된 주인을 버리고",
      "피곤한 몸을 삼문 기둥에 기대고",
      "두 붉은 띠가 수없이 절하는 양이 보였다",
      "개 짖는 촌락 앞을 지나",
      "역시 난영에게 관한 일로만 여겼다",
      "시녀들이 잠을 깨어 문밖에 와서",
      "왕은 옥좌에서 일어나",
      "국고에 돈이 마르고",
      "이때에 계하로서 어떤 늙은 궁녀가",
      "나날이 좀이 먹어 가고",
      "김률 아손 댁 작은 나리마마",
      "몸에 입은 옷 머리 단장",
      "구김살 하나까지도 그 주인을",
      "『아직 죽이지는 않고 옥에 가두어 두었나이다.』",
      "아름다운 사람이라고는 모두 포석정으로",
      "스스로 경륜으로 맡으시고",
      "백제 왕이 되어 국내의 모든 죄인을",
      "초롱 한 쌍이 앞을 인도하고",
      "천하 백성이 평안하기를",
      "또 어떤 태수는 추운 겨울날에",
      "혹은 십만이라 하고 혹은 이십 만이라 하였다. 그러나 태자는 어디 갔는가? 아무도 아는 이가 없었다.",
      "시월이까지 방으로 불러 들인 뒤에",
      "입산 하온지 오륙년이 되어도",
      "남의 싸움이라도 가로맡았다",
      "그 빛에 비치이는 근심한 얼굴",
      "한 놈은 아주 흉물스럽고 간사한 놈이옵고",
      "그러나 이러다가는 마침내 붙들릴 근심이",
      "이 광경을 보았다",
      "한번 싸와 자웅을 결단하기로",
      "『충신의 목숨은 못 믿을 목숨",
      "물론 허담 화상뿐 아니라",
      "『좌우를 물리시오면 사뢸 말씀이",
      "서불한의 수레는 말이 다섯이요",
      "경명왕이 서매",
      "궁예왕이야말로 내 임금 경문대왕의 아드님이시고",
      "왕건을 달래어서 진헌을 누르는 것이 이이제이의 묘책인 것도",
      "조물성에서 왕건이 항복하고",
      // keystrokes out of order, as 오아후 for 왕후
      "아직 왕건의 날개와 발톱이 자라기 전에",
      "왕건의 연은 점점 가까와지고",
      // a word typed with a space inside, or two words without one
      "마침내 뜻을 이루지 못하고",
      "이러한 생각이 들어 가게 되었다",
      "어둠 속에 사라지고 말았다",
      "북문 밖 대숲에서 「귀기리죽으리 귀기리죽으리」하고",
      "애꾸장군 「궁예」란 말을",
      "금성 태수 왕륭은 한주 도독 망에 오른 사람이요", // the gloss (漢州都督) stood between 도독 and 망
      "양길로 비장을 삼고",
      "보배 섬·고이섬을 빼앗기고",
      // the typist's 어는 for 어느, beside 어느 in the same sentence
      "어제는 어느 고을, 오늘은 어느 고을을 항복 받았다고",
      // Li Bai's 春日醉起言志, read from the author's renderings beside it
      "『處世若大夢 (세상이 꿈 같으니) 胡爲勞其生 (애는 써서 무엇하리) 所以終日醉 (그러므로 종일 취코) 頹然臥前楹 (앞 퇴에 누웠노라)』",
      "이태백의 시를 읊조리는 것도 들린다.",
    ]) {
      expect(all.includes(fixed), fixed).toBe(true);
    }
    expect(all).not.toMatch(
      /오아건|손을 없는|신하늘|천갑덜|조공하어|외응|사라마마|입에 옷|아노고|이라는고는|맏으시고|극내의|초롱한 쌍|천라 백성|입시 만|이기 없었|오룩년|가로 맏|비치 이는|흉물스럽소|이려다가는|뚜미을|황소하오|무서운 갈을|디로 물러|갓도 속절|주인을 바리|사문 기둥|두북은|초락|담을 깨어|옥좌에사|구고|게하로서|좀 이 먹|탈을 두르|시방을|버너이나|고아경|장우을|마난 일|백고나|차장 볼|사라마의|두리로|춘신|무룬|서불안|경명와이|궁예와이|난여의|유령|몽두이|처년 만년|어 둠|속애|곁애|마침 내|생각 이|등 신|(?<![가-힣])어는 |얼굴울|세 달사|處世岩|胡烏|終日酒|頭然|것도 돌린다/,
    );
    // 얼굴울 (10 times) was 을 typed with ㅜ beside 얼굴을 (53) in the same chapters; 세 달사 was 3 of 21.
    expect(count(all, /얼굴을/g)).toBeGreaterThanOrEqual(60);
    expect(count(all, /세달사/g)).toBeGreaterThanOrEqual(20);
    // ch8: a period after the connective -나 split one sentence over two cards.
    expect(all.includes("노래와 글이 자기가 쓴 것은 아니나, 다 뜻이 옳고 또 민성은 천성이니")).toBe(true);
    expect(texts.some((text) => text.endsWith("자기가 쓴 것은 아니나."))).toBe(false);
    // Kept as the text's own spellings: 합창 for 合掌 (57 times, against 10 합장), 몽동이 beside 몽둥이,
    // the vowel-harmony 돌어/잡어, and 잇다 for 있다.
    expect(count(all, /합창/g)).toBeGreaterThan(50);
  });
});

// 강경애 소설선 (scripts/works/ko/kang-kyeong-ae-fiction.mjs): checks the built book file directly.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type Book = { v: number; id: string; books: string[]; sections: [number, string][]; passages: [number, number, string, string?][] };

const book = JSON.parse(readFileSync(new URL("../../../public/books/kang-kyeong-ae-fiction.json", import.meta.url), "utf8")) as Book;
const texts = book.passages.map(([, , text]) => text);
const bookOf = (passage: Book["passages"][number]) => book.books[book.sections[passage[0]][0]];
const passagesOf = (title: string) => book.passages.filter((p) => bookOf(p) === title).map(([, , text]) => text);
const labelsOf = (title: string) => book.sections.filter(([b]) => book.books[b] === title).map(([, label]) => label);
// The boundary review may merge neighbouring passages of a section up to 488 characters, joining them with a
// space, or with a line break where a song meets the cut; the checks hold before and after it (checked against
// simulated merges from none to all).

const HANJA = "\\u3400-\\u4DBF\\u4E00-\\u9FFF\\uF900-\\uFAFF";

describe("kang-kyeong-ae-fiction", () => {
  it("has the nineteen works in order of first publication", () => {
    expect(book.id).toBe("kang-kyeong-ae-fiction");
    expect(book.books).toEqual([
      "파금", "어머니와 딸", "그 여자", "월사금", "부자", "채전", "축구전", "유무", "소금", "인간문제",
      "동정", "모자", "원고료 이백원", "해고", "번뇌", "지하촌", "산남", "어둠", "마약",
    ]);
    // 4,290 before the review; merging every boundary it may merge would leave 1,247.
    expect(book.passages.length).toBeGreaterThan(1200);
    expect(book.passages.length).toBeLessThan(4400);
  });

  it("has Korean metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/ko/kang-kyeong-ae-fiction.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("강경애 소설선");
    expect(field("author")).toBe("강경애");
    expect(field("yearLabel")).toBe("1931–1937");
    expect(field("description")).toBe("장편 『인간문제』와 「소금」, 「지하촌」을 비롯해 황해도 농촌에서 간도까지 굶주림과 계급, 여성의 삶을 그린 소설 열아홉 편.");
    // Only the search title stays in English.
    expect(field("englishTitle")).toBe("The Human Problem and Other Stories");
    for (const name of ["title", "author", "yearLabel", "description"]) expect(field(name), name).not.toMatch(/[A-Za-z]/);
  });

  it("labels sections in Korean: '제N장 <heading>' for chapters, 서장 for 인간문제's opening, else the story's own title", () => {
    expect(book.sections).toHaveLength(30);
    expect(labelsOf("어머니와 딸")).toEqual(["제1장 번민", "제2장 추억", "제3장 남편", "제4장 세 친구", "제5장 짝사랑", "제6장 옥이"]);
    expect(labelsOf("소금")).toEqual(["제1장 농가", "제2장 유랑", "제3장 해산", "제4장 유모", "제5장 어머니의 마음", "제6장 밀수입"]);
    // The 원소 legend before the novel's ornament, then the novel (its instalment numbers are lost).
    expect(labelsOf("인간문제")).toEqual(["서장", "인간문제"]);
    // Every other story is one section under its own title, so the citation shows the title once.
    for (const title of book.books.filter((t) => !["어머니와 딸", "소금", "인간문제"].includes(t))) expect(labelsOf(title)).toEqual([title]);
    // No English anywhere in the book titles or labels.
    for (const text of [...book.books, ...book.sections.map(([, label]) => label)]) expect(text).toMatch(/^[가-힣0-9 ]+$/);
  });

  it("runs from the opening of 파금 to the close of 마약, in reading order", () => {
    expect(
      texts[0].startsWith(
        "인천 진남포를 왕래하는 기선 영덕환은 옹진 기린도를 외로이 뒤에 남겨놓고 검은 연기를 길게 뽑으며 서편으로 서편으로 향하여 움직이고 있다. " +
          "동쪽 하늘에 엉킨 구름 속으로 손길같이 내뽑는 붉은 햇발이 음습한 안개를 일시에 거두어 먼 산 밑에 흰 막을 드리우고 그 위로 보이는 푸른 하늘은 사람의 마음을 가볍게 한다.",
      ),
    ).toBe(true);
    // (Over the last passage or the last two, which the review may join with a space.)
    expect(
      texts.slice(-2).join(" ").endsWith(
        "그는 응 하고 울었다. 그리고 기어라도 볼까, 다리 팔을 움직이다 그만 쓰러진다. 아가 아가 어쭉 일어나봐 흥 제, 남편은 어찌될 줄 알고. " +
          "이제 등록한 아편장이가 될지 어떨지 고요히 숨이 끊어지고 만다.",
      ),
    ).toBe(true);
    const percents = book.passages.map(([, percent]) => percent);
    expect(percents.every((p, i) => i === 0 || p >= percents[i - 1])).toBe(true);
  });

  it("keeps each work whole: 인간문제's prologue and last line, 소금's censored close", () => {
    const human = passagesOf("인간문제");
    expect(human[0]).toMatch(/^이 산등에 올라서면 용연 동네는 저렇게 뻔히 들여다볼 수가 있다\./);
    expect(human.at(-1)!.endsWith("그러면 앞으로 이 당면한 큰 문제를 풀어 나갈 인간이 누굴까?")).toBe(true);
    // 서장 ends at the ornament; the novel proper opens on the spring at 원소.
    const prologue = book.sections.findIndex(([b, label]) => book.books[b] === "인간문제" && label === "서장");
    const inPrologue = book.passages.filter(([s]) => s === prologue).map(([, , text]) => text);
    expect(inPrologue.at(-1)).toMatch(/예나 지금이나 저 원소의 물은 푸르고 푸르다\. 흰 옷감을 보면 물들이고 싶게 그렇게 푸르다\.$/);
    expect(
      human[inPrologue.length].startsWith(
        "억새풀이 길길이 자란 그 밑으로 봄을 만난 저 원소 물이 도랑으로 새어 흐르고 또 흐른다. " +
          "그 주위로 죽 돌아선 늙은 버드나무는 겉보기에는 다 죽은 듯하건만, 그 속에서 새 움이 파랗게 돋아난다.",
      ),
    ).toBe(true);
    // The printed text breaks off at '어젯밤' (the lacuna mark's '……' stays); the 2020 reconstruction
    // (with ○ for unread characters) is left out.
    expect(
      passagesOf("소금").at(-1)!.endsWith(
        "순사는 그의 눈치를 채고 이것이 관염이 아닌 것을 곧 알았다. 그래서 그는 이렇게 소리치며 그의 손을 잡아 낚아챘다. 별안간 그의 몸은 화끈 달며 어젯밤……",
      ),
    ).toBe(true);
    expect(passagesOf("어머니와 딸").at(-1)).toMatch(/옥이는 어려부터 귀에 젖은 그 음성에 발길이 무거워졌다\.$/);
  });

  it("ends a passage at each gap, marked as the source marks it", () => {
    // 소금's mid-sentence lacuna keeps the mark's '……' on both sides; the editors' words are gone. (The
    // review may join the passages on either side of a gap again, with a space.)
    const salt = passagesOf("소금");
    expect(salt.findIndex((t) => /비로소 안심하고……(?: |$)/.test(t))).toBeGreaterThan(0);
    expect(salt.join(" ")).toContain("비로소 안심하고…… ……한숨 끝에 탄식하였다.");
    // 파금's '(중략)' and '(하략)' are the 1931 newspaper's marks of a cut: kept, each closing a passage.
    const zither = passagesOf("파금");
    expect(`${zither.join(" ")} `.match(/\S+ ?\((?:중략|하략)\)(?= )/g)).toEqual(["펄펄거린다.(중략)", "모양으로 (하략)"]);
    expect(zither.join(" ")).toContain("마치 미친 사람 모양으로 (하략)");
  });

  it("keeps a quotation or question with the quotative that finishes its sentence", () => {
    // No passage after the first of its section opens with a quotative or a particle cut off from it.
    const CONTINUATION = /^(?:["“「『‘']?(?:하고|하는(?! 수)|하였다|했다|했습니다|하였습니다|하며|쳤다|소리를|소리치)|하자(?=[\s,])|고 |는 )/;
    const starts = book.passages.filter((p, i) => i > 0 && book.passages[i - 1][0] === p[0] && CONTINUATION.test(p[2])).map(([, , text]) => text);
    expect(starts).toEqual([]);
    const all = texts.join("\n");
    // A paragraph opening with the quotative joins the speech before it …
    expect(all).toContain('"봉염의 어머니, 좀 진정해유. 우리 내일 가봅시다." 하고 그를 꼭 붙들어 주저앉히었다.');
    expect(all).toContain('"감옥에 편지 않으시……랴오." 했습니다.');
    expect(all).toContain('"왜 물러났어. 누가 시키는 게야." 소리를 냅다 지르고');
    // … and an unquoted question or exclamation runs on into its verb.
    expect(all).toContain("열한시를 땅! 땅! 쳤다.");
    expect(all).toContain("나는 그의 말에 대하여 왜 그러냐? 고 반문을 하고 싶었으나");
    expect(all).toContain("서로 관계가 있는가? 하고 생각하는 데서 하시는 말씀이시지");
  });

  it("never ends a passage inside a sentence that runs on past an exclamation, a question, a closing mark or a connective stop", () => {
    const whole = [
      // Chains of short questions or exclamations before a quotative.
      "어디 갔을까? 어머니가? 하고 울 밖에까지 쫓아나갔다가",
      "그리고 이십원! 이십원 배당! 하고 목이 말라",
      "이번엔 도다나 속의 수없는 기계들이 의사의 손! 영실의 손! 하고 속삭이는 듯하다.",
      "내일은 병원에를 가야지! 꼭 가야지! 하였다.",
      "그것들은 왜 가만히 있어? 답답해서 원! 선비가 정말 그 선빈가? 하였다.",
      // Exclamations and questions inside a sentence (the stories' noSplit lists).
      "원인은 내가 말로나마 동정을 해서 죽었는지? 안해서 죽었는지? 어느 한 가지에 있으리라고 나는 얼핏 느꼈습니다.",
      "그들은 순사가 오는구나! 직각되자 사방으로 흩어지기 시작하였다.",
      "선비는 머리를 숙여 생각해 보았다. 불타산? 원소? 무엇무엇을 생각하다가 선뜻 짚이는 것이 있었다.",
      "그들은 옳다! 공산당이구나! 소금은 빼앗기지 않겠구나. 저들에게 뭐라구 사정하면 될까 하고 두루 생각하였다.",
      "불빛에 빛나는 어머니의 귀고리! 걸음발을 따라 무서운 빛을 발하였다.",
      "옥점이는 그의 남자답고도 의젓한 얼굴과 그 손! 아버지만 아니면",
      "나는 죽는 구나! 참말 죽는구나 하는 생각이 버쩍 들었다.",
      "아직도 안 자나? 밤이 오랬는데 하고, 그는 어떤 희망을 가늘게 느끼며",
      "그는 누가 볼까? 조바심하여 그만 변소 앞으로 왔다.",
      "선비는 덕호가 왜 이러는지? 아뜩하고 얼핏 생각나지 않았다.",
      "봉염이는 아차 내가 공연한 말을 했구나! 후회하면서",
      "‘어머니, 나는 이 일을 어찌 해야 좋아요?’ 향하여 정면 위에 걸린",
      // 지하촌's stops after connective endings.
      "옷에 묻은 쇠똥을 털었으나 떨어지지 않을 뿐 아니라. 퍼렇게 물이 든다.",
      "칠성이는 무슨 말이든지 해야 할 터인데. 입이 딱 붙고 떨어지지 않는다.",
      "바자를 가만히 뻐개고 들여다보니. 큰년이는 보이지 않고 빨래만이 가득히 널려 있었다.",
      // Afterthoughts stay with their sentence, and a run of short comparisons stays whole.
      "소름이 끼치곤 하였습니다. 근년에 내 신경이 좀 과민해진 데서 이러한지는 몰라도.",
      "형철이는 이같이 부르짖었다. 주먹을 부르쥐고……",
      "마치 목장에서 기르는 소와 같다. 양과 같다. 돼지와 같다.",
      // An unquoted cry before the verb that reports it (마약; the stray stop after it is gone).
      "손은 맥을 잃고 만다. 떼야! 떼야! 정신이 까무루루해서 이렇게 부르짖다가",
      // A speech or thought inside one paragraph, between a lead-in with no verb of its own and the words
      // that finish its sentence (each one paragraph in Wikisource and in the gongu transcription).
      '우뚝 일어서며 "옳다! 나는 ××회원의 한 사람이다!" 이렇게 힘있게 부르짖었다.',
      "그때마다 그는 '간난아!' 이렇게 목이 메어 입 속으로 부르면서, 그와 자기가 어려서 놀던 생각을 하였다.",
      "시어머님이 임종시까지도 “봉준을 잘 길러라. 둘이서 싸우지 말고 잘살아야 한다. 옥아!” 어린 옥은 곤한 잠에 들기 전까지는 입 속으로 외우건마는……",
      '병원을 즈르릉 울려 준다. "너의 오빠는 사형당하였단다. 우웅우웅." 외치는 듯 호소하는 듯 땅을 울리고 하늘에 솟았다 툭 끊어져버렸다.',
      // A thought kept with the sentence that reports it in the same paragraph.
      "한 해 더 배워 가지고 오지!’ 겨우 이렇게 가라앉혔다.",
    ];
    for (const sentence of whole) expect(texts.some((t) => t.includes(sentence)), sentence).toBe(true);
  });

  it("keeps a speech with the narration that finishes its speaker's clause", () => {
    // '이서방은, "첫째야!"' / '부르고 나서 …': the clause before the speech ends in a comma and the
    // narration after it has no subject of its own.
    const whole = [
      '이서방은, "첫째야!" 부르고 나서 그의 곁으로 바싹 다가앉았다.',
      "“기성이!” 찾으나 대답이 없었다.",
      '"우리 아버지여요." 생긋 웃었다.',
      '"요새 하는 짓이란 놀랄 만하니." 가만히 말하며,',
      '"잘 논다! 하하…… 잘 논다! 하하." 입 속으로 이렇게 중얼거리며 웃었다.',
      '"이 사람아, 넘어지겠구먼!" 허허 웃으며 그들은 이런 말을 주고받았다.',
      '"선…… 저 할멈이 해요, 왜?" 말끄러미 쳐다본다.',
      '"눈이 오는데……." 이렇게 중얼거렸다.',
      // The stories' joinSpeech lists: the next paragraph reports the speech or thought ('이렇게 …', '이런
      // 말을 …') and its only subject is the speaker taken up again, or sits in a clause of its own.
      '없기에, "그 동안 지내신 이야기나 좀 하시구려." 나는 막연하게 이렇게 말하였습니다.',
      "그렇지는 않겠지.' 이렇게 속으로 다투나, 두 가지가 다 시원치를 않았다.",
      '올려놓으며, "무겁다! 참 벼 한 섬이 이다지도 무거운가!" 덕호가 들으라고 일부러 이렇게 말하였다.',
      '닦아주면서, "이제 어머니가 과자 얻어온다. 울지 말아야." 이렇게 얼리면서도 오빠도 쿨쩍쿨쩍 울고 문만 바라본다.',
      '옳은 듯하여, "네, 그러면 곧 마련합쇼." 장사는 이렇게 말하고 뛰어나왔다.',
      '들이마시며, "형님 우리 바위 불쌍하지요?" 자기가 이제 감옥으로 갈 생각을 하며 이런 말을 하였다.',
      '달래를 먹으며, "어머니 나두 운동화 신으면……." 무의식간에 봉염이는 이런 말을 하고도',
      '벼를 베지 못한다구 허두먼……." 풍헌은 이렇게 말하며 누릇누릇한 벼이삭을 바라본다.',
      '네? 빨리……." 간난이는 겨우 이렇게 말하고 홱 돌아서 나가 버렸다.',
      '또 무엇이 부족해서 그런다더냐?" 간난 어머니는 나오는 줄 모르게 이렇게 지껄였다.',
      '사라진 후, "아 그놈, 또 하는 짓이……." 선비 어머니는 선비를 물끄러미 바라보며 이렇게 혼자 하는 말처럼 중얼거렸다.',
      '오작이나 재미나겠수." 그는 눈치를 채지 못한 체하고 이렇게 말하였다.',
      '덕호는 나오며, "오늘 가면 언제들이나 또 오려누." 신철이가 덕호에게 대하여 말을 낮추어 하라고 한 후부터 덕호는 이렇게 하게를 하였다.',
      "죽기를 잘했지, 잘했지!」 어머니는 흥분이 되어 이렇게 중얼거린다.",
    ];
    for (const sentence of whole) expect(texts.some((t) => t.includes(sentence)), sentence).toBe(true);
  });

  it("keeps 파금's songs in one passage each, line by line, and R's account in 번뇌 quoted throughout", () => {
    // Each is a passage of its own, or (where the review joined a neighbour) set off from it: a song by a line
    // break, a song framed by the sentences around it by a space, as prose.
    const whole = (passages: string[], lines: string[]) => passages.some((t) => `\n${t}\n`.includes(`\n${lines.join("\n")}\n`));
    const framed = (passages: string[], lines: string[]) => passages.some((t) => ` ${t} `.includes(` ${lines.join("\n")} `));
    const song = passagesOf("파금").filter((t) => t.includes("오빠여! 어머니는 울으시어요."));
    expect(song).toHaveLength(1);
    expect(
      whole(song, [
        "오빠여! 어머니는 울으시어요.", "내 머리 만지시며 울으시어요.", "엄지손 피 나도록 긁어모은 돈", "양복쟁강구 오빠 뺏어갔대요.",
        "오빠여! 어머니는 울으시어요.", "내 머리 만지시며 울으시어요.", "조밥에 된장 먹고 농사 지은 것", "수염난 할아버님 뺏어 갔대요.",
      ]),
    ).toBe(true);
    // The weeders' song, with the sentence that announces it and the one that names it.
    expect(
      framed(passagesOf("파금"), [
        "그때에 온 데 없는 농부의 김매기 소리가 처량하게 들린다.", "왜 생겨, 왜 생겼나, 왜 생겨, 고다지도 알뜰히 왜 생겼노.",
        "억배기 신짝을 발에다 칠칠 끌며 정든 님을 따라갈까 보다.", "하루 종일 피땀을 흘리고 집으로 돌아오는 평화의 노래이다.",
      ]),
    ).toBe(true);
    // 채전's two numbered conditions, one per line as the source sets them, with their frame.
    expect(
      framed(passagesOf("채전"), [
        "다음날 아침 맹서방은 수방의 아버지인 왕서방과 마주 앉고 이러한 조건을 제출하였다.", "1. 어떠한 일이 있더라도 우리들을 겨울까지 내보내지 말 일.",
        "2. 우리들의 옷을 한 번씩 해줄 일.", "이 두 조건을 듣지 않으면 그들은 오늘로 나가겠다는 것이다.",
      ]),
    ).toBe(true);
    // 인간문제's songs keep their lines too, set off by a line break from the prose around them.
    const human = passagesOf("인간문제").join("\n\n");
    for (const block of [
      "흙이야 돌이야\n알알이 골라서\n임 주고 나 먹으려\n가을 묻었지\n길게 목청을 내뽑았다. 땃버리라는 별명을 가진 자가 눈을 스르르 감더니,\n" +
        "눈에나 가시 같은\n장재 첨지네\n함석 창고 채우려고\n가을 묻었나\n굽이쳐 올라가는 멜로디는",
      "싱앗대는 목을 늘여,\n내가 바친 조알은\n밤알 대추알\n임의 입에 둥글둥글\n구르는 조알\n땃버리는 기침을 칵 하며",
      "장재 첨지 조알은\n죽쩡이 조알\n내 가슴에 마디마디\n맺히는 조알\n그들은 뜻하지 않은 한숨이 후 나왔다.",
      "감내기를 불렀다.\n임 따라가세 임 따라가세\n정든 임 따라가세\n부러진 다리를 찰찰 끌면서\n정든 임 따라가세\n\"좋다!\"",
      "이런 소리가 들렸다.\n앉을방 줄방\n파리 잡아 줄방\n그들은 가만히 귀를 기울였다.",
      "앉을방 줄방\n파리 잡아 줄방\n또다시 이런 노래가 멀리 사라진다.",
      // Inside the drunk workmate's speech.
      "\"오동동 추야에\n달이 동동 밝은데\n임의 동동 생각이\n저리 둥둥 나누나.\n가을 하니 달이 밝거던",
      // (Two blocks: a passage may end after '하였다.', and the review join the next with a space.)
      "와꾸 와꾸 잘 돌아라\n핑핑 잘 돌아라\n발전기 소음을 타고 이런 노래가 꺼졌다…… 살았다…… 하였다.",
      "선비도 어느덧 그 노래에 맞추어,\n와꾸 와꾸 잘 돌아라\n핑핑 잘 돌아라\n네가 잘 돌면 상금\n네가 못 돌면 벌금\n겨우 이렇게 입 속으로 부른 선비는",
    ]) expect(human, block).toContain(block);
    // Line breaks come only with these songs and 채전's list (2 passages of 파금, 1 of 채전 and 9 of 인간문제
    // before the review, with 10, 3 and 40): never doubled, never beside a space. A merge adds one where it
    // joins a passage to a song it was cut from (2 such cuts in 파금, 3 in 인간문제).
    const lineBreaks = Object.fromEntries(
      book.books.map((title) => [title, passagesOf(title).join(" ").split("\n").length - 1]).filter(([, breaks]) => breaks),
    );
    expect(Object.keys(lineBreaks)).toEqual(["파금", "채전", "인간문제"]);
    expect(lineBreaks.파금).toBeGreaterThanOrEqual(10);
    expect(lineBreaks.파금).toBeLessThanOrEqual(12);
    expect(lineBreaks.채전).toBe(3);
    expect(lineBreaks.인간문제).toBeGreaterThanOrEqual(40);
    expect(lineBreaks.인간문제).toBeLessThanOrEqual(43);
    for (const text of texts) expect(text).not.toMatch(/\n\n| \n|\n /);
    // R speaks from '아주머니 지루한 대로 들어주세요' to '오늘밤만을 제발 용서해주셔요' (some 3,100 characters), with
    // 계순's '"세수허세요."' inside; every passage of it opens and closes as speech.
    const torment = passagesOf("번뇌");
    const from = torment.findIndex((t) => t.includes("아주머니 지루한 대로 들어주세요"));
    const to = torment.findIndex((t) => t.includes("오늘밤만을 제발 용서해주셔요"));
    const account = torment.join(" ");
    expect(account.indexOf("오늘밤만을 제발 용서해주셔요") - account.indexOf("아주머니 지루한 대로 들어주세요")).toBeGreaterThan(3000);
    for (const t of torment.slice(from + 1, to)) expect(t, t).toMatch(/^".*"$/);
    // (The review may join the narration after it to the last.)
    expect(torment[to]).toMatch(/^".*오늘밤만을 제발 용서해주셔요\."(?: |$)/);
    expect(torment.join("\n")).toContain('조금 있다가," "세수허세요." "나는 벌떡 일어나서 나오니');
  });

  it("keeps quotation marks balanced in every passage, thoughts included", () => {
    for (const text of texts) {
      for (const [open, close] of [["“", "”"], ["‘", "’"], ["「", "」"], ["『", "』"], ["〈", "〉"]]) {
        expect(text.split(open).length, text).toBe(text.split(close).length);
      }
      expect((text.match(/"/g) ?? []).length % 2, text).toBe(0);
      expect((text.match(/'/g) ?? []).length % 2, text).toBe(0);
    }
    // A speech that runs over several paragraphs is speech in every passage (유무's account of the dream).
    // (Each paragraph opens a passage, or follows the space where the review joined it to the one before.)
    expect(texts.find((t) => t.includes("달은 밝았수."))).toMatch(/(?:^| )"달은 밝았수\./);
    expect(texts.find((t) => t.includes("다음은 내차례우."))).toMatch(/(?:^| )"다음은 내차례우\./);
  });

  it("applies the errata", () => {
    const all = texts.join("\n");
    expect(all).toContain("빠스껠라던가");
    expect(all).toContain("해쓱해서 ‘오빠!’ 하고");
    expect(all).toContain("그러나 그 괴롬은 없어지지 않고 날마다 달마다 자라만 가더구나.");
    expect(all).not.toMatch(/뒷멀미|하는 쑤 없이|긷스빈다|구미표|장사의 모양이 장사의 모양이|떼야!\.|칠성 이/);
    expect(all).toContain("칠성이는 잠잠히 방으로 들어오니");
    // 채전's second sentence is no longer doubled.
    expect(all.split("그것은 아버지와 어머니의 집안 살림에 대한 걱정인 듯싶었다.").length).toBe(2);
    // 어머니와 딸: no quote mark or stop left at the start of a wrapped line.
    expect(all).not.toMatch(/ [“‘] [,?.]| [“‘] [가-힣]| \. [가-힣]/);
    // No two sentences run together ('후회가 났다.‘어린', '되었수.그래서'); a quotative or particle may follow directly.
    expect(all).not.toMatch(/[가-힣][.!?][’”"」』]?(?=[가-힣‘“「『])(?!하|고|를)/);
    // … and no opening mark glued to the word before it ('옥이는‘저것은'), no comma without its space.
    expect(all).not.toMatch(/[가-힣][‘“「『〈]|,(?=[가-힣])/);
    expect(all).toContain("멍하니 바라보던 옥이는 ‘저것은 또 무엔고’ 어쨌든");
    expect(all).toContain("후회가 났다. ‘어린 것이");
    expect(all).toContain("어머니와 세인이도 이 소식을");
    expect(all).toContain("‘어떻게 붙었을까? 그 많은 사람이");
    expect(all).toContain('동지들의 옷까지도 빨아주었습니다."');
    // Stops that slid past the space, a stray space inside a quotation mark, words run together, and
    // the spaces that glosses took (each checked against the OKHC transcription).
    expect(all).not.toMatch(/[가-힣] \.[가-힣]|(?:^|\s)["“「『‘] /);
    for (const fixed of [
      "반갑게 들리더이다.", "맘먹고 학교까지 왔습니다.", '"저 낮에 순사가 왔두구먼요."', "그는 얼른 손등을 입에",
      "그래서 그는 머리를 버쩍", "간수한 긴 왕골대를", "중국인의 상점까지", "보통 키에서 훨씬 넘어", "국어도 못 배우고 조선어도 못 배우고",
      "소독가마 곁으로", "하는 이십오세 소리에", '"맹서방, 이거 보우!"',
    ]) expect(all).toContain(fixed);
  });

  it("repairs typing artefacts in the punctuation only", () => {
    const underground = passagesOf("지하촌").join("\n");
    // Ellipses typed as comma and dot runs, hyphen dashes, a space before '!' / '?'.
    expect(underground).not.toMatch(/,,|\.\.|-|[가-힣] +[!?]/);
    expect(underground).toContain("「누구……사탕……히……」");
    expect(underground).toContain("「그럼 앓다가 그리 되었구려―― 약 써봤수?」");
    expect(underground).toContain("가자! 바자에서 선뜻 물러섰다.");
    // (Joined with a space, as the review joins passages of prose.)
    const hats = passagesOf("모자").join(" ");
    expect(hats).not.toMatch(/\.\./);
    expect(hats).toContain("살러 왔읍니다……. 그러나?");
    // 어머니와 딸: a box-drawing dash and a dot run after an ellipsis; no book keeps either.
    const all = texts.join("\n");
    expect(all).not.toMatch(/[─━]|…\.\./);
    expect(all).toContain("그러나 오늘에 생각키운 어머니 ―― 그의 과거를");
    expect(all).toContain("“그런 어룬이 우리 딸 같은 것을 어떻게……”");
  });

  it("leaves out markup, glosses, editorial marks and placeholders", () => {
    for (const text of texts) {
      expect(text).not.toMatch(/[{}]|\[\[|\]\]|''|<\/?[A-Za-z][^>]*>|&[a-z]+;|&#\d+;|==/);
      // Every Hanja gloss went with the glosses (the shared policy), and no kana gloss is left.
      expect(text).not.toMatch(new RegExp(`[${HANJA}]`));
      expect(text).not.toMatch(/[぀-ヿ]/);
      // The editors' glosses of Japanese, Chinese and dialect words.
      expect(text).not.toMatch(/\[[가-힣 ]+\]|\((?:중국인 지주|덕호의 딸|어머 싫어요|군밤|체념|달음박질|마차 이름|술은 눈물인가\??)\)/);
      // The editors' lacuna marks, page furniture and source credits.
      expect(text).not.toMatch(/원문 탈락|출전 ?:|PD-old|분류:|저작권/);
      // No invisible format character (a leaked no-split mark).
      expect(text).not.toMatch(/[\u200B\u2060-\u2064]/);
      // Private-use characters, replacement characters, placeholders, control characters (a leaked break).
      expect(text).not.toMatch(/[-�□○〇]|[\u0000-\u0008\u000B-\u001F]/);
    }
  });

  it("keeps the ×× censorship marks and the inner speech of 지하촌 as 〈…〉", () => {
    expect(texts.filter((t) => t.includes("×")).length).toBeGreaterThan(5);
    expect(passagesOf("지하촌").join(" ")).toContain("〈고것 어떡허나.〉");
  });

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["비로소 안심하고……", "……한숨 끝에 탄식하였다."], // 제6장 밀수입
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});

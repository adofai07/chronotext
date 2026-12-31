// Tests for the quotation marks joinUnits (scripts/lib/repeats.mjs) drops where two units a work cut inside a
// quotation are joined again, by language; for what a play's passages record so that a merge reads a speech cut across
// two of them as one (speechSeams); and for the hard breaks no verbatim repeat's merge crosses. The joins themselves are
// tested in ingest.test.mjs.

import { describe, expect, it } from "vitest";
import { groupPlayLines } from "./chunker.mjs";
import { REOPEN, joinUnits, joinable, mergeRepeats, speechSeams } from "./repeats.mjs";

const unit = (text, extra = {}) => ({ bookIndex: 0, section: "1", text, ...extra });

describe("joinUnits by language", () => {
  it("drops the „“ and »« a German work added, which close the other way round", () => {
    const low = [unit("„Komm her,“", { closes: "“" }), unit("„sagte er.“", { opens: "„" })];
    expect(joinUnits(low[0], low[1], " ", "de").text).toBe("„Komm her, sagte er.“");
    const guillemets = [unit("»Komm her,«", { closes: "«" }), unit("»sagte er.«", { opens: "»" })];
    expect(joinUnits(guillemets[0], guillemets[1], " ", "de").text).toBe("»Komm her, sagte er.«");
    // A quotation inside a quotation, closed innermost first and reopened outermost first.
    const nested = [unit("»Er rief: ›Halt,‹«", { closes: "‹«" }), unit("»›oder ich schieße!‹«", { opens: "»›" })];
    expect(joinUnits(nested[0], nested[1], " ", "de").text).toBe("»Er rief: ›Halt, oder ich schieße!‹«");
    // A print that closes „ with ”, and a Swiss one that quotes «…».
    expect(joinUnits(unit("„Ja,”", { closes: "”" }), unit("„nein.”", { opens: "„" }), " ", "de").text).toBe("„Ja, nein.”");
    expect(joinUnits(unit("«Ja,»", { closes: "»" }), unit("«nein.»", { opens: "«" }), " ", "de").text).toBe("«Ja, nein.»");
  });

  it("drops the « » a French work added with the no-break spaces inside them", () => {
    const words = [unit("«\u202FViens,\u202F»", { closes: "\u202F»" }), unit("«\u202Fdit-il.\u202F»", { opens: "«\u202F" })];
    expect(joinUnits(words[0], words[1], " ", "fr").text).toBe("«\u202FViens, dit-il.\u202F»");
    // Spanish adds no space inside its marks, and does not read one as part of them.
    expect(joinUnits(words[0], words[1], " ", "es").text).toBe("«\u202FViens,\u202F» «\u202Fdit-il.\u202F»");
  });

  it("keeps marks that do not mirror each other in the units' language, which are the source's own", () => {
    // In German « closes; in Spanish it never does, so a Spanish unit's « is its text.
    const german = [unit("»Ja,«", { closes: "«" }), unit("»nein.«", { opens: "»" })];
    expect(joinUnits(german[0], german[1], " ", "es").text).toBe("»Ja,« »nein.«");
    expect(joinUnits(unit("„Ja,“", { closes: "“" }), unit("»nein.«", { opens: "»" }), " ", "de").text).toBe("„Ja,“ »nein.«");
    expect(REOPEN.default["«"]).toBeUndefined();
  });

  it("takes a unit's own language, and any language's pairs where none is known, as the reviews' joins are made", () => {
    const german = [unit("„Komm her,“", { closes: "“" }), unit("„sagte er.“", { opens: "„" })];
    expect(joinUnits(german[0], german[1], " ").text).toBe("„Komm her, sagte er.“");
    expect(joinUnits({ ...german[0], lang: "es" }, german[1], " ").text).toBe("„Komm her,“ „sagte er.“");
    // The English, Japanese and Spanish marks join as before.
    expect(joinUnits(unit("“Come,”", { closes: "”" }), unit("“he said.”", { opens: "“" }), " ").text).toBe("“Come, he said.”");
    expect(joinUnits(unit("「行こう。」", { closes: "」" }), unit("「早く。」", { opens: "「" }), "").text).toBe("「行こう。早く。」");
    expect(joinUnits(unit("«Ven,»", { closes: "»" }), unit("«dijo.»", { opens: "«" }), " ").text).toBe("«Ven, dijo.»");
  });

  it("joins a work's repeats by the language of its sentences", () => {
    const units = [unit("»Nimmermehr,«", { section: "A", closes: "«" }), unit("»sprach er.«", { section: "A", opens: "»" }), unit("Der Rabe.", { section: "B" }), unit("»Nimmermehr!«", { section: "B" })];
    const merged = (lang) => mergeRepeats(units, { maxLength: 300, sentences: { lang } }).units.map((u) => u.text);
    expect(merged("de")).toEqual(["»Nimmermehr, sprach er.«", "Der Rabe. »Nimmermehr!«"]);
    // In Spanish the marks do not mirror each other, so the join would leave them inside the block: the repeat joins
    // the neighbour on its other side, and the first copy, unique then, stays as it is.
    expect(merged("es")).toEqual(["»Nimmermehr,«", "»sprach er.«", "Der Rabe. »Nimmermehr!«"]);
    expect(mergeRepeats(units, { maxLength: 300, sentences: { lang: "es" }, lang: "de" }).units[0].text).toBe("»Nimmermehr, sprach er.«");
  });
});

describe("a play's speech cut across passages", () => {
  // The Comendador's speech in Fuenteovejuna, Act I, cut where a line ends on a comma.
  const comendador = [
    "Gran maestre don Rodrigo", "Téllez Girón, que a tan alto", "lugar os trajo el valor", "de aquel vuestro padre claro,", "que, de ocho años, en vos",
    "renunció su maestrazgo,", "que después por más seguro", "juraron y confirmaron", "reyes y comendadores,", "dando el pontífice santo",
    "Pío segundo sus bulas,", "y después las suyas Paulo", "para que don Juan Pacheco,", "gran maestre de Santiago,", "fuese vuestro coadjutor.",
  ];
  const speeches = [
    { speaker: "COMENDADOR", lines: comendador },
    { speaker: "MAESTRE", lines: ["Decid que ya lo estoy, ya."] },
    // Two speeches of one speaker in a row (a stage direction between them): the second keeps its name.
    { speaker: "MAESTRE", lines: ["¡Vitoria por los reyes de Castilla!"] },
  ];
  const units = (passages, list) => speechSeams(passages, list).map((seams, i) => unit(passages[i], seams));

  it("records the speaker's name a cut set again, and joinUnits drops it", () => {
    const passages = groupPlayLines(speeches, { lang: "es" });
    expect(passages).toHaveLength(2);
    expect(passages[1].startsWith("COMENDADOR. y después las suyas Paulo\n")).toBe(true);
    const [a, b] = units(passages, speeches);
    expect(a).toEqual(unit(passages[0]));
    expect(b).toEqual(unit(passages[1], { speaker: "COMENDADOR. ", joinBefore: "\n" }));
    const joined = joinUnits(a, b, "\n").text;
    expect(joined).toContain("Pío segundo sus bulas,\ny después las suyas Paulo\n");
    expect(joined.match(/COMENDADOR\. /g)).toHaveLength(1);
    expect(joined.endsWith("coadjutor.\nMAESTRE. Decid que ya lo estoy, ya.\nMAESTRE. ¡Vitoria por los reyes de Castilla!")).toBe(true);
    // Without the record the name stays, as it did before.
    expect(joinUnits(unit(passages[0]), unit(passages[1]), "\n").text).toContain("bulas,\nCOMENDADOR. y después");
  });

  it("puts back the space a speech in prose was cut at, and drops the marks a quotation cut across passages took", () => {
    const sentence = (n) => `Esta es la frase ${n} de un parlamento muy largo, que sigue y sigue sin cesar, con muchas palabras de relleno`;
    const prose = [{ speaker: "CELESTINA", lines: [`${[1, 2, 3, 4, 5, 6].map(sentence).join(", ")}.`] }];
    const passages = groupPlayLines(prose, { lang: "es", proseWidth: 120 });
    expect(passages.length).toBeGreaterThan(1);
    const pieces = units(passages, prose);
    expect(pieces.slice(1).every((piece) => piece.speaker === "CELESTINA. " && piece.joinBefore === " ")).toBe(true);
    expect(pieces.reduce((block, next) => joinUnits(block, next, "\n")).text).toBe(`CELESTINA. ${prose[0].lines[0]}`);
    // A song quoted in «» over two passages: closed at the end of the first and reopened after the name.
    const song = [{ speaker: "MÚSICOS", lines: ["«Al val de Fuente Ovejuna", "la niña en cabellos baja;", "el caballero la sigue", "de la cruz de Calatrava.", "Entre las ramas se esconde,", "de vergonzosa y turbada;", "fingiendo que no le ha visto,", "pone delante las ramas.", "¿Para qué te ascondes,", "niña gallarda?", "Que mis linces deseos", "paredes pasan.»"] }];
    const verses = groupPlayLines(song, { lang: "es" });
    const [first, second] = units(verses, song);
    expect([first.closes, second.opens, second.speaker]).toEqual(["»", "«", "MÚSICOS. "]);
    expect(joinUnits(first, second, "\n").text).toBe(`MÚSICOS. ${song[0].lines.join("\n")}`);
  });

  it("runs on, with a space, a line the language's plays run on after the line before", () => {
    // groupPlayLines runs an English line that opens in lower case on after the one before it (runsOn).
    const lines = [
      "Now is the winter of our discontent", "made glorious summer by this sun of York;", "And all the clouds that lour'd upon our house", "in the deep bosom of the ocean buried,",
      "Now are our brows bound with victorious wreaths,", "our bruised arms hung up for monuments,", "Our stern alarums changed to merry meetings,", "our dreadful marches to delightful measures,",
      "Grim-visaged war hath smooth'd his wrinkled front,", "and now, instead of mounting barded steeds", "To fright the souls of fearful adversaries,", "he capers nimbly in a lady's chamber",
      "To the lascivious pleasing of a lute,", "and all of this is but a long sentence for the test,", "Which runs and runs and never seems to end,", "until at last it stops right here.",
    ];
    const gloucester = [{ speaker: "GLOUCESTER", lines }];
    const passages = groupPlayLines(gloucester, { lang: "en" });
    const seams = speechSeams(passages, gloucester, { runsOn: (line) => /^[a-z]/.test(line) });
    expect(seams.map((seam) => seam.joinBefore)).toEqual([undefined, "\n", " "]);
    const whole = groupPlayLines(gloucester, { lang: "en", max: 2000, maxLines: 20, sentenceMax: 2000, sentenceMaxLines: 20 });
    expect(passages.map((text, i) => unit(text, seams[i])).reduce((block, next) => joinUnits(block, next, "\n")).text).toBe(whole[0]);
  });

  it("takes a speech with no words, in a passage of its own or after another speech", () => {
    // Woyzeck's last scene ends on the doctor's row of dashes, which holds no letter to read the passage by.
    const dashes = "— — — — — — — —";
    const scene = [
      { speaker: "RICHTER", lines: ["Ein guter Mord, ein ächter Mord, ein schöner Mord."] },
      { speaker: "ARZT", lines: [dashes] },
    ];
    expect(speechSeams(["RICHTER. Ein guter Mord, ein ächter Mord, ein schöner Mord.", `ARZT. ${dashes}`], scene)).toEqual([{}, {}]);
    expect(speechSeams([`RICHTER. Ein guter Mord, ein ächter Mord, ein schöner Mord.\nARZT. ${dashes}`], scene)).toEqual([{}]);
    expect(speechSeams([`ARZT. ${dashes}\nRICHTER. Ein guter Mord, ein ächter Mord, ein schöner Mord.`], [...scene].reverse())).toEqual([{}]);
    // A mark the cut added at the passage's end, after the row, is read as one.
    expect(speechSeams([`RICHTER. „Ein guter Mord.\nARZT. ${dashes}“`], [{ speaker: "RICHTER", lines: ["„Ein guter Mord."] }, scene[1]])).toEqual([{ closes: "“" }]);
    expect(() => speechSeams([`ARZT. — —`], [scene[1]])).toThrow(/holds no words/);
  });

  it("throws where the passages do not hold the speeches", () => {
    const passages = groupPlayLines(speeches, { lang: "es" });
    expect(() => speechSeams(passages, speeches.slice(0, 2))).toThrow(/does not follow MAESTRE's speech/);
    expect(() => speechSeams([passages[0].replace("Rodrigo", "Diego"), passages[1]], speeches)).toThrow(/does not follow COMENDADOR's speech/);
    expect(() => speechSeams(passages.slice(0, 1), speeches)).toThrow(/leaves speeches out/);
  });
});

describe("a hard break", () => {
  it("is never crossed by a verbatim repeat's merge", () => {
    const refrain = "¡Oh, amada mía! Es el dulce\ntiempo de la primavera.";
    const units = [
      unit("Amada, ven. El gran bosque\nes nuestro templo."),
      unit(refrain, { joinBefore: "\n" }),
      unit("Mira: en tus ojos los míos:\nda al viento la cabellera.", { breakBefore: true }),
      unit("Yo voy a decirte rimas,\ntú vas a escuchar risueña.", { breakBefore: true }),
      unit(refrain, { joinBefore: "\n" }),
    ];
    const merged = mergeRepeats(units, { maxLength: 300, sentences: { lang: "es" } }).units.map((u) => u.text);
    expect(merged).toEqual([`Amada, ven. El gran bosque\nes nuestro templo.\n${refrain}`, units[2].text, `${units[3].text}\n${refrain}`]);
    // Unmarked, the first refrain could join the movement after it.
    const open = mergeRepeats(units.map(({ breakBefore, ...rest }) => rest), { maxLength: 300, sentences: { lang: "es" } }).units;
    expect(open).toHaveLength(3);
  });
});

describe("marks a cut added", () => {
  it("are never left inside a block by a verbatim repeat's merge", () => {
    const unit = (text, extra = {}) => ({ bookIndex: 0, section: "1", text, ...extra });
    // The repeated line could join either neighbour; the one after it reopens a quotation the line never closed.
    const units = [unit("Il partit."), unit("Encore."), unit("«\u202FEncore\u202F», dit-il.", { opens: "«\u202F" }), unit("Encore.")];
    const { units: out } = mergeRepeats(units, { lang: "fr" });
    expect(out.map((u) => u.text)).toEqual(["Il partit. Encore.", "«\u202FEncore\u202F», dit-il. Encore."]);
  });

  it("reopen only what the unit before closed with marks of its own (joinable)", () => {
    expect(joinable({ text: "a" }, { text: "b" })).toBe(true);
    expect(joinable({ text: "„a“", closes: "“" }, { text: "„b“", opens: "„" })).toBe(true);
    expect(joinable({ text: "a" }, { text: "„b“", opens: "„" })).toBe(false);
    expect(joinable({ text: "FAUST. a" }, { text: "FAUST. „b“", opens: "„", speaker: "FAUST. " })).toBe(false);
    expect(joinable({ text: "FAUST. „a“", closes: "“" }, { text: "FAUST. „b“", opens: "„", speaker: "FAUST. " })).toBe(true);
  });

  it("join no unit whose closing marks a cut added the next does not reopen, which would stay inside the block (joinable)", () => {
    const unit = (text, extra = {}) => ({ bookIndex: 0, section: "Erster Teil", text, ...extra });
    // The schoolmaster's „ opens the tale, which the print never closes: the passage is closed with a mark of its own.
    const also = unit("„Nun, wo blieben wir denn? Also:”", { closes: "”" });
    const tale = unit("Hauke hatte sein väterliches Erbe angetreten.");
    expect(joinable(also, tale)).toBe(false);
    // The first reply of a dialogue a French print quotes whole, closed where the next reply opens with its dash.
    expect(joinable(unit("«\u202FAinsi, nous sommes sans nouvelles\u202F?\u202F»", { closes: "\u202F»" }), unit("— Sans nouvelles, sire."), "fr")).toBe(false);
    // Marks that do not mirror each other, or that the texts do not hold where the join would drop them.
    expect(joinable(unit("„Ja,“", { closes: "“" }), unit("»nein.«", { opens: "»" }), "de")).toBe(false);
    expect(joinable(unit("LE COMTE. Ainsi… »", { closes: " »" }), unit("FIGARO. « Nuls.", { opens: "« " }), "fr")).toBe(false);
    // No merge makes such a join: not a verbatim repeat's, which takes the neighbour on the other side, though the
    // block it makes is longer.
    const night = "Nein, sagte er, und ging hinaus in die Nacht.";
    const units = [also, unit("Ja."), unit(night), unit("Ja.")];
    expect(mergeRepeats(units, { lang: "de" }).units.map((u) => u.text)).toEqual([also.text, `Ja. ${night} Ja.`]);
  });

  it("join a unit to the next that carries its quotation on with a guillemet de suite, dropping the » a cut added", () => {
    const unit = (text, extra = {}) => ({ bookIndex: 0, section: "I", text, ...extra });
    // A letter quoted over two paragraphs: « … / » …, the first closed where a passage ends after it.
    const first = unit("«\u202FJe pars ce soir.\u202F»", { closes: "\u202F»" });
    const next = unit("»\u202FSi vous désirez me revoir, écrivez.\u202F»", { closes: "\u202F»", joinBefore: "\n" });
    for (const lang of ["fr", undefined]) {
      expect(joinable(first, next, lang)).toBe(true);
      expect(joinUnits(first, next, " ", lang)).toMatchObject({ text: "«\u202FJe pars ce soir.\n»\u202FSi vous désirez me revoir, écrivez.\u202F»", closes: "\u202F»" });
    }
    // Spanish sets its comillas de seguir with no space after it.
    const carta = [unit("«Parto esta noche.»", { closes: "»" }), unit("»Si queréis verme, escribidme.»")];
    expect(joinUnits(carta[0], carta[1], " ", "es").text).toBe("«Parto esta noche. »Si queréis verme, escribidme.»");
    // Not in a language whose » opens a quotation, nor after a mark that is not the closing guillemet.
    expect(joinable({ ...carta[0], closes: "«", text: "»Ich gehe heute.«" }, unit("»Schreibt mir.«"), "de")).toBe(false);
    expect(joinable(carta[0], carta[1], "de")).toBe(false);
  });

  it("join a unit to the next that reopens its quotation with a mark of the print's own, keeping both marks", () => {
    const unit = (text, extra = {}) => ({ bookIndex: 0, section: "I", text, ...extra });
    // A speech over two paragraphs, which the print reopens at the second: “… / “…”. A passage that ends with the
    // first closes it, as one that holds both does ("…In haste” “Yours ever,"), and the block pairs its marks.
    const first = unit("“I have a long story to tell.”", { closes: "”" });
    const next = unit("“It began on a winter night.”");
    for (const lang of ["en", undefined]) {
      expect(joinable(first, next, lang)).toBe(true);
      expect(joinUnits(first, next, " ", lang).text).toBe("“I have a long story to tell.” “It began on a winter night.”");
    }
    // Straight marks so too. Not a mark that opens nothing of the kind, nor a German print's „, which may open a new
    // speech after one it leaves unclosed (Bunte Steine's „… nach Hause. / „Ja Konrad,“ sagte das Mädchen).
    expect(joinable(unit('"I have a long story."', { closes: '"' }), unit('"It began."'))).toBe(true);
    expect(joinable(first, unit("‘It began,’ he said."), "en")).toBe(false);
    expect(joinable(first, unit("It began on a winter night."), "en")).toBe(false);
    expect(joinable(unit("„Wir gehen nach Hause.“", { closes: "“" }), unit("„Ja Konrad,“ sagte das Mädchen."), "de")).toBe(false);
  });
});

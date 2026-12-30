// Leutnant Gustl, Arthur Schnitzler (1862–1931): the Novelle, first printed in the Christmas supplement of the Neue
// Freie Presse (25 December 1900) and as a book by S. Fischer, Berlin, in 1901, in the text of Schnitzler's collected
// works: Gesammelte Werke, Erste Abteilung, Die erzählenden Schriften, Erster Band, Berlin: S. Fischer, 1922 (34. bis
// 37. Auflage), pp. 261–302, the last edition of the story in his lifetime.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text "Leutnant Gustl" (textgrid:v3v2.0),
// fetched once from TextGrid's public tgcrud endpoint and pinned by SHA-256 (scripts/works/de/_textgrid.mjs). Its
// header names the printing it was keyed from, Gesammelte Werke, Die erzählenden Schriften, Frankfurt a. M.: S.
// Fischer, 1961, an edition of the author's text published before 2002, which the German works may take (editionCheck);
// its markup is CC BY 3.0 DE, credited (`credit`), the text itself in the public domain.
//
// Edition: the keyed text was measured against the scan of the collected edition of 1922, the last edition of the story
// in Schnitzler's lifetime (archive.org gesammeltewerk01schn, the University of Toronto's copy, set in roman type),
// collated word by word with archive.org's OCR of that scan, and every place where the two differ read on the page
// images. The keyed text departs from the print about fourteen times in a thousand words: keying slips ("wenig" for
// "wenn", "meinnen", "umgeschulten", "nervos", "Pzremysl", a capital "Helfen"), the capitals it sets after an
// exclamation or question mark or the print's dots where the print goes on in lower case ("Ha! ein obdachloser
// Leutnant", "als was? als was?"), the "Du" and "Euch" of the letter to Klara, which the print sets in lower case,
// apostrophes it adds or drops ("heut nacht", "drauf", "drum", "grad’ geträumt", "ang’fangen"), words and spellings of
// its own ("gezahlt" for "bezahlt", "kann" for "darf", "bisserl" for "bissel", "Bertha", "Tarock", "Contenance"), the
// print's dots it leaves out or sets as a colon, and one sentence the print does not have ("Was die für G’schichten
// gemacht hat, wie’s aus war"). Each is put right (ERRATA), so that the text is the 1922 print's: 158 errata.
// de.wikisource's transcription of the eleventh printing (Berlin: S. Fischer, 1906) was read as a second witness, and
// every place where it differs from the keyed text while the OCR agrees with it was read on the scan too: three more
// apostrophes the OCR had missed ("treff’!", "pfeif’!", "Gewehrgriff’"). The 1922 print is the author's final text of
// the story, and its title is the one the story is known by; the 1906 printing is titled "Lieutenant Gustl". Its
// misprint "irgenwas" is read as the keyed text corrects it ("irgendwas"). After the errata, twenty passages drawn at
// random (about 1,100 words) read against the page images showed no departure.
//
// Cleaning (printed): the keyed text's marks set as the print sets them, its »…« and its ›…‹ (for a title: „Grünen
// Tor“, „Madame Sans-Gêne“) as the print's „…“, its en dash as the print's long dash, its dots as the ellipsis and its
// straight apostrophe as the curved one. The print sets a space before ? ! : and ;, which German sets no longer, and
// spaces its dots; neither is kept.
//
// Paragraphs: the keyed text's, which the print's indents were read against; the print starts one more, after the
// waiter's „Na, freilich, Herr Leutnant; auf’m Fleck ist er tot geblieben.“ (PARAGRAPH_BREAKS).
//
// Left out: the heading and the author's name over the story, which the keyed text gives as headings, and nothing else:
// the 1922 print sets no dateline under the story, which the 1906 printing has ("Reichenau, 13.–17. Juli 1900.").
//
// Sections: the story has no parts of its own, so its passages are cited by the stage of the story they fall in, the
// passages divided into five equal runs: Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (TALE_STAGES.de in
// scripts/lib/corpus-rules.mjs). The print leaves a blank and sets a large initial once inside the story, where the
// night in the Prater ends and Gustl wakes at dawn ("Was ist denn? — He, Johann"): a scene break, so the passage after
// it opens after a hard break (`breakBefore`), which no merge crosses.
//
// Passages: grouped by storyUnits (bunte-steine.mjs), which groups with sectionUnits (die-elixiere-des-teufels.mjs:
// groupBlocks, which cuts a sentence longer than a card at its clauses, joins a fragment too short for a passage to a
// neighbour, closes and reopens a quotation a passage cuts, and reads every passage back against the text, so that
// nothing is left out).

import { taleStagesFor } from "../../lib/corpus-rules.mjs";
import { sections } from "./_dta.mjs";
import { editionCheck, textgridData, textgridDocument } from "./_textgrid.mjs";
import { storyUnits } from "./bunte-steine.mjs";
import { scenesOfBlocks } from "./das-schloss.mjs";
import { errataFor } from "./die-elixiere-des-teufels.mjs";

const ID = "leutnant-gustl";

/** The keyed text in the TextGrid Repository, and the SHA-256 of its TEI as served. */
export const TEXTGRID = { uri: "textgrid:v3v2.0", sha256: "226b7d9f88133ae3dcb72370f84f6a173a65ddfa74ab232b2ef8700e06c1e481" };
/** The headings the keyed text sets over the story: the author's name and the title. */
export const HEADINGS = ["Arthur Schnitzler", "Leutnant Gustl"];
/** The opening of the paragraph after the one scene break, as keyed (see the header). */
export const SCENE_BREAK = "Was ist denn? – He, Johann";
/** Where the print starts a paragraph that the keyed text runs on: [the words before, the words after], as keyed (p. 301). */
export const PARAGRAPH_BREAKS = [["auf'm Fleck ist er tot geblieben.«", "O, herrlich, herrlich!"]];
/** The keyed text's marks set as the print sets them, by kind, as often as `printed` makes each (see the header). */
const EXPECTED = { quotes: 155, dashes: 478, dots: 815, apostrophes: 943 };

/**
 * Errata, [as keyed (with the print's marks), as the 1922 print has it], each read on the page images of the scan;
 * page numbers are the print's.
 */
export const ERRATA = [
  // Keying slips.
  ["ja auf, wenig ich ihn", "ja auf, wenn ich ihn"], // p. 262
  ["wenn sie meinnen Brief", "wenn sie meinen Brief"], // p. 264
  ["aber nervos bin ich", "aber nervös bin ich"], // p. 265
  ["gerade diese umgeschulten Fechter", "gerade diese ungeschulten Fechter"], // p. 265
  ["wer ihnen dann Helfen möcht’", "wer ihnen dann helfen möcht’"], // p. 266
  ["Seine Hoheit in Pzremysl gehabt", "Seine Hoheit in Przemysl gehabt"], // p. 286
  ["Und grad der hat mir heut’ das Billett", "Und gerad der hat mir heut das Billett"], // p. 285
  ["halt’t man auf die Dauer", "halt’ man auf die Dauer"], // p. 286
  ["Bruder nicht ganz vergessene … Ah, ich", "Bruder nicht ganz vergessen“ … — Ah, ich"], // p. 298
  ["Sie’s Maul!“? Wie ist mir", "Sie’s Maul!“ Wie ist mir"], // p. 285
  // Words and spellings the print has otherwise.
  ["Naja, wer hat’s Geld?", "Na ja, wer hat’s Geld?"], // p. 263
  ["sitzt s’ alle weil da", "sitzt s’ alleweil da"], // p. 268
  ["der einzige Offizier herin gewesen", "der einzige Offizier hier gewesen"], // p. 269
  ["lieber noch ein bisserl …", "lieber noch ein bissel …"], // p. 269
  ["„Nur ein bisserl Geduld!“", "„Nur ein bissel Geduld!“"], // p. 269
  ["Das kann ich mir nicht gefallen lassen", "Das darf ich mir nicht gefallen lassen"], // p. 269
  ["ihn zusammenhauen — —", "ihn zusammen hauen — —"], // p. 271
  ["oder den Friedmaier:", "oder den Friedmair:"], // p. 274
  ["nachher so gegraust, daß", "nachher so gegraut, daß"], // p. 278
  ["hab’ ich angefangen — ein Bub", "hab’ ich ang’fangen — ein Bub"], // p. 283
  ["Das hab’ ich vorausgesehen", "Das hab’ ich voraus gesehen"], // p. 284
  ["es ist doch alles gezahlt", "es ist doch alles bezahlt"], // p. 284
  ["der Klara möcht’s doch tausendmal", "der Klara möchts doch tausendmal"], // p. 285
  ["Außer’m Kopetzky", "Außerm Kopetzky"], // p. 285
  ["mit der Bertha …", "mit der Berta …"], // p. 286
  ["in die Stadt hinunterg’fahren", "in die Stadt hinuntergefahren"], // p. 286
  ["im Sommer zum Verschmachten", "im Sommer zum verschmachten"], // p. 286
  ["muß gut ausgeschaut haben", "muß gut ausg’schaut haben"], // p. 286
  ["hat sich halbtot gelacht", "hat sich halb tot gelacht"], // p. 286
  ["einen dummen Buben g’heißen", "einen dummen Buben geheißen"], // p. 287
  ["Aufsteh’n! Aufsteh’n! Ah, so ist es besser!", "Aufstehn! Aufstehn! … Ah, so ist es besser!"], // p. 288
  ["noch manches gern seh’n, wird", "noch manches gern sehen, wird"], // p. 292
  ["stellen wir uns da her …", "stellen wir uns daher …"], // p. 292
  ["die Contenance verlieren", "die Kontenance verlieren"], // p. 293
  ["nie ohne Revolver ausgeh’n", "nie ohne Revolver ausgehn"], // p. 295
  ["weil ich mir noch immer einbild’", "weil ich mir immer noch einbild’"], // p. 296
  ["ich bin jetzt ganz rot geworden", "ich bin ganz rot geworden"], // p. 296
  ["Wer ist denn heut’ auf Wach’?", "Wer ist denn heut auf der Wach’?"], // p. 296
  ["auf dem Feld der Ehre", "auf dem Felde der Ehre"], // p. 296
  ["wenn sie schlaft …", "wenn sie schläft …"], // p. 297
  ["eine Zigarr’ an", "eine Zigarre an"], // p. 297
  ["wo die immer Tarock spielen", "wo die immer Tarok spielen"], // p. 299
  ["seine Tarockpartie hat", "seine Tarokpartie hat"], // p. 300
  ["mit dem Feuerburschen red’t er", "mit dem Feuerburschen redt’ er"], // p. 302
  ["gedacht … Was die für G’schichten gemacht hat, wie’s aus war … mein Lebtag", "gedacht … mein Lebtag"], // p. 289
  // Lower case, as the print goes on after an exclamation or question mark, its dots or a dash.
  ["Bravo! Bravo! …", "Bravo! bravo! …"], // p. 261
  ["geschickt … Auch eine schöne Gegend", "geschickt … auch eine schöne Gegend"], // p. 262
  ["gesprochen worden … Ja, so war’s", "gesprochen worden … ja, so war’s"], // p. 266
  ["Kampfunfähigkeit … Jawohl, du sollst", "Kampfunfähigkeit … jawohl, du sollst"], // p. 267
  ["wer das ist … Das Einfachste", "wer das ist … das Einfachste"], // p. 268
  ["Mir scheint gar … Ja, meiner Seel’", "Mir scheint gar … ja, meiner Seel’"], // p. 270
  ["kränken möcht’? … Die Mama, oder", "kränken möcht’? … die Mama, oder"], // p. 275
  ["Haha! Wenn das ganze Bataillon", "Haha! wenn das ganze Bataillon"], // p. 278
  ["als was? Als was? — Ja, was ist denn? Was ist denn?", "als was? als was? — Ja, was ist denn? was ist denn?"], // p. 279
  ["Haha! Ein schöner Rausch! Ein Mordsrausch! Ein Selbstmordsrausch!", "Haha! ein schöner Rausch! ein Mordsrausch! ein Selbstmordsrausch!"], // p. 279
  ["bei mir hätt’ … Jetzt würd’ ich", "bei mir hätt’ … jetzt würd’ ich"], // p. 279
  ["Haha! — Aber ich bin ja ganz", "Haha! — aber ich bin ja ganz"], // p. 280
  ["eigentümlich? … Es kann doch", "eigentümlich? … es kann doch"], // p. 281
  ["heut’? — Den vierten April", "heut’? — den vierten April"], // p. 281
  ["Ha! Ein obdachloser Leutnant", "Ha! ein obdachloser Leutnant"], // p. 281
  ["zu Haus? Aber was tu’ ich", "zu Haus? aber was tu’ ich"], // p. 281
  ["Haha! Da werden die Würmer", "Haha! da werden die Würmer"], // p. 287
  ["so ein Unsinn! Der Papa und", "so ein Unsinn! der Papa und"], // p. 290
  ["zwischen uns? Gern haben sie mich", "zwischen uns? gern haben sie mich"], // p. 290
  ["Vierundvierziger! Zur Schießstätte", "Vierundvierziger! zur Schießstätte"], // p. 292
  ["Teufelholen! — Der Komfortabelkutscher", "Teufelholen! — der Komfortabelkutscher"], // p. 293
  ["hm! — Was ist denn das?", "hm! — was ist denn das?"], // p. 294
  ["das macht … Ha! Mir scheint", "das macht … Ha! mir scheint"], // p. 295
  ["Heiliger Himmel! Gestern abend!", "Heiliger Himmel! gestern abend!"], // p. 295
  ["hab’ ich gar nicht! Gar keine Lust", "hab’ ich gar nicht! gar keine Lust"], // p. 295
  ["liebes G’sichtel! … Der kleine Fratz", "liebes G’sichtel! … der kleine Fratz"], // p. 298
  ["treff! — Was die sagen wird?", "treff’! — was die sagen wird?"], // p. 298
  ["ich auch! — Haha! Jetzt wird’s ernst", "ich auch! — Haha! jetzt wird’s ernst"], // p. 299
  ["nimmer notwendig! … Ah, für ihn", "nimmer notwendig! … ah, für ihn"], // p. 299
  ["Famos, famos! — Ganz harmlos", "Famos, famos! — ganz harmlos"], // p. 300
  ["um vier … Na wart’, mein Lieber", "um vier … na wart’, mein Lieber"], // p. 302
  // The letters Gustl thinks of writing, whose "du" and "euch" the print sets in lower case (p. 298).
  ["„Mein liebes Kind, Du hast wohl nicht gedacht“ … Ah,", "„Mein liebes Kind, du hast wohl nicht gedacht“ … — Ah,"],
  ["„Mein liebes Kind, ich danke Dir sehr“", "„Mein liebes Kind, ich danke dir sehr“"],
  ["ein letztes Lebewohl von Deinem Gustl", "ein letztes Lebewohl von deinem Gustl"],
  ["daß ich Euch allen manche Sorge", "daß ich euch allen manche Sorge"],
  ["ich habe Euch alle immer sehr lieb", "ich habe euch alle immer sehr lieb"],
  ["und ich hoffe, Du wirst noch einmal", "und ich hoffe, du wirst noch einmal"],
  ["und Deinen unglücklichen Bruder", "und deinen unglücklichen Bruder"],
  // Apostrophes the print sets where the keyed text has none, or none where it has one.
  ["sonst hätt’ ich heut’ wieder spielen", "sonst hätt’ ich heut wieder spielen"], // p. 264
  ["Doschintzky ist heut’ Fechtlehrer", "Doschintzky ist heut Fechtlehrer"], // p. 265
  ["daß die Steffi grad’ heut’ keine Zeit", "daß die Steffi grad heut’ keine Zeit"], // p. 268
  ["ich kann’s ja nicht d’rauf ankommen", "ich kann’s ja nicht drauf ankommen"], // p. 276
  ["Und wenn ihn heut’ nacht der Schlag", "Und wenn ihn heut nacht der Schlag"], // p. 276
  ["Punktum und Streusand d’rauf!", "Punktum und Streusand drauf!"], // p. 277
  ["Ich hab’ ihn immer d’rum fragen wollen", "Ich hab’ ihn immer drum fragen wollen"], // p. 278
  ["was mir heut’ passiert ist", "was mir heut passiert ist"], // p. 279
  ["kann heut’ noch keine Zwanzig sein", "kann heut noch keine Zwanzig sein"], // p. 279
  ["Aber weinen wirds’ schon — ah ja, weinen wirds’ …", "Aber weinen wird s’ schon — ah ja, weinen wird s’ …"], // p. 280
  ["Was werd’ ich im nächsten Jahr?", "Was werd ich im nächsten Jahr?"], // p. 281
  ["er wird sich nicht viel d’raus machen", "er wird sich nicht viel draus machen"], // p. 282
  ["eigentlich nicht viel d’rum gekümmert", "eigentlich nicht viel drum gekümmert"], // p. 283
  ["ich hab’s g’sehn’, wie sie mich", "ich hab’s g’seh’n, wie sie mich"], // p. 284
  ["da kümmert sich kein Mensch d’rum", "da kümmert sich kein Mensch drum"], // p. 285
  ["Warum soll’s grad der Ballert sein?", "Warum soll’s grad’ der Ballert sein?"], // p. 286
  ["ich muß grad geträumt haben", "ich muß grad’ geträumt haben"], // p. 286
  ["dann alle Monat’ —", "dann alle Monat —"], // p. 287
  ["bin ich zwölfmal d’rin gewesen", "bin ich zwölfmal drin gewesen"], // p. 288
  ["Wo sitz’ ich denn?", "Wo sitz ich denn?"], // p. 288
  ["wie damals in der Früh’, wie ich auf Vorposten", "wie damals in der Früh, wie ich auf Vorposten"], // p. 288
  ["Die wird grad hinausfahren", "Die wird grad’ hinausfahren"], // p. 289
  ["da könnt’ ich d’rauf schwören", "da könnt’ ich drauf schwören"], // p. 289
  ["Na, was wird’s machen? — Jetzt wird’s halt", "Na was wird s’ machen? — Jetzt wird s’ halt"], // p. 290
  ["Wer ging’ denn überhaupt mit", "Wer ging denn überhaupt mit"], // p. 290
  ["und daß ich mit Menschern herumlauf …", "und daß ich mit Menschern herumlauf’ …"], // p. 290
  ["oder in den sicher’n Tod", "oder in den sichern Tod"], // p. 290
  ["Die Tegetthoffsäule … so lang’ hat sie", "Die Tegetthoffsäule … so lang hat sie"], // p. 291
  ["nach Wiener Zeit erschieß? …", "nach Wiener Zeit erschieß’? …"], // p. 291
  ["wie ich auf euch pfeif! —", "wie ich auf euch pfeif’! —"], // p. 292
  ["Das wird heut’ ein schöner Tag", "Das wird heut ein schöner Tag"], // p. 293
  ["noch um achte in der Früh’ auf der Welt", "noch um achte in der Früh auf der Welt"], // p. 293
  ["die ganze G’schicht gedauert?", "die ganze G’schicht’ gedauert?"], // p. 293
  ["bin schon lang’ bei keiner gewesen", "bin schon lang bei keiner gewesen"], // p. 294
  ["Na, heut’ nach Tisch werd’ ich", "Na, heut nach Tisch werd’ ich"], // p. 294
  ["Die Klara gibt weniger d’rauf", "Die Klara gibt weniger drauf"], // p. 294
  ["die verurteilt sind, in der Früh’ noch ihren Kaffee", "die verurteilt sind, in der Früh noch ihren Kaffee"], // p. 295
  ["sie muß sich für heut’ abend frei machen", "sie muß sich für heut abend frei machen"], // p. 302
  ["um halb acht sind die Gewehrgriff, und", "um halb acht sind die Gewehrgriff’, und"], // p. 302
  ["Ich bin grad gut aufgelegt", "Ich bin grad’ gut aufgelegt"], // p. 302
  // Punctuation and the print's dots.
  ["Ja, richtig: Oratorium! Ich hab’", "Ja, richtig: Oratorium? Ich hab’"], // p. 261
  ["doch nur in die Kirche! Die Kirche", "doch nur in die Kirche. Die Kirche"], // p. 261
  ["„Unter Mitwirkung des Singvereins“! —", "„Unter Mitwirkung des Singvereins!“ —"], // p. 262
  ["besonders die Frau so blond", "besonders die Frau … so blond"], // p. 263
  ["hinausg’schmissen haben und daß ich", "hinausg’schmissen haben, und daß ich"], // p. 267
  ["„Pardon, pardon, wollen mich nicht hinauslassen?“ …", "„Pardon, pardon, wollen mich nicht hinauslassen?“"], // p. 268
  ["jetzt die Treppen hinunter: Oh, ein Major", "jetzt die Treppen hinunter … Oh, ein Major"], // p. 269
  ["er reißt schon dran! Was red’t er denn?", "er reißt schon dran. Was red’t er denn?"], // p. 270
  ["— habe die Ehre!“", "— habe die Ehre.“"], // p. 271
  ["hab’ ich geträumt? Hat er das wirklich", "hab’ ich geträumt? … Hat er das wirklich"], // p. 271
  ["Wer hat mir denn geholfen? Ah, der da", "Wer hat mir denn geholfen? … Ah, der da"], // p. 271
  ["wenn die wüßten! … — — Da ist das Café", "wenn die wüßten! … — Da ist das Café"], // p. 273
  ["„An seinem Sarge trauern …“ — Aber", "„An seinem Sarge trauern“ … — Aber"], // p. 275
  ["— — Und selbst, wenn er sich vorgenommen", "— — Und selbst wenn er sich vorgenommen"], // p. 276
  ["ist ja jetzt mehr als ich: ich bin ja", "ist ja jetzt mehr als ich … ich bin ja"], // p. 278
  ["noch ganz kahl und dunkel ist es, hu! Man könnt’ schier Angst kriegen Das ist", "noch ganz kahl … und dunkel ist es, hu! man könnt’ schier Angst kriegen … Das ist"], // p. 281
  ["Oho! — Na, lassen wir’s", "Oho! — Na lassen wir’s"], // p. 281
  ["noch ein paar waren dabei.. —", "noch ein paar waren dabei … —"], // p. 281
  ["Warum denn? — Ja, ich … ich weiß schon", "Warum denn? — Ja, ich ich weiß schon"], // p. 287
  ["Was ist? … Wo ja, träum’ ich denn?", "Was ist? … Wo … Ja, träum’ ich denn?"], // p. 288
  ["Ich seh’ nichts? Wo sind denn", "Ich seh’ nichts? … Wo sind denn"], // p. 288
  ["brennt eins an? Drei …", "brennt eins an? … Drei …"], // p. 288
  ["Und die Luft ganz wie damals", "Und die Luft … ganz wie damals"], // p. 288
  ["glaub’s noch nicht recht. — Da liegt", "glaub’s noch nicht recht — Da liegt"], // p. 289
  ["wenn’s noch die Adel’ wär’.. Nein", "wenn’s noch die Adel’ wär’ … Nein"], // p. 289
  ["einen andern haben … Freilich", "einen andern haben. … Freilich"], // p. 290
  ["gar nicht recht gewußt. — Ah was", "gar nicht recht gewußt — Ah was"], // p. 290
  ["sie noch nie ausg’schaut Da drüben stehen Wagen … Aber", "sie noch nie ausg’schaut … Da drüben stehen Wagen. … Aber"], // p. 291
  ["ins Kaffeehaus traust! — Ha! — „das möcht’ ich sehen“ ist gut!", "ins Kaffeehaus traust — Ha! — „das möcht’ ich sehen,“ ist gut!"], // p. 292
  ["vorübergeh’n … so stellen wir uns", "vorübergeh’n … so, stellen wir uns"], // p. 292
  ["wird er sagen; „heut’ früh", "wird er sagen, „heut’ früh"], // p. 292
  ["Wenn ich wollt’ könnt’ ich noch immer", "Wenn ich wollt’, könnt’ ich noch immer"], // p. 296
  ["hätt’ ich dabei sein mögen! — Da", "hätt’ ich dabei sein mögen — Da"], // p. 296
  ["noch andere Leut’ bedienen!", "noch andere Leut’ bedienen! —"], // p. 299
  ["im „Lohengrin“ bin ich zwölfmal", "im Lohengrin bin ich zwölfmal"], // p. 288
];

export const STAGES = taleStagesFor("de");

/**
 * The keyed text's marks as the print sets them (see the header), each change counted in `counts`: its guillemets,
 * double and single, as „…“; its en dash as the long dash; its three dots as the ellipsis; its straight apostrophe as
 * the curved one.
 */
export function printed(text, counts) {
  const count = (key) => {
    counts[key] = (counts[key] ?? 0) + 1;
  };
  return text
    .replace(/[»›]/g, () => (count("quotes"), "„"))
    .replace(/[«‹]/g, () => (count("quotes"), "“"))
    .replace(/–/g, () => (count("dashes"), "—"))
    .replace(/\.\.\./g, () => (count("dots"), "…"))
    .replace(/'/g, () => (count("apostrophes"), "’"));
}

/** The story's paragraphs as keyed, after the headings, checked to be paragraphs and nothing else. */
export function keyedParagraphs(tei) {
  const doc = textgridDocument(tei);
  const check = editionCheck(doc.edition);
  if (!check.passes || doc.edition.year !== 1961) throw new Error(`${ID}: the keyed text's printing is ${JSON.stringify(doc.edition)}`);
  const runs = [doc.front, doc.body, doc.back].flat().filter(Boolean).flatMap((div) => sections(div));
  if (runs.length !== 1 || JSON.stringify(runs[0].path) !== JSON.stringify([HEADINGS.join(" ")])) {
    throw new Error(`${ID}: the keyed text reads ${JSON.stringify(runs.map((run) => run.path))}`);
  }
  for (const block of runs[0].blocks) if (block.kind !== "p" || !block.text) throw new Error(`${ID}: a ${block.kind} block in the story`);
  const texts = runs[0].blocks.map((block) => block.text);
  for (const [before, after] of PARAGRAPH_BREAKS) {
    const at = `${before} ${after}`;
    const k = texts.findIndex((text) => text.includes(at));
    if (k < 0 || texts.filter((text) => text.split(at).length > 1).length !== 1 || texts[k].split(at).length !== 2) throw new Error(`${ID}: "${at}" is not found once`);
    const cut = texts[k].indexOf(at) + before.length;
    texts.splice(k, 1, texts[k].slice(0, cut), texts[k].slice(cut + 1));
  }
  return texts.map((text) => ({ kind: "p", text }));
}

/** The work's units: the story grouped by storyUnits (bunte-steine.mjs), cited by the stage of the story they fall in. */
export function workUnits(tei, helpers) {
  const made = errataFor(ERRATA, ID);
  const counts = {};
  const scenes = scenesOfBlocks(keyedParagraphs(tei), (text) => made.apply(printed(text, counts)), { what: ID, breaks: [SCENE_BREAK] });
  made.check();
  if (JSON.stringify(counts) !== JSON.stringify(EXPECTED)) throw new Error(`${ID}: the marks set were ${JSON.stringify(counts)}, not ${JSON.stringify(EXPECTED)}`);
  const units = storyUnits(scenes, helpers, { section: ID, what: ID });
  return units.map((unit, i) => ({ ...unit, section: STAGES[Math.floor((i * STAGES.length) / units.length)] }));
}

export default {
  id: ID,
  title: "Leutnant Gustl",
  englishTitle: "Lieutenant Gustl",
  language: "de",
  author: "Arthur Schnitzler",
  category: "novels",
  yearLabel: "1901",
  description:
    "Ein Bäckermeister beleidigt den jungen Leutnant Gustl nach einem Oratorium an der Garderobe, ohne dass Gustl ihn fordern kann, und Gustl verbringt die Nacht im Prater mit dem Entschluss, sich am Morgen zu erschießen, bis er im Kaffeehaus erfährt, dass den Bäcker in der Nacht der Schlag getroffen hat, ganz in seinem inneren Monolog erzählt.",
  credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:v3v2.0" },
  books: [
    {
      title: "Leutnant Gustl",
      load: () => textgridData(TEXTGRID.uri, { sha256: TEXTGRID.sha256 }),
      units: (tei, helpers) => {
        const units = workUnits(tei, helpers);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

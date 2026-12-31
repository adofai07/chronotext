// Wallenstein, Friedrich Schiller (1759–1805): the dramatic poem in its three parts, as three books, "Wallensteins
// Lager" (with the Prolog spoken at the reopening of the Weimar theatre in October 1798), "Die Piccolomini" and
// "Wallensteins Tod", first printed as "Wallenstein, ein dramatisches Gedicht", Tübingen: Cotta, 1800, in two parts.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text of the trilogy (the edition
// textgrid:twxm.0): the Prolog (textgrid:v0hv.0), Wallensteins Lager (textgrid:txtj.0), Die Piccolomini
// (textgrid:tz6r.0) and Wallensteins Tod (textgrid:v0nx.0), each fetched once from TextGrid's public tgcrud endpoint
// and pinned by SHA-256 (scripts/works/de/_textgrid.mjs). Their headers name the printing they were keyed from:
// Friedrich Schiller, Sämtliche Werke, "Auf Grund der Originaldrucke herausgegeben von Gerhard Fricke und Herbert G.
// Göpfert in Verbindung mit Herbert Stubenrauch", Band 1–5, 3. Auflage, München: Hanser, 1962, an edition of the
// author's text published before 2002, which the German works may take (editionCheck): its right as an edition has run
// out at home, and the US does not protect editing that is not original. Its markup is CC BY 3.0 DE, credited
// (`credit`); the text itself is in the public domain.
//
// Edition: no transcription of an old printing exists (Gutenberg's #6525 and #6549 come from Projekt Gutenberg-DE, and
// #6518 holds the Lager alone, in a later popular edition), and the old printings are set in Fraktur, which the corpus
// does not read by OCR. Hanser's edition gives the text of the first print of 1800 in the spelling of its day ("Tat",
// "sei", "Zweihundert Taler", "Querfeldein"), keeping its forms ("Daurende", "fodern", "kitzlichte", "Pasteien"); it
// capitalises the pronouns of address the print sets in lower case ("Ihr", "Euch"), sets no apostrophe where the print
// elides a vowel ("sags", "ists", "Wagstück"), but one before an "'s" standing for "das" ("führt 's Kommando"), and
// writes as one word what the print sets as two ("zusammenfanden", "herumgewesen"). The keyed text was measured against
// the print of 1800 (the Bayerische Staatsbibliothek's copy, MDZ bsb00074114 and bsb00074115): eight pages read word by
// word and mark by mark (first part pp. 24, 56, 104, 154, 214; second part pp. 38, 118, 198; about 1,100 words), the
// spelling folded away: one departure, a capital the print sets after an exclamation mark ("Ach! Und was wird"), about
// one in 1,000. It was then collated word by word with two witnesses, the MDZ's OCR of the same scans and the Gutenberg
// texts, and every place where both differ from the keyed text in a word was read on the scan: there the keyed text
// departs from the print in 49 places (ERRATA): words ("Da" for "Der" five times, "Und ein bedeutend Ziel" for "Um",
// "Werten" for "Werken", "Er hat mich überrascht" for "Es", "veletzen", an "es" left out of the oath), syllables the
// metre does not take ("geborene", "wahrhaftig", "Kriegsrecht", "lustiges", "wichtige", "Tagesmärsche", "Ich hab
// keine", "österreichischem", "Schwachsinniger"), words in another order ("Zu lange hab ich schon", "Denn soll es"),
// words run together ("weißalles", "derBurg"), one broken ("erlau ben") and a dash keyed as a hyphen ("Sommer- nicht").
// Each is put right in the edition's spelling.
//
// Cleaning: Directmedia's additions go (the "Entstanden" lines, its page numbers and milestones). The edition's marks
// are set as the print sets them: its »…« as the print's „…“, its spaced en dash as the print's long dash, its straight
// apostrophe as the curved one. In the oath Max reads in the Piccolomini (prose), the keyed text runs a stage direction
// into the text without its parentheses ("Die letzten Worte werden von Isolani nachgesprochen."), which goes with the
// other directions.
//
// Left out: the title pages, the lists of characters, the settings the acts open with, the Prolog's subtitle
// ("Gesprochen bei Wiedereröffnung der Schaubühne in Weimar im Oktober 1798"), and the stage directions, as in the
// other plays of the catalog: those between speeches, after a speaker's name and inside a speech, and one the keyed
// text sets as a paragraph of Buttler's speech ("Sein Gemüt arbeitet heftig, …", DIRECTION_PARAGRAPHS).
//
// Speakers: in capitals, as the edition heads them (WACHTMEISTER, ERSTER JÄGER, GRÄFIN), their full stop gone and an
// "und" between two in lower case (TROMPETER und REKRUT), as the cards read them. Four scenes give a speaker's lines as
// paragraphs outside any speech, after a direction that names her (UNNAMED): Thekla's lines as she comes in, her song
// "Der Eichwald brauset" and her monologue in the Piccolomini's third act, and the Gräfin's monologue in the fifth act
// of Wallensteins Tod.
//
// Sections: the Prolog ("Prolog"), the Lager's eleven scenes ("Erster Auftritt" … "Eilfter Auftritt"), and the five
// acts of each tragedy by act and scene ("Erster Aufzug, Erster Auftritt"), the scenes as the edition heads them
// ("Funfzehnter Auftritt", "Sechszehnter Auftritt"); the keyed text gives the acts as divisions alone, which are
// labelled as the print heads them ("Erster Aufzug").
//
// Passages: the plays are in verse, each line on a line of its own. groupPlayLines (scripts/lib/chunker.mjs, bound to
// German) groups the lines of a scene, two to six of a speech or a short exchange of several, each speech opening with
// its speaker's name, and keeps going to the end of the speaker's sentence; a quotation it cuts is closed and reopened
// after the next passage's first speaker's name. The oath, the one paragraph of prose, is cut at its sentences and
// clauses into pieces about a line long (PROSE_WIDTH), and each of its passages closes and reopens the quotation it
// stands in (OATH). A passage that carries on the speech the one before it ends with names its speaker again and
// records the seam (speechSeams, scripts/lib/repeats.mjs). The Prolog, which no one speaks by name, is grouped as verse
// paragraph by paragraph (groupVerses), each passage ending with a sentence. Nothing is left out.

import { speechSeams } from "../../lib/repeats.mjs";
import { sections } from "./_dta.mjs";
import { editionCheck, textgridData, textgridDocument } from "./_textgrid.mjs";

const ID = "wallenstein";

/** The keyed texts in the TextGrid Repository and the SHA-256 of each one's TEI as served. */
export const TEXTGRID = {
  prolog: { uri: "textgrid:v0hv.0", sha256: "d34245446abb643fe9243070869ad94b2e43f21850e3a0c3dc6de5fce64c7045" },
  lager: { uri: "textgrid:txtj.0", sha256: "3a842b8a04535ff36a6ffde31374cf3058a03e0b08b02cb80e3c3c07aca7b120" },
  piccolomini: { uri: "textgrid:tz6r.0", sha256: "fd3cb7dda926587b419982d181ab5d03de2437c2da530ab039ab51f57604ed95" },
  tod: { uri: "textgrid:v0nx.0", sha256: "5179899d9e00f7bc5a1587f562bb59863c640fc69dfc870b7af8a92cc9bccb1c" },
};
/** The edition the four belong to (an aggregation), linked from the credit. */
export const EDITION = "textgrid:twxm.0";
/** The printing Directmedia keyed them from, as each header names it, and its year. */
export const HANSER = {
  title: "Friedrich Schiller: Sämtliche Werke, Auf Grund der Originaldrucke herausgegeben von Gerhard Fricke und Herbert G. Göpfert in Verbindung mit Herbert Stubenrauch, Band 1–5, 3. Auflage, München: Hanser, 1962.",
  year: 1962,
};

/**
 * Errata, [as keyed, as the print of 1800 has it in the edition's spelling], each read on the scans of the print
 * (part and page of the print), each found once in its text.
 */
export const ERRATA = {
  prolog: [
    ["Und ein bedeutend Ziel vor Augen sehn,", "Um ein bedeutend Ziel vor Augen sehn,"], // I, p. 6
    ["Da Ehre höchste Staffeln rasch erstieg,", "Der Ehre höchste Staffeln rasch erstieg,"], // I, p. 7
  ],
  lager: [
    ["Sind Einheimische, geborene Böhmen,", "Sind Einheimische, geborne Böhmen,"], // I, p. 13
    ["Die da Terschka anführt, des Herzogs Schwager,", "Die der Terschka anführt, des Herzogs Schwager,"], // I, p. 16
    ["Kanus der Soldat wo besser kaufen? –", "Kanns der Soldat wo besser kaufen? –"], // I, p. 28
    ["Das Wort ist frei, sagt da General.", "Das Wort ist frei, sagt der General."], // I, p. 29
    ["Obs just seine Worte sind, weiß ich nicht;", "Obs just seine Wort sind, weiß ich nicht;"], // I, p. 30
    ["Besonders hat er gar kitzligte Ohren.", "Besonders hat er gar kitzlichte Ohren."], // I, p. 44
    ["Mögen sich die sein Joch auf laden,", "Mögen sich die sein Joch aufladen,"], // I, p. 60
    ["Von dem Himmel fällt ihm sein lustiges Los,", "Von dem Himmel fällt ihm sein lustig Los,"], // I, p. 70
  ],
  piccolomini: [
    ["Da Fürst nachher verschaffte mir in drei Tagen,", "Der Fürst nachher verschaffte mir in drei Tagen,"], // I, p. 87
    ["Schnell, auf dem nächstem Wege, langt er an,", "Schnell, auf dem nächsten Wege, langt er an,"], // I, p. 103
    ["Der wahrhaftig wichtig ist und groß. Wo eine", "Der wahrhaft wichtig ist und groß. Wo eine"], // I, p. 131
    ["Frühling und Sommer- nicht", "Frühling und Sommer – nicht"], // I, p. 134
    ["Gereiniget war Böheim von den Sachsen,", "Gereiniget ward Böheim von den Sachsen,"], // I, p. 136
    ["Und das war nun mein Dank dafür, daß ich,", "Und was war nun mein Dank dafür, daß ich,"], // I, p. 143
    ["Den Tod nach Kriegsrecht!", "Den Tod nach Kriegesrecht!"], // I, p. 146
    ["Denn soll es eine wichtige Nacht sein, hör ich,", "Denn es soll eine wichtge Nacht sein, hör ich,"], // I, p. 153
    ["Wohl dir! wenn sie den Kranz dir nicht veletzen.", "Wohl dir! wenn sie den Kranz dir nicht verletzen."], // I, p. 170
    ["Da Generalleutenant steht auf. Gebt acht!", "Der Generalleutenant steht auf. Gebt acht!"], // I, p. 201
    ["Mein Sohn istmündig.", "Mein Sohn ist mündig."], // I, p. 209
    ["Er keineswegs – Was er von uns will,", "Er keinesweges – Was er von uns will,"], // I, p. 217
    ["Mein Sohn weißalles.", "Mein Sohn weiß alles."], // I, p. 232
    ["Bleibt biszum Abend.", "Bleibt bis zum Abend."], // I, p. 234
    ["Eid erlau ben wird. Die letzten Worte werden von Isolani nachgesprochen. Wie wir", "Eid es erlauben wird. Wie wir"], // I, p. 188
  ],
  tod: [
    ["Wie? Sollt ichs nun in Ernst erfüllen müssen,", "Wie? Sollt ichs nun im Ernst erfüllen müssen,"], // II, p. 12
    ["Er hat mich überrascht – Es kam zu schnell", "Es hat mich überrascht – Es kam zu schnell"], // II, p. 13
    ["Aus meinen eignen Werten baut sich auf,", "Aus meinen eignen Werken baut sich auf,"], // II, p. 14
    ["Es steht der Rheingraf nur vier Tagesmärsche", "Es steht der Rheingraf nur vier Tagemärsche"], // II, p. 23
    ["Komm, Schwester, weil er esbefiehlt.", "Komm, Schwester, weil er es befiehlt."], // II, p. 103
    ["Der Schwede sagt uns Hülfe zu, laßt uns", "Der Schwede sagt uns Hilfe zu, laßt uns"], // II, p. 126
    ["O Nichte, dann ist er nichtweit!", "O Nichte, dann ist er nicht weit!"], // II, p. 132
    ["Hinweg! Zu lange hab ich schon gezaudert.", "Hinweg! Zu lange schon hab ich gezaudert."], // II, p. 144
    ["Hoffnung! Ich hab keine.", "Hoffnung! Ich habe keine."], // II, p. 144
    ["Denk, was der Fürst von je mir angetan,", "Denk, was der Fürst von je an mir getan,"], // II, p. 148
    ["Da festestehen, mein ich, wo er fiel.", "Da feste stehen, mein ich, wo er fiel."], // II, p. 158
    ["Und schnell, wenn wirs nicht raschentschlossen hindern,", "Und schnell, wenn wirs nicht rasch entschlossen hindern,"], // II, p. 158
    ["Ließ ich noch zwei Basteien schnell errichten.", "Ließ ich noch zwei Pasteien schnell errichten."], // II, p. 165
    ["In österreichischem Blute satt gebadet.", "In österreichschem Blute satt gebadet."], // II, p. 176
    ["Sie schlägt die Augenauf.", "Sie schlägt die Augen auf."], // II, p. 184
    ["Ach! und was wird aus Ihrer Mutter werden,", "Ach! Und was wird aus Ihrer Mutter werden,"], // II, p. 198
    ["NachNeustadt.", "Nach Neustadt."], // II, p. 202
    ["Geht jezt – Habt Ihr nach Hauptmann Deveroux", "Geht jetzt – Habt Ihr nach Hauptmann Deveroux"], // II, p. 204
    ["Hört, was ich tunwill!", "Hört, was ich tun will!"], // II, p. 215
    ["Schwachsinniger Alter!", "Schwachsinnger Alter!"], // II, p. 239
    ["Nieder mitihm!", "Nieder mit ihm!"], // II, p. 240
    ["Flieht! Flieht! Sie morden", "Flieht! Flieht! Sie ermorden"], // II, p. 243
    ["Erstochen auf derBurg.", "Erstochen auf der Burg."], // II, p. 243
    ["Hilf! Hilf derHerzogin!", "Hilf! Hilf der Herzogin!"], // II, p. 243
  ],
};

/** Paragraphs the keyed text sets inside a speech that are stage directions, left out with the others. */
export const DIRECTION_PARAGRAPHS = ["Sein Gemüt arbeitet heftig, er versucht zu reden und vermag es nicht. Endlich nimmt er den Degen vom Gehänge und reicht ihn dem Piccolomini."];

/** The scenes whose speaker's lines the keyed text gives as paragraphs outside any speech, and who speaks them. */
export const UNNAMED = {
  piccolomini: { "Dritter Aufzug, Vierter Auftritt": "THEKLA", "Dritter Aufzug, Siebenter Auftritt": "THEKLA", "Dritter Aufzug, Neunter Auftritt": "THEKLA" },
  tod: { "Fünfter Aufzug, Achter Auftritt": "GRÄFIN" },
};

/** The acts, as the print heads them. */
const ACTS = ["Erster Aufzug", "Zweiter Aufzug", "Dritter Aufzug", "Vierter Aufzug", "Fünfter Aufzug"];
/** The three parts: their books' titles, their keyed texts, and whether they have acts and how many scenes. */
const PARTS = [
  { title: "Wallensteins Lager", key: "lager", acts: 0, scenes: 11 },
  { title: "Die Piccolomini", key: "piccolomini", acts: 5, scenes: 31 },
  { title: "Wallensteins Tod", key: "tod", acts: 5, scenes: 63 },
];
/** The Prolog's longest sentence, in lines, that a passage keeps whole (groupVerses keeps eight unless told so). */
const PROLOG_SENTENCE_LINES = 14;
/** Lines longer than this are prose (the oath), cut at their sentences and clauses into pieces about a line long. */
const PROSE_WIDTH = 100;
/** A speaker's name as the cards read it (SPEAKER_RE in src/components/SortableCard.tsx). */
const NAME = /^\p{Lu}[\p{Lu}\p{M}ß’', -]*(?: und \p{Lu}[\p{Lu}\p{M}ß’', -]*)*(?:\p{Lu}|\p{M}|ß)$/u;

/**
 * The edition's marks as the print sets them, counting each change: »…« as „…“, the spaced en dash as the print's long
 * dash, the straight apostrophe as the curved one.
 */
export function printedMarks(text, counts) {
  const count = (key, out) => () => ((counts[key] = (counts[key] ?? 0) + 1), out);
  return text.replace(/»/g, count("quotes", "„")).replace(/«/g, count("quotes", "“")).replace(/–/g, count("dashes", "—")).replace(/'/g, count("apostrophes", "’"));
}

/** A reading of one keyed text: `read(line)` makes its errata and sets its marks; `check()` throws on any erratum not made once. */
function reading(key) {
  const errata = ERRATA[key];
  const made = errata.map(() => 0);
  const counts = {};
  return {
    counts,
    read: (line) =>
      printedMarks(
        errata.reduce((out, [from, to], i) => {
          if (!out.includes(from)) return out;
          made[i] += out.split(from).length - 1;
          return out.replaceAll(from, to);
        }, line),
        counts,
      ),
    check: () => made.forEach((n, i) => {
      if (n !== 1) throw new Error(`${ID}: the erratum "${errata[i][0]}" was made ${n} times, not once`);
    }),
  };
}

/** A keyed text read as teiDocument reads it, its printing checked against the edition named in the header. */
function keyedText(xml, what) {
  const doc = textgridDocument(xml);
  if (doc.edition.title !== HANSER.title || doc.edition.year !== HANSER.year || !editionCheck(doc.edition).passes) throw new Error(`${ID}: ${what} was keyed from "${doc.edition.title}"`);
  return doc;
}

/** A speaker's name as printed, as the cards read it: its full stop gone, an "und" between two in lower case. */
export function speakerName(printed, where) {
  const name = printed.replace(/[\s.,]+$/, "").replace(/ UND /g, " und ");
  if (!NAME.test(name)) throw new Error(`${ID}: ${where}: no name the cards read for "${printed}"`);
  return name;
}

/**
 * The Prolog as verse paragraphs, each a list of lines: the keyed text sets each line as a paragraph and marks the
 * print's spaces between the verse paragraphs with a line break between them. Its subtitle (the first paragraph, set
 * in the middle) is left out.
 */
export function readProlog(xml) {
  keyedText(xml, "the Prolog");
  const body = xml.slice(xml.indexOf("<body"), xml.indexOf("</body>"));
  const r = reading("prolog");
  const tokens = [...body.matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>|<lb\b[^>]*\/>/g)];
  const paragraphs = [[]];
  let subtitle = 0;
  for (const [, attrs, inner] of tokens) {
    if (inner === undefined) {
      if (paragraphs.at(-1).length) paragraphs.push([]);
      continue;
    }
    if (/rend="zenoPC"/.test(attrs ?? "")) {
      subtitle += 1;
      continue;
    }
    const line = inner.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().normalize("NFC");
    if (line) paragraphs.at(-1).push(r.read(line));
  }
  r.check();
  if (subtitle !== 1) throw new Error(`${ID}: the Prolog's subtitle found ${subtitle} times`);
  return paragraphs.filter((p) => p.length);
}

/**
 * One part's scenes: [{ label, speeches: [{ speaker, lines }] }], the stage directions left out. A speech's lines are
 * its verse lines, and a paragraph of prose (the oath) is one line, which groupPlayLines cuts (PROSE_WIDTH).
 */
export function readPart(xml, part) {
  const doc = keyedText(xml, part.title);
  const r = reading(part.key);
  const unnamed = UNNAMED[part.key] ?? {};
  const scenes = [];
  let act = -1;
  const usedUnnamed = new Set();
  let directions = 0;
  for (const run of sections(doc.body)) {
    if (!run.path.length) {
      if (run.blocks.some((b) => b.kind !== "cast")) throw new Error(`${ID}: ${part.title} has text outside any scene`);
      continue;
    }
    if (run.path.length !== 1 || !/Auftritt$/.test(run.path[0])) throw new Error(`${ID}: ${part.title}: a division "${run.path.join(" / ")}"`);
    const scene = run.path[0];
    if (part.acts && scene === "Erster Auftritt") act += 1;
    const label = part.acts ? `${ACTS[act]}, ${scene}` : scene;
    const speeches = [];
    for (const block of run.blocks) {
      if (block.within?.length) throw new Error(`${ID}: ${label}: a block within ${block.within}`);
      if (block.kind === "stage") continue;
      if (block.kind === "p") {
        const speaker = unnamed[label];
        if (!speaker) throw new Error(`${ID}: ${label}: a paragraph outside any speech: "${block.text.slice(0, 60)}"`);
        usedUnnamed.add(label);
        const last = speeches.at(-1);
        if (last?.unnamed) last.lines.push(r.read(block.text));
        else speeches.push({ speaker, lines: [r.read(block.text)], unnamed: true });
        continue;
      }
      if (block.kind !== "sp") throw new Error(`${ID}: ${label}: a ${block.kind} block`);
      const lines = [];
      for (const piece of block.parts) {
        if (piece.kind === "stage") continue;
        if (piece.kind === "lg") lines.push(...piece.lines.map((line) => r.read(line)));
        else if (DIRECTION_PARAGRAPHS.includes(piece.text)) directions += 1;
        else lines.push(r.read(piece.text));
      }
      if (lines.length) speeches.push({ speaker: speakerName(block.speaker ?? "", label), lines });
    }
    if (!speeches.length) throw new Error(`${ID}: ${label} has no speech`);
    scenes.push({ label, speeches: speeches.map(({ speaker, lines }) => ({ speaker, lines })) });
  }
  r.check();
  for (const label of Object.keys(unnamed)) if (!usedUnnamed.has(label)) throw new Error(`${ID}: no unnamed lines in ${label}`);
  if (directions !== (part.key === "tod" ? 1 : 0)) throw new Error(`${ID}: ${part.title}: ${directions} directions keyed as paragraphs`);
  if (scenes.length !== part.scenes) throw new Error(`${ID}: ${part.title} has ${scenes.length} scenes, not ${part.scenes}`);
  if (part.acts && act !== part.acts - 1) throw new Error(`${ID}: ${part.title} has ${act + 1} acts`);
  for (const { label, speeches } of scenes) for (const { lines } of speeches) for (const line of lines) {
    if (/[»«–'‹›]|\s{2}|^\s|\s$/.test(line)) throw new Error(`${ID}: ${label}: a line with the edition's marks or blanks: "${line}"`);
  }
  return { scenes, counts: r.counts };
}

/** The Prolog's units: each verse paragraph grouped by groupVerses, a passage ending with a sentence. */
export function prologUnits(paragraphs, groupVerses) {
  return paragraphs.flatMap((lines, p) =>
    groupVerses(
      lines.map((text, i) => ({ verse: i + 1, text })),
      { joiner: "\n", sentenceMaxVerses: PROLOG_SENTENCE_LINES },
    ).map(({ text }, i) => ({
      section: "Prolog",
      text,
      ...(p > 0 && i === 0 ? { joinBefore: "\n\n" } : {}),
    })),
  );
}

/**
 * The oath Max reads (Die Piccolomini, the fourth act's first scene), one quotation in prose over four passages:
 * groupPlayLines closes and reopens a „…“ it cuts only in the passages that hold one of its marks, so the passages
 * between its first and its last are given the marks here, recorded as the grouping's own (`opens`, `closes`), so that
 * a merge drops them again.
 */
export const OATH = { scene: "Vierter Aufzug, Erster Auftritt", speaker: "MAX", first: "„Nachdem unser hochgebietender", last: "Unterschrift unsers Namens.“", inside: 2 };

/** The passages between the oath's first and last, each closed and reopened (see OATH). */
function quoteOath(units) {
  const a = units.findIndex((unit) => unit.text.includes(OATH.first));
  const b = units.findIndex((unit) => unit.text.includes(OATH.last));
  if (a < 0 || b < a + 1 || b - a - 1 !== OATH.inside) throw new Error(`${ID}: the oath's passages are ${a}–${b}`);
  const label = `${OATH.speaker}. `;
  return units.map((unit, i) => {
    if (i <= a || i >= b) return unit;
    if (!unit.text.startsWith(label) || /[„“]/.test(unit.text)) throw new Error(`${ID}: an oath passage "${unit.text.slice(0, 60)}"`);
    return { ...unit, text: `${label}„${unit.text.slice(label.length)}“`, opens: "„", closes: "“" };
  });
}

/** One part's units: each scene's speeches grouped, each passage with the seams it keeps for a later merge. */
export function partUnits(scenes, groupPlayLines) {
  return scenes.flatMap((scene) => {
    const passages = groupPlayLines(scene.speeches, { proseWidth: PROSE_WIDTH });
    const seams = speechSeams(passages, scene.speeches, { what: `${ID}: ${scene.label}` });
    const units = passages.map((text, i) => ({ section: scene.label, text, ...seams[i] }));
    return scene.label === OATH.scene && units.some((unit) => unit.text.includes(OATH.first)) ? quoteOath(units) : units;
  });
}

/** Loads one keyed text, pinned. */
const load = (key) => textgridData(TEXTGRID[key].uri, { sha256: TEXTGRID[key].sha256 });

export default {
  id: ID,
  title: "Wallenstein",
  englishTitle: "Wallenstein",
  language: "de",
  author: "Friedrich Schiller",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1800",
  description: "Vom Lager vor Pilsen über die Tafel der Generale und den Pakt mit den Schweden bis zum Mord in Eger, Schillers dramatisches Gedicht vom Friedländer in seinen drei Teilen, mit dem Prolog.",
  credit: { text: "TextGrid Repository", url: `https://textgridrep.org/${EDITION}` },
  // Lines of verse stay on their own lines when passages are joined.
  joiner: "\n",
  books: PARTS.map((part) => ({
    title: part.title,
    load: async () => ({ prolog: part.key === "lager" ? await load("prolog") : null, xml: await load(part.key) }),
    units: ({ prolog, xml }, { groupPlayLines, groupVerses }) => [
      ...(prolog ? prologUnits(readProlog(prolog), groupVerses) : []),
      ...partUnits(readPart(xml, part).scenes, groupPlayLines),
    ],
  })),
};

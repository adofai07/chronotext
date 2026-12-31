// Ruy Blas, Victor Hugo (1802–1885): the drama in five acts in verse, first played at the Théâtre de la Renaissance on
// 8 November 1838 and published in Paris that month, with Hugo's preface (dated 25 November 1838) and the note he
// set after the play.
//
// Source: Project Gutenberg #60354, "Ruy Blas: Drame" (released 25 September 2019, updated 17 October 2024), which
// Ramon Pajares Box and Distributed Proofreaders transcribed from the Internet Archive's scan of the University of
// Toronto's copy (archive.org ruyblasdrame00hugouoft): Ruy Blas, drame, par Victor Hugo, Bruxelles, Société belge de
// librairie, Hauman et Cie, 1839 ("Œuvres de Victor Hugo", XXIV). The play is read from the ebook's HTML, which marks
// the speakers, the lines and the directions: pg60354-images.html from the mirror the build reads Gutenberg from,
// cached as .cache/web/fr/gutenberg/pg60354-images.html and pinned by its SHA-256 (HTML_SHA256); the plain-text file
// is pinned too (SHA256, gutenbergText in scripts/lib/sources/gutenberg.mjs).
//
// Edition: the Brussels printing of 1839 the plan chose, since no proofread transcription of the Paris first edition
// or of Hugo's final text is to be had. The plan named fr.wikisource's transcription of the same scan ("Ruy Blas",
// revision 13423582, Livre:Hugo - Ruy Blas, édition 1839.djvu), but measured against the scan it departs from the
// print in some 220 places in the acts alone, where the scan's OCR and the Gutenberg text agree against it: it
// modernises the print's spelling ("poète", "collège", "protège", "Shakespeare" for "poëte", "collége", "protége",
// "Shakspeare"), sets capitals after marks the print does not ("Ah ! C'est un coup de foudre" for "Ah! c'est"), and
// changes words and marks. The Gutenberg text was taken instead and collated word by word and mark by mark with the
// scan's OCR (the text layer of the Wikisource copy, read from Wikimedia Commons) and with the Wikisource text, and
// every place where it stood alone against both, or all three differed, was read on the page images.
//
// What the Gutenberg text changes, and what is done about it:
// - its transcribers set "ñ" in Spanish names the print spells with "n" ("Oñate", "Legañez", "doña"): the print's "n"
//   is put back (`letters`), as Hugo's note asks the reader to pronounce "Onate" as "Ognâté";
// - they set the print's ellipses, of two to five dots, mostly as three: kept as they give them, as typography;
// - they mended the print's slips without listing them: kept where the print's reading is a slip ("sans nulle doute",
//   "marche avec eux?" for "marche avec eux!", "six mille hommes." before "Qui vont pieds nus."), and the print's
//   reading put back where it reads ("Fernambouc", "Olivarez", "hangard", "déjeûné", "remercîment");
// - they misread or mistyped a few words and marks ("renier" for "renter", "mes soins" for "tes soins", "tous" for
//   "vous", "coule" for "s'écoule", "Il faut" for "il faut", "ciel" for "Ciel", "fit" for "fît", "tout-puissant" for
//   "tout puissant", "Je respire!" for "Je respire!!", a colon for a semicolon and the reverse): put right.
// The 20 errata (ERRATA) each give the scan's page. After them, nine random passages (about 430 words) read against
// the page images show no departure. The print's own forms stay: "poëte", "collége", "piége", "Shakspeare",
// "j'en convien", "je vous appartien", "alègrement", "deplaît", "emploîrai", "subitò", the bare capitals "A" and "O".
//
// What is taken: Hugo's preface, with its dateline; the five acts, from Don Salluste's "Ruy Blas, fermez la porte,
// —ouvrez cette fenêtre." to Ruy Blas's "Merci!"; and Hugo's closing note. Left out: the title pages, the list of
// characters with the actors of 1838 and the line on the setting, each act's title page and list of characters, the
// settings, the casts heading the scenes, the "FIN DU PREMIER ACTE." and the like, Hugo's one footnote to the preface
// (as every work leaves out footnotes) and its call, the table of contents, the transcribers' note and, as in the other
// plays of the catalog, the stage directions: those set apart and those after a speaker's name ("RUY BLAS, s'inclinant.",
// "LA DUÈGNE (révérence avec un signe de croix.)"). The names the print sets in small capitals inside a line ("Signez
// César", "Signé, Carlos") are typed as the transcription types them.
//
// Typography: French spacing on every line and paragraph as it is read (frenchSpacing in scripts/lib/french-spacing.mjs);
// the transcription's curly apostrophes stay. The print repeats « at the head of every line of a letter or a quotation
// in verse, the old way of carrying it on (Don Salluste's dictated letters, the king's letter, the threatening note):
// such a « becomes the » that carries a quotation on now (the guillemet de suite), as does the « with which the queen
// goes on reading the letter Ruy Blas has begun (Act V, scene 2).
//
// Speakers: in capitals as the print heads them (RUY BLAS, DON SALLUSTE, DON CÉSAR, LA REINE, DON GURITAN, CASILDA …),
// the transcription's "La DUCHESSE" set in capitals. Three scenes of one character open with no speaker's name under
// the cast line naming them (the queen's in Act II, Ruy Blas's in Act III, Don César's in Act IV): the name is given
// (SOLE). An alexandrine shared by several speakers keeps each part on its speaker's line.
//
// Passages: the acts are in verse, each line on a line of its own, grouped by groupPlayLines (scripts/lib/chunker.mjs,
// bound to French): two to six lines of a speech or a short exchange of several, each speech opening with its
// speaker's name, a passage going on to the end of the speaker's sentence, a quotation it cuts closed and reopened, and
// the seams recorded (speechSeams in scripts/lib/repeats.mjs). The preface and the note are prose, grouped with
// groupBlocks (scripts/lib/sources/prose-verse.mjs), which cuts a sentence longer than a card at its clauses and keeps
// a short sentence with its neighbours; the preface's dateline is a line of its own. Nothing is left out.
//
// Sections: "Préface", then one for each scene, cited as French cites a play, "Acte I, scène 1" to "Acte V, scène 4",
// with the print's numbering (five scenes in each of the first three acts, eight in Act IV, four in Act V), and
// "Note".

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { GUTENBERG_MIRROR, gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { groupBlocks, proseBlock, verseBlock } from "../../lib/sources/prose-verse.mjs";

export const GUTENBERG = 60354;
/** The SHA-256 of the plain-text file as the build's fetchText returns it. */
export const SHA256 = "ed0d7aefc8796b4df985600ecfedc82cce3bbcce2bcc17265902b325ef549af9";
/** The SHA-256 of the ebook's HTML, read from the mirror the build reads Gutenberg from. */
export const HTML_SHA256 = "54badee95aebed4fe1fea4786ecebfd36318d9186e884fc4777b11c744577417";

const ACTS = ["ACTE PREMIER.", "ACTE DEUXIÈME.", "ACTE TROISIÈME.", "ACTE QUATRIÈME.", "ACTE CINQUIÈME."];
const ROMAN = ["I", "II", "III", "IV", "V"];
const ORDINALS = ["PREMIÈRE", "DEUXIÈME", "TROISIÈME", "QUATRIÈME", "CINQUIÈME", "SIXIÈME", "SEPTIÈME", "HUITIÈME"];
/** The scenes of each act, as the print numbers them. */
export const SCENES = [5, 5, 5, 8, 4];
/** A speaker's name as the cards read it (SPEAKER_RE in src/components/SortableCard.tsx), "et" between two. */
const NAME = /^\p{Lu}[\p{Lu}\p{M}’', -]*(?: et \p{Lu}[\p{Lu}\p{M}’', -]*)*\p{Lu}$/u;

/** An element's words: tags out, entities read, blanks one space. */
const wordsOf = (html) => decodeEntities(html.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();

/**
 * The book's blocks from the preface's heading to the table of contents' heading, in order, each { kind, cls, html }, after
 * taking out the page numbers, the preface's footnote (Hugo's own, which every work leaves out) and its call. Throws
 * where it meets an element it does not know.
 */
function bookBlocks(html, stats) {
  const start = html.indexOf('<h2 class="nobreak">PRÉFACE.</h2>');
  const end = html.indexOf('<h2 class="nobreak">TABLE.</h2>');
  if (start < 0 || end < start) throw new Error("ruy-blas: the book's bounds were not found in the HTML");
  let body = html.slice(start, end);
  body = body.replace(/<span class="pagenum" id="Page_[^"]*">[^<]*<\/span>/g, () => {
    stats.pageNumbers += 1;
    return "";
  });
  body = body.replace(/<a class="fnanchor pginternal" href="#Note_1" id="NoteRef_1">\[1\]<\/a>/, () => {
    stats.noteCalls += 1;
    return "";
  });
  body = body.replace(/<div class="footnotes">[\s\S]*?<\/div>\s*<\/div>/, () => {
    stats.notes += 1;
    return "";
  });
  const blocks = [];
  const re = /<(h2|h3)\b[^>]*>([\s\S]*?)<\/\1>|<p(?: class="([^"]*)")?(?: id="[^"]*")?>([\s\S]*?)<\/p>|<div class="poem"><div class="stanza">([\s\S]*?)<\/div>\s*<\/div>|<ul class="pers">[\s\S]*?<\/ul>|<table class="reparto"[^>]*>[\s\S]*?<\/table>|<hr[^>]*>|<\/?div[^>]*>|(\S[\s\S]*?)(?=<|$)/g;
  for (let m; (m = re.exec(body)); ) {
    if (m[6] !== undefined) throw new Error(`ruy-blas: text outside any element: "${m[6].slice(0, 60)}"`);
    if (m[1]) blocks.push({ kind: m[1], html: m[2] });
    else if (m[4] !== undefined) blocks.push({ kind: "p", cls: m[3] ?? "", html: m[4] });
    else if (m[5] !== undefined) blocks.push({ kind: "poem", html: m[5] });
    else if (/^<(ul|table)/.test(m[0])) blocks.push({ kind: "cast", html: m[0] });
  }
  for (const block of blocks) if (/<(?!\/?(?:i|small|sup|span class="(?:indic|smcap)"|span|br|p)\b)[^>]*>/.test(block.html) && block.kind !== "cast") throw new Error(`ruy-blas: a tag the reader does not know in "${block.html.slice(0, 80)}"`);
  return blocks;
}

/**
 * Reads the book: [{ label, paragraphs }] for the preface and the closing note, and [{ act, label, speeches:
 * [{ speaker, lines }] }] for the scenes, with what was left out (`left`) and `stats`. Options:
 * - `sole`: { scene label: speaker } for a scene of one character, whose speech the print opens with no name (the
 *   scene's cast line names its speaker: "LA REINE, seule.");
 * - `openEnds`: the last lines of the speeches that end inside a quotation the next speaker goes on reading;
 * - `errata`: [as transcribed, as printed, times, { first }?], put right in the lines and paragraphs, each found as
 *   often as it says, or only its first occurrence (`first`) where the same words stand later as printed;
 * - `letters`: [as transcribed, as printed], the transcription's letters the print does not have, put back everywhere
 *   ("ñ" for the print's "n"), each counted in `stats.letters`.
 */
export function readRuyBlas(html, { sole = {}, openEnds = [], errata = [], letters = [] } = {}) {
  const stats = { pageNumbers: 0, noteCalls: 0, notes: 0, letters: 0, reopened: 0 };
  const left = { titles: [], casts: [], settings: [], directions: [], headingDirections: [], ends: [], recased: [] };
  const blocks = bookBlocks(html, stats);
  const prose = [];
  const scenes = [];
  let piece = null;
  let act = 0;
  let scene = null;
  let speech = null;
  for (const block of blocks) {
    const text = wordsOf(block.html);
    if (block.kind === "h2") {
      if (text === "PRÉFACE." || text === "NOTE.") {
        prose.push((piece = { label: text === "PRÉFACE." ? "Préface" : "Note", paragraphs: [] }));
        scene = speech = null;
        continue;
      }
      if (text !== ACTS[act]) throw new Error(`ruy-blas: act ${act + 1} is headed "${text}"`);
      act += 1;
      piece = scene = speech = null;
      continue;
    }
    if (block.kind === "h3") {
      const word = /^SCÈNE (\S+)\.$/.exec(text)?.[1];
      const expected = scenes.filter((s) => s.act === act).length + 1;
      if (ORDINALS.indexOf(word) + 1 !== expected) throw new Error(`ruy-blas: Acte ${ROMAN[act - 1]} heads its scene ${expected} "${text}"`);
      scenes.push((scene = { act, label: `Acte ${ROMAN[act - 1]}, scène ${expected}`, speeches: [] }));
      speech = null;
      continue;
    }
    if (block.kind === "cast") {
      left.casts.push(text);
      continue;
    }
    // A paragraph that held only a page number.
    if (block.kind === "p" && !text) continue;
    if (piece) {
      if (block.kind !== "p") throw new Error(`ruy-blas: a ${block.kind} in the ${piece.label}`);
      if (/^centra/.test(block.cls)) left.ends.push(text);
      else if (text) piece.paragraphs.push(text);
      continue;
    }
    if (!scene) {
      // An act's title page, its list of characters and its setting.
      if (block.kind !== "p") throw new Error(`ruy-blas: a ${block.kind} before a scene`);
      (block.cls.startsWith("dondeh") ? left.settings : left.titles).push(text);
      continue;
    }
    if (block.kind === "poem") {
      if (!speech) throw new Error(`ruy-blas: a song with no speaker in ${scene.label}`);
      for (const [, line] of block.html.matchAll(/<p class="i\d+[^"]*">([\s\S]*?)<\/p>/g)) speech.lines.push(wordsOf(line));
      continue;
    }
    if (block.kind !== "p") throw new Error(`ruy-blas: a ${block.kind} in ${scene.label}`);
    const cls = block.cls.split(/\s+/)[0];
    if (cls === "rol") {
      const printed = wordsOf(block.html.replace(/<span class="indic">[\s\S]*?<\/span>/g, "").replace(/\s*\([^)]*\)/g, "")).replace(/[\s.,;]+$/, "");
      if (printed !== text.replace(/\.$/, "")) left.headingDirections.push(text);
      // In capitals, as the print heads its speakers ("La DUCHESSE" is the transcription's).
      const speaker = printed.split(/ ET /i).map((part) => part.toLocaleUpperCase("fr")).join(" et ");
      if (speaker !== printed.split(/ ET /).join(" et ")) left.recased.push(printed);
      if (!NAME.test(speaker)) throw new Error(`ruy-blas: no name the cards read for "${text}"`);
      scene.speeches.push((speech = { speaker, lines: [] }));
      continue;
    }
    if (/^(?:quienes|quienesh)$/.test(cls)) {
      left.casts.push(text);
      continue;
    }
    if (/^(?:isuelta|isueltah|dondeh)$/.test(cls)) {
      left.directions.push(text);
      continue;
    }
    if (cls === "centra") {
      left.ends.push(text);
      continue;
    }
    if (!/^i\d+$/.test(cls)) throw new Error(`ruy-blas: a paragraph of class "${block.cls}" in ${scene.label}`);
    if (!speech && sole[scene.label]) scene.speeches.push((speech = { speaker: sole[scene.label], lines: [] }));
    if (!speech) throw new Error(`ruy-blas: ${scene.label} has words with no speaker: "${text.slice(0, 60)}"`);
    speech.lines.push(text);
  }
  const perAct = SCENES.map((_, a) => scenes.filter((s) => s.act === a + 1).length);
  if (perAct.join() !== SCENES.join()) throw new Error(`ruy-blas: the acts have ${perAct.join(", ")} scenes`);
  for (const s of scenes) if (!s.speeches.length || s.speeches.some((sp) => !sp.lines.length)) throw new Error(`ruy-blas: ${s.label} has a speech with no lines`);

  // The print's letters, then the errata, then French spacing.
  const items = [...prose.flatMap((p) => p.paragraphs.map((_, i) => [p.paragraphs, i])), ...scenes.flatMap((s) => s.speeches.flatMap((sp) => sp.lines.map((_, i) => [sp.lines, i])))];
  for (const [holder, key] of items) {
    holder[key] = letters.reduce((t, [from, to]) => {
      stats.letters += t.split(from).length - 1;
      return t.replaceAll(from, to);
    }, holder[key]);
  }
  for (const [wrong, right, times, { first } = {}] of errata) {
    let found = 0;
    for (const [holder, key] of items) {
      const n = holder[key].split(wrong).length - 1;
      if (n && !(first && found)) holder[key] = first ? holder[key].replace(wrong, right) : holder[key].replaceAll(wrong, right);
      found += first && found ? 0 : n;
    }
    if (found !== times) throw new Error(`ruy-blas: the erratum "${wrong}" is found ${found} times, not ${times}`);
  }
  // A « that opens a line of a quotation already open (the print repeats it at the head of every line of a letter, and
  // at the head of the queen's part of a letter Ruy Blas begins to read) is the old way of carrying a quotation on: it
  // becomes the » that does so now (the guillemet de suite).
  for (const s of scenes) {
    // A quotation one speaker leaves open, the next goes on with (`openEnds`).
    let open = 0;
    for (const sp of s.speeches) {
      sp.lines = sp.lines.map((line) => {
        let text = line;
        if (open > 0 && text.startsWith("«")) {
          text = `»${text.slice(1)}`;
          stats.reopened += 1;
        }
        for (const mark of text.replace(/^»/, "")) open += mark === "«" ? 1 : mark === "»" ? -1 : 0;
        if (open < 0) throw new Error(`ruy-blas: a » that closes nothing in ${s.label}: "${line}"`);
        return frenchSpacing(text);
      });
      // A letter that one speaker begins to read and another goes on with: the print closes the first's part nowhere.
      if (open && !openEnds.some((end) => frenchSpacing(end) === sp.lines.at(-1))) throw new Error(`ruy-blas: a quotation left open in ${s.label}: "${sp.lines.at(-1)}"`);
    }
  }
  for (const p of prose) p.paragraphs = p.paragraphs.map((paragraph) => frenchSpacing(paragraph));
  return { prose, scenes, left, stats };
}

/** A piece of prose's units, grouped and read back (groupBlocks), its last paragraph a dateline on a line of its own when `closing`. */
function proseUnits({ label, paragraphs }, helpers, closing) {
  const body = closing ? paragraphs.slice(0, -1) : paragraphs;
  const blocks = body.map((paragraph) => proseBlock(paragraph, " "));
  if (closing) blocks.push(verseBlock([paragraphs.at(-1)], "\n"));
  return groupBlocks(blocks, helpers, { what: `ruy-blas: ${label}`, commas: true, fragments: "before" }).map((unit, i) => ({
    section: label,
    ...unit,
    ...(i > 0 && unit.joinBefore === undefined ? { joinBefore: " " } : {}),
  }));
}

/** A scene's units: its speeches grouped by groupPlayLines, each line on a line of its own, with the seams speechSeams records. */
function sceneUnits(scene, { groupPlayLines }) {
  const passages = groupPlayLines(scene.speeches);
  const seams = speechSeams(passages, scene.speeches, { what: `ruy-blas: ${scene.label}` });
  return passages.map((text, i) => ({ section: scene.label, text, ...seams[i] }));
}

/** The print's words and marks where the transcription departs from it, each read on the scan (see the header). */
export const ERRATA = [
  ["se désoler? Il faut", "se désoler? il faut", 1], // scan page 14
  ["largement renier les", "largement renter les", 1], // p. 17 (scan page 37)
  ["secours du ciel!", "secours du Ciel!", 1], // p. 72 (scan page 92)
  ["qu’on fit ferrer", "qu’on fît ferrer", 1], // p. 85 (scan page 105)
  ["et Pernambouc,", "et Fernambouc,", 1], // p. 106 (scan page 126)
  ["S’il n’est Olivarès!", "S’il n’est Olivarez!", 1], // p. 111 (scan page 131)
  ["touche a mes soins", "touche a tes soins", 1], // p. 117 (scan page 137)
  ["qui suis tout-puissant, grâce", "qui suis tout puissant, grâce", 1], // p. 120 (scan page 140)
  ["Que tous ne pensiez", "Que vous ne pensiez", 1], // p. 121 (scan page 141)
  ["du bagne:", "du bagne;", 1], // p. 140 (scan page 160)
  ["du hangar sur", "du hangard sur", 1], // p. 141 (scan page 161)
  ["j’aurai déjeuné.", "j’aurai déjeûné.", 1], // p. 142 (scan page 162)
  ["qu’est ce que je réclame", "qu’est-ce que je réclame", 1], // p. 145 (scan page 165)
  ["Bois-moi çà!", "bois-moi ça!", 1, { first: true }], // p. 154 (scan page 174)
  ["Bois-moi çà!", "Bois-moi ça!", 1], // p. 154 (scan page 174)
  ["Je respire!", "Je respire!!", 1], // p. 179 (scan page 199)
  ["Lisez, donc.", "Lisez donc.", 1], // p. 193 (scan page 213)
  ["à flots coule", "à flots s’écoule", 1], // p. 194 (scan page 214)
  ["par l’ange!", "par l’ange:", 1], // p. 204 (scan page 224)
  ["un remerciement public", "un remercîment public", 1], // p. 211 (scan page 231)
];

/** The scenes of one character, whose speech the print opens with no name under the cast line naming them. */
export const SOLE = { "Acte II, scène 2": "LA REINE", "Acte III, scène 4": "RUY BLAS", "Acte IV, scène 2": "DON CÉSAR" };

/** Ruy Blas reads the letter's first two lines and the queen the rest (Act V, scene 2). */
export const OPEN_ENDS = ["»Ma reine seule peut conjurer la tempête..."];

export const OPTIONS = { sole: SOLE, openEnds: OPEN_ENDS, letters: [["ñ", "n"]], errata: ERRATA };

export default {
  id: "ruy-blas",
  title: "Ruy Blas",
  englishTitle: "Ruy Blas",
  language: "fr",
  author: "Victor Hugo",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  // Published in Paris in November 1838; the text is the Brussels printing of 1839.
  yearLabel: "1838",
  description:
    "Instrument de la vengeance de don Salluste contre la reine, son laquais Ruy Blas devient sous le nom de don César le ministre aimé de Marie de Neubourg, puis tue son maître et s'empoisonne, le drame en cinq actes avec la préface et la note de Hugo.",
  // Lines of verse stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: "Ruy Blas",
      load: async (helpers) => {
        await gutenbergText(helpers, GUTENBERG, SHA256);
        const url = `${GUTENBERG_MIRROR}/cache/epub/${GUTENBERG}/pg${GUTENBERG}-images.html`;
        return pinned(await helpers.fetchWeb(url, `fr/gutenberg/pg${GUTENBERG}-images.html`), HTML_SHA256, `ruy-blas: the HTML of Gutenberg #${GUTENBERG}`);
      },
      units: (html, helpers) => {
        const book = readRuyBlas(html, OPTIONS);
        const [preface, note] = book.prose;
        return [...proseUnits(preface, helpers, true), ...book.scenes.flatMap((scene) => sceneUnits(scene, helpers)), ...proseUnits(note, helpers, false)];
      },
    },
  ],
};

// Lorenzaccio, Alfred de Musset (1810–1857): the drama in five acts, in prose, written in 1834 and published that year
// in the second series of Un Spectacle dans un fauteuil, here in the text Musset revised for his Comédies et proverbes
// (1853), his final one, as the Charpentier collected edition prints it.
//
// Source: Project Gutenberg #22394, "Œuvres complètes de Alfred de Musset — Tome 4" (Comédies II), which Pierre
// Lacaze, Suzanne Lybarger and Distributed Proofreaders transcribed from the Bibliothèque nationale de France's scan
// (Gallica, ark:/12148/bpt6k200239f) of the Œuvres complètes d'Alfred de Musset, Paris, Charpentier (L. Hébert),
// 1888, tome IV. The play is read from the ebook's HTML, which keeps the print's œ (the plain-text file writes "oe")
// and marks its speaker headings, directions and songs: pg22394-images.html from the mirror the build reads Gutenberg
// from, cached as .cache/web/fr/gutenberg/pg22394-images.html and pinned by its SHA-256 (HTML_SHA256); the plain-text
// file, which the test reads the words from, is pinned too (SHA256, gutenbergText in scripts/lib/sources/gutenberg.mjs).
//
// Measured against the scan before it was trusted: the whole play was aligned word by word and mark by mark with the
// scan's own OCR (the text layer of the copy fr.wikisource proofreads, Livre:Musset - Œuvres complètes d'Alfred de
// Musset. Comédies II.djvu, read from Wikimedia Commons) and with fr.wikisource's separate transcription of the same
// pages ("Lorenzaccio", revision 5825647, validated); every place where the Gutenberg text stood alone against the
// other two, and every place where all three differed, was read on the page images. The transcription departs from
// the print in 16 places, about 0.5 in 1,000 words, all put right (ERRATA, each with its page): words misread or
// mistyped ("les sanglots" for "tes sanglots", "le ferai" and "veux" for "te ferai" and "peux", "va s'éclairer" for
// "va s'éclaircir", "travers" and "trouve" for "traverse" and "trouvé", "la" for "ta" twice), two words left out
// ("tout cela", "un à ma livrée") and one added ("et le zéphir"), two words in the wrong order ("en veut faire"), and
// marks (a full stop and a dash the print does not have, a comma for its semicolon, a comma it has). fr.wikisource's
// transcription, which normalises the print's "O" to "Ô" and drops or changes some of its marks, was not taken. After
// the errata, ten random passages (about 450 words) read against the page images show no departure.
//
// What is taken: the five acts, from the duke's "Qu'elle se fasse attendre encore un quart d'heure" to Côme's oath and
// address. Left out: the title lines, the list of characters and "La scène est à Florence"; the engravings and their
// captions; Musset's six notes (as every work leaves out footnotes, the author's own among them) and their calls; the
// "FIN DE L'ACTE …" lines; Paul de Musset's notice after the play; the "Traduction du livre XV des Chroniques
// florentines", Musset's source, which the volume prints after it; and, as in the other plays of the catalog, the stage
// directions: the scene settings ("Un jardin.—Clair de lune."), the cast lines, the directions set apart ("Ils
// s'éloignent.—Entre Maffio."), those after a speaker's name ("GIOMO, l'épée à la main.") and the one in parentheses
// inside a speech ("(Plus bas.)").
//
// Typography: French spacing on every paragraph as it is read (frenchSpacing in scripts/lib/french-spacing.mjs). The
// print's "O" before an invocation stays unaccented ("O honte! ô excès de misère!"), and the transcription's straight
// apostrophes and "..." stay. "François I<sup>er</sup>" is "François Ier", as the catalog writes it. Where a quotation
// runs on into a new paragraph, the print opens that paragraph with « again, the old way (the duke's letter that
// Catherine reads, signed "«Alexandre de Médicis.»", and the second paragraph of Côme's address); it becomes the » that
// carries a quotation on, as French sets it now.
//
// Speakers: in capitals as the print heads them (LE DUC, LORENZO, PHILIPPE, LA MARQUISE, L'ORFÈVRE …), "et" between
// two who speak together (PIERRE et THOMAS STROZZI), the name read outside the direction in italics around it
// ("Entre CATHERINE, lisant un billet." → CATHERINE). A heading that another follows is the scene's cast, a direction.
// One speech the print opens with no heading, at the head of page 212 after the direction "Il lui présente
// l'Évangile.", is Côme's oath, which the Gutenberg file runs on in the cardinal's speech: it is given to CÔME
// (UNNAMED). A speech that goes on after a direction stays one speech.
//
// Passages: groupPlayLines (scripts/lib/chunker.mjs, bound to French) groups each scene's speeches, each opening with
// its speaker's name. A speech is prose, each paragraph cut at its sentences and clauses into pieces about a line of
// the source long (PLAY_LINE_MAX, as the English plays' prose), and a passage keeps going to the end of the speaker's
// sentence, up to sentenceMax 640 (672 scaled), so that Côme's long closing period ends on a card; the songs (Giomo's
// "Quand je mourrai, mon échanson", the students' "Chantons la liberté") keep their lines. A passage that carries on
// the speech the one before it ends records its speaker and seam (speechSeams in scripts/lib/repeats.mjs).
// groupPlayLines joins the pieces of a paragraph with a plain space, which takes the narrow no-break space from
// before a » after a comma ("Bologne,\u202F»"); the space is set back before the seams are read. Nothing is left out.
//
// Sections: one for each scene, cited as French cites a play, "Acte I, scène 1" to "Acte V, scène 8", with the
// print's numbering (six scenes in Act I, seven in Acts II and III, eleven in Act IV and eight in Act V).

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { GUTENBERG_MIRROR, gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { pinned } from "../../lib/sources/pin.mjs";

export const GUTENBERG = 22394;
/** The SHA-256 of the plain-text file as the build's fetchText returns it. */
export const SHA256 = "32508a8ddff9f3f5f961cfc3b4a948e5b0b70cf62885f2436f0af4ab31054fc9";
/** The SHA-256 of the ebook's HTML, read from the mirror the build reads Gutenberg from. */
export const HTML_SHA256 = "ec3746b89e0d08d42de6a8abd9c08f6447238e1b8e9f8904eb512e45ef3d18ac";

/** The acts as the print heads them. */
const ACTS = ["ACTE PREMIER", "ACTE DEUXIÈME", "ACTE TROISIÈME", "ACTE QUATRIÈME", "ACTE CINQUIÈME"];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
/** The scenes of each act, as the print numbers them. */
export const SCENES = [6, 7, 7, 11, 8];
/** A speaker's name as the cards read it (SPEAKER_RE in src/components/SortableCard.tsx), "et" between two. */
const NAME = /^\p{Lu}[\p{Lu}\p{M}’', -]*(?: et \p{Lu}[\p{Lu}\p{M}’', -]*)*\p{Lu}$/u;

/** An element's words: tags out, entities read, blanks one space. */
const wordsOf = (html) => decodeEntities(html.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();

/**
 * The play as the HTML gives it, from the first act's heading to "FIN DE LORENZACCIO.": its blocks in order, each
 * { kind, html }, after taking out the six notes Musset added (their anchors in the text, the notes themselves) and the
 * engravings. Throws where it meets an element it does not know.
 */
function playBlocks(html, stats) {
  const start = html.indexOf("<h2>ACTE PREMIER</h2>");
  const end = html.indexOf("<h3>FIN DE LORENZACCIO.</h3>");
  if (start < 0 || end < start) throw new Error("lorenzaccio: the play's bounds were not found in the HTML");
  let body = html.slice(start, end);
  body = body.replace(/\s*<a id="FNanchor_([A-Z])"><\/a>\s*<a href="#Footnote_\1" class="pginternal">\s*<sup>\1<\/sup><\/a>/g, () => {
    stats.noteCalls += 1;
    return "";
  });
  body = body.replace(/<p class="footnote">[\s\S]*?<\/p>|<div class="footnote">[\s\S]*?<\/div>/g, () => {
    stats.notes += 1;
    return "";
  });
  body = body.replace(/<div class="figcenter">[\s\S]*?<\/div>/g, () => {
    stats.engravings += 1;
    return "";
  });
  const blocks = [];
  const re = /<(h2|h3)>([\s\S]*?)<\/\1>|<p class="(speaker|did)">([\s\S]*?)<\/p>|<p>([\s\S]*?)<\/p>|<div class="poem">([\s\S]*?)<\/div>\s*<\/div>|<hr class="empty">|(\S[\s\S]*?)(?=<|$)/g;
  for (let m; (m = re.exec(body)); ) {
    if (m[7] !== undefined) throw new Error(`lorenzaccio: text outside any element: "${m[7].slice(0, 60)}"`);
    if (m[1]) blocks.push({ kind: m[1], html: m[2] });
    else if (m[3]) blocks.push({ kind: m[3], html: m[4] });
    else if (m[5] !== undefined) blocks.push({ kind: "p", html: m[5] });
    else if (m[6] !== undefined) blocks.push({ kind: "poem", html: m[6] });
  }
  for (const block of blocks) if (/<(?!\/?(?:i|span class="sc"|span|sup|br|p|div class="stanza"|div)\b)[^>]*>/.test(block.html)) throw new Error(`lorenzaccio: a tag the reader does not know in "${block.html.slice(0, 80)}"`);
  return blocks;
}

/**
 * A speaker heading's name: its words outside the directions in italics, "et" between two ("PIERRE et THOMAS
 * STROZZI"; "Entre CATHERINE, lisant un billet." → CATHERINE).
 */
const headingName = (html) =>
  wordsOf(html.replace(/<i>[\s\S]*?<\/i>/g, " ").replace(/<span class="sc">et<\/span>/g, " et "))
    .replace(/\s+([,.;])/g, "$1")
    .replace(/^[\s.,;]+|[\s.,;]+$/g, "");

/**
 * Reads the play: [{ act, label, speeches: [{ speaker, lines }] }] for its scenes, each speech's paragraphs and the
 * lines of the songs in it its lines, with what was left out (`left`) and `stats`. A heading in the speaker's class
 * that is all in italics is the scene's setting; one that a speech follows names the speaker, before any direction in
 * italics after the name ("GIOMO, l'épée à la main." → GIOMO); one that another heading follows is the scene's cast,
 * a direction. Directions (class "did") and the directions in parentheses inside a speech ("(Plus bas.)") go; a
 * speech goes on after a direction until the next heading. `names` gives a name as the cards read it where the print's
 * is not one; `unnamed` gives the speaker of a speech the print opens with no heading, by the direction before it.
 * `errata`: [as transcribed, as printed, times], put right in the lines, each found as often as it says.
 */
export function readLorenzaccio(html, { names = {}, unnamed = {}, errata = [] } = {}) {
  const stats = { noteCalls: 0, notes: 0, engravings: 0, inlineDirections: 0, reopened: 0, unnamed: 0 };
  const left = { settings: [], casts: [], directions: [], headingDirections: [], ends: [] };
  const blocks = playBlocks(html, stats);
  const scenes = [];
  let act = 0;
  let scene = null;
  let speech = null;
  for (const [b, block] of blocks.entries()) {
    const text = wordsOf(block.html);
    if (block.kind === "h2") {
      if (text !== ACTS[act]) throw new Error(`lorenzaccio: act ${act + 1} is headed "${text}"`);
      act += 1;
      scene = speech = null;
      continue;
    }
    if (block.kind === "h3") {
      if (/^FIN DE L'ACTE /.test(text)) {
        left.ends.push(text);
        scene = speech = null;
        continue;
      }
      const number = text === "SCÈNE PREMIÈRE" ? 1 : ROMAN.indexOf(text.replace(/^SCÈNE /, "").replace(/\.$/, "")) + 1;
      const expected = scenes.filter((s) => s.act === act).length + 1;
      if (number !== expected) throw new Error(`lorenzaccio: Acte ${ROMAN[act - 1]} heads its scene ${expected} "${text}"`);
      scenes.push((scene = { act, label: `Acte ${ROMAN[act - 1]}, scène ${number}`, speeches: [] }));
      speech = null;
      continue;
    }
    if (!scene) throw new Error(`lorenzaccio: "${text.slice(0, 60)}" outside a scene`);
    if (block.kind === "speaker") {
      if (!/\p{L}/u.test(wordsOf(block.html.replace(/<i>[\s\S]*?<\/i>/g, "")))) {
        left.settings.push(text);
        continue;
      }
      const next = blocks[b + 1];
      if (next.kind !== "p" && next.kind !== "poem") {
        left.casts.push(text);
        continue;
      }
      const printed = headingName(block.html);
      const speaker = names[printed] ?? printed;
      if (!NAME.test(speaker)) throw new Error(`lorenzaccio: no name the cards read for "${printed}"`);
      if (text !== printed && text !== `${printed}.`) left.headingDirections.push(text);
      scene.speeches.push((speech = { speaker, lines: [] }));
      continue;
    }
    if (block.kind === "did") {
      left.directions.push(text);
      if (unnamed[text]) {
        if (blocks[b + 1]?.kind !== "p") throw new Error(`lorenzaccio: no speech after "${text}"`);
        scene.speeches.push((speech = { speaker: unnamed[text], lines: [] }));
        stats.unnamed += 1;
      }
      continue;
    }
    if (!speech) throw new Error(`lorenzaccio: ${scene.label} has words with no speaker: "${text.slice(0, 60)}"`);
    if (block.kind === "poem") {
      for (const [, line] of block.html.matchAll(/<p>([\s\S]*?)<\/p>/g)) speech.lines.push(wordsOf(line));
      continue;
    }
    // A paragraph of the speech, its directions in parentheses out.
    const paragraph = block.html.replace(/\s*\(<i>[^<]*<\/i>\)\s*/g, () => {
      stats.inlineDirections += 1;
      return " ";
    });
    speech.lines.push(wordsOf(paragraph));
  }
  if (stats.unnamed !== Object.keys(unnamed).length) throw new Error(`lorenzaccio: ${stats.unnamed} speeches given a speaker, not ${Object.keys(unnamed).length}`);
  const perAct = SCENES.map((_, a) => scenes.filter((s) => s.act === a + 1).length);
  if (perAct.join() !== SCENES.join()) throw new Error(`lorenzaccio: the acts have ${perAct.join(", ")} scenes`);
  for (const s of scenes) if (!s.speeches.length || s.speeches.some((sp) => !sp.lines.length)) throw new Error(`lorenzaccio: ${s.label} has a speech with no lines`);

  // The errata, then the typography: Gutenberg's -- (none in the HTML) and French spacing.
  for (const [wrong, right, times] of errata) {
    let found = 0;
    for (const s of scenes) {
      for (const sp of s.speeches) {
        sp.lines = sp.lines.map((line) => {
          const n = line.split(wrong).length - 1;
          found += n;
          return n ? line.replaceAll(wrong, right) : line;
        });
      }
    }
    if (found !== times) throw new Error(`lorenzaccio: the erratum "${wrong}" is found ${found} times, not ${times}`);
  }
  // A « that opens a paragraph of a quotation already open (a letter's signature, the second paragraph of Côme's
  // address) is the old way of carrying a quotation on: it becomes the » that does so now (the guillemet de suite).
  for (const s of scenes) {
    for (const sp of s.speeches) {
      let open = 0;
      sp.lines = sp.lines.map((line) => {
        let text = line;
        if (open > 0 && text.startsWith("«")) {
          text = `»${text.slice(1)}`;
          stats.reopened += 1;
        }
        for (const mark of text.replace(/^»/, "")) open += mark === "«" ? 1 : mark === "»" ? -1 : 0;
        if (open < 0) throw new Error(`lorenzaccio: a » that closes nothing in "${line.slice(0, 60)}"`);
        return frenchSpacing(text);
      });
      if (open) throw new Error(`lorenzaccio: a quotation left open in ${s.label}: "${sp.lines.at(-1).slice(0, 60)}"`);
    }
  }
  return { scenes, left, stats };
}

/**
 * A scene's units: its speeches grouped by groupPlayLines, prose cut at its sentences, with the seams speechSeams
 * records. groupPlayLines cuts a paragraph of prose after a comma, semicolon or colon and the blank after it, and
 * joins the pieces again with a plain space, which takes the narrow no-break space from before a » that follows the
 * mark ("Bologne,\u202F»"): the space is set back.
 */
function sceneUnits(scene, { groupPlayLines }, options) {
  const passages = groupPlayLines(scene.speeches, { proseWidth: PLAY_LINE_MAX, ...options }).map((text) => text.replace(/(?<=[,;:]) (?=»)/g, "\u202F"));
  const seams = speechSeams(passages, scene.speeches, { what: `lorenzaccio: ${scene.label}` });
  return passages.map((text, i) => ({ section: scene.label, text, ...seams[i] }));
}

/**
 * The print's words and marks where the transcription departs from it, each read on the scan (the page of the print,
 * then the scan's page in the Wikisource index; see the header): [as transcribed, as printed, times].
 */
export const ERRATA = [
  ["et cependant. Dieu sait", "et cependant Dieu sait", 1], // p. 8 (scan 12)
  ["baissez la tête, vous êtes", "baissez la tête; vous êtes", 1], // p. 41 (45)
  ["Médicis; mais hélas!", "Médicis; mais, hélas!", 1], // p. 41 (45)
  ["maudits soient les sanglots", "maudits soient tes sanglots", 1], // p. 47 (51)
  ["quand il travers l'air", "quand il traverse l'air", 1], // p. 49 (53)
  ["je le ferai peindre la Mazzafirra", "je te ferai peindre la Mazzafirra", 1], // p. 56 (60)
  ["si tu veux peindre un mauvais lieu", "si tu peux peindre un mauvais lieu", 1], // p. 57 (61)
  ["des anges; et le zéphir", "des anges; le zéphir", 1], // p. 58 (62)
  ["arranges-tu cela avec ta piété", "arranges-tu tout cela avec ta piété", 1], // p. 58 (62)
  ["en veux-tu à ma livrée", "en veux-tu un à ma livrée", 1], // p. 58 (62)
  ["ce qu'elle veut en faire", "ce qu'elle en veut faire", 1], // p. 61 (65)
  ["tout va s'éclairer", "tout va s'éclaircir", 1], // p. 62 (66)
  ["m'a trouve impassible", "m'a trouvé impassible", 1], // p. 108 (112)
  ["sur la cuirasse un cœur", "sur ta cuirasse un cœur", 1], // p. 138 (142)
  ["qui en découle.—Venez", "qui en découle. Venez", 1], // p. 182 (186)
  ["joyau de la couronne", "joyau de ta couronne", 1], // p. 191 (195)
];

/**
 * The speech the print opens with no heading, at the head of its page after the direction before it (p. 212): Côme's
 * oath, "Je le jure à Dieu et à vous, cardinal.", which the Gutenberg file runs on in the cardinal's speech.
 */
export const UNNAMED = { "Il lui présente l'Évangile.": "CÔME" };

export const OPTIONS = { unnamed: UNNAMED, errata: ERRATA };

export default {
  id: "lorenzaccio",
  title: "Lorenzaccio",
  englishTitle: "Lorenzaccio",
  language: "fr",
  author: "Alfred de Musset",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  // First published in Un Spectacle dans un fauteuil (1834); the text is the 1853 revision.
  yearLabel: "1834",
  description:
    "Pour délivrer Florence du duc Alexandre de Médicis, son cousin, Lorenzo s'est fait le compagnon de ses débauches ; il le tue, mais les républicains ne bougent pas, Lorenzo est assassiné à Venise et Côme de Médicis prend le pouvoir, le drame en cinq actes.",
  // Lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: "Lorenzaccio",
      load: async (helpers) => {
        await gutenbergText(helpers, GUTENBERG, SHA256);
        const url = `${GUTENBERG_MIRROR}/cache/epub/${GUTENBERG}/pg${GUTENBERG}-images.html`;
        return pinned(await helpers.fetchWeb(url, `fr/gutenberg/pg${GUTENBERG}-images.html`), HTML_SHA256, `lorenzaccio: the HTML of Gutenberg #${GUTENBERG}`);
      },
      units: (html, helpers) => readLorenzaccio(html, OPTIONS).scenes.flatMap((scene) => sceneUnits(scene, helpers, { sentenceMax: 640 })),
    },
  ],
};

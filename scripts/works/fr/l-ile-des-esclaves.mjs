// L'Île des esclaves, Marivaux (1688–1763): the comédie in one act and in prose, first played by the Comédiens
// italiens on 5 March 1725 and printed the same year, the year given (`yearLabel`).
//
// Source: fr.wikisource's transcription of the scan pages 416 to 428 of "Livre:Œuvres de Marivaux - théâtre complet,
// 1878.djvu" (Théâtre complet de Marivaux, Paris, Laplace, Sanchez et Cie, 1878, pp. 359–371), read as each page's
// wikitext at the revision pinned in PAGES (wsRevision in scripts/lib/sources/wikisource.mjs, cached as
// .cache/web/fr/ws/rev-<revid>.json), the pages' texts pinned together by their digest (PAGES_SHA256). fr.wikisource
// has no page of this edition in its main namespace, so the module reads the scan pages themselves, as ProofreadPage
// would join them. Its main page "L'Île des esclaves" is not used: it was imported from an unknown source and departs
// from the Duviquet scan it stands over (Cléantis for the scan's Cléanthis, its punctuation, its directions).
//
// Edition: the 1878 Laplace volume prints the received text, its scene headings set as the century set them; it has
// the play complete, the list of characters and eleven scenes. Its editor's notes on other plays are not on these
// pages. The Nelson edition (1915) that gives the catalog its other Marivaux does not have this play.
//
// Caution (`caution: "unproofread"`): every page is at ProofreadPage's quality 1, not proofread (checkQuality, which
// accepts these twelve and throws on any other or on one that has been proofread since, so that the list is looked at
// again). Measured against the scan before it was trusted: eight of the thirteen pages (416, 417, 419, 421, 423, 425,
// 426 and 428, about 4,600 words, at 1,280 pixels on Wikimedia Commons) were read word by word and mark by mark against
// the page images: no word departs from the print; the transcription sets an accent on a capital A the print leaves
// bare in one speech ("À qui diantre"), as French writes it now, and reads as "cela" a "celá" whose mark is a damaged
// sort. That is well under the bar of two departures in a thousand words that a transcription not proofread must meet
// to ship (with this caution); the pages not read keep the caution's warning.
//
// Page 427 (printed p. 370: the end of scene IX and scene X, about 640 words) has never been transcribed on
// fr.wikisource (the Page: page does not exist), so the text would break off in mid-sentence ("J'ai plus pâti des
// tiens que des miens; mes" … "Allons, m'amie, soyons bonnes gens"). It is keyed here from the scan's page image, read
// at 1,280 pixels and checked twice line by line (PAGE_370), in the transcription's own form (its templates for the
// names and its typographic apostrophe), so that it is read with the other pages.
//
// Cleaning, typography only: the transcription's wiki markup goes (the centring, small capitals, sizes, spacing and
// the poem's indents), and French spacing is set on each paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? and a closing », and after «, U+00A0 before :), in place of the
// transcription's plain spaces.
//
// Left out: the page headers (running heads and page numbers), the title, the line "Comédie en un acte et en prose",
// the line on the first performance, the list of characters and the line on the setting, the closing "FIN DE L'ILE
// DES ESCLAVES"; and, as in the other plays of the catalog, the stage directions: the names of those on stage under
// each scene's heading, the directions set as lines of their own ("(Il chante.)", "(Elle rêve.)"), those after a
// speaker's name ("ARLEQUIN, en badinant."), and those in parentheses inside a speech ("Le coquin abuse de ma
// situation; j'ai mal fait de lui dire où nous sommes. (Haut.) Arlequin, ta gaîté…" → "… où nous sommes. Arlequin, ta
// gaîté…"), each of which stands between two sentences or ends the speech.
//
// Speakers: in capitals, as the print heads them in small capitals: IPHICRATE, ARLEQUIN, EUPHROSINE, CLÉANTHIS,
// TRIVELIN. From the third scene on the slaves and their masters have exchanged names, and the print heads each by
// the character's own name, as the play's list does. Arlequin's song ("L'embarquement est divin, …") keeps its four
// lines.
//
// Sections: one for each scene, "Scène 1" to "Scène 11", as French cites a scene of a play in one act.
//
// Passages: the play is prose, grouped as On ne badine pas avec l'amour's (sceneUnits in
// on-ne-badine-pas-avec-l-amour.mjs): each paragraph of a speech cut at its sentences and clauses into pieces about a
// line of the source long, two to six to a passage or a short exchange of several speeches, each speech opening with
// its speaker's name, a passage that carries on a speech recording what a merge needs (speechSeams). Nothing is left
// out. The play is short (about 8,000 words) and has parts of its own, its eleven scenes, so it is a short work
// (SHORT_WORKS in src/data/books.test.ts).

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { ROMAN, sceneUnits } from "./on-ne-badine-pas-avec-l-amour.mjs";

const { checkQuality, wsRevision } = wikisource("fr");

const ID = "l-ile-des-esclaves";
const TITLE = "L'Île des esclaves";
const INDEX = "Œuvres de Marivaux - théâtre complet, 1878.djvu";

/** The scan pages the play is on, each at the revision read, in order; page 427 is keyed from the scan (PAGE_370). */
export const PAGES = [
  [416, 16269333],
  [417, 16269334],
  [418, 16269335],
  [419, 16269336],
  [420, 16269337],
  [421, 16269338],
  [422, 16269339],
  [423, 16269340],
  [424, 16269341],
  [425, 16269342],
  [426, 16269343],
  [427, null],
  [428, 16269344],
];
/** The digest of the transcribed pages' wikitext, in order (textSha256 of the array). */
export const PAGES_SHA256 = "7364e1cdbf9cd0112a5b466afcc28c9676a104238174e766ba3bad20a517c977";
const pageTitle = (n) => `Page:${INDEX}/${n}`;

/**
 * Page 427 (printed p. 370), which fr.wikisource has not transcribed, keyed from the scan in the transcription's own
 * form: from the end of Arlequin's speech in scene IX ("plus grands défauts …") to the end of Cléanthis's speech in
 * scene X ("… vous devriez rougir de honte."). The print's bare capital A stays ("A de pauvres gens").
 */
export const PAGE_370 = `plus grands défauts, c’était la mauvaise humeur, ton autorité, et le peu de cas que tu faisais de ton pauvre esclave.

{{c|{{sc|Iphicrate}}.}}

Va, tu n’es qu’un ingrat ; au lieu de me secourir ici, de partager mon affliction, de montrer à tes camarades l’exemple d’un attachement qui les eût touchés, qui les eût engagés peut-être à renoncer à leur coutume ou à m’en affranchir, et qui m’eût pénétré moi-même de la plus vive reconnaissance !

{{c|{{sc|Arlequin}}.}}

Tu as raison, mon ami ; tu me remontres bien mon devoir ici pour toi ; mais tu n’as jamais su le tien pour moi, quand nous étions dans Athènes. Tu veux que je partage ton affliction, et jamais tu n’as partagé la mienne. Eh bien ! va, je dois avoir le cœur meilleur que toi ; car il y a plus longtemps que je souffre et que je sais ce que c’est que de la peine. Tu m’as battu par amitié, tu le dis, je te le pardonne ; je t’ai raillé par bonne humeur ; prends-le en bonne part, et fais-en ton profit. Je parlerai en ta faveur à mes camarades ; je les prierai de te renvoyer, et, s’ils ne le veulent pas, je te garderai comme mon ami ; car je ne te ressemble pas, moi ; je n’aurais point le courage d’être heureux à tes dépens.

{{c|{{sc|Iphicrate}}, ''s’approchant d’Arlequin.''}}

Mon cher Arlequin, fasse le ciel, après ce que je viens d’entendre, que j’aie la joie de te montrer un jour les sentiments que tu me donnes pour toi ! Va, mon cher enfant, oublie que tu fus mon esclave, et je me ressouviendrai toujours que je ne méritais pas d’être ton maître.

{{c|{{sc|Arlequin}}.}}

Ne dites donc point comme cela, mon cher patron. Si j’avais été votre pareil, je n’aurais peut-être pas mieux valu que vous. C’est à moi à vous demander pardon du mauvais service que je vous ai toujours rendu. Quand vous n’étiez pas raisonnable, c’était ma faute.

{{c|{{sc|Iphicrate}}, ''l’embrassant.''}}

Ta générosité me couvre de confusion.

{{c|{{sc|Arlequin}}.}}

Mon pauvre patron, qu’il y a de plaisir à bien faire ! (''Il se met en devoir de déshabiller son maître.'')

{{c|{{sc|Iphicrate}}.}}

Que fais-tu, mon cher ami ?

{{c|{{sc|Arlequin}}.}}

Rendez-moi mon habit, et reprenez le vôtre ; je ne suis pas digne de le porter.

{{c|{{sc|Iphicrate}}.}}

Je ne saurais retenir mes larmes. Fais ce que tu voudras.

{{c|SCÈNE X}}

{{c|CLÉANTHIS, EUPHROSINE, IPHICRATE, ARLEQUIN.}}

{{c|{{sc|Cléanthis}}, ''entrant avec Euphrosine qui pleure.''}}

Laissez-moi, je n’ai que faire de vous entendre gémir. (''A Arlequin.'') Qu’est-ce que cela signifie, seigneur Iphicrate ? Pourquoi avez-vous repris votre habit ?

{{c|{{sc|Arlequin}}, ''tendrement.''}}

C’est qu’il est trop petit pour mon cher ami, et que le sien est trop grand pour moi.

{{d|(''Il embrasse les genoux de son maître.'')|2}}

{{c|{{sc|Cléanthis}}.}}

Expliquez-moi donc ce que je vois ; il semble que vous lui demandiez pardon ?

{{c|{{sc|Arlequin}}.}}

C’est pour me châtier de mes insolences.

{{c|{{sc|Cléanthis}}.}}

Mais enfin notre projet ?

{{c|{{sc|Arlequin}}.}}

Mais enfin, je veux être un homme de bien ; n’est-ce pas là un beau projet ? Je me repens de mes sottises, lui des siennes ; repentez-vous des vôtres, madame Euphrosine se repentira aussi ; et vive l’honneur après ! cela fera quatre beaux repentirs, qui nous feront pleurer tant que nous voudrons.

{{c|{{sc|Euphrosine}}.}}

Ah ! ma chère Cléanthis, quel exemple pour vous !

{{c|{{sc|Iphicrate}}.}}

Dites plutôt : Quel exemple pour nous ! Madame, vous m’en voyez pénétré.

{{c|{{sc|Cléanthis}}.}}

Ah ! vraiment, nous y voilà, avec vos beaux exemples ! Voilà de nos gens qui nous méprisent dans le monde, qui font les fiers, qui nous maltraitent, qui nous regardent comme des vers de terre ; et puis, qui sont trop heureux dans l’occasion de nous trouver cent fois plus honnêtes gens qu’eux. Fi ! que cela est vilain, de n’avoir eu pour tout mérite que de l’or, de l’argent et des dignités ! C’était bien la peine de faire tant les glorieux ! Où en seriez-vous, aujourd’hui, si nous n’avions point d’autre mérite que cela pour vous ? Voyons, ne seriez-vous pas bien attrapés ? Il s’agit de vous pardonner, et pour avoir cette bonté-là, que faut-il être, s’il vous plaît ? Riche ? non ; noble ? non ; grand seigneur ? point du tout. Vous étiez tout cela ; en valiez-vous mieux ? Et que faut-il être donc ? Ah ! nous y voici. Il faut avoir le cœur bon, de la vertu et de la raison ; voilà ce qu’il faut, voilà ce qui est estimable, ce qui distingue, ce qui fait qu’un homme est plus qu’un autre. Entendez-vous, messieurs les honnêtes gens du monde ? voilà avec quoi l’on donne les beaux exemples que vous demandez, et qui vous passent. Et à qui les demandez-vous ? A de pauvres gens que vous avez toujours offensés, maltraités, accablés, tout riches que vous êtes ; et qui ont aujourd’hui pitié de vous, tout pauvres qu’ils sont. Estimez-vous à cette heure ; faites les superbes, vous aurez bonne grâce ! Allez, vous devriez rougir de honte.
`;

/** The speakers, as the print heads them. */
export const SPEAKERS = ["IPHICRATE", "ARLEQUIN", "EUPHROSINE", "CLÉANTHIS", "TRIVELIN"];
/** How many scenes the play has. */
export const SCENES = 11;
/** How many directions in parentheses the speeches hold, each left out. */
export const INLINE_DIRECTIONS = 21;

/** The pages' wikitext, in order, after checking their quality and their digest. */
export async function loadPages(helpers) {
  const read = PAGES.filter(([, revid]) => revid !== null);
  await checkQuality(
    helpers,
    read.map(([n]) => pageTitle(n)),
    { what: ID, name: `${ID}-quality`, accept: read.map(([n]) => pageTitle(n)) },
  );
  const texts = [];
  for (const [n, revid] of read) texts.push((await wsRevision(helpers, revid, { title: pageTitle(n) })).content);
  pinned(texts, PAGES_SHA256, `${ID}: the transcribed pages`);
  let k = 0;
  return PAGES.map(([n, revid]) => ({ page: n, text: revid === null ? PAGE_370 : texts[k++] }));
}

/** A page's text without its header and footer (<noinclude>), the pages joined as ProofreadPage joins them. */
const joinPages = (pages) =>
  pages
    .map(({ text }) => text.replace(/<noinclude>[\s\S]*?<\/noinclude>/g, "").trim())
    .join("\n");

/**
 * Wiki markup as text: small capitals, sizes and spacing keep their words; a line break is a space; italics' quotes
 * go. Throws on any template or tag left.
 */
function plain(wiki) {
  const text = decodeEntities(
    wiki
      .replace(/\{\{sc\|([^{}|]*)\}\}/g, (_, words) => words)
      .replace(/\{\{(?:taille|Espacé)\|([^{}|]*)(?:\|[^{}]*)?\}\}/g, (_, words) => words)
      .replace(/<br\s*\/?>/g, " ")
      .replace(/''/g, ""),
  );
  if (/\{\{|\}\}|<|>|'/.test(text.replace(/[’]/g, ""))) throw new Error(`${ID}: markup left in "${text.slice(0, 80)}"`);
  return text.replace(/\s+/g, " ").trim().normalize("NFC");
}

/**
 * The play's blocks in order: { kind: "center" | "direction" | "speech" | "verse" | "rule", text | lines }: a centred
 * line ({{c|…}}), a direction set apart ({{g|…}}, {{d|…}}, {{taille|(…)|…}}), a paragraph (lines between blank lines
 * and blocks, joined with spaces), the lines of a poem, and the rules ({{Séparateur}}, {{Interligne}}).
 */
function wikiBlocks(wiki) {
  const blocks = [];
  let paragraph = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ kind: "speech", raw: paragraph.join(" ") });
    paragraph = [];
  };
  const lines = wiki.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) {
      flush();
      continue;
    }
    if (line === "<poem>") {
      flush();
      const verse = [];
      for (i += 1; lines[i].trim() !== "</poem>"; i++) if (lines[i].trim()) verse.push(lines[i].trim().replace(/^\{\{em\|\d+\}\}/, ""));
      blocks.push({ kind: "verse", lines: verse });
      continue;
    }
    const centred = /^\{\{c\|([\s\S]*)\}\}$/.exec(line);
    if (centred) {
      flush();
      blocks.push({ kind: "center", raw: centred[1] });
      continue;
    }
    if (/^\{\{(?:g|d)\|\(''[^']*''\)\|\d+\}\}$/.test(line) || /^\{\{taille\|''\([^)]*\)''\|\d+\}\}$/.test(line)) {
      flush();
      blocks.push({ kind: "direction", raw: line });
      continue;
    }
    if (/^\{\{(?:Séparateur\|\d+|Interligne\|[\d.]+em)\}\}$/.test(line)) {
      flush();
      blocks.push({ kind: "rule", raw: line });
      continue;
    }
    if (/^\{\{/.test(line)) throw new Error(`${ID}: a block the reader does not know: "${line.slice(0, 80)}"`);
    paragraph.push(line);
  }
  flush();
  return blocks;
}

/** A speaker's heading: the name, in small capitals or capitals, then any direction in italics after it. */
const HEADING = /^(?:\{\{sc\|([^{}|]+)\}\}|(\p{Lu}[\p{Lu} ]*\p{Lu}))(?:,? ''[^']+''\.?|\.)$/u;
/** A direction in parentheses inside a speech, in italics outside or inside the parentheses. */
const INLINE = /\s*(?:\(''[^']*''\)|''\([^)]*\)'')\s*/g;

/**
 * The play as scenes: [{ label, speeches: [{ speaker, lines }] }], each line French-spaced. Throws on anything it does
 * not expect, so that a changed page is read on purpose.
 */
export function readPlay(pages) {
  const blocks = wikiBlocks(joinPages(pages));
  const scenes = [];
  let scene = null;
  let speech = null;
  let ended = false;
  let inline = 0;
  blocks.forEach((block, i) => {
    if (ended) throw new Error(`${ID}: a block after the closing line`);
    if (block.kind === "rule" || block.kind === "direction") {
      speech = block.kind === "rule" ? null : speech;
      return;
    }
    if (block.kind === "center") {
      const text = plain(block.raw);
      const heading = /^SCÈNE ([IVX]+)$/.exec(text);
      if (heading) {
        if (heading[1] !== ROMAN[scenes.length]) throw new Error(`${ID}: scene ${heading[1]} out of order`);
        scenes.push((scene = { label: `Scène ${scenes.length + 1}`, speeches: [] }));
        speech = null;
        return;
      }
      if (text === "FIN DE L’ILE DES ESCLAVES") {
        ended = true;
        return;
      }
      const name = HEADING.exec(block.raw.trim());
      const next = blocks.slice(i + 1).find((b) => b.kind !== "direction");
      if (scene && name && (next?.kind === "speech" || next?.kind === "verse")) {
        const speaker = (name[1] ?? name[2]).toLocaleUpperCase("fr");
        if (!SPEAKERS.includes(speaker)) throw new Error(`${ID}: a heading for "${speaker}"`);
        scene.speeches.push((speech = { speaker, lines: [] }));
      } else speech = null; // the title, the cast list, the names of those on stage, a direction centred
      return;
    }
    if (!scene) return; // the play's title lines, before its first scene
    if (!speech) throw new Error(`${ID}: ${scene.label} has words with no speaker: "${(block.raw ?? block.lines[0]).slice(0, 60)}"`);
    if (block.kind === "verse") {
      speech.lines.push(...block.lines.map((line) => frenchSpacing(plain(line))));
      return;
    }
    const words = block.raw.replace(INLINE, (found) => {
      inline += 1;
      return " ";
    });
    if (/''/.test(words)) throw new Error(`${ID}: italics left in a speech: "${words.slice(0, 80)}"`);
    const text = plain(words);
    if (text) speech.lines.push(frenchSpacing(text));
  });
  if (!ended) throw new Error(`${ID}: the closing line was not found`);
  if (scenes.length !== SCENES) throw new Error(`${ID}: ${scenes.length} scenes, not ${SCENES}`);
  if (inline !== INLINE_DIRECTIONS) throw new Error(`${ID}: ${inline} directions inside the speeches, not ${INLINE_DIRECTIONS}`);
  return scenes;
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Island of Slaves",
  language: "fr",
  author: "Marivaux",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1725",
  description:
    "Jetés par un naufrage sur l'île où les esclaves révoltés font changer de condition maîtres et serviteurs, Iphicrate et Euphrosine doivent servir Arlequin et Cléanthis, la comédie en un acte où Marivaux renverse les rôles pour corriger l'orgueil des maîtres.",
  // Every scan page is a transcription not yet proofread (see the header).
  caution: "unproofread",
  // Lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: TITLE,
      load: (helpers) => loadPages(helpers),
      units: (pages, helpers) => readPlay(pages).flatMap((scene) => sceneUnits(scene, helpers, ID)),
    },
  ],
};

// L'Avare, Molière (1622–1673): the comedy in five acts and in prose, played at the Palais-Royal on 9 September 1668
// and printed by Jean Ribou in 1669.
//
// Printing: Œuvres complètes de Molière, edited by Charles Louandre (1812–1882), Paris, Charpentier, [1910], tome III,
// pp. 16–108 of the scan (printed pp. 6–98), the five acts, without Louandre's Notice and the list of characters
// (p. 15). Louandre follows the original editions and keeps the spelling of the seventeenth century as he prints it
// ("étoit", "voudrois", "ame", "graces", "desirs"), with the accents of his type, which often leaves out a circumflex
// ("plait", "maitre", "Ote-toi") or an accent ("mon pere", "manquer a ce que je vous dois", "assiégent", "entiere"),
// and sets two stops for an unfinished speech as often as three ("Je parle.. je parle à mon bonnet"). This copy is
// faded on some pages (pp. 20, 40–41, 93, 101, 104), whose words the page shows only in part.
//
// Scan and pins: the University of Toronto's copy, scanned by archive.org (uvrescompltesd03moliuoft, the item's PDF,
// SHA-256 8d524e25…), read with Surya 2.5 by scripts/ocr/ocr.py (job "l-avare" of scripts/ocr/queue.json) and corrected
// by scripts/ocr/correct.mjs against the witnesses of the same printing (see "French" in scripts/ocr/README.md). The
// corrected text and its page index are vendored as scripts/sources/l-avare/louandre-1910-ocr.zip, read with ocrSources
// and pinned by its SHA-256 (SHA256 below). The plays of this tome are read by the reader in
// le-bourgeois-gentilhomme.mjs (applyErrata, louandreScenes, louandreUnits).
//
// Witnesses: archive.org's own OCR of the same scan (uvrescompltesd03moliuoft_djvu.txt, SHA-256 90538cd2…), and the
// fr.wikisource transcription of this printing ("L'Avare (Molière)/Édition Louandre, 1910", its five acts at revisions
// 13025060, 13025059, 13025057, 13025056 and 13025055, read together under SHA-256 2e6f664b…), which was not used as
// the text: it modernises the print's spelling, accents and punctuation ("était", "payent", "Eh bien"). correct.mjs cut
// Louandre's notes Surya ran into the text (at the foot of 16 pages: Plaute's Euclio, Boisrobert's Belle Plaideuse,
// Saint-Marc Girardin…), took what the witnesses settle (99 places) and listed the rest, 912 places, with 2 note calls.
//
// What was settled: the 757 listed places inside the speeches (the other 155 fall in the headings, the directions and
// the speakers' names, which are left out or read by NAMES) were each read on the page images, and what the print has
// there is put in by ERRATA (each found exactly once, or the build throws), generated in the text's order from those
// readings: 435 of them differ from Surya's reading. Most are Surya's misreadings of the faded pages ("Illà ! nuna
// fître, ne parluns" for "Hélas ! mon frère, ne parlons", p. 20; "funjaire confade" for "toujours malade"), Louandre's
// note calls it kept ("voler1", "Sans dot ! !"), and words the line end broke ("ap-plaudir", "dix-» huit"). The words
// the faded pages show only in part are given as the transcription of this printing reads them where what the page
// shows agrees ("Finissons auparavant", "de pied ferme", "une honnêteté adorable"). The print's own forms stay where
// the witnesses read otherwise ("pourroit", "Ce sont des choses", "toutes lès peines du monde", "Je parle..", "Oui :
// cela", "fouilliez", "paie"). Where the page image cannot tell a circumflex from a grave or an acute accent (the worn
// type shows "honnête", "être" and "mêler" with one stroke), the word keeps its circumflex, as the print sets it where
// it can be read. The stop the print drops or the page loses at the end of a speech is put back as the transcription
// reads it (50 speeches: "ma vie.", "fesse-matthieux.", "Apprenez à parler."), and so are the few marks the faded pages
// lose inside a speech ("comme un oracle. Heureux", "Oui. Je traite"). Read beyond the listed places, and put right at
// the end of ERRATA: Louandre's note calls left in the text ("t'assomme 2."), the scrap of a note "[Voltaire.]" (as
// "(Aimé Martin.)", "(Bret.)" and "(Riccoboni.)" among the listed places), a running head and a page number run into a
// speech (p. 39), two speakers' names run into the line before them, Harpagon's last line, which Surya read as "Et
// troi, veu les cits cassées" (p. 108: "Et moi, voir ma chère cassette."), the end of Acte quatrième, scène VI (p. 89,
// "Suivez-moi : vite." / "Qu'y a-t-il?"), the heading of Acte premier, scène III ("SCÈNE II."), five "maître" that the
// print sets "maitre", and four "maitre" that it sets "maître" (pp. 46, 59 and 65; all the forms of the word were read
// on the page images after the measurements found one of each; where the page shows a dot over the i, or on the faded
// pages no mark, the word stays "maitre", as on pp. 19, 41, 59, 83–85, 93 and 106). Misprints put right as the
// transcription reads them: "que les eusse" (p. 28, "Plût à Dieu que je les eusse"), and the parenthesis the print
// leaves open after Harpagon's direction in Acte cinquième, scène V ("en souffle une."), closed so that the direction
// is left out.
//
// Left out: the editor's apparatus (Louandre's Notice, his notes and their calls, the variants); the list of
// characters; the headings (their labels instead) and the lines that close an act ("FIN DU PREMIER ACTE."); as in the
// other plays of the catalog, the stage directions, those in parentheses in a speech and those after a speaker's name
// ("HARPAGON, à part."). The scenes are the sections ("Acte premier, scène I"); the two monologues the print heads with
// no name take the one their cast lines give (`sole`). The articles of the loan La Flèche reads out (Acte second, scène
// I) keep the guillemets that open and close each reading, and lose those the print sets at the head of each of their
// lines (quotations).
//
// Caution: the words are the OCR's as corrected and settled on the scans, but the text has not been proofread against
// the scan as a whole, so a few may still be wrong, which the reader is told (`caution: "ocr"`). Measured on the page
// images, word by word, on passages of the built book drawn at random and located through the page index: 26 passages
// (994 words) kept one fault, a "Maître" for the print's "Maitre" (p. 106), put right since with the other forms of the
// word; ten more drawn afterwards (390 words not read before) kept none; thirteen more drawn after them (627 words)
// kept one, a "maitre" for the print's "maître" ("monsieur maître Jacques", p. 65), put right since with the three
// others the forms of the word read again found, one of them in the same sample, whose worn circumflex shows one stroke
// ("voir, maître Jacques", p. 65, read by the rule above): 2 in 2,011 words, about 1 in 1,000, or 3 if the worn
// circumflex is counted. Not counted there: the six stops the samples hold that the page does not show (five at the end
// of a speech, one inside one), put back as the transcription reads them (above). Read whole beyond the sample, the
// faded p. 104 (about 330 words) kept one more fault, "à vos paroles" for the print's "a vos", put right since.

import { fileURLToPath } from "node:url";
import { ocrSources } from "../../lib/sources/ocr.mjs";
import { applyErrata, louandreScenes, louandreUnits } from "./le-bourgeois-gentilhomme.mjs";

const ID = "l-avare";
const TITLE = "L'Avare";
const SOURCE = fileURLToPath(new URL("../../sources/l-avare/louandre-1910-ocr.zip", import.meta.url));
export const SHA256 = "5d1a721f919b1ef6b5927ffd1d6aeed16d30705bd13fa4a9472e5835ce789ab6";

/** The acts, as the print heads them. */
const PARTS = [
  { heading: "ACTE PREMIER.", label: "Acte premier", scenes: 10 },
  { heading: "ACTE SECOND.", label: "Acte second", scenes: 6 },
  { heading: "ACTE TROISIÈME.", label: "Acte troisième", scenes: 15 },
  { heading: "ACTE QUATRIÈME.", label: "Acte quatrième", scenes: 7 },
  { heading: "ACTE CINQUIÈME.", label: "Acte cinquième", scenes: 6 },
];

export const SPEC = {
  id: ID,
  parts: PARTS,
  // The lines that close the acts (Surya kept two of the four).
  headings: [
    ["FIN DU PREMIER ACTE.", 1],
    ["FIN DU TROISIÈME ACTE.", 1],
  ],
  stages: [],
  asides: [],
  // The monologues, whose speeches the print heads with no name: the scene's cast line names the speaker.
  sole: {
    "Acte premier, scène IV": "HARPAGON",
    "Acte quatrième, scène VII": "HARPAGON",
  },
  get names() {
    return NAMES;
  },
};

/** Each speaker's name as the print sets it, and every form Surya read it in: { form: name }. */
const forms = (name, ...misread) => Object.fromEntries([name, ...misread].map((form) => [form, name]));
export const NAMES = {
  ...forms("ANSELME"),
  ...forms("BRINDAVOINE"),
  ...forms("CLÉANTE", "CLEANTE"),
  ...forms("ÉLISE", "ELISE"),
  ...forms("FROSINE"),
  ...forms("HARPAGON", "HÀRPAGON"),
  ...forms("LA FLÈCHE", "LA FLECHE"),
  ...forms("LA MERLUCHE"),
  ...forms("LE COMMISSAIRE"),
  ...forms("MAÎTRE JACQUES", "MAITRE JACQUES"),
  ...forms("MAÎTRE SIMON"),
  ...forms("MARIANE"),
  ...forms("VALÈRE", "VALERE"),
};

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * The guillemets de suite the print sets at the head of each line of the articles La Flèche reads out (Acte second,
 * scène I), and at the head of each article after the first: each "»" that a word follows while a quotation is open
 * goes, the line it opened being joined to the one before. The "«" that opens each run of articles and the "»" that
 * closes it stay. Returns the text and how many went.
 */
export function quotations(text) {
  let open = false;
  let removed = 0;
  const out = text.replace(/(\n\n|\n| )?([«»])( ?)/g, (all, before = "", mark, after, at, whole) => {
    if (mark === "«") {
      open = true;
      return all;
    }
    const next = whole.slice(at + all.length, at + all.length + 1);
    if (open && after && /\p{L}/u.test(next)) {
      removed += 1;
      return before === "\n\n" ? before : before ? " " : "";
    }
    open = false;
    return all;
  });
  return { text: out, removed };
}

/**
 * Surya's line breaks inside a paragraph (a single "\n"), each a space: a speech's paragraph is one line, as the
 * reader sets it. A speaker's name keeps its own line, and so does the line that follows it.
 */
export function joinLines(text) {
  const forms = Object.keys(NAMES).sort((a, b) => b.length - a.length);
  const nameLine = new RegExp(`^(?:${forms.map(escape).join("|")})(?:[\\s.,:;-]*$|\\s*,)`, "u");
  return text
    .split("\n\n")
    .map((block) => {
      const lines = block.split("\n");
      const out = [lines[0]];
      for (const line of lines.slice(1)) {
        if (nameLine.test(out.at(-1)) || nameLine.test(line)) out.push(line);
        else out[out.length - 1] += ` ${line}`;
      }
      return out.join("\n");
    })
    .join("\n\n");
}

/** How many guillemets de suite the articles of Acte second, scène I carry (quotations). */
export const SUITE = 21;

/** The play's text from the vendored one: the errata put right, the guillemets de suite taken out, the lines joined. */
export function playText(source) {
  const { text, removed } = quotations(applyErrata(source.text, ERRATA, ID));
  if (removed !== SUITE) throw new Error(`${ID}: ${removed} guillemets de suite, not ${SUITE}`);
  return joinLines(text);
}

/** The scenes of the play from the vendored text. */
export function sceneList(source) {
  return louandreScenes(playText(source), SPEC).scenes;
}

/** [as read, as printed], put right in turn (applyErrata), in the text's order (see the header). */
export const ERRATA = [
  // p. 16 (printed 6)
  ["métancalique", "mélancolique"],
  ["Seupçonnez-moi", "Soupçonnez-moi"],
  ["vie\n\nÉLISE", "vie.\n\nÉLISE"],
  // p. 17 (printed 7)
  [" injustescraintes ", " injustes craintes "],
  ["d'un soupgon outrageux", "d'un soupçon outrageux"],
  ["l'honnéteté", "l'honnêteté"],
  ["serez fille:", "serez fidèle:"],
  ["poin' ", "point "],
  ["chagrein", "chagrin"],
  ["appréhesions", "appréhensions"],
  ["revétir", "revêtir"],
  ["mon pare.", "mon père."],
  ["iui-même", "lui-même"],
  // p. 18 (printed 8)
  ["se pater à", "se parer à"],
  ["aplaudir", "applaudir"],
  // p. 19 (printed 9)
  ["engageé", "engagé"],
  ["encore une de ne", "encore une fois de ne"],
  ["dissuader\n\nLISE.", "dissuader.\n\nÉLISE."],
  // p. 20 (printed 10)
  ["CELÂNTE", "CLÉANTE"],
  ["mais voue o aimez", "mais vous n'aimez"],
  [" nature. Vle jure ", " douce violence "],
  ["teautre", "tendre"],
  ["nos cours ", "nos cœurs "],
  ["Illà", "Hélas"],
  ["nuna", "mon"],
  ["fître", "frère"],
  ["parluns", "parlons"],
  ["percusse", "personne"],
  ["mon cour,", "mon cœur,"],
  ["vous\n\nGLÂNTE.\n", "vous.\n\nCLÉANTE.\n"],
  [" plut au", " plût au"],
  ["tiel", "ciel"],
  [".\n\nL'inje-ous auperavant ", ".\n\nFinissons auparavant "],
  ["aimez.\n\nGLÂNTE.\n\nUne", "aimez.\n\nCLÉANTE.\n\nUne"],
  [" qui l'ège ", " qui loge "],
  [" pru ", " peu en "],
  ["seulde", "semble"],
  ["être fuite pour", "être faite pour"],
  ["doucer", "donner"],
  ["nien", "rien"],
  ["berne", "formé"],
  ["transporté dis le", "transporté dès le"],
  ["macrant", "moment"],
  ["numane", "nomme"],
  ["france", "femme"],
  ["de nature qui", "de mère qui"],
  ["funjaire", "toujours"],
  ["confade", "malade"],
  ["têle à des actions d'amitie", "fille a des sentiments d'amitié"],
  ["imaginateles", "imaginables"],
  ["console. avec", "console, avec"],
  ["teucheroit", "toucheroit"],
  ["plince", "pleine"],
  ["engagente", "engageante"],
  ["honnette aimable,", "honnêteté adorable,"],
  ["vue\n\nÉLISE", "vue.\n\nÉLISE"],
  // p. 21 (printed 11)
  ["leur discréte conduite", "leur discrète conduite"],
  [" l'idroitement ", " adroitement "],
  ["familie", "famille"],
  ["m'est le voir", "m'est de voir"],
  ["congois", "conçois"],
  ["croire l'armisfa", "croire. Car, enfin"],
  ["ratsonnables", "raisonnables"],
  ["Cusfa", "Enfin"],
  ["plus plus", "plus en plus"],
  // p. 22 (printed 12)
  ["HARPAGON 1.\n\nHors", "HARPAGON.\n\nHors"],
  ["à pom.", "à part."],
  ["\n\nJ. n'ai", "\n\nJe n'ai"],
  ["viteilard", "vieillard"],
  // p. 23 (printed 13)
  ["trafltre", "traître"],
  ["voler1", "voler"],
  ["Étes-vous", "Êtes-vous"],
  ["soupgonné", "soupçonné"],
  // p. 24 (printed 14)
  [" 1\n\nLA FLÈCHE.\n\n", ".\n\nLA FLÈCHE.\n\n"],
  ["\nUni.", "\nOui."],
  ["vnifâ", "voilà"],
  ["\nLes grands", "\nCes grands"],
  ["rendeurs", "recéleurs"],
  ["\nAñ!", "\nAh!"],
  ["qu'il maint!", "qu'il craint!"],
  // p. 26 (printed 16)
  ["moi. je", "moi, je"],
  ["pourtrois", "pourrois"],
  ["barrette\n\nLA", "barrette.\n\nLA"],
  ["à toù les", "à tous les"],
  // p. 28 (printed 18)
  ["\nVon\n\nHARPAGON", "\nNon.\n\nHARPAGON"],
  [" au-jourd'hui", " aujourd'hui"],
  ["hsureux", "heureux"],
  ["je dire que", "je dise que"],
  ["Dieu que les eusse", "Dieu que je les eusse"],
  ["moi\n\nÉLISE", "moi.\n\nÉLISE"],
  // p. 30 (printed 20)
  ["votre seur;", "votre sœur;"],
  ["auroit la de", "auroit là de"],
  ["moi1", "moi"],
  // p. 31 (printed 21)
  ["le emier;", "le premier;"],
  ["logs", "loge"],
  ["\nCi,", "\nOui,"],
  ["père\n\nHARPAGON", "père.\n\nHARPAGON"],
  ["parler\n\nHARPAGON", "parler.\n\nHARPAGON"],
  ["honnète", "honnête"],
  ["magière", "manière"],
  // p. 32 (printed 22)
  ["doute\n\nHARPAGON", "doute.\n\nHARPAGON"],
  ["cela mériteroi\nassez", "cela mériteroit\nassez"],
  ["une honnéte personne", "une honnête personne"],
  ["\near son", "\ncar son"],
  ["maintien honnéte et", "maintien honnête et"],
  ["résola", "résolu"],
  ["quelqus", "quelque"],
  // p. 33 (printed 23)
  ["grané", "grand"],
  [" maît ", " mais "],
  // p. 34 (printed 24)
  ["mari\n\nHARPAGON", "mari.\n\nHARPAGON"],
  [".\n\n(Amé Martin.)\n\n", ".\n\n"],
  // p. 36 (printed 26)
  ["précautions\n\nHARPAGON", "précautions.\n\nHARPAGON"],
  // p. 37 (printed 27)
  [" oà l'on", " où l'on"],
  ["dot ! !\n\nVALÈRE", "dot !\n\nVALÈRE"],
  // p. 38 (printed 28)
  ["mêne", "mène"],
  ["où le veut", "où l'on veut"],
  ["rompre\n\nÉLISE", "rompre.\n\nÉLISE"],
  [" vo,", " vous,"],
  ["fermet", "fermeté"],
  ["et ie veux", "et je veux"],
  // p. 39 (printed 29)
  ["j'enteude", "j'entends"],
  ["legons", "leçons"],
  [" tais.", " lais."],
  ["l'hornéte", "l'honnête"],
  ["de pire qu'il", "de père qu'il"],
  ["s'offre le prendre", "s'offre de prendre"],
  [" p's ", " plus "],
  [" de dans; ", " dedans; "],
  [" tient t'ieu ", " tient lieu "],
  [" nais sance, ", " naissance, "],
  [" t'leur reux ", ". Heureux "],
  // p. 40 (printed 30)
  [".\n\nMi! C'est-ce ", ".\n\nAh! traître "],
  ["t'est-tu", "t'es-tu"],
  [" du j'ecel lermet: ", " de pied ferme : "],
  ["malgracieur", "malgracieux"],
  ["Comment và notre", "Comment va notre"],
  ["trecler", "mêler"],
  [" Ilu quoi", " De quoi"],
  ["reçque-a il", "moque-t-il"],
  ["tachu", "fallu"],
  ["en tee.", "en tête."],
  ["au besoi,", "au besoin,"],
  ["fesse-matchieux CLÉANTE", "fesse-matthieux.\n\nCLÉANTE"],
  // p. 41 (printed 31)
  [" FLÈCHE.\n\nL'ulummer-moi. ", " FLÈCHE.\n\nPardonnez-moi. "],
  ["mailtre", "maitre"],
  ["cœuruer qui ne nous", "courtier qu'on nous"],
  ["demande.\n\nLA", "demande?\n\nLA"],
  ["feulra", "faudra"],
  ["acceptez", "acceptiez"],
  ["augoard'hui", "aujourd'hui"],
  ["l'alloucher", "l'aboucher"],
  ["emprantée", "empruntée"],
  // p. 42 (printed 32)
  ["dix\n» huit", "dix-huit"],
  ["est honnéte.", "est honnête."],
  [" pre\n» mier ", " premier "],
  ["bescin", "besoin"],
  [" mé-\n» moire, ", " mémoire, "],
  // p. 43 (printed 33)
  ["de pent de", "de point de"],
  ["drop", "drap"],
  ["d'Aumaie", "d'Aumale"],
  ["Gomband", "Gombaud"],
  ["beuts", "bouts"],
  // p. 44 (printed 34)
  ["prêteur1", "prêteur"],
  ["le traitre,", "le traître,"],
  [" Il n'est-il", " Et n'est-il"],
  ["réseadre", "résoudre"],
  ["herbe\n\nCLÉANTE", "herbe.\n\nCLÉANTE"],
  // p. 45 (printed 35)
  ["se mèler de", "se mêler de"],
  ["démèler", "démêler"],
  ["qu'il soi huit", "qu'il soit huit"],
  // p. 46 (printed 36)
  ["c'éluit", "c'étoit"],
  ["logis mais", "logis ; mais"],
  ["ce son. des", "ce sont des"],
  ["discrétes", "discrètes"],
  ["emprunter ies juinze", "emprunter les quinze"],
  ["actions1", "actions"],
  // p. 47 (printed 37)
  [" condam-zables ?\n\n", " condamnables ?\n\n"],
  ["ote-toi", "ôte-toi"],
  // p. 48 (printed 38)
  ["oreins", "oreilles"],
  ["Oui Je", "Oui. Je"],
  [" forcher.\n\n", " fort cher.\n\n"],
  // p. 49 (printed 39)
  ["l'hotmme", "l'homme"],
  ["demandeaur", "demandeur"],
  ["... Ma s ", "... Mais "],
  ["bon:\n\nFROSINE", "bon ?\n\nFROSINE"],
  // p. 50 (printed 40)
  ["que vous étes ;", "que vous êtes ;"],
  ["\nHe bien", "\nHé bien"],
  [" c'es ", " êtes "],
  ["!\n\n. ", " !\n\n"],
  // p. 51 (printed 41)
  ["fenêtre\n\nHARPAGON", "fenêtre.\n\nHARPAGON"],
  ["diner", "dîner"],
  ["d'ailer", "d'aller"],
  ["catrosse", "carrosse"],
  // p. 52 (printed 42)
  ["mîre", "mère"],
  ["chose\n\nFROSINE", "chose.\n\nFROSINE"],
  ["rente\n\nHARPAGON", "rente.\n\nHARPAGON"],
  ["galade", "salade"],
  ["que le vous", "que de vous"],
  ["?\n\nACTE II, SCÈNE VI.\n\n", " ?\n\n"],
  // p. 53 (printed 43)
  [" lors-qu'elle", " lorsqu'elle"],
  // p. 54 (printed 44)
  ["lui voil dans", "lui voit dans"],
  ["tieffée", "fieffée"],
  ["tembants", "tombants"],
  ["vétu", "vêtu"],
  // p. 55 (printed 45)
  ["vous étes à", "vous êtes à"],
  ["plait Il", "plait. Il"],
  ["yérité", "vérité"],
  ["réfabliroit", "rétabliroit"],
  // p. 56 (printed 46)
  ["vous. Harpagon", "vous. (Harpagon"],
  ["reprend soa air gar.", "reprend son air gai."],
  ["sérieux : Cela", "sérieux.) Cela"],
  ["et ie vous", "et je vous"],
  ["tantôt\n\nFROSINE", "tantôt.\n\nFROSINE"],
  // p. 57 (printed 47)
  ["d'eau\n\nMAITRE", "d'eau.\n\nMAITRE"],
  // p. 58 (printed 48)
  ["et garde bien", "et gardez bien"],
  ["qu'on lie voit", "qu'on me voit"],
  ["deservira", "desservira"],
  [" sar ons ", " savons "],
  // p. 59 (printed 49)
  ["cœil", "œil"],
  ["coutune", "coutume"],
  // p. 60 (printed 50)
  ["l'argent ! !\n\nVALÈRE", "l'argent!\n\nVALÈRE"],
  ["n'en fit bien", "n'en fît bien"],
  ["mèlez-vous", "mêlez-vous"],
  ["d'argent\n\nHARPAGON", "d'argent.\n\nHARPAGON"],
  ["huit ! Quand", "huit. Quand"],
  // p. 61 (printed 51)
  ["Jacques Ab ", "Jacques.\n\nAh "],
  ["! traitre, tu", "! traître, tu"],
  [" !.\n\n", ".\n\n"],
  ["Jacques Encore", "Jacques.\n\nEncore"],
  // p. 62 (printed 52)
  ["Voila", "Voilà"],
  ["?\n\n♥ALÈRE.", "?\n\nVALÈRE."],
  ["VALTRE", "VALÈRE"],
  ["peine\n\nHARPAGON", "peine.\n\nHARPAGON"],
  ["carrosse\n\nMAÎTRE", "carrosse.\n\nMAÎTRE"],
  ["remet à cesaque", "remet sa casaque"],
  // p. 63 (printed 53)
  [" seroit maî ", " seroit mal "],
  ["mitux", "mieux"],
  ["le cour de", "le cœur de"],
  ["peer", "pour"],
  ["maix", "main"],
  // p. 64 (printed 54)
  ["quercelle", "querelle"],
  // p. 65 (printed 55)
  [".\n\n(Bret.)\n\n", ".\n\n"],
  // p. 66 (printed 56)
  ["double\nSi", "double. Si"],
  [" cui-\nsinier?\n\n", " cuisinier ?\n\n"],
  ["Àpprenez", "Apprenez"],
  [" : désor-\nmais ", " : désormais "],
  // p. 67 (printed 57)
  ["point qu'il est", "point quel il est"],
  ["asfroyable", "effroyable"],
  // p. 68 (printed 58)
  [" ai mable, ", " aimable, "],
  ["l'ame\n\nHARPAGON", "l'ame.\n\nHARPAGON"],
  // p. 69 (printed 59)
  ["c'éten", "c'étoit"],
  ["créit", "croît"],
  ["réverence\n\nMARIANE", "réverence.\n\nMARIANE"],
  ["dont e t'ai", "dont je t'ai"],
  ["inerveilleuse", "merveilleuse"],
  ["où. sans", "où, sans"],
  // p. 70 (printed 60)
  [" m'é ", " me "],
  ["pourriez étre de", "pourriez être de"],
  ["paroitra", "paroîtra"],
  // p. 71 (printed 61)
  ["préféreois", "préférerois"],
  ["madame\n\nHARPAGON", "madame.\n\nHARPAGON"],
  ["moi-même. et", "moi-même, et"],
  // p. 72 (printed 62)
  ["mains C'est", "mains. C'est"],
  // p. 74 (printed 64)
  ["maintennut", "maintenant"],
  ["Le traitre assurément", "Le traître assurément"],
  [".\n\n(Riccobeni:)\n\nLA ", ".\n\nLA "],
  // p. 75 (printed 65)
  ["maréchal\n\nCLÉANTE", "maréchal.\n\nCLÉANTE"],
  ["prends som,", "prends soin,"],
  ["pouvons parle librement", "pouvons parler librement"],
  // p. 76 (printed 66)
  ["aventure\n\nMARIANE", "aventure.\n\nMARIANE"],
  ["Vous étes,", "Vous êtes,"],
  ["bienséance\n\nCLÉANTE", "bienséance.\n\nCLÉANTE"],
  ["mère Elle", "mère. Elle"],
  // p. 77 (printed 67)
  ["refus vint de", "refus vînt de"],
  // p. 78 (printed 68)
  ["quadque", "quelque"],
  ["prétât", "prêtât"],
  ["ainne", "aime"],
  ["en vennant à", "en venant à"],
  ["s'il vous plait, de", "s'il vous plaît, de"],
  // p. 79 (printed 69)
  ["bezoin", "besoin"],
  [" ire ", " ici ce "],
  [" l'aille ", " taille "],
  // p. 80 (printed 70)
  ["Je lai ai", "Je lui ai"],
  ["m'étoit vene dans", "m'étoit venue dans"],
  ["mariage\n\nCLÉANTE", "mariage.\n\nCLÉANTE"],
  ["vour", "vous"],
  ["l'inclition", "l'inclination"],
  // p. 81 (printed 71)
  [" de mander ", " demander "],
  ["déplaire\n\nHARPAGON", "déplaire.\n\nHARPAGON"],
  ["poui", "pour"],
  [" moy père", " mon père"],
  // p. 82 (printed 72)
  ["s'il vous plait, à", "s'il vous plaît, à"],
  [" Hè bien", " Hé bien"],
  [" p ur ", " pour "],
  // p. 83 (printed 73)
  ["montier", "montrer"],
  ["l'in-\nsolence ", "l'insolence "],
  [" pas\nrespect", " par\nrespect"],
  ["là\n\nCLÉANTE", "là.\n\nCLÉANTE"],
  // p. 84 (printed 74)
  ["recuile pent:", "recule point:"],
  ["mes œux,", "mes vœux,"],
  [" 'ffres", " offres"],
  ["j'lui", "je lui"],
  ["fort dispose à", "fort disposé à"],
  ["decrences", "déférences"],
  // p. 85 (printed 75)
  ["dites\n\nHARPAGON", "dites.\n\nHARPAGON"],
  ["nonté", "bonté"],
  ["d'bublier", "d'oublier"],
  // p. 86 (printed 76)
  ["Mariane\n\nHARPAGON", "Mariane.\n\nHARPAGON"],
  ["renoncer\n\nCLÉANTE", "renoncer.\n\nCLÉANTE"],
  // p. 87 (printed 77)
  ["pretendre", "prétendre"],
  ["jemais\n\nHARPAGON", "jamais.\n\nHARPAGON"],
  // p. 89 (printed 79)
  ["sommes3", "sommes"],
  ["Lamment!\n\nLA", "Comment?\n\nLA"],
  ["! Jus-tice, ", " ! Justice, "],
  // p. 90 (printed 80)
  ["soupgons", "soupçons"],
  ["rare", "rire"],
  // p. 91 (printed 81)
  ["me mèle de", "me mêle de"],
  // p. 92 (printed 82)
  ["fantaisie\n\nHARPAGON", "fantaisie.\n\nHARPAGON"],
  ["Je sais homme", "Je suis homme"],
  ["scampaliser", "scandaliser"],
  ["maître\n\nMAÎTRE", "maître.\n\nMAÎTRE"],
  ["l'affaire\n\nMAÎTRE", "l'affaire.\n\nMAÎTRE"],
  // p. 93 (printed 83)
  ["ne ai le", "ne me le"],
  ["matre", "maitre"],
  ["aouveiles", "nouvelles"],
  ["motre", "notre"],
  ["cœaus", "céans"],
  ["cœuseles", "conseils"],
  [".\n\nM. sieur, ", ".\n\nMonsieur, "],
  ["ceup", "coup"],
  ["derobe", "dérobé"],
  ["Oui\n\nMAÎTRE", "Oui.\n\nMAÎTRE"],
  // p. 94 (printed 84)
  ["pour vert.", "pour voir."],
  // p. 95 (printed 85)
  ["\nÉuh ", "\nEuh "],
  // p. 96 (printed 86)
  [" le dejours, ", " de détours, "],
  [".\n\nCicloit ", ".\n\nC'étoit "],
  [" in fâme?\n\n", " infâme ?\n\n"],
  ["faulte", "faute"],
  ["m'amez", "m'aurez"],
  ["mauvaises main.", "mauvaises mains."],
  [" t il", " et il"],
  ["réparer\n\nHARPAGON", "réparer.\n\nHARPAGON"],
  // p. 97 (printed 87)
  ["l'Amour1", "l'Amour"],
  ["ma loi,", "ma foi,"],
  ["m'ont tente,", "m'ont tenté,"],
  ["l'appelie", "l'appelle"],
  ["l'ac cordiez.\n\n", "l'accordiez.\n\n"],
  // p. 98 (printed 88)
  ["à amais.", "à jamais."],
  ["l'intérét", "l'intérêt"],
  ["de m maison", "de ma maison"],
  ["monsieur HARPAGON", "monsieur.\n\nHARPAGON"],
  // p. 99 (printed 89)
  ["toute-pure", "toute pure"],
  [".\n\nBi ûlé ", ".\n\nBrûlé "],
  [" qui elle", " qu'elle"],
  // p. 100 (printed 90)
  ["monsieur; écrivez", "monsieur, écrivez"],
  ["surcroit", "surcroît"],
  ["suborneur\n\nMAÎTRE", "suborneur.\n\nMAÎTRE"],
  [" je'suis...\n\n", " je suis...\n\n"],
  // p. 101 (printed 91)
  ["et l'or m'écoutera", "et l'on m'écoutera"],
  ["condammer", "condamner"],
  ["roue", "roué"],
  ["poaroir", "pouvoir"],
  ["donner-vous", "donnez-vous"],
  [" vonz z ", " voulez "],
  ["Frenez", "Prenez"],
  ["peiné", "peine"],
  ["; -! ", " ; et "],
  [" l'auverez ", " trouverez "],
  ["sois donné à le,", "sois donnée à lui,"],
  ["plus d'y a", "plus il y a"],
  ["peril", "péril"],
  ["et a qui", "et à qui"],
  ["de me.\n\nHARPAGON.", "de me..\n\nHARPAGON."],
  ["que en justice", "que la justice"],
  ["infortant", "infortuné"],
  // p. 102 (printed 92)
  ["déscrdre", "désordre"],
  ["suis prét à", "suis prêt à"],
  ["imposeurs", "imposteurs"],
  // p. 103 (printed 93)
  ["soit\n\nANSELME", "soit.\n\nANSELME"],
  // p. 104 (printed 94)
  [" age de", " âgé de"],
  ["ce autrage par", "ce naufrage par"],
  ["relui", "celui"],
  [" touche de", " touché de"],
  ["clever", "élever"],
  ["emploi des que", "emploi dès que"],
  [" mien ", " m'en "],
  ["Elise", "Élise"],
  ["nautrage", "naufrage"],
  ["fiélas", "Hélas"],
  ["trèste", "triste"],
  ["recevillirent", "recueillirent"],
  // p. 105 (printed 95)
  ["lancissante", "languissante"],
  ["fais bin voir", "fais bien voir"],
  ["lumbrassez-moi", "Embrassez-moi"],
  ["Vous étes notre", "Vous êtes notre"],
  [" l'arg ent ", " l'argent "],
  ["ici. où", "ici, où"],
  // p. 108 (printed 98)
  ["donne 8 pendre", "donne à pendre"],
  [".\n\nIl las! ", ".\n\nHélas ! "],
  ["denter", "mentir"],
  // Read on the page images beyond the places listed (see the header).
  ["misérable 1.\n\nCLÉANTE", "misérable.\n\nCLÉANTE"],
  ["sur\n\nACTE I, SCÈNE X.\n\n25 elle", "sur elle"],
  ["Suivez-mo: vite. CLÉANTE.\n\nQuoi? n'est-il?", "Suivez-moi: vite.\n\nCLÉANTE.\n\nQu'y a-t-il?"],
  ["je l'entends crier\n\nSCÈNE VII.", "je l'entends crier.\n\nSCÈNE VII."],
  ["SCÈNE II. — HARPAGON, LA FLÈCHE.", "SCÈNE III. — HARPAGON, LA FLÈCHE."],
  ["t'assomme 2.", "t'assomme."],
  ["denier douze 2.", "denier douze."],
  ["FIN DU PREMIÈR ACTE.\n\nACTÉ SECOND.", "FIN DU PREMIER ACTE.\n\nACTE SECOND."],
  ["songez-vous?\nCLÉANTE.", "songez-vous?\n\nCLÉANTE."],
  ["une poche de son justancerpe.\nTenez", "une poche de son justaucorps.\n\nTenez"],
  ["tout à l'heure\n\n[Voltaire.]\n\nSCÈNE IV", "tout à l'heure.\n\nSCÈNE IV"],
  ["Et troi, veu les cits cassées.", "Et moi, voir ma chère cassette."],
  ["en souffle une.\n\nANSELME.", "en souffle une.)\n\nANSELME."],
  ["il revient: je me retire\n\nSCÈNE VI.", "il revient: je me retire.\n\nSCÈNE VI."],
  ["Apprenez à parler\n\nSCÈNE VI.", "Apprenez à parler.\n\nSCÈNE VI."],
  ["vient vous saluer\n\nSCÈNE X.", "vient vous saluer.\n\nSCÈNE X."],
  ["les a faits les maîtres de nos", "les a faits les maitres de nos"],
  ["toi-même, maître Jacques", "toi-même, maitre Jacques"],
  ["rapporter à toi, maître Jacques", "rapporter à toi, maitre Jacques"],
  ["dis-lui, maître Jacques", "dis-lui, maitre Jacques"],
  ["HARPAGON.\n\nMaître Jacques.\n\nVALÈRE", "HARPAGON.\n\nMaitre Jacques.\n\nVALÈRE"],
  ["Notre maitre Simon qui", "Notre maître Simon qui"],
  ["engagé, maitre Jacques", "engagé, maître Jacques"],
  ["voir, maitre Jacques", "voir, maître Jacques"],
  ["monsieur maitre Jacques, ne", "monsieur maître Jacques, ne"],
];

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Miser",
  language: "fr",
  author: "Molière",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1669",
  description:
    "L'avare Harpagon, qui cache dix mille écus dans son jardin, veut épouser la jeune Mariane qu'aime son fils Cléante et donner sa fille Élise sans dot au vieil Anselme, jusqu'à ce que le vol de sa cassette et une reconnaissance inattendue dénouent tout.",
  caution: "ocr",
  // The lines of the speeches stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: TITLE,
      load: () => ocrSources(SOURCE, SHA256)[0],
      units: (source, helpers) => louandreUnits(sceneList(source), helpers, { id: ID }),
    },
  ],
};

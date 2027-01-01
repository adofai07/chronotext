// Dom Juan, ou le Festin de pierre, Molière (1622–1673): the comedy in five acts and in prose, played at the
// Palais-Royal on 15 February 1665 and withdrawn after fifteen performances. It was first printed after Molière's
// death, in the Œuvres of La Grange and Vivot (1682), with passages the censorship cut; its year gives both that year
// and the printing the text is read from: "1682 / 1910", as Le Malade imaginaire's does.
//
// Printing: Œuvres complètes de Molière, edited by Charles Louandre (1812–1882), Paris, Charpentier, [1910], tome II,
// pp. 70–139 of the scan (printed pp. 60–129), the list of characters and the five acts, under the running head "LE
// FESTIN DE PIERRE". Louandre prints the passages the censorship cut, and keeps the spelling of the seventeenth century
// as he prints it ("étoit", "connoissois", "ame", "graces", "déja"), with the accents of his type ("deréglement",
// "naitre", "mepris"), and Pierrot's and Charlotte's peasant speech as the print spells it.
//
// Scan and pins: the University of Toronto's copy, scanned by archive.org (uvrescompltesd02moliuoft, the item's PDF,
// SHA-256 44e97610…), read with Surya 2.5 by scripts/ocr/ocr.py (job "dom-juan" of scripts/ocr/queue.json) and
// corrected by scripts/ocr/correct.mjs against the witnesses of the same printing (see "French" in
// scripts/ocr/README.md). The corrected text and its page index are vendored as
// scripts/sources/dom-juan/louandre-1910-ocr.zip, read with ocrSources and pinned by its SHA-256 (SHA256 below). The
// play is read by the reader of the plays of tome III in le-bourgeois-gentilhomme.mjs (applyErrata, louandreScenes,
// louandreUnits), which reads Louandre's prose plays of either tome.
//
// Witnesses: archive.org's own OCR of the same scan (uvrescompltesd02moliuoft_djvu.txt, SHA-256 1566fa28…), and the
// fr.wikisource transcription of this printing ("Don Juan ou le Festin de pierre/Édition Louandre, 1910", its list of
// characters and five acts at revisions 7236346, 12398453, 7236350, 10255551, 7236353 and 7236354, read together under
// SHA-256 102f9d00…), which was not used as the text: it modernises the print's spelling, accents and punctuation, and
// Pierrot's speech ("Parquienne", "personnes", "elle"). correct.mjs cut Louandre's notes Surya ran into the text (at
// the foot of 14 pages: the actors of the troupe under the list of characters, the tobacco of Sganarelle's first
// speech…) and the line that closes the play (p. 139, "FIN DU FESTIN DE PIERRE"), took what the witnesses settle (48
// places) and listed the rest, 579 places, with 3 note calls.
//
// What was settled: the 446 listed places inside the speeches (the other 133 fall in the list of characters, the
// headings, the directions and the speakers' names, which are left out or read by NAMES) were each read on the page
// images, and what the print has there is put in by ERRATA (each found exactly once, or the build throws), generated in
// the text's order from those readings: 210 of them differ from Surya's reading. Most are Surya's misreadings
// ("honacées gens" for "honnêtes gens", "impétucsité", "Ani" for "Ah !"), Louandre's note calls it kept ("prennent1",
// "trouble2"), and words the line end broke ("en core", "sommesnous"). The print's own forms stay where the witnesses
// read otherwise: Pierrot's and Charlotte's speech ("Parguienne", "Tétiguienne", "queuque", "parsonnes", "alle est
// assottée", "ranvarsés", "fiqué"), "Non-seulement", "parcequ'ils", "le bon homme", "connoitre", "feriez", "alluma",
// and the marks of its type ("l'on apprènd avec lui", "dont mà raison", "que tú ne te grouillerois", "le ciel tout d'un
// coup à fait en moi"). Where the page image cannot tell a circumflex from a grave or an acute accent (the worn type
// shows "êtes" and "mêler" with one stroke), the word keeps its circumflex, as the print sets it where it can be read.
// The stop the page does not show at the end of six speeches is put back as the transcription reads it ("de
// l'émétique.", "jeûne pour moi."), and so are the few marks the page loses inside a speech ("Montre un peu. Parbleu
// !", "par la mort ; la mort"). Read beyond the listed places, and put right at the end of ERRATA: Louandre's note
// calls left in the text ("chevir 1."), the first line of his note on the hypocrisy of the last act ("'Après avoir
// épuisé tous les genres de perversite, don Juan", p. 131), a running head and a page number run into a speech
// (p. 123), the cast of Acte second, scène II, which Surya broke in two, and a "maître" the print sets so (p. 101; all
// the forms of the word were read on the page images). The print's misprint "langui-sant" (p. 128) is put right as the
// transcription reads it.
//
// Left out: the editor's apparatus (Louandre's notes and their calls, the variants); the list of characters and the
// line on the setting ("La scène est en Sicile."), and the setting each act opens with ("Le théâtre représente un
// palais."); the headings (their labels instead) and the line that closes the fourth act; as in the other plays of the
// catalog, the stage directions, those in parentheses in a speech and those after a speaker's name ("DON JUAN, bas, à
// Charlotte."). Louandre's guillemets around the passage of Acte troisième, scène I that the censorship cut ("le moine
// bourru…"), and those he sets at the head of each of its lines, are his apparatus and go (censored). The scenes are
// the sections ("Acte premier, scène I"); the two monologues the print heads with no name take the one their cast lines
// give (`sole`). One passage as cut ends at a comma inside Sganarelle's portrait of his master (Acte premier, scène I),
// whose sentence runs past the longest passage the play allows.
//
// Caution: the words are the OCR's as corrected and settled on the scans, but the text has not been proofread against
// the scan as a whole, so a few may still be wrong, which the reader is told (`caution: "ocr"`). Measured on the page
// images, word by word, on passages of the built book drawn at random and located through the page index: 24 passages
// (1,203 words) kept no fault, every word, accent and mark as the print has it. Twelve more drawn afterwards (537
// words) kept one, "tout tin drait" for the print's "tout fin drait" (p. 83, Pierrot's first speech), which an erratum
// had taken from archive.org's OCR where the transcription reads as the print does; put right since, and the other
// errata that take archive.org's reading over the transcription's read again on the page (the print's "feroit",
// "ferois" and "Hé"): 1 fault in 1,740 words, about 0.6 in 1,000.

import { fileURLToPath } from "node:url";
import { ocrSources } from "../../lib/sources/ocr.mjs";
import { applyErrata, louandreScenes, louandreUnits } from "./le-bourgeois-gentilhomme.mjs";

const ID = "dom-juan";
const TITLE = "Dom Juan";
const SOURCE = fileURLToPath(new URL("../../sources/dom-juan/louandre-1910-ocr.zip", import.meta.url));
export const SHA256 = "08e09ceecab5c397376874cf672af5407ea9e4474fa306f4605b0572635371f4";

/** The acts, as the print heads them. */
const PARTS = [
  { heading: "ACTE PREMIER.", label: "Acte premier", scenes: 4 },
  { heading: "ACTE SECOND.", label: "Acte second", scenes: 10 },
  { heading: "ACTE TROISIÈME.", label: "Acte troisième", scenes: 6 },
  { heading: "ACTE QUATRIÈME.", label: "Acte quatrième", scenes: 12 },
  { heading: "ACTE CINQUIÈME.", label: "Acte cinquième", scenes: 7 },
];

export const SPEC = {
  id: ID,
  parts: PARTS,
  // The list of characters and the line on the setting, before the first act.
  front: 3,
  // The line that closes the fourth act (Surya kept no other).
  headings: [["FIN DU QUATRIÈME ACTE.", 1]],
  // The setting the print gives under each act's heading.
  stages: [
    ["Le théâtre représente un palais.", 1],
    ["Le théâtre représente une campagne, au bord de la mer.", 1],
    ["Le théâtre représente une forêt.", 1],
    ["Le théâtre représente l'appartement de don Juan.", 1],
    ["Le théâtre représente une campagne.", 1],
  ],
  asides: [],
  // The monologues, whose speeches the print heads with no name: the scene's cast line names the speaker.
  sole: {
    "Acte troisième, scène III": "SGANARELLE",
    "Acte cinquième, scène VII": "SGANARELLE",
  },
  get names() {
    return NAMES;
  },
};

/** Each speaker's name as the print sets it, and every form Surya read it in: { form: name }. */
const forms = (name, ...misread) => Object.fromEntries([name, ...misread].map((form) => [form, name]));
export const NAMES = {
  ...forms("CHARLOTTE"),
  ...forms("DON ALONSE"),
  ...forms("DON CARLOS"),
  ...forms("DON JUAN"),
  ...forms("DON LOUIS"),
  ...forms("DONE ELVIRE"),
  ...forms("GUSMAN"),
  ...forms("LA RAMÉE"),
  ...forms("LA STATUE"),
  ...forms("LA VIOLETTE"),
  ...forms("LE PAUVRE"),
  ...forms("LE SPECTRE"),
  ...forms("MATHURINE"),
  ...forms("MONSIEUR DIMANCHE"),
  ...forms("PIERROT"),
  ...forms("RAGOTIN"),
  ...forms("SGANARELLE", "SGANARILLE"),
};

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Louandre's guillemets around the passage of Acte troisième, scène I that the censorship cut (his note: "Tout ce qui
 * est placé entre les guillemets fut supprimé par la censure"), from "le moine bourru" to "que vous croyez?", and those
 * he sets at the head of each of its lines and speeches: his apparatus, not the play's, they go. Returns the text and
 * how many went.
 */
export function censored(text) {
  let removed = 0;
  const drop = (keep) => () => ((removed += 1), keep);
  const out = text
    .replace(/« /g, drop(""))
    .replace(/ » /g, drop(" "))
    .replace(/^» /gm, drop(""))
    .replace(/ »$/gm, drop(""));
  if (/[«»]/.test(out)) throw new Error(`${ID}: a guillemet left after the censored passage's are taken out`);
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

/** How many of Louandre's guillemets mark the passage the censorship cut (censored). */
export const CENSORED = 8;

/** The play's text from the vendored one: the errata put right, Louandre's guillemets taken out, the lines joined. */
export function playText(source) {
  const { text, removed } = censored(applyErrata(source.text, ERRATA, ID));
  if (removed !== CENSORED) throw new Error(`${ID}: ${removed} of Louandre's guillemets, not ${CENSORED}`);
  return joinLines(text);
}

/** The scenes of the play from the vendored text. */
export function sceneList(source) {
  return louandreScenes(playText(source), SPEC).scenes;
}

/** [as read, as printed], put right in turn (applyErrata), in the text's order (see the header). */
export const ERRATA = [
  // p. 70 (printed 60)
  ["honacées", "honnêtes"],
  ["gens. et", "gens, et"],
  ["devenir honnéte homme", "devenir honnête homme"],
  // p. 71 (printed 61)
  ["tout à monde", "tout le monde"],
  ["prennent1", "prennent"],
  [". Veuxtu ", ". Veux-tu "],
  [".--\n\n", ".\n\n"],
  ["qualité seroit une", "qualité feroit une"],
  // p. 72 (printed 62)
  [" en core, ", " encore, "],
  ["pêlerin", "pèlerin"],
  ["mon maitre,", "mon maître,"],
  ["un enrage,", "un enragé,"],
  ["Dame. demoiselle", "Dame, demoiselle"],
  ["paysanne. il", "paysanne, il"],
  // p. 73 (printed 63)
  ["en vint quelque", "en vînt quelque"],
  ["semble du", "semble, du"],
  ["Quoil", "Quoi"],
  // p. 74 (printed 64)
  ["l'imagines-tu", "t'imagines-tu"],
  ["voulez; en ne peut", "voulez; on ne peut"],
  // p. 75 (printed 65)
  ["ravit par tout où", "ravit partout où"],
  ["tributs cù la", "tributs où la"],
  ["deuvent", "peuvent"],
  // p. 76 (printed 66)
  ["l'impétucsité", "l'impétuosité"],
  ["icandalisé", "scandalisé"],
  ["toujours oui dire", "toujours ouï dire"],
  // p. 77 (printed 67)
  ["mèler", "mêler"],
  ["....1.\n\n", ".....\n\n"],
  // p. 78 (printed 68)
  ["qu'entrainé", "qu'entraîné"],
  ["commenga", "commença"],
  ["alluma mès desirs", "alluma mes desirs"],
  [" dat auieur-d'hui", " doit aujourd'hui"],
  ["gens; aver quoi", "gens, avec quoi"],
  ["j'pretends", "je prétends"],
  ["balle", "belle"],
  // p. 79 (printed 69)
  ["faut. I. n'est", "faut. Il n'est"],
  ["done ELVIRE. Ah", "done Elvire.) Ah"],
  ["Traitre", "Traître"],
  ["pas dir qu'elle", "pas dit qu'elle"],
  [" re connoître? ", " reconnoître? "],
  ["daignie", "daigniez"],
  ["vous étes surpris", "vous êtes surpris"],
  // p. 80 (printed 70)
  ["d'ouir", "d'ouïr"],
  ["serviceur", "serviteur"],
  // p. 81 (printed 71)
  ["éclaireir", "éclaircir"],
  ["vous étes toujours", "vous êtes toujours"],
  [" possib'e; ", " possible ; "],
  ["étre", "être"],
  ["vous étes.", "vous êtes."],
  ["avea", "avez"],
  [" mix ", " m'a "],
  ["cleste", "céleste"],
  ["notte", "notre"],
  ["chaînes Voudriez-vous", "chaînes. Voudriez-vous"],
  // p. 82 (printed 72)
  [" nie meitre", " me mettre"],
  ["je le connois", "je te connois"],
  ["lorsau il", "lorsqu'il"],
  ["cervir", "servir"],
  ["pas ouir davantage", "pas ouïr davantage"],
  ["prenner", "premier"],
  ["\nAb!", "\nAh!"],
  // p. 83 (printed 73)
  ["Agat", "Aga"],
  ["tout sin drait", "tout fin drait"],
  ["les ail Enfin", "les ai! Enfin"],
  ["souas", "fouas"],
  ["trouble2", "trouble"],
  // p. 84 (printed 74)
  [" pu!tôt ", " putôt "],
  ["m'onf", "m'ont"],
  ["tinés", "tirés"],
  ["justement Charlotte", "justement, Charlotte"],
  ["le maitre.", "le maître."],
  [" euxmêmes; ", " eux-mêmes; "],
  ["seront ar ma", "seroit par ma"],
  // p. 85 (printed 75)
  ["Ést-il", "Est-il"],
  ["d'engingorniaux1", "d'engingorniaux"],
  ["garde-robe2", "garde-robe"],
  ["brichet3", "brichet"],
  ["l'ainne", "t'aime"],
  // p. 86 (printed 76)
  ["Téliguienne", "Tétiguienne"],
  ["ni honnéte de", "ni honnête de"],
  ["\nDui,", "\nOui,"],
  // p. 87 (printed 77)
  ["t'aime-je", "t'aimé-je"],
  ["que çe viendra", "que ça viendra"],
  // p. 88 (printed 78)
  ["de là fatigue", "de la fatigue"],
  ["j'aiis", "j'ais"],
  [" sommesnous ", " sommes-nous "],
  // p. 89 (printed 79)
  ["rochera", "rochers"],
  ["ces lévres appétissantes", "ces lèvres appétissantes"],
  ["moi DON", "moi.\n\nDON"],
  // p. 90 (printed 80)
  ["qu'je", "que je"],
  ["redeveable", "redevable"],
  ["\nIlé!", "\nHé!"],
  ["expres", "exprès"],
  // p. 92 (printed 82)
  ["\nDé bien", "\nHé bien"],
  ["par une baisers", "par mille baisers"],
  // p. 93 (printed 83)
  ["faut pou les", "faut pousser les"],
  ["parcequ'ous ètes monsieu", "parcequ'ous êtes monsieu"],
  ["pas tre bien", "pas être bien"],
  // p. 94 (printed 84)
  ["queque", "queuque"],
  // p. 95 (printed 85)
  ["ménage-ci 1.\n\nSCÈNE", "ménage-ci.\n\nSCÈNE"],
  // p. 97 (printed 87)
  [" qu'il promis", " qu'il a promis"],
  [" quæ vous", " que vous"],
  ["ça\n\nCHARLOTTE", "ça.\n\nCHARLOTTE"],
  // p. 99 (printed 89)
  ["souffirir", "souffrir"],
  // p. 101 (printed 91)
  ["pour une autre", "pour un autre"],
  // p. 102 (printed 92)
  ["paysames", "paysannes"],
  // p. 103 (printed 93)
  ["l'émétique\n\nDON", "l'émétique.\n\nDON"],
  // p. 104 (printed 94)
  ["!'!\n\n", "!\n\n"],
  ["me serois pendre", "me ferois pendre"],
  // p. 105 (printed 95)
  ["dame1", "dame"],
  // p. 107 (printed 97)
  ["Hélast", "Hélas!"],
  ["de mai.", "de mal."],
  ["micux", "mieux"],
  // p. 108 (printed 98)
  ["étes-vous", "êtes-vous"],
  // p. 109 (printed 99)
  ["d'un gentilshomme malheureuse", "d'un gentilhomme malheureuse"],
  ["l'honnéteté", "l'honnêteté"],
  ["un honnéte homme", "un honnête homme"],
  ["gette", "cette"],
  // p. 110 (printed 100)
  ["seulement oui dépeindre", "seulement ouï dépeindre"],
  ["d'en ouir dire", "d'en ouïr dire"],
  ["Foute", "Toute"],
  // p. 111 (printed 101)
  ["doive le vie", "doive la vie"],
  ["pied. Les", "pied. (Les"],
  ["voitâ", "voilà"],
  [" traitre,", " traître,"],
  ["j'aurois cté tue par", "j'aurois été tué par"],
  [", sil ", ", s'il "],
  [" jure; ", " l'injure; "],
  // p. 113 (printed 103)
  ["Plait-il", "Plaît-il"],
  // p. 114 (printed 104)
  ["sèuvé", "sauvé"],
  ["non\n\nDON", "non.\n\nDON"],
  ["à four,", "à tour,"],
  ["parsque", "lorsque"],
  // p. 115 (printed 105)
  ["vous avec tué", "vous avez tué"],
  [" ea veuille", " en veuille"],
  // p. 116 (printed 106)
  ["! mon sieur?\n\n", "! monsieur?\n\n"],
  // p. 117 (printed 107)
  ["\nHéi monsieur", "\nHé! monsieur"],
  ["scandalise", "scandalisé"],
  // p. 118 (printed 108)
  ["J'élois", "J'étois"],
  // p. 119 (printed 109)
  ["des lévres fraîches", "des lèvres fraîches"],
  // p. 120 (printed 110)
  ["monsieur... Je", "monsieur.. Je"],
  [" 'ambour", " tambour"],
  ["russi", "aussi"],
  ["Ètes-vous", "Êtes-vous"],
  // p. 122 (printed 112)
  ["\nV faut", "\nIl faut"],
  ["\nFil!", "\nFi!"],
  ["Àïous", "Allons"],
  // p. 123 (printed 113)
  ["Je vœux.", "Je veux."],
  [". .\n\n", "..\n\n"],
  ["me taire enrager", "me faire enrager"],
  [" Pe quel", " De quel"],
  // p. 124 (printed 114)
  ["Étes-vous", "Êtes-vous"],
  ["véritabies", "véritables"],
  ["aieux", "aïeux"],
  ["vous ètes né", "vous êtes né"],
  ["est ul flambeau", "est un flambeau"],
  // p. 125 (printed 115)
  ["fils (Il", "fils.\n\n(Il"],
  ["d'honnéte", "d'honnête"],
  // p. 126 (printed 116)
  ["rette", "cette"],
  ["devint", "devînt"],
  ["débourner", "détourner"],
  // p. 127 (printed 117)
  ["celte", "cette"],
  // p. 128 (printed 118)
  ["nouveanté", "nouveauté"],
  [" langui-sant et ", " languissant et "],
  ["Rien\n\nDON", "Rien.\n\nDON"],
  ["peu Parbleul", "peu. Parbleu"],
  ["vous étes!", "vous êtes!"],
  // p. 129 (printed 119)
  ["n'a-voit ", "n'avoit "],
  ["pleit", "plaît"],
  ["Vertubleul", "Vertubleu"],
  ["te-assiettes", "des assiettes"],
  ["presenter", "présenter"],
  // p. 130 (printed 120)
  ["moi\n\nDON", "moi.\n\nDON"],
  ["raucé", "exaucé"],
  // p. 131 (printed 121)
  ["marcher surément dans", "marcher sûrement dans"],
  // p. 132 (printed 122)
  ["le benèt!", "le benêt!"],
  ["le benèt?", "le benêt?"],
  // p. 133 (printed 123)
  ["mèlent", "mêlent"],
  ["qu'on ;uisse jouer", "qu'on puisse jouer"],
  ["Aujourd hui", "Aujourd'hui"],
  // p. 134 (printed 124)
  ["çous", "sous"],
  ["et ie ne", "et je ne"],
  ["aßsommez-moi", "assommez-moi"],
  ["déchaige", "décharge"],
  ["mort la", "mort ; la"],
  ["sujette au orages", "sujette aux orages"],
  // p. 135 (printed 125)
  ["prudence, la", "prudence ; la"],
  ["cêle", "cèle"],
  [" ellemême ", " elle-même "],
  // p. 136 (printed 126)
  ["laiser", "laisser"],
  // p. 137 (printed 127)
  ["veux attre;", "veux battre;"],
  ["resolue", "résolue"],
  ["\nAni monsieur", "\nAh! monsieur"],
  // p. 138 (printed 128)
  ["ardent Ah", "ardent. Ah"],
  // p. 139 (printed 129)
  ["fermes", "femmes"],
  ["noussés", "poussés"],
  // Read on the page images beyond the places listed (see the header).
  ["Vous moquez-vous?\n\nACTE IV, SCENE VI.\n\n11\n\nMONSIEUR DIMANCHE.", "Vous moquez-vous?\n\nMONSIEUR DIMANCHE."],
  ["inspirer.\n\n'Après avoir épuisé tous les genres de perversite, don Juan\n\nSCÈNE II.", "inspirer.\n\nSCÈNE II."],
  ["nous ne saurions en chevir 1.", "nous ne saurions en chevir."],
  ["pour votre service 1.", "pour votre service."],
  ["je m'en vais entrer 1.", "je m'en vais entrer."],
  ["SGANARELLE, CHARLOTTE,\n\ndans le fond du théâtre.", "SGANARELLE, CHARLOTTE, dans le fond du théâtre."],
  ["mourir pour son maitre.", "mourir pour son maître."],
];

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Don Juan",
  language: "fr",
  author: "Molière",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1682 / 1910",
  description:
    "Dom Juan, grand seigneur libertin, abandonne Elvire, courtise deux paysannes, se moque du ciel devant son valet Sganarelle et invite à souper la statue du Commandeur qu'il a tué, qui l'entraîne dans les flammes.",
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

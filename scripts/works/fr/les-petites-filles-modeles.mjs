// Les Petites Filles modèles, comtesse de Ségur, in its first edition: Paris, L. Hachette et Cie, Bibliothèque des
// chemins de fer, 1858, with Bertall's pictures.
//
// Source: the BnF's copy, as archive.org holds it (bnf-bpt6k6513581s, the item's PDF, pinned in scripts/ocr/queue.json:
// job les-petites-filles-modeles), PDF pp. 21–336 less the blank after the Préface and the twenty-one plates and their
// blank backs bound between the pages (the Préface and the chapters, printed pp. 1–272), read with Surya 2.5 by
// scripts/ocr/ocr.py from the scan's own pixels (929 by 1536 a page) and corrected by the French rules of
// scripts/ocr/correct.mjs (see "French" in scripts/ocr/README.md). Its one witness of the printing is archive.org's OCR
// of the same scan (bnf-bpt6k6513581s_djvu.txt, SHA-256
// 564f346667614b4252c022e0329cb21335dc1661c28a384395ad57f2fba08f8f); the fr.wikisource transcription
// ("Les Petites Filles modèles", its "/Préface" and "/1" to "/28", revs 4105632 to 4105720; the witness text made of
// them has SHA-256 99dc72fc1f3dfd9052abbf418d09dc2d321ca6b697b39582d1ed9e801c5a3443) is of another printing (Hachette,
// 1918), which has no vote, and is shown beside the places to read. The corrected text and its page index are vendored
// as scripts/sources/les-petites-filles-modeles/hachette-1858-ocr.zip, read with ocrSources
// (scripts/lib/sources/ocr.mjs) and pinned by its SHA-256 (SHA256 below). The print sets no notes.
//
// Settled on the page images: of the 2,907 places where a witness read otherwise than Surya, the rules took 12 and left
// 2,895 to be read, archive.org's OCR misreading this small type on every page; every one of the 2,895 was read on its
// page (a strip of its line), and what the print sets otherwise than the text is in ERRATA (page numbers in the
// comments are the PDF's): the e and o Surya confuses ("tù", "môn", "sceur", "cœil" for tu, mon, sœur, œil), its
// circumflexes read as graves ("chène", "gènait", "honnète", "grèle" for the print's chêne, gênait, honnête, grêle), the
// words a line's end broke ("ajoutat-", "précipitament", "pleurest-tu"), the specks it read as marks ("trouvé-la",
// "Chère Camille, 'je vois", a "-" before a paragraph), and its own slips ("quando d'on", "quandod", "se jata", "vij!
// re." for the print's "quand on", "quand", "se jeta", "village"). The print's spelling stays: "remercîments",
// "siége", "très-fatiguée", "mamzelle", "querir", "fainiant", "chiffonée", the speech of Sophie's letter ("votr
// mamman", "avan é allé"), its words where the 1918 printing has others ("maman" where it has "belle-mère"), and its
// slips ("Mme Rosbourg" once for Mme de Rosbourg). The guillemet the print repeats at the start of each line of a
// quotation inside another ("répon- / « dis-je") goes, as today's typography reads it. Two faults outside the list
// were found while the quotations were settled and the book measured ("nraidât", "après diner" for the print's
// "m'aidât", "après dîner"), and are put right too (at the end of ERRATA).
//
// Caution: the words are the OCR's as corrected and settled, and the text has not been proofread against the scan as a
// whole, so a few may still be wrong, which the reader is told (`caution: "ocr"`). Measured on the built book:
// thirty-four passages drawn at random (seeds 1858 and 1918 of the drawing), each found through the page index on its
// pages and read there word by word and mark by mark, 1,375 words in the thirty-three whose lines were found whole:
// one fault, "après diner" where the print has "dîner" (p. 213), which Surya and archive.org's OCR both read so; about
// 0.7 in 1,000, against the bar of about 2. It is put right. The quotation marks grouping adds at a passage's edges are
// not counted. With one witness of the printing besides Surya, an error the two OCR readings share would stand.
//
// Quotations: the print opens an exchange set in the play's form with « in the narration before its first speech and
// closes it with » after its last; twenty-four exchanges it closes but never opens are opened at their first speech
// (OPENED) and one, of chapter VI, at its first reply, seven it never closes are closed at the end of the paragraph before
// the narration takes up again, and Mme de Rosbourg's account of the search (ch. XXIII) at its end (QUOTATIONS), as
// today's typography reads the print's marks. The signatures of the two letters of chapter XII ("« Sofie votr ami. »")
// stand on lines of their own, their « becoming the guillemet de suite.
//
// Typography: dashes are "—", straight apostrophes "’"; French spacing is set on every line (frenchSpacing in
// scripts/lib/french-spacing.mjs). The print's own forms stay: "A personne", "Ecoute", "grand'mère".
//
// Layout: the Préface's signature ("Comtesse DE SÉGUR, / Née ROSTOPCHINE.") on lines of its own. A speech's heading,
// its speaker's name in small capitals centred over it and any direction after it ("MARGUERITE, avec vivacité.",
// "MADELEINE (riant)."), opens the speech's first paragraph, as _illustrated.mjs sets the speeches of the illustrated
// children's books ("CAMILLE. Et du sel pour mettre dedans !").
//
// Sections: the Préface and the twenty-eight chapters, each by its numeral and its title as the table of contents sets
// it ("I. Camille et Madeleine"). Left out: the chapters' numerals (which the labels give), the book's title over
// chapter I ("LES PETITES FILLES MODÈLES."), the closing "FIN.", the plates, the page numbers and running heads.
//
// Grouping: _illustrated.mjs's illustratedUnits, the dialogue set in the play's form, each paragraph on a line of its
// own: the quotation an exchange opens in the narration and closes after its last reply is carried through the
// speeches, then each chapter is grouped with madame-bovary.mjs's groupSection, which records the quotation marks it
// adds at a passage's edges (`opens`, `closes`) so that a join can drop them, and reads the passages back against the
// text.
import { fileURLToPath } from "node:url";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { ocrSources } from "../../lib/sources/ocr.mjs";
import { ABBREVIATIONS, illustratedUnits } from "./_illustrated.mjs";

const ID = "les-petites-filles-modeles";
const TITLE = "Les Petites Filles modèles";
const SOURCE = fileURLToPath(new URL("../../sources/les-petites-filles-modeles/hachette-1858-ocr.zip", import.meta.url));
const SHA256 = "7784fb5184215a9c92ade9884d6b1ef20563c694367191f0e4cc14f1c931f05a";

/** U+2060 WORD JOINER after a speech's heading while the text is grouped, as _illustrated.mjs sets it. */
const GLUE = "\u2060";

export const ROMAN = [
  "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII",
  "XXIII", "XXIV", "XXV", "XXVI", "XXVII", "XXVIII",
];
/** The chapters: each heading's paragraphs as the print sets them, and its title as the table of contents sets it. */
export const CHAPTERS = [
  [["Camille et Madeleine."], "Camille et Madeleine"],
  [["La promenade, l'accident."], "La promenade, l’accident"],
  [["Marguerite."], "Marguerite"],
  [["Réunion sans séparation."], "Réunion sans séparation"],
  [["Les fleurs cueillies et remplacées."], "Les fleurs cueillies et remplacées"],
  [["UN AN APRÈS.", "Le chien enragé."], "Un an après. — Le chien enragé"],
  [["Camille punie."], "Camille punie"],
  [["Les hérissons."], "Les hérissons"],
  [["Poires volées."], "Poires volées"],
  [["La poupée mouillée."], "La poupée mouillée"],
  [["Jeannette la voleuse."], "Jeannette la voleuse"],
  [["Visite chez Sophie."], "Visite chez Sophie"],
  [["Visite au potager."], "Visite au potager"],
  [["Départ."], "Départ"],
  [["Sophie mange du cassis; ce qui en résulte."], "Sophie mange du cassis ; ce qui en résulte"],
  [["Le cabinet de pénitence."], "Le cabinet de pénitence"],
  [["Le lendemain."], "Le lendemain"],
  [["Le rouge-gorge."], "Le rouge-gorge"],
  [["L'illumination."], "L’illumination"],
  [["La pauvre femme."], "La pauvre femme"],
  [["Installation de Françoise et de Lucie"], "Installation de Françoise et de Lucie"],
  [["Sophie veut exercer la charité."], "Sophie veut exercer la charité"],
  [["Les récits."], "Les récits"],
  [["Visite chez Hurel."], "Visite chez Hurel"],
  [["Un événement tragique."], "Un événement tragique"],
  [["La petite vérole."], "La petite vérole"],
  [["La fête."], "La fête"],
  [["La partie d'ânes."], "La partie d’ânes"],
];

/** The Préface's heading and signature, the book's title over chapter I and the last word. */
const PREFACE = "PRÉFACE.";
const SIGNATURE = ["Comtesse DE SÉGUR,", "Née ROSTOPCHINE."];
const BOOK_TITLE = ["LES", "PETITES FILLES MODÈLES."];
const END = "FIN.";

/** The speakers, as the print sets their names in small capitals. */
export const SPEAKERS = [
  "MARGUERITE", "SOPHIE", "CAMILLE", "MADAME DE FLEURVILLE", "MADELEINE", "ÉLISA", "MADAME DE ROSBOURG", "MADAME FICHINI", "L'HOMME", "SUZANNE",
  "MÈRE LOUCHET", "LA PETITE FILLE", "MÈRE LÉONARD", "JEANNETTE", "LES TROIS PETITES ENSEMBLE", "HUREL", "NICAISE", "PALMYRE", "LUCIE",
  "MÈRE LEUFFROY", "LE COCHER", "LA MEUNIÈRE", "SOPHIE ET MARGUERITE", "CAMILLE ET MADELEINE", "SOPHIE et MARGUERITE", "CAMILLE et MADELEINE",
  "UN FERMIER", "UN OUVRIER",
];
/** A speech's heading: a speaker's name in capitals, and a direction after it ("MARGUERITE, avec vivacité.", "MADELEINE (riant)."). */
const HEADING = new RegExp(`^(${[...SPEAKERS].sort((a, b) => b.length - a.length).join("|")})(\\.| ?, \\S.*\\.| \\(\\p{Ll}.*\\)\\.| \\p{Ll}.*\\.)$`, "u");

// ── errata (generated from the places read) ──
/** [as the text has it, as the page prints it], each found exactly once (see the header): the places read on the scan. */
export const ERRATA = [
  // p. 23
  ["de démèler", "de démêler"],
  // p. 29
  ["sa sceur", "sa sœur"],
  // p. 33
  ["vous, ajoutat-", "vous, ajouta-t-"],
  ["Oui, môn", "Oui, mon"],
  // p. 36
  ["Tiens, voistu, ", "Tiens, vois-tu, "],
  // p. 39
  ["vous ferà", "vous fera"],
  // p. 44
  ["les remerciments", "les remercîments"],
  // p. 45
  ["donner \"", "donner "],
  // p. 50
  ["plantes nouyelles", "plantes nouvelles"],
  // p. 51
  ["Dieu récompenserà ", "Dieu récompensera "],
  ["le diner", "le dîner"],
  // p. 52
  ["plus belle§ et", "plus belles§ et"],
  // p. 56
  ["levées précipitament", "levées précipitamment"],
  // p. 59
  ["tous lès", "tous les"],
  // p. 63
  ["lui appliquâ", "lui appliqua"],
  // p. 65
  ["pour diner", "pour dîner"],
  // p. 67
  ["pêches qué", "pêches que"],
  // p. 71
  ["fait aporter", "fait apporter"],
  // p. 73
  ["ne fâllait", "ne fallait"],
  // p. 74
  ["vieux chène creux", "vieux chêne creux"],
  ["du chène", "du chêne"],
  ["ça mânge", "ça mange"],
  ["allons de—mander ", "allons demander "],
  // p. 79
  ["et essuyà", "et essuya"],
  // p. 82
  ["lui avâit", "lui avait"],
  ["de genèt", "de genêt"],
  // p. 86
  ["arrivèrent précipitament", "arrivèrent précipitamment"],
  // p. 88
  ["les rementrances", "les remontrances"],
  ["des maitres", "des maîtres"],
  // p. 92
  ["leur constérnation", "leur consternation"],
  // p. 95
  ["quelques voinsins", "quelques voisins"],
  // p. 100
  ["cerceau audessus ", "cerceau au-dessus "],
  // p. 103
  ["veut quê", "veut que"],
  // p. 109
  ["instants, lors-qu'", "instants, lorsqu'"],
  ["pourquoi pleurest-tu ? ", "pourquoi pleures-tu ? "],
  // p. 110
  ["Camille pût", "Camille put"],
  ["un cœil", "un œil"],
  // p. 111
  ["monde croït", "monde croit"],
  // p. 116
  ["et chif-fonée.\n\n", "et chiffonée.\n\n"],
  ["courir. »\n\n- ", "courir. »\n\n"],
  // p. 118
  ["as-tù", "as-tu"],
  // p. 119
  ["la grèle", "la grêle"],
  // p. 121
  ["gros chène, parce", "gros chêne, parce"],
  ["me gènait", "me gênait"],
  ["le chène l", "le chêne l"],
  // p. 123
  ["grand chène", "grand chêne"],
  // p. 127
  ["lui meître", "lui mettre"],
  // p. 128
  ["un chène", "un chêne"],
  // p. 135
  ["bien honnète", "bien honnête"],
  // p. 137
  ["trouvé-", "trouvé "],
  ["le chène et", "le chêne et"],
  ["FLEURVILLE.\n\nComment sais-tu, que ", "FLEURVILLE.\n\nComment sais-tu que "],
  // p. 138
  ["le chène? »\n\nJeannette", "le chêne? »\n\nJeannette"],
  // p. 139
  ["fin tragiquë", "fin tragique"],
  // p. 140
  ["Camille récut", "Camille reçut"],
  // p. 141
  ["gros chène et", "gros chêne et"],
  // p. 142
  ["part, où", "part, ou"],
  // p. 143
  ["je șais", "je sais"],
  ["l'entourèrent , l'embrassèrent , ", "l'entourèrent, l'embrassèrent, "],
  // p. 144
  ["elles resterent", "elles restèrent"],
  // p. 145
  ["se restourna", "se retourna"],
  ["qui\n\n.. ", "qui "],
  // p. 147
  ["après-demaîn", "après-demain"],
  // p. 149
  ["venir boiti-nant, ", "venir boitinant, "],
  // p. 150
  ["corrige manzelle ", "corrige mamzelle "],
  // p. 151
  ["Palmyre aît", "Palmyre ait"],
  ["LOUCHET.\n\nDîs", "LOUCHET.\n\nDis"],
  // p. 152
  ["toute souffre-teuse ", "toute souffreteuse "],
  // p. 153
  ["cette bonné", "cette bonne"],
  // p. 154
  ["ne l'aperçut ", "ne l'aperçût "],
  // p. 155
  ["vous gènait", "vous gênait"],
  // p. 158
  ["et Madèleine", "et Madeleine"],
  // p. 161
  ["la fit sortir", "la fît sortir"],
  // p. 163
  ["On se-leva ", "On se leva "],
  // p. 168
  ["des grosseilliers", "des groseilliers"],
  // p. 169
  ["l'emmêne", "l'emmène"],
  // p. 173
  ["orgueilleuse? Este ", "orgueilleuse? Est-ce "],
  // p. 175
  ["FLEURVILLE, avee", "FLEURVILLE, avec"],
  // p. 176
  ["être orgueileuse", "être orgueilleuse"],
  ["seule jus-qu'", "seule jusqu'"],
  // p. 177
  ["en échâpper", "en échapper"],
  ["se précipità", "se précipita"],
  // p. 182
  ["depuis tant-tôt; ", "depuis tantôt; "],
  // p. 183
  ["avec collère, ", "avec colère, "],
  ["fut long-temps ", "fut longtemps "],
  ["Élisa vint la", "Élisa vînt la"],
  // p. 184
  ["lui aporta", "lui apporta"],
  ["pas gaïes", "pas gaies"],
  // p. 187
  ["elle tácha", "elle tâcha"],
  // p. 188
  ["Sophie se jata ", "Sophie se jeta "],
  // p. 190
  ["Les quatrè", "Les quatre"],
  // p. 196
  ["donner-", "donner "],
  // p. 197
  ["dormi; quando d'", "dormi; quand "],
  ["Marguerite, quando d'", "Marguerite, quand "],
  ["ouvriras quando", "ouvriras quand"],
  // p. 198
  ["la collère", "la colère"],
  // p. 209
  ["une canse", "une danse"],
  ["je te serai", "je ne serai"],
  ["on amais", "on jamais"],
  ["que te me", "que je me"],
  ["se lasserent", "se lassèrent"],
  // p. 212
  ["de-chausée", "de-chaussée"],
  ["treillage, refirènt", "treillage, refirent"],
  // p. 213
  ["du carbon", "du charbon"],
  // p. 214
  ["les avec-vous", "les avez-vous"],
  // p. 220
  ["vieux chènes", "vieux chênes"],
  // p. 224
  ["allons f'en", "allons t'en"],
  // p. 225
  ["que Ca-mille ", "que Camille "],
  // p. 229
  ["ne f'inquiète", "ne t'inquiète"],
  // p. 230
  ["haillons; ", "haillons, "],
  // p. 234
  ["toutes sortés", "toutes sortes"],
  // p. 236
  ["du vij! re. ", "du village. "],
  // p. 237
  ["chère mamán", "chère maman"],
  // p. 240
  ["enfants entraînerent", "enfants entraînèrent"],
  // p. 241
  ["maman; quî", "maman; qui"],
  // p. 245
  ["la placerent", "la placèrent"],
  ["rangé, quandod", "rangé, quand"],
  // p. 250
  ["Elles continuerent", "Elles continuèrent"],
  // p. 252
  ["deux continuent", "deux continuèrent"],
  // p. 254
  ["raison; àllons", "raison; allons"],
  // p. 255
  ["un froufrou ", "un frou-frou "],
  // p. 258
  ["Combien ètes", "Combien êtes"],
  // p. 260
  ["en restourne", "en retourne"],
  // p. 268
  ["depuis « ", "depuis "],
  ["me leyai, ", "me levai, "],
  // p. 269
  ["de remerciment", "de remercîment"],
  // p. 270
  ["attendant, commeçons", "attendant, commençons"],
  // p. 271
  ["bien fratche", "bien fraîche"],
  // p. 272
  ["Hurel, interrompît", "Hurel, interrompit"],
  // p. 276
  ["vifs remerciments", "vifs remercîments"],
  // p. 279
  ["que fu", "que tu"],
  ["Camille, '", "Camille, "],
  // p. 280
  ["moi...\n\n", "moi....\n\n"],
  // p. 282
  ["rend méilleure", "rend meilleure"],
  // p. 283
  ["se gène", "se gêne"],
  // p. 299
  ["éloigna îmmédiatement", "éloigna immédiatement"],
  // p. 300
  ["vois, tû", "vois, tu"],
  // p. 302
  ["pouvait passertir ", "pouvait pas sortir "],
  ["elles èn", "elles en"],
  // p. 309
  ["et ôn", "et on"],
  ["vit entre", "vit entrer"],
  ["nous aportons", "nous apportons"],
  // p. 310
  ["je resemblerais", "je ressemblerais"],
  // p. 319
  ["très-tímide", "très-timide"],
  ["n'étaît", "n'était"],
  // p. 327
  ["si béte ! ne te gène", "si bête ! ne te gêne"],
  ["dire béte", "dire bête"],
  // p. 328
  ["était pas mèlée, ", "était pas mêlée, "],
  // p. 331
  ["l'égoisme", "l'égoïsme"],
  ["semblait me illeur ", "semblait meilleur "],
  // p. 334
  ["de Mile", "de Mlle"],
  // p. 268: the guillemet the print repeats at the start of each line of the quotation Mme de Fleurville tells
  ["répon- « dis-je", "répondis-je"],
  // p. 268, the same
  ["ne sont-elles « pas", "ne sont-elles pas"],
  // p. 268, found when the quotations were settled: "nraidât" for the print's "m'aidât"
  ["qu'on nraidât", "qu'on m'aidât"],
  // p. 213, found when the built book was measured: "diner" where the print has "dîner", as it has everywhere else
  ["après diner,", "après dîner,"],
];

/** [as the text has it, as the book sets it], each found exactly once, after ERRATA: captions, signatures and what is no part of the text. */
export const LAYOUT = [
  // a paragraph Surya ran into the one before
  ["nous arrachons des arbres.»\nCamille et Madeleine accoururent.", "nous arrachons des arbres.»\n\nCamille et Madeleine accoururent."],
  // a paragraph Surya ran into the one before
  ["Mme Hurel et sa fille :\n« Vous voudrez", "Mme Hurel et sa fille :\n\n« Vous voudrez"],
  // a paragraph Surya ran into the one before
  ["et le bonnet.\nLa robe fut passée", "et le bonnet.\n\nLa robe fut passée"],
  // a paragraph a page break parts (pp. 69–70), and "indul-" read "indulé"
  ["Sois indulé\n\ngente", "Sois indulgente"],
  // a paragraph a page break parts
  ["pendant que vous vous\n\nmettiez en nage", "pendant que vous vous mettiez en nage"],
  // a paragraph a page break parts
  ["qui vole?\n\nLes petites filles perdent", "qui vole? Les petites filles perdent"],
  // the letter's signature, on a line of its own
  ["je vou pri? « Sofie votr ami. »", "je vou pri?\n\n« Sofie votr ami. »"],
  // the letter's signature, on a line of its own
  ["je t'embrasse. « Camille de FLEURVILLE. »", "je t'embrasse.\n\n« Camille de FLEURVILLE. »"],
];
// ── end of errata ──

/** Applies ERRATA, then LAYOUT, each of which must be found exactly once. */
export function applyErrata(text) {
  let out = text;
  for (const [list, what] of [[ERRATA, "erratum"], [LAYOUT, "layout fix"]]) {
    for (const [from, to] of list) {
      const found = out.split(from).length - 1;
      if (found !== 1) throw new Error(`${ID}: ${what} ${JSON.stringify(from)} found ${found} times`);
      out = out.replace(from, () => to);
    }
  }
  return out;
}

/** A paragraph without the spaces before ! ? ; : and with a straight apostrophe, to compare with OPENED. */
const plain = (text) => text.replace(/[’]/g, "'").replace(/\s+(?=[!?;:])/g, "");

/** A line's typography: the hyphen the print spaces ("demeurez - vous") is a hyphen, the dash Surya reads as "-" is "—", a straight apostrophe "’", the space before a comma goes, then French spacing. */
export function typography(line) {
  return frenchSpacing(line.replace(/(\p{L}) - (?=\p{L})/gu, "$1-").replace(/^- /, "— ").replace(/ - /g, " — ").replace(/ +,/g, ",").replace(/'/g, "’"));
}

/**
 * The work's sections, [{ label, paragraphs }], each paragraph { text, glued, kind, before, speaker? } as
 * _illustrated.mjs's illustratedUnits takes them (see the header).
 */
export function sectionsOf(source) {
  const paragraphs = applyErrata(source.text)
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (paragraphs[0] !== PREFACE) throw new Error(`${ID}: unexpected opening ${JSON.stringify(paragraphs[0])}`);
  const sections = [{ label: "Préface", paragraphs: [] }];
  let chapter = 0;
  let speaker = null;
  let done = false;
  const opened = new Set();
  for (let i = 1; i < paragraphs.length; i++) {
    const paragraph = paragraphs[i];
    if (done) throw new Error(`${ID}: text after the end: ${JSON.stringify(paragraph.slice(0, 60))}`);
    if (paragraph === END) {
      done = true;
      continue;
    }
    const out = sections.at(-1).paragraphs;
    if (paragraph === SIGNATURE[0] && paragraphs[i + 1] === SIGNATURE[1]) {
      const signature = SIGNATURE.map(typography).join("\n");
      out.push({ text: signature, glued: signature, kind: "lines", before: "\n" });
      i++;
      continue;
    }
    if (paragraph === BOOK_TITLE[0] && paragraphs[i + 1] === BOOK_TITLE[1]) {
      i++;
      continue;
    }
    const heads = CHAPTERS[chapter]?.[0];
    if (paragraph === ROMAN[chapter] && heads.every((head, k) => paragraphs[i + 1 + k] === head)) {
      if (speaker) throw new Error(`${ID}: a heading with no speech: ${speaker}`);
      sections.push({ label: `${ROMAN[chapter]}. ${CHAPTERS[chapter][1]}`, paragraphs: [] });
      chapter++;
      i += heads.length;
      continue;
    }
    const m = HEADING.exec(paragraph);
    if (m) {
      if (speaker) throw new Error(`${ID}: two headings in a row: ${speaker}, ${paragraph}`);
      speaker = typography(paragraph);
      continue;
    }
    if (/^[^\p{Ll}]+$/u.test(paragraph) && /\p{Lu}{3}/u.test(paragraph)) throw new Error(`${ID}: an unknown heading ${JSON.stringify(paragraph)}`);
    // A letter's salutation, on a line of its own.
    if (/^« [^,]{1,30},$/u.test(paragraph)) {
      const line = typography(paragraph);
      out.push({ text: line, glued: line, kind: "lines", before: "\n" });
      continue;
    }
    // A line break Surya kept inside a paragraph is a space.
    const open = speaker && OPENED.find((words) => plain(paragraph).startsWith(plain(words)));
    if (open) opened.add(open);
    const spaced = typography(`${open ? "« " : ""}${paragraph.replace(/\n/g, " ")}`);
    if (speaker) {
      out.push({ text: `${speaker} ${spaced}`, glued: `${speaker}${GLUE} ${spaced}`, kind: "prose", before: "\n", speaker });
      speaker = null;
    } else out.push({ text: spaced, glued: spaced, kind: "prose", before: "\n" });
  }
  if (speaker) throw new Error(`${ID}: the text ends on a heading`);
  if (!done) throw new Error(`${ID}: no closing "${END}"`);
  for (const words of OPENED) if (!opened.has(words)) throw new Error(`${ID}: no speech opens with "${words}"`);
  if (chapter !== CHAPTERS.length) throw new Error(`${ID}: found ${chapter} of ${CHAPTERS.length} chapters`);
  return sections;
}

/**
 * The exchanges the print closes with » after their last speech but never opens (it opens most with « in the narration
 * before their first speech): each opened with « at its first speech’s first words, after the speaker’s heading, as
 * today’s typography reads the print’s closing mark. Each is met once (compared with the spaces before ! ? ; : and
 * the apostrophe’s shape set aside).
 */
export const OPENED = [
  "Mes petites filles, je viens vous annoncer",
  "Marguerite, dis-moi toi-même pourquoi tu pleures",
  "Nous n'avons pas le temps de nous régaler",
  "Et cette poupée a-t-elle des sabots",
  "Maman, madame, voulez-vous nous laisser",
  "N'aie pas peur, ma petite Susanne",
  "Eh bien! mère Léonard",
  "Vas-tu pas finir, méchante",
  "Approchez, petite voleuse",
  "Ce qui vient de se passer, mesdames",
  "Bonjour, mamzelle; je vous voyais venir",
  "Voyons, mamzelle, faut pas pleurer",
  "Dis donc, la malice",
  "Je te vas dire moi",
  "Comment! déjà, chères dames",
  "Est-elle bien triste",
  "Tenez, mes petites, voici un panier",
  "Je crains qu'il ne lui soit arrivé",
  "Qu'est-ce? Qu'y a-t-il, mon Dieu",
  "Mes bonnes petites demoiselles, nous sommes dans le pays",
  "Ne bougez pas, les autres",
  "Ma bonne chère dame, c'est trop beau",
  "Voyons, Sophie, voyons, Marguerite",
  "Où est donc Hurel",
];

/** What the quotations of the dialogue must meet (illustratedUnits). */
const QUOTATIONS = {
  speeches: 365,
  reopened: 4,
  // The exchanges the print opens with « in the narration and leaves open where the narration takes up again: closed
  // at the end of the paragraph before it, as today’s typography sets them.
  closeBefore: [
    "Et tout en marchant Marguerite raconta",
    "Sophie avait été emportée par Mme de Fleurville",
    "Si Mme de Fleurville n’eût écouté",
    "Aussitôt qu’elle fut éloignée, Sophie allongea",
    "Sophie ne dit plus rien",
    "Mme de Rosbourg entra, tenant Marguerite",
    "Et saisissant Élisa, les quatre enfants",
  ],
  // The exchange of chapter VI whose question the print closes and whose replies it closes again: opened at the first
  // reply.
  openAt: ["—\u00A0Je l’ai bien vu, maman"],
  // Mme de Rosbourg’s account of the search (ch. XXIII), which the print never closes: closed at its end.
  closings: [["—\u00A0Il y avait plus d’une heure", 1]],
};

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Good Little Girls",
  language: "fr",
  author: "Comtesse de Ségur",
  category: "fairy-tales-kids",
  yearLabel: "1858",
  description:
    "Au château de Fleurville, les sages Camille et Madeleine accueillent la petite Marguerite et sa mère après un accident de voiture, puis la malheureuse Sophie, que sa belle-mère maltraite et que leur exemple corrige peu à peu.",
  caution: "ocr",
  books: [
    {
      title: TITLE,
      load: () => ocrSources(SOURCE, SHA256)[0],
      units: (source, helpers) => {
        const units = illustratedUnits(sectionsOf(source), helpers, { id: ID, abbreviations: ABBREVIATIONS, quotations: QUOTATIONS });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

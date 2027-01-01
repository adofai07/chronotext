import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { samplePassages } from "../utils/gameEngine";
import { CATALOG } from "./catalog";
import { decodeSections, decodeWork } from "./decode";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired, spacingFault, taleStagesFor } from "../../scripts/lib/corpus-rules.mjs";
import { readerLength, scaled } from "../../scripts/lib/languages.mjs";
import { PASSAGE_END as HANJUNGNOK_PASSAGE_END } from "../../scripts/works/ko/_endings.mjs";
import { LOCALE_LANGUAGES, LOCALES, localeOf } from "../i18n/strings";
import { filterCatalog, filterLanguage, formatCitation, searchCatalog } from "./index";
import { LANGUAGE_LABELS, type CautionReason, type CompactWork } from "./types";

const BOOKS_DIR = new URL("../../public/books/", import.meta.url);
/** The English catalog; works in other languages are checked on their own (see "other languages"). */
const ENGLISH = CATALOG.filter((w) => w.language === "en");
const read = (id: string) => JSON.parse(readFileSync(new URL(`${id}.json`, BOOKS_DIR), "utf8")) as CompactWork;
/**
 * A rule a work module exports for the corpus tests, by the module's path under scripts/works: where the work's
 * passages end (`PASSAGE_END`, see OWN_ENDINGS), or the share of them that may end inside a sentence (`CUT_LIMIT`).
 */
const fromModule = async <T = RegExp>(module: string, name = "PASSAGE_END") =>
  ((await import(/* @vite-ignore */ new URL(`../../scripts/works/${module}.mjs`, import.meta.url).href)) as Record<string, T>)[name];
/**
 * Works whose passages end by a rule of their own, which their work module groups by and exports, rather than on a
 * sentence or clause boundary alone (endsComplete); `node scripts/check-book.mjs <id> --ends=<regex>` takes the
 * same rule. Some rarely punctuate: the 1961 Bible's verb endings; 한중록's sentence and connective endings, a
 * connective only where a sentence is too long for a card, which src/data/ko/hanjungnok.test.ts checks; 훈민정음's
 * entries of the 예의, lines of a 訣, 어제 서문, 용자례 and 정인지 서, and the 언해본's segments, none of which ends in
 * 。; たけくらべ's clauses, since 一葉 sets almost no 。 (66, to 1,479 、); and 春琴抄's sentences, which 谷崎 often
 * ends without a mark. Others also end a passage where no sentence ends: on an item of a statute's list, which is
 * written without a period ('1. 내무부': the laws and the constitutions); on unpunctuated verse (遠野物語's song of
 * tale 119, おくのほそ道, 竹取物語); on the direction in （…） that 藪の中 sets after a sentence; on the comma at
 * which 人間失格 and 斜陽 cut a sentence longer than a card, or 斜陽's sign-offs; and on a constitution's title, where
 * the decree that promulgates it ends on it ('…decretan y sancionan la siguiente' / 'CONSTITUCIÓN DE LA MONARQUÍA
 * ESPAÑOLA'), by the rule of the Spanish statutes (scripts/works/es/_statute.mjs), which the Ley de Enjuiciamiento
 * Criminal shares and which takes no comma for a letter's closing line, since a statute has none. The German and
 * French statutes end a passage on a sentence or a clause, or on an item of a list, which a law writes without a stop
 * ("1. natürliche Personen,", "3° Les personnes morales,"): one whose last line opens as an item does; the HGB also on
 * the line of an item of its balance-sheet schemes that names what the item includes ("davon aus verbundenen
 * Unternehmen"), and the Grundgesetz with the constitutions of 1867 and 1919 on the last signature under the 1919 one,
 * which the print sets without a stop ("Dr. Bell").
 */
const OWN_ENDINGS: Record<string, RegExp> = {
  "krv-bible": await fromModule("ko/krv-bible", "SENTENCE_END"),
  hanjungnok: HANJUNGNOK_PASSAGE_END,
  hunminjeongeum: await fromModule("ko/hunminjeongeum"),
  "landmark-laws": await fromModule("ko/landmark-laws"),
  "constitution-history": await fromModule("ko/constitution-history"),
  takekurabe: await fromModule("ja/takekurabe"),
  shunkinsho: await fromModule("ja/shunkinsho"),
  "tono-monogatari": await fromModule("ja/tono-monogatari"),
  "oku-no-hosomichi": await fromModule("ja/oku-no-hosomichi"),
  "taketori-monogatari": await fromModule("ja/taketori-monogatari"),
  "yabu-no-naka": await fromModule("ja/yabu-no-naka"),
  "ningen-shikkaku": await fromModule("ja/ningen-shikkaku"),
  shayo: await fromModule("ja/shayo"),
  "constituciones-espanolas": await fromModule("es/constituciones-espanolas"),
  "ley-de-enjuiciamiento-criminal": await fromModule("es/ley-de-enjuiciamiento-criminal"),
  "buergerliches-gesetzbuch": await fromModule("de/buergerliches-gesetzbuch"),
  strafgesetzbuch: await fromModule("de/strafgesetzbuch"),
  strafprozessordnung: await fromModule("de/strafprozessordnung"),
  zivilprozessordnung: await fromModule("de/zivilprozessordnung"),
  handelsgesetzbuch: await fromModule("de/handelsgesetzbuch"),
  verwaltungsverfahrensgesetz: await fromModule("de/verwaltungsverfahrensgesetz"),
  "grundgesetz-und-verfassungen": await fromModule("de/grundgesetz-und-verfassungen"),
  "code-civil-des-francais": await fromModule("fr/code-civil-des-francais"),
  "code-penal": await fromModule("fr/code-penal"),
  "code-de-procedure-penale": await fromModule("fr/code-de-procedure-penale"),
  "code-de-procedure-civile": await fromModule("fr/code-de-procedure-civile"),
  "code-du-travail": await fromModule("fr/code-du-travail"),
};
/** The share of 福翁自伝's passages that may end inside a sentence, as its module gives it (see the cut-off test). */
const FUKUO_JIDEN_CUT_LIMIT = await fromModule<number>("ja/fukuo-jiden", "CUT_LIMIT");
/** The share of 源氏物語's passages that may end inside a sentence, as its module gives it (see the cut-off test). */
const GENJI_MONOGATARI_CUT_LIMIT = await fromModule<number>("ja/genji-monogatari", "CUT_LIMIT");
/**
 * The share of the Ley de Enjuiciamiento Criminal's passages that may end inside a sentence, as its module gives it
 * (see the cut-off test).
 */
const LECRIM_CUT_LIMIT = await fromModule<number>("es/ley-de-enjuiciamiento-criminal", "CUT_LIMIT");
/**
 * The share of the Ley de Enjuiciamiento Criminal's passages that may open in lower case, as its module gives it (see
 * the test of passages that start mid-sentence).
 */
const LECRIM_START_LIMIT = await fromModule<number>("es/ley-de-enjuiciamiento-criminal", "START_LIMIT");
/**
 * The shares of the Essais' and the Chroniques' passages that may open in lower case, as their modules give them (see
 * the test of passages that start mid-sentence).
 */
const ESSAIS_START_LIMIT = await fromModule<number>("fr/essais-montaigne", "START_LIMIT");
const CHRONIQUES_START_LIMIT = await fromModule<number>("fr/chroniques-froissart", "START_LIMIT");
/**
 * The shares of the French Les Misérables', the Ulenspiegel's and Deutschland. Ein Wintermärchen's passages that may
 * open in lower case, as their modules give them (see the test of passages that start mid-sentence).
 */
const LES_MISERABLES_FR_START_LIMIT = await fromModule<number>("fr/les-miserables-fr", "START_LIMIT");
const ULENSPIEGEL_START_LIMIT = await fromModule<number>("de/ulenspiegel", "START_LIMIT");
const WINTERMAERCHEN_START_LIMIT = await fromModule<number>("de/deutschland-ein-wintermaerchen", "START_LIMIT");
/**
 * The shares of the passages of other German and French works that may open in lower case, each as its module gives it
 * (see the test of passages that start mid-sentence, which gives their reasons).
 */
const START_LIMIT_MODULES = [
  "de/buddenbrooks", "de/der-zauberberg", "de/der-tod-in-venedig", "de/koenigliche-hoheit", "de/die-harzreise",
  "de/zum-ewigen-frieden", "de/der-gruene-heinrich", "de/die-leute-von-seldwyla", "de/lichtenstein",
  "de/maerchen-almanache",
  "de/der-goldne-topf", "de/buergerliches-gesetzbuch", "de/strafgesetzbuch", "de/strafprozessordnung",
  "de/zivilprozessordnung",
  "de/handelsgesetzbuch", "de/grundgesetz-und-verfassungen", "de/entscheidungen-des-bundesverfassungsgerichts",
  "de/septembertestament",
  "fr/a-la-recherche-du-temps-perdu", "fr/adolphe", "fr/les-chants-de-maldoror", "fr/code-penal",
  "fr/code-de-procedure-penale",
  "fr/code-du-travail", "fr/decisions-du-conseil-constitutionnel", "fr/arrets-de-la-cour-de-cassation",
  "fr/constitution-de-1958",
];
const START_LIMITS: Record<string, number> = Object.fromEntries(
  await Promise.all(START_LIMIT_MODULES.map(async (module) => [module.split("/")[1], await fromModule<number>(module, "START_LIMIT")] as const)),
);
/**
 * German works that end more of their passages inside a sentence than the 0.5% the rest may, as a share of their
 * passages as cut, each by the limit its module gives (`CUT_LIMIT`; see the cut-off test). A play keeps a speech's
 * lines and its speaker's sentences whole up to a card, so in the plays these are the periods longer than one, cut at a
 * comma, and the speeches, directions and dedications the print itself ends without a stop; in the prose works,
 * the periods longer than a card with no ; or : to cut them at, cut at a comma (or at the virgule an older print sets
 * for one), and the divisions and letters' salutations the print ends without a stop; and in a poem, a speech that runs
 * on into a stanza that opens with the print's „ again. In the statutes and the court's decisions, which end a passage
 * on an item of a list too, these are the lead-ins of a list too long to share a card with it and the sentences longer
 * than one with no ; or :, cut at a comma. The BGB's and the ZPO's limits are the 0.5% of the rest, given by their
 * modules with the other codes'.
 */
const CUT_LIMITS_DE: Record<string, number> = {
  // Franz's and Spiegelberg's periods: seven cut at a comma, and two speeches the print ends with no stop (Daniel's
  // "…hielt euch Tod", Moor's "…komm mir zu Hülfe, Dieberey,"): 9 of Die Räuber's 876 passages (1.03%).
  "die-raeuber": await fromModule<number>("de/die-raeuber", "CUT_LIMIT"),
  // Five lines of the letters Wurm dictates and Miller reads out, which the print closes with the quotation mark alone,
  // two sentences cut at a comma, and a speech of Miller's that the print ends on a comma: 8 of Kabale und Liebe's 694
  // (1.15%).
  "kabale-und-liebe": await fromModule<number>("de/kabale-und-liebe", "CUT_LIMIT"),
  // Two scenes end on a direction the print gives no stop ("(Ab)", "(Sie gehen ab)"), and the Convent's decree that
  // Fouquier reads out is one sentence, cut at a comma: 3 of Dantons Tod's 517 (0.58%).
  "dantons-tod": await fromModule<number>("de/dantons-tod", "CUT_LIMIT"),
  // The last scene opens on a direction the print gives no stop, and Valerio's announcement of the two automata is one
  // sentence, cut at a comma: 2 of Leonce und Lena's 247 (0.81%).
  "leonce-und-lena": await fromModule<number>("de/leonce-und-lena", "CUT_LIMIT"),
  // The storm in the mountains on Lenz's first pages is one sentence, a third of a page from one semicolon to the next,
  // cut at a comma: 1 of its 196 (0.51%).
  lenz: await fromModule<number>("de/lenz", "CUT_LIMIT"),
  // Jean Paul's periods run to a page and more with no ; or : in them, and the print breaks chapter 6 off in
  // mid-sentence, the argument of chapter 7 going on with it: 31 of Flegeljahre's 3,502 (0.89%).
  flegeljahre: await fromModule<number>("de/flegeljahre", "CUT_LIMIT"),
  // The 1669 print runs its periods on for half a page with only virgules between their clauses, so 85 passages end
  // after a virgule where one is cut, and two where the print leaves a sentence without its stop: 87 of the
  // Simplicissimus' 2,980 (2.92%).
  simplicissimus: await fromModule<number>("de/simplicissimus", "CUT_LIMIT"),
  // The 1515 print runs its sentences on with virgules for half a page and more, so 24 passages end after a virgule
  // where one longer than a card is cut, and 5 end a Historie the print closes without a stop ("als man noch sicht"): 29
  // of the Ulenspiegel's 1,022 (2.84%).
  ulenspiegel: await fromModule<number>("de/ulenspiegel", "CUT_LIMIT"),
  // Luther's periods of 1522 run to 1,200 characters with only virgules between their clauses, and 207 are longer than
  // a card, so 246 passages end after a virgule where one is cut, and 14 where a paragraph or an epistle's subscription
  // ends without a stop in the print (Luke 1:4, "der woꝛt/ wilcher du vnterrichtet bist"): 260 of the
  // Septembertestament's 3,223 (8.07%).
  septembertestament: await fromModule<number>("de/septembertestament", "CUT_LIMIT"),
  // Kant's periods run on clause after clause for half a page, and 60 with no ; or : in them are cut at a comma; the
  // print ends two divisions without a full stop ("…wenn man Natur nennt"): 62 of the Kritik der reinen Vernunft's
  // 3,851 (1.61%).
  "kritik-der-reinen-vernunft": await fromModule<number>("de/kritik-der-reinen-vernunft", "CUT_LIMIT"),
  // Bismarck's periods, 24 cut at a comma, and the salutation of Roon's letter of 31 August 1862 ("Mein lieber
  // Bismarck,"), which ends a passage: 25 of Gedanken und Erinnerungen's 4,443 (0.56%).
  "gedanken-und-erinnerungen": await fromModule<number>("de/gedanken-und-erinnerungen", "CUT_LIMIT"),
  // Kafka's periods, cut at a comma: 15 of Das Schloß's 1,717 (0.87%), 3 of Ein Hungerkünstler's 294 (1.02%).
  "das-schloss": await fromModule<number>("de/das-schloss", "CUT_LIMIT"),
  "ein-hungerkuenstler": await fromModule<number>("de/ein-hungerkuenstler", "CUT_LIMIT"),
  // The Vorwort's sentence on Elsass and Lothringen, cut at a comma, and the wolf's speech in Caput XII, which runs on
  // into a stanza the print opens with „ again: 2 of Deutschland. Ein Wintermärchen's 323 (0.62%).
  "deutschland-ein-wintermaerchen": await fromModule<number>("de/deutschland-ein-wintermaerchen", "CUT_LIMIT"),
  // Thomas Mann's periods longer than a card with no ; or : outside an aside, cut at a comma: 55 of Der Zauberberg's
  // 6,949 (0.79%), 15 of Königliche Hoheit's 2,645 (0.57%).
  "der-zauberberg": await fromModule<number>("de/der-zauberberg", "CUT_LIMIT"),
  "koenigliche-hoheit": await fromModule<number>("de/koenigliche-hoheit", "CUT_LIMIT"),
  // Heine's periods in Die Harzreise, cut at a comma: 7 of its 503 (1.39%).
  "die-harzreise": await fromModule<number>("de/die-harzreise", "CUT_LIMIT"),
  // Kant's periods in Zum ewigen Frieden run on clause after clause, and those longer than a card are cut at a comma: 12
  // of its 238 (5.04%).
  "zum-ewigen-frieden": await fromModule<number>("de/zum-ewigen-frieden", "CUT_LIMIT"),
  // Frühlings Erwachen's dedication, which ends on "der Verfasser", five directions the print ends without a stop
  // ("(geht vorüber und grüßt)", "(rennt davon)") and one of Sonnenstich's periods, cut at a comma: 7 of its 505 (1.39%).
  "fruehlings-erwachen": await fromModule<number>("de/fruehlings-erwachen", "CUT_LIMIT"),
  // Jean Paul's periods in Siebenkäs, as in Flegeljahre, run to a page with no ; or : in them, cut at a comma: 33 of
  // its 3,739 (0.88%); and Hölderlin's in Hyperion run long with none either: 16 of its 1,192 (1.34%).
  siebenkaes: await fromModule<number>("de/siebenkaes", "CUT_LIMIT"),
  hyperion: await fromModule<number>("de/hyperion", "CUT_LIMIT"),
  // The statutes, which end a passage on an item of a list too (OWN_ENDINGS): the lead-ins of a list too long to share
  // a card with it, and sentences longer than a card with no ; or : cut at a comma: 12 of the BGB's 4,544 (0.26%), 14
  // of the StGB's 1,291 (1.08%), 13 of the StPO's 1,765 (0.74%), 2 of the ZPO's 2,145 (0.09%), and 40 of the HGB's
  // 2,071 (1.93%), whose accounting rules run to the longest sentences; and the periods of 1867, a page long each with
  // nothing but commas in them (the princes and senates who agreed the constitution), with Art. 74 of 1867 and a
  // sentence of Art. 109 GG: 6 of the 863 of the Grundgesetz with the constitutions of 1867 and 1919 (0.70%).
  "buergerliches-gesetzbuch": await fromModule<number>("de/buergerliches-gesetzbuch", "CUT_LIMIT"),
  strafgesetzbuch: await fromModule<number>("de/strafgesetzbuch", "CUT_LIMIT"),
  strafprozessordnung: await fromModule<number>("de/strafprozessordnung", "CUT_LIMIT"),
  zivilprozessordnung: await fromModule<number>("de/zivilprozessordnung", "CUT_LIMIT"),
  handelsgesetzbuch: await fromModule<number>("de/handelsgesetzbuch", "CUT_LIMIT"),
  "grundgesetz-und-verfassungen": await fromModule<number>("de/grundgesetz-und-verfassungen", "CUT_LIMIT"),
  // The court's sentences longer than a card with no ; or : (the periods of Lissabon and Klimaschutz, the strings of
  // citations of NPD-Verbot), cut at a comma, the quoted provisions and lists that run on over lines without a stop
  // (the DDR's Grenzgesetz in Mauerschützen, the Volkszählungsgesetz), and Elfes's Tenor, which ends on "Von Rechts
  // wegen": 43 of the Entscheidungen des Bundesverfassungsgerichts' 6,737 (0.64%).
  "entscheidungen-des-bundesverfassungsgerichts": await fromModule<number>("de/entscheidungen-des-bundesverfassungsgerichts", "CUT_LIMIT"),
};
/**
 * French works that end more of their passages inside a sentence than the 0.5% the rest may, by the limit its module
 * gives (`CUT_LIMIT`; see the cut-off test): long periods cut at a comma where no ; or : will do, the speeches a play
 * breaks off on a comma, and in the codes and the court decisions the lead-ins and lists longer than a card, and a
 * record that ends without a stop.
 */
const CUT_LIMITS_FR: Record<string, number> = {
  // Froissart lists the knights of a host or a party through commas ("…messires Jehans de Biaucamp, li sires de
  // Felleton, …"), and his periods longer than a card are cut after a comma where no ; or : will do: 59 of the
  // Chroniques' 10,389 passages (0.57%).
  "chroniques-froissart": await fromModule<number>("fr/chroniques-froissart", "CUT_LIMIT"),
  // Proust's periods run on through semicolons, colons and commas, and those longer than a card with no ; or : to cut
  // them at are cut at a comma; the dedication to Gaston Calmette ends on his signature: 406 of À la recherche du temps
  // perdu's 23,933 (1.70%).
  "a-la-recherche-du-temps-perdu": await fromModule<number>("fr/a-la-recherche-du-temps-perdu", "CUT_LIMIT"),
  // Descartes's periods of 1637 run on through commas for half a page: 6 of the Discours de la méthode's 350 (1.71%).
  "discours-de-la-methode": await fromModule<number>("fr/discours-de-la-methode", "CUT_LIMIT"),
  // The Chants de Maldoror run on in periods longer than a card with no ; or : to cut at, and one runs to a strophe's
  // end inside a quotation that holds another: 14 of its 1,570 (0.89%).
  "les-chants-de-maldoror": await fromModule<number>("fr/les-chants-de-maldoror", "CUT_LIMIT"),
  // Argan and Monsieur Diafoirus speak over each other in the second act, each breaking off on a comma, and Monsieur
  // Purgon's curses in the third run on from one speech to the next over Argan's cries: 6 of Le Malade imaginaire's 511
  // (1.17%).
  "le-malade-imaginaire": await fromModule<number>("fr/le-malade-imaginaire", "CUT_LIMIT"),
  // The codes, which end a passage on an item of a list too (OWN_ENDINGS): their definitions run to sentences longer
  // than a card with no ; or : (the aggravating circumstances of the violences, the cases of extradition), cut at a
  // comma, and so is a passage repeated word for word that no line or sentence end parts from its neighbours: 62 of the
  // Code pénal's 2,365 (2.62%), 111 of the Code de procédure pénale's 5,893 (1.88%), 90 of the Code du travail's 7,596
  // (1.18%).
  "code-penal": await fromModule<number>("fr/code-penal", "CUT_LIMIT"),
  "code-de-procedure-penale": await fromModule<number>("fr/code-de-procedure-penale", "CUT_LIMIT"),
  "code-du-travail": await fromModule<number>("fr/code-du-travail", "CUT_LIMIT"),
  // The lists of the members of Parliament who referred a law, which the decisions of 1974 to 2024 give in their
  // opening sentence and which run to thousands of characters, cut at their commas, the sentences longer than a card
  // with no ; or :, and three decisions that end on their president's signature or the list of the members who sat,
  // with no stop: 100 of the Décisions du Conseil constitutionnel's 1,951 (5.13%). The judgment of 1930, which ends on
  // "CASSE," where the base's record stops, that of 29 March 1991 on "REJETTE le pourvoi", unpunctuated, and four
  // sentences longer than a card cut at a comma: 6 of the Arrêts de la Cour de cassation's 102 (5.88%).
  "decisions-du-conseil-constitutionnel": await fromModule<number>("fr/decisions-du-conseil-constitutionnel", "CUT_LIMIT"),
  "arrets-de-la-cour-de-cassation": await fromModule<number>("fr/arrets-de-la-cour-de-cassation", "CUT_LIMIT"),
};
/**
 * Works whose print opens quotations it seldom closes, so a passage may leave a 「 open, though every 」 in it still
 * closes a 「 before it (`node scripts/check-book.mjs <id> --unclosed-quotes`): 福翁自伝 opens reported speech with
 * 「 and seldom closes it (306 「, 14 」), as the 1899 book prints it.
 */
const UNCLOSED_QUOTES = new Set(["fukuo-jiden"]);
/** True when a 」 in `text` closes no 「 before it. */
const closesUnopened = (text: string) => {
  let depth = 0;
  for (const [mark] of text.matchAll(/[「」]/g)) if ((depth += mark === "「" ? 1 : -1) < 0) return true;
  return false;
};
const ORIGINAL_WORKS = ["alice", "bsb-bible", "dracula", "frankenstein", "great-gatsby", "hamlet", "kjv-bible", "moby-dick", "odyssey", "pride-and-prejudice", "sherlock-holmes"];
const NEW_WORKS = [
  "all-quiet-on-the-western-front", "treasure-island", "crime-and-punishment", "les-miserables", "the-sun-also-rises",
  "around-the-world-in-eighty-days", "twenty-thousand-leagues", "gullivers-travels", "robinson-crusoe", "jekyll-and-hyde",
  "phantom-of-the-opera", "murder-at-the-vicarage", "war-and-peace", "sense-and-sensibility", "a-tale-of-two-cities",
  "romeo-and-juliet", "wizard-of-oz", "peter-pan", "pinocchio",
  "jack-and-the-beanstalk", "hansel-and-gretel", "cinderella", "snow-white",
];
const THIRD_WAVE = [
  "count-of-monte-cristo", "a-christmas-carol", "picture-of-dorian-gray", "jane-eyre", "hunchback-of-notre-dame",
  "the-metamorphosis", "huckleberry-finn", "peter-rabbit", "three-little-pigs", "oedipus-trilogy",
  "franklin-autobiography", "helen-keller-story", "darwin-autobiography", "marco-polo", "mozart-letters",
  "lincoln-douglas-debates", "titanic", "nuremberg-trial", "911-commission-report", "art-of-war", "communist-manifesto",
];
const FOURTH_WAVE = ["book-of-mormon", "python-peps", "apollo-11", "state-of-the-union", "supreme-court"];
/** CC0 texts that set out how an AI model should behave. */
const FIFTH_WAVE = ["claude-constitution", "openai-model-spec"];
/**
 * Famous works: Shakespeare, Grimm, Andersen and Perrault, fables and story collections, children's
 * classics, Russian and Spanish novels in translation, epics, English novels, Darwin, Machiavelli and the
 * founding documents.
 */
const SIXTH_WAVE = [
  "macbeth", "othello", "king-lear",
  "little-red-riding-hood", "sleeping-beauty", "rapunzel", "rumpelstiltskin", "frog-prince", "bremen-town-musicians",
  "little-mermaid", "ugly-duckling", "emperors-new-clothes", "little-match-girl", "thumbelina", "puss-in-boots", "bluebeard",
  "aesops-fables", "arabian-nights", "jungle-book",
  "tom-sawyer", "winnie-the-pooh", "anne-of-green-gables", "little-women", "the-secret-garden", "a-little-princess", "daddy-long-legs", "bambi",
  "don-quixote", "anna-karenina", "brothers-karamazov", "iliad", "divine-comedy",
  "oliver-twist", "great-expectations", "wuthering-heights", "the-time-machine", "the-war-of-the-worlds", "a-farewell-to-arms",
  "origin-of-species", "the-prince", "us-founding-documents",
];
/**
 * Short tales, cut one or two sentences to a passage (TALE_CHUNKS in scripts/build-books.mjs). An English tale's
 * sections are the five stages of the story (Beginning … Finale); so are a Japanese story's when it has no parts of
 * its own, in Japanese (冒頭 … 結末: TALE_STAGES in scripts/lib/corpus-rules.mjs), and one with parts keeps them
 * (蜘蛛の糸, ごん狐, 赤い蝋燭と人魚, 藪の中's testimonies); and so are a Spanish tale's, in Spanish (Comienzo …
 * Final), a German one's, in German (Anfang … Schluss), and a French one's, in French (Début … Fin). Sor Juana's letter
 * to the bishop is no tale, but it has no parts either and is cut as one. The Little Mermaid and Sor Juana's letter are
 * long enough for the rules of the rest too (336 and 323 passages), and keep the stages of a tale. Büchner's Lenz, a
 * story of some 9,000 words with no parts of its own, keeps the stages of a tale but is cut at the usual size, into 196
 * passages, and so are the other German stories under about 12,000 words with no parts of their own: Tieck's Der
 * blonde Eckbert (163 passages), Kafka's Das Urteil (91) and In der Strafkolonie (217), Kleist's Das Erdbeben in Chili
 * (127) and Tucholsky's Rheinsberg (281); and so is Mme Leprince de Beaumont's La Belle et la Bête, some 5,600 words
 * (113). Der Struwwelpeter's pieces of verse, some 1,950 words in all, are too few for a short work's hundred
 * passages, and are cited by the same stages (93). A longer story with no parts is a full text cited by the same stages
 * (Fräulein Else, Leutnant Gustl, Boule de suif), held to the rules of the rest.
 */
const SHORT_TALES = new Set([
  "jack-and-the-beanstalk", "hansel-and-gretel", "cinderella", "snow-white", "peter-rabbit", "three-little-pigs",
  "little-red-riding-hood", "sleeping-beauty", "rapunzel", "rumpelstiltskin", "frog-prince", "bremen-town-musicians",
  "ugly-duckling", "emperors-new-clothes", "little-match-girl", "thumbelina", "little-mermaid", "puss-in-boots", "bluebeard",
  "rashomon", "hana", "sangetsuki", "remon", "hashire-merosu", "maihime", "takasebune", "sansho-dayu", "ningen-isu",
  "oshie-to-tabisuru-otoko", "sero-hiki-no-goshu", "chumon-no-oi-ryoriten", "tebukuro-wo-kai-ni",
  "kumo-no-ito", "gongitsune", "akai-rosoku-to-ningyo", "yabu-no-naka",
  "raton-perez", "respuesta-a-sor-filotea",
  "lenz", "der-blonde-eckbert", "das-urteil", "in-der-strafkolonie", "das-erdbeben-in-chili", "rheinsberg",
  "der-struwwelpeter",
  "la-belle-et-la-bete",
]);
/**
 * Short works: whole works shorter than the 250 passages a full text has, kept apart because their own units are
 * the natural passages (one 장 of 용비어천가 with its 漢詩, one 其 of 월인천강지곡, an article of 훈민정음) and
 * bundling them would make the order of their books a fixed rule, or because, cut at the usual size, they come to
 * fewer: short Japanese works with parts of their own (地獄変, たけくらべ, 桜の森の満開の下, おくのほそ道, 竹取物語),
 * Büchner's Leonce und Lena and Woyzeck, in their scenes, Kant's Zum ewigen Frieden, in its sections and articles,
 * Busch's Max und Moritz, in its seven Streiche with the Vorwort and the Schluß, Maupassant's Le Horla, in the dated
 * entries of its diary, Rimbaud's Une saison en enfer, in its nine pieces, and his Illuminations, in their pieces,
 * Voltaire's Micromégas, in its seven chapters, Marivaux's L'Île des esclaves, in its eleven scenes, the eight
 * judgments of the Arrêts de la Cour de cassation, and the Déclaration of 1789 with the Constitution of 1958, in the
 * préambule and articles of the one and the titres of the other. Each has at least 100 passages as cut and 3
 * sections, its first and last passages within 2% of the ends (a passage is up to 1% of such a work), and the length
 * and median rules of its language (`node scripts/check-book.mjs <id> --short`).
 */
const SHORT_WORKS = new Set([
  "yongbieocheonga", "worincheongangjigok", "hunminjeongeum",
  "jigokuhen", "takekurabe", "sakura-no-mori-no-mankai-no-shita", "oku-no-hosomichi", "taketori-monogatari",
  "leonce-und-lena", "woyzeck", "zum-ewigen-frieden", "max-und-moritz", "le-horla", "une-saison-en-enfer", "micromegas",
  "illuminations", "l-ile-des-esclaves", "arrets-de-la-cour-de-cassation", "constitution-de-1958",
]);
/**
 * The share of a work's passages as cut that the reviews' merges leave at least (the works' own tests repeat it): two in
 * five, so that the reviews join at most 60% of them; a quarter of a short tale's, which is cut into one or two
 * sentences a passage.
 */
const MERGED_FLOOR = (id: string) => (SHORT_TALES.has(id) ? 0.25 : 0.4);
/**
 * The works whose text may hold errors, by the reason their card's warning sign gives (`caution`, which the build
 * takes from each work module, or from BUILT_IN_WORKS): the four Spanish works and the seventeen French ones read from
 * scans by OCR (seven plays of Molière's in Louandre's edition, Le Jeu de l'amour et du hasard, Le Barbier de Séville,
 * Feydeau's La Puce à l'oreille and Un fil à la patte, three novels of the Comtesse de Ségur's, La Belle et la Bête, La
 * Mare au diable and Les Liaisons dangereuses, each read on the page images wherever the other readings of its
 * printing disagree); the Ley de Enjuiciamiento Criminal, whose Exposición de motivos was read so from the Gaceta; the
 * Supreme Court opinions, whose text the Caselaw Access Project made by OCR and did not proofread, the two Japanese
 * works built from the Diet's record, which NDL machine-read from page images for the sessions up to 1998, and the
 * Bundestag's Plenarprotokolle, which the Bundestag read so from its printed reports in 2011–12; and the seven Spanish
 * transcriptions and the French Jean-Christophe, Le Grand Meaulnes, Le Fantôme de l'Opéra and L'Île des esclaves,
 * which were never proofread against a printing and were measured against one, as their modules record. A
 * transcription merely typed in, with no error known to remain, carries none.
 */
const CAUTIONS: Record<string, CautionReason> = {
  "el-sombrero-de-tres-picos": "ocr", "cartas-de-relacion": "ocr", "libro-de-la-vida": "ocr", "leyendas-becquer": "ocr",
  "le-tartuffe": "ocr", "le-misanthrope": "ocr", "le-bourgeois-gentilhomme": "ocr", "les-fourberies-de-scapin": "ocr",
  "les-femmes-savantes": "ocr", "le-jeu-de-l-amour-et-du-hasard": "ocr", "le-barbier-de-seville": "ocr",
  "les-malheurs-de-sophie": "ocr", "l-avare": "ocr", "dom-juan": "ocr", "la-puce-a-l-oreille": "ocr",
  "un-fil-a-la-patte": "ocr", "les-petites-filles-modeles": "ocr", "memoires-d-un-ane": "ocr",
  "la-belle-et-la-bete": "ocr", "la-mare-au-diable": "ocr", "les-liaisons-dangereuses": "ocr",
  "ley-de-enjuiciamiento-criminal": "ocr-part",
  "supreme-court": "machine-read", "anpo-1960": "machine-read", "shisei-hoshin-enzetsu": "machine-read",
  "plenarprotokolle-des-deutschen-bundestages": "machine-read",
  "la-vida-es-sueno": "unproofread", "el-juguete-rabioso": "unproofread", bolivar: "unproofread", "diario-de-a-bordo": "unproofread",
  "rinconete-y-cortadillo": "unproofread", "cuentos-de-la-selva": "unproofread", "constituciones-espanolas": "unproofread",
  "jean-christophe": "unproofread", "le-grand-meaulnes": "unproofread", "le-fantome-de-l-opera": "unproofread",
  "l-ile-des-esclaves": "unproofread",
};
/**
 * What Project Gutenberg's files add to a text: its name and site, and three asterisks (its *** START / *** END
 * markers, a row of asterisks), but not where they stand in a sentence for a name the print suppresses: after a
 * letter or a word and its space ("el señor de M***", "la condesa de ***": María, the Episodios Nacionales; "Frau von
 * ***", "der *** Kirche", "Mme ***", "mon cher ***"), after "M. " ("chez M. ***"), after an opening quotation mark or
 * bracket ("„*** hätte"), between commas as one addressed ("Je ne sais, ***, quel"), as more asterisks than three ("in
 * **** von"), or before a closing guillemet, as a letter's signature ("Votre très dévouée,\n*** »": the Goncourt
 * Journal); or after a question or an exclamation mark and its space where a comma or a word in lower case follows
 * them ("ne compte plus\u202F? ***, qui", "une grande création\u202F! *** vint": Sand's Histoire de ma vie). A
 * Gutenberg marker or row opens its line, or follows a stop, and none closes a quotation or runs on into a sentence.
 * scripts/check-book.mjs has the same rule.
 */
const BOILERPLATE = /project gutenberg|gutenberg\.org|\bebook\b|start of (the|this) project|end of (the|this) project|(?<!\p{L} ?|\bM\. |[„«‚‹(][ \u202F]?|, |\*|[?!] )\*\*\*(?![ \u202F]*»)/iu;
/**
 * Three asterisks after a question or an exclamation mark and its space, unless a comma or a word in lower case
 * follows them (BOILERPLATE): matched apart, without BOILERPLATE's flag i, under which \p{Ll} would take a capital too.
 */
const ASTERISKS_AFTER_MARK = /(?<=[?!] )\*\*\*(?!,| \p{Ll})/u;
const isBoilerplate = (text: string) => BOILERPLATE.test(text) || ASTERISKS_AFTER_MARK.test(text);
/**
 * The Bundesverfassungsgericht cites the page of a decision it quotes in square brackets after the volume and the
 * first page ("BVerfGE 35, 263 [274]", "BVerfGE a.a.O. [335]"), a point of its own outline so too ("oben unter C II 2 a
 * bb ccc [1]"), and a foreign report by its year ("[2017] NZHC 733"); its later decisions set such asides in angle
 * brackets ("<insbesondere S. 15 ff.>", "Bernhardt <ed.>"). The markup rules would take them for a footnote's anchor
 * or a tag, so its passages are checked without them: a figure in brackets after a figure, a full stop or an outline's
 * letters and a space, and an aside in angle brackets that holds a space or a full stop and no = / or quotation mark,
 * as a tag would.
 */
const COURT_BRACKETS = /(?<=[\d.] |\b\p{Ll}{1,3} )\[\d+\]|<[^<>="/\n]*[ .][^<>="/\n]*>/gu;
const COURT_BRACKETS_WORKS = new Set(["entscheidungen-des-bundesverfassungsgerichts"]);
/** PEPs name code (__init__, {name}, <stdint.h>), so only leftover reStructuredText counts there. */
const PEP_MARKUP = /\[Illustration|\[Footnote|&(nbsp|amp|quot|lt|gt|#\d+);|``|:[a-z]+:`|`_/;
/** PEP passages carry code ("\n```\n…\n```" blocks and `spans`); prose checks look past it. */
const CODE_BLOCKS = /\n```\n[\s\S]*?\n```/g;
const withoutCode = (text: string) => text.replace(CODE_BLOCKS, " [code]").replace(/`[^`\n]*`/g, "code");
/**
 * How many passages a work's size and shares are taken of: the passages the build cut it into, before any
 * were merged (`unitCount`). Merging two passages never adds a cut-off ending, a lower-case opening or an
 * unbalanced quotation, and neither review (boundary, placement) joins past a card, so a share holds however
 * many merges a work gets; for a work with none, it is the share of its passages.
 */
const unitCountOf = (id: string) => CATALOG.find((w) => w.id === id)!.unitCount;

/**
 * Lets the worker read its messages before each test. Vitest runs synchronous tests one after another without
 * returning to the event loop, so the worker cannot read the replies to the progress it reports; once this file's
 * tests run for over a minute in a row, as they do with the whole catalog, such a reply times out ("Timeout calling
 * onTaskUpdate") and fails the run, though every test passes.
 */
beforeEach(() => new Promise<void>((resolve) => setImmediate(resolve)));

describe("decodeWork", () => {
  const compact: CompactWork = {
    v: 1,
    id: "demo",
    books: ["Genesis", "Acts"],
    sections: [
      [0, "Genesis 1:"],
      [1, "Acts 9:"],
    ],
    passages: [
      [0, 0.1, "In the beginning God created the heaven and the earth.", "1"],
      [1, 99.9, "And he fell to the earth…", "3–4"],
    ],
  };

  it("expands tuples into Passages with ids, order, citations and book numbers", () => {
    const [genesis, acts] = decodeWork(compact, true);
    expect(genesis).toEqual({
      id: "demo-0",
      orderIndex: 0,
      bookTitle: "Genesis",
      bookNumber: 1,
      chapterOrSection: "Genesis 1:1",
      locationPercent: 0.1,
      text: "In the beginning God created the heaven and the earth.",
    });
    expect(acts.chapterOrSection).toBe("Acts 9:3–4");
    expect(acts.bookNumber).toBe(2);
    expect(formatCitation({ isSeries: true }, acts)).toBe("Acts · Acts 9:3–4");
  });

  it("omits book numbers for single works and rejects unknown versions", () => {
    expect(decodeWork(compact, false)[0].bookNumber).toBeUndefined();
    expect(() => decodeWork({ ...compact, v: 2 as 1 }, false)).toThrow(/v2/);
  });
});

describe("full-text catalog", () => {
  it("lists only full-text public-domain works in the four categories", () => {
    expect(ENGLISH.map((w) => w.id).sort()).toEqual([...ORIGINAL_WORKS, ...NEW_WORKS, ...THIRD_WAVE, ...FOURTH_WAVE, ...FIFTH_WAVE, ...SIXTH_WAVE].sort());
    expect(ENGLISH).toHaveLength(103);
    expect(filterCatalog(ENGLISH, "novels")).toHaveLength(39);
    expect(filterCatalog(ENGLISH, "series-canons")).toHaveLength(6);
    expect(filterCatalog(ENGLISH, "plays-epics")).toHaveLength(9);
    expect(filterCatalog(ENGLISH, "fairy-tales-kids")).toHaveLength(30);
    expect(filterCatalog(ENGLISH, "memoirs-letters")).toHaveLength(5);
    expect(filterCatalog(ENGLISH, "history-documents")).toHaveLength(14);
    // Children's novels sit with the other novels or with the children's books, as Huckleberry Finn and Peter Pan do.
    expect(filterCatalog(ENGLISH, "novels").map((w) => w.id)).toEqual(expect.arrayContaining(["huckleberry-finn", "treasure-island", "tom-sawyer", "little-women", "anne-of-green-gables"]));
    expect(filterCatalog(ENGLISH, "fairy-tales-kids").map((w) => w.id)).toEqual(
      expect.arrayContaining(["peter-pan", "pinocchio", "wizard-of-oz", "winnie-the-pooh", "bambi", "the-secret-garden", "a-little-princess", "daddy-long-legs"]),
    );
    expect(CATALOG.some((w) => /potter|dune|rings/i.test(w.title))).toBe(false);
  });

  it("is sorted alphabetically by full title, so “The …” files under T", () => {
    const titles = CATALOG.map((w) => w.title);
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b, "en")));
    expect(titles.indexOf("The Great Gatsby")).toBeGreaterThan(titles.indexOf("Strange Case of Dr. Jekyll and Mr. Hyde"));
    expect(titles.indexOf("The Wonderful Wizard of Oz")).toBeLessThan(titles.indexOf("Treasure Island"));
  });

  it("search matches titles, authors, series books and ignores accents and case", () => {
    const ids = (q: string) => searchCatalog(ENGLISH, q).map((w) => w.id);
    expect(ids("miserables")).toEqual(["les-miserables"]);
    expect(ids("GRIMM")).toEqual(
      expect.arrayContaining(["cinderella", "hansel-and-gretel", "snow-white", "little-red-riding-hood", "sleeping-beauty", "rapunzel", "rumpelstiltskin", "frog-prince", "bremen-town-musicians"]),
    );
    expect(ids("andersen").sort()).toEqual(["emperors-new-clothes", "little-match-girl", "little-mermaid", "thumbelina", "ugly-duckling"]);
    expect(ids("shakespeare")).toHaveLength(5);
    expect(ids("baskervilles")).toEqual(["sherlock-holmes"]);
    expect(ids("verne")).toHaveLength(2);
    expect(ids("jane austen")).toEqual(expect.arrayContaining(["pride-and-prejudice", "sense-and-sensibility"]));
    expect(ids("   ")).toHaveLength(ENGLISH.length);
    expect(ids("zzz")).toEqual([]);
  });

  it("gives every work a language, and works not in English their English title", () => {
    for (const work of CATALOG) {
      expect(Object.keys(LANGUAGE_LABELS), work.id).toContain(work.language);
      if (work.language !== "en") expect(work.englishTitle, work.id).toMatch(/\w/);
    }
  });

  it("has a work for every id SHORT_TALES and SHORT_WORKS name, so none escapes their rules by a misspelt id", () => {
    expect([...SHORT_TALES, ...SHORT_WORKS].filter((id) => !CATALOG.some((w) => w.id === id))).toEqual([]);
  });

  it("shows every work in exactly one interface language", () => {
    for (const work of CATALOG) {
      expect(LOCALES.filter(({ id }) => LOCALE_LANGUAGES[id].includes(work.language)), work.id).toHaveLength(1);
      expect(filterLanguage(CATALOG, LOCALE_LANGUAGES[localeOf(work.language)!]), work.id).toContain(work);
    }
  });

  it("credits a source, when a work has one, as text with an optional https link", () => {
    for (const work of CATALOG.filter((w) => w.credit)) {
      expect(work.credit!.text, work.id).toMatch(/\S/);
      if (work.credit!.url !== undefined) expect(work.credit!.url, work.id).toMatch(/^https:\/\/\S+$/);
    }
  });

  it("warns of errors on the works that may hold them (CAUTIONS), for their reason, and on no other", () => {
    expect(Object.fromEntries(CATALOG.filter((w) => w.caution).map((w) => [w.id, w.caution]))).toEqual(CAUTIONS);
  });

  it("has a generated JSON file for every manifest entry and nothing else", () => {
    const files = readdirSync(BOOKS_DIR).filter((f) => f.endsWith(".json") && f !== "manifest.json");
    expect(files.sort()).toEqual(CATALOG.map((w) => `${w.id}.json`).sort());
    for (const work of CATALOG) {
      const url = new URL(`${work.id}.json`, BOOKS_DIR);
      expect(existsSync(url)).toBe(true);
      expect(statSync(url).size).toBe(work.bytes);
    }
  });
});

describe("boilerplate", () => {
  it("takes Gutenberg's asterisks for boilerplate, but not those that stand for a name the print suppresses", () => {
    expect(["*** START: FULL LICENSE ***", "***", "*****", "Fin del capítulo.\n***\nCapítulo II", "Fin. *** Chapitre II", "Fin ! *** Chapitre II", "Le voulez-vous ?\n***"].filter((text) => !isBoilerplate(text))).toEqual([]);
    expect(["—¡Opa! —dijo el señor de M***—, madruga usted", "las arias del piano de U***:", "la condesa de ***, persona discreta", "Saliendo a la llanura de *** después"].filter((text) => isBoilerplate(text))).toEqual([]);
    // German and French prints suppress names in the same way: after a word, "M. ", „ or a comma, in a longer row, or
    // as a signature before the » that closes a letter, or inside a sentence after a ? or a !.
    expect([
      "Er war ein Fürst ***, wie man sagte", "„In der *** Kirche,“", "„*** hätte bald", "Man ist in **** von allem", "saßen ***sche Dragoner",
      "Il s'appelle madame ***. Je ne", "chez M. ***, seigneur", "Je ne sais, ***, quel mal", "Votre très dévouée,\n***\u202F»",
      "cela ne compte plus\u202F? ***, qui n'a jamais", "une grande création\u202F! *** vint avec un beau rôle",
    ].filter((text) => isBoilerplate(text))).toEqual([]);
  });
});

describe.each(CATALOG.map((w) => [w.id, w] as const))("generated book: %s", (id, meta) => {
  const compact = read(id);
  const passages = decodeWork(compact, meta.isSeries);
  const prose = (text: string) => (meta.format === "code" ? withoutCode(text) : text);
  /**
   * Character budgets are for English; other languages scale them (scripts/lib/languages.mjs), each passage by its
   * book's language (a work may hold a book in another, `bookLanguages`: the 漢文 해례본 in a Korean work).
   */
  const chars = (n: number, language: string = meta.language) => scaled(n, language);
  const languageOf = (sectionIndex: number) => meta.bookLanguages?.[compact.sections[sectionIndex][0]] ?? meta.language;

  it("matches its manifest entry", () => {
    expect(compact.id).toBe(id);
    expect(passages).toHaveLength(meta.passageCount);
    // Merges only ever lower the count of the passages the build cut the work into.
    expect(meta.unitCount).toBeGreaterThanOrEqual(meta.passageCount);
    expect(compact.books).toEqual(meta.books);
    expect(meta.isSeries).toBe(meta.books.length > 1);
  });

  it("has substantial full-text coverage", () => {
    const size = meta.unitCount;
    if (SHORT_TALES.has(id)) {
      // Short tales use the tight 1–2 sentence profile and the five stages of the story as sections, in English,
      // Japanese or Spanish; a Japanese story with parts of its own (two or more) keeps them instead.
      expect(size).toBeGreaterThanOrEqual(18);
      const labels = compact.sections.map(([, label]) => label);
      const stages = taleStagesFor(meta.language);
      if (meta.language === "ja" && !labels.some((label) => stages.includes(label))) expect(labels.length, labels.join(", ")).toBeGreaterThanOrEqual(2);
      else expect(labels).toEqual(stages);
    } else if (SHORT_WORKS.has(id)) {
      expect(size).toBeGreaterThanOrEqual(100);
      expect(compact.sections.length).toBeGreaterThanOrEqual(3);
    } else {
      // Shortest full texts: The Art of War, The Communist Manifesto (~300 passages, 5–13 sections).
      expect(size).toBeGreaterThan(250);
      expect(compact.sections.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("contains zero Project Gutenberg boilerplate or markup", () => {
    passages.forEach((p, i) => {
      // A PEP may legitimately print "******" (it never came from Gutenberg).
      if (id === "python-peps") expect(p.text, p.id).not.toMatch(/project gutenberg|gutenberg\.org/i);
      else expect(isBoilerplate(p.text) ? p.text : "", p.id).toBe("");
      // HTML remnants, editorial NOTE blocks, page/footnote markup, in a Japanese passage Aozora Bunko's notation, and
      // in a Spanish one what Gutenberg and Wikisource leave ([Ilustración], [[links]]) (markupFor in
      // scripts/lib/corpus-rules.mjs, which scripts/check-book.mjs applies too), but for a court's own brackets
      // (COURT_BRACKETS).
      const text = COURT_BRACKETS_WORKS.has(id) ? prose(p.text).replace(COURT_BRACKETS, "") : prose(p.text);
      expect(text, p.id).not.toMatch(id === "python-peps" ? PEP_MARKUP : markupFor(languageOf(compact.passages[i][0])));
    });
  });

  it("sets a French passage's marks with French spacing", () => {
    // The sentence rules and the quotation checks read French marks by the spaces French sets at them, so a French work
    // loaded without them would pass the other checks with its typography unset (spacingFault in
    // scripts/lib/corpus-rules.mjs, which scripts/check-book.mjs applies too). Other languages have no such rule.
    const faults = passages
      .map((p, i) => [p, spacingFault(prose(p.text), languageOf(compact.passages[i][0]))] as const)
      .filter(([, fault]) => fault !== null)
      .map(([p, fault]) => `${p.id}: ${JSON.stringify(fault)}`);
    expect(faults.slice(0, 3)).toEqual([]);
  });

  it("is strictly ordered and spans ~0% to ~100%", () => {
    for (let i = 1; i < passages.length; i++) {
      expect(passages[i].orderIndex).toBe(passages[i - 1].orderIndex + 1);
      expect(passages[i].locationPercent).toBeGreaterThanOrEqual(passages[i - 1].locationPercent);
    }
    // A passage sits at its midpoint, so short tales and short works start/end a little further from 0/100: a short
    // tale's first or last passage, joined by the reviews, may hold a tenth of it (蜘蛛の糸's opening, 4.9%).
    const edge = SHORT_TALES.has(id) ? 5 : SHORT_WORKS.has(id) ? 2 : 0.5;
    expect(passages[0].locationPercent).toBeLessThanOrEqual(edge);
    expect(passages.at(-1)!.locationPercent).toBeGreaterThanOrEqual(100 - edge);
    expect(passages.at(-1)!.locationPercent).toBeLessThanOrEqual(100);
  });

  it("keeps quotation marks paired (no passage cut inside a quote)", () => {
    const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
    // A work whose print seldom closes a 「 (UNCLOSED_QUOTES) may leave one open, but not close one it never opened.
    const corners = (t: string) => (UNCLOSED_QUOTES.has(id) ? closesUnopened(t) : count(t, /「/g) !== count(t, /」/g));
    // A passage's own language may have marks of its own to pair: a Spanish one its «», a French one its « », a German
    // one its guillemets either way round (quotesUnpaired in scripts/lib/corpus-rules.mjs, which scripts/check-book.mjs
    // applies too); and a German one closes „ with “, where the others pair “ with ” (curlyUnpaired).
    const unbalanced = passages
      .map((p, i) => [prose(p.text), languageOf(compact.passages[i][0])] as const)
      .filter(([t, language]) => curlyUnpaired(t, language) || count(t, /"/g) % 2 === 1 || corners(t) || count(t, /『/g) !== count(t, /』/g) || quotesUnpaired(t, language))
      .map(([t]) => t);
    // The few that remain are faithful to the source (letters that reopen “ on every line, ditto marks).
    const share = unbalanced.length / meta.unitCount;
    expect(share, unbalanced.slice(0, 3).map((t) => t.slice(0, 80)).join(" | ")).toBeLessThanOrEqual(0.005);
  });

  it("keeps passages readable: playable length, no empty text", () => {
    // An Old Hangul syllable is two to four code points (L V T jamo, a tone mark) but one character to a reader, and
    // its tone mark none (readerLength). The passages of each language are judged by its budgets.
    const byLanguage = new Map<string, number[]>();
    compact.passages.forEach(([s, , text]) => {
      if (!byLanguage.has(languageOf(s))) byLanguage.set(languageOf(s), []);
      byLanguage.get(languageOf(s))!.push(readerLength(text, meta.oldHangul));
    });
    let long = 0;
    for (const [language, list] of byLanguage) {
      const lengths = list.sort((a, b) => a - b);
      expect(lengths[0], language).toBeGreaterThanOrEqual(chars(10, language));
      // A verbatim repeat may borrow a neighbour's sentence to become unique (a handful of legal paragraphs).
      expect(lengths.at(-1), language).toBeLessThanOrEqual(chars(900, language));
      long += lengths.filter((n) => n > chars(650, language)).length;
      const median = lengths[Math.floor(lengths.length / 2)];
      expect(median, language).toBeGreaterThanOrEqual(chars(SHORT_TALES.has(id) ? 60 : 100, language));
      // Reviewed merges join context-poor neighbours, so typical blocks run longer, most in works of long
      // paragraphs or turns (the State of the Union addresses, the 1948 Assembly debates) and in the novels and
      // stories whose every boundary and passage the reviews answered (たけくらべ, Immensee, Bahnwärter Thiel: some
      // 450–465 characters at the English scale).
      expect(median, language).toBeLessThanOrEqual(chars(480, language));
    }
    // The Book of Mormon has a dozen single verses over 650 characters, which cannot be split.
    expect(long / meta.unitCount).toBeLessThanOrEqual(id === "book-of-mormon" ? 0.003 : 0.002);
  });

  it("is not merged away: the reviews join at most 60% of its passages, 75% of a short tale's", () => {
    // A short tale is cut into one or two sentences a passage (the tight profile), and the placement review joins
    // most of them that cannot be placed alone: 走れメロス keeps 57 of its 201, 鼻 32 of its 110.
    expect(meta.passageCount / meta.unitCount).toBeGreaterThanOrEqual(MERGED_FLOOR(id));
  });
});

describe("work-specific structure", () => {
  it("KJV: all 66 books from Genesis 1:1 to Revelation 22:21, with Acts 9:4", () => {
    const kjv = read("kjv-bible");
    expect(kjv.books).toHaveLength(66);
    expect(kjv.books[0]).toBe("Genesis");
    expect(kjv.books[43]).toBe("Acts");
    expect(kjv.books[65]).toBe("Revelation");
    const passages = decodeWork(kjv, true);
    expect(passages[0].chapterOrSection).toMatch(/^Genesis 1:1(–\d+)?$/);
    expect(passages[0].text.startsWith("In the beginning God created the heaven and the earth.")).toBe(true);
    expect(passages.at(-1)!.chapterOrSection).toMatch(/^Revelation 22:(\d+–)?21$/);
    const acts94 = passages.find((p) => /^Acts 9:(4|[1-3]–[4-6]|4–[5-6])$/.test(p.chapterOrSection))!;
    expect(acts94.text).toContain("Saul, Saul, why persecutest thou me?");
    expect(new Set(kjv.sections.map(([b]) => b)).size).toBe(66);
    expect(kjv.sections).toHaveLength(1189);
  });

  it("Sherlock Holmes and Alice include every constituent book", () => {
    expect(read("sherlock-holmes").books).toEqual([
      "A Study in Scarlet",
      "The Sign of the Four",
      "The Adventures of Sherlock Holmes",
      "The Hound of the Baskervilles",
    ]);
    expect(read("alice").books).toEqual(["Alice's Adventures in Wonderland", "Through the Looking-Glass"]);
    const sherlock = decodeWork(read("sherlock-holmes"), true);
    for (let b = 1; b <= 4; b++) expect(sherlock.filter((p) => p.bookNumber === b).length).toBeGreaterThan(300);
  });

  it("section labels follow each work's structure", () => {
    const labels = (id: string) => read(id).sections.map(([, label]) => label);
    expect(labels("pride-and-prejudice")).toHaveLength(61);
    expect(labels("frankenstein").slice(0, 5)).toEqual(["Letter 1", "Letter 2", "Letter 3", "Letter 4", "Chapter 1"]);
    expect(labels("hamlet")[0]).toBe("Act I, Scene I");
    expect(labels("hamlet").at(-1)).toBe("Act V, Scene II");
    expect(labels("odyssey")).toEqual(Array.from({ length: 24 }, (_, i) => `Book ${["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV"][i]}`));
    expect(labels("moby-dick").at(-1)).toBe("Epilogue");
    expect(labels("great-gatsby")).toHaveLength(9);
    expect(labels("dracula")).toHaveLength(27);
  });

  it("first and last passages are the real opening and closing lines", () => {
    const first = (id: string) => read(id).passages[0][2];
    const last = (id: string) => read(id).passages.at(-1)![2];
    expect(first("pride-and-prejudice")).toMatch(/^It is a truth universally acknowledged/);
    expect(first("moby-dick")).toMatch(/^Call me Ishmael\./);
    expect(first("odyssey")).toMatch(/^Tell me, O Muse/);
    expect(last("great-gatsby")).toMatch(/borne back ceaselessly into the past\.$/);
    expect(last("hamlet")).toMatch(/Go, bid the soldiers shoot\.$/);
    expect(last("dracula")).not.toMatch(/Grosset|catalog/i);
  });

  it("new works open on the narrative and close on the true last line (no prefaces or endnotes)", () => {
    const edges: Record<string, [RegExp, RegExp]> = {
      "all-quiet-on-the-western-front": [/^We are at rest five miles behind the front\./, /almost glad the end had come\.$/],
      "treasure-island": [/^Squire Trelawney, Dr\. Livesey, and the rest of these gentlemen/, /Pieces of eight! Pieces of eight!”$/],
      "crime-and-punishment": [/^On an exceptionally hot evening early in July/, /our present story is ended\.$/],
      "les-miserables": [/^In 1815, M\. Charles-François-Bienvenu Myriel/, /lorsque le jour s’en va\.$/],
      "the-sun-also-rises": [/^Robert Cohn was once middleweight boxing champion/, /Isn’t it pretty to think so\?”$/],
      "around-the-world-in-eighty-days": [/^Mr\. Phileas Fogg lived, in 1872/, /make the tour around the world\?$/],
      "twenty-thousand-leagues": [/^The year 1866 was signalised/, /right to give an answer/],
      "gullivers-travels": [/^My father had a small estate in Nottinghamshire/, /presume to come in my sight\.$/],
      "robinson-crusoe": [/^I was born in the year 1632/, /Second Part of my Story\.$/],
      "jekyll-and-hyde": [/^Mr\. Utterson the lawyer/, /that unhappy Henry Jekyll to an end\.$/],
      "phantom-of-the-opera": [/^The Opera ghost really existed\./, /It is no ordinary skeleton\.$/],
      "murder-at-the-vicarage": [/^It is difficult to know quite where to begin this story/, /Miss Marple is rather a dear\.\.\.\.$/],
      "war-and-peace": [/^“Well, Prince, so Genoa and Lucca/, /a dependence of which we are not conscious\.$/],
      "sense-and-sensibility": [/^The family of Dashwood had long been settled in Sussex\./, /coolness between their husbands\.$/],
      "a-tale-of-two-cities": [/^It was the best of times, it was the worst of times/, /than I have ever known\.”$/],
      "romeo-and-juliet": [/^CHORUS\. Two households, both alike in dignity,/, /Than this of Juliet and her Romeo\.$/],
      "wizard-of-oz": [/^Dorothy lived in the midst of the great Kansas prairies/, /so glad to be at home again!”$/],
      "peter-pan": [/^All children, except one, grow up\./, /gay and innocent and heartless\.$/],
      pinocchio: [/^Centuries ago there lived/, /now that I have become a real boy!”$/],
      "jack-and-the-beanstalk": [/^There was once upon a time a poor widow/, /lived happy ever after\.$/],
      "hansel-and-gretel": [/^Hard by a great forest dwelt a poor wood-cutter/, /a big fur cap out of it\.$/],
      cinderella: [/^The wife of a rich man fell sick/, /so went home with her\.$/],
      "snow-white": [/^It was the middle of winter/, /to Snowdrop in her time of need\.$/],
      "claude-constitution": [/^Claude is trained by Anthropic, and our mission is/, /We hope Claude finds in it an articulation of a self worth being\.$/],
      "openai-model-spec": [/^The Model Spec outlines the intended behavior/, /making the interaction collaborative and inspiring\.$/],
    };
    for (const [id, [first, last]] of Object.entries(edges)) {
      const work = read(id);
      expect(work.passages[0][2], `${id} first`).toMatch(first);
      expect(work.passages.at(-1)![2], `${id} last`).toMatch(last);
    }
  });

  it("nested novels keep their full structure in section labels", () => {
    const labels = (id: string) => read(id).sections.map(([, label]) => label);
    expect(labels("war-and-peace")[0]).toBe("Book One · Chapter I");
    expect(labels("war-and-peace")).toContain("Book Three · Chapter XII");
    expect(labels("war-and-peace").at(-1)).toBe("Second Epilogue · Chapter XII");
    expect(labels("les-miserables")).toContain("Volume II · Book IV · Chapter II");
    expect(labels("les-miserables").at(-1)).toBe("Volume V · Book IX · Chapter VI");
    expect(labels("crime-and-punishment")).toContain("Part II · Chapter IV");
    expect(labels("crime-and-punishment").at(-1)).toBe("Epilogue");
    expect(labels("gullivers-travels").at(-1)).toBe("Part IV · Chapter XII");
    expect(labels("a-tale-of-two-cities")[0]).toBe("Book I · Chapter I");
    expect(labels("romeo-and-juliet")[0]).toBe("Prologue");
    expect(labels("romeo-and-juliet")).toContain("Act II, Prologue");
  });
});

describe("Korean works", () => {
  const KOREAN = CATALOG.filter((w) => w.language === "ko");
  // Classical-Chinese (lzh) works are shown in the Korean interface too, so the same holds for them.
  const KOREAN_INTERFACE = filterLanguage(CATALOG, LOCALE_LANGUAGES.ko);
  // Shown only in the Korean interface, so metadata and citations are Korean ("B사감과 러브레터" has one Latin letter).
  const ENGLISH_WORDS = /[A-Za-z]{2,}/;
  /**
   * Latin letters in the works' or the archive's own titles: a section of 이상's 동해, two of 박용철's
   * poems, and three speeches as 대통령기록관 titles them.
   */
  const AUTHORS_LATIN = new Set([
    "TEXT", "Be nobler!", "Invocation",
    "1952.12.31 UN군 장병에게 신년 멧세지", "2011.10.28 한·미 FTA 비준동의에 관한 국정 연설", "2018.1.1 2018 신년 산행 SNS 메시지",
  ]);

  it("lists the Korean and classical Chinese works, by category", () => {
    expect(KOREAN.map((w) => w.id).sort()).toEqual([
      "bang-jeong-hwan-stories", "colonial-era-poems", "constituent-assembly-1948", "constitution-history", "hanjungnok", "hunminjeongeum",
      "hyeon-jin-geon-stories", "kang-kyeong-ae-fiction", "kim-dong-in-stories", "kim-yu-jeong-stories", "krv-bible", "landmark-laws",
      "maui-taeja", "modern-korean-essays", "presidential-speeches", "sangnoksu", "worincheongangjigok", "yi-hyo-seok-stories",
      "yi-sang-fiction", "yongbieocheonga",
    ]);
    expect(CATALOG.filter((w) => w.language === "lzh").map((w) => w.id).sort()).toEqual(["samguk-sagi", "samguk-yusa"]);
    expect(filterCatalog(KOREAN, "novels").map((w) => w.id).sort()).toEqual(["maui-taeja", "sangnoksu"]);
    expect(filterCatalog(KOREAN, "plays-epics").map((w) => w.id).sort()).toEqual(["colonial-era-poems", "worincheongangjigok", "yongbieocheonga"]);
    expect(filterCatalog(KOREAN, "series-canons").map((w) => w.id)).toContain("krv-bible");
    expect(filterCatalog(KOREAN, "memoirs-letters").map((w) => w.id).sort()).toEqual(["hanjungnok", "modern-korean-essays"]);
    expect(filterCatalog(KOREAN_INTERFACE, "history-documents").map((w) => w.id).sort()).toEqual([
      "constituent-assembly-1948", "constitution-history", "hunminjeongeum", "landmark-laws", "presidential-speeches", "samguk-sagi", "samguk-yusa",
    ]);
    // The Korean short works are the three 15th-century ones, and the only work with a book in another language is
    // 훈민정음 (its 漢文 해례본).
    expect(KOREAN.filter((w) => SHORT_WORKS.has(w.id)).map((w) => w.id).sort()).toEqual(["hunminjeongeum", "worincheongangjigok", "yongbieocheonga"]);
    expect(CATALOG.filter((w) => w.bookLanguages).map((w) => [w.id, w.bookLanguages])).toEqual([["hunminjeongeum", ["lzh", "ko"]]]);
  });

  it.each(KOREAN_INTERFACE.map((w) => [w.id, w] as const))("%s: metadata and citations are in Korean", (id, work) => {
    for (const field of [work.title, work.author, work.description, ...work.books]) expect(field, id).not.toMatch(ENGLISH_WORDS);
    for (const field of [work.title, work.author, work.description]) expect(field, id).toMatch(/[가-힣]/);
    for (const [, label] of read(id).sections) if (!AUTHORS_LATIN.has(label)) expect(label, id).not.toMatch(ENGLISH_WORDS);
    // Titles and labels are set outside the Old Hangul font, in Noto Sans KR, which has no conjoining jamo: they are
    // modern Hangul or Hanja, even in an Old Hangul work (월인천강지곡's first 其 is labelled '1', not 끠其ᅙᅵᇙ〮).
    for (const field of [work.title, ...work.books, ...read(id).sections.map(([, label]) => label)]) expect(field, id).not.toMatch(/[ᄀ-ᇿꥠ-꥿ힰ-퟿〮〯]/);
  });
});

describe("Japanese works", () => {
  const JAPANESE = CATALOG.filter((w) => w.language === "ja");
  /**
   * Shown only in the Japanese interface, so metadata and citations are Japanese, with no run of Latin letters, in
   * ASCII or full width (こころ's description names 親友Ｋ, one letter); English is for `englishTitle` alone. No work's
   * own title or heading has Latin letters, as some Korean ones do (AUTHORS_LATIN there).
   */
  const ENGLISH_WORDS = /[A-Za-zＡ-Ｚａ-ｚ]{2,}/;

  it("lists the Japanese works, by category", () => {
    expect(JAPANESE.map((w) => w.id).sort()).toEqual([
      "akai-rosoku-to-ningyo", "anpo-1960", "botchan", "chumon-no-oi-ryoriten", "dogura-magura", "fukuo-jiden", "genji-monogatari",
      "ginga-tetsudo-no-yoru", "gongitsune", "hakai", "hana", "hashire-merosu", "heike-monogatari", "horoki", "inei-raisan", "jigokuhen",
      "kaijin-nijumenso", "kanikosen", "kappa", "kaze-no-matasaburo", "kaze-tachinu", "kogoyaku-seisho", "kojiki-monogatari", "kokoro",
      "koya-hijiri", "kumo-no-ito", "maihime", "meoto-zenzai", "ningen-isu", "ningen-shikkaku", "oku-no-hosomichi", "oshie-to-tabisuru-otoko",
      "rashomon", "remon", "sakura-no-mori-no-mankai-no-shita", "sangetsuki", "sangokushi", "sanshiro", "sansho-dayu", "sero-hiki-no-goshu",
      "shayo", "shisei-hoshin-enzetsu", "shunkinsho", "takasebune", "takekurabe", "taketori-monogatari", "tebukuro-wo-kai-ni",
      "tono-monogatari", "wagahai-wa-neko-de-aru", "yabu-no-naka",
    ]);
    expect(filterCatalog(JAPANESE, "novels").map((w) => w.id).sort()).toEqual([
      "botchan", "dogura-magura", "genji-monogatari", "hakai", "hana", "hashire-merosu", "jigokuhen", "kanikosen", "kappa", "kaze-tachinu",
      "kokoro", "koya-hijiri", "maihime", "meoto-zenzai", "ningen-isu", "ningen-shikkaku", "oshie-to-tabisuru-otoko", "rashomon", "remon",
      "sakura-no-mori-no-mankai-no-shita", "sangetsuki", "sangokushi", "sanshiro", "sansho-dayu", "shayo", "shunkinsho", "takasebune",
      "takekurabe", "taketori-monogatari", "wagahai-wa-neko-de-aru", "yabu-no-naka",
    ]);
    expect(filterCatalog(JAPANESE, "fairy-tales-kids").map((w) => w.id).sort()).toEqual([
      "akai-rosoku-to-ningyo", "chumon-no-oi-ryoriten", "ginga-tetsudo-no-yoru", "gongitsune", "kaijin-nijumenso", "kaze-no-matasaburo",
      "kojiki-monogatari", "kumo-no-ito", "sero-hiki-no-goshu", "tebukuro-wo-kai-ni",
    ]);
    expect(filterCatalog(JAPANESE, "plays-epics").map((w) => w.id).sort()).toEqual(["heike-monogatari"]);
    expect(filterCatalog(JAPANESE, "series-canons").map((w) => w.id).sort()).toEqual(["kogoyaku-seisho"]);
    expect(filterCatalog(JAPANESE, "memoirs-letters").map((w) => w.id).sort()).toEqual(["fukuo-jiden", "horoki", "inei-raisan", "oku-no-hosomichi"]);
    expect(filterCatalog(JAPANESE, "history-documents").map((w) => w.id).sort()).toEqual(["anpo-1960", "shisei-hoshin-enzetsu", "tono-monogatari"]);
    // The Japanese short tales and short works (SHORT_TALES, SHORT_WORKS).
    expect(JAPANESE.filter((w) => SHORT_TALES.has(w.id)).map((w) => w.id).sort()).toEqual([
      "akai-rosoku-to-ningyo", "chumon-no-oi-ryoriten", "gongitsune", "hana", "hashire-merosu", "kumo-no-ito", "maihime", "ningen-isu",
      "oshie-to-tabisuru-otoko", "rashomon", "remon", "sangetsuki", "sansho-dayu", "sero-hiki-no-goshu", "takasebune", "tebukuro-wo-kai-ni",
      "yabu-no-naka",
    ]);
    expect(JAPANESE.filter((w) => SHORT_WORKS.has(w.id)).map((w) => w.id).sort()).toEqual([
      "jigokuhen", "oku-no-hosomichi", "sakura-no-mori-no-mankai-no-shita", "takekurabe", "taketori-monogatari",
    ]);
  });

  it.each(JAPANESE.map((w) => [w.id, w] as const))("%s: metadata and citations are in Japanese", (id, work) => {
    const labels = read(id).sections.map(([, label]) => label);
    for (const field of [work.title, work.author, work.description, ...work.books, ...labels]) {
      expect(field, id).not.toMatch(ENGLISH_WORDS);
      expect(field, id).not.toMatch(/\p{Script=Hangul}/u);
    }
    for (const field of [work.title, work.author]) expect(field, id).toMatch(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u);
    // A title or a name may be all kanji (源氏物語, 紫式部), but a description is a Japanese sentence, which has kana.
    expect(work.description, id).toMatch(/[\p{Script=Hiragana}\p{Script=Katakana}]/u);
  });
});

describe("Spanish works", () => {
  const SPANISH = CATALOG.filter((w) => w.language === "es");
  /**
   * Shown only in the Spanish interface, so metadata and citations are Spanish. Spanish is written in Latin letters
   * as English is, so what is checked is that no other script is left in them, nor the English words the build's own
   * kinds label sections with (Chapter, Act, Scene, a tale's Beginning … Finale), and that a description reads as
   * Spanish; English is for `englishTitle` alone.
   */
  const OTHER_SCRIPTS = /[\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u;
  const ENGLISH_LABELS = /\b(?:Chapter|Book|Part|Volume|Act|Scene|Letter|Prologue|Epilogue|Beginning|Early|Middle|Late|Finale)\b/;

  it("lists the Spanish works, by category", () => {
    expect(SPANISH.map((w) => w.id).sort()).toEqual([
      "azul", "bolivar", "cartas-de-relacion", "constituciones-espanolas", "cuentos-de-amor-de-locura-y-de-muerte", "cuentos-de-la-selva",
      "diario-de-a-bordo", "don-quijote", "dona-perfecta", "el-burlador-de-sevilla", "el-buscon", "el-coloquio-de-los-perros",
      "el-conde-lucanor", "el-juguete-rabioso", "el-si-de-las-ninas", "el-sombrero-de-tres-picos", "episodios-nacionales-primera-serie",
      "fabulas-samaniego", "facundo", "fortunata-y-jacinta", "fuenteovejuna", "historia-verdadera-de-la-conquista", "la-celestina",
      "la-edad-de-oro", "la-regenta", "la-vida-es-sueno", "la-voragine", "lazarillo-de-tormes", "ley-de-enjuiciamiento-criminal",
      "leyendas-becquer", "libro-de-la-vida", "los-cuatro-jinetes-del-apocalipsis", "los-pazos-de-ulloa", "luces-de-bohemia", "maria",
      "martin-fierro", "naufragios", "niebla", "pepita-jimenez", "raton-perez", "reina-valera-1909", "respuesta-a-sor-filotea",
      "rinconete-y-cortadillo", "tradiciones-peruanas",
    ]);
    expect(filterCatalog(SPANISH, "novels").map((w) => w.id).sort()).toEqual([
      "don-quijote", "dona-perfecta", "el-buscon", "el-coloquio-de-los-perros", "el-juguete-rabioso", "el-sombrero-de-tres-picos",
      "fortunata-y-jacinta", "la-regenta", "la-voragine", "lazarillo-de-tormes", "los-cuatro-jinetes-del-apocalipsis", "los-pazos-de-ulloa",
      "maria", "niebla", "pepita-jimenez", "rinconete-y-cortadillo",
    ]);
    expect(filterCatalog(SPANISH, "series-canons").map((w) => w.id).sort()).toEqual([
      "azul", "cuentos-de-amor-de-locura-y-de-muerte", "el-conde-lucanor", "episodios-nacionales-primera-serie", "leyendas-becquer",
      "reina-valera-1909", "tradiciones-peruanas",
    ]);
    expect(filterCatalog(SPANISH, "plays-epics").map((w) => w.id).sort()).toEqual([
      "el-burlador-de-sevilla", "el-si-de-las-ninas", "fuenteovejuna", "la-celestina", "la-vida-es-sueno", "luces-de-bohemia", "martin-fierro",
    ]);
    expect(filterCatalog(SPANISH, "fairy-tales-kids").map((w) => w.id).sort()).toEqual(["cuentos-de-la-selva", "fabulas-samaniego", "la-edad-de-oro", "raton-perez"]);
    expect(filterCatalog(SPANISH, "memoirs-letters").map((w) => w.id).sort()).toEqual(["diario-de-a-bordo", "libro-de-la-vida", "respuesta-a-sor-filotea"]);
    expect(filterCatalog(SPANISH, "history-documents").map((w) => w.id).sort()).toEqual([
      "bolivar", "cartas-de-relacion", "constituciones-espanolas", "facundo", "historia-verdadera-de-la-conquista",
      "ley-de-enjuiciamiento-criminal", "naufragios",
    ]);
    // The Spanish short tales (SHORT_TALES): Ratón Pérez, and Sor Juana's letter, cut as one. No Spanish work is a
    // short work (SHORT_WORKS): every other one comes to more than 250 passages at the usual size.
    expect(SPANISH.filter((w) => SHORT_TALES.has(w.id)).map((w) => w.id).sort()).toEqual(["raton-perez", "respuesta-a-sor-filotea"]);
    expect(SPANISH.filter((w) => SHORT_WORKS.has(w.id)).map((w) => w.id)).toEqual([]);
  });

  it.each(SPANISH.map((w) => [w.id, w] as const))("%s: metadata and citations are in Spanish", (id, work) => {
    const labels = read(id).sections.map(([, label]) => label);
    for (const field of [work.title, work.author, work.description, ...work.books, ...labels]) expect(field, id).not.toMatch(OTHER_SCRIPTS);
    for (const field of [...work.books, ...labels]) expect(field, id).not.toMatch(ENGLISH_LABELS);
    for (const field of [work.title, work.author, work.description]) expect(field, id).toMatch(/\p{Script=Latin}/u);
    // A description is a Spanish sentence: it has Spanish's articles and prepositions, and none of English's.
    expect(work.description, id).toMatch(/\b(?:de|del|el|la|los|las|y|en)\b/);
    expect(work.description, id).not.toMatch(/\b(?:the|and|of|with)\b/i);
    expect(work.englishTitle, id).toMatch(/\p{L}/u);
  });
});

describe("German works", () => {
  const GERMAN = CATALOG.filter((w) => w.language === "de");
  /**
   * Shown only in the German interface, so metadata and citations are German, checked as the Spanish ones are: no
   * other script is left in them, nor the English words the build's own kinds label sections with, and a description
   * reads as German. The prints of the 18th and 19th centuries spell Act and Scene as English does ("Erster Act, 2.
   * Scene: Eine Gasse", "Fünfter Act, Grablegung"), so those two count only as the build writes them, before a numeral
   * ("Act I, Scene II").
   */
  const OTHER_SCRIPTS = /[\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u;
  const ENGLISH_LABELS = /\b(?:Chapter|Book|Part|Volume|Letter|Prologue|Epilogue|Beginning|Early|Middle|Late|Finale)\b|\b(?:Act|Scene) (?:[IVXLC]+|\d+)\b/;

  it("lists the German works, by category", () => {
    expect(GERMAN.map((w) => w.id).sort()).toEqual([
      "also-sprach-zarathustra", "aus-dem-leben-eines-taugenichts", "bahnwaerter-thiel", "brief-einer-unbekannten",
      "buddenbrooks", "buergerliches-gesetzbuch", "bunte-steine", "dantons-tod", "das-erdbeben-in-chili",
      "das-fraeulein-von-scuderi", "das-nibelungenlied", "das-schloss", "das-urteil", "der-amoklaeufer",
      "der-arme-spielmann", "der-biberpelz", "der-blonde-eckbert", "der-geisterseher", "der-gestiefelte-kater",
      "der-goldne-topf", "der-golem", "der-gruene-heinrich", "der-nachsommer", "der-prozess", "der-sandmann",
      "der-schimmelreiter", "der-stechlin", "der-struwwelpeter", "der-tod-in-venedig", "der-untertan", "der-zauberberg",
      "der-zerbrochne-krug", "deutschland-ein-wintermaerchen", "dichtung-und-wahrheit",
      "die-aufzeichnungen-des-malte-laurids-brigge", "die-biene-maja-und-ihre-abenteuer",
      "die-chronik-der-sperlingsgasse", "die-elixiere-des-teufels", "die-entstehung-der-kontinente-und-ozeane",
      "die-harzreise", "die-judenbuche", "die-leiden-des-jungen-werthers", "die-leute-von-seldwyla",
      "die-marquise-von-o", "die-raeuber", "die-schwarze-spinne", "die-verwandlung",
      "die-verwirrungen-des-zoeglings-toerless", "die-waffen-nieder", "die-wahlverwandtschaften", "die-weber",
      "don-karlos", "effi-briest", "egmont", "ein-hungerkuenstler", "emilia-galotti",
      "entscheidungen-des-bundesverfassungsgerichts", "faust", "flegeljahre", "fraeulein-else", "frau-jenny-treibel",
      "fruehlings-erwachen", "gedanken-und-erinnerungen", "geschichte-des-dreissigjaehrigen-kriegs",
      "gespraeche-mit-goethe", "goetz-von-berlichingen", "grundgesetz-und-verfassungen", "handelsgesetzbuch", "heidi",
      "heinrich-von-ofterdingen", "hyperion", "immensee", "in-der-strafkolonie", "iphigenie-auf-tauris",
      "irrungen-wirrungen", "jedermann", "juerg-jenatsch", "kabale-und-liebe", "kinder-und-hausmaerchen",
      "koenigliche-hoheit", "kritik-der-reinen-vernunft", "lebens-ansichten-des-katers-murr", "lenz", "leonce-und-lena",
      "leutnant-gustl", "lichtenstein", "maerchen-almanache", "manifest-der-kommunistischen-partei", "maria-stuart",
      "max-und-moritz", "michael-kohlhaas", "minna-von-barnhelm", "mozart-auf-der-reise-nach-prag", "nathan-der-weise",
      "nussknacker-und-mausekoenig", "orientzyklus", "penthesilea", "peter-schlemihls-wundersame-geschichte",
      "plenarprotokolle-des-deutschen-bundestages", "pole-poppenspaeler", "prinz-friedrich-von-homburg",
      "professor-unrat", "reigen", "reineke-fuchs", "reise-in-die-aequinoktial-gegenden", "reise-um-die-welt",
      "rheinsberg", "septembertestament", "siebenkaes", "simplicissimus", "stopfkuchen", "strafgesetzbuch",
      "strafprozessordnung", "tonio-kroeger", "traumnovelle", "ulenspiegel", "undine", "unterm-birnbaum",
      "verwaltungsverfahrensgesetz", "wallenstein", "wanderungen-durch-die-mark-brandenburg",
      "wilhelm-meisters-lehrjahre", "wilhelm-meisters-wanderjahre", "wilhelm-tell", "woyzeck", "zivilprozessordnung",
      "zum-ewigen-frieden",
    ]);
    // Plays with the poems, verse epics among them (Heine's Wintermärchen, the Nibelungenlied, Goethe's Reineke Fuchs),
    // and Zarathustra's speeches and songs.
    expect(filterCatalog(GERMAN, "plays-epics").map((w) => w.id).sort()).toEqual([
      "also-sprach-zarathustra", "dantons-tod", "das-nibelungenlied", "der-biberpelz", "der-gestiefelte-kater",
      "der-zerbrochne-krug", "deutschland-ein-wintermaerchen", "die-raeuber", "die-weber", "don-karlos", "egmont",
      "emilia-galotti", "faust", "fruehlings-erwachen", "goetz-von-berlichingen", "iphigenie-auf-tauris", "jedermann",
      "kabale-und-liebe", "leonce-und-lena", "maria-stuart", "minna-von-barnhelm", "nathan-der-weise", "penthesilea",
      "prinz-friedrich-von-homburg", "reigen", "reineke-fuchs", "wallenstein", "wilhelm-tell", "woyzeck",
    ]);
    // Novels with the shorter stories (Novellen, Erzählungen, Märchen), as the French and Spanish ones sit, and the
    // Ulenspiegel's Historien, which tell one life from birth to grave.
    expect(filterCatalog(GERMAN, "novels").map((w) => w.id).sort()).toEqual([
      "aus-dem-leben-eines-taugenichts", "bahnwaerter-thiel", "brief-einer-unbekannten", "buddenbrooks",
      "das-erdbeben-in-chili", "das-fraeulein-von-scuderi", "das-schloss", "das-urteil", "der-amoklaeufer",
      "der-arme-spielmann", "der-blonde-eckbert", "der-geisterseher", "der-goldne-topf", "der-golem",
      "der-gruene-heinrich", "der-nachsommer", "der-prozess", "der-sandmann", "der-schimmelreiter", "der-stechlin",
      "der-tod-in-venedig", "der-untertan", "der-zauberberg", "die-aufzeichnungen-des-malte-laurids-brigge",
      "die-chronik-der-sperlingsgasse", "die-elixiere-des-teufels", "die-judenbuche", "die-leiden-des-jungen-werthers",
      "die-marquise-von-o", "die-schwarze-spinne", "die-verwandlung",
      "die-verwirrungen-des-zoeglings-toerless", "die-waffen-nieder", "die-wahlverwandtschaften", "effi-briest",
      "flegeljahre", "fraeulein-else", "frau-jenny-treibel", "heinrich-von-ofterdingen", "hyperion", "immensee",
      "in-der-strafkolonie", "irrungen-wirrungen", "juerg-jenatsch", "koenigliche-hoheit",
      "lebens-ansichten-des-katers-murr", "lenz", "leutnant-gustl", "lichtenstein", "michael-kohlhaas",
      "mozart-auf-der-reise-nach-prag", "orientzyklus", "peter-schlemihls-wundersame-geschichte", "pole-poppenspaeler",
      "professor-unrat", "rheinsberg", "siebenkaes", "simplicissimus", "stopfkuchen", "tonio-kroeger", "traumnovelle",
      "ulenspiegel", "undine", "unterm-birnbaum", "wilhelm-meisters-lehrjahre", "wilhelm-meisters-wanderjahre",
    ]);
    // A collection of stories sits with the series, as the French and Spanish ones do, and Luther's Septembertestament
    // with the canons, as the Bibles of the other languages do.
    expect(filterCatalog(GERMAN, "series-canons").map((w) => w.id).sort()).toEqual([
      "bunte-steine", "die-leute-von-seldwyla", "ein-hungerkuenstler", "septembertestament",
    ]);
    // Memoirs and the travellers' accounts of their voyages and journeys (Heine's Harzreise, Fontane's Wanderungen), as
    // Marco Polo's sits with the English memoirs.
    expect(filterCatalog(GERMAN, "memoirs-letters").map((w) => w.id).sort()).toEqual([
      "dichtung-und-wahrheit", "die-harzreise", "gedanken-und-erinnerungen", "gespraeche-mit-goethe",
      "reise-in-die-aequinoktial-gegenden", "reise-um-die-welt", "wanderungen-durch-die-mark-brandenburg",
    ]);
    // Fairy tales, Hauff's Märchen and Hoffmann's Nußknacker among them, the picture books in verse (Max und Moritz,
    // Der Struwwelpeter) and Heidi.
    expect(filterCatalog(GERMAN, "fairy-tales-kids").map((w) => w.id).sort()).toEqual([
      "der-struwwelpeter", "die-biene-maja-und-ihre-abenteuer", "heidi", "kinder-und-hausmaerchen",
      "maerchen-almanache", "max-und-moritz", "nussknacker-und-mausekoenig",
    ]);
    // A history, a manifesto and works of philosophy and science, as the Origin of Species and the Communist Manifesto
    // sit among the English documents, and the statutes and constitutions, the Bundesverfassungsgericht's decisions and
    // the Bundestag's sittings, as the Supreme Court's opinions and the Japanese Diet's minutes do.
    expect(filterCatalog(GERMAN, "history-documents").map((w) => w.id).sort()).toEqual([
      "buergerliches-gesetzbuch", "die-entstehung-der-kontinente-und-ozeane",
      "entscheidungen-des-bundesverfassungsgerichts", "geschichte-des-dreissigjaehrigen-kriegs",
      "grundgesetz-und-verfassungen", "handelsgesetzbuch", "kritik-der-reinen-vernunft",
      "manifest-der-kommunistischen-partei", "plenarprotokolle-des-deutschen-bundestages", "strafgesetzbuch",
      "strafprozessordnung", "verwaltungsverfahrensgesetz", "zivilprozessordnung", "zum-ewigen-frieden",
    ]);
    // The German short works (SHORT_WORKS): Büchner's Leonce und Lena and Woyzeck, in their scenes, Kant's Zum ewigen
    // Frieden, in its sections and articles, and Busch's Max und Moritz, in its Streiche. The German short tales
    // (SHORT_TALES), which have no parts of their own: Büchner's Lenz, Tieck's Der blonde Eckbert, Kafka's Das Urteil
    // and In der Strafkolonie, Kleist's Das Erdbeben in Chili, Tucholsky's Rheinsberg, and Der Struwwelpeter.
    expect(GERMAN.filter((w) => SHORT_WORKS.has(w.id)).map((w) => w.id).sort()).toEqual(["leonce-und-lena", "max-und-moritz", "woyzeck", "zum-ewigen-frieden"]);
    expect(GERMAN.filter((w) => SHORT_TALES.has(w.id)).map((w) => w.id).sort()).toEqual([
      "das-erdbeben-in-chili", "das-urteil", "der-blonde-eckbert", "der-struwwelpeter", "in-der-strafkolonie", "lenz",
      "rheinsberg",
    ]);
  });

  it.each(GERMAN.map((w) => [w.id, w] as const))("%s: metadata and citations are in German", (id, work) => {
    const labels = read(id).sections.map(([, label]) => label);
    for (const field of [work.title, work.author, work.description, ...work.books, ...labels]) expect(field, id).not.toMatch(OTHER_SCRIPTS);
    for (const field of [...work.books, ...labels]) expect(field, id).not.toMatch(ENGLISH_LABELS);
    for (const field of [work.title, work.author, work.description]) expect(field, id).toMatch(/\p{Script=Latin}/u);
    // A description is a German sentence: it has German's articles and prepositions, and none of English's, as whole
    // words between letters of any alphabet ("Käthe" holds none, though \b would part it at the ä).
    expect(work.description, id).toMatch(/\b(?:der|die|das|den|dem|des|und|von|vom|zum|zur|im|mit|bis)\b/);
    expect(work.description, id).not.toMatch(/(?<![\p{L}\p{M}])(?:the|and|of|with)(?![\p{L}\p{M}])/iu);
    expect(work.englishTitle, id).toMatch(/\p{L}/u);
  });

  /**
   * The hyphen _dta.mjs keeps, with its space, where "noch" or "wie" opens the line after one, as a word left for the
   * next to finish keeps it ("weder Ost- noch West-Indien"), parts no single word a print breaks there ("den- noch" for
   * "dennoch", "gleich- wie", "so- wie"): its joiner joins those (`joinWords`, as wordsAtBreaks in
   * scripts/works/de/_line-breaks.mjs does in the TEI), and a reader of another source must too.
   */
  it.each(GERMAN.map((w) => [w.id] as const))("%s: a single word broken before noch or wie at a line's end is one word", (id) => {
    const texts = read(id).passages.map(([, , text]) => text);
    expect(texts.filter((text) => /(?<![\p{L}\p{M}])(?:[Dd]an|[Dd]en|[Jj]eden|[Gg]leich|[Ss]o)- (?:noch|wie)(?![\p{L}\p{M}])/u.test(text)), id).toEqual([]);
  });
});

describe("French works", () => {
  const FRENCH = CATALOG.filter((w) => w.language === "fr");
  /**
   * Shown only in the French interface, so metadata and citations are French, checked as the Spanish ones are. French
   * shares Volume, Prologue, Épilogue and Finale with English, and an older print sets a capital without its accent (the
   * "A Sicca" of Salammbô), so those are not looked for, and Act and Scene only as the build writes them, before a
   * numeral ("Act I, Scene II", where French cites "Acte I, scène 2").
   */
  const OTHER_SCRIPTS = /[\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u;
  const ENGLISH_LABELS = /\b(?:Chapter|Book|Part|Letter|Beginning|Early|Middle|Late)\b|\b(?:Act|Scene) (?:[IVXLC]+|\d+)\b/;

  it("lists the French works, by category", () => {
    expect(FRENCH.map((w) => w.id).sort()).toEqual([
      "a-la-recherche-du-temps-perdu", "a-rebours", "adolphe", "andromaque", "arrets-de-la-cour-de-cassation",
      "arsene-lupin-gentleman-cambrioleur", "au-bonheur-des-dames", "bel-ami", "berenice", "boule-de-suif",
      "bouvard-et-pecuchet", "britannicus", "candide", "carmen", "cheri", "chroniques-froissart", "cinna",
      "cinq-semaines-en-ballon", "claudine-a-l-ecole", "code-civil-des-francais", "code-de-procedure-civile",
      "code-de-procedure-penale", "code-du-travail", "code-penal", "constitution-de-1958", "contes-cruels",
      "contes-de-la-becasse", "cyrano-de-bergerac", "de-l-esprit-des-lois", "de-la-democratie-en-amerique",
      "de-la-terre-a-la-lune", "decisions-du-conseil-constitutionnel", "discours-de-la-methode", "dom-juan",
      "essais-montaigne", "eugenie-grandet",
      "fables-la-fontaine", "germinal", "gobseck", "histoire-de-la-revolution-francaise", "histoire-de-ma-vie",
      "horace", "illuminations", "illusions-perdues", "indiana", "jacques-le-fataliste", "jean-christophe",
      "journal-de-delacroix", "journal-des-goncourt", "l-ancien-regime-et-la-revolution", "l-assommoir", "l-avare",
      "l-ecole-des-femmes", "l-education-sentimentale", "l-homme-qui-rit", "l-ile-des-esclaves", "l-ile-des-pingouins",
      "l-ile-mysterieuse", "l-illusion-comique", "l-immoraliste", "l-ingenu", "la-belle-et-la-bete", "la-bete-humaine",
      "la-chanson-de-roland", "la-chartreuse-de-parme", "la-cousine-bette", "la-debacle", "la-guerre-des-boutons",
      "la-maison-tellier", "la-mare-au-diable", "la-peau-de-chagrin", "la-petite-fadette", "la-porte-etroite",
      "la-princesse-de-cleves", "la-puce-a-l-oreille", "la-reine-margot", "la-religieuse", "la-symphonie-pastorale",
      "la-tulipe-noire", "la-verite-en-marche", "le-barbier-de-seville", "le-ble-en-herbe", "le-bourgeois-gentilhomme",
      "le-capitaine-fracasse", "le-cid", "le-colonel-chabert", "le-comte-de-monte-cristo", "le-cousin-pons",
      "le-dernier-jour-d-un-condamne", "le-fantome-de-l-opera", "le-grand-meaulnes", "le-horla",
      "le-jeu-de-l-amour-et-du-hasard", "le-malade-imaginaire", "le-misanthrope", "le-mystere-de-la-chambre-jaune",
      "le-pere-goriot", "le-roman-de-renart", "le-roman-de-tristan-et-iseut", "le-spleen-de-paris", "le-tartuffe",
      "le-tour-du-monde-en-quatre-vingts-jours", "le-ventre-de-paris", "le-vicomte-de-bragelonne",
      "les-chants-de-maldoror", "les-confessions", "les-dieux-ont-soif", "les-faux-monnayeurs", "les-femmes-savantes",
      "les-fleurs-du-mal", "les-fourberies-de-scapin", "les-liaisons-dangereuses", "les-malheurs-de-sophie",
      "les-miserables-fr", "les-petites-filles-modeles", "les-reveries-du-promeneur-solitaire",
      "les-travailleurs-de-la-mer", "les-trois-mousquetaires", "lettres-de-mon-moulin", "lettres-persanes",
      "lorenzaccio", "madame-bovary", "mademoiselle-de-maupin", "manon-lescaut", "memoires-d-outre-tombe",
      "memoires-d-un-ane", "michel-strogoff", "micromegas", "nana", "notre-dame-de-paris",
      "on-ne-badine-pas-avec-l-amour", "phedre", "pierre-et-jean", "poil-de-carotte", "ruy-blas", "salammbo",
      "sans-famille", "splendeurs-et-miseres-des-courtisanes", "tartarin-de-tarascon", "therese-raquin",
      "traite-elementaire-de-chimie", "trois-contes", "ubu-roi", "un-fil-a-la-patte", "une-saison-en-enfer",
      "vingt-ans-apres", "vingt-mille-lieues-sous-les-mers", "voyage-au-centre-de-la-terre", "zadig",
    ]);
    // Novels with the shorter stories and Voltaire's contes, as the German and Spanish ones sit.
    expect(filterCatalog(FRENCH, "novels").map((w) => w.id).sort()).toEqual([
      "a-la-recherche-du-temps-perdu", "a-rebours", "adolphe", "au-bonheur-des-dames", "bel-ami", "boule-de-suif",
      "bouvard-et-pecuchet", "candide", "carmen", "cheri", "cinq-semaines-en-ballon", "claudine-a-l-ecole",
      "de-la-terre-a-la-lune", "eugenie-grandet", "germinal", "gobseck", "illusions-perdues", "indiana",
      "jacques-le-fataliste", "jean-christophe", "l-assommoir", "l-education-sentimentale", "l-homme-qui-rit",
      "l-ile-des-pingouins", "l-ile-mysterieuse", "l-immoraliste", "l-ingenu", "la-bete-humaine",
      "la-chartreuse-de-parme", "la-cousine-bette", "la-debacle", "la-guerre-des-boutons", "la-mare-au-diable",
      "la-peau-de-chagrin", "la-petite-fadette", "la-porte-etroite", "la-princesse-de-cleves", "la-reine-margot",
      "la-religieuse", "la-symphonie-pastorale", "la-tulipe-noire", "le-ble-en-herbe", "le-capitaine-fracasse",
      "le-colonel-chabert", "le-comte-de-monte-cristo", "le-cousin-pons", "le-dernier-jour-d-un-condamne",
      "le-fantome-de-l-opera", "le-grand-meaulnes", "le-horla", "le-mystere-de-la-chambre-jaune", "le-pere-goriot",
      "le-roman-de-tristan-et-iseut", "le-tour-du-monde-en-quatre-vingts-jours", "le-ventre-de-paris",
      "le-vicomte-de-bragelonne", "les-dieux-ont-soif", "les-faux-monnayeurs", "les-liaisons-dangereuses",
      "les-miserables-fr", "les-travailleurs-de-la-mer", "les-trois-mousquetaires", "lettres-persanes", "madame-bovary",
      "mademoiselle-de-maupin", "manon-lescaut", "michel-strogoff", "micromegas", "nana", "notre-dame-de-paris",
      "pierre-et-jean", "poil-de-carotte", "salammbo", "splendeurs-et-miseres-des-courtisanes", "tartarin-de-tarascon",
      "therese-raquin", "vingt-ans-apres", "vingt-mille-lieues-sous-les-mers", "voyage-au-centre-de-la-terre", "zadig",
    ]);
    // Story collections sit with the series, as the Spanish ones do: Arsène Lupin's nine adventures among them.
    expect(filterCatalog(FRENCH, "series-canons").map((w) => w.id).sort()).toEqual([
      "arsene-lupin-gentleman-cambrioleur", "contes-cruels", "contes-de-la-becasse", "la-maison-tellier",
      "lettres-de-mon-moulin", "trois-contes",
    ]);
    // The plays, with the poems (Les Fleurs du mal), the prose poems (Une saison en enfer, Le Spleen de Paris, the
    // Illuminations, the Chants de Maldoror) and the epics (La Chanson de Roland, Le Roman de Renart).
    expect(filterCatalog(FRENCH, "plays-epics").map((w) => w.id).sort()).toEqual([
      "andromaque", "berenice", "britannicus", "cinna", "cyrano-de-bergerac", "dom-juan", "horace", "illuminations",
      "l-avare", "l-ecole-des-femmes", "l-ile-des-esclaves", "l-illusion-comique", "la-chanson-de-roland",
      "la-puce-a-l-oreille", "le-barbier-de-seville", "le-bourgeois-gentilhomme", "le-cid",
      "le-jeu-de-l-amour-et-du-hasard", "le-malade-imaginaire", "le-misanthrope", "le-roman-de-renart",
      "le-spleen-de-paris", "le-tartuffe", "les-chants-de-maldoror", "les-femmes-savantes", "les-fleurs-du-mal",
      "les-fourberies-de-scapin", "lorenzaccio", "on-ne-badine-pas-avec-l-amour", "phedre", "ruy-blas", "ubu-roi",
      "un-fil-a-la-patte", "une-saison-en-enfer",
    ]);
    // The fables, La Belle et la Bête, and the novels written for children (Sans famille, and the Comtesse de Ségur's
    // Les Malheurs de Sophie, Les Petites Filles modèles and Mémoires d'un âne), as Heidi sits with the German ones.
    expect(filterCatalog(FRENCH, "fairy-tales-kids").map((w) => w.id).sort()).toEqual([
      "fables-la-fontaine", "la-belle-et-la-bete", "les-malheurs-de-sophie", "les-petites-filles-modeles",
      "memoires-d-un-ane", "sans-famille",
    ]);
    expect(filterCatalog(FRENCH, "memoirs-letters").map((w) => w.id).sort()).toEqual([
      "essais-montaigne", "histoire-de-ma-vie", "journal-de-delacroix", "journal-des-goncourt", "les-confessions",
      "les-reveries-du-promeneur-solitaire", "memoires-d-outre-tombe",
    ]);
    // Histories, works of philosophy and science, and the codes and court decisions, as the statutes sit among the
    // Spanish and German documents.
    expect(filterCatalog(FRENCH, "history-documents").map((w) => w.id).sort()).toEqual([
      "arrets-de-la-cour-de-cassation", "chroniques-froissart", "code-civil-des-francais", "code-de-procedure-civile",
      "code-de-procedure-penale", "code-du-travail", "code-penal", "constitution-de-1958", "de-l-esprit-des-lois",
      "de-la-democratie-en-amerique", "decisions-du-conseil-constitutionnel", "discours-de-la-methode",
      "histoire-de-la-revolution-francaise", "l-ancien-regime-et-la-revolution", "la-verite-en-marche",
      "traite-elementaire-de-chimie",
    ]);
    // The French short works (SHORT_WORKS): Le Horla, in the dated entries of its diary, Une saison en enfer, in its
    // nine pieces, the Illuminations, in theirs, Micromégas, in its seven chapters, L'Île des esclaves, in its eleven
    // scenes, the eight judgments of the Arrêts de la Cour de cassation, and the Déclaration of 1789 with the
    // Constitution of 1958, in 243 passages. One French work is a short tale (SHORT_TALES): La Belle et la Bête, which
    // has no parts of its own, cited by the stages of a tale and cut at the usual size. Boule de suif, which has none
    // either, is long enough for the rules of a full text, which it is held to, cited by the same stages.
    expect(FRENCH.filter((w) => SHORT_WORKS.has(w.id)).map((w) => w.id).sort()).toEqual([
      "arrets-de-la-cour-de-cassation", "constitution-de-1958", "illuminations", "l-ile-des-esclaves", "le-horla",
      "micromegas", "une-saison-en-enfer",
    ]);
    expect(FRENCH.filter((w) => SHORT_TALES.has(w.id)).map((w) => w.id)).toEqual(["la-belle-et-la-bete"]);
  });

  it.each(FRENCH.map((w) => [w.id, w] as const))("%s: metadata and citations are in French", (id, work) => {
    const labels = read(id).sections.map(([, label]) => label);
    for (const field of [work.title, work.author, work.description, ...work.books, ...labels]) expect(field, id).not.toMatch(OTHER_SCRIPTS);
    for (const field of [...work.books, ...labels]) expect(field, id).not.toMatch(ENGLISH_LABELS);
    for (const field of [work.title, work.author, work.description]) expect(field, id).toMatch(/\p{Script=Latin}/u);
    // A description is a French sentence: it has French's articles and prepositions, and none of English's.
    expect(work.description, id).toMatch(/\b(?:de|du|des|le|la|les|et|en|au|aux|un|une)\b/);
    expect(work.description, id).not.toMatch(/\b(?:the|and|of|with)\b/i);
    expect(work.englishTitle, id).toMatch(/\p{L}/u);
  });
});

describe("Old Hangul works", () => {
  /** What src/assets/fonts/old-hangul.woff2 covers, written beside it by scripts/fonts/old-hangul.py. */
  const font = JSON.parse(readFileSync(new URL("../assets/fonts/old-hangul.json", import.meta.url), "utf8")) as { characters: string };
  const covered = new Set(font.characters);
  const HANGUL = /[ᄀ-ᇿꥠ-꥿ힰ-퟿가-힣〮〯]/;

  it("are 한중록 and the three 15th-century works, of which 월인천강지곡 alone prints its Hanja small", () => {
    expect(CATALOG.filter((w) => w.oldHangul).map((w) => w.id).sort()).toEqual(["hanjungnok", "hunminjeongeum", "worincheongangjigok", "yongbieocheonga"]);
    expect(CATALOG.filter((w) => w.smallHan).map((w) => w.id)).toEqual(["worincheongangjigok"]);
  });

  it("have every syllable and jamo they use in their font (else rerun scripts/fonts/old-hangul.py)", () => {
    for (const work of CATALOG.filter((w) => w.oldHangul)) {
      const used = new Set(read(work.id).passages.flatMap(([, , text]) => [...text.normalize("NFC"), ...text.normalize("NFD")]));
      expect([...used].filter((ch) => HANGUL.test(ch) && !covered.has(ch)).join(""), work.id).toBe("");
    }
  });

  it("leave their Hanja to Noto Sans KR and Chrono Hanja: the font holds no Han character", () => {
    expect(font.characters.match(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u{20000}-\u{3ffff}]/gu) ?? []).toEqual([]);
  });
});

describe("Han characters", () => {
  /** The CJK blocks scripts/fonts/hanja.py covers. */
  const CJK = /[⺀-⿿\u3000-〿぀-ㄯ㆐-㏿㐀-䶿一-鿿豈-﫿︐-︟︰-﹏＀-￯\u{20000}-\u{3ffff}]/gu;

  /**
   * The two font stacks: Japanese works are set in Noto Sans JP and Chrono Kanji, so their kanji take Japanese forms,
   * and every other work in Noto Sans KR and Chrono Hanja. Each is a fontsource package's slices, then the fallback
   * scripts/fonts/hanja.py builds for what they lack.
   */
  const STACKS = [
    { works: "works not in Japanese", japanese: false, fonts: "Noto Sans KR or Chrono Hanja", slices: "noto-sans-kr", fallback: "hanja" },
    { works: "Japanese works", japanese: true, fonts: "Noto Sans JP or Chrono Kanji", slices: "noto-sans-jp", fallback: "kanji" },
  ];

  for (const { works, japanese, fonts, slices, fallback } of STACKS) {
    /** What the fallback covers, and what none of its sources has, written by scripts/fonts/hanja.py beside its CSS. */
    const meta = JSON.parse(readFileSync(new URL(`../assets/fonts/${fallback}.json`, import.meta.url), "utf8")) as { characters: Record<string, string>; missing: string };
    const known = new Set([...Object.values(meta.characters).join(""), ...meta.missing]);
    /** The code points the slices (@fontsource-variable/<slices>) list in their unicode-range. */
    const css = readFileSync(new URL(`../../node_modules/@fontsource-variable/${slices}/index.css`, import.meta.url), "utf8");
    const ranges = [...css.matchAll(/unicode-range: ([^;]+);/g)].flatMap(([, list]) => list.split(",").map((part) => part.trim().slice(2).split("-").map((hex) => parseInt(hex, 16))));
    // A set of code points, not a search of the ranges: a Japanese work uses up to some 4,000 distinct characters.
    const inSlices = new Set(ranges.flatMap(([lo, hi = lo]) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)));

    it(`in ${works} are all in ${fonts} (else rerun scripts/fonts/hanja.py)`, () => {
      for (const { id } of CATALOG.filter((w) => (w.language === "ja") === japanese)) {
        const work = read(id);
        const texts = [...work.books, ...work.sections.map(([, label]) => label), ...work.passages.map(([, , text]) => text)];
        // Gathered into a set first, so each distinct character is looked at once (the Japanese works run to some 11
        // million, nearly all of them CJK). Combining marks are drawn in their base letter's font, as hanja.py has it:
        // the Hangul tone marks 〮 〯 in the Old Hangul font, which the Old Hangul works' test checks.
        const used = new Set<string>();
        for (const text of texts) for (const ch of text.match(CJK) ?? []) used.add(ch);
        expect([...used].filter((ch) => !/\p{M}/u.test(ch) && !inSlices.has(ch.codePointAt(0)!) && !known.has(ch)).join(""), id).toBe("");
      }
    });

    it(`in ${works} all have a font: none is left to the system's fonts`, () => {
      expect([...meta.missing].filter((ch) => ch.match(CJK)).join("")).toBe("");
    });
  }
});

describe("third wave: memoirs, letters, documents and more", () => {
  const labels = (id: string) => read(id).sections.map(([, label]) => label);

  it("opens on the narrative and closes on the true last line", () => {
    const edges: Record<string, [RegExp, RegExp]> = {
      "count-of-monte-cristo": [/^On the 24th of February, 1815/, /Wait and hope/],
      "a-christmas-carol": [/^MARLEY was dead: to begin with\./, /God bless Us, Every One!$/],
      "picture-of-dorian-gray": [/^The studio was filled with the rich odour of roses/, /recognized who it was\.$/],
      "jane-eyre": [/^There was no possibility of taking a walk that day\./, /even so come, Lord Jesus!’”$/],
      "hunchback-of-notre-dame": [/^Three hundred and forty-eight years/, /he fell to dust\.$/],
      "the-metamorphosis": [/^One morning, when Gregor Samsa woke from troubled dreams/, /stretch out her young body\.$/],
      "huckleberry-finn": [/^You don’t know about me without you have read a book/, /I been there before\.$/],
      "peter-rabbit": [/^Once upon a time there were four little Rabbits/, /blackberries for supper\.$/],
      "three-little-pigs": [/^Once upon a time when pigs spoke rhyme/, /lived happy ever afterwards\.$/],
      "oedipus-trilogy": [/^OEDIPUS\. My children, latest born to Cadmus old,/, /Wisdom brings to age at last\.$/],
      "franklin-autobiography": [/^Twyford, at the Bishop of St\. Asaph's, 1771\. Dear son:/, /never put in execution/],
      "helen-keller-story": [/^It is with a kind of fear that I begin to write the history of my life\./, /shadow cast by my deprivation\.$/],
      "darwin-autobiography": [/^A German Editor having written to me/, /on some important points\.$/],
      "marco-polo": [/^It came to pass in the year of Christ 1260/, /Thanks be to God! Amen! Amen!$/],
      "mozart-letters": [/^I beg you will pardon the liberty I take/, /Adieu!$/],
      "lincoln-douglas-debates": [/^MY FELLOW-CITIZENS:—When a man hears himself somewhat misrepresented/, /in the nation as Douglas, after all!$/],
      titanic: [/^The history of the R\.M\.S\. Titanic/, /Mourn not for Adonais\."$/],
      "nuremberg-trial": [/^The identity and membership of the groups/, /Martin Bormann.*to death by hanging\.”$/],
      "911-commission-report": [/^Tuesday, September 11, 2001, dawned temperate/, /we will participate vigorously in that debate\.$/],
      "art-of-war": [/^Sun Tzŭ said: The art of war is of vital importance to the State\./, /depends an army’s ability to move\.$/],
      "communist-manifesto": [/^A spectre is haunting Europe/, /WORKING MEN OF ALL COUNTRIES, UNITE!$/],
    };
    for (const [id, [first, last]] of Object.entries(edges)) {
      const work = read(id);
      expect(work.passages[0][2], `${id} first`).toMatch(first);
      expect(work.passages.at(-1)![2], `${id} last`).toMatch(last);
    }
  });

  it("The Oedipus Trilogy holds all three plays in order", () => {
    expect(read("oedipus-trilogy").books).toEqual(["Oedipus the King", "Oedipus at Colonus", "Antigone"]);
    expect(new Set(read("oedipus-trilogy").sections.map(([book]) => book))).toEqual(new Set([0, 1, 2]));
  });

  it("The Lincoln–Douglas Debates span all seven debates, Ottawa to Alton", () => {
    const debates = [...new Set(labels("lincoln-douglas-debates").map((l) => l.split(" · ")[0]))];
    expect(debates).toEqual([
      "First Debate (Ottawa)", "Second Debate (Freeport)", "Third Debate (Jonesboro)", "Fourth Debate (Charleston)",
      "Fifth Debate (Galesburgh)", "Sixth Debate (Quincy)", "Seventh Debate (Alton)",
    ]);
  });

  it("The Nuremberg Trial runs Indictment → Proceedings → Judgment, with dates kept off the cards", () => {
    const work = read("nuremberg-trial");
    expect(work.books).toEqual([
      "Indictment", "Opening Proceedings (Nov 14–30, 1945)", "Prosecution Case (Dec 1–14, 1945)",
      "Prosecution Case (Dec 17, 1945–Jan 8, 1946)", "Judgment & Sentences",
    ]);
    const all = labels("nuremberg-trial");
    expect(all[0]).toBe("Indictment · Preamble");
    expect(all).toContain("Day 1 · Morning Session");
    expect(all).toContain("Day 29 · Afternoon Session");
    expect(all).toContain("Judgment · Göring · Conclusion");
    expect(all.at(-1)).toBe("Judgment · Sentences");
    const datelines = work.passages.filter(([, , text]) => /^[A-Z][a-z]+day, \d{1,2} [A-Z][a-z]+ 194\d$/.test(text));
    expect(datelines).toHaveLength(0);
  });

  it("The 9/11 Commission Report spans Chapters 1 through 13 with numbered sections", () => {
    const chapters = [...new Set(labels("911-commission-report").map((l) => /^Chapter (\d+)/.exec(l)?.[1]))];
    expect(chapters).toEqual(Array.from({ length: 13 }, (_, i) => String(i + 1)));
    expect(labels("911-commission-report")).toContain("Chapter 1 · 1.1 Inside the Four Flights");
    expect(labels("911-commission-report")).toContain("Chapter 8 · 8.1 The Summer of Threat");
  });

  it("Mozart's letters keep their datelines in the citation, not on the card", () => {
    const work = read("mozart-letters");
    expect(labels("mozart-letters")).toContain("Letter 2 · Verona, Jan. 1770");
    expect(work.passages.some(([, , text]) => /^Verona, Jan\. 1770\.?$/.test(text))).toBe(false);
  });

  it("The Art of War keeps verse numbers out of the card text", () => {
    const work = read("art-of-war");
    expect(work.passages[0][3]).toMatch(/^§1/);
    expect(work.passages.some(([, , text]) => /^\d+\.\s/.test(text))).toBe(false);
    expect(labels("art-of-war").at(-1)).toBe("Chapter XIII · The Use of Spies · ");
  });

  it("Marco Polo keeps the Prologue and all four books but none of Yule's notes", () => {
    const all = labels("marco-polo");
    expect(all[0]).toBe("Prologue · Chapter I");
    for (const book of ["I", "II", "III", "IV"]) expect(all.some((l) => l.startsWith(`Book ${book} · `))).toBe(true);
    expect(all.at(-1)).toBe("Conclusion");
  });

  it("KJV passages end on complete sentences (≥ 99%)", () => {
    const passages = read("kjv-bible").passages;
    const incomplete = passages.filter(([, , text]) => !/[.!?]['"’”)\]]*$/.test(text.trim()));
    expect(incomplete.length / unitCountOf("kjv-bible")).toBeLessThan(0.01);
  });
});

describe("sixth wave: famous works", () => {
  it("opens on the narrative and closes on the true last line", () => {
    const edges: Record<string, [RegExp, RegExp]> = {
      macbeth: [/^FIRST WITCH\. When shall we three meet again\?/, /Whom we invite to see us crown’d at Scone\.$/],
      othello: [/^RODERIGO\. Tush, never tell me/, /This heavy act with heavy heart relate\.$/],
      "king-lear": [/^KENT\. I thought the King had more affected the Duke of Albany than Cornwall\./, /Shall never see so much, nor live so long\.$/],
      "little-red-riding-hood": [/^Once upon a time there was a dear little girl/, /no one ever did anything to harm her again\.$/],
      "sleeping-beauty": [/^A king and queen once upon a time reigned in a country a great way off/, /they lived happily together all their lives long\.$/],
      rapunzel: [/^There were once a man and a woman who had long in vain wished for a child\./, /happy and contented\.$/],
      rumpelstiltskin: [/^By the side of a wood, in a country a long way off/, /a merry feast, Mr RUMPLESTILTSKIN!’$/],
      "frog-prince": [/^One fine evening a young princess put on her bonnet and clogs/, /there they lived happily a great many years\.$/],
      "bremen-town-musicians": [/^An honest farmer had once an ass/, /at this very day\.$/],
      "little-mermaid": [/^FAR out in the ocean, where the water is as blue as the prettiest cornflower/, /for every tear a day is added to our time of trial\."$/],
      "ugly-duckling": [/^IT was so beautiful in the country\./, /while I was the despised ugly duckling\."$/],
      "emperors-new-clothes": [/^MANY years ago there was an emperor who was so fond of new clothes/, /held up the train that was not there at all\.$/],
      "little-match-girl": [/^Most terribly cold it was; it snowed/, /entered on the joys of a new year\.$/],
      thumbelina: [/^Once upon a time, a beggar woman went to the house of a poor peasant/, /from the swallow, therefore, have we this history\.$/],
      "puss-in-boots": [/^Once upon a time there was a miller who left no more riches to the three sons/, /never ran after mice any more except for his diversion\.$/],
      bluebeard: [/^Once upon a time there was a man who had fine houses, both in town and country/, /the sorry time she had passed with Blue Beard\.$/],
      "aesops-fables": [/^A LION was awakened from sleep by a Mouse running over his face\./, /none but those who work are entitled to eat\?”$/],
      "arabian-nights": [/^In the chronicles of the ancient dynasty of the Sassanidae/, /were rich to the end of their lives\.$/],
      "jungle-book": [/^Now Rann the Kite brings home the night\n/, /Pack and harness, pad and load!$/],
      "tom-sawyer": [/^“Tom!” No answer\. “TOM!” No answer\./, /any of that part of their lives at present\.$/],
      "winnie-the-pooh": [/^If you happen to have read another book about Christopher Robin/, /a little boy and his Bear will always be playing\.$/],
      "anne-of-green-gables": [/^MRS\. Rachel Lynde lived just where the Avonlea main road dipped down/, /all’s right with the world,’” whispered Anne softly\.$/],
      "little-women": [/^"Christmas won't be Christmas without any presents," grumbled Jo/, /I never can wish you a greater happiness than this!"$/],
      "the-secret-garden": [/^When Mary Lennox was sent to Misselthwaite Manor/, /as any boy in Yorkshire—Master Colin!$/],
      "a-little-princess": [/^Once on a dark winter's day, when the yellow fog hung so thick/, /got into the carriage and drove away\.$/],
      "daddy-long-legs": [/^The first Wednesday in every month was a Perfectly Awful Day/, /Isn't it funny that I know how\?$/],
      bambi: [/^He came into the world in the middle of the thicket/, /He went on, and vanished in the forest\.$/],
      "don-quixote": [/^In a village of La Mancha, the name of which I have no desire to call to mind/, /doubtless doomed to fall for ever\. Farewell\.”$/],
      "anna-karenina": [/^Happy families are all alike; every unhappy family is unhappy in its own way\./, /which I have the power to put into it\.”$/],
      "brothers-karamazov": [/^Alexey Fyodorovitch Karamazov was the third son of Fyodor Pavlovitch Karamazov/, /“Hurrah for Karamazov!”$/],
      iliad: [/^Sing, O goddess, the anger of Achilles son of Peleus/, /the funeral of Hector tamer of horses\.$/],
      "divine-comedy": [/^Midway upon the journey of our life\nI found myself within a forest dark,/, /The Love which moves the sun and the other stars\.$/],
      "oliver-twist": [/^Among other public buildings in a certain town/, /she was weak and erring\.$/],
      "great-expectations": [/^My father’s family name being Pirrip, and my Christian name Philip/, /I saw no shadow of another parting from her\.$/],
      "wuthering-heights": [/^1801—I have just returned from a visit to my landlord/, /unquiet slumbers for the sleepers in that quiet earth\.$/],
      "the-time-machine": [/^The Time Traveller \(for so it will be convenient to speak of him\)/, /a mutual tenderness still lived on in the heart of man\.$/],
      "the-war-of-the-worlds": [/^No one would have believed in the last years of the nineteenth century/, /that she has counted me, among the dead\.$/],
      "a-farewell-to-arms": [/^In the late summer of that year we lived in a house in a village/, /walked back to the hotel in the rain\.$/],
      "origin-of-species": [/^When on board H\.M\.S\. ‘Beagle,’ as naturalist/, /have been, and are being, evolved\.$/],
      "the-prince": [/^Those who strive to obtain the good graces of a prince/, /Negli italici cuor non e ancor morto\.$/],
      "us-founding-documents": [/^When in the Course of human events/, /until an election of Representatives shall have intervened\.$/],
    };
    expect(Object.keys(edges).sort()).toEqual([...SIXTH_WAVE].sort());
    for (const [id, [first, last]] of Object.entries(edges)) {
      const work = read(id);
      expect(work.passages[0][2], `${id} first`).toMatch(first);
      expect(work.passages.at(-1)![2], `${id} last`).toMatch(last);
    }
  });
});

describe("Bibles", () => {
  const cite = (work: CompactWork, p: CompactWork["passages"][number]) => `${work.sections[p[0]][1]}${p[3] ?? ""}`;
  const find = (work: CompactWork, chapter: string, verse: number) =>
    work.passages.find((p) => {
      if (work.sections[p[0]][1] !== chapter || !p[3]) return false;
      const [from, to = from] = p[3].split("–").map(Number);
      return from <= verse && verse <= to;
    });

  it("KJV keeps every verse, including ones the source breaks across paragraphs", () => {
    const kjv = read("kjv-bible");
    expect(find(kjv, "Joshua 15:", 6)?.[2]).toContain("And the border went up to Bethhogla");
    expect(find(kjv, "Joshua 15:", 5)?.[2]).toContain("And their border in the north quarter");
  });

  it("BSB: all 66 books in modern English with standard verse numbers", () => {
    const bsb = read("bsb-bible");
    expect(bsb.books).toHaveLength(66);
    expect([bsb.books[0], bsb.books[18], bsb.books[65]]).toEqual(["Genesis", "Psalms", "Revelation"]);
    expect(cite(bsb, bsb.passages[0]).startsWith("Genesis 1:1")).toBe(true);
    expect(bsb.passages[0][2].startsWith("In the beginning God created the heavens and the earth.")).toBe(true);
    expect(cite(bsb, bsb.passages.at(-1)!).startsWith("Revelation 22:")).toBe(true);
    expect(find(bsb, "John 3:", 16)?.[2]).toContain("For God so loved the world that He gave His one and only Son");
    // Matthew 17:21 is omitted, so verse 22 keeps its number.
    expect(find(bsb, "Matthew 17:", 22)?.[2]).toContain("When they gathered together in Galilee");
    expect(find(bsb, "Matthew 17:", 21)).toBeUndefined();
  });

  it("BSB passages have curly, balanced quotation marks and no source artifacts", () => {
    const texts = read("bsb-bible").passages.map(([, , t]) => t);
    expect(texts.filter((t) => /["[\]א-ת]/.test(t))).toEqual([]);
    expect(texts.filter((t) => (t.match(/“/g) ?? []).length !== (t.match(/”/g) ?? []).length)).toEqual([]);
  });
});

describe("letters", () => {
  it("Dracula keeps letters' sign-offs and signatures, without the italic document headings", () => {
    const texts = read("dracula").passages.map(([, , t]) => t);
    expect(texts.some((t) => t.includes("In haste” “Yours ever,” “JOHN SEWARD.”"))).toBe(true);
    expect(texts.filter((t) => /Dr\. Seward’s Diary\.|^Letter,? (from )?\w/.test(t))).toEqual([]);
  });
});

describe("no verbatim repeats", () => {
  const key = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  it.each(CATALOG.map((w) => w.id))("%s: every passage's text is unique within the work", (id) => {
    const seen = new Set<string>();
    const repeats = read(id).passages.filter(([, , text]) => seen.size === seen.add(key(text)).size);
    // Some word-for-word repeats are too long to merge into a card; they stay readable and are never
    // dealt. BSB: parallels (1 Kings 8 / 2 Chronicles 6, 2 Kings 19 / Isaiah 37). State of the
    // Union: Andrew Johnson sent whole paragraphs of 1867 again in 1868. PEPs: PEP 13 restates
    // PEP 8016's governance rules.
    const allowed: Record<string, number> = { "bsb-bible": 3, "state-of-the-union": 19, "python-peps": 6 };
    expect(repeats.length, repeats.map(([, , t]) => t.slice(0, 60)).join(" | ")).toBeLessThanOrEqual(allowed[id] ?? 0);
  });

  it("Book of Mormon: fifteen books from 1 Nephi 1:1 to Moroni 10:34", () => {
    const work = read("book-of-mormon");
    expect(work.books).toEqual(["1 Nephi", "2 Nephi", "Jacob", "Enos", "Jarom", "Omni", "Words of Mormon", "Mosiah", "Alma", "Helaman", "3 Nephi", "4 Nephi", "Mormon", "Ether", "Moroni"]);
    const passages = decodeWork(work, true);
    expect(passages[0].chapterOrSection).toMatch(/^1 Nephi 1:1(–\d+)?$/);
    expect(passages[0].text).toMatch(/^I, Nephi, having been born of goodly parents/);
    expect(passages.at(-1)!.chapterOrSection).toMatch(/^Moroni 10:(\d+–)?34$/);
  });

  it("Apollo 11: the crew by name, from launch to splashdown", () => {
    const work = read("apollo-11");
    const text = work.passages.map(([, , t]) => t).join("\n");
    // On the Moon the crew speak under the call signs EAGLE and TRANQ.
    expect(text).toMatch(/ARMSTRONG\. Houston, Tranquility Base here\.\s+(ARMSTRONG\. )?The Eagle has landed\./);
    expect(text).toContain("ARMSTRONG. That's one small step for man, one giant leap for mankind.");
    expect(text).not.toMatch(/^(CDR|LMP|CMP|CC)\. /m);
    expect(work.sections[0][1]).toBe("Day 1 · Launch");
    expect(work.sections.at(-1)![1]).toMatch(/Splashdown$/);
  });

  it("State of the Union: 222 addresses, Washington 1790 to George W. Bush 2008", () => {
    const work = read("state-of-the-union");
    expect(work.sections).toHaveLength(222);
    expect(work.books[0]).toBe("George Washington");
    expect(work.books).toContain("Grover Cleveland (second term)");
    expect(work.books.at(-1)).toBe("George W. Bush");
    expect(work.sections.at(-1)![1]).toBe("January 28, 2008");
  });

  it("Supreme Court: 24 cases in order, every opinion labelled by its author", () => {
    const work = read("supreme-court");
    expect(work.books).toHaveLength(24);
    expect(work.books[0]).toBe("Marbury v. Madison (1803)");
    expect(work.books.at(-1)).toBe("Citizens United v. FEC (2010)");
    const labels = work.sections.map(([, label]) => label);
    expect(labels).toContain("Dissent (Harlan)");
    for (const label of labels) expect(label).toMatch(/^(Opinion of the Court|Per Curiam Opinion|Concurrence|Dissent|Concurring in Part, Dissenting in Part)\b/);
    const text = work.passages.map(([, , t]) => t).join(" ");
    expect(text).toContain("It is emphatically the province and duty of the judicial department to say what the law is.");
    expect(text).toContain("Separate educational facilities are inherently unequal.");
    expect(text).not.toMatch(/delivered the opinion of the Court\./);
  });

  it("PEPs: the public-domain PEPs, with short code examples kept whole", () => {
    const work = read("python-peps");
    expect(work.books[0]).toBe("PEP 1 — PEP Purpose and Guidelines");
    expect(work.books).toContain("PEP 8 — Style Guide for Python Code");
    expect(work.books.some((b) => b.startsWith("PEP 333 "))).toBe(false);
    const zen = work.passages.filter(([s]) => work.books[work.sections[s][0]] === "PEP 20 — The Zen of Python").map(([, , t]) => t).join(" ");
    expect(zen).toContain("Beautiful is better than ugly.");
    const texts = work.passages.map(([, , t]) => t);
    // Outside code blocks, no doctest or signature line is left over.
    expect(texts.map(withoutCode).join("\n")).not.toMatch(/^(>>>|def \w+\(|class \w+\()/m);
    // Code blocks are fenced in pairs, fit on a card, and never open a passage; code spans pair up on every line.
    const blocks = texts.flatMap((t) => t.match(CODE_BLOCKS) ?? []);
    expect(blocks.length).toBeGreaterThan(1000);
    for (const block of blocks) expect(block.split("\n").length - 3).toBeLessThanOrEqual(12);
    for (const t of texts) {
      expect(t.replace(CODE_BLOCKS, "").match(/```/g), t.slice(0, 80)).toBeNull();
      expect(t.startsWith("\n```"), t.slice(0, 80)).toBe(false);
      for (const line of t.replace(CODE_BLOCKS, "").split("\n")) expect((line.match(/`/g) ?? []).length % 2, line.slice(0, 80)).toBe(0);
    }
    expect(texts.some((t) => t.includes("\n```\n>>> "))).toBe(true); // doctests are code too
    expect(texts.filter((t) => /`[^`\n]+`/.test(t.replace(CODE_BLOCKS, ""))).length).toBeGreaterThan(5000);
  });

  it("Nuremberg leaves out Day 1's re-reading of the Indictment", () => {
    const work = read("nuremberg-trial");
    const day1 = work.passages.filter(([s]) => /^Day 1 · /.test(work.sections[s][1])).map(([, , t]) => t).join(" ");
    expect(day1).not.toContain("They transformed the several states, provinces, and municipalities");
    expect(work.passages.some(([, , t]) => t.includes("They transformed the several states, provinces, and municipalities"))).toBe(true);
  });
});

describe("no cut-off sentences across the catalog", () => {
  // Ends a sentence (or a broken-off speech / stage direction), or a clause (; :) where a single
  // sentence is longer than a card, in Latin or full-width (CJK) punctuation; closing marks may follow,
  // such as the ） of a classical Chinese note after its sentence ("…郡。（良州一作梁州。）"). Letter
  // sign-offs ("Yours ever,”") are complete as written, a Japanese passage may end with a closing 」 or 』
  // (「そうか」), and a Spanish one with a closing » («¡Vamos!»): endsComplete in scripts/lib/corpus-rules.mjs, by
  // each passage's language, as check-book has it.
  const PLAYS = new Set(["hamlet", "romeo-and-juliet", "macbeth", "othello", "king-lear", "oedipus-trilogy"]);
  /**
   * Poems end lines (and so passages) wherever the poet does, punctuated or not: 월인천강지곡's songs, one 其 to a
   * passage, end unpunctuated as printed.
   */
  const POEMS = new Set(["colonial-era-poems", "worincheongangjigok"]);
  /**
   * Spanish works that end more of their passages inside a sentence than the 0.5% the rest may, as a share of their
   * passages as cut, nearly all where groupCut (scripts/works/es/_long-sentences.mjs) cuts a sentence longer than a
   * card at a comma because no semicolon or colon will do. A comma ends a Spanish passage only on a letter's closing
   * line (endsComplete), so every such cut counts here.
   */
  const CUT_LIMITS_ES: Record<string, number> = {
    // A dozen of the law's sentences run past a card with no semicolon or colon to cut at, and four of the Exposición
    // de motivos' (its module's CUT_LIMIT says which): 21 of 2,078 passages (1.01%).
    "ley-de-enjuiciamiento-criminal": LECRIM_CUT_LIMIT,
    // Cortés writes to the Emperor in periods that run on through commas, clause after clause: 62 of the letters'
    // passages are cut at a comma in a sentence longer than a card, and three more end where the print does,
    // without a stop: 65 of 2,295 (2.83%).
    "cartas-de-relacion": 0.03,
    // Las Casas' extract runs the Admiral's days, and his words quoted in «», on in long sentences: 9 of 954
    // passages (0.94%).
    "diario-de-a-bordo": 0.01,
    // Bernal Díaz's sentences run on clause after clause through his battles: 74 of 4,816 (1.54%).
    "historia-verdadera-de-la-conquista": 0.016,
    // Martí's sentences run on through commas and dashes, over Homer's battles, the Indian ruins and the theatre of
    // Annam (one of 2,300 characters): 10 of 1,246 (0.80%).
    "la-edad-de-oro": 0.01,
    // A speech in verse longer than a card is cut where a line ends, on a comma once in each play (Clotaldo's, the
    // Comendador's), and the transcriptions end three speeches without a stop (Estrella's on a comma, Rosaura's and
    // Frondoso's on none): 3 of La vida es sueño's 401 passages (0.75%), 2 of Fuenteovejuna's 375 (0.53%).
    "la-vida-es-sueno": 0.008,
    fuenteovejuna: 0.006,
    // Sor Juana's letter ends on her signature, which has no mark, and one of its sentences is cut at a comma: 2 of
    // 323 (0.62%).
    "respuesta-a-sor-filotea": 0.007,
  };

  it.each(CATALOG.map((w) => w.id))("%s: passages end on a sentence or clause boundary", (id) => {
    const work = read(id);
    const meta = CATALOG.find((w) => w.id === id)!;
    /** A passage's language: its book's (a 漢文 book in a Korean work), else the work's. */
    const languageOf = (section: number) => meta.bookLanguages?.[work.sections[section][0]] ?? meta.language;
    // Some works end their passages by their own rule (OWN_ENDINGS).
    const complete: (text: string, language: string) => boolean = OWN_ENDINGS[id] ? (text) => OWN_ENDINGS[id].test(text) : endsComplete;
    // A passage may end with a code block ("Don't do this:" [code]).
    const cut = work.passages.map(([section, , text]) => [withoutCode(text).trim(), languageOf(section)] as const).filter(([text, language]) => !complete(text, language)).map(([text]) => text);
    // Plays and the KJV allow a phrase break (comma) inside sentences longer than a card. The 1961
    // Korean Bible runs one sentence over many verses: 142 of its sentences are longer than a card,
    // which takes at least 152 cuts (1.05%); the build makes 170 (1.17%). 福翁自伝 runs clause after
    // clause together as Fukuzawa talks: 30 of its sentences are longer than a card (up to 1,037
    // characters), and their 34 cuts at a comma, with two lead-ins, end 2.2% of its passages
    // mid-sentence, under the limit its module gives (CUT_LIMIT). 源氏物語's translation also runs a
    // character's thoughts on clause after clause: the cuts at a comma in its sentences longer than a
    // card, with a few lead-ins whose speech did not fit and the tanka it sets without a mark, end 56 of
    // its 8,733 passages as cut mid-sentence (0.64%), under its own module's limit too. Some Spanish works cut more
    // of their long sentences at a comma than the rest may (CUT_LIMITS_ES), and so do five German plays, whose prints
    // also end a few speeches, directions or a dedication without a stop, fourteen German prose works, Heine's
    // Wintermärchen, Luther's Septembertestament, the German statutes and the Bundesverfassungsgericht's decisions
    // (CUT_LIMITS_DE), and Froissart's Chroniques, Proust's À la recherche du temps perdu, Descartes's Discours, the
    // Chants de Maldoror, Le Malade imaginaire, the French codes and court decisions (CUT_LIMITS_FR).
    const limit = POEMS.has(id) ? 1 : PLAYS.has(id) ? 0.03 : id === "kjv-bible" ? 0.002 : id === "krv-bible" ? 0.015 : id === "fukuo-jiden" ? FUKUO_JIDEN_CUT_LIMIT : id === "genji-monogatari" ? GENJI_MONOGATARI_CUT_LIMIT : (CUT_LIMITS_ES[id] ?? CUT_LIMITS_DE[id] ?? CUT_LIMITS_FR[id] ?? 0.005);
    const share = cut.length / unitCountOf(id);
    expect(share, cut.slice(0, 3).map((t) => t.slice(-60)).join(" | ")).toBeLessThanOrEqual(limit);
  });

  it.each(CATALOG.map((w) => w.id))("%s: passages do not start mid-sentence", (id) => {
    const passages = read(id).passages;
    // An item of a lettered list opens with its letter (a Spanish statute's "b) Que lo acepten…", four in the Soviet
    // dissent at Nuremberg), as a Korean statute's opens with its number: it starts a line of the text, not the
    // middle of a sentence. German law numbers the deeper levels of an outline with the letter doubled or tripled
    // ("aa) Der Antragsteller…", "ccc) Auch wenn…": the Bundesverfassungsgericht's Gründe).
    const lower = passages.filter(([, , text]) => /^[\p{Ll}]/u.test(text) && !/^[’'](?:tis|twas|twill)\b/i.test(text) && !/^(\p{Ll})\1{0,2}\) /u.test(text));
    const limits: Record<string, number> = {
      // PEP sentences may open with a name in lower case ("zip() returns …", "reStructuredText uses …").
      "python-peps": 0.01,
      // The Model Spec's list items carry on their lead-in's sentence in lower case, and two lists are
      // longer than a card ("ask for direct confirmation when …"; 2 of 490 passages).
      "openai-model-spec": 0.01,
      // 354 of Ormsby's sentences are longer than a card, about 13% of the text: cut at their clauses
      // rather than left out, they open 114 of 6,839 passages in lower case (1.7%).
      "don-quixote": 0.02,
      // Works that cut a few sentences longer than a card at a clause rather than leave them out, as many
      // as their size allows: the Origin 12 of 3,230 passages (0.37%), The Prince 2 of 599 (0.33%), the
      // Federalist Papers and the founding documents' legal sentences 17 of 4,470 (0.38%).
      "origin-of-species": 0.005,
      "the-prince": 0.005,
      "us-founding-documents": 0.005,
      // Spanish works whose sentences longer than a card groupCut (scripts/works/es/_long-sentences.mjs) cuts at
      // their clauses, after a semicolon or colon (or a comma where neither serves), so the next passage opens on the
      // clause in lower case; each limit is a little over its share as cut.
      // Cervantes', Juan Manuel's and Las Casas' long periods: 101 of the Quijote's 6,681 passages (1.5%), 32 of El
      // conde Lucanor's 1,451 (2.2%), 3 of Rinconete y Cortadillo's 267 (1.1%), 11 of the Diario's 954 (1.2%).
      "don-quijote": 0.02,
      "el-conde-lucanor": 0.025,
      "rinconete-y-cortadillo": 0.015,
      "diario-de-a-bordo": 0.012,
      // Sor Juana's long periods run on through semicolons: 9 of 323 (2.8%).
      "respuesta-a-sor-filotea": 0.03,
      // Bolívar's and Sarmiento's periods: 4 of 606 (0.66%), 19 of 2,016 (0.94%).
      bolivar: 0.007,
      facundo: 0.01,
      // Darío's, Pardo Bazán's and Valera's descriptions, which run on through semicolons: 3 of Azul's 613 (0.49%),
      // 10 of Los pazos de Ulloa's 1,944 (0.51%), 7 of Pepita Jiménez's 1,226 (0.57%).
      azul: 0.005,
      "los-pazos-de-ulloa": 0.006,
      "pepita-jimenez": 0.006,
      // Martí tells the children of Homer, the Indian ruins and the Annamese theatre in sentences of many clauses,
      // which run on after a colon in lower case as Spanish writes it: 39 of La Edad de Oro's 1,246 (3.1%).
      "la-edad-de-oro": 0.035,
      // Alarcón's, Santa Teresa's and Bécquer's long periods: 7 of El sombrero de tres picos' 666 (1.05%), 13 of the
      // Libro de la vida's 2,073 (0.63%), 23 of the Leyendas' 1,831 (1.26%).
      "el-sombrero-de-tres-picos": 0.012,
      "libro-de-la-vida": 0.007,
      "leyendas-becquer": 0.015,
      // The law's cuts at a comma (CUT_LIMIT in its module) open the next passage in lower case too, and so do the
      // clauses of the Exposición de motivos' long sentences: 31 of its 2,078 passages (1.49%), 15 of them in the
      // Exposición, besides the items of its lists (START_LIMIT in its module).
      "ley-de-enjuiciamiento-criminal": LECRIM_START_LIMIT,
      // Cabeza de Vaca joins his sentences with "i" after a semicolon or colon, so 86 of Naufragios' 565 passages
      // (15%) open on one; and Bernal Díaz runs his on, chapter after chapter, through "; y" and "; é", so that the
      // clauses groupCut cuts his long sentences at open 1,633 of the Historia verdadera's 4,816 (33.9%). Cortés runs
      // his clauses on through "; y" and "; é" in the same way, so they open 555 of the Cartas de relación's 2,295
      // (24.2%).
      naufragios: 0.16,
      "historia-verdadera-de-la-conquista": 0.35,
      "cartas-de-relacion": 0.25,
      // French works whose sentences longer than a card groupCut (scripts/lib/sources/long-sentences.mjs) cuts at their
      // clauses, as it cuts the Spanish ones, so the next passage opens on the clause in lower case; each limit is a
      // little over its share as cut. Huysmans runs des Esseintes' reviews of his Latin and modern authors, his
      // perfumes and his books on through semicolons: 71 of À rebours' 1,414 passages (5.0%).
      "a-rebours": 0.055,
      // Hugo's descriptions run on through semicolons and commas, of Paris above all (16 of the cuts fall in "Paris à
      // vol d'oiseau"), of the Channel Islands, the sea and England: 32 of Notre-Dame de Paris' 4,417 (0.72%), 38 of
      // Les Travailleurs de la mer's 3,880 (0.98%), 30 of L'Homme qui rit's 5,464 (0.55%); and the Préface of Le
      // Dernier Jour d'un condamné pleads in periods of the same kind: 4 of its 877 (0.46%).
      "notre-dame-de-paris": 0.008,
      "les-travailleurs-de-la-mer": 0.011,
      "l-homme-qui-rit": 0.006,
      "le-dernier-jour-d-un-condamne": 0.005,
      // Les Misérables runs its periods on in the same way, through semicolons, colons and commas: 99 of its 13,453
      // (0.74%), as its module gives it (START_LIMIT).
      "les-miserables-fr": LES_MISERABLES_FR_START_LIMIT,
      // Dumas describes a room, a face or a carnival and runs a narration on through semicolons and colons, item after
      // item: 50 of Le Comte de Monte-Cristo's 12,658 (0.40%), 10 of La Tulipe noire's 1,928 (0.52%).
      "le-comte-de-monte-cristo": 0.005,
      "la-tulipe-noire": 0.006,
      // Aronnax lists the shells of the Nautilus's collection and the fishes it passes in sentences of many commas: 22
      // of Vingt mille lieues sous les mers' 3,784 (0.58%).
      "vingt-mille-lieues-sous-les-mers": 0.007,
      // Godeschal's dictated requête is one sentence of some 1,100 characters with no semicolon or colon, cut twice at
      // a comma: 2 of Le Colonel Chabert's 583 (0.34%).
      "le-colonel-chabert": 0.004,
      // The long periods of the 17th and 18th centuries, which run on through semicolons and colons: the reports of
      // the court and the tourney's rules in La Princesse de Clèves, 12 of 1,293 (0.93%); Suzanne's memoir in La
      // Religieuse, 11 of 1,430 (0.77%); the Rêveries, 9 of 838 (1.07%); and Lavoisier's reasoning in the Traité
      // élémentaire de chimie, 17 of 2,209 (0.77%).
      "la-princesse-de-cleves": 0.01,
      "la-religieuse": 0.008,
      "les-reveries-du-promeneur-solitaire": 0.011,
      "traite-elementaire-de-chimie": 0.008,
      // Tocqueville's arguments run on through semicolons: 17 of L'Ancien Régime et la Révolution's 1,729 (0.98%).
      "l-ancien-regime-et-la-revolution": 0.01,
      // The Goncourts' portraits and scenes run on through semicolons, colons and commas, and one entry the print dates
      // "mars" alone: 56 of their Journal's 15,736 (0.36%).
      "journal-des-goncourt": 0.004,
      // Montaigne's periods run on through colons and semicolons ("et", "mais", "car"), and Froissart's through commas
      // where he lists the knights of a host, each limit as its module gives it (START_LIMIT): 81 of the Essais' 9,154
      // (0.88%), 76 of the Chroniques' 10,389 (0.73%).
      "essais-montaigne": ESSAIS_START_LIMIT,
      "chroniques-froissart": CHRONIQUES_START_LIMIT,
      // German works whose periods longer than a card are cut at their clauses in the same way, mostly after a
      // semicolon or colon: Goethe's in Dichtung und Wahrheit, 28 of 5,289 (0.53%); Stifter's descriptions in Bunte
      // Steine, 15 of 2,274 (0.66%), and in Der Nachsommer, 17 of 5,562 (0.31%); Storm's dike-building in Der
      // Schimmelreiter, 8 of 921 (0.87%); Büchner's in Lenz, 2 of 196 (1.02%); Jean Paul's, cut also at a comma or a
      // dash where no ; or : will do, in Flegeljahre, 40 of 3,502 (1.14%). Werther's four, with two of the dated lines
      // of the letters in the editor's account ("am 20. Dec.", "nach eilfe."): 6 of 862 (0.70%).
      "dichtung-und-wahrheit": 0.006,
      "bunte-steine": 0.007,
      "der-nachsommer": 0.0035,
      "der-schimmelreiter": 0.009,
      lenz: 0.011,
      flegeljahre: 0.012,
      "die-leiden-des-jungen-werthers": 0.008,
      // The 1669 Simplicissimus runs its periods on for half a page through semicolons, colons and virgules, so that
      // the clauses its long sentences are cut at (and its passages longer than 600 characters, LONGEST in its module)
      // open 740 of its 3,211 passages (23.0%), as Bernal Díaz's do above.
      simplicissimus: 0.24,
      // The 1515 Ulenspiegel's clauses after a virgule, and a few the print opens in lower case after a stop: 21 of its
      // 1,022 (2.05%), as its module gives it (START_LIMIT).
      ulenspiegel: ULENSPIEGEL_START_LIMIT,
      // Luther's clauses after a cut at a virgule in the Septembertestament, which open as the print writes them, most
      // often on "vnd", and three lines of Luke's genealogy ("der war eyn son Johanna."): 122 of its 3,223 (3.79%), as
      // its module gives it (START_LIMIT).
      septembertestament: START_LIMITS.septembertestament,
      // Kant's periods, cut after a semicolon or a colon, or a comma where neither serves: 123 of the Kritik der reinen
      // Vernunft's 3,851 (3.19%).
      "kritik-der-reinen-vernunft": 0.035,
      // Bismarck's periods, cut at their clauses, and one that runs on after the lines of Hamlet it quotes: 31 of
      // Gedanken und Erinnerungen's 4,443 (0.70%).
      "gedanken-und-erinnerungen": 0.008,
      // Kafka's periods, cut at a semicolon or a comma: 7 of Das Schloß's 1,717 (0.41%), and 8 of Ein Hungerkünstler's
      // 294 (2.72%), six of them in the title story.
      "das-schloss": 0.005,
      "ein-hungerkuenstler": 0.03,
      // The passage after the cut in the Vorwort of Deutschland. Ein Wintermärchen: 1 of 323 (0.31%), as its module
      // gives it (START_LIMIT).
      "deutschland-ein-wintermaerchen": WINTERMAERCHEN_START_LIMIT,
      // Thomas Mann's periods, cut at their clauses after a semicolon, a colon or a comma, and the prose that goes on
      // after a verse sung inside a sentence ("sang sie anfangs leise…"): 18 of Buddenbrooks' 5,660 (0.32%), 105 of Der
      // Zauberberg's 6,949 (1.51%), 5 of Der Tod in Venedig's 636 (0.79%), 20 of Königliche Hoheit's 2,645 (0.76%),
      // each as its module gives it (START_LIMIT).
      buddenbrooks: START_LIMITS.buddenbrooks,
      "der-zauberberg": START_LIMITS["der-zauberberg"],
      "der-tod-in-venedig": START_LIMITS["der-tod-in-venedig"],
      "koenigliche-hoheit": START_LIMITS["koenigliche-hoheit"],
      // Heine's periods in Die Harzreise, cut after a ; or :, or a comma where neither serves: 12 of its 503 (2.39%); and
      // Kant's in Zum ewigen Frieden, cut so too: 24 of its 238 (10.08%), each as its module gives it (START_LIMIT).
      "die-harzreise": START_LIMITS["die-harzreise"],
      "zum-ewigen-frieden": START_LIMITS["zum-ewigen-frieden"],
      // Kafka's periods in Die Verwandlung, cut after a semicolon or a comma: 7 of its 431 (1.62%).
      "die-verwandlung": 0.017,
      // Proust's periods, which run on through semicolons, colons and commas, cut at their clauses ("et qu'il …"): 797 of
      // À la recherche du temps perdu's 23,933 (3.33%), as its module gives it (START_LIMIT).
      "a-la-recherche-du-temps-perdu": START_LIMITS["a-la-recherche-du-temps-perdu"],
      // Des Grieux reports what others told him in long periods of "que …" clauses after semicolons: 6 of Manon
      // Lescaut's 1,257 (0.48%).
      "manon-lescaut": 0.005,
      // Keller's periods, cut after a semicolon or, where none serves, a comma: 30 of Der grüne Heinrich's 5,909
      // (0.51%), 26 of Die Leute von Seldwyla's 4,226 (0.62%); Hauff's, cut so at their clauses: 10 of Lichtenstein's
      // 2,727 and 10 of the Märchen-Almanache's 2,738 (0.37%); and Hoffmann's in Der goldne Topf, cut after a colon or
      // a semicolon: 4 of its 654 (0.61%); each as its module gives it (START_LIMIT).
      "der-gruene-heinrich": START_LIMITS["der-gruene-heinrich"],
      "die-leute-von-seldwyla": START_LIMITS["die-leute-von-seldwyla"],
      lichtenstein: START_LIMITS.lichtenstein,
      "maerchen-almanache": START_LIMITS["maerchen-almanache"],
      "der-goldne-topf": START_LIMITS["der-goldne-topf"],
      // Kleist runs his narration on through semicolons and colons for half a page ("…und schrieb; dagegen durchstrich
      // er…"), so the clauses his periods are cut at open 27 of Michael Kohlhaas's 621 (4.35%), 4 of the 354 of Die
      // Marquise von O.... (1.13%) and 1 of Das Erdbeben in Chili's 127 (0.79%).
      "michael-kohlhaas": 0.045,
      "die-marquise-von-o": 0.012,
      "das-erdbeben-in-chili": 0.008,
      // Jean Paul's periods in Siebenkäs, cut at their clauses or, where none serves, at a comma or a dash, and the
      // subtitle of the first Vorrede, which runs on from its heading ("womit ich den Kaufherrn Jakob Oehrmann
      // einschläfern mußte…"): 74 of its 3,739 (1.98%); and Hölderlin's in Hyperion, cut at a comma or a semicolon: 19
      // of its 1,192 (1.59%).
      siebenkaes: 0.02,
      hyperion: 0.016,
      // The statutes' clauses after a cut at a comma, a semicolon or a colon (CUT_LIMIT in their modules), and the
      // close of the 1867 Publikandum, which carries its sentence on after the constitution ("unter dem 25. Juni d. J.
      // verkündet worden…"): 14 of the BGB's 4,544 (0.31%), 5 of the StGB's 1,291 (0.39%), 17 of the StPO's 1,765
      // (0.96%), 3 of the ZPO's 2,145 (0.14%), 35 of the HGB's 2,071 (1.69%), 5 of the 863 of the Grundgesetz with the
      // constitutions of 1867 and 1919 (0.58%); and the court's, with the lines of a provision it quotes that carry its
      // sentence on ("die Wohnungsinhaber oder deren Vertreter …"): 38 of the Entscheidungen des
      // Bundesverfassungsgerichts' 6,737 (0.56%); each as its module gives it (START_LIMIT).
      "buergerliches-gesetzbuch": START_LIMITS["buergerliches-gesetzbuch"],
      strafgesetzbuch: START_LIMITS.strafgesetzbuch,
      strafprozessordnung: START_LIMITS.strafprozessordnung,
      zivilprozessordnung: START_LIMITS.zivilprozessordnung,
      handelsgesetzbuch: START_LIMITS.handelsgesetzbuch,
      "grundgesetz-und-verfassungen": START_LIMITS["grundgesetz-und-verfassungen"],
      "entscheidungen-des-bundesverfassungsgerichts": START_LIMITS["entscheidungen-des-bundesverfassungsgerichts"],
      // Constant's periods, cut at their clauses after a semicolon or a comma: 4 of Adolphe's 663 (0.60%); and the
      // clauses the Chants de Maldoror's long periods are cut at: 22 of its 1,570 (1.40%); each as its module gives it
      // (START_LIMIT).
      adolphe: START_LIMITS.adolphe,
      "les-chants-de-maldoror": START_LIMITS["les-chants-de-maldoror"],
      // Descartes's periods of 1637 run on through semicolons and colons ("; et que …", "; mais …", "; car …") for half
      // a page, so the clauses they are cut at open 33 of the Discours de la méthode's 350 (9.43%), and Montesquieu's
      // run on so too: 18 of De l'esprit des lois' 5,134 (0.35%).
      "discours-de-la-methode": 0.1,
      "de-l-esprit-des-lois": 0.004,
      // Rousseau's, Gautier's and Malot's periods, which run on through semicolons and colons, cut at their clauses: 22
      // of Les Confessions' 5,754 (0.38%), 43 of Mademoiselle de Maupin's 2,768 (1.55%), whose preface and letters run
      // on in lists of clauses ("il est ennuyeux d'être soi ; il est ennuyeux d'aller à pied…"), and 25 of Sans
      // famille's 4,546 (0.55%).
      "les-confessions": 0.004,
      "mademoiselle-de-maupin": 0.016,
      "sans-famille": 0.006,
      // Molière's Préface to Le Tartuffe and his first Placet to the king plead in periods that run on through
      // semicolons, each cut once at a clause ("que c'est un lieu qui fut donné…", "et comme l'hypocrisie, sans
      // doute…"): 2 of Le Tartuffe's 471 (0.42%).
      "le-tartuffe": 0.005,
      // The codes' clauses after a cut at a comma, a semicolon or a colon (CUT_LIMIT in their modules): 94 of the Code
      // pénal's 2,365 (3.97%), 138 of the Code de procédure pénale's 5,893 (2.34%), 110 of the Code du travail's 7,596
      // (1.45%); and the court decisions', whose considérants and attendus are each one sentence of clauses after
      // semicolons ("Considérant que …; que …; qu'ainsi …"), grouped in their clauses where one is longer than a card:
      // 240 of the Décisions du Conseil constitutionnel's 1,951 (12.30%), 12 of the Arrêts de la Cour de cassation's
      // 102 (11.76%); each as its module gives it (START_LIMIT).
      "code-penal": START_LIMITS["code-penal"],
      "code-de-procedure-penale": START_LIMITS["code-de-procedure-penale"],
      "code-du-travail": START_LIMITS["code-du-travail"],
      "decisions-du-conseil-constitutionnel": START_LIMITS["decisions-du-conseil-constitutionnel"],
      "arrets-de-la-cour-de-cassation": START_LIMITS["arrets-de-la-cour-de-cassation"],
      // The clause after the semicolon at which the préambule of the Déclaration of 1789, one sentence longer than a
      // card, is cut ("afin que les actes du pouvoir législatif…"): 1 of the 243 passages of the Constitution de 1958
      // with the Déclaration (0.41%), as its module gives it (START_LIMIT).
      "constitution-de-1958": START_LIMITS["constitution-de-1958"],
    };
    const limit = limits[id] ?? 0.003;
    const share = lower.length / unitCountOf(id);
    expect(share, lower.slice(0, 3).map(([, , t]) => t.slice(0, 60)).join(" | ")).toBeLessThan(limit);
  });
});

describe("decodeSections (reader)", () => {
  it("splits a work into reading sections, merging verse ranges into their chapter", () => {
    const sections = decodeSections(read("kjv-bible"));
    expect(sections).toHaveLength(1189);
    expect(sections[0]).toMatchObject({ title: "Genesis 1", bookTitle: "Genesis", start: 0 });
    expect(sections.at(-1)!.title).toBe("Revelation 22");
    for (let i = 1; i < sections.length; i++) expect(sections[i].start).toBe(sections[i - 1].end);
    expect(sections.at(-1)!.end).toBe(read("kjv-bible").passages.length);
  });

  it("strips the trailing separator from verse-style labels", () => {
    expect(decodeSections(read("art-of-war"))[0].title).toBe("Chapter I · Laying Plans");
    expect(decodeSections(read("hamlet"))[0].title).toBe("Act I, Scene I");
  });
});

describe("unrestricted sampling over a full text", () => {
  it("draws from anywhere in the KJV canon, so Genesis and Acts can share a round", () => {
    const passages = decodeWork(read("kjv-bible"), true);
    let seed = 42;
    const rng = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const books = new Set<string>();
    let seen = new Set<string>();
    for (let i = 0; i < 400; i++) {
      const result = samplePassages(passages, 6, seen, rng);
      seen = result.seen;
      result.sample.forEach((p) => books.add(p.bookTitle));
      const order = result.sample.map((p) => p.orderIndex);
      expect(order).toEqual([...order].sort((a, b) => a - b));
    }
    expect(books.has("Genesis")).toBe(true);
    expect(books.has("Acts")).toBe(true);
    expect(books.size).toBeGreaterThan(55);
    expect(seen.size).toBe(2400); // no repeats while unseen passages remain
  });
});

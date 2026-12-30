// The German and French rules of the chunker, on sentences of public-domain texts: the DTA's transcriptions of
// Fontane (Der Stechlin 1899, Wanderungen durch die Mark Brandenburg 1862–63), Storm (Der Schimmelreiter 1888), Keller
// (Die Leute von Seldwyla 1856), Avé-Lallemant (Das deutsche Gaunerthum III, 1862) and Goethe (Faust I, 1808), and
// Project Gutenberg's Madame Bovary (#14155) and Les Misérables (#17489), given French spacing as a French work gets it
// when it is loaded. Samples of all of them are cached in .cache/de-fr-samples/ and .cache/dta/; the sentences are
// copied here so that the tests need no download. Where a case needs a form no sample has, the text is made up and
// says so.

import { describe, expect, it } from "vitest";
import {
  QUOTE_MARKS,
  addedQuoteMarks,
  balanceQuotes,
  continuesAngle,
  continuesQuotation,
  detectQuoteStyle,
  endsSentence,
  groupPlayLines,
  groupProse,
  quoteDepthAfter,
  splitSentences,
} from "./chunker.mjs";
import { curlyUnpaired, endsComplete, quotesUnpaired } from "./corpus-rules.mjs";
import { frenchSpacing } from "./french-spacing.mjs";
import { joinerFor, scaled } from "./languages.mjs";

const de = (text, options) => splitSentences(text, { lang: "de", ...options });
const fr = (text, options) => splitSentences(text, { lang: "fr", ...options });
/** French text as a French work loads it (scripts/lib/french-spacing.mjs). */
const spaced = frenchSpacing;

describe("German and French budgets", () => {
  it("scales both by 1.05 and joins their sentences with a space", () => {
    expect([scaled(650, "de"), scaled(650, "fr"), scaled(320, "de")]).toEqual([683, 683, 336]);
    expect([joinerFor("de"), joinerFor("fr")]).toEqual([" ", " "]);
  });
});

describe("German sentences", () => {
  it("ends a sentence before any capital, umlauts included, behind „ » and the English marks", () => {
    // Sentences of Der Stechlin.
    expect(de("Dubslav verstand es, die Scheidewand zu ziehen. Übrigens wär' es auch ohne diese Kunst gegangen. „Gott, er hat doch immer so treu gewählt,“ sagte sie.")).toEqual([
      "Dubslav verstand es, die Scheidewand zu ziehen.",
      "Übrigens wär' es auch ohne diese Kunst gegangen.",
      "„Gott, er hat doch immer so treu gewählt,“ sagte sie.",
    ]);
    // Keller: »Was wollen Sie denn!« sagte sie »ist es je erhört, …! Aus welchem barbarischen Lande kommen Sie denn? …«
    const keller = "»Was wollen Sie denn!« sagte sie »ist es je erhört, eine schöne und feine Dame so zu quälen und zu mißhandeln! Aus welchem barbarischen Lande kommen Sie denn? Was tragen Sie für ein Stück Holz in der Brust?«";
    expect(de(keller)).toEqual([
      "»Was wollen Sie denn!« sagte sie »ist es je erhört, eine schöne und feine Dame so zu quälen und zu mißhandeln!",
      "Aus welchem barbarischen Lande kommen Sie denn?",
      "Was tragen Sie für ein Stück Holz in der Brust?«",
    ]);
    // Der Schimmelreiter closes „ with ”, and a lower-case word after the mark carries the sentence on.
    const knecht = "Ich band das meine an einen derselben und überwies es dann dem Knechte, der mir beim Eintritt in den Flur entgegenkam. „Ist hier Versammlung?” frug ich ihn, da mir jetzt deutlich ein Geräusch von Menschenstimmen und Gläserklirren aus der Stubenthür entgegendrang.";
    expect(de(knecht).map((sentence) => sentence.slice(0, 30))).toEqual(["Ich band das meine an einen de", "„Ist hier Versammlung?” frug i"]);
    // English splits none of these: it knows no „ or », and no capital but A–Z.
    expect(splitSentences("Er ging. Über den Hof. „Komm.“ »Ja.« Ende.")).toEqual(["Er ging. Über den Hof. „Komm.“ »Ja.« Ende."]);
  });

  it("ends no sentence at an ordinal's dot, an abbreviation or an initial, but at a year and at u. s. w.", () => {
    // Der Stechlin: a date is one sentence, its ordinals before the month's capital.
    const dates = "Am 21. September war das Jubiläum gewesen, am 21. Oktober erkrankte er, am 21. Dezember starb er. Auf dem Notizenzettel fehlte es.";
    expect(de(dates)).toEqual(["Am 21. September war das Jubiläum gewesen, am 21. Oktober erkrankte er, am 21. Dezember starb er.", "Auf dem Notizenzettel fehlte es."]);
    // Wanderungen I: a year ends its sentence.
    expect(de("Es war im Jahr 1785. Der Sohn des alten Zieten auf Wustrau war Cornet im Leibhusaren-Regiment seines Vaters.")).toEqual([
      "Es war im Jahr 1785.",
      "Der Sohn des alten Zieten auf Wustrau war Cornet im Leibhusaren-Regiment seines Vaters.",
    ]);
    // Der Stechlin: Dr. and St. before a name.
    expect(de("Außer diesen alten Freunden waren es vorzugsweise Hofprediger Frommel, Dr. Wrschowitz und seit letztem Frühjahr auch Rittmeister von Stechlin, die den Barbyschen Kreis bildeten.")).toHaveLength(1);
    expect(de("Er hatte sein bei St. Marie aux Chênes erworbenes eisernes Kreuz eingeknöpft. Neben ihm saß Koseleger.")).toHaveLength(2);
    // Das deutsche Gaunerthum: u. s. w. before a capital ends its sentence, as usw. and etc. do.
    const languages = "Man unterscheidet den indoeuropäischen oder indogermanischen, den semitischen, den amerikanischen u. s. w. Von allen diesen kommt in vorliegender Untersuchung nur der indogermanische Sprachstamm in Betracht.";
    expect(de(languages)).toEqual([
      "Man unterscheidet den indoeuropäischen oder indogermanischen, den semitischen, den amerikanischen u. s. w.",
      "Von allen diesen kommt in vorliegender Untersuchung nur der indogermanische Sprachstamm in Betracht.",
    ]);
    // Made up: the other abbreviations of the list, and single letters (z. B., d. h., v. Chr.), before a capital; Chr.
    // is no abbreviation of the list, since a sentence ends on v. Chr. as often as not.
    const abbreviations = "Vgl. Nr. 3 bei Prof. Weber, Bd. 2, wie z. B. Goethe und Frl. Schiller, d. h. Herr Hrn. Meier, um ca. 500 v. Chr. Dann usw. Danach etc. Schluss.";
    expect(de(abbreviations)).toEqual(["Vgl. Nr. 3 bei Prof. Weber, Bd. 2, wie z. B. Goethe und Frl. Schiller, d. h. Herr Hrn. Meier, um ca. 500 v. Chr.", "Dann usw.", "Danach etc.", "Schluss."]);
  });

  it("reads a Roman numeral after a name as an ordinal, and Art. and Kap. as abbreviations only before a number", () => {
    // Wanderungen II: Kaiser Heinrichs VII. Tode is no sentence end.
    expect(de("Markgraf Waldemar schickte seinen Kanzler an den Rhein, als, nach Kaiser Heinrichs VII. Tode, ein neuer Kaiser gewählt werden sollte.")).toHaveLength(1);
    // Der Stechlin ends one on Friedrich Wilhelms IV. all the same: the two sentences then stay one, which a card holds,
    // where a cut after a numeral that ends none would split a sentence where no check could see it.
    expect(de("So zählte sie zu den besonderen Lieblingen Friedrich Wilhelms IV. Und als nun der Zufall es fügte, so wurde dies Veranlassung.")).toHaveLength(1);
    // Made up: die Art and das Kap end a sentence; Art. 5 and Kap. II are references.
    expect(de("Er tat es auf seine Art. Dann schwieg er. Nach Art. 5 Abs. 1 gilt das. Sie umsegelten das Kap. Kap. II beginnt hier.")).toEqual([
      "Er tat es auf seine Art.",
      "Dann schwieg er.",
      "Nach Art. 5 Abs. 1 gilt das.",
      "Sie umsegelten das Kap.",
      "Kap. II beginnt hier.",
    ]);
  });

  it("ends a sentence after a word an apostrophe shortens, and none after Mr. or a month before a year", () => {
    // Werther (DTA, 1774) and Wanderungen I: the letter after the apostrophe is what is left of es and of the genitive's
    // e, not an abbreviation.
    expect(de("Jch weis, Du verzeihst mir’s. Waren nicht meine übrigen Verbindungen recht ausgesucht vom Schicksaal, um ein Herz wie das meine zu ängstigen?")).toHaveLength(2);
    expect(de("Wustrau liegt an der Südspitze des See’s. Der Boden ist fruchtbar und wo die Fruchtbarkeit aufhört, beginnt das Wustrausche Luch.")).toHaveLength(2);
    // Made up, in Fontane's dialogue: es and ein shortened in speech, with a straight apostrophe too.
    expect(de("„Wie geht’s. Gut. Sie verstehen’s. Diese Sache ist klar. Ich will hingeh’n. Komm mit. Gern hab' ich's. Nun denn.“")).toHaveLength(8);
    // Frau Jenny Treibel (Gutenberg): an English character's Mr.
    expect(de("Ein junger Mr. Nelson ist nämlich bei Otto Treibels angekommen (das heißt aber, er wohnt nicht bei ihnen), ein Sohn von Nelson u. Co. aus Liverpool, mit denen mein Sohn Otto seine Hauptgeschäftsverbindung hat.")).toHaveLength(1);
    // Made up: a month written short before a year ends no sentence; before a capital it ends one.
    expect(de("Er schrieb am 8. Aug. 1771 an Wilhelm. Am 10. Sept. 1772 kam die Antwort, am 3. Dez. Ein Jahr verging.")).toEqual([
      "Er schrieb am 8. Aug. 1771 an Wilhelm.",
      "Am 10. Sept. 1772 kam die Antwort, am 3. Dez.",
      "Ein Jahr verging.",
    ]);
  });

  it("ends a German sentence on its own closing marks and dashes", () => {
    // Werther (DTA) closes a „ with ‟ once: „Sie möchten den Herrn inkommodiren.‟
    expect(["„Komm!“", "»Komm!«", "‚Ja.‘", "›Ja.‹", "«Komm!»", "Ich weiß nicht —", "„Sie möchten den Herrn inkommodiren.‟“"].map((text) => endsSentence(text, "de"))).toEqual([true, true, true, true, true, true, true]);
    expect(["„Komm!“", "»Komm!«"].map((text) => endsSentence(text))).toEqual([false, false]);
    expect(endsSentence("Komm, sagte er:", "de")).toBe(false);
  });
});

describe("French sentences", () => {
  it("ends a sentence behind » and its space, before a capital (É, À …), « with its space or a dialogue dash", () => {
    // Madame Bovary: «Bonsoir la compagnie!» Puis, quand il s’était posé à sa place…
    const homais = spaced("Il entrait toujours en répétant la même phrase: «Bonsoir la compagnie!» Puis, quand il s’était posé à sa place, il demandait au médecin des nouvelles de ses malades.");
    expect(fr(homais)).toEqual([
      "Il entrait toujours en répétant la même phrase\u00A0: «\u202FBonsoir la compagnie\u202F!\u202F»",
      "Puis, quand il s’était posé à sa place, il demandait au médecin des nouvelles de ses malades.",
    ]);
    // English and Spanish leave it whole: » with a space before it is no closing mark of theirs.
    expect(splitSentences(homais)).toHaveLength(1);
    expect(splitSentences(homais, { lang: "es" })).toHaveLength(1);
    // Madame Bovary: a ? or ! before a lower-case word ends no sentence; a dialogue dash with its space opens one (the
    // reply "— Oui." is added).
    const moyens = spaced("— Des moyens? répliqua M. Homais; lui! des moyens? Dans sa partie, c’est possible, ajouta-t-il d’un ton plus calme. — Oui.");
    expect(fr(moyens)).toEqual(["—\u00A0Des moyens\u202F? répliqua M. Homais\u202F; lui\u202F! des moyens\u202F?", "Dans sa partie, c’est possible, ajouta-t-il d’un ton plus calme.", "—\u00A0Oui."]);
    // Made up: capitals with accents, and « with its space, open a sentence; inside a quotation too, as in English,
    // since groupProse closes and reopens a quotation it cuts.
    expect(fr(spaced("Il se leva. «Ah! Monsieur, c’est vous.» Elle rougit. À peine entré, il partit. Écoutez.")).map((s) => s.slice(0, 12))).toEqual([
      "Il se leva.",
      "«\u202FAh\u202F!",
      "Monsieur, c’",
      "Elle rougit.",
      "À peine entr",
      "Écoutez.",
    ]);
  });

  it("ends a sentence on etc. and on a king's numeral, and on none of the French abbreviations", () => {
    // Madame Bovary: etc. ends its sentence before a capital.
    const maison = spaced("Elle est fournie de tout ce qui est agréable à un ménage: buanderie, cuisine avec office, salon de famille, fruitier, etc. C’était un gaillard qui n’y regardait pas!");
    expect(fr(maison)).toHaveLength(2);
    // Madame Bovary: Charles X. and Louis XII. before a capital end theirs; M. before a name does not.
    expect(fr("L’église a été rebâtie à neuf dans les dernières années du règne de Charles X. La voûte en bois commence à se pourrir par le haut.")).toHaveLength(2);
    expect(fr("Celui-là était ministre du roi Louis XII. Il a fait beaucoup de bien à la Cathédrale.")).toHaveLength(2);
    expect(fr("Cinq ans plus tard seulement, M. Bovary connut la vérité. Alors M. Lheureux exhiba trois écharpes.")).toHaveLength(2);
    // Made up: the other abbreviations, a lone letter but a and y, and art. and vol. as words before a capital.
    const abbreviations = "MM. Durand et Mme Bovary, Mlle Rouault, Mgr Myriel, Me Hareng, cf. p. 12, t. II, chap. III, art. 5, al. 2, c.-à-d. Rouen. Il y en a. Mais l’art. Il vint. Le vol. II parut. Le vol. Il cria.";
    expect(fr(abbreviations)).toEqual([
      "MM. Durand et Mme Bovary, Mlle Rouault, Mgr Myriel, Me Hareng, cf. p. 12, t. II, chap. III, art. 5, al. 2, c.-à-d. Rouen.",
      "Il y en a.",
      "Mais l’art.",
      "Il vint.",
      "Le vol. II parut.",
      "Le vol.",
      "Il cria.",
    ]);
  });

  it("takes no elided capital for a Roman numeral after art. or vol.", () => {
    // Les Misérables (Gutenberg #17489): C' and L' before a vowel are no numerals C and L.
    expect(fr("Il vient de commettre un nouveau vol. C'est un cas de récidive.")).toEqual(["Il vient de commettre un nouveau vol.", "C'est un cas de récidive."]);
    // Made up, with the curly apostrophe of Wikisource and of the spaced texts.
    expect(fr("C’était un nouveau vol. C’est fini. Il aimait l’art. L’homme rit. Le vol. C parut.")).toEqual(["C’était un nouveau vol.", "C’est fini.", "Il aimait l’art.", "L’homme rit.", "Le vol. C parut."]);
  });

  it("ends a French sentence on » with its space", () => {
    expect(["«\u202FViens\u202F!\u202F»", "Il dit\u00A0: oui.", "Fin\u202F!"].map((text) => endsSentence(text, "fr"))).toEqual([true, true, true]);
    expect(endsSentence("«\u202FViens\u202F!\u202F»")).toBe(false);
    expect(endsSentence("Il dit\u00A0:", "fr")).toBe(false);
  });
});

describe("German and French quotation styles", () => {
  /** Der Stechlin's „…“, Der Schimmelreiter's „…”, Keller's »…«, Madame Bovary's « … » as loaded, and as Gutenberg types it. */
  const stechlin = "„Gott, er hat doch immer so treu gewählt,“ sagte sie. „Ich denk doch, gnäd'ger Herr. Und wovor haben wir denn unsre Mamsell? Die wird schon was finden.“";
  const schimmelreiter = "„Ist hier Versammlung?” frug ich ihn. „Is wull so wat,” entgegnete der Knecht auf Plattdeutsch.";
  const keller = "»Was wollen Sie denn!« sagte sie »ist es je erhört, eine schöne und feine Dame so zu quälen und zu mißhandeln!«";
  const bovary = "Le Proviseur nous fit signe de nous rasseoir; puis il dit: «Monsieur Roger, voici un élève.» Et il ajouta: «Il entre en cinquième.»";

  it("detects „…“, »…« and « … » by their own marks, and leaves every other text's style as it was", () => {
    expect([detectQuoteStyle(stechlin), detectQuoteStyle(schimmelreiter), detectQuoteStyle(keller), detectQuoteStyle(spaced(bovary))]).toEqual(["low", "low", "reversed", "frenchAngle"]);
    // Les Misérables: a « after an elision stands after a mark, as a German closing « does, but French is never reversed.
    expect(detectQuoteStyle(spaced("On commença à dire tout bas dans l'atelier des femmes que Fantine «écrivait des lettres» et qu'«elle avait des allures»."))).toBe("frenchAngle");
    // Without French spacing, Gutenberg's «…» read as the Spanish «» do; English and Spanish texts keep their styles.
    expect([detectQuoteStyle(bovary), detectQuoteStyle("«Ven» y «Va», “dijo”"), detectQuoteStyle("“Yes,” he said."), detectQuoteStyle("No marks.")]).toEqual(["angle", "angle", "curly", "curly"]);
  });

  it("tracks „ closed by “ or ”, » closed by «, and « » with a guillemet de suite carrying a quotation on", () => {
    expect([quoteDepthAfter("„Gott, er hat", "low"), quoteDepthAfter(stechlin, "low"), quoteDepthAfter(schimmelreiter, "low")]).toEqual([1, 0, 0]);
    expect([quoteDepthAfter("»Was wollen Sie denn!« sagte sie »ist es je", "reversed"), quoteDepthAfter(keller, "reversed")]).toEqual([1, 0]);
    expect([continuesQuotation("mißhandeln!«", "reversed"), continuesQuotation("treu gewählt,“ sagte sie.", "low")]).toEqual([true, true]);
    // Made up, as nineteenth-century prints set a letter over several paragraphs: each opens with a guillemet de suite.
    const letter = ["«\u202FMon cher frère, je vous écris.", "»\u202FIl faut partir.", "»\u202FAdieu.\u202F»"];
    expect(letter.map((paragraph) => quoteDepthAfter(paragraph, "frenchAngle"))).toEqual([1, 1, 0]);
    expect(quoteDepthAfter(letter.join(" "), "frenchAngle")).toBe(0);
    // A » with a no-break space before it closes; one after the plain space that joins paragraphs, before a no-break space, continues.
    const joined = letter.join(" ");
    expect([...joined.matchAll(/»/g)].map(({ index }) => continuesAngle(joined, index, "fr"))).toEqual([true, true, false]);
    expect([continuesAngle("»\u202FIl faut partir.", 0, "fr"), continuesAngle("» Il faut partir.", 0, "fr"), continuesAngle("fin » Il", 4, "fr")]).toEqual([true, true, false]);
    // Before the dots of words left out too ("» ... Maintenant"), where a » with its no-break space before it still closes.
    const dots = ["«\u202FIl faut partir.", "»\u202F... Maintenant, adieu.", "»\u202F… Adieu.\u202F»"].join(" ");
    expect([...dots.matchAll(/»/g)].map(({ index }) => continuesAngle(dots, index, "fr"))).toEqual([true, true, false]);
    expect([continuesAngle("»\u202F... Maintenant", 0, "fr"), quoteDepthAfter(dots, "frenchAngle"), continuesAngle("fin.\u202F» ... Il", 5, "fr")]).toEqual([true, 0, false]);
    // The Spanish rule is as it was: no space after a comillas de seguir.
    expect([continuesAngle("»Siguió.", 0), continuesAngle("» Siguió.", 0)]).toEqual([true, false]);
  });

  it("adds French guillemets with their narrow no-break space, and every other style's marks as they are", () => {
    expect(addedQuoteMarks("frenchAngle")).toEqual(["«\u202F", "\u202F»"]);
    expect(["curly", "angle", "low", "reversed"].map(addedQuoteMarks)).toEqual([QUOTE_MARKS.curly, QUOTE_MARKS.angle, ["„", "“"], ["»", "«"]]);
  });
});

describe("German and French passages", () => {
  // Keller, Pankraz, der Schmoller: one paragraph of the story Pankraz tells, quoted in »…« (1,523 characters).
  const pankraz =
    "»Drüben befand ich mich in einem großen Bergwald und schlief sofort bis es Nacht wurde, worauf ich mich abermals auf die Füße machte und bis zum Tagesanbruch lief. Mit wenig Worten zu sagen: auf diese nämliche Art gelangte ich in wenig mehr als zwei Monaten nach Hamburg, indem ich, ohne je viel mit den Leuten zu sprechen, überall des Tages zugriff, wo sich eine Arbeit zeigte, und davon ging, sobald ich gesättigt war, um die Nacht hindurch wiederum zu wandern. Meine Art überraschte die Leute immer, so daß ich niemals einen Widerspruch fand, und bis sie sich etwa widerhaarig oder neugierig zeigen wollten, war ich schon wieder weg. Da ich zugleich die Städte vermied und meinen Arbeitsverkehr immer im freien Felde, auf Bergen und in Wäldern betrieb, wo nur ursprüngliche und einfache Menschen waren, so reisete ich wirklich wie zu der Zeit der Patriarchen. Ich sah nie eine Spur von dem Regiment der Staaten, über deren Boden ich hinlief, und mein einziges Denken war, über eben diesen Boden wegzukommen, ohne zu betteln oder für meine nöthige Leibesnahrung Jemandem verpflichtet sein zu müssen, im Übrigen aber zu thun, was ich wollte, und insbesondere zu ruhen, wenn es mir gefiel, und zu wandern, wenn es mir beliebte. Später habe ich freilich auch gelernt, mich an eine feste außer mir liegende Ordnung und an eine regelmäßige Ausdauer zu halten, und wie ich erst urplötzlich arbeiten gelernt, lernte ich auch dies sogleich ohne weitere Anstrengung, sobald ich nur einmal eine erkleckliche Nothwendigkeit einsah.«";
  // Madame Bovary, II, 11: Homais reads out his article, quoted in «…» (1,595 characters as Gutenberg types it).
  const article = spaced(
    "— Je reprends, dit le pharmacien. «M. Bovary, un de nos praticiens les plus distingués, a opéré d’un pied-bot le nommé Hippolyte Tautain, garçon d’écurie depuis vingt-cinq ans à l’hôtel du Lion d’or, tenu par madame veuve Lefrançois, sur la place d’Armes. La nouveauté de la tentative et l’intérêt qui s’attachait au sujet avaient attiré un tel concours de population, qu’il y avait véritablement encombrement au seuil de l’établissement. L’opération, du reste, s’est pratiquée comme par enchantement, et à peine si quelques gouttes de sang sont venues sur la peau, comme pour dire que le tendon rebelle venait enfin de céder sous les efforts de l’art. Le malade, chose étrange (nous l’affirmons de visu) n’accusa point de douleur. Son état, jusqu’à présent, ne laisse rien à désirer. Tout porte à croire que la convalescence sera courte; et qui sait même si, à la prochaine fête villageoise, nous ne verrons pas notre brave Hippolyte figurer dans des danses bachiques, au milieu d’un chœur de joyeux drilles, et ainsi prouver à tous les yeux, par sa verve et ses entrechats, sa complète guérison? Honneur donc aux savants généreux! honneur à ces esprits infatigables qui consacrent leurs veilles à l’amélioration ou bien au soulagement de leur espèce! Honneur! trois fois honneur! N’est-ce pas le cas de s’écrier que les aveugles verront, les sourds entendront et les boiteux marcheront! Mais ce que le fanatisme autrefois promettait à ses élus, la science maintenant l’accomplit pour tous les hommes! Nous tiendrons nos lecteurs au courant des phases successives de cette cure si remarquable.»",
  );

  it("closes a German »…« quotation a passage cuts with « and reopens it with », in German budgets", () => {
    const passages = groupProse([pankraz], { lang: "de", quoteStyle: detectQuoteStyle(pankraz) });
    expect(passages.length).toBeGreaterThan(3);
    for (const passage of passages) {
      expect(passage.startsWith("»") && passage.endsWith("«"), passage).toBe(true);
      expect(quotesUnpaired(passage, "de") || curlyUnpaired(passage, "de"), passage).toBe(false);
      expect(endsComplete(passage, "de"), passage).toBe(true);
      expect(passage.length).toBeLessThanOrEqual(scaled(650, "de"));
    }
    expect(passages.join(" ").replaceAll("« »", " ")).toBe(pankraz);
  });

  it("closes a German „…“ quotation a passage cuts with “ and reopens it with „", () => {
    const speech = `„${pankraz.slice(1, -1)}“`;
    const passages = groupProse([speech], { lang: "de", quoteStyle: detectQuoteStyle(speech) });
    expect(passages.length).toBeGreaterThan(3);
    for (const passage of passages) expect(curlyUnpaired(passage, "de"), passage).toBe(false);
    expect(passages.join(" ").replaceAll("“ „", " ")).toBe(speech);
  });

  it("closes a French « … » quotation a passage cuts, and reopens it, with the narrow no-break space inside", () => {
    const passages = groupProse([article], { lang: "fr", quoteStyle: detectQuoteStyle(article) });
    expect(passages.length).toBeGreaterThan(3);
    for (const passage of passages.slice(1)) expect(passage.startsWith("«\u202F"), passage).toBe(true);
    for (const passage of passages) {
      expect(quotesUnpaired(passage, "fr"), passage).toBe(false);
      expect(endsComplete(passage, "fr"), passage).toBe(true);
      expect(passage.length).toBeLessThanOrEqual(scaled(650, "fr"));
      // Nothing is set off by a plain space where French sets a no-break one.
      expect(passage, passage).not.toMatch(/ [;:!?»]|« /);
    }
    expect(passages.join(" ").replaceAll("\u202F» «\u202F", " ")).toBe(article);
  });
});

describe("German and French plays", () => {
  it("keeps every line of a German or French speech on a line of its own, as Spanish does", () => {
    // Faust I (DTA): Mephistopheles to the student, two lines of verse, the second opening in lower case in no print but
    // here, to show that a lower-case line keeps its line all the same.
    const speech = [{ speaker: "MEPHISTOPHELES", lines: ["Gebraucht der Zeit, sie geht so schnell von hinnen,", "doch Ordnung lehrt euch Zeit gewinnen."] }];
    for (const lang of ["de", "fr", "es"]) expect(groupPlayLines(speech, { lang, minKeep: 0 })).toEqual(["MEPHISTOPHELES. Gebraucht der Zeit, sie geht so schnell von hinnen,\ndoch Ordnung lehrt euch Zeit gewinnen."]);
    expect(groupPlayLines(speech, { minKeep: 0 })).toEqual(["MEPHISTOPHELES. Gebraucht der Zeit, sie geht so schnell von hinnen, doch Ordnung lehrt euch Zeit gewinnen."]);
  });

  it("balances a German play's „“ by count and its »« from the scene's start, and a French play's « » with their spaces", () => {
    expect(balanceQuotes("Und wenn er nicht hat, und ich sage: „Herr von Stechlin,", { lang: "de" })).toBe("Und wenn er nicht hat, und ich sage: „Herr von Stechlin,“");
    expect(balanceQuotes("ich werde schreiben siebeneinhalb,“ dann feilscht er nicht.", { lang: "de" })).toBe("„ich werde schreiben siebeneinhalb,“ dann feilscht er nicht.");
    expect(balanceQuotes("ist es je erhört,", { lang: "de", open: 1 })).toBe("»ist es je erhört,«");
    expect(balanceQuotes("sagte sie »ist es je erhört,", { lang: "de" })).toBe("sagte sie »ist es je erhört,«");
    // Emilia Galotti (DTA, 1772) closes „ with ‟: a passage that does so is balanced, and one that closes a quotation
    // opened before it reopens it.
    const marinelli = "MARINELLI. Nun da, Prinz! Erkennen Sie da die Frucht ihrer Zurückhaltung! — „Fürsten haben keinen Freund! können keinen Freund haben!‟ — Und die Ursache, wenn dem so ist?";
    expect(balanceQuotes(marinelli, { lang: "de" })).toBe(marinelli);
    expect(balanceQuotes("Eben die‟ noch einmal, und stoß mir den Dolch ins Herz.", { lang: "de" })).toBe("„Eben die‟ noch einmal, und stoß mir den Dolch ins Herz.");
    expect(balanceQuotes("Monsieur Roger, voici un élève", { lang: "fr", open: 1 })).toBe("«\u202FMonsieur Roger, voici un élève\u202F»");
    // A guillemet de suite that opens the passage's first quoted line reopens the quotation itself.
    expect(balanceQuotes("»\u202FIl entre en cinquième.", { lang: "fr", open: 1 })).toBe("»\u202FIl entre en cinquième.\u202F»");
    // Spanish and English as before.
    expect(balanceQuotes("Dijo «ven", { lang: "es" })).toBe("Dijo «ven»");
    expect(balanceQuotes("he said “come")).toBe("he said “come”");
  });

  it("reopens a German »« quotation after the next passage's speaker", () => {
    // Made up, in the layout of the DTA's plays: a speech that quotes a song over more lines than a passage holds.
    const lines = ["Ich sang das Lied:", "»Es war ein König in Thule,", "Gar treu bis an das Grab,", "Dem sterbend seine Buhle", "Einen goldnen Becher gab.", "Es ging ihm nichts darüber,", "Er leert’ ihn jeden Schmaus;", "Die Augen gingen ihm über,", "So oft er trank daraus.«"];
    const passages = groupPlayLines([{ speaker: "MARGARETE", lines }], { lang: "de", maxLines: 4, minKeep: 0 });
    expect(passages.length).toBeGreaterThan(1);
    for (const passage of passages) expect(quotesUnpaired(passage, "de"), passage).toBe(false);
    expect(passages[1].startsWith("MARGARETE. »")).toBe(true);
  });
});

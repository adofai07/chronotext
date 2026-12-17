// The Iliad, Homer, in Samuel Butler's prose translation (1898): Project Gutenberg #2199, the companion
// of the catalog's Odyssey (#1727, Butler's 1900 prose), and read with the same prose parser.
//
// The edition has no preface or notes: a contents list, then the twenty-four books, each headed
// "BOOK I." ("BOOK VII" lacks its full stop in the contents only). Under each heading Butler sets a
// one-paragraph summary of the book ("The quarrel between Agamemnon and Achilles—Achilles withdraws
// from the war…"); it is his argument, not Homer's text, so it is left out, as the Odyssey's are (set
// in capitals there, they never pass the junk filter). The text runs to "Thus, then, did they
// celebrate the funeral of Hector tamer of horses." and the Gutenberg end marker.
//
// Errata: the transcription leaves out words and misreads others ("as they be dead" for "as they lie
// dead", "a homed stag", "with fresh vines" for "with fresh ones"), and four times sets a hyphen for a dash
// ("spear-hounds"). Collated word by word with the 1898 print (Longmans; the Cornell copy's scan,
// archive.org/details/cu31924026468417), the slips are corrected as ERRATA, 117 of them; readings that
// differ from the print but read as English ("the most solemn promise" for "token", a few changes of word
// order) are kept, as the transcription's edition may have them.
//
// Nothing is left out: groupProse drops a sentence longer than a card (650 characters) and a fragment
// it cannot join to the passage before, and Butler has nine such sentences (the long similes of the
// wall in Book XII, Hector as a rolling rock in Book XIII, Priam's plea in Book XXII) and one such
// fragment ("Thus he spoke." before a long sentence in Book XVI). `groupWhole` puts them back: a long
// sentence is cut into as few pieces as fit at its clauses (after ; : or a dash), preferring cuts that
// leave a capital to open the next piece, and a fragment opens the passage after it. Where a cut or a
// passage boundary falls inside a speech, the quotation is closed and reopened, and the unit lists the
// marks added (`closes`, `opens`), so the boundary review drops them again when it joins the two.

import { continuesQuotation, quoteDepthAfter } from "../../lib/chunker.mjs";

/** The print's readings where the transcription slips, in reading order: [transcription, print], each found once. */
const ERRATA = [
  // Book I
  ["now you come seeing among Danaans", "now you come seeing among the Danaans"],
  ["by this my sceptre which shalt sprout", "by this my sceptre which shall sprout"],
  ["god, who has now brought sorrow upon", "god, who has now brought much sorrow upon"],
  ["parted—Jove to his house", "parted—Jove to his own house"],
  ["I could not help, for there is", "I could not help you, for there is"],
  // Book II
  ["honour to Achilles, and destroyed much people", "honour to Achilles, and destroy much people"],
  ["they have in the town allies", "they have in the town many allies"],
  ["some young girl to hide and lie", "some young girl to hide away and lie"],
  ["for they will vie against the other", "for they will vie one against the other"],
  ["meal, that our hosts join in fight", "meal, that our hosts may join in fight"],
  ["common soldiers, they were so that I could", "common soldiers, they were so many that I could"],
  ["the earth groaned beneath them when the lord", "the earth groaned beneath them as when the lord"],
  // Book III
  ["Did you not from your a far country", "Did you not from a far country"],
  ["may be, seeing how much have suffered", "may be, seeing how much you have suffered"],
  ["she plucked her by perfumed robe", "she plucked her by her perfumed robe"],
  ["were a better man with hands and spear", "were a better man with your hands and spear"],
  ["was I so enthralled by desire of you", "was I so enthralled by my desire of you"],
  // Book IV
  ["of burning fat, which is honour due", "of burning fat, which is the honour due"],
  ["from your hand. Take your home aim then", "from your hand. Take your aim then"],
  ["Presently he found standing amid", "Presently he found him standing amid"],
  ["spear from his own; this be much the best", "spear from his own; this will be much the best"],
  ["they had got as far the deep", "they had got as far as the deep"],
  ["were in front, then gave round while", "were in front, then gave ground while"],
  // Book V
  ["one of them in fright and the other", "one of them in flight and the other"],
  ["from your eyes, that you know gods", "from your eyes, that you may know gods"],
  ["let me not be here to fall", "let me not lie here to fall"],
  ["Mars for these high doings? how great", "Mars for these high doings? See how great"],
  ["she cried; “shame on cowardly creatures", "she cried; “shame on you, cowardly creatures"],
  ["as long as Achilles was fighting, if his spear", "as long as Achilles was fighting, his spear"],
  ["the sweat caused by the hand that bore", "the sweat caused by the band that bore"],
  ["or have been eaten alive with spears", "or have been beaten alive with spears"],
  // Book VI
  ["son of Hippolochus answered, “Son of Tydeus", "son of Hippolochus answered, “Mighty son of Tydeus"],
  ["buds forth with fresh vines", "buds forth with fresh ones"],
  ["during which he carried off Helen", "during which he carried off noble Helen"],
  ["of Alexandrus, which he had built for him", "of Alexandrus, which he had had built for him"],
  ["Achaeans were in great force: she went", "Achaeans were in great force: therefore she went"],
  ["As a horse, stabled and fed, breaks", "As a horse, stabled and full-fed, breaks"],
  ["cup of our deliverance before ever-living gods", "cup of our deliverance before the ever-living gods"],
  // Book VII
  ["at the hands of hands of Hector, for he was far better the man", "at the hands of Hector, for he was far the better man"],
  ["him in battle. Sit down your own people", "him in battle. Sit down among your own people"],
  // Book VIII
  ["for yourselves. Hangs me a golden", "for yourselves. Hang me a golden"],
  ["all of them of held their peace", "all of them held their peace"],
  ["his struggles threw others into confusion", "his struggles threw the others into confusion"],
  ["has fed you, and for she has mixed wine", "has fed you, and for the way in which she has mixed wine"],
  ["Then said she to the mighty god of Neptune", "Then said she to the mighty god Neptune"],
  ["even thus heavy bowed his head", "even thus heavily bowed his head"],
  ["so that his wrist was less, and the bow", "so that his wrist was powerless, and the bow"],
  ["fat of their flesh as they be dead", "fat of their flesh as they lie dead"],
  ["flung her richly vesture", "flung her richly embroidered vesture"],
  ["The son of Saturn forbids going", "The son of Saturn forbids your going"],
  ["I tell you therefore-and it", "I tell you therefore—and it"],
  ["let him show his mettle, abide my spear", "let him show his mettle, and abide my spear"],
  // Book IX
  ["but the rest of us stay here till", "but the rest of us will stay here till"],
  ["and as soon as they had enough to eat and drink, old Nestor", "and as soon as they had had enough to eat and drink, old Nestor"],
  ["to give ear, and to out the counsel", "to give ear, and to carry out the counsel"],
  ["will I give him now, and if hereafter", "will I give him now down, and if hereafter"],
  ["you with gifts as though were a god", "you with gifts as though you were a god"],
  ["So long as I fought the Achaeans", "So long as I fought among the Achaeans"],
  ["Hector suffered not the battle range far", "Hector suffered not the battle to range far"],
  ["for harrying, and a man buy both", "for harrying, and a man may buy both"],
  ["flying the anger of father Amyntor", "flying the anger of my father Amyntor"],
  ["myself, that so she hate my father", "myself, that so she might hate my father"],
  ["might ever sit upon knees", "might ever sit upon my knees"],
  ["Euenus, and of Ides the man then living", "Euenus, and of Ides the strongest man then living"],
  // Book X
  ["could find any way of the Achaeans", "could find any way of saving the Achaeans"],
  ["The enemy is encamped hard and we", "The enemy is encamped hard by, and we"],
  ["Hector,” said he, “Will to the ships", "Hector,” said he, “will go to the ships"],
  ["they were enemies and ran as fast", "they were enemies and ran away as fast"],
  ["if I kill you and an end of you", "if I kill you and make an end of you"],
  ["With these words he took the spoils", "With these words he took up the spoils"],
  // Book XI
  ["had already seen them at ships", "had already seen them at the ships"],
  ["their tender life while he on his way", "their tender life while he is on his way"],
  ["I must pursue those I can lay", "I must pursue those whom I can lay"],
  ["about his back, when he into a field", "about his back, when he gets into a field"],
  // Book XII
  ["Antiphates whom he killed in combat", "Antiphates whom he killed in close combat"],
  ["of the land and drink best of wine", "of the land and drink the best of wine"],
  ["But if they have too much on their hands to let them come", "But if the pair have too much on their hands to let them both come"],
  // Book XIII
  ["and raising the cry battle", "and raising the cry of battle"],
  ["valiant warriors; all did he exhort", "valiant warriors; all these did he exhort"],
  ["but stood stock still like pillar", "but stood stock still like a pillar"],
  ["a redoubtable dispenser of death battle", "a redoubtable dispenser of death in battle"],
  ["bow itself, so that to his life he retreated", "bow itself, so that to save his life he retreated"],
  // Book XIV
  ["still in dudgeon at his ship; we shall", "still in dudgeon at his ships; we shall"],
  // Book XV
  ["their hounds on to a homed stag", "their hounds on to a horned stag"],
  ["hand-to-hand encounter-the Trojans", "hand-to-hand encounter—the Trojans"],
  ["they fought some round one and some round another", "they fought some round one ship and some round another"],
  ["of Mastor has fallen, he came to live", "of Mastor has fallen, he who came to live"],
  ["son of Lampus sprang upon Lampus was", "son of Lampus sprang upon him; Lampus was"],
  ["was about so to order that the Trojans", "was about so to order it that the Trojans"],
  // Book XVI
  ["murderous Hector rings in my cars", "murderous Hector rings in my ears"],
  ["are feasting upon a homed stag", "are feasting upon a horned stag"],
  ["this done he rinsed it clean water", "this done he rinsed it in clean water"],
  ["as Erylaus was on coming to attack him", "as Erylaus was coming on to attack him"],
  ["much people with him, and himself the foremost", "much people with him, and as himself the foremost"],
  ["din now rose from earth-clash", "din now rose from earth—clash"],
  ["over him, and you may rule him", "over him, and you may kill him"],
  ["body of Cebriones. As two lions fight", "body of Cebriones. As two famished lions fight"],
  ["spreading cornel; the top of the trees", "spreading cornel; the tops of the trees"],
  ["like a god for a time, then, O Patroclus", "like a god for a fourth time, then, O Patroclus"],
  // Book XVII
  ["up with his shield like wall before him", "up with his shield like a wall before him"],
  // Book XVIII
  ["a trumpet that sounds alarm then the foe", "a trumpet that sounds alarm when the foe"],
  // Book XIX
  ["that of a god came to him with the", "that of a god came up to him with the"],
  ["back with him to Phthia, we should have", "back with him to Phthia, where we should have"],
  ["Nestor, Idomeneus, and the knight Phoenix", "Nestor, Idomeneus, and the old knight Phoenix"],
  ["Then fleet Xanthus answered under the yoke", "Then fleet Xanthus answered from under the yoke"],
  // Book XX
  ["river whom men can Scamander", "river whom men call Scamander"],
  ["use of our bandying hard like women", "use of our bandying hard words like women"],
  ["vaunted over him saying, “You be low", "vaunted over him saying, “You lie low"],
  ["was rushing about among front ranks", "was rushing about among the front ranks"],
  // Book XXI
  ["till twilight fades, and darkness is over the earth", "till twilight fades, and darkness is over all the earth"],
  ["that had been slain was rifting about", "that had been slain was drifting about"],
  ["two of us unite to save this man", "two of us unite to stay this man"],
  ["Furthermore I swear never again will I", "Furthermore I swear that never again will I"],
  // Book XXII
  ["with sword or spear-hounds", "with sword or spear—hounds"],
  ["She tore the attiring from her head", "She tore the tiring from her head"],
  // Book XXIII
  ["wash the clotted gore from this body", "wash the clotted gore from his body"],
  ["a holy hecatomb; fifty she-goats", "a holy hecatomb; fifty he-goats"],
];

/** Corrects the sections' paragraphs (after parsing, where the wrapped lines are joined). */
function withErrata(sections) {
  const used = new Map();
  for (const section of sections) {
    section.paragraphs = section.paragraphs.map((paragraph) =>
      ERRATA.reduce((text, [slip, print]) => {
        if (!text.includes(slip)) return text;
        used.set(slip, (used.get(slip) ?? 0) + text.split(slip).length - 1);
        return text.replace(slip, print);
      }, paragraph),
    );
  }
  const missed = ERRATA.filter(([slip]) => used.get(slip) !== 1);
  if (missed.length) throw new Error(`iliad: errata not found once: ${missed.map(([slip]) => `"${slip}"`).join(", ")}`);
  return sections;
}

const PROSE = {
  id: "iliad",
  // The contents list indents its entries, so only the body's flush-left headings match.
  headings: [{ re: /^BOOK ([IVXL]+)\.?\s*$/, label: (m) => `Book ${m[1]}` }],
  // Butler's summary of each book.
  subtitles: "always",
};

/** groupProse's caps (PROSE_DEFAULTS): it drops a passage over HARD_MAX and a fragment under MIN_KEEP. */
const HARD_MAX = 650;
const MIN_KEEP = 40;
/** The longest piece of a cut sentence, leaving room for the quotation marks it may need. */
const PIECE_MAX = 600;

/** Cuts a sentence longer than a card at its clauses, into as few pieces of 100–600 characters as it can. */
function cutClauses(sentence) {
  const at = (re) => [...sentence.matchAll(re)].map((m) => m.index + m[0].length);
  // After a full stop (a dropped passage may hold more than one sentence), a clause or a dash; else a comma.
  for (const marks of [/[.!?][’”]*(?= )|[;:](?= )|—(?=\S)/g, /[.!?][’”]*(?= )|[;:,](?= )|—(?=\S)/g]) {
    const cuts = at(marks);
    for (let pieces = Math.ceil(sentence.length / PIECE_MAX); pieces <= cuts.length + 1; pieces++) {
      let best = null;
      // Every choice of pieces − 1 cuts, in order.
      const choose = (from, left, chosen) => {
        if (left === 0) {
          const bounds = [0, ...chosen, sentence.length];
          const parts = bounds.slice(1).map((end, i) => sentence.slice(bounds[i], end).trim());
          if (parts.some((part) => part.length > PIECE_MAX || part.length < 100)) return;
          // A piece opening in lower case reads as cut; balanced lengths read best.
          const cost =
            parts.slice(1).filter((part) => /^\p{Ll}/u.test(part)).length * 1000 +
            parts.reduce((sum, part) => sum + (part.length - sentence.length / pieces) ** 2, 0) / 1000;
          if (!best || cost < best.cost) best = { parts, cost };
          return;
        }
        for (let i = from; i < cuts.length; i++) choose(i + 1, left - 1, [...chosen, cuts[i]]);
      };
      choose(0, pieces - 1, []);
      if (best) return best.parts;
    }
  }
  throw new Error(`iliad: cannot cut "${sentence.slice(0, 60)}…"`);
}

/**
 * groupProse with nothing left out, as units { text, opens?, closes? } in reading order. Each passage
 * is found in the section's text (groupProse joins sentences and paragraphs with a space) to learn the
 * quotation marks groupProse added at its ends; what it dropped is put back where it was.
 */
function groupWhole(paragraphs, groupProse) {
  const dropped = [];
  const passages = groupProse(paragraphs, { onDrop: (text) => dropped.push(text) });
  const source = paragraphs.join(" ");
  const offsets = paragraphs.map((_, i) => paragraphs.slice(0, i).reduce((sum, p) => sum + p.length + 1, 0));
  /** Quotations open at a position, as groupProse counts them (a paragraph may continue one). */
  const depthAt = (position) => {
    const i = offsets.findLastIndex((offset) => offset <= position);
    const start = continuesQuotation(paragraphs[i], "curly") ? 1 : 0;
    return quoteDepthAfter(source.slice(offsets[i], position), "curly", start);
  };
  const find = (text, from) => {
    // The earliest match: with the passage's “, or without it when groupProse added it.
    const hits = [0, 1]
      .filter((lead) => lead === 0 || text.startsWith("“"))
      .map((lead) => ({ lead, at: source.indexOf(text.slice(lead, lead + 60), from) }))
      .filter(({ at }) => at >= 0)
      .sort((a, b) => a.at - b.at);
    if (!hits.length) throw new Error(`iliad: passage not found: "${text.slice(0, 60)}"`);
    return hits[0];
  };

  let cursor = 0;
  const units = passages.map((text) => {
    const { lead, at } = find(text, cursor);
    cursor = at + 1;
    const core = text.slice(lead);
    const closes = !source.startsWith(core, at) && core.endsWith("”") && source.startsWith(core.slice(0, -1), at);
    return { at, text, ...(lead ? { opens: "“" } : {}), ...(closes ? { closes: "”" } : {}) };
  });

  cursor = 0;
  for (const text of dropped) {
    const at = source.indexOf(text, cursor);
    if (at < 0) throw new Error(`iliad: dropped text not found: "${text.slice(0, 60)}"`);
    cursor = at + text.length;
    const next = units.findIndex((unit) => unit.at > at);
    if (text.length < MIN_KEEP) {
      // A fragment opens the passage right after it (inside its reopened quotation, if any).
      const after = units[next];
      if (after && after.at === at + text.length + 1 && after.text.length + text.length + 1 <= HARD_MAX) {
        after.text = after.opens ? `“${text} ${after.text.slice(1)}` : `${text} ${after.text}`;
        after.at = at;
        continue;
      }
      throw new Error(`iliad: fragment "${text}" has no passage to open`);
    }
    // A sentence too long for a card, in pieces; a piece inside a speech is closed and reopened.
    let depth = depthAt(at);
    const pieces = cutClauses(text).map((piece) => {
      const opens = depth > 0;
      depth = quoteDepthAfter(piece, "curly", depth);
      const closes = depth > 0;
      return { at, text: `${opens ? "“" : ""}${piece}${closes ? "”" : ""}`, ...(opens ? { opens: "“" } : {}), ...(closes ? { closes: "”" } : {}) };
    });
    units.splice(next < 0 ? units.length : next, 0, ...pieces);
  }
  return units.map(({ text, opens, closes }) => ({ text, ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) }));
}

export default {
  id: "iliad",
  title: "The Iliad",
  language: "en",
  author: "Homer · tr. Samuel Butler",
  category: "plays-epics",
  yearLabel: "c. 8th c. BC / 1898",
  description: "All twenty-four books in Butler's prose, from the anger of Achilles to the funeral of Hector tamer of horses.",
  books: [
    {
      title: "The Iliad",
      gutenberg: 2199,
      units: (raw, { parseProse, groupProse }) =>
        withErrata(parseProse(raw, PROSE)).flatMap((section) => groupWhole(section.paragraphs, groupProse).map((unit) => ({ section: section.label, ...unit }))),
    },
  ],
};

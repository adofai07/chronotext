// The Emperor's New Clothes (Kejserens nye Klæder, 1837), Hans Christian Andersen, from Hans Andersen's
// Fairy Tales, Second Series, edited by J. H. Stickney (Ginn and Company, 1915): Project Gutenberg #32572.
// The edition names no translator: the preface to its First Series says the text was "based upon a
// sentence-by-sentence comparison of the four or five translations current in Europe and America", so
// the editor is credited.
//
// The built-in "tale" kind cuts the tale from its heading to the next one's (Great Claus and Little
// Claus), drops the illustrations and groups 1–2 sentences a passage, labelled by stage of the story.
// The opening word keeps the edition's capitals ("MANY years ago there was an emperor").

export default {
  id: "emperors-new-clothes",
  title: "The Emperor's New Clothes",
  language: "en",
  author: "Hans Christian Andersen · ed. J. H. Stickney",
  category: "fairy-tales-kids",
  yearLabel: "1837",
  description: "From Hans Andersen's Fairy Tales: two swindlers at empty looms, a court that admires the cloth and the child who says the emperor has nothing on.",
  books: [
    {
      title: "The Emperor's New Clothes",
      gutenberg: 32572,
      kind: "tale",
      tale: { start: /^THE EMPEROR'S NEW CLOTHES$/, end: /^GREAT CLAUS AND LITTLE CLAUS$/ },
    },
  ],
};

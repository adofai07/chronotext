// The Little Mermaid (Den lille Havfrue, 1837), Hans Christian Andersen, from Hans Andersen's Fairy
// Tales, Second Series, edited by J. H. Stickney (Ginn and Company, 1915): Project Gutenberg #32572.
// The edition names no translator: the preface to its First Series says the text was "based upon a
// sentence-by-sentence comparison of the four or five translations current in Europe and America", so
// the editor is credited. That preface owns to "a slight abridgment" in two of the longer stories; this
// one is whole (checked sentence by sentence against Gutenberg's other complete texts, #27200 and #17860).
//
// The built-in "tale" kind cuts the tale from its heading to the next one's (Buckwheat), drops the
// illustrations and groups 1–2 sentences a passage, labelled by stage of the story. The opening word
// keeps the edition's capitals ("FAR out in the ocean"), as A Christmas Carol keeps "MARLEY was dead".

export default {
  id: "little-mermaid",
  title: "The Little Mermaid",
  language: "en",
  author: "Hans Christian Andersen · ed. J. H. Stickney",
  category: "fairy-tales-kids",
  yearLabel: "1837",
  description: "From Hans Andersen's Fairy Tales: the Sea King's youngest daughter, the sea witch's bargain and the daughters of the air.",
  books: [{ title: "The Little Mermaid", gutenberg: 32572, kind: "tale", tale: { start: /^THE LITTLE MERMAID$/, end: /^BUCKWHEAT$/ } }],
};

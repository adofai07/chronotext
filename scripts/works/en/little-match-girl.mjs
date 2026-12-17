// The Little Match Girl (Den lille Pige med Svovlstikkerne, 1845), Hans Christian Andersen, translated
// by Charles Boner: A Christmas Greeting, a Series of Stories (James Miller, New York, c. 1864), Project
// Gutenberg #31103. The volume adds six tales to the seven of Andersen's A Christmas Greeting to my
// English Friends (1847). Boner's letter "To the Young Readers" closes it: he began translating them in
// Andersen's room, having read "The Little Girl with the Matches" there while Andersen was out, and his
// signature carries the note "By whom several of the stories in this volume were translated".
// Gutenberg's #1597 has the same translation word for word, but names no translator.
//
// The built-in "tale" kind cuts the tale from its heading to the next one's (The Red Shoes), drops the
// illustration and the rule between the stories, and groups 1–2 sentences a passage, labelled by stage
// of the story. "Rischt!" is Boner's sound of the match striking.

export default {
  id: "little-match-girl",
  title: "The Little Match Girl",
  language: "en",
  author: "Hans Christian Andersen · tr. Charles Boner",
  category: "fairy-tales-kids",
  yearLabel: "1845",
  description: "From A Christmas Greeting: bare feet in the snow on the last evening of the year, a vision in every match and the grandmother who comes for her.",
  books: [{ title: "The Little Match Girl", gutenberg: 31103, kind: "tale", tale: { start: /^THE LITTLE MATCH GIRL\.$/, end: /^THE RED SHOES\.$/ } }],
};

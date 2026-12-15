/** The 66-book Protestant canon (KJV order) with chapter counts, used to name and verify books. */
export const BIBLE_CANON = [
  ["Genesis", 50], ["Exodus", 40], ["Leviticus", 27], ["Numbers", 36], ["Deuteronomy", 34],
  ["Joshua", 24], ["Judges", 21], ["Ruth", 4], ["1 Samuel", 31], ["2 Samuel", 24],
  ["1 Kings", 22], ["2 Kings", 25], ["1 Chronicles", 29], ["2 Chronicles", 36], ["Ezra", 10],
  ["Nehemiah", 13], ["Esther", 10], ["Job", 42], ["Psalms", 150], ["Proverbs", 31],
  ["Ecclesiastes", 12], ["Song of Solomon", 8], ["Isaiah", 66], ["Jeremiah", 52], ["Lamentations", 5],
  ["Ezekiel", 48], ["Daniel", 12], ["Hosea", 14], ["Joel", 3], ["Amos", 9],
  ["Obadiah", 1], ["Jonah", 4], ["Micah", 7], ["Nahum", 3], ["Habakkuk", 3],
  ["Zephaniah", 3], ["Haggai", 2], ["Zechariah", 14], ["Malachi", 4],
  ["Matthew", 28], ["Mark", 16], ["Luke", 24], ["John", 21], ["Acts", 28],
  ["Romans", 16], ["1 Corinthians", 16], ["2 Corinthians", 13], ["Galatians", 6], ["Ephesians", 6],
  ["Philippians", 4], ["Colossians", 4], ["1 Thessalonians", 5], ["2 Thessalonians", 3], ["1 Timothy", 6],
  ["2 Timothy", 4], ["Titus", 3], ["Philemon", 1], ["Hebrews", 13], ["James", 5],
  ["1 Peter", 5], ["2 Peter", 3], ["1 John", 5], ["2 John", 1], ["3 John", 1],
  ["Jude", 1], ["Revelation", 22],
].map(([name, chapters]) => ({ name, chapters }));

/**
 * Verses that modern critical-text translations (including the BSB) leave out; their numbers are
 * skipped so the following verses keep their standard references. Keyed "Book chapter".
 */
export const OMITTED_VERSES = {
  "Matthew 17": [21], "Matthew 18": [11], "Matthew 23": [14],
  "Mark 7": [16], "Mark 9": [44, 46], "Mark 11": [26], "Mark 15": [28],
  "Luke 17": [36], "Luke 23": [17], "John 5": [4],
  "Acts 8": [37], "Acts 15": [34], "Acts 24": [7], "Acts 28": [29], "Romans 16": [24],
};

/** The fifteen books of the Book of Mormon: Gutenberg heading, name, chapter count. */
export const MORMON_CANON = [
  ["THE FIRST BOOK OF NEPHI", "1 Nephi", 22], ["THE SECOND BOOK OF NEPHI", "2 Nephi", 33], ["THE BOOK OF JACOB", "Jacob", 7],
  ["THE BOOK OF ENOS", "Enos", 1], ["THE BOOK OF JAROM", "Jarom", 1], ["THE BOOK OF OMNI", "Omni", 1],
  ["THE WORDS OF MORMON", "Words of Mormon", 1], ["THE BOOK OF MOSIAH", "Mosiah", 29], ["THE BOOK OF ALMA", "Alma", 63],
  ["THE BOOK OF HELAMAN", "Helaman", 16], ["THIRD BOOK OF NEPHI", "3 Nephi", 30], ["FOURTH NEPHI", "4 Nephi", 1],
  ["THE BOOK OF MORMON", "Mormon", 9], ["THE BOOK OF ETHER", "Ether", 15], ["THE BOOK OF MORONI", "Moroni", 10],
].map(([heading, name, chapters]) => ({ heading, name, chapters }));

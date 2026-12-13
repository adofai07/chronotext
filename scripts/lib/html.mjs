// Converts the 9/11 Commission Report's HTML chapter pages into plain text that the prose parser
// understands: "CHAPTER n | TITLE" and "SECTION n.m TITLE" heading lines and blank-line separated
// paragraphs.

const ENTITIES = { nbsp: " ", amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", mdash: "—", ndash: "–", hellip: "…", eacute: "é" };

export function decodeEntities(text) {
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (entity, code) => {
    if (code[0] === "#") {
      const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : entity;
    }
    return ENTITIES[code.toLowerCase()] ?? entity;
  });
}

const stripTags = (html) => decodeEntities(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

/** One 9/11 Report chapter page → plain text with CHAPTER/SECTION heading lines. */
export function commissionChapterToText(html) {
  const start = html.search(/<h2 align="center">/i);
  const end = html.indexOf("<!-- SideNav");
  if (start < 0 || end < 0) throw new Error("9/11 Report: unexpected chapter page layout");
  let body = html.slice(start, end);
  body = body
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<table[\s\S]*?<\/table>/gi, " ") // timelines, charts
    .replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, "") // endnote numbers
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/i, (_, inner) => {
      const [, number, title] = /^(\d+)\s*(.*)$/.exec(stripTags(inner)) ?? [];
      return `\n\nCHAPTER ${number} | ${title}\n\n`;
    })
    .replace(/<h[34][^>]*>([\s\S]*?)<\/h[34]>/gi, (_, inner) => `\n\nSECTION ${stripTags(inner)}\n\n`)
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/?(p|blockquote|div|li|ul|ol|td|tr)\b[^>]*>/gi, "\n\n");
  return body
    .split(/\n\s*\n/)
    .map((block) => (/^(CHAPTER|SECTION) /.test(block.trim()) ? block.trim() : stripTags(block)))
    .filter(Boolean)
    .join("\n\n");
}

/** Wraps plain text in Gutenberg-style START/END markers so the shared parsers can read it. */
export function asGutenbergText(text, title) {
  return `*** START OF THE PROJECT GUTENBERG EBOOK ${title} ***\n\n${text}\n\n*** END OF THE PROJECT GUTENBERG EBOOK ${title} ***`;
}

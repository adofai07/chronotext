export declare const SENTENCE_ENDINGS: string[];
export declare const PARAGRAPH_ENDINGS: string[];
export declare const QUOTATIVE: RegExp;
export declare const CLAUSE_ENDINGS: string[][];
export declare const PASSAGE_END: RegExp;
export declare function sentenceEnd(word: string, next: string | undefined, ...after: string[]): boolean;
export declare function clauseEnd(word: string, next: string | undefined): 0 | 1 | 2;
export declare function splitSentences(paragraph: string): string[];
export declare function splitClauses(sentence: string, options: { max: number }): string[];
export declare function groupSentences(
  paragraphs: string[],
  options?: { lang?: string; min?: number; target?: number; max?: number; maxSentences?: number; minKeep?: number; hardMax?: number },
): { text: string; cut: boolean }[];

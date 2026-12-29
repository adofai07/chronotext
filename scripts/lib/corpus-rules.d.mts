export declare function markupFor(lang?: string): RegExp;
export declare function sentenceEndFor(lang?: string): RegExp;
export declare function endsComplete(text: string, lang?: string): boolean;
export declare function quotesUnpaired(text: string, lang?: string): boolean;
export declare function curlyUnpaired(text: string, lang?: string): boolean;
export declare function spacingFault(text: string, lang?: string): { index: number; found: string; expected: string } | null;
export declare const TALE_STAGES: Record<string, readonly string[]>;
export declare function taleStagesFor(lang?: string): readonly string[];

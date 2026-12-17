export declare const LANGUAGE_SCALE: Record<string, number>;
export declare function scaleFor(lang?: string): number;
export declare function scaled(chars: number, lang?: string): number;
export declare const SENTENCE_JOINER: Record<string, string>;
export declare function joinerFor(lang?: string): string;
export declare function withLanguage<T extends { joinBefore?: string }>(units: T[], lang: string, workLang: string): (T & { lang?: string })[];
export declare const OLD_SYLLABLE: RegExp;
export declare function readerLength(text: string, oldHangul?: boolean): number;

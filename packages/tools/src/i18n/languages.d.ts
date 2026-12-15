export interface Language {
  /** As in <html lang>. In lower case it is also the address prefix: /es/. */
  code: string;
  /** In the language itself, for the picker. */
  name: string;
  live: boolean;
}
export declare const LANGUAGES: Language[];
/** '' for English, '/es' for Spanish. */
export declare const prefixOf: (code: string) => string;

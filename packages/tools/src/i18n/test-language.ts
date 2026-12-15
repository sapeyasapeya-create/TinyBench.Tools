// The test language: English made longer and accented, as in "[Mérgé PDF ~~~]". Text that shows up
// plain was never put in a message file, and text that is cut off will be cut off in German too.
// For the playground and tests only: nothing in the library or the site may import this file, so it
// can't reach the live site (tests/i18n.spec.ts checks).
import { configureTools } from '../config';
import { setDisguise, type Message } from './index';

export const TEST_LANGUAGE = 'en-XA';

const ACCENTS: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', y: 'ý', A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú', C: 'Ç', c: 'ç', n: 'ñ' };

function dress(text: string): string {
  // {values} and <tags> stay as they are.
  const out = text.replace(/\{\w+\}|<\/?\w+>|[a-zA-Z]/g, (s) => (s.length > 1 ? s : ACCENTS[s] ?? s));
  return `[${out} ${'~'.repeat(Math.max(1, Math.ceil(text.length * 0.35)))}]`;
}

export const disguise = (m: Message): Message =>
  typeof m === 'string' ? dress(m) : (Object.fromEntries(Object.entries(m).map(([k, v]) => [k, dress(v)])) as Message);

export function useTestLanguage() {
  configureTools({ language: TEST_LANGUAGE });
  setDisguise(disguise);
}

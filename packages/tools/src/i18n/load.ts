// Loads translations (src/i18n/<language>/<id>.json), each its own small file. English is part of
// the code that uses it, so English pages load nothing here.
import { addMessages, wanted } from './index';
import { toolsConfig } from '../config';

const asked = new Map<string, Promise<void>>();

function load(language: string, id: string): Promise<void> {
  const path = `./${language}/${id}.json`;
  let p = asked.get(path);
  if (!p) {
    // A file that is missing or fails to load leaves that text in English.
    p = import('./files').then(({ files }) => files[path]?.()).then((texts) => { if (texts) addMessages(language, id, texts); }, () => { asked.delete(path); });
    asked.set(path, p);
  }
  return p;
}

/** Runs `code` (a tool's import) and loads its messages with it. `id` starts loading right away. */
export async function withMessages<T>(id: string, code: () => Promise<T>): Promise<T> {
  const { language } = toolsConfig();
  if (language === 'en') return code();
  // The site's test build (npm run build:langs). The condition is false in a release, so this isn't in it.
  if (import.meta.env.PUBLIC_TB_TEST_LANG === '1' && language === 'en-XA') (await import('./test-language')).useTestLanguage();
  const first = load(language, id);
  const m = await code();
  // The code has now named every message file it uses, shared parts included.
  await Promise.all([first, ...[...wanted].map((w) => load(language, w))]);
  return m;
}

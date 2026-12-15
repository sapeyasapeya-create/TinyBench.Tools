// The installed app in a language other than English: its own start page and the same id, so it
// is still one app. English is public/manifest.webmanifest.
import { readFileSync } from 'node:fs';
import { messages } from '@pshetye/tools/i18n';
import { prefixOf } from '@pshetye/tools/i18n/languages.js';
import { translations } from '../../lib/languages';
import en from '../../i18n/en/manifest';

const t = messages('manifest', en);
export const getStaticPaths = () => translations.map(({ code }) => ({ params: { lang: prefixOf(code).slice(1) }, props: { code } }));

export function GET({ props }: { props: { code: string } }) {
  const m = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));
  m.lang = props.code;
  m.description = t('description');
  m.start_url = `${prefixOf(props.code)}/?source=pwa`;
  for (const s of m.screenshots) s.label = t(s.form_factor === 'wide' ? 'wide' : 'narrow');
  return new Response(JSON.stringify(m, null, 2));
}

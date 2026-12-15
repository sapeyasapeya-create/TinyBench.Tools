// Checked by `npm run typecheck`, never run: mistakes in message calls must be type errors (#61).
import { messages } from '../src/i18n';

const t = messages('types', {
  plain: 'Hi',
  named: 'Saved as {name}',
  pages: { one: '{n} page', other: '{n} pages in {file}' },
  link: 'Read <a>the guide</a> for {file}',
});
t('plain');
t('named', { name: 'a.pdf' });
t('pages', { n: 2, file: 'a.pdf' });
t.rich('link', { a: (c) => c }, { file: 'a.pdf' });
// @ts-expect-error unknown key
t('nope');
// @ts-expect-error missing value
t('named');
// @ts-expect-error wrong value name
t('named', { nam: 'a.pdf' });
// @ts-expect-error missing count
t('pages', { file: 'a.pdf' });
// @ts-expect-error a message with tags needs t.rich
t('link', { file: 'a.pdf' });
// @ts-expect-error missing tag
t.rich('link', {}, { file: 'a.pdf' });

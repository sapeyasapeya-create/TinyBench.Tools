import { createRoot } from 'react-dom/client';
import '../../src/styles/index.css';
import './playground.css';
import { categories, configureTools, flowBySlug, liveFlows, toolBySlug, toolsIn, Tool } from '../../src';
import * as handoff from '../../src/lib/handoff';
import { lazy, Suspense } from 'react';

const AiSelfTest = lazy(() => import('./ai-selftest'));

// Theme: ?theme=<id> (any [data-theme] block in tokens.css).
const theme = new URLSearchParams(location.search).get('theme');
if (theme) document.documentElement.dataset.theme = theme;

// Language: ?lang=<code>. en-XA is the test language (src/i18n/test-language.ts).
const lang = new URLSearchParams(location.search).get('lang');
if (lang) {
  configureTools({ language: lang });
  document.documentElement.lang = lang;
  if (lang === 'en-XA') (await import('../../src/i18n/test-language')).useTestLanguage();
}

function Index() {
  return (
    <main className="pg">
      <h1>@pshetye/tools playground</h1>
      {categories.map((c) => (
        <section key={c.id}>
          <h2>{c.name}</h2>
          <ul>{toolsIn(c.id).map((t) => <li key={t.slug}><a href={`/tools/${t.slug}/`}>{t.name}</a> <span className="muted">{t.summary}</span></li>)}</ul>
        </section>
      ))}
      <section>
        <h2>Flows</h2>
        <ul>{liveFlows.map((f) => <li key={f.slug}><a href={`/flows/${f.slug}/`}>{f.name}</a> <span className="muted">{f.summary}</span></li>)}</ul>
      </section>
    </main>
  );
}

function ToolPage({ slug }: { slug: string }) {
  const meta = toolBySlug.get(slug) ?? flowBySlug.get(slug);
  if (!meta) return <main className="pg"><h1>Not found</h1><a href="/">All tools</a></main>;
  document.title = `${meta.name} | playground`;
  return (
    <main className="pg">
      <p><a href="/">← All tools</a></p>
      <h1>{meta.name}</h1>
      <p className="muted">{meta.summary}</p>
      <div className="tool-root"><Tool slug={slug} /></div>
    </main>
  );
}

const m = location.pathname.match(/^\/(?:tools|flows)\/([^/]+)\/?$/);
// Tests hand files over like a site's drop router would (tests/handoff.spec.ts).
(window as unknown as { handoff: typeof handoff }).handoff = handoff;
const page = location.pathname.startsWith('/ai-selftest')
  ? <Suspense fallback={null}><AiSelfTest /></Suspense>
  : m ? <ToolPage slug={m[1]} /> : <Index />;
createRoot(document.getElementById('app')!).render(page);

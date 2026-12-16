// Install button (TOOL-144). Where the browser offers installing (Chrome, Edge, Android) the
// button opens its prompt; elsewhere (Safari, Firefox) it opens short steps in #tb-install.
// Loaded with defer in <head>, so the prompt event is caught however early it fires.
(() => {
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let deferred = null;
  const buttons = () => document.querySelectorAll('[data-install]');
  const hide = () => buttons().forEach((b) => (b.hidden = true));
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; });
  window.addEventListener('appinstalled', () => { deferred = null; hide(); });

  // The page's language, if it isn't English (src/i18n/en/scripts.ts, #tb-page).
  const own = JSON.parse(document.getElementById('tb-page')?.textContent || '{}').messages?.scripts ?? {};
  const s = (key, english) => own[key] ?? english;
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const steps = ios
    ? [s('iosShare', 'Tap Share. If you don\'t see it, tap ••• first.'), s('iosAdd', 'Choose Add to Home Screen.'), s('iosDone', 'Turn on Open as Web App, if it\'s there, and tap Add.')]
    : /Firefox\//.test(ua)
      ? /Android/.test(ua)
        ? [s('foxMenu', 'Open the browser menu (⋮).'), s('foxInstall', 'Choose Install, or Add to Home screen.')]
        : [s('foxNo', 'On Windows, recent versions of Firefox can add this page to the taskbar: look for the icon in the address bar.'), s('foxBookmark', 'No icon? Bookmark this page instead. Most tools keep working offline once you have opened them.'), s('foxOther', 'Or open TinyBench in Chrome, Edge or Safari to install it.')]
      : /Safari\//.test(ua) && !/Chrome|Chromium|Edg\//.test(ua)
        ? [s('safariMenu', 'Open the File menu.'), s('safariDock', 'Choose Add to Dock.'), s('safariDone', 'Click Add.')]
        : [s('menu', 'Open the browser menu (⋮ or …).'), s('menuInstall', 'Choose Install TinyBench, or Cast, save and share → Install page as app.'), s('menuHave', 'If you don\'t see it, TinyBench may already be installed: look in your apps.')];

  document.addEventListener('DOMContentLoaded', () => {
    if (installed()) return hide(); // already running as an app
    document.addEventListener('click', async (e) => {
      if (!e.target.closest?.('[data-install]')) return;
      if (deferred) {
        const p = deferred;
        deferred = null;
        p.prompt();
        if ((await p.userChoice).outcome === 'accepted') hide();
        return;
      }
      const d = document.getElementById('tb-install');
      if (!d) return;
      d.querySelector('ol').replaceChildren(...steps.map((s) => Object.assign(document.createElement('li'), { textContent: s })));
      d.showModal();
    });
  });
})();

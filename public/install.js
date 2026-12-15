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
    ? [s('iosShare', 'Tap the Share button in Safari.'), s('iosAdd', 'Choose Add to Home Screen.'), s('iosDone', 'Tap Add.')]
    : /Firefox\//.test(ua)
      ? /Android/.test(ua)
        ? [s('foxMenu', 'Open the Firefox menu (⋮).'), s('foxInstall', 'Choose Install, or Add to Home screen.')]
        : [s('foxNo', 'Firefox on a computer can\'t install sites as apps yet.'), s('foxBookmark', 'Bookmark this page instead: once you have opened a tool, it keeps working offline.'), s('foxOther', 'Or open TinyBench in Chrome, Edge or Safari to install it.')]
      : /Safari\//.test(ua) && !/Chrome|Chromium|Edg\//.test(ua)
        ? [s('safariMenu', 'In Safari, open the File menu.'), s('safariDock', 'Choose Add to Dock.'), s('safariDone', 'Click Add.')]
        : [s('menu', 'Open the browser menu (⋮ or …).'), s('menuInstall', 'Choose Install TinyBench, or Cast, save and share → Install page as app.'), s('menuHave', 'If you don\'t see it, TinyBench may already be installed: look in your apps.')];

  document.addEventListener('DOMContentLoaded', () => {
    if (installed()) return; // already running as an app: buttons stay hidden
    buttons().forEach((b) => (b.hidden = false));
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

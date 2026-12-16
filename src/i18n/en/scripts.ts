/**
 * Text of public/install.js and public/upload-meter.js. Those files are served as they are, so they
 * hold this English themselves; tests/languages.spec.ts checks that the two match.
 */
export default {
  bytesOne: 'byte',
  bytesOther: 'bytes',
  online: 'Online',
  offline: 'Offline, still working',
  iosShare: 'Tap Share. If you don\'t see it, tap ••• first.',
  iosAdd: 'Choose Add to Home Screen.',
  iosDone: 'Turn on Open as Web App, if it\'s there, and tap Add.',
  foxMenu: 'Open the browser menu (⋮).',
  foxInstall: 'Choose Install, or Add to Home screen.',
  foxNo: 'On Windows, recent versions of Firefox can add this page to the taskbar: look for the icon in the address bar.',
  foxBookmark: 'No icon? Bookmark this page instead. Most tools keep working offline once you have opened them.',
  foxOther: 'Or open TinyBench in Chrome, Edge or Safari to install it.',
  safariMenu: 'Open the File menu.',
  safariDock: 'Choose Add to Dock.',
  safariDone: 'Click Add.',
  menu: 'Open the browser menu (⋮ or …).',
  menuInstall: 'Choose Install TinyBench, or Cast, save and share → Install page as app.',
  menuHave: 'If you don\'t see it, TinyBench may already be installed: look in your apps.',
} as const;

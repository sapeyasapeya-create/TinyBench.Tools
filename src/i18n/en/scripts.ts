/**
 * Text of public/install.js and public/upload-meter.js. Those files are served as they are, so they
 * hold this English themselves; tests/languages.spec.ts checks that the two match.
 */
export default {
  bytesOne: 'byte',
  bytesOther: 'bytes',
  online: 'Online',
  offline: 'Offline, still working',
  iosShare: 'Tap the Share button in Safari.',
  iosAdd: 'Choose Add to Home Screen.',
  iosDone: 'Tap Add.',
  foxMenu: 'Open the Firefox menu (⋮).',
  foxInstall: 'Choose Install, or Add to Home screen.',
  foxNo: 'Firefox on a computer can\'t install sites as apps yet.',
  foxBookmark: 'Bookmark this page instead: once you have opened a tool, it keeps working offline.',
  foxOther: 'Or open TinyBench in Chrome, Edge or Safari to install it.',
  safariMenu: 'In Safari, open the File menu.',
  safariDock: 'Choose Add to Dock.',
  safariDone: 'Click Add.',
  menu: 'Open the browser menu (⋮ or …).',
  menuInstall: 'Choose Install TinyBench, or Cast, save and share → Install page as app.',
  menuHave: 'If you don\'t see it, TinyBench may already be installed: look in your apps.',
} as const;

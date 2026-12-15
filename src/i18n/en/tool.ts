/** The frame around every tool and flow. The tool's own words are in the registry (#63). */
export default {
  title: '{tool}: free, private, no upload · TinyBench.Tools',
  how: 'How it works',
  privacy: 'Privacy',
  offline: 'Offline',
  offlineReady: 'Works offline. The site saves itself for offline use on your first visit.',
  offlineOnline: 'Needs a connection to reach the address you enter. A server on your own machine works with no internet.',
  offlineDownload: 'Works offline after a one-time download of {needs}.',
  offlinePartly: 'Works offline. {feature} needs a one-time download of {needs}.',
  questions: 'Questions',
  more: 'More {category} tools',
  about: 'About {tool}',
  needsBrowser: 'Requires JavaScript and a current web browser.',
} as const;

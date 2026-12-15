export default {
  reading: 'Reading page {page} of {total}…',
  loadingOcr: 'Loading OCR…',
  words: { one: '{n} word', other: '{n} words' },
  markers: 'Page markers',
  /** The line above each page in the text. */
  marker: '--- Page {page} ---',
  find: 'Find in text…',
  findLabel: 'Find in text',
  /** One search result: the page, and how often the text is on it. */
  found: 'page {page} ({count})',
  noMatches: 'No matches.',
} as const;

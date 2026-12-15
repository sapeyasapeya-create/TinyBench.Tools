/** What is wrong with a piece of JSON (src/lib/json-error.ts). */
export default {
  unexpectedChar: 'Unexpected character',
  openString: 'Unterminated string',
  lineBreak: 'Line break inside a string',
  controlChar: 'Control character inside a string',
  badUnicode: 'Bad \\u escape',
  badEscape: 'Bad escape',
  badNumber: 'Bad number',
  unexpectedEnd: 'Unexpected end of JSON',
  trailingComma: 'Trailing comma',
  quoteNames: 'Use double quotes for names',
  quoteStrings: 'Use double quotes for strings',
  expectedName: 'Expected a quoted name',
  expectedColon: 'Expected “:”',
  expectedCommaBrace: 'Expected “,” or “}”',
  expectedCommaBracket: 'Expected “,” or “]”',
  textAfter: 'Unexpected text after the JSON',
  /** {reason} is one of the messages above. */
  at: '{reason} (line {line}, column {column})',
} as const;

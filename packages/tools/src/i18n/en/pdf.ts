/** Errors every PDF tool can show (src/lib/pdf.ts). */
export default {
  encodeFailed: 'Could not encode image',
  locked: 'This PDF is password-protected. Remove the password first with Unlock PDF.',
  damaged: 'Could not read this PDF. It may be damaged.',
  /** {text} is what the person typed, like "4-x". */
  notARange: '“{text}” is not a page or range.',
  outside: '“{text}” is outside pages 1–{last}.',
  noPages: 'Enter at least one page or range.',
} as const;

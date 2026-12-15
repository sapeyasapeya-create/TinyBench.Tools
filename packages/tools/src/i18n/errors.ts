// Errors from workers. A worker can't see the page's language, so it throws a CodedError and posts
// errorReply(err); the page turns that into text with errorText() (./error-text).
import type en from './en/errors';

export type ErrorCode = keyof typeof en;
export type ErrorValues = Record<string, string | number>;
/** What a worker posts: a code for our own errors, or the text of an error from the browser or a library. */
export type ErrorReply = string | { code: ErrorCode; values?: ErrorValues };

export class CodedError extends Error {
  constructor(readonly code: ErrorCode, readonly values?: ErrorValues) { super(code); }
}

export const errorReply = (err: unknown): ErrorReply =>
  err instanceof CodedError ? { code: err.code, values: err.values } : (err as Error)?.message || String(err);

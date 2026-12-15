// The page's side of ./errors: a worker's reply as text, in the page's language.
import { messages } from './index';
import en from './en/errors';
import type { ErrorCode, ErrorReply, ErrorValues } from './errors';

const t = messages('errors', en) as unknown as (code: ErrorCode, values?: ErrorValues) => string;

export const errorText = (e: ErrorReply): string => (typeof e === 'string' ? e : t(e.code, e.values));

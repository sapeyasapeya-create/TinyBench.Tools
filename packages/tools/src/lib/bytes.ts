// File sizes in the page's language: "1.5 MB", "1,5 Mo".
import { messages, number } from '../i18n';
import en from '../i18n/en/ui';

const t = messages('ui', en);
/** The same digits as toFixed(), with the page's decimal sign. */
export const fixed = (n: number, digits: number) =>
  number(Number(n.toFixed(digits)), { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false });

export function formatBytes(n: number) {
  if (n < 1024) return t('bytes', { size: fixed(n, 0) });
  if (n < 1024 ** 2) return t('kilobytes', { size: fixed(n / 1024, 1) });
  return t('megabytes', { size: fixed(n / 1024 ** 2, 2) });
}

/** Shorter, for AI models and other big downloads: "120 MB". */
export function fmtMB(bytes: number) {
  const mb = bytes / 2 ** 20;
  return mb >= 100 ? t('megabytes', { size: fixed(mb, 0) }) : mb >= 1 ? t('megabytes', { size: fixed(mb, 1) }) : t('kilobytes', { size: fixed(Math.max(1, bytes / 1024), 0) });
}

export const fmtGB = (mb: number) => t('gigabytes', { size: fixed(mb / 1024, mb < 1024 ? 1 : 0) });

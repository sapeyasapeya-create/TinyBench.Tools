// Which of the site's languages someone reads best (docs/i18n.md).

/** Same language and script: es-MX reads es, but zh-TW (Traditional) doesn't read zh-Hans. */
function same(a: string, b: string): boolean {
  try {
    const x = new Intl.Locale(a).maximize(), y = new Intl.Locale(b).maximize();
    return x.language === y.language && x.script === y.script;
  } catch { return false; }
}

/** The first of the browser's languages that is in `codes`, if any. */
export function preferred(wanted: readonly string[], codes: readonly string[]): string | undefined {
  for (const w of wanted) {
    const hit = codes.find((c) => c === w) ?? codes.find((c) => same(w, c));
    if (hit) return hit;
  }
}

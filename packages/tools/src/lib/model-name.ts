// What an AI model is called in the page's language. The catalog (ai-catalog.js) keeps the English.
import { toolsConfig } from '../config';
import { languageName, messages } from '../i18n';
import en from '../i18n/en/model-names';

const t = messages('model-names', en);

/** Language names for the engine's codes, in English. Other pages use the browser's names. */
export const OCR_NAMES: Record<string, string> = {
  ara: 'Arabic', bul: 'Bulgarian', ces: 'Czech', chi_sim: 'Chinese (simplified)', chi_tra: 'Chinese (traditional)', dan: 'Danish',
  deu: 'German', ell: 'Greek', eng: 'English', fas: 'Persian', fin: 'Finnish', fra: 'French', heb: 'Hebrew', hin: 'Hindi',
  hrv: 'Croatian', hun: 'Hungarian', hye: 'Armenian', ind: 'Indonesian', ita: 'Italian', jpn: 'Japanese', kor: 'Korean',
  nld: 'Dutch', nor: 'Norwegian', pol: 'Polish', por: 'Portuguese', ron: 'Romanian', rus: 'Russian', slk: 'Slovak',
  spa: 'Spanish', srp: 'Serbian', swe: 'Swedish', tha: 'Thai', tur: 'Turkish', ukr: 'Ukrainian', vie: 'Vietnamese',
};

/** The engine's codes the browser doesn't know. */
const TAGS: Record<string, string> = { chi_sim: 'zh-Hans', chi_tra: 'zh-Hant' };
export const ocrLanguageName = (code: string) => (toolsConfig().language === 'en' ? OCR_NAMES[code] ?? code : languageName(TAGS[code] ?? code));

export function modelName(m: { id: string; name: string }): string {
  const ocr = /^ocr-(\w+)-v\d+$/.exec(m.id);
  if (ocr) return t('ocr', { language: ocrLanguageName(ocr[1]) });
  return m.id in en ? t(m.id as Exclude<keyof typeof en, 'ocr'>) : m.name;
}

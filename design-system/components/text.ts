/** Text of the parts every page shares: header, side panel, search, footer. */
import './page'; // sets the page's language first
import { messages } from '@pshetye/tools/i18n';
import en from '../../src/i18n/en/shell';

export const t = messages('shell', en);

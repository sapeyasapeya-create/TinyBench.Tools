import Icon from './Icon';
import { isLocal } from '../lib/ai-chat';
import { messages } from '../i18n';
import en from '../i18n/en/llm';

const t = messages('llm', en);

/** Shown wherever the user's own AI provider can be used: that provider can read what it is sent. */
export default function ProviderWarning({ baseUrl }: { baseUrl: string }) {
  return (
    <p className="net-note" data-testid="provider-warning">
      <Icon name="info" size={15} />
      <span>{t(isLocal(baseUrl) ? 'localReads' : 'providerReads')}</span>
    </p>
  );
}

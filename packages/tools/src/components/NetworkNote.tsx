import Icon from './Icon';
import { tu } from './ui';

/**
 * The plain statement every network tool shows near its URL/connect form (user decision,
 * 2026-12-05): requests go only where the user points them, straight from the browser.
 */
export default function NetworkNote({ what }: { what?: string }) {
  return (
    <p className="net-note" data-testid="network-note">
      <Icon name="network" size={15} />
      <span>{what ? tu('networkNote', { what }) : tu('networkRequests')}</span>
    </p>
  );
}

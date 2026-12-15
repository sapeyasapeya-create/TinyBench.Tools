import { useEffect } from 'react';
import '../lib/tools-config';
import { Tool } from '@pshetye/tools';
import { pushRecent } from '../../design-system/components/personal';
import { t } from '../../design-system/components/text';

export default function ToolHost({ slug }: { slug: string }) {
  useEffect(() => pushRecent(slug), [slug]);
  return <Tool slug={slug} fallback={<div className="tool-loading">{t('loadingTool')}</div>} />;
}

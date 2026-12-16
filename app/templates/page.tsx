import { getLatestAnalysisSnapshot } from '@/lib/devprofile/db';
import TemplatesDirectoryClient from '@/components/devprofile/TemplatesDirectoryClient';

export const dynamic = 'force-dynamic';

export default async function TemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ user?: string; template?: string; family?: string }>;
}) {
  const sp = await searchParams;
  const user = (sp.user || '').trim();
  const template = (sp.template || '').trim();
  const family = (sp.family || '').trim();
  const snapshot = user ? getLatestAnalysisSnapshot(user) : null;

  return (
    <TemplatesDirectoryClient
      initialProfile={snapshot}
      initialUser={user}
      initialTemplate={template}
      initialFamily={family}
    />
  );
}

import { getLatestAnalysisSnapshot } from '@/lib/devprofile/db';
import TemplatesDirectoryClient from '@/components/devprofile/TemplatesDirectoryClient';

export const dynamic = 'force-dynamic';

export default async function TemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ user?: string; template?: string }>;
}) {
  const sp = await searchParams;
  const user = (sp.user || '').trim();
  const template = (sp.template || '').trim();
  const snapshot = user ? getLatestAnalysisSnapshot(user) : null;

  return (
    <TemplatesDirectoryClient
      initialProfile={snapshot}
      initialUser={user}
      initialTemplate={template}
    />
  );
}

import type { Metadata } from 'next';
import { DashboardClient } from '@/components/DashboardClient';
import { requireUser } from '@/lib/api-server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Overview',
  description: 'Your FlowForge command center with workspace previews and the product roadmap.',
};

export default async function DashboardPage() {
  const user = await requireUser();

  return <DashboardClient user={user} />;
}

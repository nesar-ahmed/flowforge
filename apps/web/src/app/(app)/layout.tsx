import type { ReactNode } from 'react';
import { AppShell } from '@/components/AppShell';
import { requireUser } from '@/lib/api-server';

export const dynamic = 'force-dynamic';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();

  return <AppShell user={user}>{children}</AppShell>;
}

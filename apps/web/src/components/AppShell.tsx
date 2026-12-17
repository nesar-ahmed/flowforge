'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import {
  Building2,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Settings2,
  Workflow as WorkflowIcon,
  X,
} from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { getInitials } from '@/lib/format';
import type { User } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Brand } from './Brand';
import { Button } from './ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from './ui/dialog';

interface AppShellProps {
  user: User;
  children: ReactNode;
}

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard, exact: true, soon: false },
  { href: '/workflows', label: 'Workflows', icon: WorkflowIcon, exact: false, soon: true },
  { href: '/executions', label: 'Executions', icon: ListChecks, exact: false, soon: true },
  { href: '/organizations', label: 'Organizations', icon: Building2, exact: false, soon: true },
  { href: '/settings', label: 'Settings', icon: Settings2, exact: false, soon: true },
];

export function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout(): Promise<void> {
    if (loggingOut) {
      return;
    }
    setLoggingOut(true);
    try {
      await apiRequest<void>('/api/auth/logout', { method: 'POST' });
    } catch {
      // The local session is cleared even if the server token already expired.
    }
    router.replace('/login');
    router.refresh();
  }

  const sidebar = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 pt-5 pb-4">
        <Link
          href="/dashboard"
          aria-label="FlowForge overview"
          {...(onNavigate ? { onClick: onNavigate } : {})}
          className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-primary/70"
        >
          <Brand theme="dark" size={32} />
        </Link>
        {onNavigate && (
          <DialogClose asChild>
            <button
              type="button"
              aria-label="Close navigation"
              className="rounded-md p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="size-4" />
            </button>
          </DialogClose>
        )}
      </div>

      <div className="px-3">
        <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary ring-1 ring-primary/30">
            <WorkflowIcon className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold text-white">
              MVP Workspace
            </span>
            <span className="block text-[11px] text-slate-400">Personal account · v0.2</span>
          </span>
        </div>
      </div>

      <nav className="mt-6 flex-1 space-y-1 px-3" aria-label="Primary navigation">
        <p className="px-3 pb-2 text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase">
          Workspace
        </p>
        {NAV_ITEMS.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              {...(onNavigate ? { onClick: onNavigate } : {})}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/70',
                active
                  ? 'bg-white/[0.09] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'
                  : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100',
              )}
            >
              <span
                className={cn(
                  'absolute top-1/2 left-0 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-primary transition-opacity',
                  active ? 'opacity-100' : 'opacity-0',
                )}
              />
              <Icon className={cn('size-[17px]', active ? 'text-primary' : 'text-slate-500')} />
              <span className="flex-1">{item.label}</span>
              {item.soon && (
                <span className="rounded-full border border-white/10 bg-white/[0.06] px-1.5 py-0.5 text-[9px] font-semibold tracking-[0.08em] text-slate-400 uppercase">
                  Soon
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mx-3 mb-3 rounded-xl border border-white/[0.08] bg-white/[0.035] p-3.5">
        <div className="flex items-center gap-2">
          <span className="live-dot size-2 rounded-full bg-emerald-400" />
          <span className="text-[11px] font-semibold tracking-[0.12em] text-slate-300 uppercase">
            Foundation online
          </span>
        </div>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-500">
          Authentication and dashboard are live. Workflow modules are planned next.
        </p>
      </div>

      <div className="flex items-center gap-2.5 border-t border-white/[0.08] px-4 py-3.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-orange-600 text-[11px] font-bold text-white">
          {getInitials(user.name)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium text-slate-100">{user.name}</span>
          <span className="block truncate text-[11px] text-slate-500">{user.email}</span>
        </span>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          aria-label="Sign out"
          title="Sign out"
          className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:outline-none disabled:opacity-50"
        >
          <LogOut className="size-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[256px] flex-col bg-[#0e131a] lg:flex">
        {sidebar()}
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/10 bg-[#0e131a] px-4 text-white lg:hidden">
        <Link href="/dashboard" aria-label="FlowForge overview">
          <Brand theme="dark" size={28} />
        </Link>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="text-slate-200 hover:bg-white/10 hover:text-white"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation"
        >
          <Menu className="size-5" />
        </Button>
      </header>

      <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogContent
          showCloseButton={false}
          className="top-0 left-0 h-dvh max-h-none w-[280px] max-w-[86vw] translate-x-0 translate-y-0 gap-0 rounded-none border-0 border-r border-white/10 bg-[#0e131a] p-0 text-slate-300 shadow-2xl"
        >
          <DialogTitle className="sr-only">Navigation</DialogTitle>
          <DialogDescription className="sr-only">
            FlowForge workspace navigation and account controls
          </DialogDescription>
          {sidebar(() => setMobileOpen(false))}
        </DialogContent>
      </Dialog>

      <div className="flex min-h-screen flex-col lg:pl-[256px]">
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1280px]">{children}</div>
        </main>
        <footer className="px-4 pb-6 text-[11px] text-muted-foreground sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-4">
            <span>© {new Date().getFullYear()} FlowForge · MVP foundation</span>
            <span>Authentication · Dashboard shell · Roadmap preview</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

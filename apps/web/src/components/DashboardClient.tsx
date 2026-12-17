'use client';

import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock3,
  GitBranch,
  Info,
  ListChecks,
  Map as MapIcon,
  Plus,
  Rocket,
  Settings2,
  Timer,
  TrendingUp,
  Workflow as WorkflowIcon,
  XCircle,
} from 'lucide-react';
import { formatDuration, formatPercent, getFirstName } from '@/lib/format';
import type { User } from '@/lib/types';
import { cn } from '@/lib/utils';
import { PageHeader } from './PageHeader';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

interface PreviewTrendPoint {
  label: string;
  total: number;
  succeeded: number;
  failed: number;
}

const PREVIEW_TRENDS: PreviewTrendPoint[] = [
  { label: 'Nov 24', total: 2, succeeded: 2, failed: 0 },
  { label: 'Nov 25', total: 1, succeeded: 1, failed: 0 },
  { label: 'Nov 26', total: 3, succeeded: 3, failed: 0 },
  { label: 'Nov 27', total: 2, succeeded: 1, failed: 1 },
  { label: 'Nov 28', total: 4, succeeded: 4, failed: 0 },
  { label: 'Nov 29', total: 3, succeeded: 3, failed: 0 },
  { label: 'Nov 30', total: 1, succeeded: 1, failed: 0 },
  { label: 'Dec 1', total: 5, succeeded: 5, failed: 0 },
  { label: 'Dec 2', total: 2, succeeded: 2, failed: 0 },
  { label: 'Dec 3', total: 4, succeeded: 3, failed: 1 },
  { label: 'Dec 4', total: 3, succeeded: 3, failed: 0 },
  { label: 'Dec 5', total: 2, succeeded: 2, failed: 0 },
  { label: 'Dec 6', total: 4, succeeded: 4, failed: 0 },
  { label: 'Dec 7', total: 5, succeeded: 5, failed: 0 },
];

const PREVIEW_ACTIVITY = [
  {
    id: 'a1',
    name: 'Invoice Approval Routing',
    version: 3,
    status: 'succeeded' as const,
    durationMs: 1240,
    when: 'Today · 09:42 UTC',
  },
  {
    id: 'a2',
    name: 'Customer Onboarding Welcome',
    version: 2,
    status: 'succeeded' as const,
    durationMs: 860,
    when: 'Today · 08:15 UTC',
  },
  {
    id: 'a3',
    name: 'Commission Split Calculator',
    version: 4,
    status: 'failed' as const,
    durationMs: 4820,
    when: 'Yesterday · 17:28 UTC',
  },
  {
    id: 'a4',
    name: 'Expense Pre-Approval',
    version: 1,
    status: 'succeeded' as const,
    durationMs: 1930,
    when: 'Yesterday · 14:05 UTC',
  },
  {
    id: 'a5',
    name: 'Support Ticket Triage',
    version: 2,
    status: 'succeeded' as const,
    durationMs: 740,
    when: 'Yesterday · 11:36 UTC',
  },
];

const ROADMAP = [
  {
    href: '/workflows',
    title: 'Workflows',
    icon: WorkflowIcon,
    status: 'Next milestone',
    tone: 'border-orange-200 bg-orange-50/50 text-primary',
    description:
      'A visual React Flow designer with tasks, conditional branches, graph validation and versioned definitions.',
  },
  {
    href: '/executions',
    title: 'Executions',
    icon: ListChecks,
    status: 'Planned',
    tone: 'border-sky-200 bg-sky-50/60 text-sky-700',
    description:
      'A standalone offline execution engine with task-level history, retries, timeouts and monitoring.',
  },
  {
    href: '/organizations',
    title: 'Organizations',
    icon: Building2,
    status: 'Planned',
    tone: 'border-violet-200 bg-violet-50/60 text-violet-700',
    description:
      'Team workspaces with owner and member roles, isolated workflows and shared execution history.',
  },
  {
    href: '/settings',
    title: 'Settings',
    icon: Settings2,
    status: 'Planned',
    tone: 'border-slate-200 bg-slate-50 text-slate-700',
    description: 'Profile preferences, workspace configuration, API access and security controls.',
  },
];

function PreviewStatusBadge({ status }: { status: 'succeeded' | 'failed' }) {
  if (status === 'failed') {
    return (
      <Badge variant="destructive">
        <XCircle />
        Failed
      </Badge>
    );
  }
  return (
    <Badge variant="success">
      <CheckCircle2 />
      Succeeded
    </Badge>
  );
}

function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  iconClassName,
  footer,
}: {
  label: string;
  value: string;
  hint: string;
  icon: typeof WorkflowIcon;
  iconClassName?: string;
  footer?: React.ReactNode;
}) {
  return (
    <Card className="relative overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11.5px] font-medium tracking-wide text-muted-foreground uppercase">
              {label}
            </p>
            <p className="mt-2 text-[1.75rem] leading-none font-semibold tracking-[-0.03em] tabular-nums">
              {value}
            </p>
          </div>
          <span
            className={cn(
              'flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground ring-1 ring-border/80',
              iconClassName,
            )}
          >
            <Icon className="size-[18px]" />
          </span>
        </div>
        <p className="mt-2.5 text-[12.5px] text-muted-foreground">{hint}</p>
        {footer && <div className="mt-3">{footer}</div>}
      </CardContent>
    </Card>
  );
}

function TrendPreview() {
  const maxTotal = Math.max(1, ...PREVIEW_TRENDS.map((point) => point.total));
  const total = PREVIEW_TRENDS.reduce((sum, point) => sum + point.total, 0);
  const succeeded = PREVIEW_TRENDS.reduce((sum, point) => sum + point.succeeded, 0);
  const failed = PREVIEW_TRENDS.reduce((sum, point) => sum + point.failed, 0);

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-sm bg-primary" /> Succeeded
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-sm bg-red-500" /> Failed
          </span>
        </div>
        <span className="text-[11.5px] text-muted-foreground">{total} runs in 14 days</span>
      </div>

      <div
        className="mt-4 flex h-[196px] items-stretch gap-1.5 sm:gap-2"
        role="img"
        aria-label={`Preview execution trend over 14 days: ${succeeded} succeeded, ${failed} failed`}
      >
        {PREVIEW_TRENDS.map((point) => {
          const heightPercent = Math.max(6, (point.total / maxTotal) * 100);
          const succeededShare = (point.succeeded / point.total) * 100;
          const failedShare = (point.failed / point.total) * 100;
          return (
            <div
              key={point.label}
              className="group flex min-w-0 flex-1 flex-col items-center justify-end gap-2"
              title={`${point.label}: ${point.total} total, ${point.succeeded} succeeded, ${point.failed} failed`}
            >
              <div className="relative flex h-full w-full max-w-[34px] items-end justify-center">
                <span className="pointer-events-none absolute -top-7 z-10 hidden rounded-md bg-slate-900 px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-lg group-hover:block">
                  {point.total}
                </span>
                <div
                  className="flex w-full max-w-[24px] flex-col-reverse overflow-hidden rounded-t-[5px] shadow-sm transition-all group-hover:brightness-105"
                  style={{ height: `${heightPercent}%` }}
                >
                  {point.succeeded > 0 && (
                    <div style={{ height: `${succeededShare}%` }} className="w-full bg-primary" />
                  )}
                  {point.failed > 0 && (
                    <div style={{ height: `${failedShare}%` }} className="w-full bg-red-500" />
                  )}
                </div>
              </div>
              <span className="hidden w-full truncate text-center text-[10px] text-muted-foreground sm:block">
                {point.label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-3 divide-x divide-border rounded-xl border border-border/80 bg-secondary/35">
        <div className="px-4 py-3">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            Total
          </p>
          <p className="mt-0.5 text-lg font-semibold tabular-nums">{total}</p>
        </div>
        <div className="px-4 py-3">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            Succeeded
          </p>
          <p className="mt-0.5 text-lg font-semibold text-emerald-700 tabular-nums">{succeeded}</p>
        </div>
        <div className="px-4 py-3">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            Failed
          </p>
          <p className="mt-0.5 text-lg font-semibold text-red-700 tabular-nums">{failed}</p>
        </div>
      </div>
    </div>
  );
}

export function DashboardClient({ user }: { user: User }) {
  const firstName = getFirstName(user.name);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview · MVP Workspace"
        title={`Welcome back, ${firstName}.`}
        description="Your FlowForge command center is live. Authentication and the dashboard foundation are ready — workflow design, execution and team modules are mapped out below."
        actions={
          <Button asChild>
            <Link href="/workflows">
              <MapIcon />
              Explore the roadmap
              <ArrowRight />
            </Link>
          </Button>
        }
      />

      <div className="flex flex-col gap-2.5 rounded-xl border border-orange-200/70 bg-orange-50/50 px-4 py-3 text-[12.5px] leading-relaxed text-amber-950 sm:flex-row sm:items-center">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-primary">
          <Info className="size-4" />
        </span>
        <p className="flex-1">
          <strong className="font-semibold">Foundation release.</strong> Your account, session and
          dashboard shell are fully functional. Metrics and activity below are static preview data
          until the workflow and execution modules ship.
        </p>
        <Badge
          variant="outline"
          className="w-fit shrink-0 border-orange-200 bg-white/70 text-amber-900"
        >
          Preview data
        </Badge>
      </div>

      <section aria-label="Workspace snapshot preview" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[13px] font-semibold tracking-[-0.005em] text-foreground">
            Workspace snapshot
          </h2>
          <span className="text-[11.5px] text-muted-foreground">
            Sample numbers for layout preview
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Workflows"
            value="12"
            hint="6 active · 4 draft · 2 archived"
            icon={WorkflowIcon}
            iconClassName="bg-orange-50 text-primary ring-orange-100"
            footer={
              <p className="inline-flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
                <GitBranch className="size-3.5" />
                Visual designer planned next
              </p>
            }
          />
          <KpiCard
            label="Total executions"
            value="148"
            hint="All-time runs across every workflow version"
            icon={Activity}
            iconClassName="bg-sky-50 text-sky-700 ring-sky-100"
            footer={
              <span className="inline-flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
                <Timer className="size-3.5" />
                Avg duration {formatDuration(1240)}
              </span>
            }
          />
          <KpiCard
            label="Success rate"
            value={formatPercent(143 / 148, 1)}
            hint="143 succeeded of 148 completed"
            icon={TrendingUp}
            iconClassName="bg-emerald-50 text-emerald-700 ring-emerald-100"
            footer={
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{ width: `${Math.round((143 / 148) * 100)}%` }}
                />
              </div>
            }
          />
          <KpiCard
            label="Failed executions"
            value="5"
            hint="Retry and error inspection planned"
            icon={Clock3}
            iconClassName="bg-red-50 text-red-600 ring-red-100"
            footer={
              <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-red-700">
                <XCircle className="size-3.5" />
                Failure monitoring coming soon
              </span>
            }
          />
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]">
        <Card>
          <CardHeader className="flex-row items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>Execution trends</CardTitle>
                <Badge variant="outline" className="text-[10px]">
                  Preview
                </Badge>
              </div>
              <CardDescription>
                Sample runs per day across a representative 14-day window, split by outcome.
              </CardDescription>
            </div>
            <span className="hidden items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-2.5 py-1 text-[11px] font-medium text-muted-foreground sm:inline-flex">
              <Activity className="size-3.5" />
              Daily
            </span>
          </CardHeader>
          <CardContent>
            <TrendPreview />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>Recent activity</CardTitle>
                <Badge variant="outline" className="text-[10px]">
                  Preview
                </Badge>
              </div>
              <CardDescription>
                Sample executions that the monitoring view will surface.
              </CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm" className="-mt-1 -mr-2 text-muted-foreground">
              <Link href="/executions">
                View plans
                <ArrowUpRight />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="pt-0">
            <ul className="-mx-2 space-y-0.5">
              {PREVIEW_ACTIVITY.map((execution) => (
                <li key={execution.id}>
                  <Link
                    href="/executions"
                    className="group flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-secondary/60"
                  >
                    <span
                      className={cn(
                        'flex size-8 shrink-0 items-center justify-center rounded-lg',
                        execution.status === 'succeeded'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-600',
                      )}
                    >
                      {execution.status === 'succeeded' ? (
                        <CheckCircle2 className="size-4" />
                      ) : (
                        <XCircle className="size-4" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-[13px] font-medium text-foreground group-hover:text-primary">
                          {execution.name}
                        </span>
                        <span className="shrink-0 rounded bg-secondary px-1.5 py-0.5 font-mono-code text-[10px] text-muted-foreground">
                          v{execution.version}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate text-[11.5px] text-muted-foreground">
                        {execution.when} · {formatDuration(execution.durationMs)}
                      </span>
                    </span>
                    <PreviewStatusBadge status={execution.status} />
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>

      <section aria-label="MVP roadmap">
        <Card>
          <CardHeader className="flex-row items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>What&apos;s next on the roadmap</CardTitle>
                <Badge variant="info" className="text-[10px]">
                  MVP map
                </Badge>
              </div>
              <CardDescription>
                Each module has a static preview page today and a dedicated milestone ahead.
              </CardDescription>
            </div>
            <span className="hidden items-center gap-1.5 text-[11.5px] text-muted-foreground sm:inline-flex">
              <Rocket className="size-3.5 text-primary" />
              Shipping iteratively
            </span>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {ROADMAP.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex flex-col rounded-xl border border-border/80 bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-[0_14px_30px_-22px_rgba(234,88,12,0.45)]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={cn(
                          'flex size-9 items-center justify-center rounded-xl border',
                          item.tone,
                        )}
                      >
                        <Icon className="size-4" />
                      </span>
                      <Badge variant={item.status === 'Next milestone' ? 'default' : 'muted'}>
                        {item.status}
                      </Badge>
                    </div>
                    <h3 className="mt-3.5 text-[14px] font-semibold tracking-[-0.01em]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 flex-1 text-[12px] leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                    <span className="mt-3.5 inline-flex items-center gap-1 text-[12px] font-medium text-primary">
                      View module plan
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </section>

      <div className="flex items-center justify-center gap-2 text-[11.5px] text-muted-foreground">
        <Plus className="size-3.5" />
        More workflow modules will appear in the sidebar as they become available.
      </div>
    </div>
  );
}

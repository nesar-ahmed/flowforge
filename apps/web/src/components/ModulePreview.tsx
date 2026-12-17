import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleDot,
  Clock3,
  Construction,
  type LucideIcon,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/PageHeader';

export interface PlannedFeature {
  title: string;
  description: string;
}

export interface ModulePreviewProps {
  eyebrow: string;
  title: string;
  milestone: 'Next milestone' | 'Planned';
  icon: LucideIcon;
  description: string;
  features: PlannedFeature[];
  nextHref: string;
  nextLabel: string;
}

const MILESTONES = [
  { label: 'Authentication & secure sessions', state: 'complete' as const },
  { label: 'Modern dashboard shell', state: 'complete' as const },
  { label: 'Current module', state: 'current' as const },
  { label: 'Execution engine & durable orchestration', state: 'planned' as const },
];

export function ModulePreview({
  eyebrow,
  title,
  milestone,
  icon: Icon,
  description,
  features,
  nextHref,
  nextLabel,
}: ModulePreviewProps) {
  const isNext = milestone === 'Next milestone';

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/dashboard">
                <ArrowLeft />
                Back to overview
              </Link>
            </Button>
            <Button asChild>
              <Link href={nextHref}>
                {nextLabel}
                <ArrowRight />
              </Link>
            </Button>
          </>
        }
      />

      <div className="flex flex-col gap-3 rounded-xl border border-border/80 bg-card px-4 py-3.5 text-[12.5px] leading-relaxed text-muted-foreground shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:flex-row sm:items-center">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
          <Construction className="size-4" />
        </span>
        <p className="flex-1">
          <strong className="font-semibold text-foreground">Static preview page.</strong> This
          module is not implemented yet. The route exists so the navigation, layout and product map
          are ready when the milestone begins.
        </p>
        <Badge variant={isNext ? 'default' : 'muted'} className="w-fit shrink-0">
          <Clock3 />
          {milestone}
        </Badge>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(320px,1fr)]">
        <Card>
          <CardHeader className="flex-row items-start justify-between gap-3">
            <div className="flex items-start gap-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-primary ring-1 ring-orange-100">
                <Icon className="size-5" />
              </span>
              <div>
                <CardTitle>Planned capabilities</CardTitle>
                <CardDescription>
                  What this module will include when it moves out of the roadmap.
                </CardDescription>
              </div>
            </div>
            <Badge variant={isNext ? 'default' : 'muted'}>{milestone}</Badge>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {features.map((feature, index) => (
                <div
                  key={feature.title}
                  className="rounded-xl border border-border/80 bg-secondary/25 p-4 transition-colors hover:border-orange-200 hover:bg-orange-50/30"
                >
                  <div className="flex items-center gap-2">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-card font-mono-code text-[10.5px] font-semibold text-primary ring-1 ring-border">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h3 className="text-[13.5px] font-semibold tracking-[-0.01em]">
                      {feature.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Milestone status</CardTitle>
              <CardDescription>Where this module sits in the FlowForge build-out.</CardDescription>
            </CardHeader>
            <CardContent>
              <ol className="relative space-y-0">
                {MILESTONES.map((item, index) => {
                  const complete = item.state === 'complete';
                  const current = item.state === 'current';
                  const last = index === MILESTONES.length - 1;
                  return (
                    <li key={item.label} className="relative flex gap-3 pb-5 last:pb-0">
                      {!last && (
                        <span className="absolute top-5 left-[9px] h-[calc(100%-12px)] w-px bg-border" />
                      )}
                      <span
                        className={
                          complete
                            ? 'z-10 flex size-[19px] shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white'
                            : current
                              ? 'z-10 flex size-[19px] shrink-0 items-center justify-center rounded-full bg-primary text-white ring-4 ring-orange-100'
                              : 'z-10 flex size-[19px] shrink-0 items-center justify-center rounded-full bg-card text-muted-foreground ring-1 ring-border'
                        }
                      >
                        {complete ? (
                          <CheckCircle2 className="size-3.5" />
                        ) : (
                          <CircleDot className="size-3" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={
                            complete || current
                              ? 'text-[13px] font-medium text-foreground'
                              : 'text-[13px] font-medium text-muted-foreground'
                          }
                        >
                          {current ? title : item.label}
                        </p>
                        <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                          {complete
                            ? 'Complete and live in this release'
                            : current
                              ? isNext
                                ? 'Next milestone — planned, not yet implemented'
                                : 'Planned — not yet implemented'
                              : 'Planned for a later milestone'}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </CardContent>
          </Card>

          <Card className="bg-[#0e131a] text-slate-300">
            <CardContent className="p-5">
              <p className="text-[10.5px] font-semibold tracking-[0.14em] text-orange-300 uppercase">
                Release focus
              </p>
              <h3 className="mt-1.5 text-[15px] font-semibold text-white">
                Solid foundation first
              </h3>
              <p className="mt-2 text-[12.5px] leading-relaxed text-slate-400">
                This release deliberately ships authentication and the dashboard shell only. Each
                upcoming module will plug into the existing navigation and design system without a
                rewrite.
              </p>
              <Button
                asChild
                variant="outline"
                size="sm"
                className="mt-4 border-white/15 bg-white/[0.04] text-white hover:border-white/30 hover:bg-white/10 hover:text-white"
              >
                <Link href="/dashboard">
                  Back to dashboard
                  <ArrowRight />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

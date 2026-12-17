'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  GitBranch,
  History,
  Loader2,
  LockKeyhole,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { ApiError, apiRequest } from '@/lib/api-client';
import { DEMO_CREDENTIALS } from '@/lib/constants';
import type { AuthResponse } from '@/lib/types';
import { Alert, AlertDescription } from '@/components/ui/primitives';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Brand } from './Brand';

type AuthMode = 'login' | 'register';

const HIGHLIGHTS = [
  {
    icon: Workflow,
    title: 'Modern operations dashboard',
    text: 'A clear command center for your workspace, roadmap and upcoming workflow modules.',
  },
  {
    icon: History,
    title: 'Visual workflow designer — planned',
    text: 'Map tasks, conditional branches and outcomes on an infinite canvas.',
  },
  {
    icon: GitBranch,
    title: 'Execution observability — planned',
    text: 'See inputs, outputs, retries and skipped branches for every run.',
  },
];

export function AuthForm({ mode }: { mode: AuthMode }) {
  const isLogin = mode === 'login';
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (submitting) {
      return;
    }
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!isLogin && trimmedName.length === 0) {
      setError('Please enter your full name.');
      return;
    }
    if (trimmedEmail.length === 0) {
      setError('Please enter your email address.');
      return;
    }
    if (!isLogin && password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (!isLogin && password.length > 72) {
      setError('Password must be at most 72 characters long.');
      return;
    }
    if (!isLogin && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (isLogin && password.length === 0) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = isLogin
        ? { email: trimmedEmail, password }
        : { name: trimmedName, email: trimmedEmail, password };

      await apiRequest<AuthResponse>(isLogin ? '/api/auth/login' : '/api/auth/register', {
        method: 'POST',
        body: payload,
      });

      router.replace('/dashboard');
      router.refresh();
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : 'Something went wrong. Please try again.',
      );
      setSubmitting(false);
    }
  }

  function fillDemoCredentials(): void {
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
    setError(null);
  }

  return (
    <div className="flex min-h-dvh bg-background">
      <aside className="bg-auth-grid relative hidden w-[47%] flex-col overflow-hidden bg-[#0e131a] px-12 py-10 text-white lg:flex xl:px-16">
        <div
          className="pointer-events-none absolute -top-32 -left-24 size-[420px] rounded-full opacity-30 blur-3xl"
          style={{ background: 'radial-gradient(circle, #fb923c 0%, transparent 65%)' }}
        />
        <div
          className="pointer-events-none absolute -right-32 bottom-0 size-[460px] rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #6366f1 0%, transparent 65%)' }}
        />
        <div className="relative z-10 flex items-center justify-between">
          <Brand theme="dark" size={34} />
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium tracking-wide text-slate-300">
            MVP foundation · v0.2
          </span>
        </div>

        <div className="relative z-10 my-auto max-w-xl py-10">
          <p className="mb-4 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-orange-300 uppercase">
            <Sparkles className="size-3.5" />
            Workflow orchestration, forged for reliability
          </p>
          <h1 className="text-[2.65rem] leading-[1.06] font-semibold tracking-[-0.04em] text-white xl:text-[3.1rem]">
            Automate the work.
            <br />
            <span className="bg-gradient-to-r from-orange-300 to-amber-200 bg-clip-text text-transparent">
              See every run.
            </span>
          </h1>
          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-slate-400">
            FlowForge is being built as a workflow orchestration platform. Start with the secure
            authentication and dashboard foundation today — the visual designer, offline execution
            engine and task-level observability are the next milestones.
          </p>

          <div className="mt-9 grid gap-5">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex gap-3.5">
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-orange-300">
                    <Icon className="size-[18px]" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-100">{item.title}</p>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-slate-400">{item.text}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-10 max-w-md rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-200">
                <span className="live-dot size-2 rounded-full bg-emerald-400" />
                Invoice Approval Routing
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-slate-300 uppercase">
                Roadmap preview
              </span>
            </div>
            <div className="mt-3.5 flex items-center gap-1.5">
              {['Start', 'Capture amount', 'Above limit?', 'Finance review', 'End'].map(
                (step, index) => (
                  <div key={step} className="flex min-w-0 flex-1 items-center gap-1.5">
                    <div
                      className={`min-w-0 flex-1 truncate rounded-md border px-2 py-1.5 text-center text-[10px] font-medium ${
                        index === 2
                          ? 'border-amber-300/30 bg-amber-300/10 text-amber-200'
                          : 'border-white/10 bg-white/[0.04] text-slate-300'
                      }`}
                    >
                      {step}
                    </div>
                    {index < 4 && <span className="h-px w-2 shrink-0 bg-white/15" />}
                  </div>
                ),
              )}
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-[11.5px] text-slate-500">
          <LockKeyhole className="size-3.5" />
          Self-hosted · Offline capable · No external workflow services
        </div>
      </aside>

      <main className="flex flex-1 flex-col px-5 py-8 sm:px-10">
        <div className="flex items-center justify-between lg:hidden">
          <Brand size={30} />
        </div>

        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-8">
          <div className="mb-7">
            <p className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-primary uppercase">
              {isLogin ? 'Welcome back' : 'Create your workspace account'}
            </p>
            <h2 className="text-[1.75rem] leading-tight font-semibold tracking-[-0.03em]">
              {isLogin ? 'Sign in to FlowForge' : 'Start building workflows'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {isLogin
                ? 'Pick up where you left off in your FlowForge workspace.'
                : 'Create your account and step into the FlowForge dashboard. Workflow design and execution modules are on the roadmap.'}
            </p>
          </div>

          {error !== null && (
            <Alert variant="destructive" className="form-alert mb-5">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form
            className="space-y-4"
            onSubmit={handleSubmit}
            noValidate
            aria-label={isLogin ? 'Sign in' : 'Create account'}
          >
            {!isLogin && (
              <div className="space-y-1.5">
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Ada Lovelace"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={120}
                  disabled={submitting}
                  className="h-10"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                maxLength={255}
                disabled={submitting}
                className="h-10"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                {!isLogin && (
                  <span className="text-[11.5px] text-muted-foreground">At least 8 characters</span>
                )}
              </div>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                placeholder={isLogin ? 'Enter your password' : 'Create a strong password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                maxLength={72}
                disabled={submitting}
                className="h-10"
              />
            </div>

            {!isLogin && (
              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword">Confirm password</Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  maxLength={72}
                  disabled={submitting}
                  className="h-10"
                />
              </div>
            )}

            {isLogin && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-3.5 py-3">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-foreground">Just exploring?</p>
                  <p className="truncate text-xs text-muted-foreground">
                    Use the seeded demo workspace.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={fillDemoCredentials}
                  disabled={submitting}
                >
                  Use demo account
                </Button>
              </div>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting && <Loader2 className="animate-spin" />}
              {submitting
                ? isLogin
                  ? 'Signing in…'
                  : 'Creating account…'
                : isLogin
                  ? 'Sign in'
                  : 'Create account'}
              {!submitting && <ArrowRight />}
            </Button>
          </form>

          <p className="mt-6 text-center text-[13px] text-muted-foreground">
            {isLogin ? 'New to FlowForge?' : 'Already have an account?'}{' '}
            <Link
              href={isLogin ? '/register' : '/login'}
              className="font-medium text-foreground underline decoration-primary/50 underline-offset-4 hover:decoration-primary"
            >
              {isLogin ? 'Create an account' : 'Sign in instead'}
            </Link>
          </p>

          <div className="mt-8 flex items-center justify-center gap-2 text-[11.5px] text-muted-foreground">
            <CheckCircle2 className="size-3.5 text-emerald-600" />
            Passwords are hashed with scrypt · sessions use httpOnly cookies
          </div>
        </div>
      </main>
    </div>
  );
}

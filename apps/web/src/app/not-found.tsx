import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';
import { Brand } from '@/components/Brand';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <main className="bg-dot-grid flex min-h-dvh items-center justify-center bg-background px-5 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-xl shadow-slate-950/[0.06]">
        <div className="mb-7 flex justify-center">
          <Brand size={34} />
        </div>
        <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground ring-1 ring-orange-200">
          <Compass className="size-5" />
        </span>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-primary uppercase">
          404 — Not found
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.025em]">
          We couldn&apos;t find that page.
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
          The page may not exist yet or the link may be out of date. Head back to your dashboard to
          see what is available today and what is planned next.
        </p>
        <Button asChild className="mt-6">
          <Link href="/dashboard">
            <ArrowLeft />
            Back to dashboard
          </Link>
        </Button>
      </div>
    </main>
  );
}

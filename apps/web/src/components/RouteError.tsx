'use client';

import { useEffect } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function RouteError({
  error,
  reset,
  title = 'Something went wrong',
}: {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/50 px-6 py-16 text-center">
      <span className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-red-100 text-red-700">
        <AlertTriangle className="size-5" />
      </span>
      <h2 className="text-lg font-semibold tracking-[-0.01em] text-foreground">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
        We couldn&apos;t load this view. The API may be temporarily unavailable or returned an
        unexpected response.
      </p>
      <Button type="button" variant="outline" className="mt-5" onClick={() => reset()}>
        <RotateCcw />
        Try again
      </Button>
    </div>
  );
}

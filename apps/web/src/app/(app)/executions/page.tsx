import type { Metadata } from 'next';
import { ListChecks } from 'lucide-react';
import { ModulePreview } from '@/components/ModulePreview';

export const metadata: Metadata = {
  title: 'Executions — roadmap',
  description: 'Planned execution engine and monitoring capabilities for FlowForge.',
};

export default function ExecutionsPreviewPage() {
  return (
    <ModulePreview
      eyebrow="Roadmap · Executions"
      title="Execution monitoring"
      milestone="Planned"
      icon={ListChecks}
      description="Run saved workflow definitions on a standalone offline engine, persist every task result, and understand exactly what happened in each run."
      nextHref="/organizations"
      nextLabel="Next: Organizations"
      features={[
        {
          title: 'Offline execution engine',
          description:
            'A deterministic TypeScript interpreter with sequential steps, conditional branching and variable passing between nodes.',
        },
        {
          title: 'Task-level history',
          description:
            'Persisted inputs, outputs, attempts, errors, timestamps and skipped branches for every node in an execution.',
        },
        {
          title: 'Retries & timeouts',
          description:
            'Per-task retry policies, execution timeouts and manual retries of failed runs while keeping the original history intact.',
        },
        {
          title: 'Monitoring & inspection',
          description:
            'Filterable execution history, status and duration at a glance, trend charts and a detailed timeline for every run.',
        },
      ]}
    />
  );
}

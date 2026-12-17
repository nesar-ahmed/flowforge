import type { Metadata } from 'next';
import { Workflow } from 'lucide-react';
import { ModulePreview } from '@/components/ModulePreview';

export const metadata: Metadata = {
  title: 'Workflows — roadmap',
  description: 'Planned capabilities for the FlowForge visual workflow designer.',
};

export default function WorkflowsPreviewPage() {
  return (
    <ModulePreview
      eyebrow="Roadmap · Workflows"
      title="Visual workflow designer"
      milestone="Next milestone"
      icon={Workflow}
      description="Design business automations visually, move from a blank canvas to validated, versioned workflow definitions, and prepare them for execution."
      nextHref="/executions"
      nextLabel="Next: Executions"
      features={[
        {
          title: 'Canvas & node palette',
          description:
            'A React Flow canvas with start, task, condition and end nodes that can be added, positioned and connected.',
        },
        {
          title: 'Node configuration',
          description:
            'Configure built-in offline actions: set variables, transform text, perform arithmetic, evaluate conditions and return results.',
        },
        {
          title: 'Graph validation',
          description:
            'Catch missing start or end nodes, disconnected steps, invalid connections and unsupported cycles before a workflow can run.',
        },
        {
          title: 'Versioning & lifecycle',
          description:
            'Every saved change becomes an immutable version, with draft, active and archived states plus duplication and deletion.',
        },
      ]}
    />
  );
}

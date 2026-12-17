import type { Metadata } from 'next';
import { Building2 } from 'lucide-react';
import { ModulePreview } from '@/components/ModulePreview';

export const metadata: Metadata = {
  title: 'Organizations — roadmap',
  description: 'Planned organization and team management capabilities for FlowForge.',
};

export default function OrganizationsPreviewPage() {
  return (
    <ModulePreview
      eyebrow="Roadmap · Organizations"
      title="Organizations & teams"
      milestone="Planned"
      icon={Building2}
      description="Move from a personal workspace to shared team workspaces where workflows, executions and members are cleanly separated."
      nextHref="/settings"
      nextLabel="Next: Settings"
      features={[
        {
          title: 'Organization workspaces',
          description:
            'Create organizations, switch between them from the sidebar and keep every workflow scoped to the active workspace.',
        },
        {
          title: 'Roles & membership',
          description:
            'Invite existing users by email and manage owner and member permissions with safeguards such as retaining the last owner.',
        },
        {
          title: 'Data isolation',
          description:
            'Every workflow, definition version and execution belongs to an organization, so another team can never read or mutate it.',
        },
        {
          title: 'Ownership & audit',
          description:
            'Creators, members and roles are recorded so teams can understand who designed and ran each automation.',
        },
      ]}
    />
  );
}

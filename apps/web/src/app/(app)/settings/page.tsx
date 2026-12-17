import type { Metadata } from 'next';
import { Settings2 } from 'lucide-react';
import { ModulePreview } from '@/components/ModulePreview';

export const metadata: Metadata = {
  title: 'Settings — roadmap',
  description: 'Planned profile, security and workspace settings for FlowForge.',
};

export default function SettingsPreviewPage() {
  return (
    <ModulePreview
      eyebrow="Roadmap · Settings"
      title="Workspace settings"
      milestone="Planned"
      icon={Settings2}
      description="Manage your profile, account security and workspace defaults from one consistent settings area as FlowForge grows."
      nextHref="/workflows"
      nextLabel="Back to Workflows"
      features={[
        {
          title: 'Profile & preferences',
          description:
            'Update your display name, avatar and dashboard preferences so FlowForge fits the way your team works.',
        },
        {
          title: 'Account security',
          description:
            'Session controls, password changes and a clear view of active sign-ins, with SSO options planned for later.',
        },
        {
          title: 'API access',
          description:
            'Personal access tokens, webhook endpoints and integration controls for connecting FlowForge to other tools.',
        },
        {
          title: 'Workspace defaults',
          description:
            'Notification settings, default time zone and data retention policies for organization workspaces.',
        },
      ]}
    />
  );
}

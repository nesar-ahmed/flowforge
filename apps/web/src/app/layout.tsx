import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'FlowForge — Workflow orchestration',
    template: '%s · FlowForge',
  },
  description:
    'FlowForge MVP foundation: secure authentication and a modern dashboard shell for a workflow orchestration platform, with the workflow modules mapped out on the roadmap.',
};

export const viewport: Viewport = {
  themeColor: '#0e131a',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

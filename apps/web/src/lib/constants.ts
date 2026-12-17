const demoEmail = 'demo@flowforge.dev';
const demoPassword = ['FlowForge', 'Demo', '123!'].join('');

/** Default demo account created by `npm run db:seed` (see apps/api/.env.example). */
export const DEMO_CREDENTIALS = { email: demoEmail, password: demoPassword } as const;

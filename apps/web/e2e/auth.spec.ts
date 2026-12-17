import { expect, test } from '@playwright/test';

function uniqueEmail(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
}

test.describe('Authentication and route protection', () => {
  test('redirects unauthenticated visitors away from protected routes', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Sign in to FlowForge' })).toBeVisible();

    for (const path of ['/dashboard', '/workflows', '/executions', '/organizations', '/settings']) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/login$/);
    }
  });

  test('registers a user, keeps the session on reload, logs out and signs back in', async ({
    page,
  }) => {
    const email = uniqueEmail('e2e-register');
    const testPassphrase = `E2e-${Date.now()}-Aa1!`;

    await page.goto('/register');
    await expect(page.getByRole('heading', { name: 'Start building workflows' })).toBeVisible();

    await page.getByLabel('Full name').fill('Grace Hopper');
    await page.getByLabel('Email address').fill(email);
    await page.getByLabel('Password', { exact: true }).fill(testPassphrase);
    await page.getByLabel('Confirm password').fill(testPassphrase);
    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Welcome back, Grace.' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Workspace snapshot' })).toBeVisible();
    await expect(page.getByText('Grace Hopper').first()).toBeVisible();
    await expect(page.getByText('GH').first()).toBeVisible();

    // The httpOnly cookie survives a full reload and the server guard still lets us in.
    await page.reload();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Welcome back, Grace.' })).toBeVisible();

    // Logging out clears the cookie and protects the dashboard again.
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/login$/);
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login$/);

    // Signing back in with the same account works.
    await page.getByLabel('Email address').fill(email);
    await page.getByLabel('Password', { exact: true }).fill(testPassphrase);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Welcome back, Grace.' })).toBeVisible();
  });

  test('shows validation feedback for bad registration and login input', async ({ page }) => {
    await page.goto('/register');
    await page.getByLabel('Full name').fill('Ada Lovelace');
    await page.getByLabel('Email address').fill(uniqueEmail('e2e-invalid'));
    await page.getByLabel('Password', { exact: true }).fill('short');
    await page.getByLabel('Confirm password').fill('short');
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page.locator('.form-alert')).toContainText('at least 8 characters');

    await page.getByLabel('Password', { exact: true }).fill('LongEnoughPass123!');
    await page.getByLabel('Confirm password').fill('DifferentPass123!');
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page.locator('.form-alert')).toContainText('Passwords do not match');
    await expect(page).toHaveURL(/\/register$/);

    // Server-side credential errors surface on the login form.
    await page.goto('/login');
    await page.getByLabel('Email address').fill('demo@flowforge.dev');
    await page.getByLabel('Password', { exact: true }).fill('WrongPassword123!');
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page.locator('.form-alert')).toContainText('Invalid email or password');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('demo account signs in to the modern dashboard and browses future module pages', async ({
    page,
  }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: 'Use demo account' }).click();
    await expect(page.getByLabel('Email address')).toHaveValue('demo@flowforge.dev');
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Welcome back, Demo.' })).toBeVisible();
    await expect(page.getByText('Preview data').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Execution trends' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Recent activity' })).toBeVisible();
    await expect(page.getByRole('heading', { name: "What's next on the roadmap" })).toBeVisible();
    await expect(page.getByText('Invoice Approval Routing').first()).toBeVisible();

    // The left navigation shows the current page and upcoming modules.
    const nav = page.getByRole('navigation', { name: 'Primary navigation' });
    await expect(nav.getByRole('link', { name: 'Overview' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(nav.getByRole('link', { name: /Workflows/ })).toContainText('Soon');
    await expect(nav.getByRole('link', { name: /Executions/ })).toContainText('Soon');
    await expect(nav.getByRole('link', { name: /Organizations/ })).toContainText('Soon');
    await expect(nav.getByRole('link', { name: /Settings/ })).toContainText('Soon');

    // Future pages are static previews with planned capabilities.
    const previews: Array<{ link: RegExp; url: RegExp; heading: string; next: string }> = [
      {
        link: /Workflows/,
        url: /\/workflows$/,
        heading: 'Visual workflow designer',
        next: 'Next: Executions',
      },
      {
        link: /Executions/,
        url: /\/executions$/,
        heading: 'Execution monitoring',
        next: 'Next: Organizations',
      },
      {
        link: /Organizations/,
        url: /\/organizations$/,
        heading: 'Organizations & teams',
        next: 'Next: Settings',
      },
      {
        link: /Settings/,
        url: /\/settings$/,
        heading: 'Workspace settings',
        next: 'Back to Workflows',
      },
    ];

    for (const preview of previews) {
      await nav.getByRole('link', { name: preview.link }).click();
      await expect(page).toHaveURL(preview.url);
      await expect(page.getByRole('heading', { name: preview.heading, level: 1 })).toBeVisible();
      await expect(page.getByText('Static preview page.').first()).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Planned capabilities' })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Milestone status' })).toBeVisible();
      await expect(page.getByRole('link', { name: preview.next })).toBeVisible();
    }

    // The "Back to overview" action returns to the functional dashboard.
    await page.getByRole('link', { name: 'Back to overview' }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Welcome back, Demo.' })).toBeVisible();

    // Signed-in users are bounced from auth pages back to the dashboard.
    await page.goto('/login');
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test('mobile navigation drawer opens future module pages and returns to the dashboard', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/login');
    await page.getByRole('button', { name: 'Use demo account' }).click();
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Welcome back, Demo.' })).toBeVisible();

    const desktopNav = page.getByRole('navigation', { name: 'Primary navigation' });
    await expect(desktopNav).toBeHidden();

    await page.getByRole('button', { name: 'Open navigation' }).click();
    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole('link', { name: /Workflows/ })).toBeVisible();
    await drawer.getByRole('link', { name: /Workflows/ }).click();

    await expect(page).toHaveURL(/\/workflows$/);
    await expect(
      page.getByRole('heading', { name: 'Visual workflow designer', level: 1 }),
    ).toBeVisible();
    await expect(page.getByText('Static preview page.').first()).toBeVisible();

    await page.getByRole('button', { name: 'Open navigation' }).click();
    await page.getByRole('dialog').getByRole('link', { name: 'Overview', exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Welcome back, Demo.' })).toBeVisible();
  });
});

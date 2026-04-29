import { test, expect } from '@playwright/test';

test.describe('Habit Tracker app', () => {
  test('shows the splash screen and redirects unauthenticated users to /login', async ({ page }) => {
    await page.goto('/');
    
    const splash = page.getByTestId('splash-screen');
    await expect(splash).toBeVisible();
    
    // Should eventually redirect to login
    await expect(page).toHaveURL(/.*\/login/);
  });

  test('redirects authenticated users from / to /dashboard', async ({ page, context }) => {
    // Setup authenticated state
    await page.goto('/login'); // go somewhere to set origin
    await page.evaluate(() => {
      localStorage.setItem('habit-tracker-session', JSON.stringify({ userId: '1', email: 'test@example.com' }));
    });
    
    await page.goto('/');
    await expect(page).toHaveURL(/.*\/dashboard/);
  });

  test('prevents unauthenticated access to /dashboard', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/.*\/login/);
  });

  test('signs up a new user and lands on the dashboard', async ({ page }) => {
    await page.goto('/signup');
    await page.getByTestId('auth-signup-email').fill('newuser@example.com');
    await page.getByTestId('auth-signup-password').fill('password123');
    await page.getByTestId('auth-signup-submit').click();
    
    await expect(page).toHaveURL(/.*\/dashboard/);
  });

  test('logs in an existing user and loads only that user\'s habits', async ({ page }) => {
    // Setup existing user and habit
    await page.goto('/login');
    await page.evaluate(() => {
      localStorage.setItem('habit-tracker-users', JSON.stringify([{
        id: 'user-1', email: 'test@example.com', password: 'password123', createdAt: new Date().toISOString()
      }]));
      localStorage.setItem('habit-tracker-habits', JSON.stringify([{
        id: 'habit-1', userId: 'user-1', name: 'User 1 Habit', description: '', frequency: 'daily', createdAt: new Date().toISOString(), completions: []
      }, {
        id: 'habit-2', userId: 'user-2', name: 'User 2 Habit', description: '', frequency: 'daily', createdAt: new Date().toISOString(), completions: []
      }]));
    });

    await page.getByTestId('auth-login-email').fill('test@example.com');
    await page.getByTestId('auth-login-password').fill('password123');
    await page.getByTestId('auth-login-submit').click();

    await expect(page).toHaveURL(/.*\/dashboard/);
    await expect(page.getByText('User 1 Habit')).toBeVisible();
    await expect(page.getByText('User 2 Habit')).not.toBeVisible();
  });

  test('creates a habit from the dashboard', async ({ page }) => {
    await page.goto('/login');
    await page.evaluate(() => {
      localStorage.setItem('habit-tracker-session', JSON.stringify({ userId: '1', email: 'test@example.com' }));
    });
    await page.goto('/dashboard');

    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('E2E Habit');
    await page.getByTestId('habit-save-button').click();

    await expect(page.getByTestId('habit-card-e2e-habit')).toBeVisible();
  });

  test('completes a habit for today and updates the streak', async ({ page }) => {
    await page.goto('/login');
    await page.evaluate(() => {
      localStorage.setItem('habit-tracker-session', JSON.stringify({ userId: '1', email: 'test@example.com' }));
      localStorage.setItem('habit-tracker-habits', JSON.stringify([{
        id: 'habit-1', userId: '1', name: 'Streak Habit', description: '', frequency: 'daily', createdAt: new Date().toISOString(), completions: []
      }]));
    });
    await page.goto('/dashboard');

    await expect(page.getByTestId('habit-streak-streak-habit')).toContainText('0');
    
    await page.getByTestId('habit-complete-streak-habit').check();
    
    await expect(page.getByTestId('habit-streak-streak-habit')).toContainText('1');
  });

  test('persists session and habits after page reload', async ({ page }) => {
    await page.goto('/login');
    await page.evaluate(() => {
      localStorage.setItem('habit-tracker-session', JSON.stringify({ userId: '1', email: 'test@example.com' }));
      localStorage.setItem('habit-tracker-habits', JSON.stringify([{
        id: 'habit-1', userId: '1', name: 'Persist Habit', description: '', frequency: 'daily', createdAt: new Date().toISOString(), completions: []
      }]));
    });
    await page.goto('/dashboard');
    await expect(page.getByTestId('habit-card-persist-habit')).toBeVisible();
    
    await page.reload();
    
    await expect(page).toHaveURL(/.*\/dashboard/);
    await expect(page.getByTestId('habit-card-persist-habit')).toBeVisible();
  });

  test('logs out and redirects to /login', async ({ page }) => {
    await page.goto('/login');
    await page.evaluate(() => {
      localStorage.setItem('habit-tracker-session', JSON.stringify({ userId: '1', email: 'test@example.com' }));
    });
    await page.goto('/dashboard');

    await page.getByTestId('auth-logout-button').click();
    await expect(page).toHaveURL(/.*\/login/);
  });

  test('loads the cached app shell when offline after the app has been loaded once', async ({ page, context }) => {
    // This requires service worker to be active
    await page.goto('/login');
    
    // Wait for service worker to activate
    await page.waitForFunction(() => {
      return navigator.serviceWorker.controller !== null;
    });

    // Go offline
    await context.setOffline(true);

    // Reload page
    await page.reload();

    // Still shows content (app shell)
    const loginHeading = page.locator('h2', { hasText: 'Log In' });
    await expect(loginHeading).toBeVisible();
    
    // Clean up
    await context.setOffline(false);
  });
});

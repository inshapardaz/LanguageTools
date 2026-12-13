import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:4400',
    trace: 'on-first-retry',
    // The app defaults to Urdu when no `i18nextLng` cookie is set (matching main-site/library-ui/
    // library-editor's own default), but these tests assert on the English labels, so pin it.
    storageState: {
      cookies: [{ name: 'i18nextLng', value: 'en', domain: 'localhost', path: '/', expires: -1, sameSite: 'Lax' }],
      origins: [],
    },
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  webServer: {
    command: 'npm start',
    url: 'http://localhost:4400',
    reuseExistingServer: !process.env.CI,
    stdout: 'ignore',
    stderr: 'pipe',
  },
});

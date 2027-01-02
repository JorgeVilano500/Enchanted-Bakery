import { defineConfig, devices } from '@playwright/test';

const port = 3100;

/** Runs against the production build, so run `npm run build` first. */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: devices['Desktop Chrome'] },
    { name: 'mobile', use: devices['Pixel 7'] },
  ],
  webServer: {
    command: `npm start -- -p ${port}`,
    url: `http://localhost:${port}/api/health`,
    reuseExistingServer: false,
  },
});

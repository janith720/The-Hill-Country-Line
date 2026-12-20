import { defineConfig, devices } from '@playwright/test'

// PW_BASE_URL points the tests at an already running server (e.g. `next dev`) and skips the build. So does PAGES_URL,
// for the GitHub Pages export smoke test (e2e/pages-export.spec.ts).
const external = process.env.PW_BASE_URL || process.env.PAGES_URL
const baseURL = external || 'http://localhost:3000'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL,
    trace: 'on-first-retry',
    // PW_CHANNEL=chrome uses the installed Google Chrome instead of Playwright's own Chromium download.
    channel: process.env.PW_CHANNEL || undefined,
    // Headless runs may have no GPU: allow the SwiftShader software WebGL fallback.
    launchOptions: { args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] },
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'phone',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
  ],
  webServer: external
    ? undefined
    : {
        command: 'npm run build && npm run start',
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 300_000,
      },
})

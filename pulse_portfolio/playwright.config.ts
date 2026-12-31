import { defineConfig } from '@playwright/test'

const browser = process.env.BROWSER_CHANNEL || 'chrome'
const engine = browser === 'webkit' || browser === 'firefox' ? browser : 'chromium'

export default defineConfig({
  testDir: 'tests',
  outputDir: 'test-results/dev',
  use: {
    baseURL: 'http://127.0.0.1:5192',
    browserName: engine,
    channel: engine === 'chromium' ? browser : undefined,
    viewport: { width: 1536, height: 730 },
    screenshot: 'only-on-failure',
  },
  // One browser at a time keeps GPU-heavy startup tests stable on 8 GB PCs.
  workers: 1,
  webServer: {
    command: 'npm run dev -- --port 5192 --strictPort',
    url: 'http://127.0.0.1:5192',
    reuseExistingServer: true,
  },
})

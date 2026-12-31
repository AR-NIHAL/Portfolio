import { defineConfig } from '@playwright/test'
import dev from './playwright.config'

// A separate port makes a release check independent of the developer's live tab.
// Fail loudly if it is occupied instead of testing an unknown preview.
const baseURL = 'http://127.0.0.1:5193'

export default defineConfig({
  ...dev,
  outputDir: 'test-results/built',
  use: { ...dev.use, baseURL },
  webServer: {
    command: 'npm run preview -- --port 5193 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
  },
})

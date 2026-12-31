import { defineConfig } from '@playwright/test'
import built from './playwright.build.config'

// Keep pixel comparisons separate from portable behavior checks. Capture with
// the same Chrome, font rendering and OS that will be used for comparison.
export default defineConfig({
  testDir: './visual',
  snapshotPathTemplate: '{testDir}/baseline/{arg}{ext}',
  outputDir: 'test-results/visual',
  updateSnapshots: 'none',
  workers: 1,
  use: {
    baseURL: built.use!.baseURL,
    channel: 'chrome',
    reducedMotion: 'reduce',
    timezoneId: 'Asia/Dhaka',
    locale: 'en-US',
    deviceScaleFactor: 1,
  },
  expect: {
    toHaveScreenshot: {
      animations: 'disabled',
      scale: 'css',
      maxDiffPixels: 0,
      threshold: 0,
    },
  },
  webServer: built.webServer,
})

import { chromium } from 'playwright'
import { existsSync } from 'node:fs'

export async function launch(options = {}) {
  const candidates = [
    process.env.PORTFOLIO_BROWSER,
    chromium.executablePath(),
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ]
  const executablePath = candidates.find(file => file && existsSync(file))
  return chromium.launch({ executablePath, headless: true, ...options })
}

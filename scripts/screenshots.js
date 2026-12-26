// Captures the example site for the README. Run after `bun run build:example`.
import { spawn } from 'node:child_process'
import { chromium } from '@playwright/test'

const root = new URL('..', import.meta.url).pathname
const url = 'http://localhost:4333'
const views = { calendar: '2026-12-10', hearts: '2027-02-14' }

const server = spawn('bun', ['run', 'preview', '--port', '4333', '--ignore-lock'], {
  cwd: `${root}example`,
  stdio: 'ignore',
})
try {
  for (let i = 0; i < 50; i++) {
    if (await fetch(url).catch(() => null)) break
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  const browser = await chromium.launch()
  for (const colorScheme of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, colorScheme })
    for (const [name, date] of Object.entries(views)) {
      await page.goto(`${url}/?fxdate=${date}`)
      await page.evaluate(() => document.fonts.ready)
      // Past the introduction, to the playground and its stage.
      await page.locator('.studio').evaluate((element) => element.scrollIntoView())
      await page.waitForTimeout(1500)
      await page.screenshot({ path: `${root}.github/assets/${name}-${colorScheme}.png` })
    }
  }
  await browser.close()
} finally {
  server.kill()
}

import { expect, test } from '@playwright/test'

const html = 'html'
const background = 'body'
const LIGHT = 'rgb(255, 233, 206)'
const DARK = 'rgb(23, 18, 31)'

test('follows the system theme until one is chosen, and remembers it', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  const button = (name: string) => page.getByRole('button', { name: `${name} theme` })
  await expect(button('System')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator(background)).toHaveCSS('background-color', LIGHT)
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator(background)).toHaveCSS('background-color', DARK)

  await button('Light').click()
  await expect(page.locator(background)).toHaveCSS('background-color', LIGHT)
  await page.reload()
  await expect(button('Light')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator(background)).toHaveCSS('background-color', LIGHT)

  await page.getByRole('link', { name: 'How it works', exact: true }).click()
  await expect(page).toHaveURL(/about/)
  await expect(page.locator(html)).toHaveAttribute('data-theme', 'light')
  await expect(button('Light')).toHaveAttribute('aria-pressed', 'true')

  await page.emulateMedia({ colorScheme: 'light' })
  await button('Dark').click()
  await expect(page.locator(background)).toHaveCSS('background-color', DARK)
  await button('System').click()
  await expect(page.locator(background)).toHaveCSS('background-color', LIGHT)
})

test('keeps the theme control on the first row of a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 })
  await page.goto('/')
  const logo = await page.getByRole('link', { name: 'astro-ambient-fx' }).boundingBox()
  const theme = await page.getByRole('group', { name: 'Theme' }).boundingBox()
  expect(theme?.y ?? Infinity).toBeLessThan((logo?.y ?? 0) + (logo?.height ?? 0))
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
})

test('links to the repository and the package', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'GitHub repository' })).toHaveAttribute(
    'href',
    'https://github.com/jantursky/astro-ambient-fx',
  )
  await expect(page.getByRole('link', { name: 'Package on npm' })).toHaveAttribute(
    'href',
    'https://www.npmjs.com/package/astro-ambient-fx',
  )
})

test('copies the install command and the prompt for AI', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium lets a test read the clipboard')
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText())
  await page.getByRole('button', { name: 'npm install astro-ambient-fx' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Copied' })).toBeAttached()
  expect(await clipboard()).toBe('npm install astro-ambient-fx')
  await page.getByRole('button', { name: 'Copy prompt for AI' }).click()
  await expect.poll(clipboard).toContain('https://astro-ambient-fx.vercel.app/llms.txt')
})

test('serves llms.txt', async ({ request }) => {
  const response = await request.get('/llms.txt')
  expect(response.headers()['content-type']).toContain('text/plain')
  const text = await response.text()
  for (const part of ['npm install astro-ambient-fx', 'defineAmbient', '`snow`: styles crystals', 'llms-full.txt']) {
    expect(text).toContain(part)
  }
})

test('describes itself to search engines', async ({ page, request }) => {
  const site = 'https://astro-ambient-fx.vercel.app'
  await page.goto('/?fxdate=2026-12-10')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${site}/`)
  const image = await page.locator('meta[property="og:image"]').getAttribute('content')
  expect((await request.get(new URL(image ?? '').pathname)).ok()).toBe(true)
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '') as object
  expect(data).toMatchObject({ '@type': 'SoftwareSourceCode', name: 'astro-ambient-fx' })
  expect(await (await request.get('/robots.txt')).text()).toContain(`Sitemap: ${site}/sitemap.xml`)
  expect(await (await request.get('/sitemap.xml')).text()).toContain(`<loc>${site}/about/</loc>`)
  expect((await request.get('/favicon.png')).ok()).toBe(true)
})

import { expect, test, type Page } from '@playwright/test'

import { effects } from '../src/effects/index.js'

const canvas = (page: Page) => page.locator('ambient-fx canvas')

/** Number of non-transparent pixels on the canvas. */
const painted = (page: Page) =>
  canvas(page).evaluate((element: HTMLCanvasElement) => {
    const data = element.getContext('2d')?.getImageData(0, 0, element.width, element.height).data ?? []
    let count = 0
    for (let i = 3; i < data.length; i += 4) if (data[i]) count++
    return count
  })

const snapshot = (page: Page) => canvas(page).evaluate((element: HTMLCanvasElement) => element.toDataURL())

let errors: string[]
test.beforeEach(({ page }) => {
  errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
})
test.afterEach(() => {
  expect(errors).toEqual([])
})

const dates = {
  snow: '2026-12-10',
  fireworks: '2026-12-31',
  blizzard: '2027-01-15',
  hearts: '2027-02-14',
  rain: '2027-03-05',
  balloons: '2027-03-15',
  easter: '2027-03-28',
  petals: '2027-04-20',
  confetti: '2027-05-12',
  bubbles: '2027-06-01',
  lanterns: '2027-06-17',
  fireflies: '2027-07-10',
  stars: '2027-08-20',
  leaves: '2027-10-05',
  halloween: '2027-10-31',
}

for (const [effect, date] of Object.entries(dates)) {
  test(`draws ${effect}`, async ({ page }) => {
    await page.goto(`/?fxdate=${date}`)
    const shown = effect === 'fireworks' ? 'snow fireworks' : effect
    await expect(page.locator('ambient-fx')).toHaveAttribute('data-effects', shown)
    await expect.poll(() => painted(page)).toBeGreaterThan(50)
    const before = await snapshot(page)
    await expect.poll(() => snapshot(page)).not.toBe(before)
  })
}

for (const [effect, { styles }] of Object.entries(effects)) {
  test(`draws every style of ${effect}`, async ({ page }) => {
    for (const style of Object.keys(styles ?? {})) {
      await page.goto(`/?fxdate=2027-02-01&fx=${effect}&fxstyle=${style}`)
      await expect.poll(() => painted(page), style).toBeGreaterThan(20)
    }
  })
}

test('picks a style from the playground', async ({ page }) => {
  await page.goto('/?fxdate=2026-12-10')
  await page.getByRole('radio', { name: 'crystals' }).check()
  await expect(page).toHaveURL(/fxstyle=crystals/)
  await expect(page.locator('#rule')).toContainText("style: 'crystals'")
  await expect.poll(() => painted(page)).toBeGreaterThan(50)
})

test('shows nothing outside all rules', async ({ page }) => {
  await page.goto('/?fxdate=2027-02-01')
  await expect(page.locator('ambient-fx')).toBeAttached()
  await expect(canvas(page)).toHaveCount(0)
  await expect(page.locator('ambient-fx button')).toHaveCount(0)
})

test('lets clicks through the canvas', async ({ page }) => {
  await page.goto('/?fxdate=2026-12-10')
  await expect(canvas(page)).toBeVisible()
  await page.getByRole('link', { name: 'How it works', exact: true }).click()
  await expect(page).toHaveURL(/about/)
})

test('sets no z-index of its own', async ({ page }) => {
  await page.goto('/?fxdate=2026-12-10')
  await expect(canvas(page)).toHaveCSS('z-index', 'auto')
  await expect(page.locator('ambient-fx button')).toHaveCSS('z-index', 'auto')
  await expect(canvas(page)).toHaveCSS('position', 'fixed')
})

test('keeps the same button while it is toggled', async ({ page }) => {
  await page.goto('/?fxdate=2026-12-10')
  const button = page.locator('ambient-fx button')
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  await button.evaluate((element) => {
    element.setAttribute('data-first', '')
  })
  // Safari does not focus a clicked button, so use the keyboard.
  await button.focus()
  await page.keyboard.press('Enter')
  await expect(button).toHaveAttribute('aria-pressed', 'false')
  await expect(button).toHaveAttribute('data-first', '')
  await expect(button).toBeFocused()
  await expect(button.locator('svg')).toBeVisible()
})

test('keeps the button in the bottom right corner', async ({ page }) => {
  await page.goto('/about/?fxdate=2026-12-10')
  const button = page.locator('ambient-fx button')
  await expect(button).toHaveCSS('position', 'fixed')
  await expect(button).toHaveCSS('right', '12px')
  await expect(button).toHaveCSS('bottom', '12px')
})

test('turns effects off and remembers it', async ({ page }) => {
  await page.goto('/?fxdate=2026-12-10')
  await page.getByRole('button', { name: 'Effects: on' }).click()
  await expect(canvas(page)).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole('button', { name: 'Effects: off' })).toBeVisible()
  await expect(canvas(page)).toHaveCount(0)
  await page.getByRole('button', { name: 'Effects: off' }).click()
  await expect(canvas(page)).toBeVisible()
})

test('respects reduced motion, also when it changes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?fxdate=2026-12-10')
  await expect(page.locator('ambient-fx')).toBeAttached()
  await expect(canvas(page)).toHaveCount(0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(canvas(page)).toBeVisible()
})

test('switches by itself after midnight in the configured zone', async ({ page }) => {
  // 23:59:30 on 15 February in Bratislava, the last day of the hearts rule.
  await page.clock.install({ time: new Date('2027-02-15T22:59:30Z') })
  await page.goto('/')
  await expect(canvas(page)).toHaveCount(1)
  await page.clock.fastForward('01:00')
  await expect(canvas(page)).toHaveCount(0)
})

test('keeps one running canvas across view transitions', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-02-14T12:00:00Z'))
  await page.goto('/')
  await canvas(page).evaluate((element) => {
    element.setAttribute('data-first', '')
  })
  for (const [link, heading] of [
    ['How it works', 'How it works'],
    ['Calendar', 'Seasonal effects for Astro'],
  ] as const) {
    await page.getByRole('link', { name: link, exact: true }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
    await expect(canvas(page)).toHaveCount(1)
    await expect(canvas(page)).toHaveAttribute('data-first', '')
    await expect(page.locator('ambient-fx button')).toHaveCount(1)
    const before = await snapshot(page)
    await expect.poll(() => snapshot(page)).not.toBe(before)
  }
})

test('pauses in a hidden tab', async ({ page }) => {
  await page.goto('/?fxdate=2026-12-10')
  await expect.poll(() => painted(page)).toBeGreaterThan(50)
  const setHidden = (hidden: boolean) =>
    page.evaluate((value) => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => value })
      document.dispatchEvent(new Event('visibilitychange'))
    }, hidden)

  await setHidden(true)
  const frozen = await snapshot(page)
  await page.waitForTimeout(300)
  expect(await snapshot(page)).toBe(frozen)
  await setHidden(false)
  await expect.poll(() => snapshot(page)).not.toBe(frozen)
})

test('stays drawn while the window is resized', async ({ page }) => {
  await page.goto('/?fxdate=2026-12-10')
  await expect.poll(() => painted(page)).toBeGreaterThan(50)
  await canvas(page).evaluate((element) => {
    // Observed after the library's own observer, so this sees what is about to be shown.
    new ResizeObserver(() => {
      const c = element as HTMLCanvasElement
      const data = c.getContext('2d')?.getImageData(0, 0, c.width, c.height).data ?? []
      c.dataset.seen = String(data.some((value, i) => i % 4 === 3 && value > 0))
    }).observe(element)
  })
  await page.setViewportSize({ width: 700, height: 500 })
  await expect(canvas(page)).toHaveAttribute('data-seen', 'true')
})

test('plays with effects, stacking and the pointer mode', async ({ page }) => {
  await page.goto('/?fxdate=2027-02-01')
  const host = page.locator('ambient-fx')
  const effect = page.getByRole('combobox', { name: 'Effect', exact: true })
  await effect.selectOption('hearts')
  await expect(host).toHaveAttribute('data-effects', 'hearts')
  await page.getByRole('button', { name: '+ Stack a second effect' }).click()
  await page.getByRole('combobox', { name: 'Second effect' }).selectOption('snow')
  await expect(host).toHaveAttribute('data-effects', 'hearts snow')
  await page.getByRole('radio', { name: 'Attract' }).check()
  await expect(page).toHaveURL(/fx=hearts,snow.*fxpointer=attract|fxpointer=attract.*fx=hearts,snow/)
  await expect(canvas(page)).toHaveCount(1)
  await expect(page.getByRole('status').filter({ hasText: 'Showing: hearts + snow' })).toBeVisible()
  await page.getByRole('button', { name: 'Reset to today' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('combobox', { name: 'Second effect' })).toBeHidden()
})

test('copies the rule for what is on', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium lets a test read the clipboard')
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/?fxdate=2027-02-14')
  await expect(page.locator('#rule')).toContainText("effect: 'hearts'")
  await page.getByRole('button', { name: 'Copy rule' }).click()
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("effect: 'hearts'")
})

test('copies the setup prompt', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium lets a test read the clipboard')
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  await page.getByRole('button', { name: 'Copy prompt', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible()
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied).toContain('node_modules/astro-ambient-fx/README.md')
  expect(copied).toContain('My timezone:')
})

test('keeps the effects inside the stage', async ({ page }) => {
  await page.goto('/?fxdate=2026-12-10')
  const stage = await page.locator('.stage').boundingBox()
  await expect.poll(async () => (await canvas(page).boundingBox())?.width).toBe(stage?.width)
})

test('changes the colours from the playground', async ({ page }) => {
  await page.goto('/?fxdate=2027-02-14')
  await page.getByRole('combobox', { name: 'Palette' }).selectOption('mono')
  await expect(page).toHaveURL(/fxpalette=mono/)
  await page.getByRole('slider', { name: 'Saturation' }).fill('0')
  await page.getByRole('slider', { name: 'Opacity' }).fill('0.5')
  await expect(page).toHaveURL(/fxopacity=0.5/)
  // Grey hearts, half transparent: no pixel is coloured or opaque.
  await expect
    .poll(() =>
      canvas(page).evaluate((element: HTMLCanvasElement) => {
        const data = element.getContext('2d')?.getImageData(0, 0, element.width, element.height).data ?? []
        let worst = 0
        let alpha = 0
        for (let i = 0; i < data.length; i += 4) {
          if ((data[i + 3] ?? 0) < 60) continue
          worst = Math.max(worst, Math.abs((data[i] ?? 0) - (data[i + 1] ?? 0)))
          alpha = Math.max(alpha, data[i + 3] ?? 0)
        }
        return alpha > 0 && worst < 12 && alpha < 250
      }),
    )
    .toBe(true)
})

test('makes an effect stronger from the playground', async ({ page }) => {
  await page.goto('/?fxdate=2027-02-14')
  await expect.poll(() => painted(page)).toBeGreaterThan(50)
  const before = await painted(page)
  await page.getByRole('slider', { name: 'Amount' }).fill('3')
  await expect(page).toHaveURL(/fxdensity=3/)
  await expect.poll(() => painted(page)).toBeGreaterThan(before * 1.8)
})

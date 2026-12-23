import type { AmbientConfig, Rule, ToggleLabels } from './config.js'
import { dayIn, parseDate, type Day } from './dates.js'
import { effects } from './effects/index.js'
import type { Effect } from './effects/types.js'
import { previewRules } from './preview.js'
import { createRenderer } from './renderer.js'
import { selectRules } from './schedule.js'

export const TAG = 'ambient-fx'
const STORAGE_KEY = 'ambient-fx:off'
const CHECK_EVERY_MS = 30_000

function isOff(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function setOff(off: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, off ? '1' : '0')
  } catch {
    // Storage is blocked; the choice lasts until the page is left.
  }
}

function today(config: AmbientConfig): Day {
  const forced = config.preview ? new URLSearchParams(location.search).get('fxdate') : null
  if (forced !== null) {
    const date = parseDate(forced)
    if (date?.year !== undefined) return { ...date, year: date.year }
    console.warn(`[astro-ambient-fx] ignoring ?fxdate=${forced}, expected YYYY-MM-DD`)
  }
  return dayIn(new Date(), config.timezone)
}

const SVG = 'http://www.w3.org/2000/svg'
const SPARKLES = 'M11 3.5 12.6 9.4 18.5 11 12.6 12.6 11 18.5 9.4 12.6 3.5 11 9.4 9.4ZM19 3v4M17 5h4M5 17v4M3 19h4'

/** Sparkles, with a line drawn across them while the effects are off. */
function icon(): Node[] {
  const svg = document.createElementNS(SVG, 'svg')
  const attributes = {
    width: '22',
    height: '22',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '1.6',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  }
  for (const [name, value] of Object.entries(attributes)) svg.setAttribute(name, value)
  const path = document.createElementNS(SVG, 'path')
  path.setAttribute('d', SPARKLES)
  svg.append(path)
  const slash = document.createElement('span')
  slash.setAttribute('aria-hidden', 'true')
  return [svg, slash]
}

/** Registers `<ambient-fx>`, which shows what the config says for today. */
export function mountAmbient(config: AmbientConfig): void {
  if (customElements.get(TAG)) return
  const catalog: Record<string, Effect> = { ...effects, ...config.effects }
  const labels: ToggleLabels | null =
    config.toggle === false
      ? null
      : typeof config.toggle === 'object'
        ? config.toggle
        : { on: 'Effects: on', off: 'Effects: off' }

  class AmbientElement extends HTMLElement {
    private listeners: AbortController | null = null
    private renderer: ReturnType<typeof createRenderer> | null = null
    private shown = ''
    private off = false

    connectedCallback(): void {
      // A view transition moves a persisted element: it is already running.
      if (this.listeners) return
      this.listeners = new AbortController()
      const { signal } = this.listeners
      const refresh = () => {
        this.refresh()
      }
      // Without a button nobody could turn the effects back on.
      this.off = labels !== null && isOff()
      window.addEventListener(
        'storage',
        () => {
          this.off = labels !== null && isOff()
          this.refresh()
        },
        { signal },
      )
      const timer = window.setInterval(refresh, CHECK_EVERY_MS)
      signal.addEventListener('abort', () => {
        window.clearInterval(timer)
      })
      document.addEventListener('visibilitychange', refresh, { signal })
      document.addEventListener('astro:page-load', refresh, { signal })
      matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', refresh, { signal })
      refresh()
    }

    disconnectedCallback(): void {
      queueMicrotask(() => {
        if (this.isConnected) return
        this.listeners?.abort()
        this.listeners = null
        this.clear()
      })
    }

    private clear(): void {
      this.renderer?.destroy()
      this.renderer = null
      this.shown = ''
      delete this.dataset.effects
      this.querySelector('canvas')?.remove()
    }

    private refresh(): void {
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches
      let rules = still ? [] : selectRules(config, today(config))
      if (!still && config.preview) {
        rules = previewRules(config, rules, new URLSearchParams(location.search), catalog)
      }
      const next = rules.length ? JSON.stringify([this.off, rules]) : ''
      // Astro may replace the children of the element during a page swap.
      if (next === this.shown && (next === '' || this.childElementCount > 0)) return
      this.clear()
      // The button stays where it is while the effects change, so that it can animate.
      if (!next) {
        this.replaceChildren()
        return
      }
      this.shown = next
      // Says what is on today, for styling hooks and tests.
      this.dataset.effects = rules.map((rule) => rule.effect).join(' ')
      this.render(rules)
    }

    private render(rules: readonly Rule[]): void {
      if (!this.off) {
        const canvas = document.createElement('canvas')
        canvas.setAttribute('aria-hidden', 'true')
        // Before the button, which has to stay on top of it.
        this.prepend(canvas)
        const layers = rules.flatMap((rule) => {
          const effect = catalog[rule.effect]
          return effect ? [{ rule, effect }] : []
        })
        this.renderer = createRenderer(canvas, layers)
      }
      if (labels) this.toggle(labels)
    }

    /** Adds the on/off button, or brings the one that is there up to date. */
    private toggle(text: ToggleLabels): void {
      let button = this.querySelector('button')
      if (!button) {
        button = document.createElement('button')
        button.type = 'button'
        button.append(...icon())
        button.addEventListener('click', () => {
          this.off = !this.off
          setOff(this.off)
          this.refresh()
        })
        this.append(button)
      }
      const label = this.off ? text.off : text.on
      button.title = label
      button.setAttribute('aria-label', label)
      button.setAttribute('aria-pressed', String(!this.off))
    }
  }

  customElements.define(TAG, AmbientElement)
}

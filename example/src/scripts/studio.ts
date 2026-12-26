import { effects as builtIn, palettes, type Effect, type PaletteName, type Rule } from 'astro-ambient-fx'

import config from '../../ambient.config'
import lanterns from '../effects/lanterns'
import { drawPreview } from '../lib/preview-art'

const catalog: Record<string, Effect> = { ...builtIn, lanterns }

const find = (selector: string) => document.querySelector<HTMLElement>(selector)
const form = () => document.querySelector<HTMLFormElement>('#playground')
const params = () => new URLSearchParams(location.search)

/** The effects on screen, as the component reports them. */
const shown = () => find('ambient-fx')?.getAttribute('data-effects')?.split(' ') ?? []

const styled = (name: string, style: string): Effect | undefined => {
  const effect = catalog[name]
  return effect && { ...effect, ...effect.styles?.[style] }
}

/** The rule of an effect with what the playground changes. */
function ruleFor(name: string): Rule {
  const query = params()
  const rule: Record<string, unknown> = { ...(config.rules.find((r) => r.effect === name) ?? { effect: name }) }
  const style = query
    .get('fxstyle')
    ?.split(',')
    .find((s) => catalog[name]?.styles?.[s])
  if (style) rule.style = style
  const pointer = query.get('fxpointer')
  if (pointer) rule.pointer = pointer
  for (const key of ['density', 'intensity', 'opacity'] as const) {
    const value = query.get(`fx${key}`)
    if (value) rule[key] = Number(value)
  }
  const palette = query.get('fxpalette')
  if (palette) {
    rule.palette = palette
    delete rule.colors
  }
  if (rule.pointer === 'none') delete rule.pointer
  return rule as unknown as Rule
}

/** A rule as it would be written in `ambient.config.ts`. */
function source(rule: Rule): string {
  const value = (item: unknown): string =>
    Array.isArray(item) ? `[${item.map(value).join(', ')}]` : typeof item === 'string' ? `'${item}'` : String(item)
  const lines = Object.entries(rule).map(([key, item]) => `  ${key}: ${value(item)},`)
  return ['{', ...lines, '},'].join('\n')
}

function drawStyles(name: string, active: string) {
  const list = find('#styles')
  if (!list) return
  const names = ['', ...Object.keys(catalog[name]?.styles ?? {})]
  list.replaceChildren(
    ...names.map((style) => {
      const label = document.createElement('label')
      const input = Object.assign(document.createElement('input'), {
        type: 'radio',
        name: 'fxstyle',
        value: style,
        checked: style === active,
      })
      const canvas = document.createElement('canvas')
      canvas.setAttribute('aria-hidden', 'true')
      label.append(input, canvas, style || 'original')
      return label
    }),
  )
  list.querySelectorAll('canvas').forEach((canvas, index) => {
    const effect = styled(name, names[index] ?? '')
    if (effect) drawPreview(canvas, effect, effect.motion === 'burst' ? 24 : 9)
  })
}

/** Makes the controls say what is on. */
function sync() {
  const current = form()
  if (!current) return
  const query = params()
  const [first, second = ''] = shown()
  const name = first ?? query.get('fx')?.split(',')[0] ?? 'snow'
  const rule = ruleFor(name)

  const select = current.elements.namedItem('fx') as HTMLSelectElement
  const stacked = current.elements.namedItem('fx2') as HTMLSelectElement
  select.value = name
  stacked.value = second
  if (second) find('#stack')?.removeAttribute('hidden')
  find('#stack-open')?.toggleAttribute('hidden', !find('#stack')?.hasAttribute('hidden'))

  const icon = document.querySelector<HTMLCanvasElement>('#effect-icon')
  const effect = styled(name, rule.style ?? '')
  if (icon && effect) drawPreview(icon, effect, effect.motion === 'burst' ? 14 : 4)
  drawStyles(name, rule.style ?? '')

  for (const radio of current.querySelectorAll<HTMLInputElement>('[name="fxpointer"]')) {
    radio.checked = radio.value === (rule.pointer ?? 'none')
  }
  const formats = {
    fxdensity: (v: number) => `${v.toFixed(1)}×`,
    fxintensity: (v: number) => `${Math.round(v * 100)}%`,
    fxopacity: (v: number) => `${Math.round(v * 100)}%`,
  }
  for (const [key, format] of Object.entries(formats)) {
    const input = current.elements.namedItem(key) as HTMLInputElement
    const fallback = rule[key.slice(2) as 'density' | 'intensity' | 'opacity'] ?? 1
    input.value = query.get(key) ?? String(fallback)
    const readout = find(`[data-for="${key}"]`)
    if (readout) readout.textContent = format(Number(input.value))
  }

  const palette = query.get('fxpalette') ?? ''
  ;(current.elements.namedItem('fxpalette') as HTMLSelectElement).value = palette
  const colors = palette ? palettes[palette as PaletteName] : (rule.colors ?? effect?.colors ?? [])
  find('#swatches')?.replaceChildren(
    ...colors.slice(0, 3).map((color) => {
      const dot = document.createElement('i')
      dot.style.background = color
      return dot
    }),
  )

  const names = shown()
  const output = find('#showing')
  if (output) output.textContent = names.length ? `Showing: ${names.join(' + ')}` : 'Nothing is showing'
  const code = find('#rule')
  if (code) code.textContent = (names.length ? names : [name]).map((n) => source(ruleFor(n))).join('\n')
}

/**
 * The component reads the address again on `astro:page-load`. A real navigation would start a view
 * transition for every control, and Astro 6 reports the ones that overlap as errors.
 */
function show(next: URLSearchParams) {
  const query = next.size ? `?${next.toString().replaceAll('%2C', ',')}` : ''
  history.replaceState(history.state, '', `/${query}`)
  document.dispatchEvent(new Event('astro:page-load'))
}

document.addEventListener('change', (event) => {
  const current = form()
  const control = event.target as HTMLInputElement | HTMLSelectElement
  if (!current?.contains(control)) return
  const next = params()
  const set = (key: string, value: string) => {
    if (value) next.set(key, value)
    else next.delete(key)
  }

  if (control.name === 'fx' || control.name === 'fx2') {
    const values = ['fx', 'fx2'].map((key) => (current.elements.namedItem(key) as HTMLSelectElement).value)
    set('fx', [...new Set(values.filter(Boolean))].join(','))
    next.delete('fxstyle')
  } else {
    set(control.name, control.value)
    // A style belongs to an effect, so keep that effect on after midnight too.
    if (control.name === 'fxstyle' && control.value && !next.has('fx')) next.set('fx', shown().join(',') || 'snow')
  }
  show(next)
})

document.addEventListener('input', (event) => {
  const input = event.target as HTMLInputElement
  if (input.type !== 'range' || !form()?.contains(input)) return
  const readout = find(`[data-for="${input.name}"]`)
  if (!readout) return
  readout.textContent =
    input.name === 'fxdensity' ? `${input.valueAsNumber.toFixed(1)}×` : `${Math.round(input.valueAsNumber * 100)}%`
})

document.addEventListener('reset', (event) => {
  event.preventDefault()
  find('#stack')?.setAttribute('hidden', '')
  show(new URLSearchParams())
})

document.addEventListener('click', (event) => {
  const button = (event.target as Element).closest('button')
  if (button?.id === 'stack-open') {
    find('#stack')?.removeAttribute('hidden')
    button.setAttribute('hidden', '')
    document.querySelector<HTMLSelectElement>('[name="fx2"]')?.focus()
  }
  if (button?.id === 'copy') copy(button, find('#rule')?.textContent ?? '')
  if (button?.id === 'copy-prompt') copy(button, find('.setup pre')?.textContent ?? '')
  if (button?.dataset.copy) copyPill(button, button.dataset.copy)
})

/** Turns the icon of a pill into a check, and tells screen readers. */
function copyPill(button: HTMLButtonElement, text: string) {
  const status = find('#copy-status')
  navigator.clipboard.writeText(text).then(
    () => {
      button.dataset.copied = ''
      if (status) status.textContent = 'Copied'
      window.setTimeout(() => {
        delete button.dataset.copied
        if (status) status.textContent = ''
      }, 2000)
    },
    () => {
      if (status) status.textContent = 'Copying is blocked'
    },
  )
}

/** Says what happened on the button itself, then puts its label back. */
function copy(button: HTMLButtonElement, text: string) {
  const label = button.textContent
  const say = (message: string) => {
    button.textContent = message
    window.setTimeout(() => {
      button.textContent = label
    }, 2000)
  }
  navigator.clipboard.writeText(text).then(
    () => {
      say('Copied')
    },
    () => {
      say('Copying is blocked')
    },
  )
}

function drawCalendar() {
  for (const canvas of document.querySelectorAll<HTMLCanvasElement>('canvas[data-preview]')) {
    const [name = '', style = ''] = canvas.dataset.preview?.split(':') ?? []
    const effect = styled(name, style)
    if (effect) drawPreview(canvas, effect, effect.motion === 'burst' ? 45 : 16)
  }
}

let watcher: MutationObserver | undefined

// After the component has handled the same event.
document.addEventListener('astro:page-load', () => {
  requestAnimationFrame(() => {
    watcher?.disconnect()
    const host = find('ambient-fx')
    if (!host || !form()) return
    // The calendar also switches by itself, at midnight.
    watcher = new MutationObserver(sync)
    watcher.observe(host, { attributes: true, attributeFilter: ['data-effects'] })
    drawCalendar()
    sync()
  })
})

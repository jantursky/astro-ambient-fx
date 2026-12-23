import { palettes, type PaletteName } from './colors.js'
import { POINTER_MODES, type AmbientConfig, type PointerMode, type Rule } from './config.js'
import { hasStyle } from './effects/style.js'
import type { Effect } from './effects/types.js'

const isPointerMode = (value: string): value is PointerMode => (POINTER_MODES as readonly string[]).includes(value)

/**
 * Applies `?fx=snow,fireworks` and `?fxpointer=follow`. `fx` replaces today's rules,
 * keeping the settings each effect has in the config; several names are stacked.
 * `fxstyle`, `fxdensity`, `fxpalette`, `fxintensity` and `fxopacity` change the look.
 * Of several styles, each effect takes the first one it has.
 */
export function previewRules(
  config: AmbientConfig,
  today: readonly Rule[],
  params: URLSearchParams,
  catalog: Readonly<Record<string, Effect>>,
): Rule[] {
  const names = [...new Set(params.get('fx')?.split(','))].filter((name) => Object.hasOwn(catalog, name))
  const rules = names.length
    ? names.map((name) => config.rules.find((rule) => rule.effect === name) ?? { effect: name, on: '01-01' })
    : [...today]
  const pointer = params.get('fxpointer')
  const palette = params.get('fxpalette')
  const intensity = number(params.get('fxintensity'), 2)
  const opacity = number(params.get('fxopacity'), 1)
  const density = number(params.get('fxdensity'), 3)
  const changes = {
    ...(pointer !== null && isPointerMode(pointer) && { pointer }),
    // A palette chosen here has to win over the colours of the rule.
    ...(palette !== null && isPalette(palette) && { colors: palettes[palette] }),
    ...(intensity !== undefined && { intensity }),
    ...(opacity !== undefined && { opacity }),
    ...(density !== undefined && { density }),
  }
  const styles = params.get('fxstyle')?.split(',') ?? []
  return rules.map((rule) => {
    const effect = catalog[rule.effect]
    const style = effect && styles.find((name) => hasStyle(effect, name))
    return { ...rule, ...changes, ...(style !== undefined && { style }) }
  })
}

const isPalette = (value: string): value is PaletteName => Object.hasOwn(palettes, value)

/** A number from 0 to `max`, or undefined for anything else. */
function number(value: string | null, max: number): number | undefined {
  const parsed = value === null || value === '' ? NaN : Number(value)
  return parsed >= 0 && parsed <= max ? parsed : undefined
}

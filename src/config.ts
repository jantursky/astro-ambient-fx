import { palettes, type PaletteName } from './colors.js'
import { aroundEaster, inRange, parseDate, type DateSpec, type Day } from './dates.js'
import { effects, type BuiltInEffect } from './effects/index.js'
import { hasStyle } from './effects/style.js'
import type { Effect, Range } from './effects/types.js'

export type PointerMode = 'none' | 'repel' | 'attract' | 'follow'

export interface RuleSettings {
  /** Higher wins when rules overlap. Default 0. */
  priority?: number
  /** Show together with the winning rule. */
  stack?: boolean
  /** Another look of the effect, a key of its `styles`. */
  style?: string
  pointer?: PointerMode
  /** Reach of the pointer in pixels. Default 140. */
  pointerRadius?: number
  /** Default 1. */
  pointerStrength?: number
  /** Multiplier of the particle count. Default 1. */
  density?: number
  /** Own colours; they win over `palette`. */
  colors?: readonly string[]
  /** A ready-made set of colours. */
  palette?: PaletteName
  /** Saturation of the colours: 0 is grey, 1 (default) as they are, up to 2. */
  intensity?: number
  /** Alpha of the particles from 0 to 1. Default 1. */
  opacity?: number
  size?: Range
  speed?: Range
}

/** Exactly one way of saying when the rule applies. */
export type When =
  | { on: string; from?: never; to?: never; ranges?: never; easter?: never }
  | { from: string; to: string; on?: never; ranges?: never; easter?: never }
  | { ranges: readonly (readonly [from: string, to: string])[]; on?: never; from?: never; to?: never; easter?: never }
  | { easter: readonly [from: number, to: number]; on?: never; from?: never; to?: never; ranges?: never }

export type Rule<Name extends string = string> = { effect: Name } & When & RuleSettings

export interface ToggleLabels {
  on: string
  off: string
}

export interface AmbientConfig<Custom extends string = string> {
  /** IANA name such as "Europe/Bratislava". Default: the visitor's local time. */
  timezone?: string
  rules: readonly Rule<BuiltInEffect | NoInfer<Custom>>[]
  /** Your own effects, usable in `rules` by their key. */
  effects?: Record<Custom, Effect>
  /** Round on/off button; `false` hides it. The labels are its accessible name and tooltip. */
  toggle?: boolean | ToggleLabels
  /** Allow `?fxdate=`, `?fx=` and `?fxpointer=` in the URL. Default false. */
  preview?: boolean
  /** Stacking order of the canvas, for example 50, or -1 for behind the content. Default: none is set. */
  zIndex?: number
}

export const POINTER_MODES: readonly PointerMode[] = ['none', 'repel', 'attract', 'follow']

export class AmbientConfigError extends Error {
  constructor(message: string) {
    super(`[astro-ambient-fx] ${message}`)
    this.name = 'AmbientConfigError'
  }
}

function date(value: string, where: string): DateSpec {
  const parsed = typeof value === 'string' ? parseDate(value) : null
  if (!parsed) {
    throw new AmbientConfigError(`${where}: invalid date ${JSON.stringify(value)}, expected "MM-DD" or "YYYY-MM-DD"`)
  }
  return parsed
}

function range(from: string, to: string, where: string): [DateSpec, DateSpec] {
  const start = date(from, where)
  const end = date(to, where)
  if ((start.year === undefined) !== (end.year === undefined)) {
    throw new AmbientConfigError(`${where}: "${from}" and "${to}" must both have a year or both be without one`)
  }
  if (start.year !== undefined && from > to) {
    throw new AmbientConfigError(`${where}: one-time range "${from}" to "${to}" ends before it starts`)
  }
  return [start, end]
}

/** Parses the dates of a rule into a test for one day. Throws on any invalid value. */
export function compileWhen(rule: Rule, where: string): (today: Day) => boolean {
  // The types allow only one of these; a config written in plain JavaScript may not.
  const loose: Partial<Record<'on' | 'from' | 'to' | 'ranges' | 'easter', unknown>> = rule
  const given = [
    loose.on !== undefined,
    loose.from !== undefined || loose.to !== undefined,
    loose.ranges !== undefined,
    loose.easter !== undefined,
  ].filter(Boolean).length
  if (given !== 1) throw new AmbientConfigError(`${where}: use exactly one of "on", "from"/"to", "ranges" or "easter"`)

  if (rule.easter !== undefined) {
    const [from, to] = Array.isArray(loose.easter) ? rule.easter : [NaN, NaN]
    if (!Number.isInteger(from) || !Number.isInteger(to) || from > to) {
      throw new AmbientConfigError(`${where}: "easter" must be two whole numbers [from, to] with from <= to`)
    }
    return (today) => aroundEaster(today, [from, to])
  }
  if (rule.ranges?.length === 0) {
    throw new AmbientConfigError(`${where}: "ranges" is empty`)
  }
  const pairs = rule.on !== undefined ? [[rule.on, rule.on] as const] : (rule.ranges ?? [[rule.from, rule.to] as const])
  const compiled = pairs.map(([from, to]) => range(from, to, where))
  return (today) => compiled.some(([from, to]) => inRange(today, from, to))
}

function checkNumber(value: number | undefined, min: number, what: string, max = Infinity): void {
  if (value !== undefined && !(Number.isFinite(value) && value >= min && value <= max)) {
    const limit = max === Infinity ? '' : ` and at most ${max}`
    throw new AmbientConfigError(`${what} must be a number of at least ${min}${limit}`)
  }
}

function validate(config: AmbientConfig): void {
  const rules: unknown = config.rules
  if (!Array.isArray(rules)) throw new AmbientConfigError('"rules" must be an array')
  if (config.timezone !== undefined) {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: config.timezone })
    } catch {
      throw new AmbientConfigError(`unknown timezone ${JSON.stringify(config.timezone)}`)
    }
  }
  const catalog: Record<string, Effect> = { ...effects, ...config.effects }
  config.rules.forEach((rule, index) => {
    const where = `rules[${index}] (${rule.effect})`
    const effect = Object.hasOwn(catalog, rule.effect) ? catalog[rule.effect] : undefined
    if (!effect) throw new AmbientConfigError(`${where}: unknown effect "${rule.effect}"`)
    if (rule.style !== undefined && !hasStyle(effect, rule.style)) {
      const names = Object.keys(effect.styles ?? {}).join(', ') || 'none'
      throw new AmbientConfigError(`${where}: unknown style "${rule.style}", this effect has: ${names}`)
    }
    if (rule.pointer !== undefined && !POINTER_MODES.includes(rule.pointer)) {
      throw new AmbientConfigError(`${where}: unknown pointer mode "${rule.pointer}"`)
    }
    checkNumber(rule.density, 0, `${where}: "density"`)
    checkNumber(rule.pointerRadius, 1, `${where}: "pointerRadius"`)
    checkNumber(rule.pointerStrength, 0, `${where}: "pointerStrength"`)
    checkNumber(rule.intensity, 0, `${where}: "intensity"`, 2)
    checkNumber(rule.opacity, 0, `${where}: "opacity"`, 1)
    if (rule.palette !== undefined && !(rule.palette in palettes)) {
      throw new AmbientConfigError(`${where}: unknown palette "${rule.palette}"`)
    }
    compileWhen(rule, where)
  })
}

/** Types and validates the content of `ambient.config.ts`. */
export function defineAmbient<Custom extends string = never>(config: AmbientConfig<Custom>): AmbientConfig {
  const result = config as AmbientConfig
  validate(result)
  return result
}

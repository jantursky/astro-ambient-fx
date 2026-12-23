export type Range = readonly [min: number, max: number]

/**
 * - `fall` / `rise`: particles cross the screen vertically and wrap around
 * - `float`: particles drift in any direction
 * - `burst`: nothing is ambient, explosions appear at random places
 */
export type Motion = 'fall' | 'rise' | 'float' | 'burst'

export interface DrawInfo {
  /** Radius of the particle in CSS pixels. */
  size: number
  color: string
  /** Stable random number in [0, 1), to pick between variants of a shape. */
  variant: number
}

export type EffectStyle = Partial<Omit<Effect, 'motion' | 'styles'>>

export interface Effect {
  motion: Motion
  /** Particles on a 1280x720 screen. For `burst`, sparks per explosion. */
  count: number
  size: Range
  /** Pixels per frame at 60 fps. */
  speed: Range
  colors: readonly string[]
  /** Constant horizontal drift of `fall` and `rise` effects. */
  wind?: Range
  /** Amplitude of the side to side swing. */
  sway?: number
  /** Maximum rotation per frame in radians. */
  spin?: number
  /** Flip around the horizontal axis, like paper. */
  tumble?: boolean
  /** Pulse the opacity. */
  twinkle?: boolean
  opacity?: Range
  /** Draws one particle centred on (0, 0). */
  draw: (ctx: CanvasRenderingContext2D, info: DrawInfo) => void
  /** Other looks, picked by `style` in a rule. Each one overrides parts of the effect. */
  styles?: Readonly<Record<string, EffectStyle>>
}

/** Identity helper that types a custom effect. */
export function defineEffect(effect: Effect): Effect {
  return effect
}

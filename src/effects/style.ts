import type { Effect } from './types.js'

/** The effect with the look called `style` applied. Without a name, or with an unknown one, as it is. */
export function withStyle(effect: Effect, style: string | undefined): Effect {
  return style !== undefined && hasStyle(effect, style) ? { ...effect, ...effect.styles?.[style] } : effect
}

export function hasStyle(effect: Effect, style: string): boolean {
  return Object.hasOwn(effect.styles ?? {}, style)
}

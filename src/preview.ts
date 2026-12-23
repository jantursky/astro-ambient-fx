import { POINTER_MODES, type AmbientConfig, type PointerMode, type Rule } from './config.js'

const isPointerMode = (value: string): value is PointerMode => (POINTER_MODES as readonly string[]).includes(value)

/**
 * Applies `?fx=snow,fireworks` and `?fxpointer=follow`. `fx` replaces today's rules,
 * keeping the settings each effect has in the config; several names are stacked.
 */
export function previewRules(
  config: AmbientConfig,
  today: readonly Rule[],
  params: URLSearchParams,
  known: ReadonlySet<string>,
): Rule[] {
  const names = [...new Set(params.get('fx')?.split(','))].filter((name) => known.has(name))
  const rules = names.length
    ? names.map((name) => config.rules.find((rule) => rule.effect === name) ?? { effect: name, on: '01-01' })
    : [...today]
  const pointer = params.get('fxpointer')
  return pointer !== null && isPointerMode(pointer) ? rules.map((rule) => ({ ...rule, pointer })) : rules
}

import { compileWhen, type AmbientConfig, type Rule } from './config.js'
import type { Day } from './dates.js'

/**
 * The rules to show on a day: the highest priority rule without `stack` (the
 * earlier one on a tie), followed by every matching rule with `stack`.
 */
export function selectRules(config: AmbientConfig, today: Day): Rule[] {
  const active = config.rules.filter((rule, index) => compileWhen(rule, `rules[${index}]`)(today))
  let winner: Rule | undefined
  for (const rule of active) {
    if (!rule.stack && (!winner || (rule.priority ?? 0) > (winner.priority ?? 0))) winner = rule
  }
  const stacked = active.filter((rule) => rule.stack)
  return winner ? [winner, ...stacked] : stacked
}

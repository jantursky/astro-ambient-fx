import balloons from './balloons.js'
import blizzard from './blizzard.js'
import bubbles from './bubbles.js'
import confetti from './confetti.js'
import easter from './easter.js'
import fireflies from './fireflies.js'
import fireworks from './fireworks.js'
import halloween from './halloween.js'
import hearts from './hearts.js'
import leaves from './leaves.js'
import petals from './petals.js'
import rain from './rain.js'
import snow from './snow.js'
import stars from './stars.js'
import type { Effect } from './types.js'

export const effects = {
  snow,
  blizzard,
  rain,
  hearts,
  confetti,
  petals,
  leaves,
  fireflies,
  stars,
  bubbles,
  balloons,
  fireworks,
  halloween,
  easter,
} satisfies Record<string, Effect>

export type BuiltInEffect = keyof typeof effects

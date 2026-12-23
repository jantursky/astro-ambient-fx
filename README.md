<p align="center">
  <img src="https://raw.githubusercontent.com/jantursky/astro-ambient-fx/main/.github/assets/banner.svg" alt="Astro Ambient FX: canvas effects that follow the calendar" width="420">
</p>

# astro-ambient-fx

astro-ambient-fx draws seasonal effects over your Astro site and picks them by date: snow in December, hearts
before Valentine's Day, fireworks on New Year's Eve. You write the calendar once and add one component to your
layout.

It comes with 14 effects, and you can write your own without changing the library. The visitor's browser reads the
date, so a static build doesn't go stale and a page left open switches after midnight. The canvas lets clicks
through, pauses in hidden tabs, stays off for visitors who prefer reduced motion, and keeps running across view
transitions. It's written in TypeScript, draws on a 2D canvas and has no runtime dependencies.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jantursky/astro-ambient-fx/main/.github/assets/calendar-dark.png">
  <img src="https://raw.githubusercontent.com/jantursky/astro-ambient-fx/main/.github/assets/calendar-light.png" alt="The example site in December with snow falling over its calendar of effects">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jantursky/astro-ambient-fx/main/.github/assets/hearts-dark.png">
  <img src="https://raw.githubusercontent.com/jantursky/astro-ambient-fx/main/.github/assets/hearts-light.png" alt="The same site on Valentine's Day with hearts rising">
</picture>

## Install

```bash
npm install astro-ambient-fx
```

## Set up

Add the integration:

```ts
// astro.config.ts
import { defineConfig } from 'astro/config'
import ambient from 'astro-ambient-fx/integration'

export default defineConfig({
  integrations: [ambient()],
})
```

Write `ambient.config.ts` next to it:

```ts
import { defineAmbient } from 'astro-ambient-fx'

export default defineAmbient({
  timezone: 'Europe/Bratislava', // otherwise the visitor's local time
  rules: [
    { effect: 'snow', from: '12-01', to: '12-31', pointer: 'repel' },
    { effect: 'fireworks', on: '12-31', priority: 10, stack: true },
    { effect: 'hearts', from: '02-10', to: '02-15' },
    {
      effect: 'leaves',
      ranges: [
        ['09-22', '10-29'],
        ['11-01', '11-30'],
      ],
    },
    { effect: 'confetti', on: '2027-05-12' }, // one time only
    { effect: 'easter', easter: [-2, 1] }, // days around Easter
  ],
})
```

Add the component once, in your main layout:

```astro
---
import Ambient from 'astro-ambient-fx/Ambient.astro'
---

<body>
  <slot />
  <Ambient />
</body>
```

## Dates

- `"MM-DD"` repeats every year, `"YYYY-MM-DD"` applies once.
- Ranges include both end days and may cross New Year (`from: '12-20', to: '01-06'`).
- When rules without `stack` overlap, the one with the higher `priority` wins (default 0). If they tie, the
  earlier one wins. Every matching rule with `stack: true` is shown next to the winner, whatever its priority.
- On a day no rule covers, you see nothing.
- A yearly `02-29` applies in leap years only.
- An invalid date throws an error that names the rule. A static build stops on it.
  A page rendered on demand fails the request.

## Effects

`snow`, `blizzard`, `rain`, `hearts`, `confetti`, `petals`, `leaves`, `fireflies`, `stars`, `bubbles`,
`balloons`, `fireworks`, `halloween`, `easter`

Your own effect is an object with a `draw` function:

```ts
import { defineAmbient, defineEffect } from 'astro-ambient-fx'

const squares = defineEffect({
  motion: 'fall', // 'fall' | 'rise' | 'float' | 'burst'
  count: 60,
  size: [4, 8],
  speed: [1, 2],
  colors: ['#8a53ff'],
  draw(ctx, { size, color }) {
    ctx.fillStyle = color
    ctx.fillRect(-size, -size, size * 2, size * 2)
  },
})

export default defineAmbient({
  effects: { squares },
  rules: [{ effect: 'squares', on: '03-01' }],
})
```

## Options

| Option     | Default   | Meaning                                                  |
| ---------- | --------- | -------------------------------------------------------- |
| `timezone` | visitor's | IANA name                                                |
| `effects`  | none      | your own effects                                         |
| `toggle`   | `true`    | on/off button; `false` hides it, `{ on, off }` labels it |
| `preview`  | `false`   | allows `?fxdate=2027-02-14` for testing                  |
| `zIndex`   | `50`      | stacking order of the canvas                             |

Per rule: `priority`, `stack`, `density`, `colors`, `size`, `speed`, `pointer`, `pointerRadius` (140),
`pointerStrength` (1). For `burst` effects `density` sets how often explosions happen.

`pointer` sets how particles react to the mouse or a finger: `none` (default), `repel`, `attract` or `follow`.
`repel` only pushes sideways, so falling and rising particles move left or right and keep their vertical speed.

White snow is hard to see on a white page. If an effect gets lost on your background, set `colors` on its rule.
You can restyle the button with `ambient-fx button { ... }`.

## How it works

1. `src/integration.ts` hands your `ambient.config.ts` to the component as a virtual module.
2. `src/client.ts` picks today's rules (`src/schedule.ts`) and checks again every 30 seconds.
3. `src/sim/particle.ts` moves the particles, `src/renderer.ts` draws them.

## Related projects

[canvas-confetti](https://github.com/catdad/canvas-confetti) draws confetti and
[tsParticles](https://github.com/tsparticles/tsparticles) is a general particle engine. Both leave the timing to
you. This library is mostly the calendar, with a small set of effects behind it.

## Support

Astro 6 and 7. The browser tests run in Chromium, Firefox and WebKit with Playwright. It hasn't been tried on a
real phone yet.

## License

MIT

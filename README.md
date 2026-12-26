<p align="center">
  <img src="https://raw.githubusercontent.com/jantursky/astro-ambient-fx/main/.github/assets/banner.svg" alt="Astro Ambient FX: canvas effects that follow the calendar" width="420">
</p>

<p align="center">
  <a href="https://astro-ambient-fx-docs.vercel.app"><b>Docs</b></a> ·
  <a href="https://astro-ambient-fx.vercel.app"><b>Demo</b></a> ·
  <a href="https://www.npmjs.com/package/astro-ambient-fx"><b>npm</b></a> ·
  <a href="https://github.com/jantursky/astro-ambient-fx/blob/main/CHANGELOG.md"><b>Changelog</b></a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/astro-ambient-fx"><img src="https://img.shields.io/npm/v/astro-ambient-fx" alt="npm version"></a>
  <a href="https://github.com/jantursky/astro-ambient-fx/actions/workflows/ci.yml"><img src="https://github.com/jantursky/astro-ambient-fx/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <img src="https://img.shields.io/npm/types/astro-ambient-fx" alt="TypeScript types included">
  <a href="https://github.com/jantursky/astro-ambient-fx/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/astro-ambient-fx" alt="MIT license"></a>
  <a href="https://codecov.io/gh/jantursky/astro-ambient-fx"><img src="https://codecov.io/gh/jantursky/astro-ambient-fx/graph/badge.svg" alt="Test coverage"></a>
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

### Set up with a prompt

Copy this prompt into your coding assistant and replace the two lines in brackets with your own dates and timezone.

```text
Add seasonal effects to this Astro site with the astro-ambient-fx package.

1. Install it with the package manager this project already uses, then read node_modules/astro-ambient-fx/README.md. Use only the options documented there.
2. Add the integration to the Astro config, create ambient.config.ts and put <Ambient /> once in the main layout.
3. My calendar: [e.g. snow in December, hearts around 14 February, our birthday on 05-12]
4. My timezone: [e.g. Europe/Bratislava]
5. Keep the existing design and code style. Check that the effects do not cover content or block clicks.
6. Run the build. Then set preview: true and list the ?fxdate= links that show each rule, so I can check them.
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

Set `style` on a rule for another look, for example `{ effect: 'snow', from: '12-01', to: '01-06', style: 'crystals' }`.
There are 41 of them, listed in [Effects](https://astro-ambient-fx-docs.vercel.app/effects#styles).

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

| Option     | Default   | Meaning                                                       |
| ---------- | --------- | ------------------------------------------------------------- |
| `timezone` | visitor's | IANA name                                                     |
| `effects`  | none      | your own effects                                              |
| `toggle`   | `true`    | round on/off button; `false` hides it, `{ on, off }` names it |
| `preview`  | `false`   | allows the test parameters below in the URL                   |
| `zIndex`   | not set   | `z-index` of the canvas; `-1` puts it behind the content      |

With `preview: true` you can try things from the address bar. `?fxdate=2027-02-14` shows another day,
`?fx=snow,fireworks` shows the named effects together, `?fxstyle=crystals` changes the look and `?fxpointer=follow` changes the pointer mode.

Per rule: `style`, `priority`, `stack`, `density`, `colors`, `palette`, `intensity`, `opacity`,
`size`, `speed`, `pointer`, `pointerRadius` (140),
`pointerStrength` (1). For `burst` effects `density` sets how often explosions happen.

`pointer` sets how particles react to the mouse or a finger: `none` (default), `repel`, `attract` or `follow`.
`repel` only pushes sideways, so falling and rising particles move left or right and keep their vertical speed.

White snow is hard to see on a white page. If an effect gets lost on your background, set `colors` on its rule.
The button's colour is `--ambient-fx-accent`, and you can restyle it with
`ambient-fx button[aria-pressed] { ... }`. A plain `ambient-fx button` rule is enough to move it.

`palette` is one of `pastel`, `neon`, `warm`, `cool`, `gold` or `mono`; `colors` wins over it. `intensity` sets the
saturation from 0 (grey) to 2, and `opacity` the alpha from 0 to 1. The emoji originals of `halloween` and `easter`
take `opacity` but keep their own colours.

## How it works

The integration hands your `ambient.config.ts` to the component as a virtual module. In the browser, `<ambient-fx>`
picks today's rules, draws them on one canvas and checks the date again every 30 seconds.

**Which rules are on today** ([`src/schedule.ts`](src/schedule.ts)):

```ts
export function selectRules(config: AmbientConfig, today: Day): Rule[] {
  const active = config.rules.filter((rule, index) => compileWhen(rule, `rules[${index}]`)(today))
  let winner: Rule | undefined
  for (const rule of active) {
    if (!rule.stack && (!winner || (rule.priority ?? 0) > (winner.priority ?? 0))) winner = rule
  }
```

**Why `repel` never changes the fall speed** ([`src/sim/particle.ts`](src/sim/particle.ts)). The pointer only adds
speed along `(nx, ny)`, the direction at a right angle to travel. For falling and rising effects that is `(1, 0)`:

```ts
const [nx, ny] = normal(p, effect)
const offset = -(dx * nx + dy * ny)
if (Math.abs(offset) > DEAD_ZONE) p.side = offset > 0 ? 1 : -1
else if (p.side === 0) p.side = offset > 0 || (offset === 0 && p.variant >= 0.5) ? 1 : -1
p.push += p.side * force * 1.8
```

```ts
const sway = temporary ? 0 : Math.sin(p.phase) * (effect.sway ?? 0)
p.x += (p.vx + p.ox + p.push * nx + sway) * dt
p.y += (p.vy + p.oy + p.push * ny) * dt
```

## Related projects

[canvas-confetti](https://github.com/catdad/canvas-confetti) draws confetti and
[tsParticles](https://github.com/tsparticles/tsparticles) is a general particle engine. Both leave the timing to
you. This library is mostly the calendar, with a small set of effects behind it.

## Support

Astro 6 and 7. The browser tests run in Chromium, Firefox and WebKit with Playwright. It hasn't been tried on a
real phone yet.

<!-- PROJECTS:START -->

## Other Projects & Products

<table align="center">
  <tr>
    <td align="center" valign="top" width="33%">
      <a href="https://github.com/jantursky/" target="_blank" rel="noopener noreferrer">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="https://apptiary.com/projects/icons/github-dark.svg">
          <img src="https://apptiary.com/projects/icons/github-light.svg" alt="GitHub Profile" width="48" height="48">
        </picture>
        <br><b>GitHub Profile</b>
      </a>
      <br><sub>Open-source repositories &amp; code</sub>
    </td>
    <td align="center" valign="top" width="33%">
      <a href="https://podcasttotranscript.com/?utm_source=astro-ambient-fx&amp;utm_medium=readme&amp;utm_campaign=other-projects&amp;utm_content=podcast-to-transcript" target="_blank" rel="noopener noreferrer">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="https://apptiary.com/projects/icons/podcasttotranscript-dark.svg">
          <img src="https://apptiary.com/projects/icons/podcasttotranscript-light.svg" alt="Podcast To Transcript" width="48" height="48">
        </picture>
        <br><b>Podcast To Transcript</b>
      </a>
      <br><sub>Podcast transcripts, summaries &amp; chapters</sub>
    </td>
    <td align="center" valign="top" width="33%">
      <a href="https://loupekit.com/?utm_source=astro-ambient-fx&amp;utm_medium=readme&amp;utm_campaign=other-projects&amp;utm_content=loupekit" target="_blank" rel="noopener noreferrer">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="https://apptiary.com/projects/icons/loupekit-light.svg">
          <img src="https://apptiary.com/projects/icons/loupekit-light.svg" alt="LoupeKit" width="48" height="48">
        </picture>
        <br><b>LoupeKit</b>
      </a>
      <br><sub>Tech stack, design tokens, AI code checker</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top" width="33%">
      <a href="https://textarray.com/?utm_source=astro-ambient-fx&amp;utm_medium=readme&amp;utm_campaign=other-projects&amp;utm_content=textarray" target="_blank" rel="noopener noreferrer">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="https://apptiary.com/projects/icons/textarray-light.svg">
          <img src="https://apptiary.com/projects/icons/textarray-light.svg" alt="TextArray" width="48" height="48">
        </picture>
        <br><b>TextArray</b>
      </a>
      <br><sub>Online text transformation tool</sub>
    </td>
    <td align="center" valign="top" width="33%">
      <a href="https://addonhive.com/?utm_source=astro-ambient-fx&amp;utm_medium=readme&amp;utm_campaign=other-projects&amp;utm_content=addonhive" target="_blank" rel="noopener noreferrer">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="https://apptiary.com/projects/icons/addonhive-dark-v3.svg">
          <img src="https://apptiary.com/projects/icons/addonhive-light-v3.svg" alt="AddonHive" width="48" height="48">
        </picture>
        <br><b>AddonHive</b>
      </a>
      <br><sub>Addons &amp; integrations hub</sub>
    </td>
    <td align="center" valign="top" width="33%">
      <a href="https://apptiary.com/mobile/games/?utm_source=astro-ambient-fx&amp;utm_medium=readme&amp;utm_campaign=other-projects&amp;utm_content=mobile-games-and-apps" target="_blank" rel="noopener noreferrer">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="https://apptiary.com/projects/icons/stores-dark-v2.svg">
          <img src="https://apptiary.com/projects/icons/stores-light-v2.svg" alt="Mobile Games &amp; Apps" width="48" height="48">
        </picture>
        <br><b>Mobile Games &amp; Apps</b>
      </a>
      <br><sub>Android &amp; iOS Applications</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top" width="33%">
      <a href="https://jantursky.com/?utm_source=astro-ambient-fx&amp;utm_medium=readme&amp;utm_campaign=other-projects&amp;utm_content=and-more" target="_blank" rel="noopener noreferrer">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="https://apptiary.com/projects/icons/more-dark.svg">
          <img src="https://apptiary.com/projects/icons/more-light.svg" alt="And more" width="48" height="48">
        </picture>
        <br><b>And more</b>
      </a>
      <br><sub>More projects, writing &amp; contact</sub>
    </td>
  </tr>
</table>
<!-- PROJECTS:END -->

## License

MIT

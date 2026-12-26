import { effects } from 'astro-ambient-fx'
import type { APIRoute } from 'astro'

import { DOCS } from '../lib/site'
import { steps } from '../lib/steps'

const list = Object.entries(effects).map(
  ([name, effect]) => `- \`${name}\`: styles ${Object.keys(effect.styles ?? {}).join(', ') || 'none'}`,
)

const text = `# astro-ambient-fx

> An Astro integration that draws seasonal canvas effects over a site and picks them by date in the visitor's
> browser. MIT licensed, no runtime dependencies, works with Astro 6 and 7.

## Setup

${steps.map((step) => `### ${step.title} (${step.file})\n\n\`\`\`${step.lang}\n${step.code}\n\`\`\``).join('\n\n')}

## API

- \`ambient({ config })\` from \`astro-ambient-fx/integration\`: reads \`ambient.config.ts\`.
- \`defineAmbient({ rules, timezone, effects, toggle, preview, zIndex })\`: the calendar, validated at build time.
- \`<Ambient />\` from \`astro-ambient-fx/Ambient.astro\`: render once in the main layout.
- \`defineEffect({ motion, count, size, speed, colors, draw })\`: your own effect.

Each rule has an \`effect\` and exactly one of \`on\` ("MM-DD" or "YYYY-MM-DD"), \`from\` with \`to\`, \`ranges\` or
\`easter\`. Optional: \`priority\`, \`stack\`, \`style\`, \`pointer\` (none, repel, attract, follow), \`density\`,
\`colors\`, \`palette\`, \`intensity\`, \`opacity\`, \`size\`, \`speed\`.

With \`preview: true\`, open \`?fxdate=2027-02-14\` to see another day.

## Effects

${list.join('\n')}

## Docs

- [Documentation](${DOCS}/)
- [Full documentation as one file](${DOCS}/llms-full.txt)
`

export const GET: APIRoute = () => new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })

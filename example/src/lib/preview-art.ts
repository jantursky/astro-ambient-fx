import type { Effect } from 'astro-ambient-fx'

/** The same picture on every visit. */
function seeded(seed: number) {
  return () => (seed = (seed * 48271) % 2147483647) / 2147483647
}

/** Paints one still frame of an effect, with its own `draw`. */
export function drawPreview(canvas: HTMLCanvasElement, effect: Effect, particles: number): void {
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  const context = canvas.getContext('2d')
  if (!context || !width || !height) return
  const ratio = Math.min(2, window.devicePixelRatio || 1)
  canvas.width = width * ratio
  canvas.height = height * ratio
  context.scale(ratio, ratio)
  const random = seeded(11)
  const between = ([min, max]: readonly [number, number]) => min + random() * (max - min)
  // A small tile needs smaller shapes than a whole page.
  const scale = Math.min(1, Math.max(0.55, height / 130))
  for (let i = 0; i < particles; i++) {
    const burst = effect.motion === 'burst'
    const angle = random() * Math.PI * 2
    const reach = height * 0.42 * (0.35 + random() * 0.65)
    context.save()
    context.globalAlpha = effect.opacity ? between(effect.opacity) : 1
    context.translate(
      burst ? width / 2 + Math.cos(angle) * reach : random() * width,
      burst ? height / 2 + Math.sin(angle) * reach : random() * height,
    )
    if (effect.spin) context.rotate(random() * Math.PI * 2)
    effect.draw(context, {
      size: between(effect.size) * scale,
      color: effect.colors[i % effect.colors.length] ?? '#ffffff',
      variant: random(),
    })
    context.restore()
  }
}

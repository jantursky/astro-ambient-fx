# Changelog

All notable changes are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.1.0] - 2026-12-23

### Added

- Rule setting `style` with 41 more looks across the 14 effects, also as `?fxstyle=`. Custom effects can
  define their own `styles`.
- With `preview` on, `?fx=` picks effects (several are stacked) and `?fxpointer=` sets the pointer mode.
- Rule settings `palette`, `intensity` and `opacity`, also as `?fxpalette=`, `?fxintensity=` and `?fxopacity=`.
- `?fxdensity=` in preview mode, for how strong an effect is.

## [1.0.0]

### Added

- `ambient()` integration, `<Ambient />` component and `defineAmbient()` calendar.
- 14 effects: snow, blizzard, rain, hearts, confetti, petals, leaves, fireflies, stars, bubbles, balloons,
  fireworks, halloween and easter, plus custom effects.
- Yearly, one-time, multi-range and Easter-relative dates, priorities and stacked rules.
- Pointer modes `repel`, `attract` and `follow`.
- On/off button, reduced motion support and `?fxdate=` preview.

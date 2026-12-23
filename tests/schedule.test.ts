import { describe, expect, it } from 'vitest'

import { defineAmbient, type AmbientConfig } from '../src/config.js'
import { dayIn, easterSunday, parseDate } from '../src/dates.js'
import { selectRules } from '../src/schedule.js'

const day = (value: string) => {
  const [year, month, date] = value.split('-').map(Number) as [number, number, number]
  return { year, month, day: date }
}
const shown = (config: AmbientConfig, date: string) => selectRules(config, day(date)).map((rule) => rule.effect)

describe('yearly and one-time dates', () => {
  const config = defineAmbient({
    rules: [
      { effect: 'fireworks', on: '12-31' },
      { effect: 'confetti', on: '2027-05-12' },
      { effect: 'stars', from: '2027-06-01', to: '2027-06-03' },
    ],
  })

  it('repeats "MM-DD" every year', () => {
    expect(shown(config, '2026-12-31')).toEqual(['fireworks'])
    expect(shown(config, '2031-12-31')).toEqual(['fireworks'])
    expect(shown(config, '2026-12-30')).toEqual([])
  })

  it('applies "YYYY-MM-DD" only once', () => {
    expect(shown(config, '2027-05-12')).toEqual(['confetti'])
    expect(shown(config, '2028-05-12')).toEqual([])
    expect(shown(config, '2027-06-03')).toEqual(['stars'])
    expect(shown(config, '2028-06-02')).toEqual([])
  })
})

describe('ranges', () => {
  const config = defineAmbient({
    rules: [
      {
        effect: 'leaves',
        ranges: [
          ['09-22', '10-29'],
          ['11-01', '11-30'],
        ],
      },
      { effect: 'snow', from: '12-20', to: '01-06' },
    ],
  })

  it('includes both end days of every range', () => {
    for (const date of ['2027-09-22', '2027-10-29', '2027-11-01', '2027-11-30']) {
      expect(shown(config, date)).toEqual(['leaves'])
    }
    expect(shown(config, '2027-10-30')).toEqual([])
    expect(shown(config, '2027-09-21')).toEqual([])
  })

  it('crosses New Year', () => {
    for (const date of ['2026-12-20', '2026-12-31', '2027-01-01', '2027-01-06']) {
      expect(shown(config, date)).toEqual(['snow'])
    }
    expect(shown(config, '2026-12-19')).toEqual([])
    expect(shown(config, '2027-01-07')).toEqual([])
  })

  it('crosses New Year in a one-time range', () => {
    const once = defineAmbient({ rules: [{ effect: 'snow', from: '2026-12-20', to: '2027-01-06' }] })
    expect(shown(once, '2027-01-01')).toEqual(['snow'])
    expect(shown(once, '2028-01-01')).toEqual([])
  })
})

describe('priority and stack', () => {
  const config = defineAmbient({
    rules: [
      { effect: 'snow', from: '12-01', to: '12-31' },
      { effect: 'fireworks', on: '12-31', priority: 10, stack: true },
      { effect: 'stars', on: '12-24' },
      { effect: 'hearts', on: '12-25', priority: 1 },
      { effect: 'bubbles', on: '12-25', priority: 2 },
    ],
  })

  it('shows a stacked rule together with the winner', () => {
    expect(shown(config, '2026-12-31')).toEqual(['snow', 'fireworks'])
  })

  it('prefers the higher priority', () => {
    expect(shown(config, '2026-12-25')).toEqual(['bubbles'])
  })

  it('prefers the earlier rule on a tie', () => {
    expect(shown(config, '2026-12-24')).toEqual(['snow'])
  })

  it('shows a stacked rule on its own when nothing else matches', () => {
    const alone = defineAmbient({ rules: [{ effect: 'fireworks', on: '12-31', stack: true }] })
    expect(shown(alone, '2026-12-31')).toEqual(['fireworks'])
  })
})

describe('Easter', () => {
  it('computes Easter Sunday', () => {
    for (const [year, month, date] of [
      [2024, 3, 31],
      [2025, 4, 20],
      [2026, 4, 5],
      [2027, 3, 28],
      [2038, 4, 25],
    ] as const) {
      expect(easterSunday(year)).toEqual({ year, month, day: date })
    }
  })

  it('counts days around it', () => {
    const config = defineAmbient({ rules: [{ effect: 'easter', easter: [-2, 1] }] })
    for (const date of ['2027-03-26', '2027-03-29']) expect(shown(config, date)).toEqual(['easter'])
    for (const date of ['2027-03-25', '2027-03-30']) expect(shown(config, date)).toEqual([])
  })
})

describe('time zone', () => {
  const instant = new Date('2026-12-30T23:30:00Z')

  it('takes the calendar day of the configured zone', () => {
    expect(dayIn(instant, 'Europe/Bratislava')).toEqual({ year: 2026, month: 12, day: 31 })
    expect(dayIn(instant, 'America/New_York')).toEqual({ year: 2026, month: 12, day: 30 })
  })

  it('falls back to local time', () => {
    expect(dayIn(instant)).toEqual({
      year: instant.getFullYear(),
      month: instant.getMonth() + 1,
      day: instant.getDate(),
    })
  })
})

describe('validation', () => {
  it('accepts a yearly 29 February', () => {
    expect(parseDate('02-29')).toEqual({ month: 2, day: 29 })
    expect(parseDate('2027-02-29')).toBeNull()
  })

  it.each([
    [{ effect: 'snow', on: '02-30' }, /rules\[0\] \(snow\): invalid date "02-30"/],
    [{ effect: 'snow', on: '1-1' }, /invalid date "1-1"/],
    [{ effect: 'snow', from: '12-01', to: '13-01' }, /invalid date "13-01"/],
    [{ effect: 'snow', from: '12-01' }, /invalid date undefined/],
    [{ effect: 'snow', from: '12-01', to: '2027-01-01' }, /must both have a year/],
    [{ effect: 'snow', from: '2027-02-01', to: '2027-01-01' }, /ends before it starts/],
    [{ effect: 'snow', ranges: [] }, /"ranges" is empty/],
    [{ effect: 'snow' }, /use exactly one of/],
    [{ effect: 'snow', on: '01-01', easter: [0, 0] }, /use exactly one of/],
    [{ effect: 'snow', easter: [1, -1] }, /"easter" must be two whole numbers/],
    [{ effect: 'sleet', on: '01-01' }, /unknown effect "sleet"/],
    [{ effect: 'snow', on: '01-01', pointer: 'swirl' }, /unknown pointer mode "swirl"/],
    [{ effect: 'snow', easter: 2 }, /"easter" must be two whole numbers/],
    [{ effect: 'snow', on: '01-01', density: -1 }, /"density" must be a number of at least 0/],
    [{ effect: 'snow', on: '01-01', density: NaN }, /"density" must be a number/],
    [{ effect: 'snow', on: '01-01', pointerRadius: 0 }, /"pointerRadius" must be/],
    [{ effect: 'snow', on: '01-01', opacity: 2 }, /"opacity" must be a number of at least 0 and at most 1/],
    [{ effect: 'snow', on: '01-01', intensity: -1 }, /"intensity" must be/],
    [{ effect: 'snow', on: '01-01', palette: 'mud' }, /unknown palette "mud"/],
  ])('rejects %j', (rule, message) => {
    expect(() => defineAmbient({ rules: [rule as never] })).toThrow(message)
  })

  it('is a type error to misspell an effect', () => {
    // @ts-expect-error -- "snw" is not an effect
    expect(() => defineAmbient({ rules: [{ effect: 'snw', on: '01-01' }] })).toThrow(/unknown effect/)
  })

  it('rejects an unknown time zone and missing rules', () => {
    expect(() => defineAmbient({ timezone: 'Mars/Olympus', rules: [] })).toThrow(/unknown timezone/)
    expect(() => defineAmbient({} as never)).toThrow(/"rules" must be an array/)
  })
})

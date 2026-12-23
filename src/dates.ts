export interface Day {
  year: number
  month: number
  day: number
}

/** A parsed "MM-DD" (every year) or "YYYY-MM-DD" (once) string. */
export interface DateSpec {
  year?: number
  month: number
  day: number
}

const PATTERN = /^(?:(\d{4})-)?(\d{2})-(\d{2})$/
const DAY_MS = 86_400_000

/** Returns null for a malformed string or a day that does not exist. */
export function parseDate(value: string): DateSpec | null {
  const match = PATTERN.exec(value)
  if (!match) return null
  const year = match[1] === undefined ? undefined : Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  // 2000 is a leap year, so a yearly "02-29" is accepted.
  const date = new Date(Date.UTC(year ?? 2000, month - 1, day))
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null
  return year === undefined ? { month, day } : { year, month, day }
}

/** Sortable number; yearly specs ignore the year of the compared day. */
function key(date: DateSpec, withYear: boolean): number {
  return (withYear ? (date.year ?? 0) * 10_000 : 0) + date.month * 100 + date.day
}

/** Both ends are included. A yearly range may cross New Year. */
export function inRange(today: Day, from: DateSpec, to: DateSpec): boolean {
  const once = from.year !== undefined
  const now = key(today, once)
  const start = key(from, once)
  const end = key(to, once)
  return start <= end ? now >= start && now <= end : now >= start || now <= end
}

/** Easter Sunday of the Gregorian calendar (anonymous computus). */
export function easterSunday(year: number): Day {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const n = h + l - 7 * m + 114
  return { year, month: Math.floor(n / 31), day: (n % 31) + 1 }
}

/** Is `today` between `from` and `to` days relative to Easter Sunday? */
export function aroundEaster(today: Day, [from, to]: readonly [number, number]): boolean {
  const utc = (d: Day) => Date.UTC(d.year, d.month - 1, d.day)
  return [today.year - 1, today.year, today.year + 1].some((year) => {
    const offset = Math.round((utc(today) - utc(easterSunday(year))) / DAY_MS)
    return offset >= from && offset <= to
  })
}

/** The calendar day of an instant in a time zone, or in the local one. */
export function dayIn(instant: Date, timezone?: string): Day {
  if (!timezone) return { year: instant.getFullYear(), month: instant.getMonth() + 1, day: instant.getDate() }
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(instant)
  const get = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value)
  return { year: get('year'), month: get('month'), day: get('day') }
}

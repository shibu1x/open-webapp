// Pure helpers for the Date Calc screen. No UI dependency.

const MS_PER_DAY = 86_400_000

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** Parse a `YYYY-MM-DD` string into a UTC midnight timestamp. Returns null when invalid. */
export function parseDate(input: string): number | null {
  const m = /^\s*(\d{4})-(\d{2})-(\d{2})\s*$/.exec(input)
  if (!m) return null
  const year = Number(m[1])
  const month = Number(m[2])
  const day = Number(m[3])
  const ts = Date.UTC(year, month - 1, day)
  const d = new Date(ts)
  if (
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() !== month - 1 ||
    d.getUTCDate() !== day
  ) {
    return null
  }
  return ts
}

/** Format a UTC timestamp as `YYYY-MM-DD`. */
export function formatDate(ts: number): string {
  const d = new Date(ts)
  const y = String(d.getUTCFullYear()).padStart(4, '0')
  const m = String(d.getUTCMonth() + 1).padStart(2, '0')
  const day = String(d.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Whole days from `from` to `to` (`to - from`); negative when `to` is earlier. Null on invalid input. */
export function daysBetween(from: string, to: string): number | null {
  const a = parseDate(from)
  const b = parseDate(to)
  if (a === null || b === null) return null
  return Math.round((b - a) / MS_PER_DAY)
}

/** Add `days` to `date`, returning a `YYYY-MM-DD` string. Null on invalid input. */
export function addDays(date: string, days: number): string | null {
  const base = parseDate(date)
  if (base === null || !Number.isFinite(days)) return null
  return formatDate(base + Math.trunc(days) * MS_PER_DAY)
}

/** Three-letter English weekday for a `YYYY-MM-DD` string. Null on invalid input. */
export function weekday(date: string): string | null {
  const ts = parseDate(date)
  if (ts === null) return null
  return WEEKDAYS[new Date(ts).getUTCDay()]
}

const MINUTES_PER_DAY = 1_440

/** Add hours and minutes to a `HH:mm` string, wrapping around midnight. Returns `HH:mm`, or null on invalid input. */
export function addTime(time: string, hours: number, minutes: number): string | null {
  const m = /^\s*(\d{2}):(\d{2})\s*$/.exec(time)
  if (!m || !Number.isFinite(hours) || !Number.isFinite(minutes)) return null
  const h = Number(m[1])
  const min = Number(m[2])
  if (h > 23 || min > 59) return null
  const total = h * 60 + min + Math.trunc(hours) * 60 + Math.trunc(minutes)
  const wrapped = ((total % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY
  const hh = String(Math.floor(wrapped / 60)).padStart(2, '0')
  const mm = String(wrapped % 60).padStart(2, '0')
  return `${hh}:${mm}`
}

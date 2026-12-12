// Calendar dates as text: a whole day ("2026-11-20") or a whole month ("2026-12"), in local time. Numbers are always
// year first (ISO); slash forms like 2/3 are never read, because their order differs from person to person.

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const pad = (n: number) => String(n).padStart(2, '0')
export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const ym = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)

export const isMonthOnly = (date: string) => /^\d{4}-\d{2}$/.test(date)
export const isValidDate = (v: unknown): v is string => {
  if (typeof v !== 'string') return false
  const m = v.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/)
  if (!m) return false
  const y = +m[1],
    mo = +m[2],
    d = m[3] ? +m[3] : 1
  if (mo < 1 || mo > 12) return false
  const dt = new Date(y, mo - 1, d)
  return dt.getMonth() === mo - 1 && dt.getDate() === d
}
/** Parse "YYYY-MM-DD" / "YYYY-MM" into a local Date (first day for months). */
export const toDate = (date: string) => {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y, m - 1, d || 1)
}

const FULL_MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
]
const FULL_DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
// "nov", "novem", "november", "sept" -> month index; at least 3 letters
const monthIndex = (word: string) => {
  const w = word.toLowerCase().replace(/\.$/, '')
  if (w === 'sept') return 8
  return w.length >= 3 ? FULL_MONTHS.findIndex((f) => f.startsWith(w)) : -1
}
const dayIndex = (w: string) => (w.length >= 3 ? FULL_DAYS.findIndex((f) => f.startsWith(w)) : -1)

/** Turn the text after "@" into a date, or null if it isn't one. */
export function parseDateToken(token: string, now = new Date()): string | null {
  const t = token.trim().toLowerCase()
  const today = startOfDay(now)
  if (t === 'today' || t === 'tod') return ymd(today)
  if (t === 'tomorrow' || t === 'tmr' || t === 'tom') return ymd(addDays(today, 1))
  if (t === 'yesterday') return ymd(addDays(today, -1))
  const dow = dayIndex(t)
  if (dow >= 0) return ymd(addDays(today, (dow - today.getDay() + 7) % 7)) // next one, today included
  let m = t.match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?$/)
  if (m) {
    const v = m[3] ? `${m[1]}-${pad(+m[2])}-${pad(+m[3])}` : `${m[1]}-${pad(+m[2])}`
    return isValidDate(v) ? v : null
  }
  m = t.match(/^([a-z]+)\.?(?:[ -](\d{1,2}))?(?:,? (\d{4}))?$/)
  if (m) {
    const mi = monthIndex(m[1])
    if (mi < 0) return null
    const day = m[2] ? +m[2] : null,
      year = m[3] ? +m[3] : null
    let y = year ?? today.getFullYear()
    if (day != null) {
      if (year == null && new Date(y, mi, day) < today) y++ // the next time that day comes round
      const v = `${y}-${pad(mi + 1)}-${pad(day)}`
      return isValidDate(v) ? v : null
    }
    if (year == null && mi < today.getMonth()) y++
    return `${y}-${pad(mi + 1)}`
  }
  return null
}

/** How a date is written back into the title while editing; always parses back to the same date. */
export function dateToken(date: string, now = new Date()): string {
  const d = toDate(date),
    mon = MONTHS[d.getMonth()]
  const short = isMonthOnly(date) ? mon : `${mon} ${d.getDate()}`
  return `@${parseDateToken(short, now) === date ? short : `${short} ${d.getFullYear()}`}`
}

/** Label on the node: "Today", "Tomorrow", "Nov 20", "Dec", "Jan 2027". */
export function formatDate(date: string, now = new Date()): string {
  const d = toDate(date),
    thisYear = d.getFullYear() === now.getFullYear()
  const year = thisYear ? '' : d.getFullYear()
  if (isMonthOnly(date)) return `${MONTH_NAMES[d.getMonth()]}${year && ` ${year}`}`
  const diff = Math.round((d.getTime() - startOfDay(now).getTime()) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  return `${MONTH_NAMES[d.getMonth()]} ${d.getDate()}${year && `, ${year}`}`
}

/** past / now (today or this month) / future */
export function dateWhen(date: string, now = new Date()): 'past' | 'now' | 'future' {
  const cur = isMonthOnly(date) ? ym(now) : ymd(now)
  return date < cur ? 'past' : date === cur ? 'now' : 'future'
}

export const monthName = (i: number) => MONTH_NAMES[i]

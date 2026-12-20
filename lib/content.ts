/** Shared helpers for admin-managed content (schedule, grades, library, badges). */

export type LocalizedText = { ru: string; kg?: string; en?: string }

/** Pick a localized string from a JSON value like { ru, kg|ky, en }. */
export function pickText(value: unknown, locale: string = 'ru'): string {
  if (value == null) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'object') {
    const v = value as Record<string, unknown>
    const key = locale === 'kg' ? (v.kg != null ? 'kg' : 'ky') : locale
    const s = v[key] ?? v.ru ?? v.kg ?? v.ky ?? v.en
    return s == null ? '' : String(s)
  }
  return String(value)
}

/** Some older homework was saved as «Домашнее задание по [object Object]»: show the subject instead. */
export function homeworkTitle(title: string, subject: string): string {
  return title.replaceAll('[object Object]', subject)
}

/** Today in Bishkek (UTC+6), wherever the server runs, for DATE columns. */
export function schoolToday(): Date {
  return new Date(`${new Date(Date.now() + 6 * 3_600_000).toISOString().slice(0, 10)}T00:00:00.000Z`)
}

/** Normalize admin input into { ru, kg, en } (empty translations fall back to ru when read). */
export function toLocalizedText(input: unknown): LocalizedText | null {
  if (typeof input === 'string') return input.trim() ? { ru: input.trim() } : null
  if (!input || typeof input !== 'object') return null
  const v = input as Record<string, unknown>
  const ru = typeof v.ru === 'string' ? v.ru.trim() : ''
  if (!ru) return null
  const out: LocalizedText = { ru }
  if (typeof v.kg === 'string' && v.kg.trim()) out.kg = v.kg.trim()
  if (typeof v.en === 'string' && v.en.trim()) out.en = v.en.trim()
  return out
}

/** Allow only http(s) links or site-relative paths (blocks javascript: etc. in href/src). */
export function safeUrl(input: unknown): string | null {
  if (typeof input !== 'string') return null
  const s = input.trim()
  if (!s) return null
  if (/^https?:\/\//i.test(s) || (s.startsWith('/') && !s.startsWith('//'))) return s.slice(0, 2000)
  return null
}

/** "08:30" -> Date usable for a Postgres TIME column */
export function timeToDate(hhmm: string): Date | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim())
  if (!m) return null
  const h = Number(m[1]), min = Number(m[2])
  if (h > 23 || min > 59) return null
  return new Date(Date.UTC(1970, 0, 1, h, min))
}

/** Date from a TIME column -> "08:30" */
export function dateToTime(d: Date): string {
  return d.toISOString().slice(11, 16)
}

/** Today's date at 00:00 UTC (for DATE columns) */
export function todayDate(): Date {
  const n = new Date()
  return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()))
}

/** Badge icon keys the admin can choose from (rendered by components/BadgeIcon). */
export const BADGE_ICONS = [
  'star', 'trophy', 'medal', 'award', 'zap', 'shield', 'graduation',
  'check', 'book', 'heart', 'flame', 'target', 'crown', 'rocket',
] as const
export type BadgeIconKey = (typeof BADGE_ICONS)[number]

export function isBadgeIcon(v: unknown): v is BadgeIconKey {
  return typeof v === 'string' && (BADGE_ICONS as readonly string[]).includes(v)
}

export function isHexColor(v: unknown): v is string {
  return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v)
}

export const GRADE_TYPES = ['current', 'control', 'exam', 'homework', 'term', 'year'] as const

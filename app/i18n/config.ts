export const LOCALES = ['ru', 'kg', 'en'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'ru'

export const LANG_LABELS: Record<Locale, string> = {
  ru: 'RU',
  kg: 'KY',
  en: 'EN',
}

export function hasLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value)
}

import 'server-only'
import { LOCALES, DEFAULT_LOCALE, hasLocale, type Locale } from './config'

export { LOCALES, DEFAULT_LOCALE, hasLocale, type Locale }

const dictionaries = {
  ru: {
    landing: () =>
      import('./locales/ru/landing.json').then((m) => m.default),
  },
  kg: {
    landing: () =>
      import('./locales/kg/landing.json').then((m) => m.default),
  },
  en: {
    landing: () =>
      import('./locales/en/landing.json').then((m) => m.default),
  },
}

export async function getLandingDict(locale: Locale) {
  return dictionaries[locale].landing()
}

export type LandingDict = Awaited<ReturnType<typeof getLandingDict>>

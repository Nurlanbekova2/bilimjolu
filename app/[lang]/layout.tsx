import { notFound } from 'next/navigation'
import { LOCALES, hasLocale } from '../i18n/dictionaries'
import type { Locale } from '../i18n/config'

const localeMetadata: Record<Locale, { title: string; description: string }> = {
  ru: {
    title: 'Билим жолу — частная школа на кыргызском языке',
    description:
      'Частная школа «Билим жолу» в Бишкеке: обучение на кыргызском языке по методике АЭМ для учеников 1–11 классов.',
  },
  kg: {
    title: 'Билим жолу — кыргыз тилиндеги жеке мектеп',
    description:
      'Бишкектеги «Билим жолу» жеке мектеби: 1–11-класстарда АЭМ методикасы менен кыргыз тилинде окутуу.',
  },
  en: {
    title: 'Bilim Joloo — private Kyrgyz-language school',
    description:
      'Bilim Joloo is a private school in Bishkek offering Kyrgyz-language education with the AEM methodology for grades 1–11.',
  },
}

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }))
}

export async function generateMetadata({
  params,
}: LayoutProps<'/[lang]'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  return localeMetadata[lang]
}

export default async function LangLayout({
  children,
  params,
}: LayoutProps<'/[lang]'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  return <>{children}</>
}

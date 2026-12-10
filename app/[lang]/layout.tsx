import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { LOCALES, hasLocale } from '../i18n/dictionaries'
import type { Locale } from '../i18n/config'
import LocaleDocumentMeta from './LocaleDocumentMeta'
import FloatingAIChat from '../components/FloatingAIChat'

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

// Reads the locale from the URL inside <Suspense> so the shared shell
// (and instant navigations) don't wait on URL data. Unknown locales are
// normally redirected by the proxy before reaching this layout.
async function LocaleMeta({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  return <LocaleDocumentMeta lang={lang} title={localeMetadata[lang].title} />
}

async function FloatingChat({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!hasLocale(lang)) return null

  return <FloatingAIChat locale={lang} />
}

export default function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  return (
    <>
      <Suspense fallback={null}>
        <LocaleMeta params={params} />
      </Suspense>
      {children}
      <Suspense fallback={null}>
        <FloatingChat params={params} />
      </Suspense>
    </>
  )
}

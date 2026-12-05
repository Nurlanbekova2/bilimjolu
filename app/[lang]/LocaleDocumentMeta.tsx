'use client'

import { useEffect } from 'react'

/**
 * Sets the browser tab title and <html lang> for the current locale.
 * Server metadata stays static (see app/layout.tsx) because reading the
 * locale from the URL in generateMetadata() blocks prefetching.
 */
export default function LocaleDocumentMeta({
  lang,
  title,
}: {
  lang: string
  title: string
}) {
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = title
  }, [lang, title])

  return null
}

'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { LOCALES, LANG_LABELS, type Locale } from '../i18n/config'

export function LanguageSwitcher({ current }: { current: Locale }) {
  const router = useRouter()

  useEffect(() => {
    document.documentElement.lang = current === 'kg' ? 'ky' : current
  }, [current])

  function switchLang(lang: Locale) {
    router.push(`/${lang}`)
  }

  return (
    <div className="flex items-center gap-0.5 p-0.5 rounded-xl" style={{ background: '#F0EBE1' }}>
      {LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          aria-current={l === current ? 'page' : undefined}
          onClick={() => switchLang(l)}
          className="px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-black transition-all uppercase tracking-wide"
          style={
            l === current
              ? { background: '#1A2744', color: '#FFFFFF' }
              : { background: 'transparent', color: '#8B6F47' }
          }
        >
          {LANG_LABELS[l]}
        </button>
      ))}
    </div>
  )
}

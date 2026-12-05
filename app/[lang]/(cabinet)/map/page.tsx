'use client'

import { useParams } from 'next/navigation'
import SchoolMap from '@/app/components/SchoolMap'
import { hasLocale, type Locale } from '@/app/i18n/config'

export default function MapPage() {
  const params = useParams()
  const raw = (params?.lang as string) ?? 'ru'
  const lang: Locale = hasLocale(raw) ? raw : 'ru'

  return (
    <div className="min-h-screen bg-[#F7F8FC]">
      <SchoolMap locale={lang} />
    </div>
  )
}

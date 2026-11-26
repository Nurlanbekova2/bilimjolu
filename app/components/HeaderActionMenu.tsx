'use client'

import { useRouter } from 'next/navigation'
import { UserRound } from 'lucide-react'

type Locale = 'ru' | 'kg' | 'en'

const LABEL: Record<Locale, string> = {
  ru: 'Регистрация / Вход',
  kg: 'Катталуу / Кирүү',
  en: 'Register / Sign in',
}

export default function HeaderActionMenu({ locale = 'ru' }: { locale?: Locale }) {
  const router = useRouter()

  return (
    <button
      type="button"
      aria-label={LABEL[locale]}
      onClick={() => router.push(`/${locale}/register`)}
      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2D9CB] bg-white text-[#1A2744] shadow-sm transition-transform hover:-translate-y-0.5 hover:shadow-md"
    >
      <UserRound className="h-5 w-5" />
    </button>
  )
}

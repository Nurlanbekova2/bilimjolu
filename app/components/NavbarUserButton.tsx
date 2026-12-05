'use client'

import { signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { GraduationCap, LogIn, LogOut } from 'lucide-react'

type Locale = 'ru' | 'kg' | 'en'

const COPY: Record<Locale, { dashboard: string; login: string; logout: string }> = {
  ru: { dashboard: 'Мой кабинет', login: 'Войти', logout: 'Выйти' },
  kg: { dashboard: 'Жеке кабинет', login: 'Кирүү', logout: 'Чыгуу' },
  en: { dashboard: 'My Dashboard', login: 'Sign in', logout: 'Sign out' },
}

export default function NavbarUserButton({ locale }: { locale: Locale }) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const t = COPY[locale]

  if (status === 'loading') {
    return <div className="h-10 w-10 rounded-xl bg-[#F0EBE1] animate-pulse" />
  }

  if (session?.user) {
    return (
      <div className="flex items-center gap-2">
        {/* Go to dashboard */}
        <button
          type="button"
          onClick={() => router.push(`/${locale}/dashboard`)}
          className="flex items-center gap-2 h-10 px-4 rounded-xl border border-[#E2D9CB] bg-white text-[#1A2744] text-sm font-bold shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <GraduationCap className="w-4 h-4" />
          <span className="hidden sm:inline">{t.dashboard}</span>
        </button>
        {/* Sign out */}
        <button
          type="button"
          title={t.logout}
          onClick={() => signOut({ callbackUrl: `/${locale}` })}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2D9CB] bg-white text-[#8B6F47] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() => router.push(`/${locale}/register`)}
      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2D9CB] bg-white text-[#1A2744] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <LogIn className="w-4 h-4" />
    </button>
  )
}

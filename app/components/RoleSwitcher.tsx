'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, GraduationCap, UserRound, UsersRound } from 'lucide-react'

type Role = 'student' | 'teacher' | 'guest'

interface RoleSwitcherProps {
  currentRole: Role
  availableRoles: Role[]
  lang: string
}

const roleLabels = {
  student: { ru: 'Ученик', kg: 'Окуучу', en: 'Student' },
  teacher: { ru: 'Учитель', kg: 'Мугалим', en: 'Teacher' },
  guest: { ru: 'Гость', kg: 'Конок', en: 'Guest' },
}

const roleIcons = { student: GraduationCap, teacher: UsersRound, guest: UserRound }

export default function RoleSwitcher({ currentRole, availableRoles, lang }: RoleSwitcherProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  // A fixed overlay would only cover the header (its backdrop-filter makes it
  // the containing block), so listen for outside taps on the document instead.
  useEffect(() => {
    if (!isOpen) return
    const close = (event: PointerEvent) => { if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false) }
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setIsOpen(false) }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', closeOnEscape)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', closeOnEscape) }
  }, [isOpen])

  if (availableRoles.length <= 1) {
    return null // Нет смысла показывать если только одна роль
  }

  const switchRole = (role: Role) => {
    if (role === 'teacher') {
      router.push(`/${lang}/dashboard/teacher`)
    } else if (role === 'student') {
      router.push(`/${lang}`)
    } else if (role === 'guest') {
      router.push(`/${lang}/dashboard?role=guest`)
    }
    setIsOpen(false)
  }

  const currentLabel = roleLabels[currentRole][lang as keyof typeof roleLabels.student] || roleLabels[currentRole].ru
  const CurrentIcon = roleIcons[currentRole]

  return (
    <div ref={rootRef} className="sm:relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label={currentLabel}
        className="flex h-10 items-center gap-1 sm:gap-2 px-2.5 sm:px-3 sm:py-2 rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all text-sm font-semibold text-slate-900"
      >
        <CurrentIcon className="h-4 w-4" />
        <span className="hidden sm:inline">{currentLabel}</span>
        <ChevronDown className={`hidden h-4 w-4 min-[400px]:block transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
          <div className="absolute inset-x-3 top-full mt-2 sm:inset-x-auto sm:right-0 sm:w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-20">
            {availableRoles.map((role) => {
              const label = roleLabels[role][lang as keyof typeof roleLabels.student] || roleLabels[role].ru
              const Icon = roleIcons[role]
              const isActive = role === currentRole

              return (
                <button
                  key={role}
                  onClick={() => switchRole(role)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                  {isActive && <Check className="ml-auto h-4 w-4 text-green-600" />}
                </button>
              )
            })}
          </div>
      )}
    </div>
  )
}

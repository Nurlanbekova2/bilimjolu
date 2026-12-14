'use client'

import { useRouter, usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'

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

const roleIcons = {
  student: '🎓',
  teacher: '👨‍🏫',
  guest: '👤',
}

export default function RoleSwitcher({ currentRole, availableRoles, lang }: RoleSwitcherProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  if (availableRoles.length <= 1) {
    return null // Нет смысла показывать если только одна роль
  }

  const switchRole = (role: Role) => {
    if (role === 'teacher') {
      router.push(`/${lang}/dashboard/teacher`)
    } else if (role === 'student') {
      router.push(`/${lang}/dashboard`)
    } else if (role === 'guest') {
      router.push(`/${lang}/dashboard?role=guest`)
    }
    setIsOpen(false)
  }

  const currentLabel = roleLabels[currentRole][lang as keyof typeof roleLabels.student] || roleLabels[currentRole].ru
  const currentIcon = roleIcons[currentRole]

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all text-sm font-semibold text-slate-900"
      >
        <span className="text-lg">{currentIcon}</span>
        <span>{currentLabel}</span>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-20">
            {availableRoles.map((role) => {
              const label = roleLabels[role][lang as keyof typeof roleLabels.student] || roleLabels[role].ru
              const icon = roleIcons[role]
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
                  <span className="text-lg">{icon}</span>
                  <span>{label}</span>
                  {isActive && (
                    <svg className="w-4 h-4 ml-auto text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

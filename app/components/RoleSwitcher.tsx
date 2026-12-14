'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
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
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all text-sm font-semibold text-slate-900"
      >
        <CurrentIcon className="h-4 w-4" />
        <span>{currentLabel}</span>
        <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-20">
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
        </>
      )}
    </div>
  )
}

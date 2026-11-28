'use client'

import React, { Suspense, useState } from 'react'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'
import {
  GraduationCap, BookOpen, Users, Loader2, ArrowLeft,
  CheckCircle2, User,
} from 'lucide-react'

const P = {
  navy: '#1A2744', navyMid: '#243358', brown: '#8B6F47',
  brownLt: '#C4A882', beige: '#FAF8F5', beigeD: '#E2D9CB',
  cream: '#FFF9F0', gray: '#6B6860', white: '#FFFFFF',
}

type RoleId = 'student' | 'teacher' | 'guest'

const ROLES: { id: RoleId; icon: React.ElementType; label: string; desc: string; color: string; bg: string }[] = [
  {
    id: 'student',
    icon: GraduationCap,
    label: 'Ученик',
    desc: 'Доступ к расписанию, оценкам, домашним заданиям и учебным материалам',
    color: '#7856D9',
    bg: '#F3EFFF',
  },
  {
    id: 'teacher',
    icon: BookOpen,
    label: 'Учитель',
    desc: 'Управление классами, выставление оценок, создание заданий и материалов',
    color: '#2563eb',
    bg: '#EFF6FF',
  },
  {
    id: 'guest',
    icon: Users,
    label: 'Гость',
    desc: 'Просмотр публичной информации о школе без доступа к личным данным',
    color: '#64748b',
    bg: '#F7F8FC',
  },
]

function RegisterContent() {
  const searchParams     = useSearchParams()
  const [role, setRole]  = useState<RoleId | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  async function handleContinue() {
    if (!role) return
    setError('')
    setLoading(true)
    try {
      // For student/teacher we redirect to their registration form first
      // so they fill in profile data, then sign in with Google
      if (role === 'student') {
        window.location.href = '/register/student'
        return
      }
      if (role === 'teacher') {
        window.location.href = '/register/teacher'
        return
      }
      // Guest — go straight to Google sign-in; guest role auto-assigned in auth.ts
      await signIn('google', { callbackUrl: '/ru/dashboard' })
    } catch {
      setError('Не удалось начать вход. Попробуйте ещё раз.')
      setLoading(false)
    }
  }

  const selected = ROLES.find(r => r.id === role)

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: `linear-gradient(135deg, ${P.navy} 0%, ${P.navyMid} 55%, #2E4175 100%)` }}
    >
      {/* dot grid */}
      <div className="pointer-events-none fixed inset-0 opacity-[0.04]"
        style={{ backgroundImage: `radial-gradient(circle, ${P.brownLt} 1px, transparent 1px)`, backgroundSize: '32px 32px' }} />

      <div className="relative w-full max-w-lg">
        <Link href="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-white/60 hover:text-white transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" /> На главную
        </Link>

        <div className="rounded-3xl border shadow-2xl overflow-hidden" style={{ background: P.white, borderColor: P.beigeD }}>
          {/* Header */}
          <div className="flex items-center justify-center gap-3 pt-8 pb-6 px-8 border-b" style={{ borderColor: P.beigeD, background: P.beige }}>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg"
              style={{ background: `linear-gradient(135deg, ${P.navy}, ${P.navyMid})` }}>
              <GraduationCap className="w-6 h-6 text-white" strokeWidth={2} />
            </div>
            <div>
              <div className="text-xl font-black leading-none" style={{ color: P.navy }}>Bilimjolu</div>
              <div className="text-[10px] font-bold tracking-widest uppercase mt-0.5" style={{ color: P.brownLt }}>Регистрация</div>
            </div>
          </div>

          <div className="p-8">
            <h1 className="text-2xl font-black text-center mb-1" style={{ color: P.navy }}>Выберите роль</h1>
            <p className="text-sm text-center mb-6" style={{ color: P.gray }}>
              Один Google аккаунт — одна роль. Выберите, кем вы являетесь в школе.
            </p>

            {/* Role cards */}
            <div className="space-y-3 mb-6">
              {ROLES.map(r => {
                const isSelected = role === r.id
                return (
                  <button
                    key={r.id}
                    onClick={() => setRole(r.id)}
                    className="w-full flex items-start gap-4 p-4 rounded-2xl border-2 text-left transition-all hover:scale-[1.01]"
                    style={{
                      borderColor: isSelected ? r.color : P.beigeD,
                      background: isSelected ? r.bg : P.white,
                    }}
                  >
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ background: isSelected ? r.color : P.beigeD }}>
                      <r.icon className="w-5 h-5" style={{ color: isSelected ? P.white : P.gray }} strokeWidth={2} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-black" style={{ color: isSelected ? r.color : P.navy }}>{r.label}</div>
                      <div className="text-xs mt-0.5 leading-relaxed" style={{ color: P.gray }}>{r.desc}</div>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center mt-0.5 transition-all`}
                      style={{ borderColor: isSelected ? r.color : P.beigeD, background: isSelected ? r.color : 'transparent' }}>
                      {isSelected && <CheckCircle2 className="w-3 h-3 text-white" strokeWidth={3} />}
                    </div>
                  </button>
                )
              })}
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* CTA */}
            <button
              onClick={handleContinue}
              disabled={!role || loading}
              className="w-full h-13 flex items-center justify-center gap-3 rounded-2xl font-bold text-sm transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0"
              style={{
                height: 52,
                background: selected ? `linear-gradient(135deg, ${P.navy}, ${P.navyMid})` : P.beigeD,
                color: selected ? P.white : P.gray,
              }}
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <User className="w-5 h-5" />
              )}
              {loading ? 'Переход...' : role === 'guest' ? 'Войти как гость' : `Продолжить как ${selected?.label ?? '...'}`}
            </button>

            <div className="mt-6 pt-5 border-t text-center" style={{ borderColor: P.beigeD }}>
              <p className="text-xs" style={{ color: P.gray }}>
                Уже зарегистрированы?{' '}
                <Link href="/auth/login" className="font-black hover:underline" style={{ color: P.brown }}>
                  Войти
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterContent />
    </Suspense>
  )
}

'use client'

import React, { Suspense, useState } from 'react'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { useSearchParams, useRouter } from 'next/navigation'
import {
  GraduationCap, BookOpen, Users, Loader2, ArrowLeft,
  CheckCircle2, User, Mail, Lock, Eye, EyeOff, AlertCircle,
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
    color: '#334155',
    bg: '#F1F5F9',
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
  const router = useRouter()
  const searchParams     = useSearchParams()
  const [role, setRole]  = useState<RoleId | null>(null)
  const [method, setMethod] = useState<'google' | 'email'>('google')
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
  })

  function continueToRoleForm() {
    if (role === 'student') router.push('/register/student')
    if (role === 'teacher') router.push('/register/teacher')
  }

  async function handleGoogleContinue() {
    if (!role) return
    if (role !== 'guest') {
      continueToRoleForm()
      return
    }
    setError('')
    setLoading(true)
    try {
      // Save role choice to localStorage so we can use it after Google redirect
      localStorage.setItem('pending_role', role)
      
      // Go to Google sign-in; role will be assigned in auth callback
      await signIn('google', { callbackUrl: '/welcome' })
    } catch {
      setError('Не удалось начать вход. Попробуйте ещё раз.')
      setLoading(false)
    }
  }

  async function handleEmailRegister(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (role !== 'guest') {
      continueToRoleForm()
      return
    }
    
    // Validation
    if (!formData.email || !formData.password || !formData.confirmPassword) {
      setError('Пожалуйста, заполните все обязательные поля')
      return
    }
    
    if (formData.password.length < 6) {
      setError('Пароль должен содержать минимум 6 символов')
      return
    }
    
    if (formData.password !== formData.confirmPassword) {
      setError('Пароли не совпадают')
      return
    }
    
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailPattern.test(formData.email)) {
      setError('Введите корректный email адрес')
      return
    }
    
    setLoading(true)
    
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email.toLowerCase().trim(),
          password: formData.password,
          name: formData.name || formData.email.split('@')[0],
          role: role || 'guest',
        }),
      })
      
      const data = await res.json()
      
      if (data.success) {
        localStorage.setItem('pending_role', 'guest')
        // Auto sign-in after registration
        const signInResult = await signIn('credentials', {
          email: formData.email.toLowerCase().trim(),
          password: formData.password,
          redirect: false,
        })
        
        if (signInResult?.ok) {
          router.push('/welcome')
        } else {
          setError('Регистрация успешна! Перейдите на страницу входа.')
          setTimeout(() => router.push('/auth/login'), 2000)
        }
      } else {
        setError(data.message || 'Ошибка при регистрации')
      }
    } catch (err) {
      setError('Ошибка соединения с сервером')
    } finally {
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
              Войдите через Google или создайте аккаунт с email. Регистрация займет меньше минуты!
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

            {/* Method selector */}
            {role === 'guest' && (
              <div className="mb-6">
                <div className="flex gap-2 p-1 rounded-xl" style={{ background: P.beige }}>
                  <button
                    onClick={() => setMethod('google')}
                    className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${
                      method === 'google' ? 'shadow-sm' : ''
                    }`}
                    style={{
                      background: method === 'google' ? P.white : 'transparent',
                      color: method === 'google' ? P.navy : P.gray,
                    }}
                  >
                    Google
                  </button>
                  <button
                    onClick={() => setMethod('email')}
                    className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${
                      method === 'email' ? 'shadow-sm' : ''
                    }`}
                    style={{
                      background: method === 'email' ? P.white : 'transparent',
                      color: method === 'email' ? P.navy : P.gray,
                    }}
                  >
                    Email + Пароль
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Email registration form */}
            {role === 'guest' && method === 'email' && (
              <form onSubmit={handleEmailRegister} className="space-y-4 mb-4">
                <div>
                  <label className="block text-xs font-bold mb-1.5" style={{ color: P.gray }}>
                    Имя (необязательно)
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: P.gray }} />
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Ваше имя"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 outline-none transition-all text-sm"
                      style={{ borderColor: P.beigeD, color: P.navy }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1.5" style={{ color: P.gray }}>
                    Email <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: P.gray }} />
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="your@email.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 outline-none transition-all text-sm"
                      style={{ borderColor: P.beigeD, color: P.navy }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1.5" style={{ color: P.gray }}>
                    Пароль <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: P.gray }} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="Минимум 6 символов"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border-2 outline-none transition-all text-sm"
                      style={{ borderColor: P.beigeD, color: P.navy }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" style={{ color: P.gray }} />
                      ) : (
                        <Eye className="w-4 h-4" style={{ color: P.gray }} />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1.5" style={{ color: P.gray }}>
                    Повторите пароль <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: P.gray }} />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                      placeholder="Повторите пароль"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border-2 outline-none transition-all text-sm"
                      style={{ borderColor: P.beigeD, color: P.navy }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" style={{ color: P.gray }} />
                      ) : (
                        <Eye className="w-4 h-4" style={{ color: P.gray }} />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-13 flex items-center justify-center gap-3 rounded-2xl font-bold text-sm transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0"
                  style={{
                    height: 52,
                    background: `linear-gradient(135deg, ${P.navy}, ${P.navyMid})`,
                    color: P.white,
                  }}
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <User className="w-5 h-5" />
                  )}
                  {loading ? 'Регистрация...' : 'Зарегистрироваться'}
                </button>
              </form>
            )}

            {/* Google CTA */}
            {role === 'guest' && method === 'google' && (
              <button
                onClick={handleGoogleContinue}
                disabled={loading}
                className="w-full h-13 flex items-center justify-center gap-3 rounded-2xl font-bold text-sm transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0"
                style={{
                  height: 52,
                  background: `linear-gradient(135deg, ${P.navy}, ${P.navyMid})`,
                  color: P.white,
                }}
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                )}
                {loading ? 'Переход...' : 'Войти через Google'}
              </button>
            )}

            {role && role !== 'guest' && (
              <div className="rounded-2xl border p-4" style={{ borderColor: P.beigeD, background: P.beige }}>
                <p className="text-sm leading-6" style={{ color: P.gray }}>
                  {role === 'student'
                    ? 'Для ученика заполните заявку: имя, фамилия, Gmail и класс. Код появится после одобрения администратором.'
                    : 'Для учителя заполните заявку: имя, фамилия, Gmail, предмет и классы преподавания. Доступ откроется после одобрения.'}
                </p>
                <button type="button" onClick={continueToRoleForm} className="mt-4 w-full rounded-xl px-4 py-3 text-sm font-bold text-white transition hover:opacity-90" style={{ background: `linear-gradient(135deg, ${P.navy}, ${P.navyMid})` }}>
                  {role === 'student' ? 'Перейти к заявке ученика' : 'Перейти к заявке учителя'}
                </button>
              </div>
            )}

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

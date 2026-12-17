'use client'

import { Suspense, useState } from 'react'
import { signIn } from 'next-auth/react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, GraduationCap, Loader2, Mail, Lock, Eye, EyeOff } from 'lucide-react'

const P = {
  navy: '#1A2744', navyMid: '#243358', brown: '#8B6F47',
  brownLt: '#C4A882', beige: '#FAF8F5', beigeD: '#E2D9CB',
  cream: '#FFF9F0', gray: '#6B6860', white: '#FFFFFF',
}

function AuthLoginContent() {
  const searchParams = useSearchParams()
  const requestedCallback = searchParams.get('callbackUrl') ?? '/'
  const callbackUrl =
    requestedCallback.startsWith('/') && !requestedCallback.startsWith('//')
      ? requestedCallback
      : '/'
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [email, setEmail] = useState(() => searchParams.get('email') ?? '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [emailLoading, setEmailLoading] = useState(false)

  async function handleEmailSignIn(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Введите email и пароль')
      return
    }
    setEmailLoading(true)
    try {
      const res = await signIn('credentials', {
        email: email.toLowerCase().trim(),
        password,
        redirect: false,
      })
      if (res?.ok && !res.error) {
        router.push(callbackUrl)
        router.refresh()
      } else {
        setError('Неверный email или пароль')
        setEmailLoading(false)
      }
    } catch {
      setError('Ошибка соединения с сервером')
      setEmailLoading(false)
    }
  }

  async function handleGoogleSignIn() {
    setLoading(true)
    setError('')
    try {
      const emailHint = (searchParams.get('email') ?? email).trim().toLowerCase()
      await signIn('google', { callbackUrl }, {
        prompt: 'select_account',
        ...(emailHint ? { login_hint: emailHint } : {}),
      })
    } catch {
      setError('Не удалось начать вход через Google. Попробуйте ещё раз.')
      setLoading(false)
    }
  }

  const authError = searchParams.get('error')
    ? 'Вход не выполнен. Проверьте Google аккаунт и попробуйте ещё раз.'
    : ''

  return (
    <div
      className="page-enter min-h-screen flex items-center justify-center p-4"
      style={{ background: `linear-gradient(135deg, ${P.navy} 0%, ${P.navyMid} 55%, #2E4175 100%)` }}
    >
      {/* Dot grid decoration */}
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `radial-gradient(circle, ${P.brownLt} 1px, transparent 1px)`,
          backgroundSize: '32px 32px',
        }}
      />

      <div className="relative w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-white/60 hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          На главную
        </Link>

        <div
          className="card-enter rounded-3xl border shadow-2xl overflow-hidden"
          style={{ background: P.white, borderColor: P.beigeD }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-center gap-3 pt-9 pb-7 px-8 border-b"
            style={{ borderColor: P.beigeD, background: P.beige }}
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg"
              style={{ background: `linear-gradient(135deg, ${P.navy}, ${P.navyMid})` }}
            >
              <GraduationCap className="w-6 h-6 text-white" strokeWidth={2} />
            </div>
            <div>
              <div className="text-xl font-black leading-none" style={{ color: P.navy }}>
                Bilimjolu
              </div>
              <div className="text-[10px] font-bold tracking-widest uppercase mt-0.5" style={{ color: P.brownLt }}>
                Жеке мектеп
              </div>
            </div>
          </div>

          <div className="p-8">
            <h1 className="text-2xl font-black text-center mb-2" style={{ color: P.navy }}>
              Вход в личный кабинет
            </h1>
            <p className="text-sm leading-relaxed text-center mb-7" style={{ color: P.gray }}>
              Войдите с email и паролем или через Google — так же, как при регистрации.
            </p>

            {(error || authError) && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error || authError}
              </div>
            )}

            <form onSubmit={handleEmailSignIn} className="space-y-3 mb-5">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: P.brownLt }} />
                <input type="email" autoComplete="email" placeholder="Email" value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 rounded-2xl border-2 text-sm outline-none transition-colors"
                  style={{ height: 52, borderColor: P.beigeD, color: P.navy, background: P.beige }} />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: P.brownLt }} />
                <input type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Пароль" value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-11 pr-12 rounded-2xl border-2 text-sm outline-none transition-colors"
                  style={{ height: 52, borderColor: P.beigeD, color: P.navy, background: P.beige }} />
                <button type="button" onClick={() => setShowPassword(v => !v)} aria-label="Показать пароль"
                  className="absolute right-4 top-1/2 -translate-y-1/2" style={{ color: P.gray }}>
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <button type="submit" disabled={emailLoading || loading}
                className="w-full flex items-center justify-center gap-2 rounded-2xl font-black text-sm text-white transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                style={{ height: 52, background: `linear-gradient(135deg, ${P.navy}, ${P.navyMid})` }}>
                {emailLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {emailLoading ? 'Входим...' : 'Войти'}
              </button>
            </form>

            <div className="flex items-center gap-3 mb-5">
              <div className="flex-1 h-px" style={{ background: P.beigeD }} />
              <span className="text-xs font-semibold" style={{ color: P.gray }}>или</span>
              <div className="flex-1 h-px" style={{ background: P.beigeD }} />
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full h-13 flex items-center justify-center gap-3 rounded-2xl border-2 font-bold text-sm transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
              style={{
                height: 52,
                borderColor: P.beigeD,
                background: P.white,
                color: P.navy,
              }}
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" style={{ color: P.brownLt }} />
              ) : (
                <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
              )}
              {loading ? 'Переход к Google...' : 'Продолжить с Google'}
            </button>

            <div
              className="mt-7 pt-6 border-t text-center"
              style={{ borderColor: P.beigeD }}
            >
              <p className="text-xs mb-3" style={{ color: P.gray }}>
                Ещё не зарегистрированы?
              </p>
              <Link href="/register"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl border-2 font-black text-sm transition-all hover:-translate-y-0.5"
                style={{ borderColor: P.beigeD, color: P.brown }}>
                Зарегистрироваться
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function AuthLoginPage() {
  return (
    <Suspense>
      <AuthLoginContent />
    </Suspense>
  )
}

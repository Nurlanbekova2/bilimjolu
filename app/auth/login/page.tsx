'use client'

import { Suspense, useState, useSyncExternalStore } from 'react'
import { signIn } from 'next-auth/react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, Eye, EyeOff, GraduationCap, Loader2, Lock, Mail } from 'lucide-react'

type Lang = 'ru' | 'kg' | 'en'

const T = {
  ru: {
    back: 'На главную', tag: 'Частная школа', title: 'С возвращением!', lead: 'Войдите через Google или с email и паролем — так же, как при регистрации.',
    email: 'Email', password: 'Пароль', show: 'Показать пароль', hide: 'Скрыть пароль', submit: 'Войти', submitting: 'Входим…', or: 'или',
    google: 'Продолжить с Google', googleGoing: 'Переход к Google…', noAccount: 'Ещё не зарегистрированы?', register: 'Создать аккаунт',
    errEmpty: 'Введите email и пароль', errWrong: 'Неверный email или пароль', errNet: 'Ошибка соединения с сервером',
    errGoogle: 'Не удалось начать вход через Google. Попробуйте ещё раз.', errAuth: 'Вход не выполнен. Проверьте Google аккаунт и попробуйте ещё раз.',
  },
  kg: {
    back: 'Башкы бетке', tag: 'Жеке мектеп', title: 'Кайра кош келиңиз!', lead: 'Google аркылуу же email жана сырсөз менен кириңиз — катталгандагыдай эле.',
    email: 'Email', password: 'Сырсөз', show: 'Сырсөздү көрсөтүү', hide: 'Сырсөздү жашыруу', submit: 'Кирүү', submitting: 'Кирүүдө…', or: 'же',
    google: 'Google менен улантуу', googleGoing: 'Google’га өтүүдө…', noAccount: 'Катталган жоксузбу?', register: 'Аккаунт түзүү',
    errEmpty: 'Email жана сырсөздү жазыңыз', errWrong: 'Email же сырсөз туура эмес', errNet: 'Сервер менен байланыш катасы',
    errGoogle: 'Google аркылуу кирүү башталган жок. Кайра аракет кылыңыз.', errAuth: 'Кирүү ишке ашкан жок. Google аккаунтту текшерип, кайра аракет кылыңыз.',
  },
  en: {
    back: 'Back to home', tag: 'Private school', title: 'Welcome back!', lead: 'Sign in with Google or with your email and password — the same way you registered.',
    email: 'Email', password: 'Password', show: 'Show password', hide: 'Hide password', submit: 'Sign in', submitting: 'Signing in…', or: 'or',
    google: 'Continue with Google', googleGoing: 'Redirecting to Google…', noAccount: 'Not registered yet?', register: 'Create an account',
    errEmpty: 'Enter your email and password', errWrong: 'Wrong email or password', errNet: 'Could not reach the server',
    errGoogle: 'Could not start Google sign-in. Please try again.', errAuth: 'Sign-in failed. Check your Google account and try again.',
  },
}

function readLangCookie(): Lang {
  return (document.cookie.match(/(?:^|; )lang=(ru|kg|en)/)?.[1] as Lang | undefined) ?? 'ru'
}
const noopSubscribe = () => () => {}

const inputCls = 'h-[52px] w-full rounded-2xl border border-white/15 bg-white/[0.06] pl-11 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-[#D4B78E] focus:bg-white/[0.09] focus:ring-4 focus:ring-[#D4B78E]/15'
function AuthLoginContent() {
  const searchParams = useSearchParams()
  const lang = useSyncExternalStore(noopSubscribe, readLangCookie, () => 'ru' as Lang)
  const t = T[lang]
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
      setError(t.errEmpty)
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
        setError(t.errWrong)
        setEmailLoading(false)
      }
    } catch {
      setError(t.errNet)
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
      setError(t.errGoogle)
      setLoading(false)
    }
  }

  const authError = searchParams.get('error')
    ? t.errAuth
    : ''

  return (
    <div className="lp-root relative flex min-h-screen items-center justify-center overflow-hidden p-4">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="lp-aurora left-[-15%] top-[-20%] h-[560px] w-[560px] bg-[#2f4a8a]" />
        <div className="lp-aurora bottom-[-25%] right-[-10%] h-[520px] w-[520px] bg-[#8B6F47]" style={{ animationDelay: '-7s' }} />
        <div className="lp-grid absolute inset-0" />
      </div>

      <div className="relative w-full max-w-md">
        <Link href="/register" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-white/60 transition hover:text-white">
          <ArrowLeft className="h-4 w-4" />{t.back}
        </Link>

        <motion.div initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="lp-glass rounded-[28px] p-7 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.8)] sm:p-9">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#D4B78E] to-[#8B6F47] shadow-lg shadow-[#8B6F47]/30">
              <GraduationCap className="h-6 w-6 text-[#1A2744]" strokeWidth={2.4} />
            </span>
            <div>
              <p className="text-xl font-black leading-none text-white">Bilimjolu</p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4B78E]">{t.tag}</p>
            </div>
          </div>

          <h1 className="mt-8 text-3xl font-black tracking-tight text-white">{t.title}</h1>
          <p className="mt-2 text-sm leading-6 text-white/60">{t.lead}</p>

          {(error || authError) && (
            <div role="alert" className="mt-6 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error || authError}</div>
          )}

          <button type="button" onClick={handleGoogleSignIn} disabled={loading}
            className="mt-7 flex h-[52px] w-full items-center justify-center gap-3 rounded-2xl bg-white text-sm font-black text-[#1A2744] shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (
              <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
            )}
            {loading ? t.googleGoing : t.google}
          </button>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-white/10" /><span className="text-xs font-semibold text-white/45">{t.or}</span><span className="h-px flex-1 bg-white/10" />
          </div>

          <form onSubmit={handleEmailSignIn} className="space-y-3" noValidate>
            <label className="relative block">
              <span className="sr-only">{t.email}</span>
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
              <input type="email" autoComplete="email" placeholder={t.email} value={email} onChange={e => setEmail(e.target.value)} className={`${inputCls} pr-4`} />
            </label>
            <label className="relative block">
              <span className="sr-only">{t.password}</span>
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
              <input type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder={t.password} value={password} onChange={e => setPassword(e.target.value)} className={`${inputCls} pr-12`} />
              <button type="button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? t.hide : t.show} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </label>
            <button type="submit" disabled={emailLoading || loading}
              className="flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#D4B78E] via-[#e8cfa5] to-[#C4A882] text-sm font-black text-[#1A2744] shadow-lg shadow-[#8B6F47]/30 transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60">
              {emailLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {emailLoading ? t.submitting : t.submit}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-white/55">
            {t.noAccount}{' '}<Link href="/register#start" className="font-black text-[#D4B78E] hover:underline">{t.register}</Link>
          </p>
        </motion.div>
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

'use client'

import { useState, useRef, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { GraduationCap, Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react'

function AdminVerifyContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get('email') ?? ''

  const [digits, setDigits] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resending, setResending] = useState(false)
  const [resendTimer, setResendTimer] = useState(60)

  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  // Countdown для повторной отправки
  useEffect(() => {
    if (resendTimer <= 0) return
    const id = setInterval(() => setResendTimer((t) => t - 1), 1000)
    return () => clearInterval(id)
  }, [resendTimer])

  function handleChange(index: number, value: string) {
    if (!/^\d*$/.test(value)) return
    const newDigits = [...digits]
    newDigits[index] = value.slice(-1)
    setDigits(newDigits)
    setError('')

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }

    // Автосабмит когда все 6 цифр введены
    const filled = newDigits.join('')
    if (filled.length === 6 && newDigits.every((d) => d !== '')) {
      submitCode(filled)
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    e.preventDefault()
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!text) return
    const newDigits = [...digits]
    for (let i = 0; i < 6; i++) {
      newDigits[i] = text[i] ?? ''
    }
    setDigits(newDigits)
    if (text.length === 6) submitCode(text)
    else inputRefs.current[text.length]?.focus()
  }

  async function submitCode(code: string) {
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/admin/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      })

      const data = await res.json()

      if (!data.success) {
        setError(data.message)
        setDigits(['', '', '', '', '', ''])
        inputRefs.current[0]?.focus()
        return
      }

      // Успешный вход — редирект на дашборд
      window.location.assign('/admin/dashboard')
    } catch {
      setError('Ошибка соединения с сервером')
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    if (resendTimer > 0 || !email) return
    setResending(true)
    setError('')

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Для повторной отправки нужен пароль — возвращаем на страницу логина
        body: JSON.stringify({ email, password: '__resend__' }),
      })
      const data = await res.json()
      if (data.success) {
        setResendTimer(60)
        setDigits(['', '', '', '', '', ''])
        inputRefs.current[0]?.focus()
      } else {
        // Если пароль не прошёл — просто отправляем обратно на /admin
        router.push('/admin')
      }
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-50/30 to-slate-50/20 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-gradient-to-b from-slate-100/60 to-transparent rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/60 p-8">
          {/* Logo */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-600 to-slate-600 flex items-center justify-center shadow-lg shadow-slate-200">
              <GraduationCap className="w-5 h-5 text-white" strokeWidth={2} />
            </div>
            <div>
              <div className="text-lg font-bold text-slate-900 leading-none">Bilimjolu</div>
              <div className="text-xs text-slate-400 mt-0.5">Панель администратора</div>
            </div>
          </div>

          {/* Title */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-slate-50 mb-4">
              <CheckCircle2 className="w-7 h-7 text-slate-600" strokeWidth={1.75} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Введите код</h1>
            <p className="text-sm text-slate-500">
              Код отправлен в Telegram бот
              <br />
              <span className="font-medium text-slate-700">@bilim_jolu_admin_bot</span>
            </p>
            {email && (
              <p className="text-xs text-slate-400 mt-2">
                Аккаунт: <span className="font-medium">{email}</span>
              </p>
            )}
          </div>

          {/* OTP inputs */}
          <div className="flex gap-2 sm:gap-3 justify-center mb-6">
            {digits.map((digit, i) => (
              <input
                key={i}
                ref={(el) => { inputRefs.current[i] = el }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onPaste={i === 0 ? handlePaste : undefined}
                disabled={loading}
                className="w-full min-w-0 max-w-12 h-12 sm:h-14 text-center text-xl font-bold rounded-xl border-2 border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:border-slate-500 focus:bg-white transition disabled:opacity-50"
              />
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3 mb-5 text-center">
              {error}
            </div>
          )}

          {/* Submit button */}
          <button
            type="button"
            disabled={loading || digits.some((d) => !d)}
            onClick={() => submitCode(digits.join(''))}
            className="w-full h-11 bg-slate-600 hover:bg-slate-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 text-sm shadow-lg shadow-slate-200"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Проверяем...
              </>
            ) : (
              'Войти в систему'
            )}
          </button>

          {/* Resend + back */}
          <div className="flex items-center justify-between mt-5">
            <button
              type="button"
              onClick={() => router.push('/admin')}
              className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-700 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Назад
            </button>

            <button
              type="button"
              onClick={handleResend}
              disabled={resendTimer > 0 || resending}
              className="text-sm text-slate-600 hover:text-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed transition"
            >
              {resendTimer > 0
                ? `Повторить через ${resendTimer}с`
                : resending
                ? 'Отправляем...'
                : 'Отправить повторно'}
            </button>
          </div>
        </div>

        {/* Timer hint */}
        <p className="text-center text-xs text-slate-400 mt-4">
          Код действителен 5 минут
        </p>
      </div>
    </div>
  )
}

export default function AdminVerifyPage() {
  return (
    <Suspense>
      <AdminVerifyContent />
    </Suspense>
  )
}

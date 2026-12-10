'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { UserPlus, Loader2, AlertCircle, CheckCircle } from 'lucide-react'

export default function LinkStudentPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const router = useRouter()

  async function handleLink() {
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch('/api/student/link', {
        method: 'POST',
      })

      const data = await response.json()

      if (data.success) {
        setSuccess(`Вы успешно привязаны к студенту: ${data.student.name} (${data.student.studentCode})`)
        
        // Перенаправляем на главную через 2 секунды
        setTimeout(() => {
          router.push('/ru')
          router.refresh()
        }, 2000)
      } else {
        setError(data.message || 'Ошибка при привязке')
      }
    } catch (err) {
      setError('Произошла ошибка. Попробуйте позже.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F7F8FC] to-[#E8EAF6] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#334155] to-[#1e293b] flex items-center justify-center">
            <UserPlus className="w-10 h-10 text-white" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-2xl font-black text-[#17172F] text-center mb-3">
          Профиль ученика не найден
        </h1>
        <p className="text-slate-500 text-center mb-8">
          Ваш аккаунт не связан с учеником. Нажмите кнопку ниже, чтобы автоматически привязаться к профилю ученика.
        </p>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-red-700">{error}</div>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="mb-6 p-4 rounded-xl bg-green-50 border border-green-200 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-green-700">{success}</div>
          </div>
        )}

        {/* Button */}
        <button
          onClick={handleLink}
          disabled={loading || !!success}
          className={`w-full py-4 rounded-xl font-bold text-white transition-all ${
            loading || success
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-[#334155] to-[#1e293b] hover:shadow-lg hover:scale-105'
          }`}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              Привязываем...
            </span>
          ) : success ? (
            <span className="flex items-center justify-center gap-2">
              <CheckCircle className="w-5 h-5" />
              Успешно! Перенаправление...
            </span>
          ) : (
            'Привязать профиль ученика'
          )}
        </button>

        {/* Help Text */}
        <div className="mt-6 text-center text-sm text-slate-400">
          <p>Если проблема сохраняется, обратитесь к администратору школы.</p>
        </div>
      </div>
    </div>
  )
}

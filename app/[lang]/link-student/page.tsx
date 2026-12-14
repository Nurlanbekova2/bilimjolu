'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { UserPlus, Loader2, AlertCircle, CheckCircle } from 'lucide-react'

export default function LinkStudentPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const router = useRouter()
  const params = useParams<{ lang: string }>()

  async function handleLink() {
    setLoading(true); setError(''); setSuccess('')
    try {
      const response = await fetch('/api/student/link', { method: 'POST' })
      const data = await response.json()
      if (!response.ok || !data.success) throw new Error(data.message || 'Ошибка при привязке')
      setSuccess(`Вы успешно привязаны к ученику: ${data.student.name} (${data.student.studentCode})`)
      setTimeout(() => { router.push(`/${params.lang}`); router.refresh() }, 1500)
    } catch (err) { setError(err instanceof Error ? err.message : 'Произошла ошибка. Попробуйте позже.') }
    finally { setLoading(false) }
  }

  return <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-indigo-100 p-4">
    <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
      <div className="mb-6 flex justify-center"><div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-800"><UserPlus className="h-10 w-10 text-white" /></div></div>
      <h1 className="mb-3 text-center text-2xl font-black text-slate-900">Профиль ученика не найден</h1>
      <p className="mb-8 text-center text-slate-500">Профиль привязывается только к заявке с email, совпадающим с email вашего аккаунта.</p>
      {error && <div role="alert" className="mb-6 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"><AlertCircle className="h-5 w-5 shrink-0" />{error}</div>}
      {success && <div role="status" className="mb-6 flex gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"><CheckCircle className="h-5 w-5 shrink-0" />{success}</div>}
      <button onClick={handleLink} disabled={loading || !!success} className="w-full rounded-xl bg-slate-800 py-4 font-bold text-white hover:bg-slate-700 disabled:opacity-50">{loading ? <span className="flex items-center justify-center gap-2"><Loader2 className="h-5 w-5 animate-spin" />Привязываем</span> : 'Найти мой профиль'}</button>
      <p className="mt-6 text-center text-sm text-slate-500">Если профиль не найден, обратитесь к администратору школы.</p>
    </section>
  </main>
}

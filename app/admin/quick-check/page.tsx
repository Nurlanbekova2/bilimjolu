'use client'

import { useEffect, useState } from 'react'
import { Loader2, CheckCircle, XCircle, AlertTriangle } from 'lucide-react'

export default function QuickCheckPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function check() {
      try {
        const res = await fetch('/api/admin/quick-check')
        const json = await res.json()
        setData(json)
      } catch (err) {
        setData({ error: 'Ошибка соединения' })
      } finally {
        setLoading(false)
      }
    }
    check()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-black text-[#17172F]">Быстрая проверка системы</h1>

      {data?.error && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-xl text-red-800">
          {data.error}
        </div>
      )}

      {data?.counts && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(data.counts).map(([key, value]: [string, any]) => (
            <div key={key} className="bg-white rounded-xl border border-[#EEF0F8] p-4">
              <div className="flex items-center gap-2 mb-2">
                {value > 0 ? (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                )}
                <div className="text-xs font-bold text-slate-400 uppercase">{key}</div>
              </div>
              <div className={`text-2xl font-black ${value > 0 ? 'text-green-600' : 'text-amber-600'}`}>
                {value}
              </div>
            </div>
          ))}
        </div>
      )}

      {data?.issues && data.issues.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 p-6 rounded-xl">
          <h2 className="font-black text-amber-900 mb-4">⚠️ Найдены проблемы:</h2>
          <ul className="space-y-2">
            {data.issues.map((issue: string, i: number) => (
              <li key={i} className="text-sm text-amber-800">• {issue}</li>
            ))}
          </ul>
        </div>
      )}

      {data?.success && (!data.issues || data.issues.length === 0) && (
        <div className="bg-green-50 border border-green-200 p-6 rounded-xl flex items-center gap-3">
          <CheckCircle className="w-6 h-6 text-green-500" />
          <div>
            <div className="font-black text-green-900">Все в порядке!</div>
            <div className="text-sm text-green-700">Система готова к работе</div>
          </div>
        </div>
      )}
    </div>
  )
}

'use client'

import React, { useEffect, useState } from 'react'
import { RefreshCw, Loader2, CheckCircle, XCircle, AlertTriangle } from 'lucide-react'

export default function DiagnosticPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [initializing, setInitializing] = useState(false)

  async function fetchData() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/admin/check-db')
      const json = await res.json()
      if (json.success) {
        setData(json)
      } else {
        setError(json.error || 'Ошибка')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка сети')
    } finally {
      setLoading(false)
    }
  }

  async function initTestData() {
    if (!confirm('Создать тестовые данные? (учебный год, четверти, предметы, значки)')) return
    setInitializing(true)
    try {
      const res = await fetch('/api/admin/init-test-data', { method: 'POST' })
      const json = await res.json()
      if (json.success) {
        alert('✅ Тестовые данные созданы успешно!')
        fetchData()
      } else {
        alert('❌ Ошибка: ' + json.error)
      }
    } catch (err) {
      alert('❌ Ошибка: ' + (err instanceof Error ? err.message : 'Неизвестная ошибка'))
    } finally {
      setInitializing(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Диагностика системы</h1>
          <p className="text-sm text-slate-400 mt-0.5">Проверка состояния базы данных</p>
        </div>
        <div className="flex gap-2">
          <button onClick={initTestData} disabled={initializing}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-green-600 text-white hover:bg-green-700 disabled:opacity-50">
            {initializing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
            Инициализация
          </button>
          <button onClick={fetchData}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-[#334155] text-white hover:bg-[#1e293b]">
            <RefreshCw className="w-4 h-4" /> Обновить
          </button>
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 flex items-start gap-3">
          <XCircle className="w-6 h-6 text-red-500 flex-shrink-0" />
          <div>
            <div className="font-bold text-red-900">Ошибка подключения</div>
            <div className="text-sm text-red-700 mt-1">{error}</div>
          </div>
        </div>
      )}

      {data && !error && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(data.counts).map(([key, value]) => (
              <StatusCard key={key} label={key} value={value as number} />
            ))}
          </div>

          {data.samples && (
            <div className="space-y-4">
              <h2 className="text-lg font-black text-[#17172F]">Примеры данных</h2>
              
              {data.samples.student && (
                <div className="bg-white rounded-2xl border border-[#EEF0F8] p-4">
                  <div className="font-bold text-sm text-slate-400 mb-2">Пример ученика:</div>
                  <div className="text-sm text-[#17172F]">
                    {data.samples.student.name} · {data.samples.student.class}
                  </div>
                </div>
              )}

              {data.samples.grade && (
                <div className="bg-white rounded-2xl border border-[#EEF0F8] p-4">
                  <div className="font-bold text-sm text-slate-400 mb-2">Пример оценки:</div>
                  <div className="text-sm text-[#17172F]">
                    {data.samples.grade.student} · {JSON.stringify(data.samples.grade.subject)} · {data.samples.grade.value}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="bg-green-50 border border-green-200 rounded-2xl p-6 flex items-start gap-3">
            <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
            <div>
              <div className="font-bold text-green-900">База данных работает</div>
              <div className="text-sm text-green-700 mt-1">Соединение установлено успешно</div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function StatusCard({ label, value }: { label: string; value: number }) {
  const isGood = value > 0
  const labels: Record<string, string> = {
    attendance: 'Посещаемость',
    grades: 'Оценки',
    badges: 'Значки',
    students: 'Ученики',
    classes: 'Классы',
    terms: 'Четверти',
    years: 'Учебные годы',
    subjects: 'Предметы',
    teachers: 'Учителя',
  }

  return (
    <div className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-2">
        {isGood ? (
          <CheckCircle className="w-4 h-4 text-green-500" />
        ) : (
          <AlertTriangle className="w-4 h-4 text-amber-500" />
        )}
        <div className="text-xs text-slate-400 font-bold uppercase">{labels[label] || label}</div>
      </div>
      <div className={`text-2xl font-black ${isGood ? 'text-green-600' : 'text-amber-600'}`}>
        {value}
      </div>
    </div>
  )
}

'use client'

import React, { useState } from 'react'
import { CheckCircle, AlertTriangle, Wrench, RefreshCw, Loader2 } from 'lucide-react'

export default function SystemHealthPage() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  async function runFixes() {
    setLoading(true)
    setResult(null)
    try {
      const res = await fetch('/api/admin/fix-system', {
        method: 'POST',
      })
      const data = await res.json()
      setResult(data)
    } catch (err) {
      setResult({
        success: false,
        message: 'Ошибка выполнения',
        error: err instanceof Error ? err.message : 'Unknown',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-black text-[#17172F]">Здоровье системы</h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Автоматическая проверка и исправление системных проблем
        </p>
      </div>

      {/* Action Card */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-6 shadow-sm">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
            <Wrench className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h2 className="text-base font-black text-[#17172F] mb-2">
              Автоматическое исправление
            </h2>
            <p className="text-sm text-slate-600 mb-4">
              Система проверит и автоматически исправит следующие проблемы:
            </p>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                Создание активного учебного года (если отсутствует)
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                Создание четвертей для учебного года
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                Привязка оценок к четвертям
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                Создание учителя-администратора
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                Привязка предметов к учителям
              </li>
            </ul>
          </div>
        </div>

        <button
          onClick={runFixes}
          disabled={loading}
          className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-bold py-3 rounded-xl hover:from-blue-600 hover:to-indigo-600 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Выполняется проверка...
            </>
          ) : (
            <>
              <RefreshCw className="w-5 h-5" />
              Запустить проверку и исправление
            </>
          )}
        </button>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Summary */}
          <div className={`rounded-2xl border p-6 ${
            result.success 
              ? 'bg-green-50 border-green-200' 
              : 'bg-red-50 border-red-200'
          }`}>
            <div className="flex items-center gap-3 mb-3">
              {result.success ? (
                <CheckCircle className="w-6 h-6 text-green-600" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-red-600" />
              )}
              <div>
                <h3 className={`text-base font-black ${
                  result.success ? 'text-green-900' : 'text-red-900'
                }`}>
                  {result.message}
                </h3>
                {result.summary && (
                  <p className={`text-sm mt-1 ${
                    result.success ? 'text-green-700' : 'text-red-700'
                  }`}>
                    Выполнено исправлений: {result.summary.totalFixes} | 
                    Требует внимания: {result.summary.totalErrors}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Fixes */}
          {result.fixes && result.fixes.length > 0 && (
            <div className="bg-white rounded-2xl border border-[#EEF0F8] p-6 shadow-sm">
              <h3 className="text-sm font-black text-[#17172F] mb-4 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Выполненные исправления
              </h3>
              <ul className="space-y-2">
                {result.fixes.map((fix: string, i: number) => (
                  <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                    <span className="text-green-600 mt-0.5">✓</span>
                    <span>{fix}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Errors */}
          {result.errors && result.errors.length > 0 && (
            <div className="bg-amber-50 rounded-2xl border border-amber-200 p-6">
              <h3 className="text-sm font-black text-amber-900 mb-4 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Требует ручного внимания
              </h3>
              <ul className="space-y-2">
                {result.errors.map((error: string, i: number) => (
                  <li key={i} className="text-sm text-amber-800 flex items-start gap-2">
                    <span className="text-amber-600 mt-0.5">⚠</span>
                    <span>{error}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Instructions */}
      {!result && (
        <div className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl border border-slate-200 p-6">
          <h3 className="text-sm font-black text-slate-700 mb-3">📋 Инструкция</h3>
          <ol className="space-y-2 text-sm text-slate-600">
            <li className="flex gap-2">
              <span className="font-bold text-slate-400">1.</span>
              <span>Нажмите кнопку "Запустить проверку"</span>
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-slate-400">2.</span>
              <span>Дождитесь завершения проверки (5-10 секунд)</span>
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-slate-400">3.</span>
              <span>Просмотрите результаты и исправления</span>
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-slate-400">4.</span>
              <span>Если есть ошибки, требующие внимания - исправьте их вручную</span>
            </li>
          </ol>
        </div>
      )}
    </div>
  )
}

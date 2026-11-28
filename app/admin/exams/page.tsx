'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { FlaskConical, RefreshCw, Loader2, Calendar } from 'lucide-react'

interface ExamItem {
  id: string; title: string; examType: string; scheduledAt: string | null;
  durationMinutes: number | null; maxScore: number; passingScore: number | null;
  class: { id: string; name: string; gradeLevel: number };
  subject: string;
  teacher: { id: string; name: string };
  room: { id: string; name: string; code: string } | null;
  term: { id: string; name: string } | null;
  attemptCount: number;
}

const TYPE_LABEL: Record<string, string> = {
  midterm: 'Промежуточный', final: 'Итоговый', quiz: 'Тест', oral: 'Устный', written: 'Письменный',
}

export default function ExamsPage() {
  const [exams, setExams]     = useState<ExamItem[]>([])
  const [loading, setLoading] = useState(true)

  const fetchExams = useCallback(async () => {
    setLoading(true)
    try {
      const res  = await fetch('/api/admin/exams')
      const data = await res.json()
      if (data.success) setExams(data.exams ?? [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchExams() }, [fetchExams])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Экзамены</h1>
          <p className="text-sm text-slate-400 mt-0.5">Всего: <span className="font-semibold text-slate-600">{exams.length}</span></p>
        </div>
        <button onClick={fetchExams}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#7856D9] hover:border-[#7856D9]/30 transition-all">
          <RefreshCw className="w-4 h-4" /> Обновить
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: 'Всего экзаменов',  value: exams.length,                                                 color: '#7856D9', bg: '#F3EFFF' },
          { label: 'Итоговых',         value: exams.filter(e => e.examType === 'final').length,             color: '#ef4444', bg: '#FEF2F2' },
          { label: 'Попыток сдачи',    value: exams.reduce((s, e) => s + e.attemptCount, 0),                color: '#06b6d4', bg: '#ECFEFF' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
              <FlaskConical className="w-4 h-4" style={{ color }} />
            </div>
            <div className="text-2xl font-black text-[#17172F]">{value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading && Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm animate-pulse h-40" />
        ))}
        {!loading && exams.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-16 text-slate-400">
            <FlaskConical className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">Экзамены не найдены</div>
          </div>
        )}
        {!loading && exams.map(e => (
          <div key={e.id} className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm hover:shadow-md hover:border-[#7856D9]/20 transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-black text-[#17172F] truncate">{e.title}</div>
                <div className="text-xs text-slate-400 mt-0.5">{e.subject} · {e.class.name}</div>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-lg flex-shrink-0 ml-2" style={{ background: '#F3EFFF', color: '#7856D9' }}>
                {TYPE_LABEL[e.examType] ?? e.examType}
              </span>
            </div>
            <div className="space-y-1.5 text-xs text-slate-500">
              {e.scheduledAt && (
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(e.scheduledAt).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </div>
              )}
              <div>Макс. балл: <span className="font-semibold">{e.maxScore}</span>{e.passingScore ? ` · Проходной: ${e.passingScore}` : ''}</div>
              {e.durationMinutes && <div>Длительность: <span className="font-semibold">{e.durationMinutes} мин</span></div>}
              {e.room && <div>Аудитория: <span className="font-semibold">{e.room.code}</span></div>}
              <div>Попыток: <span className="font-semibold">{e.attemptCount}</span></div>
            </div>
            <div className="mt-3 pt-3 border-t border-[#F7F8FC] text-xs text-slate-400">
              Учитель: <span className="font-semibold text-slate-600">{e.teacher.name}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { FileText, RefreshCw, Loader2, Calendar, Users } from 'lucide-react'

interface AssignmentItem {
  id: string; title: string; description: string | null; dueAt: string | null;
  maxScore: number | null; isPublished: boolean; createdAt: string;
  class: { id: string; name: string; gradeLevel: number };
  subject: string;
  teacher: { id: string; name: string };
  submissionCount: number;
}

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<AssignmentItem[]>([])
  const [loading, setLoading]         = useState(true)
  const [filterPublished, setFilterPublished] = useState<string>('')

  const fetchAssignments = useCallback(async () => {
    setLoading(true)
    try {
      const res  = await fetch('/api/admin/assignments')
      const data = await res.json()
      if (data.success) setAssignments(data.assignments ?? [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAssignments() }, [fetchAssignments])

  const filtered = assignments.filter(a => {
    if (filterPublished === 'published')   return a.isPublished
    if (filterPublished === 'unpublished') return !a.isPublished
    return true
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Домашние задания</h1>
          <p className="text-sm text-slate-400 mt-0.5">Всего: <span className="font-semibold text-slate-600">{assignments.length}</span></p>
        </div>
        <button onClick={fetchAssignments}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#334155] hover:border-[#334155]/30 transition-all">
          <RefreshCw className="w-4 h-4" /> Обновить
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Всего заданий',   value: assignments.length,                                       color: '#334155', bg: '#F1F5F9' },
          { label: 'Опубликованных', value: assignments.filter(a => a.isPublished).length,              color: '#16a34a', bg: '#ECFDF5' },
          { label: 'Черновиков',     value: assignments.filter(a => !a.isPublished).length,             color: '#94a3b8', bg: '#F7F8FC' },
          { label: 'Сдач (итого)',   value: assignments.reduce((s, a) => s + a.submissionCount, 0),     color: '#06b6d4', bg: '#ECFEFF' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
              <FileText className="w-4 h-4" style={{ color }} />
            </div>
            <div className="text-2xl font-black text-[#17172F]">{value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-2">
        {[['', 'Все'], ['published', 'Опубликованные'], ['unpublished', 'Черновики']].map(([v, l]) => (
          <button key={v} onClick={() => setFilterPublished(v)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${filterPublished === v ? 'bg-[#334155] text-white' : 'bg-white border border-[#EEF0F8] text-slate-500 hover:border-[#334155]/30'}`}>
            {l}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-3">
        {loading && Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-[#EEF0F8] p-5 h-28 animate-pulse" />
        ))}
        {!loading && filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-[#EEF0F8] p-16 text-center text-slate-400">
            <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <div className="text-sm font-semibold">Задания не найдены</div>
          </div>
        )}
        {!loading && filtered.map(a => (
          <div key={a.id} className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm hover:shadow-md hover:border-[#334155]/20 transition-all">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-black text-[#17172F]">{a.title}</span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg ${a.isPublished ? 'bg-[#ECFDF5] text-[#16a34a]' : 'bg-[#F7F8FC] text-slate-400'}`}>
                    {a.isPublished ? 'Опубликовано' : 'Черновик'}
                  </span>
                </div>
                {a.description && <div className="text-xs text-slate-500 mt-1 line-clamp-2">{a.description}</div>}
              </div>
              <div className="flex-shrink-0 text-right">
                {a.maxScore && <div className="text-xs font-semibold text-slate-500">{a.maxScore} балл.</div>}
              </div>
            </div>
            <div className="flex items-center gap-4 mt-3 flex-wrap text-xs text-slate-400">
              <span className="flex items-center gap-1 font-semibold text-[#334155]">{a.subject} · {a.class.name}</span>
              <span>Учитель: {a.teacher.name}</span>
              {a.dueAt && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Срок: {new Date(a.dueAt).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                Сдало: {a.submissionCount}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

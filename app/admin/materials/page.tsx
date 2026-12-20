'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { BookCopy, RefreshCw, Loader2, ExternalLink } from 'lucide-react'

interface MaterialItem {
  id: string; title: string; materialType: string; description: string | null;
  isPublished: boolean; createdAt: string;
  class: { id: string; name: string };
  subject: string; author: string;
}

const TYPE_LABEL: Record<string, string> = {
  file: 'Файл', pdf: 'PDF', video: 'Видео', link: 'Ссылка', presentation: 'Презентация',
  document: 'Документ', image: 'Изображение', audio: 'Аудио', other: 'Другое',
}
const TYPE_COLOR: Record<string, { bg: string; color: string }> = {
  pdf:          { bg: '#FEF2F2', color: '#dc2626' },
  video:        { bg: '#EDE9FE', color: '#475569' },
  link:         { bg: '#ECFEFF', color: '#0891b2' },
  presentation: { bg: '#FFF7ED', color: '#ea580c' },
  document:     { bg: '#EFF6FF', color: '#2563eb' },
}

export default function MaterialsPage() {
  const [materials, setMaterials] = useState<MaterialItem[]>([])
  const [loading, setLoading]     = useState(true)
  const [filterType, setFilterType] = useState('')

  const fetchMaterials = useCallback(async () => {
    setLoading(true)
    try {
      const res  = await fetch('/api/admin/materials')
      const data = await res.json()
      if (data.success) setMaterials(data.materials ?? [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchMaterials() }, [fetchMaterials])

  const types = Array.from(new Set(materials.map(m => m.materialType).filter(Boolean)))
  const filtered = materials.filter(m => !filterType || m.materialType === filterType)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Учебные материалы</h1>
          <p className="text-sm text-slate-400 mt-0.5">Всего: <span className="font-semibold text-slate-600">{materials.length}</span></p>
        </div>
        <button onClick={fetchMaterials}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#334155] hover:border-[#334155]/30 transition-all">
          <RefreshCw className="w-4 h-4" /> Обновить
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Всего материалов',  value: materials.length,                                   color: '#334155', bg: '#F1F5F9' },
          { label: 'Опубликованных',    value: materials.filter(m => m.isPublished).length,         color: '#16a34a', bg: '#ECFDF5' },
          { label: 'Типов файлов',      value: types.length,                                       color: '#06b6d4', bg: '#ECFEFF' },
          { label: 'Черновиков',        value: materials.filter(m => !m.isPublished).length,        color: '#94a3b8', bg: '#F7F8FC' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
              <BookCopy className="w-4 h-4" style={{ color }} />
            </div>
            <div className="text-2xl font-black text-[#17172F]">{value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Type filter */}
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setFilterType('')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${!filterType ? 'bg-[#334155] text-white' : 'bg-white border border-[#EEF0F8] text-slate-500 hover:border-[#334155]/30'}`}>
          Все
        </button>
        {types.map(t => {
          const c = TYPE_COLOR[t] ?? { bg: '#F7F8FC', color: '#64748b' }
          return (
            <button key={t} onClick={() => setFilterType(filterType === t ? '' : t)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${filterType === t ? 'border-transparent' : 'border-[#EEF0F8] bg-white text-slate-500 hover:border-[#334155]/30'}`}
              style={filterType === t ? { background: c.bg, color: c.color } : {}}>
              {TYPE_LABEL[t] ?? t}
            </button>
          )
        })}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading && Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-[#EEF0F8] p-5 h-32 animate-pulse" />
        ))}
        {!loading && filtered.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-16 text-slate-400">
            <BookCopy className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">Материалы не найдены</div>
          </div>
        )}
        {!loading && filtered.map(m => {
          const tc = TYPE_COLOR[m.materialType] ?? { bg: '#F7F8FC', color: '#64748b' }
          return (
            <div key={m.id}
              className={`bg-white rounded-2xl border p-4 shadow-sm transition-all hover:shadow-md ${m.isPublished ? 'border-[#EEF0F8] hover:border-[#334155]/20' : 'border-dashed border-slate-200 opacity-70'}`}>
              <div className="flex items-start gap-3 mb-3">
                <span className="text-xs font-bold px-2 py-1 rounded-lg flex-shrink-0" style={{ background: tc.bg, color: tc.color }}>
                  {TYPE_LABEL[m.materialType] ?? m.materialType}
                </span>
                <span className={`text-xs font-semibold ml-auto px-2 py-1 rounded-lg ${m.isPublished ? 'bg-[#ECFDF5] text-[#16a34a]' : 'bg-[#F7F8FC] text-slate-400'}`}>
                  {m.isPublished ? 'Опубликован' : 'Черновик'}
                </span>
              </div>
              <div className="text-sm font-black text-[#17172F] mb-1 line-clamp-2">{m.title}</div>
              {m.description && <div className="text-xs text-slate-400 line-clamp-2 mb-2">{m.description}</div>}
              <div className="text-xs text-slate-400 mt-auto">
                <span className="text-[#334155] font-semibold">{m.subject}</span> · {m.class.name}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">Автор: {m.author}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

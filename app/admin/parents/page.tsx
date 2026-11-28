'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { Users, Search, RefreshCw, Loader2, Phone, Mail, ChevronDown, GraduationCap } from 'lucide-react'

interface Child { id: string; name: string; studentCode: string; grade: string; relationshipType: string }
interface Parent {
  id: string; name: string; phone: string; email: string;
  workplace: string; createdAt: string; children: Child[]
}

const COLORS = ['#7856D9','#06b6d4','#10b981','#f59e0b','#ec4899','#3b82f6']
function avatarColor(name: string) { return COLORS[(name.charCodeAt(0) + (name.charCodeAt(1) || 0)) % COLORS.length] }
function initials(name: string) { return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase() }

export default function ParentsPage() {
  const [parents, setParents] = useState<Parent[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState<string | null>(null)

  const fetchParents = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      const res = await fetch(`/api/admin/parents?${params}`)
      const data = await res.json()
      if (data.success) setParents(data.parents ?? [])
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => { fetchParents() }, [fetchParents])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Родители</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Всего: <span className="font-semibold text-slate-600">{parents.length}</span>
          </p>
        </div>
        <button onClick={fetchParents}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#7856D9] hover:border-[#7856D9]/30 transition-all">
          <RefreshCw className="w-4 h-4" /> Обновить
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: 'Всего родителей',   value: parents.length,                                     color: '#7856D9', bg: '#F3EFFF' },
          { label: 'С детьми',          value: parents.filter(p => p.children.length > 0).length,  color: '#10b981', bg: '#ECFDF5' },
          { label: 'С телефоном',       value: parents.filter(p => p.phone).length,                 color: '#06b6d4', bg: '#ECFEFF' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
              <Users className="w-4 h-4" style={{ color }} />
            </div>
            <div className="text-2xl font-black text-[#17172F]">{value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && fetchParents()}
              placeholder="Поиск по имени, телефону, email..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 placeholder:text-slate-400 outline-none focus:border-[#7856D9]/40 transition-colors" />
          </div>
          <button onClick={fetchParents}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#7856D9] text-white hover:bg-[#6a4cc7] transition-colors">
            Найти
          </button>
        </div>
      </div>

      {/* List */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-hidden">
        {loading && (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" /><span className="text-sm">Загрузка...</span>
          </div>
        )}
        {!loading && parents.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Users className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">Родители не найдены</div>
          </div>
        )}
        {!loading && parents.map((p) => (
          <div key={p.id} className="border-b border-[#F7F8FC] last:border-0">
            <div
              className="flex items-center justify-between px-6 py-4 hover:bg-[#F9F9FF] transition-colors cursor-pointer"
              onClick={() => setExpanded(expanded === p.id ? null : p.id)}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black text-white flex-shrink-0"
                  style={{ background: avatarColor(p.name) }}>
                  {initials(p.name)}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#17172F] truncate">{p.name}</div>
                  <div className="flex items-center gap-3 mt-0.5">
                    {p.phone && <span className="flex items-center gap-1 text-xs text-slate-400"><Phone className="w-3 h-3" />{p.phone}</span>}
                    {p.email && <span className="flex items-center gap-1 text-xs text-slate-400"><Mail className="w-3 h-3" />{p.email}</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                {p.children.length > 0 && (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg" style={{ background: '#F3EFFF', color: '#7856D9' }}>
                    {p.children.length} {p.children.length === 1 ? 'ребёнок' : p.children.length < 5 ? 'детей' : 'детей'}
                  </span>
                )}
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${expanded === p.id ? 'rotate-180' : ''}`} />
              </div>
            </div>
            {expanded === p.id && (
              <div className="px-6 pb-4 bg-[#FAFAFE]">
                <div className="pl-12 space-y-2">
                  {p.workplace && <p className="text-xs text-slate-500">Место работы: <span className="font-semibold">{p.workplace}</span></p>}
                  {p.children.length > 0 ? (
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Дети</p>
                      <div className="space-y-1.5">
                        {p.children.map(c => (
                          <div key={c.id} className="flex items-center gap-3 p-2 rounded-xl bg-white border border-[#EEF0F8]">
                            <GraduationCap className="w-4 h-4 text-[#7856D9] flex-shrink-0" />
                            <span className="text-sm font-semibold text-[#17172F]">{c.name}</span>
                            {c.grade && <span className="text-xs px-2 py-0.5 rounded-lg font-bold" style={{ background: '#F3EFFF', color: '#7856D9' }}>{c.grade} кл.</span>}
                            {c.studentCode && <span className="text-xs font-mono text-slate-400">#{c.studentCode}</span>}
                            <span className="text-xs text-slate-400 ml-auto">{c.relationshipType}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">Дети не привязаны</p>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
        {!loading && parents.length > 0 && (
          <div className="px-6 py-3 bg-[#F7F8FC] border-t border-[#EEF0F8]">
            <span className="text-xs text-slate-400">Всего родителей: {parents.length}</span>
          </div>
        )}
      </div>
    </div>
  )
}

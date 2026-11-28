'use client'

import React, { useEffect, useState } from 'react'
import { ShieldCheck, Loader2, Users } from 'lucide-react'

interface Role { id: string; code: string; name: unknown; isSystem: boolean; _count: { userRoles: number } }

export default function RolesPage() {
  const [roles, setRoles]     = useState<Role[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/roles').then(r => r.json()).then(d => {
      if (d.success) setRoles(d.roles ?? [])
    }).finally(() => setLoading(false))
  }, [])

  const ROLE_COLOR: Record<string, { bg: string; color: string }> = {
    admin:    { bg: '#FEF2F2', color: '#dc2626' },
    teacher:  { bg: '#EFF6FF', color: '#2563eb' },
    student:  { bg: '#F3EFFF', color: '#7856D9' },
    parent:   { bg: '#FDF2F8', color: '#db2777' },
    guest:    { bg: '#F7F8FC', color: '#94a3b8' },
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black text-[#17172F]">Роли и права</h1>
        <p className="text-sm text-slate-400 mt-0.5">Управление ролями пользователей</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin mr-2" /> Загрузка...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {roles.map(r => {
              const name = typeof r.name === 'object' ? ((r.name as Record<string, string>).ru ?? r.code) : String(r.name)
              const sc = ROLE_COLOR[r.code] ?? { bg: '#F7F8FC', color: '#64748b' }
              return (
                <div key={r.id}
                  className={`bg-white rounded-2xl border p-5 shadow-sm hover:shadow-md transition-all ${r.isSystem ? 'border-[#EEF0F8]' : 'border-[#EEF0F8]'}`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: sc.bg }}>
                      <ShieldCheck className="w-5 h-5" style={{ color: sc.color }} />
                    </div>
                    {r.isSystem && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-lg bg-[#F7F8FC] text-slate-400">Системная</span>
                    )}
                  </div>
                  <div className="text-base font-black text-[#17172F]">{name}</div>
                  <div className="text-xs text-slate-400 mt-0.5 font-mono">{r.code}</div>
                  <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-[#F7F8FC]">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-xs text-slate-500 font-semibold">{r._count.userRoles} пользователей</span>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Permission info */}
          <div className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm">
            <h2 className="text-sm font-black text-[#17172F] mb-3">Описание ролей</h2>
            <div className="space-y-2 text-sm text-slate-600">
              {[
                { code: 'student', label: '👦 Ученик',     desc: 'Просмотр расписания, оценок, материалов. Сдача заданий.' },
                { code: 'teacher', label: '👩‍🏫 Учитель',    desc: 'Выставление оценок, создание заданий и материалов, отметка посещаемости.' },
                { code: 'parent',  label: '👨‍👩‍👦 Родитель',  desc: 'Просмотр успеваемости и посещаемости ребёнка. Оплата.' },
                { code: 'guest',   label: '👤 Гость',      desc: 'Только просмотр публичной информации о школе.' },
              ].map(({ code, label, desc }) => (
                <div key={code} className="flex items-start gap-3 p-3 rounded-xl bg-[#F7F8FC]">
                  <span className="font-bold w-28 flex-shrink-0">{label}</span>
                  <span className="text-slate-400">{desc}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

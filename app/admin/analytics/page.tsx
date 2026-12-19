'use client'

import React, { useEffect, useState } from 'react'
import { PieChart, Loader2, Users, BookOpen, Building2, CreditCard, TrendingUp } from 'lucide-react'

interface AnalyticsData {
  participants: { students: number; teachers: number; employees: number; parents: number };
  academic: { classes: number; subjects: number; currentYear: string };
  finance: { revenueTotal: number };
  attendance: Record<string, number>;
}

export default function AnalyticsPage() {
  const [data, setData]       = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/analytics').then(r => r.json()).then(d => {
      if (d.success) setData(d.stats)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center py-24 text-slate-400">
      <Loader2 className="w-5 h-5 animate-spin mr-2" /> Загрузка аналитики...
    </div>
  )

  if (!data) return null

  const attendanceTotal = Object.values(data.attendance).reduce((s, v) => s + v, 0)
  const presentPct = attendanceTotal ? Math.round(((data.attendance.present ?? 0) / attendanceTotal) * 100) : 0

  const bigCards = [
    { label: 'Учеников',      value: data.participants.students,   icon: Users,     color: '#334155', bg: '#F1F5F9' },
    { label: 'Учителей',      value: data.participants.teachers,   icon: BookOpen,  color: '#06b6d4', bg: '#ECFEFF' },
    { label: 'Классов',       value: data.academic.classes,        icon: Building2, color: '#10b981', bg: '#ECFDF5' },
    { label: 'Предметов',     value: data.academic.subjects,       icon: BookOpen,  color: '#f59e0b', bg: '#FFFBEB' },
    { label: 'Сотрудников',   value: data.participants.employees,  icon: Users,     color: '#3b82f6', bg: '#EFF6FF' },
    { label: 'Родителей',     value: data.participants.parents,    icon: Users,     color: '#ec4899', bg: '#FDF2F8' },
    { label: 'Доход (сом)',   value: data.finance.revenueTotal.toLocaleString('ru-RU'), icon: CreditCard, color: '#16a34a', bg: '#ECFDF5' },
    { label: '% посещаемости', value: `${presentPct}%`,            icon: TrendingUp, color: '#334155', bg: '#F1F5F9' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black text-[#17172F]">Аналитика</h1>
        <p className="text-sm text-slate-400 mt-0.5">Текущий год: <span className="font-semibold text-[#334155]">{data.academic.currentYear}</span></p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {bigCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm hover:shadow-md transition-all">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
              <Icon className="w-5 h-5" style={{ color }} />
            </div>
            <div className="text-xl sm:text-2xl font-black text-[#17172F]">{value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Attendance breakdown */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm">
        <h2 className="text-sm font-black text-[#17172F] mb-4">Посещаемость (всего записей)</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { key: 'present',  label: 'Присутствовали', color: '#16a34a', bg: '#ECFDF5' },
            { key: 'absent',   label: 'Отсутствовали',  color: '#ef4444', bg: '#FEF2F2' },
            { key: 'late',     label: 'Опоздали',       color: '#d97706', bg: '#FFFBEB' },
            { key: 'excused',  label: 'Уваж. причина',  color: '#3b82f6', bg: '#EFF6FF' },
          ].map(({ key, label, color, bg }) => (
            <div key={key} className="p-3 rounded-xl" style={{ background: bg }}>
              <div className="text-xl font-black" style={{ color }}>{data.attendance[key] ?? 0}</div>
              <div className="text-xs mt-0.5" style={{ color }}>{label}</div>
              {attendanceTotal > 0 && (
                <div className="text-xs mt-0.5 opacity-60" style={{ color }}>
                  {Math.round(((data.attendance[key] ?? 0) / attendanceTotal) * 100)}%
                </div>
              )}
            </div>
          ))}
        </div>
        {attendanceTotal > 0 && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>Общий показатель посещаемости</span>
              <span className="font-semibold text-[#16a34a]">{presentPct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-[#EEF0F8] overflow-hidden">
              <div className="h-full rounded-full bg-[#16a34a]" style={{ width: `${presentPct}%` }} />
            </div>
          </div>
        )}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          { href: '/admin/reports', label: 'Подробные отчёты', desc: 'PDF-отчёты по успеваемости и посещаемости', icon: PieChart },
          { href: '/admin/grades',  label: 'Журнал оценок',    desc: 'Все оценки по предметам и классам',          icon: TrendingUp },
        ].map(({ href, label, desc, icon: Icon }) => (
          <a key={href} href={href}
            className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm hover:shadow-md hover:border-[#334155]/20 transition-all flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#F1F5F9] flex items-center justify-center">
              <Icon className="w-5 h-5 text-[#334155]" />
            </div>
            <div>
              <div className="text-sm font-black text-[#17172F]">{label}</div>
              <div className="text-xs text-slate-400 mt-0.5">{desc}</div>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}

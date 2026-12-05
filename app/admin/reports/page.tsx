'use client'

import React from 'react'
import { FileBarChart2, Download, Users, BarChart3, ClipboardList, CreditCard } from 'lucide-react'

const REPORTS = [
  { id: 'students',    label: 'Список учеников',       desc: 'Полный реестр учеников с классами и кодами',   icon: Users,          color: '#334155', bg: '#F1F5F9',  href: '/api/admin/students?format=csv' },
  { id: 'grades',      label: 'Успеваемость',           desc: 'Оценки по всем предметам и четвертям',          icon: BarChart3,       color: '#06b6d4', bg: '#ECFEFF',  href: '/api/admin/grades?format=csv' },
  { id: 'attendance',  label: 'Посещаемость',           desc: 'Статистика явки по классам и датам',            icon: ClipboardList,   color: '#10b981', bg: '#ECFDF5',  href: '/api/admin/attendance?format=csv' },
  { id: 'payments',    label: 'Финансы',                desc: 'Все платежи и доходы',                          icon: CreditCard,      color: '#d97706', bg: '#FFFBEB',  href: '/api/admin/payments?format=csv' },
  { id: 'teachers',    label: 'Педагогический состав',  desc: 'Список учителей с предметами и категориями',    icon: Users,           color: '#3b82f6', bg: '#EFF6FF',  href: '/api/admin/teachers?format=csv' },
]

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black text-[#17172F]">Отчёты</h1>
        <p className="text-sm text-slate-400 mt-0.5">Экспорт данных из системы</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {REPORTS.map(r => (
          <div key={r.id}
            className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm hover:shadow-md hover:border-[#334155]/20 transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: r.bg }}>
                <r.icon className="w-5 h-5" style={{ color: r.color }} />
              </div>
            </div>
            <div className="text-sm font-black text-[#17172F] mb-1">{r.label}</div>
            <div className="text-xs text-slate-400 mb-4">{r.desc}</div>
            <a href={r.href}
              className="flex items-center justify-center gap-2 w-full py-2 rounded-xl text-sm font-semibold transition-colors"
              style={{ background: r.bg, color: r.color }}>
              <Download className="w-4 h-4" /> Экспорт CSV
            </a>
          </div>
        ))}

        {/* Placeholder for more */}
        <div className="bg-white rounded-2xl border border-dashed border-[#EEF0F8] p-5 flex flex-col items-center justify-center text-slate-300 hover:border-[#334155]/30 transition-colors min-h-[160px]">
          <FileBarChart2 className="w-8 h-8 mb-2" />
          <div className="text-xs font-semibold">Дополнительные отчёты</div>
          <div className="text-xs mt-0.5">В разработке</div>
        </div>
      </div>
    </div>
  )
}

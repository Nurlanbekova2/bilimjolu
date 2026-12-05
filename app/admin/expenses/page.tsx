'use client'

import React from 'react'
import { Receipt, Plus, AlertCircle } from 'lucide-react'

export default function ExpensesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Расходы</h1>
          <p className="text-sm text-slate-400 mt-0.5">Управление расходами школы</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-[#334155] text-white hover:bg-[#6a4cc7] transition-all">
          <Plus className="w-4 h-4" /> Добавить расход
        </button>
      </div>

      {/* Stats placeholder */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: 'Итого расходов', value: '0 сом',  color: '#ef4444', bg: '#FEF2F2' },
          { label: 'В этом месяце',  value: '0 сом',  color: '#d97706', bg: '#FFFBEB' },
          { label: 'Категорий',      value: '0',      color: '#334155', bg: '#F1F5F9' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
              <Receipt className="w-4 h-4" style={{ color }} />
            </div>
            <div className="text-2xl font-black text-[#17172F]">{value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-12 text-center shadow-sm">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: '#FEF2F2' }}>
          <AlertCircle className="w-7 h-7" style={{ color: '#ef4444' }} />
        </div>
        <h2 className="text-base font-black text-[#17172F] mb-2">Модуль расходов</h2>
        <p className="text-sm text-slate-400 max-w-sm mx-auto">
          Данный раздел позволит записывать расходы школы по категориям: зарплата, коммунальные, учебные материалы и др.
          Функционал в разработке.
        </p>
      </div>
    </div>
  )
}

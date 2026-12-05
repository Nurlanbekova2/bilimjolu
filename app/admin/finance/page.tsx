'use client'

import React, { useEffect, useState } from 'react'
import { CreditCard, Loader2, TrendingUp, Users, AlertCircle } from 'lucide-react'
import Link from 'next/link'

interface Stats {
  totalRevenue: number; completed: number; pending: number; failed: number;
}

export default function FinancePage() {
  const [stats, setStats]   = useState<Stats>({ totalRevenue: 0, completed: 0, pending: 0, failed: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/payments').then(r => r.json()).then(d => {
      if (d.success) setStats(d.stats)
    }).finally(() => setLoading(false))
  }, [])

  const cards = [
    { label: 'Общий доход',     value: `${stats.totalRevenue.toLocaleString('ru-RU')} сом`, color: '#16a34a', bg: '#ECFDF5', icon: TrendingUp },
    { label: 'Успешных платежей', value: stats.completed,                                   color: '#334155', bg: '#F1F5F9', icon: CreditCard },
    { label: 'Ожидающих',        value: stats.pending,                                      color: '#d97706', bg: '#FFFBEB', icon: AlertCircle },
    { label: 'Неудачных',        value: stats.failed,                                       color: '#ef4444', bg: '#FEF2F2', icon: Users },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black text-[#17172F]">Финансы</h1>
        <p className="text-sm text-slate-400 mt-0.5">Общий финансовый обзор</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin mr-2" /> Загрузка...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {cards.map(({ label, value, color, bg, icon: Icon }) => (
              <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
                  <Icon className="w-4 h-4" style={{ color }} />
                </div>
                <div className="text-2xl font-black text-[#17172F]">{value}</div>
                <div className="text-xs text-slate-400 mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { href: '/admin/payments', label: 'Платежи', desc: 'Все входящие платежи', icon: CreditCard, color: '#334155' },
              { href: '/admin/expenses', label: 'Расходы', desc: 'Расходы школы',         icon: TrendingUp, color: '#ef4444' },
            ].map(({ href, label, desc, icon: Icon, color }) => (
              <Link key={href} href={href}
                className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm hover:shadow-md hover:border-[#334155]/20 transition-all flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: '#F1F5F9' }}>
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
                <div>
                  <div className="text-sm font-black text-[#17172F]">{label}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

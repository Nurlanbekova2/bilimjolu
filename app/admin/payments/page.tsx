'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { Banknote, RefreshCw, Loader2, ChevronDown } from 'lucide-react'

interface PaymentItem {
  id: string; amount: number; currency: string; status: string;
  paymentMethod: string; paidAt: string; externalTxId: string | null;
  student: { id: string; name: string; studentCode: string } | null;
  invoice: { id: string; total: number; dueDate: string; invoiceNumber: string } | null;
}

const STATUS_STYLE: Record<string, { label: string; bg: string; color: string }> = {
  completed: { label: 'Выполнен',  bg: '#ECFDF5', color: '#16a34a' },
  pending:   { label: 'Ожидает',   bg: '#FFFBEB', color: '#d97706' },
  failed:    { label: 'Ошибка',    bg: '#FEF2F2', color: '#ef4444' },
  refunded:  { label: 'Возврат',   bg: '#F1F5F9', color: '#334155' },
}

const METHOD_LABEL: Record<string, string> = {
  card: 'Карта', cash: 'Наличные', transfer: 'Перевод', finik: 'Finik',
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<PaymentItem[]>([])
  const [loading, setLoading]   = useState(true)
  const [filterStatus, setFilterStatus] = useState('')
  const [stats, setStats]       = useState({ totalRevenue: 0, completed: 0, pending: 0, failed: 0 })

  const fetchPayments = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filterStatus) params.set('status', filterStatus)
      const res  = await fetch(`/api/admin/payments?${params}`)
      const data = await res.json()
      if (data.success) {
        setPayments(data.payments ?? [])
        setStats(data.stats ?? { totalRevenue: 0, completed: 0, pending: 0, failed: 0 })
      }
    } finally {
      setLoading(false)
    }
  }, [filterStatus])

  useEffect(() => { fetchPayments() }, [fetchPayments])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Платежи</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Доход: <span className="font-semibold text-[#16a34a]">{stats.totalRevenue.toLocaleString('ru-RU')} сом</span>
          </p>
        </div>
        <button onClick={fetchPayments}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#334155] hover:border-[#334155]/30 transition-all">
          <RefreshCw className="w-4 h-4" /> Обновить
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Доход (сом)',   value: stats.totalRevenue.toLocaleString('ru-RU'), color: '#16a34a', bg: '#ECFDF5' },
          { label: 'Успешных',      value: stats.completed,                            color: '#334155', bg: '#F1F5F9' },
          { label: 'Ожидают',       value: stats.pending,                              color: '#d97706', bg: '#FFFBEB' },
          { label: 'Ошибки',        value: stats.failed,                               color: '#ef4444', bg: '#FEF2F2' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
              <Banknote className="w-4 h-4" style={{ color }} />
            </div>
            <div className="text-xl sm:text-2xl font-black text-[#17172F]">{value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm flex gap-3">
        <div className="relative">
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            className="w-full sm:w-auto appearance-none pl-4 pr-8 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40 min-w-[160px]">
            <option value="">Все статусы</option>
            {Object.entries(STATUS_STYLE).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-x-auto">
        <div className="grid min-w-[780px] grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 px-6 py-3 border-b border-[#EEF0F8] bg-[#F7F8FC]">
          {['Ученик', 'Сумма', 'Метод', 'Дата', 'Статус'].map(h => (
            <div key={h} className="text-xs font-bold text-slate-400 uppercase tracking-wide">{h}</div>
          ))}
        </div>
        {loading && (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" /><span className="text-sm">Загрузка...</span>
          </div>
        )}
        {!loading && payments.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Banknote className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">Платежи не найдены</div>
          </div>
        )}
        {!loading && payments.map(p => {
          const st = STATUS_STYLE[p.status] ?? STATUS_STYLE.pending
          return (
            <div key={p.id}
              className="grid min-w-[780px] grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 px-6 py-4 border-b border-[#F7F8FC] last:border-0 hover:bg-[#F9F9FF] transition-colors">
              <div className="flex flex-col justify-center min-w-0">
                <div className="text-sm font-semibold text-[#17172F] truncate">{p.student?.name ?? '—'}</div>
                {p.student?.studentCode && <div className="text-xs text-slate-400 font-mono">{p.student.studentCode}</div>}
              </div>
              <div className="flex items-center text-sm font-black text-[#17172F]">
                {p.amount.toLocaleString('ru-RU')} <span className="text-xs text-slate-400 ml-1">{p.currency}</span>
              </div>
              <div className="flex items-center text-sm text-slate-500">
                {METHOD_LABEL[p.paymentMethod] ?? p.paymentMethod}
              </div>
              <div className="flex items-center text-xs text-slate-400">
                {new Date(p.paidAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
              <div className="flex items-center">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg" style={{ background: st.bg, color: st.color }}>
                  {st.label}
                </span>
              </div>
            </div>
          )
        })}
        {!loading && payments.length > 0 && (
          <div className="px-6 py-3 bg-[#F7F8FC] border-t border-[#EEF0F8]">
            <span className="text-xs text-slate-400">Всего: {payments.length} платежей</span>
          </div>
        )}
      </div>
    </div>
  )
}

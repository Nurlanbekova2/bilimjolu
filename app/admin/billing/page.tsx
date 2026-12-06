'use client'

import React, { useEffect, useState } from 'react'
import {
  DollarSign, Users, FileText, Send, Loader2, Search, 
  ChevronDown, Plus, X, CheckCircle, AlertTriangle, Clock
} from 'lucide-react'

// ============================================================================
// ТИПЫ
// ============================================================================

interface Student {
  id: string
  name: string
  studentCode: string
  class: { id: string; name: string } | null
  parent?: { name: string; phone: string; email: string }
}

interface Invoice {
  id: string
  studentId: string
  studentName: string
  amount: number
  description: string
  dueDate: string
  status: 'pending' | 'paid' | 'overdue' | 'cancelled'
  createdAt: string
  paidAt?: string
}

// ============================================================================
// КОНСТАНТЫ
// ============================================================================

const inputCls = 'w-full px-3 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40'
const btnPrimaryCls = 'px-4 py-2.5 rounded-xl font-bold text-sm bg-gradient-to-r from-[#334155] to-[#1e293b] text-white hover:from-[#1e293b] hover:to-[#0f172a] transition-all disabled:opacity-50'

// ============================================================================
// ГЛАВНЫЙ КОМПОНЕНТ
// ============================================================================

export default function BillingPage() {
  const [activeTab, setActiveTab] = useState<'create' | 'list'>('create')

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div>
        <h1 className="text-xl font-black text-[#17172F]">Выставление счетов</h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Создание счетов на оплату обучения и контроль задолженностей
        </p>
      </div>

      {/* Вкладки */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm p-1.5 inline-flex gap-1">
        <button
          onClick={() => setActiveTab('create')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'create'
              ? 'bg-[#334155] text-white'
              : 'text-slate-500 hover:text-[#334155] hover:bg-[#F7F8FC]'
          }`}
        >
          <Plus className="w-4 h-4" />
          Создать счет
        </button>
        <button
          onClick={() => setActiveTab('list')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'list'
              ? 'bg-[#334155] text-white'
              : 'text-slate-500 hover:text-[#334155] hover:bg-[#F7F8FC]'
          }`}
        >
          <FileText className="w-4 h-4" />
          Список счетов
        </button>
      </div>

      {/* Контент */}
      {activeTab === 'create' && <CreateInvoiceTab />}
      {activeTab === 'list' && <InvoiceListTab />}
    </div>
  )
}

// ============================================================================
// ВКЛАДКА: СОЗДАНИЕ СЧЕТА
// ============================================================================

function CreateInvoiceTab() {
  const [students, setStudents] = useState<Student[]>([])
  const [classes, setClasses] = useState<{ id: string; name: string }[]>([])
  const [selectedClass, setSelectedClass] = useState('')
  const [selectedStudents, setSelectedStudents] = useState<string[]>([])
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('Оплата за обучение')
  const [dueDate, setDueDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/admin/classes').then(r => r.json()).then(d => setClasses(d.classes ?? []))
  }, [])

  async function loadClassStudents(classId: string) {
    if (!classId) {
      setStudents([])
      return
    }
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/students?classId=${classId}`)
      const data = await res.json()
      if (data.success) {
        setStudents(data.students || [])
      }
    } finally {
      setLoading(false)
    }
  }

  function toggleStudent(studentId: string) {
    setSelectedStudents(prev =>
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    )
  }

  function selectAll() {
    const filtered = students.filter(s =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.studentCode?.toLowerCase().includes(search.toLowerCase())
    )
    setSelectedStudents(filtered.map(s => s.id))
  }

  function deselectAll() {
    setSelectedStudents([])
  }

  async function createInvoices() {
    if (selectedStudents.length === 0) {
      alert('Выберите хотя бы одного ученика')
      return
    }
    if (!amount || parseFloat(amount) <= 0) {
      alert('Укажите корректную сумму')
      return
    }
    if (!description) {
      alert('Укажите описание')
      return
    }
    if (!dueDate) {
      alert('Укажите срок оплаты')
      return
    }

    setCreating(true)
    try {
      const res = await fetch('/api/admin/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentIds: selectedStudents,
          amount: parseFloat(amount),
          description,
          dueDate,
        }),
      })
      const data = await res.json()
      if (data.success) {
        alert(`✅ Создано счетов: ${data.created}`)
        setSelectedStudents([])
        setAmount('')
        setDescription('Оплата за обучение')
        setDueDate('')
      } else {
        alert('❌ Ошибка: ' + data.message)
      }
    } finally {
      setCreating(false)
    }
  }

  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.studentCode?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Статистика */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-semibold">Выбрано учеников</div>
              <div className="text-xl font-black text-[#17172F]">{selectedStudents.length}</div>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border border-green-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-500 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-semibold">Общая сумма</div>
              <div className="text-xl font-black text-[#17172F]">
                {selectedStudents.length && amount ? (selectedStudents.length * parseFloat(amount || '0')).toLocaleString('ru-RU') : '0'} сом
              </div>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl border border-amber-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-semibold">Будет создано счетов</div>
              <div className="text-xl font-black text-[#17172F]">{selectedStudents.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Форма */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-6 shadow-sm space-y-4">
        <h3 className="text-base font-black text-[#17172F] mb-4">Параметры счета</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Сумма (сом)</label>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="Например: 15000"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Срок оплаты</label>
            <input
              type="date"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Описание</label>
          <input
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Например: Оплата за обучение - январь 2027"
            className={inputCls}
          />
        </div>
      </div>

      {/* Выбор класса */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-6 shadow-sm space-y-4">
        <h3 className="text-base font-black text-[#17172F]">Выбор учеников</h3>
        
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Класс</label>
          <div className="relative">
            <select
              value={selectedClass}
              onChange={e => {
                setSelectedClass(e.target.value)
                loadClassStudents(e.target.value)
                setSelectedStudents([])
              }}
              className={inputCls}
            >
              <option value="">Выберите класс</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {selectedClass && (
          <>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Поиск ученика..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40"
              />
            </div>

            <div className="flex gap-2">
              <button onClick={selectAll} className="text-sm text-blue-600 hover:text-blue-700 font-semibold">
                Выбрать всех
              </button>
              <button onClick={deselectAll} className="text-sm text-slate-500 hover:text-slate-700 font-semibold">
                Снять выделение
              </button>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-8 gap-3 text-slate-400">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-sm">Загрузка...</span>
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">
                Ученики не найдены
              </div>
            ) : (
              <div className="max-h-96 overflow-y-auto space-y-2">
                {filteredStudents.map(student => (
                  <label
                    key={student.id}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#F7F8FC] cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={selectedStudents.includes(student.id)}
                      onChange={() => toggleStudent(student.id)}
                      className="w-4 h-4 rounded border-slate-300"
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-sm text-[#17172F]">{student.name}</div>
                      <div className="text-xs text-slate-400">{student.studentCode} • {student.class?.name}</div>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Кнопка создания */}
      <button
        onClick={createInvoices}
        disabled={selectedStudents.length === 0 || creating}
        className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold py-4 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
      >
        {creating ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Создание счетов...
          </>
        ) : (
          <>
            <Send className="w-5 h-5" />
            Создать {selectedStudents.length} {selectedStudents.length === 1 ? 'счет' : 'счетов'}
          </>
        )}
      </button>
    </div>
  )
}

// ============================================================================
// ВКЛАДКА: СПИСОК СЧЕТОВ
// ============================================================================

function InvoiceListTab() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<string>('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchInvoices()
  }, [filterStatus])

  async function fetchInvoices() {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filterStatus) params.set('status', filterStatus)
      const res = await fetch(`/api/admin/invoices?${params}`)
      const data = await res.json()
      if (data.success) {
        setInvoices(data.invoices || [])
      }
    } finally {
      setLoading(false)
    }
  }

  async function markAsPaid(invoiceId: string) {
    if (!confirm('Отметить счет как оплаченный?')) return
    
    const res = await fetch(`/api/admin/invoices/${invoiceId}/pay`, {
      method: 'POST',
    })
    const data = await res.json()
    if (data.success) {
      alert('✅ Счет отмечен как оплаченный')
      fetchInvoices()
    } else {
      alert('❌ Ошибка: ' + data.message)
    }
  }

  async function cancelInvoice(invoiceId: string) {
    if (!confirm('Отменить счет?')) return
    
    const res = await fetch(`/api/admin/invoices/${invoiceId}/cancel`, {
      method: 'POST',
    })
    const data = await res.json()
    if (data.success) {
      alert('✅ Счет отменен')
      fetchInvoices()
    } else {
      alert('❌ Ошибка: ' + data.message)
    }
  }

  const filtered = invoices.filter(inv =>
    inv.studentName.toLowerCase().includes(search.toLowerCase())
  )

  const stats = {
    total: filtered.reduce((sum, inv) => sum + inv.amount, 0),
    paid: filtered.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.amount, 0),
    pending: filtered.filter(inv => inv.status === 'pending').reduce((sum, inv) => sum + inv.amount, 0),
    overdue: filtered.filter(inv => inv.status === 'overdue').reduce((sum, inv) => sum + inv.amount, 0),
  }

  return (
    <div className="space-y-6">
      {/* Статистика */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard label="Всего" value={`${stats.total.toLocaleString('ru-RU')} сом`} color="#334155" bg="#F1F5F9" icon={DollarSign} />
        <StatCard label="Оплачено" value={`${stats.paid.toLocaleString('ru-RU')} сом`} color="#16a34a" bg="#F0FDF4" icon={CheckCircle} />
        <StatCard label="Ожидает оплаты" value={`${stats.pending.toLocaleString('ru-RU')} сом`} color="#f59e0b" bg="#FFFBEB" icon={Clock} />
        <StatCard label="Просрочено" value={`${stats.overdue.toLocaleString('ru-RU')} сом`} color="#ef4444" bg="#FEF2F2" icon={AlertTriangle} />
      </div>

      {/* Фильтры */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Поиск ученика..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40"
            />
          </div>
          <div className="relative">
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="appearance-none pl-4 pr-8 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40 min-w-[150px]"
            >
              <option value="">Все статусы</option>
              <option value="pending">Ожидает оплаты</option>
              <option value="paid">Оплачено</option>
              <option value="overdue">Просрочено</option>
              <option value="cancelled">Отменено</option>
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Таблица */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">Загрузка...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <FileText className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">Счета не найдены</div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#F7F8FC] border-b border-[#EEF0F8]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wide">Ученик</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wide">Описание</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wide">Сумма</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wide">Срок оплаты</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wide">Статус</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wide">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF0F8]">
                {filtered.map(invoice => (
                  <tr key={invoice.id} className="hover:bg-[#F7F8FC] transition-colors">
                    <td className="px-6 py-4 text-sm font-semibold text-[#17172F]">{invoice.studentName}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{invoice.description}</td>
                    <td className="px-6 py-4 text-sm font-bold text-[#17172F]">{invoice.amount.toLocaleString('ru-RU')} сом</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{new Date(invoice.dueDate).toLocaleDateString('ru-RU')}</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={invoice.status} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {invoice.status === 'pending' && (
                          <button
                            onClick={() => markAsPaid(invoice.id)}
                            className="text-xs font-semibold text-green-600 hover:text-green-700"
                          >
                            Оплачено
                          </button>
                        )}
                        {invoice.status !== 'cancelled' && invoice.status !== 'paid' && (
                          <button
                            onClick={() => cancelInvoice(invoice.id)}
                            className="text-xs font-semibold text-red-600 hover:text-red-700"
                          >
                            Отменить
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================================
// ВСПОМОГАТЕЛЬНЫЕ КОМПОНЕНТЫ
// ============================================================================

function StatCard({ label, value, color, bg, icon: Icon }: {
  label: string; value: string | number; color: string; bg: string; icon: React.ElementType
}) {
  return (
    <div className="rounded-2xl border p-4" style={{ background: bg, borderColor: `${color}20` }}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: color }}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="text-xs text-slate-500 font-semibold">{label}</div>
          <div className="text-xl font-black text-[#17172F]">{value}</div>
        </div>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles = {
    pending: { bg: '#FFF7ED', text: '#c2410c', label: 'Ожидает' },
    paid: { bg: '#F0FDF4', text: '#15803d', label: 'Оплачено' },
    overdue: { bg: '#FEF2F2', text: '#dc2626', label: 'Просрочено' },
    cancelled: { bg: '#F1F5F9', text: '#475569', label: 'Отменено' },
  }[status] || { bg: '#F7F8FC', text: '#64748b', label: status }

  return (
    <span
      className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold"
      style={{ background: styles.bg, color: styles.text }}
    >
      {styles.label}
    </span>
  )
}

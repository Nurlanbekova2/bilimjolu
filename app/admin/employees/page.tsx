'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { Briefcase, Search, RefreshCw, Loader2, Phone, Mail, ChevronDown } from 'lucide-react'

interface Employee {
  id: string; name: string; position: string; department: string;
  isTeacher: boolean; status: string; gender: string;
  phone: string; email: string; hireDate: string; createdAt: string
}

const COLORS = ['#334155','#06b6d4','#10b981','#f59e0b','#ec4899','#3b82f6']
function avatarColor(name: string) { return COLORS[(name.charCodeAt(0) + (name.charCodeAt(1) || 0)) % COLORS.length] }
function initials(name: string) { return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase() }

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const [filterDept, setFilterDept] = useState('')
  const [filterRole, setFilterRole] = useState('')

  const fetchEmployees = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (filterRole === 'teacher') params.set('isTeacher', 'true')
      if (filterRole === 'staff')   params.set('isTeacher', 'false')
      const res = await fetch(`/api/admin/employees?${params}`)
      const data = await res.json()
      if (data.success) setEmployees(data.employees ?? [])
    } finally {
      setLoading(false)
    }
  }, [search, filterRole])

  useEffect(() => { fetchEmployees() }, [fetchEmployees])

  const departments = Array.from(new Set(employees.map(e => e.department).filter(Boolean))).sort()
  const filtered = employees.filter(e => !filterDept || e.department === filterDept)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Сотрудники</h1>
          <p className="text-sm text-slate-400 mt-0.5">Всего: <span className="font-semibold text-slate-600">{employees.length}</span></p>
        </div>
        <button onClick={fetchEmployees}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#334155] hover:border-[#334155]/30 transition-all">
          <RefreshCw className="w-4 h-4" /> Обновить
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Всего сотрудников', value: employees.length,                                 color: '#334155', bg: '#F1F5F9' },
          { label: 'Педагогов',         value: employees.filter(e => e.isTeacher).length,         color: '#06b6d4', bg: '#ECFEFF' },
          { label: 'Персонала',         value: employees.filter(e => !e.isTeacher).length,        color: '#10b981', bg: '#ECFDF5' },
          { label: 'Активных',          value: employees.filter(e => e.status === 'active').length, color: '#f59e0b', bg: '#FFFBEB' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
              <Briefcase className="w-4 h-4" style={{ color }} />
            </div>
            <div className="text-2xl font-black text-[#17172F]">{value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && fetchEmployees()}
              placeholder="Поиск по имени или должности..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 placeholder:text-slate-400 outline-none focus:border-[#334155]/40 transition-colors" />
          </div>
          <div className="relative">
            <select value={filterRole} onChange={e => setFilterRole(e.target.value)}
              className="w-full sm:w-auto appearance-none pl-4 pr-8 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40 min-w-[150px]">
              <option value="">Все роли</option>
              <option value="teacher">Учителя</option>
              <option value="staff">Персонал</option>
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
          </div>
          <div className="relative">
            <select value={filterDept} onChange={e => setFilterDept(e.target.value)}
              className="w-full sm:w-auto appearance-none pl-4 pr-8 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40 min-w-[160px]">
              <option value="">Все отделы</option>
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
          </div>
          <button onClick={fetchEmployees}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#334155] text-white hover:bg-[#6a4cc7] transition-colors">
            Применить
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-x-auto">
        <div className="grid min-w-[780px] grid-cols-[2fr_1fr_1fr_1fr] gap-4 px-6 py-3 border-b border-[#EEF0F8] bg-[#F7F8FC]">
          {['Сотрудник','Должность / Отдел','Контакты','Статус'].map(h => (
            <div key={h} className="text-xs font-bold text-slate-400 uppercase tracking-wide">{h}</div>
          ))}
        </div>

        {loading && (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" /><span className="text-sm">Загрузка...</span>
          </div>
        )}
        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Briefcase className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">Сотрудники не найдены</div>
          </div>
        )}
        {!loading && filtered.map((e) => (
          <div key={e.id}
            className="grid min-w-[780px] grid-cols-[2fr_1fr_1fr_1fr] gap-4 px-6 py-4 border-b border-[#F7F8FC] last:border-0 hover:bg-[#F9F9FF] transition-colors">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black text-white flex-shrink-0"
                style={{ background: avatarColor(e.name) }}>
                {initials(e.name)}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#17172F] truncate">{e.name}</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {e.isTeacher
                    ? <span className="text-[#334155] font-semibold">Учитель</span>
                    : <span className="text-slate-400">Сотрудник</span>}
                </div>
              </div>
            </div>
            <div className="flex flex-col justify-center min-w-0">
              <div className="text-sm text-slate-700 truncate">{e.position || '—'}</div>
              {e.department && <div className="text-xs text-slate-400 truncate">{e.department}</div>}
            </div>
            <div className="flex flex-col justify-center space-y-0.5">
              {e.phone && <div className="flex items-center gap-1 text-xs text-slate-500"><Phone className="w-3 h-3" />{e.phone}</div>}
              {e.email && <div className="flex items-center gap-1 text-xs text-slate-500 truncate"><Mail className="w-3 h-3 flex-shrink-0" /><span className="truncate">{e.email}</span></div>}
              {!e.phone && !e.email && <span className="text-xs text-slate-300">—</span>}
            </div>
            <div className="flex items-center">
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${e.status === 'active' ? 'bg-[#ECFDF5] text-[#16a34a]' : 'bg-slate-100 text-slate-500'}`}>
                {e.status === 'active' ? 'Активен' : 'Неактивен'}
              </span>
            </div>
          </div>
        ))}
        {!loading && filtered.length > 0 && (
          <div className="px-6 py-3 bg-[#F7F8FC] border-t border-[#EEF0F8]">
            <span className="text-xs text-slate-400">Показано {filtered.length} из {employees.length}</span>
          </div>
        )}
      </div>
    </div>
  )
}

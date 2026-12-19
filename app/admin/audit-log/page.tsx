'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { ScrollText, RefreshCw, Loader2, ChevronDown } from 'lucide-react'

interface LogEntry {
  id: string; action: string; entityType: string; entityId: string | null;
  ipAddress: string | null; createdAt: string;
  actor: { id: string | null; email: string | null; name: string };
}

export default function AuditLogPage() {
  const [logs, setLogs]           = useState<LogEntry[]>([])
  const [loading, setLoading]     = useState(true)
  const [filterEntity, setFilterEntity] = useState('')
  const [filterAction, setFilterAction] = useState('')

  const fetchLogs = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ limit: '200' })
      if (filterEntity) params.set('entityType', filterEntity)
      if (filterAction) params.set('action', filterAction)
      const res  = await fetch(`/api/admin/audit-log?${params}`)
      const data = await res.json()
      if (data.success) setLogs(data.logs ?? [])
    } finally {
      setLoading(false)
    }
  }, [filterEntity, filterAction])

  useEffect(() => { fetchLogs() }, [fetchLogs])

  const entityTypes = Array.from(new Set(logs.map(l => l.entityType).filter(Boolean))).sort()

  const ACTION_COLOR: Record<string, { bg: string; color: string }> = {
    CREATE: { bg: '#ECFDF5', color: '#16a34a' },
    UPDATE: { bg: '#EFF6FF', color: '#2563eb' },
    DELETE: { bg: '#FEF2F2', color: '#dc2626' },
    LOGIN:  { bg: '#F1F5F9', color: '#334155' },
    LOGOUT: { bg: '#F7F8FC', color: '#94a3b8' },
  }

  function actionColor(action: string) {
    const key = Object.keys(ACTION_COLOR).find(k => action.toUpperCase().includes(k))
    return key ? ACTION_COLOR[key] : { bg: '#F7F8FC', color: '#64748b' }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Журнал действий</h1>
          <p className="text-sm text-slate-400 mt-0.5">Записей: <span className="font-semibold text-slate-600">{logs.length}</span></p>
        </div>
        <button onClick={fetchLogs}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-500 hover:text-[#334155] hover:border-[#334155]/30 transition-all">
          <RefreshCw className="w-4 h-4" /> Обновить
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm flex flex-wrap gap-3">
        <div className="relative w-full sm:w-auto">
          <select value={filterEntity} onChange={e => setFilterEntity(e.target.value)}
            className="w-full sm:w-auto appearance-none pl-4 pr-8 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none min-w-[160px]">
            <option value="">Все объекты</option>
            {entityTypes.map(e => <option key={e} value={e}>{e}</option>)}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
        </div>
        <input value={filterAction} onChange={e => setFilterAction(e.target.value)}
          placeholder="Фильтр по действию..."
          className="px-3 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40 w-full sm:w-auto sm:min-w-[200px]" />
        <button onClick={fetchLogs}
          className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#334155] text-white hover:bg-[#6a4cc7] transition-colors">
          Применить
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-x-auto">
        <div className="grid min-w-[860px] grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 px-6 py-3 border-b border-[#EEF0F8] bg-[#F7F8FC]">
          {['Пользователь', 'Действие', 'Объект', 'Дата', 'IP'].map(h => (
            <div key={h} className="text-xs font-bold text-slate-400 uppercase tracking-wide">{h}</div>
          ))}
        </div>

        {loading && (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" /><span className="text-sm">Загрузка...</span>
          </div>
        )}
        {!loading && logs.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <ScrollText className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">Журнал действий пуст</div>
          </div>
        )}
        {!loading && logs.map(log => {
          const ac = actionColor(log.action)
          return (
            <div key={log.id}
              className="grid min-w-[860px] grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 px-6 py-3 border-b border-[#F7F8FC] last:border-0 hover:bg-[#F9F9FF] transition-colors">
              <div className="flex flex-col justify-center min-w-0">
                <div className="text-sm font-semibold text-[#17172F] truncate">{log.actor.name}</div>
                {log.actor.email && <div className="text-xs text-slate-400 truncate">{log.actor.email}</div>}
              </div>
              <div className="flex items-center">
                <span className="text-xs font-bold px-2.5 py-1 rounded-lg" style={{ background: ac.bg, color: ac.color }}>
                  {log.action}
                </span>
              </div>
              <div className="flex flex-col justify-center min-w-0">
                <div className="text-xs font-semibold text-slate-600 truncate">{log.entityType}</div>
                {log.entityId && <div className="text-[10px] text-slate-400 font-mono truncate">{log.entityId.slice(0, 12)}…</div>}
              </div>
              <div className="flex items-center text-xs text-slate-400">
                {new Date(log.createdAt).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
              </div>
              <div className="flex items-center text-xs text-slate-300 font-mono">
                {log.ipAddress ?? '—'}
              </div>
            </div>
          )
        })}
        {!loading && logs.length > 0 && (
          <div className="px-6 py-3 bg-[#F7F8FC] border-t border-[#EEF0F8]">
            <span className="text-xs text-slate-400">Последние {logs.length} записей</span>
          </div>
        )}
      </div>
    </div>
  )
}

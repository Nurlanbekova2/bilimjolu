'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { Trophy, Loader2, Plus, Trash2, Pencil, X, ChevronDown, UserPlus } from 'lucide-react'
import { BadgeIcon } from '@/components/BadgeIcon'
import { BADGE_ICONS } from '@/lib/content'

type L10n = { ru: string; kg?: string; en?: string }
interface Badge {
  id: string; name: L10n; description: L10n | null; icon: string; color: string
  isActive: boolean; awardedCount: number
}
interface Award { id: string; awardedAt: string; note: string | null; student: { id: string; name: string; studentCode: string } }
interface StudentOption { id: string; name: string; class: { name: string } | null }

const COLORS = ['#334155', '#3b82f6', '#06b6d4', '#16a34a', '#f59e0b', '#ef4444', '#ec4899', '#64748b']
const EMPTY = { ru: '', kg: '', en: '', dru: '', dkg: '', den: '', icon: 'star', color: '#334155', isActive: true }

const inputCls =
  'w-full px-3 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40'

export default function AchievementsAdminPage() {
  const [badges, setBadges]     = useState<Badge[]>([])
  const [loading, setLoading]   = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm]         = useState(EMPTY)
  const [error, setError]       = useState('')
  const [saving, setSaving]     = useState(false)

  const [selected, setSelected] = useState<Badge | null>(null)
  const [awards, setAwards]     = useState<Award[]>([])
  const [students, setStudents] = useState<StudentOption[]>([])
  const [awardStudent, setAwardStudent] = useState('')
  const [awardNote, setAwardNote] = useState('')

  const [reload, setReload]     = useState(0)
  const fetchBadges = useCallback(() => setReload(n => n + 1), [])

  const fetchAwards = useCallback(async (badgeId: string) => {
    const d = await fetch(`/api/admin/badges/awards?badgeId=${badgeId}`).then(r => r.json())
    setAwards(d.awards ?? [])
  }, [])

  useEffect(() => {
    let ignore = false
    fetch('/api/admin/badges').then(r => r.json())
      .then(d => { if (!ignore) setBadges(d.badges ?? []) })
      .finally(() => { if (!ignore) setLoading(false) })
    return () => { ignore = true }
  }, [reload])

  useEffect(() => {
    fetch('/api/admin/students').then(r => r.json()).then(d => setStudents(d.students ?? []))
  }, [])

  function openNew() { setEditingId(null); setForm(EMPTY); setError(''); setShowForm(true) }
  function openEdit(b: Badge) {
    setEditingId(b.id)
    setForm({
      ru: b.name.ru ?? '', kg: b.name.kg ?? '', en: b.name.en ?? '',
      dru: b.description?.ru ?? '', dkg: b.description?.kg ?? '', den: b.description?.en ?? '',
      icon: b.icon, color: b.color, isActive: b.isActive,
    })
    setError(''); setShowForm(true)
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setError(''); setSaving(true)
    try {
      const payload = {
        ...(editingId ? { id: editingId } : {}),
        name: { ru: form.ru, kg: form.kg, en: form.en },
        description: { ru: form.dru, kg: form.dkg, en: form.den },
        icon: form.icon, color: form.color, isActive: form.isActive,
      }
      const d = await fetch('/api/admin/badges', {
        method: editingId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).then(r => r.json())
      if (!d.success) { setError(d.message ?? 'Ошибка'); return }
      setShowForm(false); setForm(EMPTY); setEditingId(null)
      fetchBadges()
    } finally {
      setSaving(false)
    }
  }

  async function remove(b: Badge) {
    if (!confirm(`Удалить значок «${b.name.ru}»? Он пропадёт у всех учеников.`)) return
    await fetch(`/api/admin/badges?id=${b.id}`, { method: 'DELETE' })
    if (selected?.id === b.id) setSelected(null)
    fetchBadges()
  }

  function openAwards(b: Badge) {
    setSelected(b); setAwardStudent(''); setAwardNote('')
    fetchAwards(b.id)
  }

  async function award(e: React.FormEvent) {
    e.preventDefault()
    if (!selected || !awardStudent) return
    await fetch('/api/admin/badges/awards', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ badgeId: selected.id, studentId: awardStudent, note: awardNote }),
    })
    setAwardStudent(''); setAwardNote('')
    fetchAwards(selected.id); fetchBadges()
  }

  async function revoke(studentId: string) {
    if (!selected || !confirm('Забрать значок у ученика?')) return
    await fetch(`/api/admin/badges/awards?badgeId=${selected.id}&studentId=${studentId}`, { method: 'DELETE' })
    fetchAwards(selected.id); fetchBadges()
  }

  const awardedIds = new Set(awards.map(a => a.student.id))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Достижения</h1>
          <p className="text-sm text-slate-400 mt-0.5">Значки, которые вы выдаёте ученикам. Ученик видит их в своём кабинете.</p>
        </div>
        <button onClick={openNew}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#334155] hover:bg-[#1e293b]">
          <Plus className="w-4 h-4" /> Новый значок
        </button>
      </div>

      {showForm && (
        <form onSubmit={save} className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-sm font-bold text-[#17172F]">{editingId ? 'Изменить значок' : 'Новый значок'}</div>
            <button type="button" onClick={() => setShowForm(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input placeholder="Название (рус.) *" required maxLength={60} value={form.ru} onChange={e => setForm(f => ({ ...f, ru: e.target.value }))} className={inputCls} />
            <input placeholder="Аталышы (кырг.)" maxLength={60} value={form.kg} onChange={e => setForm(f => ({ ...f, kg: e.target.value }))} className={inputCls} />
            <input placeholder="Name (English)" maxLength={60} value={form.en} onChange={e => setForm(f => ({ ...f, en: e.target.value }))} className={inputCls} />
            <input placeholder="За что выдаётся (рус.)" maxLength={200} value={form.dru} onChange={e => setForm(f => ({ ...f, dru: e.target.value }))} className={inputCls} />
            <input placeholder="Эмне үчүн (кырг.)" maxLength={200} value={form.dkg} onChange={e => setForm(f => ({ ...f, dkg: e.target.value }))} className={inputCls} />
            <input placeholder="Description (English)" maxLength={200} value={form.den} onChange={e => setForm(f => ({ ...f, den: e.target.value }))} className={inputCls} />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-400 mb-2">Иконка</div>
            <div className="flex flex-wrap gap-2">
              {BADGE_ICONS.map(ic => (
                <button type="button" key={ic} onClick={() => setForm(f => ({ ...f, icon: ic }))}
                  className="w-10 h-10 rounded-xl flex items-center justify-center border transition-all"
                  style={form.icon === ic
                    ? { background: `${form.color}18`, borderColor: form.color }
                    : { background: '#F7F8FC', borderColor: '#EEF0F8' }}>
                  <BadgeIcon icon={ic} className="w-5 h-5" style={{ color: form.icon === ic ? form.color : '#94a3b8' }} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-400 mb-2">Цвет</div>
            <div className="flex flex-wrap gap-2">
              {COLORS.map(c => (
                <button type="button" key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
                  className="w-8 h-8 rounded-full border-2 transition-all"
                  style={{ background: c, borderColor: form.color === c ? '#17172F' : 'transparent' }} />
              ))}
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} />
            Показывать ученикам
          </label>
          {error && <div className="text-sm text-red-500">{error}</div>}
          <button type="submit" disabled={saving}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#334155] hover:bg-[#1e293b] disabled:opacity-60">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />} Сохранить
          </button>
        </form>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin" /><span className="text-sm">Загрузка...</span>
        </div>
      ) : badges.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#EEF0F8] flex flex-col items-center justify-center py-16 text-slate-400">
          <Trophy className="w-10 h-10 mb-3 opacity-30" />
          <div className="text-sm font-semibold">Значков пока нет — создайте первый</div>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {badges.map(b => (
            <div key={b.id}
              className={`bg-white rounded-2xl border p-4 shadow-sm transition-all ${selected?.id === b.id ? 'border-[#334155]' : 'border-[#EEF0F8]'} ${b.isActive ? '' : 'opacity-60'}`}>
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: `${b.color}18` }}>
                  <BadgeIcon icon={b.icon} className="w-6 h-6" style={{ color: b.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-black text-[#17172F] truncate">{b.name.ru}</div>
                  <div className="text-xs text-slate-400 line-clamp-2">{b.description?.ru || '—'}</div>
                </div>
                <button onClick={() => openEdit(b)} title="Изменить" className="p-1.5 rounded-lg text-slate-300 hover:text-[#334155] hover:bg-[#F1F5F9]"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => remove(b)} title="Удалить" className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
              </div>
              <button onClick={() => openAwards(b)}
                className="mt-3 w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold bg-[#F7F8FC] text-slate-600 hover:bg-[#F1F5F9] hover:text-[#334155]">
                <UserPlus className="w-3.5 h-3.5" /> Выдать · получили: {b.awardedCount}
              </button>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 bg-[#F7F8FC] border-b border-[#EEF0F8]">
            <div className="flex items-center gap-2 text-sm font-black text-[#17172F]">
              <BadgeIcon icon={selected.icon} className="w-4 h-4" style={{ color: selected.color }} />
              «{selected.name.ru}» — кому выдан
            </div>
            <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"><X className="w-4 h-4" /></button>
          </div>
          <form onSubmit={award} className="flex flex-col md:flex-row gap-3 p-4 border-b border-[#F7F8FC]">
            <div className="relative flex-1">
              <select value={awardStudent} onChange={e => setAwardStudent(e.target.value)} className={`${inputCls} appearance-none pr-8`}>
                <option value="">Выберите ученика…</option>
                {students.filter(s => !awardedIds.has(s.id)).map(s => (
                  <option key={s.id} value={s.id}>{s.name}{s.class ? ` · ${s.class.name}` : ''}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            </div>
            <input placeholder="Комментарий (необязательно)" value={awardNote} maxLength={300} onChange={e => setAwardNote(e.target.value)} className={`${inputCls} flex-1`} />
            <button type="submit" disabled={!awardStudent}
              className="px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#334155] hover:bg-[#1e293b] disabled:opacity-50">Выдать</button>
          </form>
          {awards.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">Пока никому не выдан</div>
          ) : awards.map(a => (
            <div key={a.id} className="group flex items-center gap-3 px-5 py-2.5 border-b border-[#F7F8FC] last:border-0">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-[#17172F] truncate">{a.student.name}</div>
                <div className="text-xs text-slate-400 truncate">
                  {new Date(a.awardedAt).toLocaleDateString('ru-RU')}{a.note ? ` · ${a.note}` : ''}
                </div>
              </div>
              <button onClick={() => revoke(a.student.id)} title="Забрать"
                className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

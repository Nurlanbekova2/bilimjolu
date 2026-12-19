'use client'

import { useCallback, useEffect, useState } from 'react'
import { Link2, Loader2, Plus, Trash2 } from 'lucide-react'

interface Item { id: string; classId: string; className: string; subjectId: string; subjectName: string; teacherId: string; teacherName: string; teacherActive: boolean }
interface Option { id: string; name: string }

const inputCls = 'w-full px-3 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40'

export default function TeachingPage() {
  const [items, setItems] = useState<Item[] | null>(null)
  const [classes, setClasses] = useState<Option[]>([])
  const [subjects, setSubjects] = useState<Option[]>([])
  const [teachers, setTeachers] = useState<Option[]>([])
  const [form, setForm] = useState({ classId: '', subjectId: '', teacherId: '' })
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    try {
      const [i, c, s, t] = await Promise.all(['class-subjects', 'classes', 'subjects', 'teachers'].map(x => fetch(`/api/admin/${x}`).then(r => r.json())))
      setItems(i.items ?? [])
      setClasses(c.classes ?? [])
      setSubjects((s.subjects ?? []).filter((x: { isActive: boolean }) => x.isActive !== false))
      setTeachers((t.teachers ?? []).filter((x: { status: string }) => x.status === 'active'))
      if (!i.success) setError(i.message ?? 'Не удалось загрузить данные')
    } catch {
      setError('Не удалось загрузить данные'); setItems(current => current ?? [])
    }
  }, [])
  useEffect(() => { void Promise.resolve().then(load) }, [load])

  async function assign(body: { classId: string; subjectId: string; teacherId: string }, key: string) {
    setBusy(key); setError(''); setNotice('')
    try {
      const data = await fetch('/api/admin/class-subjects', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json())
      if (!data.success) { setError(data.message ?? 'Не удалось сохранить'); return }
      setNotice(data.replaced ? 'Учитель по этому предмету заменён' : 'Учитель закреплён')
      setForm(f => ({ ...f, subjectId: '' }))
      await load()
    } catch { setError('Нет соединения с сервером') } finally { setBusy('') }
  }

  async function remove(item: Item) {
    if (!confirm(`Убрать предмет «${item.subjectName}» из класса ${item.className}?`)) return
    setBusy(item.id); setError(''); setNotice('')
    try {
      const data = await fetch(`/api/admin/class-subjects?id=${item.id}`, { method: 'DELETE' }).then(r => r.json())
      if (!data.success) { setError(data.message ?? 'Не удалось удалить'); return }
      setItems(list => list?.filter(x => x.id !== item.id) ?? null)
    } catch { setError('Нет соединения с сервером') } finally { setBusy('') }
  }

  const groups = [...new Map((items ?? []).map(i => [i.classId, i.className])).entries()]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black text-[#17172F]">Закрепление учителей</h1>
        <p className="text-sm text-slate-500 mt-0.5">Кто какой предмет ведёт в каждом классе. После закрепления учитель может ставить оценки, давать задания и добавлять уроки.</p>
      </div>

      <form onSubmit={e => { e.preventDefault(); void assign(form, 'new') }} className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {([['classId', 'Класс', classes], ['subjectId', 'Предмет', subjects], ['teacherId', 'Учитель', teachers]] as const).map(([key, label, options]) => (
          <label key={key} className="block text-xs font-bold text-slate-600">{label}
            <select required value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} className={`${inputCls} mt-1.5 font-normal`}>
              <option value="">Выберите</option>
              {options.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </label>
        ))}
        <button type="submit" disabled={!!busy} className="self-end flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#334155] text-white hover:bg-[#1e293b] disabled:opacity-60">
          {busy === 'new' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Закрепить
        </button>
      </form>

      {error && <p role="alert" className="text-sm text-red-600 bg-red-50 px-4 py-3 rounded-xl">{error}</p>}
      {notice && <p role="status" className="text-sm text-emerald-700 bg-emerald-50 px-4 py-3 rounded-xl">{notice}</p>}

      {items === null ? <div className="flex justify-center py-16 text-slate-400"><Loader2 className="w-6 h-6 animate-spin" /></div>
        : groups.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#EEF0F8] p-14 text-center text-slate-500"><Link2 className="w-9 h-9 mx-auto mb-3 opacity-40" /><p className="text-sm font-semibold">Пока никто не закреплён</p></div>
        ) : groups.map(([classId, className]) => (
          <section key={classId} className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-hidden">
            <h2 className="px-5 py-3 bg-[#F7F8FC] border-b border-[#EEF0F8] text-sm font-black text-[#17172F]">{className}</h2>
            <ul className="divide-y divide-[#F0F2F8]">
              {items.filter(i => i.classId === classId).map(i => (
                <li key={i.id} className="flex flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center">
                  <span className="text-sm font-bold text-[#17172F] sm:w-2/5">{i.subjectName}</span>
                  <span className="flex flex-1 items-center gap-2">
                    <select aria-label={`Учитель: ${i.subjectName}, ${i.className}`} value={i.teacherId} disabled={busy === i.id}
                      onChange={e => void assign({ classId: i.classId, subjectId: i.subjectId, teacherId: e.target.value }, i.id)} className={inputCls}>
                      {!teachers.some(t => t.id === i.teacherId) && <option value={i.teacherId}>{i.teacherName}{i.teacherActive ? '' : ' (отключён)'}</option>}
                      {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                    <button type="button" onClick={() => void remove(i)} disabled={busy === i.id} aria-label={`Убрать предмет ${i.subjectName}`} className="p-2.5 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50">
                      {busy === i.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
    </div>
  )
}

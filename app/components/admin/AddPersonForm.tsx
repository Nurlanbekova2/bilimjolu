'use client'

import { useState } from 'react'
import { Loader2, Plus, X } from 'lucide-react'

const inputCls = 'mt-1.5 w-full px-3 py-2.5 rounded-xl text-sm font-normal bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40'
const EMPTY = { lastName: '', firstName: '', middleName: '', email: '', subject: '', phone: '', gender: '', classId: '' }

/** "Add" button with a form: the director creates an already approved teacher or student. */
export default function AddPersonForm({ kind, classes = [], onAdded }: { kind: 'teacher' | 'student'; classes?: { id: string; name: string }[]; onAdded: () => void }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const isTeacher = kind === 'teacher'
  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(f => ({ ...f, [key]: e.target.value }))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true); setError('')
    try {
      const data = await fetch(`/api/admin/${kind}s`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) }).then(r => r.json())
      if (!data.success) { setError(data.message ?? 'Не удалось сохранить'); return }
      setNotice(`${form.lastName} ${form.firstName}: ${isTeacher ? 'учитель добавлен' : `ученик добавлен, код ${data.studentCode}`}. Вход — через Google с адресом ${form.email}`)
      setForm(EMPTY); setOpen(false); onAdded()
    } catch { setError('Нет соединения с сервером') } finally { setSaving(false) }
  }

  return (
    <>
      {!open && (
        <button type="button" onClick={() => { setOpen(true); setNotice('') }} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#334155] text-white hover:bg-[#1e293b]">
          <Plus className="w-4 h-4" /> {isTeacher ? 'Добавить учителя' : 'Добавить ученика'}
        </button>
      )}
      {notice && <p role="status" className="mt-3 text-sm text-emerald-700 bg-emerald-50 px-4 py-3 rounded-xl">{notice}</p>}
      {open && (
        <form onSubmit={submit} className="bg-white rounded-2xl border border-[#334155]/30 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-black text-[#17172F]">{isTeacher ? 'Новый учитель' : 'Новый ученик'}</h2>
            <button type="button" onClick={() => setOpen(false)} aria-label="Закрыть" className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-bold text-slate-600">
            <label>Фамилия *<input required maxLength={100} value={form.lastName} onChange={set('lastName')} className={inputCls} /></label>
            <label>Имя *<input required maxLength={100} value={form.firstName} onChange={set('firstName')} className={inputCls} /></label>
            <label>Отчество<input maxLength={100} value={form.middleName} onChange={set('middleName')} className={inputCls} /></label>
            <label>Gmail для входа *<input required type="email" maxLength={255} placeholder="name@gmail.com" value={form.email} onChange={set('email')} className={inputCls} /></label>
            {isTeacher ? (
              <>
                <label>Предмет<input maxLength={150} value={form.subject} onChange={set('subject')} className={inputCls} /></label>
                <label>Телефон<input type="tel" maxLength={32} value={form.phone} onChange={set('phone')} className={inputCls} /></label>
              </>
            ) : (
              <>
                <label>Класс<select value={form.classId} onChange={set('classId')} className={inputCls}><option value="">Прикрепить позже</option>{classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
                <label>Пол<select value={form.gender} onChange={set('gender')} className={inputCls}><option value="">Не указан</option><option value="male">Мальчик</option><option value="female">Девочка</option></select></label>
              </>
            )}
          </div>
          {error && <p role="alert" className="mt-4 text-sm text-red-600 bg-red-50 px-4 py-3 rounded-xl">{error}</p>}
          <button type="submit" disabled={saving} className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#334155] text-white hover:bg-[#1e293b] disabled:opacity-60">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />} Сохранить
          </button>
        </form>
      )}
    </>
  )
}

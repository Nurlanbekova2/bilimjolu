'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { Library, Loader2, Plus, Trash2, Pencil, ChevronDown, X, FileText, BookCopy, EyeOff } from 'lucide-react'

interface Book {
  id: string; title: string; author: string | null; isbn: string | null; description: string | null
  gradeLevel: number | null; publishYear: number | null; coverUrl: string | null; fileUrl: string | null
  totalCopies: number; availableCopies: number; isPublished: boolean
  subject: { id: string; name: string } | null
}
interface Option { id: string; name: string }

const EMPTY = {
  title: '', author: '', isbn: '', description: '', subjectId: '', gradeLevel: '', publishYear: '',
  coverUrl: '', fileUrl: '', totalCopies: '0', availableCopies: '0', isPublished: true,
}
type FormState = typeof EMPTY

const inputCls =
  'w-full px-3 py-2.5 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40'

function Field({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block text-xs font-semibold text-slate-400 space-y-1 ${className}`}>
      <span>{label}</span>
      {children}
    </label>
  )
}

export default function AdminLibraryPage() {
  const [books, setBooks]       = useState<Book[]>([])
  const [subjects, setSubjects] = useState<Option[]>([])
  const [loading, setLoading]   = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm]         = useState<FormState>(EMPTY)
  const [saving, setSaving]     = useState(false)
  const [error, setError]       = useState('')
  const [search, setSearch]     = useState('')

  const [reload, setReload]     = useState(0)
  const fetchBooks = useCallback(() => setReload(n => n + 1), [])

  useEffect(() => {
    let ignore = false
    fetch('/api/admin/library').then(r => r.json())
      .then(d => { if (!ignore) setBooks(d.books ?? []) })
      .finally(() => { if (!ignore) setLoading(false) })
    return () => { ignore = true }
  }, [reload])

  useEffect(() => {
    fetch('/api/admin/subjects').then(r => r.json()).then(d => setSubjects(d.subjects ?? []))
  }, [])

  function openNew() {
    setEditingId(null); setForm(EMPTY); setError(''); setShowForm(true)
  }

  function openEdit(b: Book) {
    setEditingId(b.id)
    setForm({
      title: b.title, author: b.author ?? '', isbn: b.isbn ?? '', description: b.description ?? '',
      subjectId: b.subject?.id ?? '', gradeLevel: b.gradeLevel?.toString() ?? '',
      publishYear: b.publishYear?.toString() ?? '', coverUrl: b.coverUrl ?? '', fileUrl: b.fileUrl ?? '',
      totalCopies: String(b.totalCopies), availableCopies: String(b.availableCopies), isPublished: b.isPublished,
    })
    setError(''); setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const data = await fetch('/api/admin/library', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingId ? { ...form, id: editingId } : form),
      }).then(r => r.json())
      if (!data.success) { setError(data.message ?? 'Ошибка'); return }
      setShowForm(false); setEditingId(null); setForm(EMPTY)
      fetchBooks()
    } finally {
      setSaving(false)
    }
  }

  async function remove(b: Book) {
    if (!confirm(`Удалить «${b.title}»?`)) return
    const data = await fetch(`/api/admin/library?id=${b.id}`, { method: 'DELETE' }).then(r => r.json())
    if (data.message) alert(data.message)
    fetchBooks()
  }

  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const q = search.trim().toLowerCase()
  const filtered = books.filter(b => !q || b.title.toLowerCase().includes(q) || (b.author ?? '').toLowerCase().includes(q))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Библиотека</h1>
          <p className="text-sm text-slate-400 mt-0.5">Книги, которые ученики видят в разделе «Библиотека»</p>
        </div>
        <button onClick={openNew}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#334155] hover:bg-[#1e293b] transition-all">
          <Plus className="w-4 h-4" /> Добавить книгу
        </button>
      </div>

      {showForm && (
        <form onSubmit={save} className="bg-white rounded-2xl border border-[#EEF0F8] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-sm font-bold text-[#17172F]">{editingId ? 'Изменить книгу' : 'Новая книга'}</div>
            <button type="button" onClick={() => setShowForm(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Field label="Название *" className="md:col-span-2"><input value={form.title} onChange={set('title')} required maxLength={255} className={inputCls} /></Field>
            <Field label="Автор"><input value={form.author} onChange={set('author')} maxLength={255} className={inputCls} /></Field>
            <Field label="Предмет">
              <div className="relative">
                <select value={form.subjectId} onChange={set('subjectId')} className={`${inputCls} appearance-none pr-8`}>
                  <option value="">Без предмета</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              </div>
            </Field>
            <Field label="Класс (1–11)"><input type="number" min={1} max={11} value={form.gradeLevel} onChange={set('gradeLevel')} className={inputCls} /></Field>
            <Field label="Год издания"><input type="number" min={1800} max={2100} value={form.publishYear} onChange={set('publishYear')} className={inputCls} /></Field>
            <Field label="Описание" className="md:col-span-3">
              <textarea value={form.description} onChange={set('description')} rows={3} maxLength={4000} className={inputCls} />
            </Field>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#EEF0F8] p-4 space-y-3">
              <div className="text-xs font-bold text-[#334155] flex items-center gap-1.5"><FileText className="w-3.5 h-3.5" /> Электронная версия</div>
              <Field label="Ссылка на PDF / онлайн-книгу (https://…)"><input type="url" value={form.fileUrl} onChange={set('fileUrl')} placeholder="https://" className={inputCls} /></Field>
              <Field label="Ссылка на обложку (картинка)"><input type="url" value={form.coverUrl} onChange={set('coverUrl')} placeholder="https://" className={inputCls} /></Field>
            </div>
            <div className="rounded-2xl border border-[#EEF0F8] p-4 space-y-3">
              <div className="text-xs font-bold text-[#16a34a] flex items-center gap-1.5"><BookCopy className="w-3.5 h-3.5" /> Бумажные экземпляры</div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Всего"><input type="number" min={0} value={form.totalCopies} onChange={set('totalCopies')} className={inputCls} /></Field>
                <Field label="В наличии"><input type="number" min={0} value={form.availableCopies} onChange={set('availableCopies')} className={inputCls} /></Field>
              </div>
              <Field label="ISBN"><input value={form.isbn} onChange={set('isbn')} maxLength={32} className={inputCls} /></Field>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={form.isPublished} onChange={e => setForm(f => ({ ...f, isPublished: e.target.checked }))} />
            Показывать ученикам
          </label>
          {error && <div className="text-sm text-red-500">{error}</div>}
          <button type="submit" disabled={saving}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#334155] hover:bg-[#1e293b] disabled:opacity-60">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />} Сохранить
          </button>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Поиск по названию или автору…" className={inputCls} />
      </div>

      <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-hidden">
        {loading && (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" /><span className="text-sm">Загрузка...</span>
          </div>
        )}
        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Library className="w-10 h-10 mb-3 opacity-30" />
            <div className="text-sm font-semibold">Книг пока нет</div>
          </div>
        )}
        {!loading && filtered.map(b => (
          <div key={b.id} className="group flex items-center gap-4 px-6 py-3 border-b border-[#F7F8FC] last:border-0 hover:bg-[#F9F9FF]">
            <div className="w-10 h-14 rounded-lg bg-[#F1F5F9] flex-shrink-0 overflow-hidden flex items-center justify-center">
              {b.coverUrl
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={b.coverUrl} alt="" className="w-full h-full object-cover" />
                : <Library className="w-4 h-4 text-[#334155]" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-[#17172F] truncate flex items-center gap-2">
                {b.title}
                {!b.isPublished && <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500"><EyeOff className="w-3 h-3" />скрыта</span>}
              </div>
              <div className="text-xs text-slate-400 truncate">
                {[b.author, b.subject?.name, b.gradeLevel ? `${b.gradeLevel} кл.` : null].filter(Boolean).join(' · ')}
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs">
              {b.fileUrl && <span className="px-2 py-0.5 rounded-lg bg-[#F1F5F9] text-[#334155] font-semibold">PDF / онлайн</span>}
              {b.totalCopies > 0 && <span className="px-2 py-0.5 rounded-lg bg-[#ECFDF5] text-[#16a34a] font-semibold">{b.availableCopies}/{b.totalCopies} шт.</span>}
            </div>
            <button onClick={() => openEdit(b)} title="Изменить" className="p-1.5 rounded-lg text-slate-300 hover:text-[#334155] hover:bg-[#F1F5F9]"><Pencil className="w-4 h-4" /></button>
            <button onClick={() => remove(b)} title="Удалить" className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  )
}

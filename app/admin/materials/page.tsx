'use client'

import { useCallback, useEffect, useState } from 'react'
import { BookCopy, ExternalLink, FileText, Loader2, Plus, RefreshCw, Trash2, Upload, X } from 'lucide-react'
import { FILE_ACCEPT, MAX_FILE_BYTES } from '@/lib/material-file'

interface Material {
  id: string; title: string; type: string; description: string | null; url: string | null; createdAt: string
  wholeSchool: boolean; className: string; subject: string; author: string; byAdmin: boolean
}
interface ClassSubject { id: string; className: string; subjectName: string }

const TYPE: Record<string, { label: string; bg: string; color: string }> = {
  file:         { label: 'Файл',        bg: '#ECFDF5', color: '#047857' },
  video:        { label: 'Видео',       bg: '#EDE9FE', color: '#5b21b6' },
  link:         { label: 'Ссылка',      bg: '#ECFEFF', color: '#0e7490' },
  presentation: { label: 'Презентация', bg: '#FFF7ED', color: '#c2410c' },
  document:     { label: 'Документ',    bg: '#EFF6FF', color: '#1d4ed8' },
  other:        { label: 'Текст',       bg: '#F1F5F9', color: '#334155' },
}
const typeOf = (t: string) => TYPE[t] ?? { label: t, bg: '#F1F5F9', color: '#334155' }
const EMPTY = { classSubjectId: 'school', title: '', type: 'link', url: '', description: '' }
const inputCls = 'mt-1.5 w-full px-3 py-2.5 rounded-xl text-sm font-normal bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40'

export default function MaterialsPage() {
  const [materials, setMaterials] = useState<Material[] | null>(null)
  const [classSubjects, setClassSubjects] = useState<ClassSubject[]>([])
  const [filter, setFilter] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    try {
      const [m, c] = await Promise.all(['materials', 'class-subjects'].map(x => fetch(`/api/admin/${x}`, { cache: 'no-store' }).then(r => r.json())))
      if (!m.success) throw new Error(m.message)
      setMaterials(m.materials); setClassSubjects(c.items ?? []); setError('')
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Не удалось загрузить материалы')
      setMaterials(current => current ?? [])
    }
  }, [])
  useEffect(() => { void Promise.resolve().then(load) }, [load])

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [key]: e.target.value }))

  function chooseFile(e: React.ChangeEvent<HTMLInputElement>) {
    const chosen = e.target.files?.[0]
    e.target.value = ''
    if (!chosen) return
    if (chosen.size > MAX_FILE_BYTES) { setError('Файл больше 4 МБ. Загрузите его на Google Диск и добавьте ссылку.'); return }
    setError(''); setFile(chosen)
    setForm(f => ({ ...f, title: f.title || chosen.name.replace(/\.[^.]+$/, '') }))
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy('new'); setError(''); setNotice('')
    try {
      const body = new FormData()
      for (const [key, value] of Object.entries(form)) body.append(key, value)
      if (file) body.append('file', file)
      const data = await fetch('/api/admin/materials', { method: 'POST', body }).then(r => r.json())
      if (!data.success) { setError(data.message ?? 'Не удалось сохранить'); return }
      setForm(f => ({ ...EMPTY, classSubjectId: f.classSubjectId })); setFile(null); setOpen(false)
      await load(); setNotice('Материал добавлен. Ученики и учителя уже видят его в своих кабинетах.')
    } catch { setError('Нет соединения с сервером') } finally { setBusy('') }
  }

  async function remove(m: Material) {
    if (!confirm(`Удалить материал «${m.title}»? Он исчезнет у учеников и учителей.`)) return
    setBusy(m.id); setError(''); setNotice('')
    try {
      const data = await fetch(`/api/admin/materials?id=${m.id}`, { method: 'DELETE' }).then(r => r.json())
      if (!data.success) { setError(data.message ?? 'Не удалось удалить'); return }
      setMaterials(list => list?.filter(x => x.id !== m.id) ?? null)
    } catch { setError('Нет соединения с сервером') } finally { setBusy('') }
  }

  const all = materials ?? []
  const types = [...new Set(all.map(m => m.type))]
  const shown = all.filter(m => !filter || m.type === filter)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Учебные материалы</h1>
          <p className="text-sm text-slate-500 mt-0.5">Материалы администрации и учителей. Ученики видят их в разделе «Уроки и материалы».</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void load()} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-white border border-[#EEF0F8] text-slate-600 hover:text-[#334155]"><RefreshCw className="w-4 h-4" /> Обновить</button>
          {!open && <button type="button" onClick={() => { setOpen(true); setNotice('') }} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#334155] text-white hover:bg-[#1e293b]"><Plus className="w-4 h-4" /> Добавить материал</button>}
        </div>
      </div>

      {error && <p role="alert" className="text-sm text-red-600 bg-red-50 px-4 py-3 rounded-xl">{error}</p>}
      {notice && <p role="status" className="text-sm text-emerald-700 bg-emerald-50 px-4 py-3 rounded-xl">{notice}</p>}

      {open && (
        <form onSubmit={submit} className="bg-white rounded-2xl border border-[#334155]/30 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-black text-[#17172F]">Новый материал</h2>
            <button type="button" onClick={() => setOpen(false)} aria-label="Закрыть" className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 gap-4 text-xs font-bold text-slate-600 sm:grid-cols-2">
            <label>Для кого
              <select value={form.classSubjectId} onChange={set('classSubjectId')} className={inputCls}>
                <option value="school">Вся школа</option>
                {classSubjects.map(c => <option key={c.id} value={c.id}>{c.className} — {c.subjectName}</option>)}
              </select>
            </label>
            <label>Название *<input required maxLength={255} value={form.title} onChange={set('title')} className={inputCls} /></label>
            <div className="sm:col-span-2">Файл
              {file ? (
                <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5">
                  <FileText className="h-4 w-4 shrink-0 text-emerald-700" /><span className="min-w-0 flex-1 truncate text-sm text-slate-700">{file.name}</span>
                  <button type="button" onClick={() => setFile(null)} aria-label="Убрать файл" className="rounded-lg p-1 text-slate-500 hover:text-red-500"><X className="h-4 w-4" /></button>
                </div>
              ) : (
                <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 px-3 py-4 text-sm text-slate-700 focus-within:border-[#334155] hover:border-[#334155]">
                  <Upload className="h-4 w-4" /> Выбрать файл<input type="file" accept={FILE_ACCEPT} onChange={chooseFile} className="sr-only" />
                </label>
              )}
              <p className="mt-1.5 font-normal text-slate-500">PDF, Word, PowerPoint, Excel, картинки, аудио — до 4 МБ. Большие файлы и видео добавляйте ссылкой.</p>
            </div>
            {!file && (
              <>
                <label>Вид<select value={form.type} onChange={set('type')} className={inputCls}>{['link', 'video', 'presentation', 'document', 'other'].map(t => <option key={t} value={t}>{TYPE[t].label}</option>)}</select></label>
                <label>Ссылка<input type="url" maxLength={2000} placeholder="https://" value={form.url} onChange={set('url')} className={inputCls} /></label>
              </>
            )}
            <label className="sm:col-span-2">Текст или пояснение<textarea rows={4} maxLength={10000} value={form.description} onChange={set('description')} className={inputCls} /></label>
          </div>
          <button type="submit" disabled={!!busy || !form.title.trim() || (!file && !form.url.trim() && !form.description.trim())} className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#334155] text-white hover:bg-[#1e293b] disabled:opacity-50">
            {busy === 'new' && <Loader2 className="w-4 h-4 animate-spin" />} Добавить
          </button>
        </form>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Всего', value: all.length }, { label: 'От администрации', value: all.filter(m => m.byAdmin).length },
          { label: 'От учителей', value: all.filter(m => !m.byAdmin).length }, { label: 'Для всей школы', value: all.filter(m => m.wholeSchool).length },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
            <div className="text-2xl font-black text-[#17172F]">{value}</div><div className="text-xs text-slate-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {types.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          {['', ...types].map(t => (
            <button key={t} type="button" onClick={() => setFilter(t)} aria-pressed={filter === t}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border ${filter === t ? 'bg-[#334155] text-white border-transparent' : 'bg-white border-[#EEF0F8] text-slate-600 hover:border-[#334155]/30'}`}>{t ? typeOf(t).label : 'Все'}</button>
          ))}
        </div>
      )}

      {materials === null ? <div className="flex justify-center py-16 text-slate-400"><Loader2 className="w-6 h-6 animate-spin" /></div>
        : shown.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-500"><BookCopy className="w-10 h-10 mb-3 opacity-30" /><p className="text-sm font-semibold">Материалов пока нет</p></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {shown.map(m => (
              <article key={m.id} className="flex flex-col bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className="px-2 py-1 rounded-lg" style={{ background: typeOf(m.type).bg, color: typeOf(m.type).color }}>{typeOf(m.type).label}</span>
                  <span className="text-slate-600">{m.wholeSchool ? 'Вся школа' : `${m.className} · ${m.subject}`}</span>
                </div>
                <h3 className="mt-2.5 text-sm font-black text-[#17172F] break-words">{m.title}</h3>
                {m.description && <p className="mt-1 text-xs leading-5 text-slate-500 line-clamp-3 whitespace-pre-wrap break-words">{m.description}</p>}
                <p className="mt-2 text-xs text-slate-500">{m.author || 'Автор не указан'} · {new Date(m.createdAt).toLocaleDateString('ru-RU')}</p>
                <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                  {m.url ? <a href={m.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 py-1.5 text-sm font-bold text-blue-700 hover:underline"><ExternalLink className="h-4 w-4" />Открыть</a> : <span />}
                  <button type="button" onClick={() => void remove(m)} disabled={busy === m.id} aria-label={`Удалить материал ${m.title}`} className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50">
                    {busy === m.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
    </div>
  )
}

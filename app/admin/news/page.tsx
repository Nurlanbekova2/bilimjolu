'use client'

import React, { useEffect, useState } from 'react'
import { Newspaper, Plus, Loader2, Eye, EyeOff, Trash2, Star } from 'lucide-react'
import { ImageUpload } from '@/components/ImageUpload'

interface MediaFile { id: string; storageKey: string; originalName: string }
interface Post { 
  id: string; 
  title: unknown; 
  body: unknown; 
  isFeatured: boolean; 
  publishedAt: string | null;
  mediaFileId: string | null;
  mediaFile: MediaFile | null;
}

export default function NewsPage() {
  const [posts, setPosts]       = useState<Post[]>([])
  const [loading, setLoading]   = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm]         = useState({ titleRu: '', bodyRu: '', isFeatured: false, mediaFileId: null as string | null })
  const [saving, setSaving]     = useState(false)

  async function fetchPosts() {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/announcements?type=news')
      const data = await res.json()
      if (data.success) setPosts(data.posts ?? [])
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchPosts() }, [])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/admin/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, postType: 'news' }),
      })
      const data = await res.json()
      if (data.success) { setShowForm(false); setForm({ titleRu: '', bodyRu: '', isFeatured: false, mediaFileId: null }); fetchPosts() }
    } finally { setSaving(false) }
  }

  async function togglePublish(id: string, isPublished: boolean) {
    await fetch('/api/admin/announcements', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, publishedAt: isPublished ? null : new Date().toISOString() }),
    })
    fetchPosts()
  }

  async function deletePost(id: string) {
    if (!confirm('Удалить новость?')) return
    await fetch(`/api/admin/announcements?id=${id}`, { method: 'DELETE' })
    fetchPosts()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Новости</h1>
          <p className="text-sm text-slate-400 mt-0.5">Всего: <span className="font-semibold text-slate-600">{posts.length}</span></p>
        </div>
        <button onClick={() => setShowForm(v => !v)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-[#334155] text-white hover:bg-[#6a4cc7] transition-all">
          <Plus className="w-4 h-4" /> Новая новость
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl border border-[#334155]/30 p-5 shadow-sm">
          <h2 className="text-sm font-black text-[#17172F] mb-4">Новая новость</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <input value={form.titleRu} onChange={e => setForm(f => ({ ...f, titleRu: e.target.value }))} required
              placeholder="Заголовок *"
              className="w-full px-3 py-2 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40" />
            <textarea value={form.bodyRu} onChange={e => setForm(f => ({ ...f, bodyRu: e.target.value }))} rows={5}
              placeholder="Текст новости..."
              className="w-full px-3 py-2 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#334155]/40 resize-none" />
            <ImageUpload
              value={form.mediaFileId ? `/uploads/${form.mediaFileId}` : null}
              onChange={(fileId) => setForm(f => ({ ...f, mediaFileId: fileId }))}
              disabled={saving}
            />
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer">
                <input type="checkbox" checked={form.isFeatured} onChange={e => setForm(f => ({ ...f, isFeatured: e.target.checked }))} />
                Главная новость
              </label>
              <button type="submit" disabled={saving}
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#334155] text-white hover:bg-[#6a4cc7] disabled:opacity-60 transition-colors flex items-center gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Опубликовать
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading && Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-[#EEF0F8] p-5 h-40 animate-pulse" />
        ))}
        {!loading && posts.length === 0 && (
          <div className="col-span-full bg-white rounded-2xl border border-[#EEF0F8] p-16 text-center text-slate-400">
            <Newspaper className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <div className="text-sm font-semibold">Новостей нет</div>
          </div>
        )}
        {!loading && posts.map(p => {
          const title = typeof p.title === 'object' ? ((p.title as Record<string, string>).ru ?? '') : String(p.title)
          const body  = p.body && typeof p.body === 'object' ? ((p.body as Record<string, string>).ru ?? '') : String(p.body ?? '')
          const isPublished = !!p.publishedAt
          const imageUrl = p.mediaFile ? `/uploads/${p.mediaFile.storageKey}` : null
          return (
            <div key={p.id} className={`bg-white rounded-2xl border p-5 shadow-sm transition-all hover:shadow-md ${p.isFeatured ? 'border-[#334155]/30' : 'border-[#EEF0F8]'}`}>
              {imageUrl && (
                <div className="mb-3 -mx-5 -mt-5">
                  <img src={imageUrl} alt={title} className="w-full h-40 object-cover rounded-t-2xl" />
                </div>
              )}
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex gap-1.5 flex-wrap">
                  {p.isFeatured && <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-[#F1F5F9] text-[#334155]"><Star className="w-3 h-3 inline" /> Главная</span>}
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg ${isPublished ? 'bg-[#ECFDF5] text-[#16a34a]' : 'bg-[#F7F8FC] text-slate-400'}`}>
                    {isPublished ? 'Опубликована' : 'Черновик'}
                  </span>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => togglePublish(p.id, isPublished)} className="p-1.5 rounded-lg text-slate-300 hover:text-[#16a34a] hover:bg-green-50 transition-colors">
                    {isPublished ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button onClick={() => deletePost(p.id)} className="p-1.5 rounded-lg text-slate-300 hover:text-red-400 hover:bg-red-50 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="text-sm font-black text-[#17172F] mb-2 line-clamp-2">{title}</div>
              <div className="text-xs text-slate-400 line-clamp-3">{body}</div>
              {p.publishedAt && (
                <div className="text-xs text-slate-300 mt-3">
                  {new Date(p.publishedAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

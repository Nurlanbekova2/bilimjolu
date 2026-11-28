'use client'

import React, { useEffect, useState } from 'react'
import { Megaphone, Plus, Loader2, Eye, EyeOff, Trash2 } from 'lucide-react'
import { ImageUpload } from '@/components/ImageUpload'

interface MediaFile { id: string; storageKey: string; originalName: string }
interface Post {
  id: string; 
  title: string; 
  body: string | null;
  isFeatured: boolean; 
  publishedAt: string | null; 
  postType: string;
  mediaFileId: string | null;
  mediaFile: MediaFile | null;
}

export default function AnnouncementsPage() {
  const [posts, setPosts]       = useState<Post[]>([])
  const [loading, setLoading]   = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm]         = useState({ titleRu: '', bodyRu: '', isFeatured: false, mediaFileId: null as string | null })
  const [saving, setSaving]     = useState(false)

  async function fetchPosts() {
    setLoading(true)
    try {
      const res  = await fetch('/api/admin/announcements')
      const data = await res.json()
      if (data.success) setPosts(data.posts ?? [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchPosts() }, [])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/admin/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ titleRu: form.titleRu, bodyRu: form.bodyRu, isFeatured: form.isFeatured, postType: 'announcement', mediaFileId: form.mediaFileId }),
      })
      const data = await res.json()
      if (data.success) {
        setShowForm(false)
        setForm({ titleRu: '', bodyRu: '', isFeatured: false, mediaFileId: null })
        fetchPosts()
      }
    } finally {
      setSaving(false)
    }
  }

  async function togglePublish(id: string, published: boolean) {
    await fetch('/api/admin/announcements', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, publishedAt: published ? null : new Date().toISOString() }),
    })
    fetchPosts()
  }

  async function deletePost(id: string) {
    if (!confirm('Удалить объявление?')) return
    await fetch(`/api/admin/announcements?id=${id}`, { method: 'DELETE' })
    fetchPosts()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-[#17172F]">Объявления</h1>
          <p className="text-sm text-slate-400 mt-0.5">Всего: <span className="font-semibold text-slate-600">{posts.length}</span></p>
        </div>
        <button onClick={() => setShowForm(v => !v)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-[#7856D9] text-white hover:bg-[#6a4cc7] transition-all">
          <Plus className="w-4 h-4" /> Новое объявление
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl border border-[#7856D9]/30 p-5 shadow-sm">
          <h2 className="text-sm font-black text-[#17172F] mb-4">Новое объявление</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Заголовок *</label>
              <input value={form.titleRu} onChange={e => setForm(f => ({ ...f, titleRu: e.target.value }))} required
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#7856D9]/40" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Текст</label>
              <textarea value={form.bodyRu} onChange={e => setForm(f => ({ ...f, bodyRu: e.target.value }))} rows={4}
                className="w-full px-3 py-2 rounded-xl text-sm bg-[#F7F8FC] border border-[#EEF0F8] text-slate-700 outline-none focus:border-[#7856D9]/40 resize-none" />
            </div>
            <ImageUpload
              value={form.mediaFileId ? `/uploads/${form.mediaFileId}` : null}
              onChange={(fileId) => setForm(f => ({ ...f, mediaFileId: fileId }))}
              disabled={saving}
            />
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer">
                <input type="checkbox" checked={form.isFeatured} onChange={e => setForm(f => ({ ...f, isFeatured: e.target.checked }))} className="rounded" />
                Закреплённое (важное)
              </label>
              <button type="submit" disabled={saving}
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#7856D9] text-white hover:bg-[#6a4cc7] disabled:opacity-60 transition-colors flex items-center gap-2">
                {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Сохранение...</> : 'Опубликовать'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {loading && <div className="flex items-center justify-center py-16 text-slate-400"><Loader2 className="w-5 h-5 animate-spin mr-2" /> Загрузка...</div>}
        {!loading && posts.length === 0 && (
          <div className="bg-white rounded-2xl border border-[#EEF0F8] p-16 text-center text-slate-400">
            <Megaphone className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <div className="text-sm font-semibold">Объявлений нет</div>
          </div>
        )}
        {!loading && posts.map(p => {
          const title = typeof p.title === 'object' ? ((p.title as Record<string, string>).ru ?? '') : String(p.title)
          const body  = p.body && typeof p.body === 'object' ? ((p.body as Record<string, string>).ru ?? '') : (p.body ?? '')
          const isPublished = !!p.publishedAt
          const imageUrl = p.mediaFile ? `/uploads/${p.mediaFile.storageKey}` : null
          return (
            <div key={p.id}
              className={`bg-white rounded-2xl border p-5 shadow-sm transition-all ${p.isFeatured ? 'border-[#7856D9]/30' : 'border-[#EEF0F8]'}`}>
              {imageUrl && (
                <div className="mb-3 -mx-5 -mt-5">
                  <img src={imageUrl} alt={title} className="w-full h-40 object-cover rounded-t-2xl" />
                </div>
              )}
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {p.isFeatured && <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-[#F3EFFF] text-[#7856D9]">📌 Закреплено</span>}
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg ${isPublished ? 'bg-[#ECFDF5] text-[#16a34a]' : 'bg-[#F7F8FC] text-slate-400'}`}>
                      {isPublished ? 'Опубликовано' : 'Черновик'}
                    </span>
                  </div>
                  <div className="text-sm font-black text-[#17172F]">{title}</div>
                  {body && <div className="text-xs text-slate-500 mt-1 line-clamp-3">{body}</div>}
                  {p.publishedAt && (
                    <div className="text-xs text-slate-400 mt-1">
                      {new Date(p.publishedAt).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button onClick={() => togglePublish(p.id, isPublished)}
                    className={`p-2 rounded-xl transition-colors ${isPublished ? 'text-[#16a34a] hover:bg-green-50' : 'text-slate-400 hover:bg-slate-50'}`}>
                    {isPublished ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <button onClick={() => deletePost(p.id)} className="p-2 rounded-xl text-slate-300 hover:text-red-400 hover:bg-red-50 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

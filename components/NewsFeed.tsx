'use client'

import React, { useEffect, useState } from 'react'
import { Newspaper, Calendar, Star } from 'lucide-react'

interface MediaFile {
  id: string
  storageKey: string
  originalName: string
}

interface Post {
  id: string
  postType: string
  title: Record<string, string>
  body?: Record<string, string>
  isFeatured: boolean
  publishedAt: string
  mediaFile: MediaFile | null
}

interface NewsFeedProps {
  type?: 'news' | 'announcement' | 'event'
  limit?: number
  locale?: string
}

export function NewsFeed({ type, limit = 10, locale = 'ru' }: NewsFeedProps) {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function fetchPosts() {
      try {
        const params = new URLSearchParams()
        if (type) params.append('type', type)
        params.append('limit', limit.toString())

        const res = await fetch(`/api/cms/posts?${params}`)
        const data = await res.json()
        if (!cancelled && data.success) {
          setPosts(data.posts)
        }
      } catch (error) {
        console.error('Failed to fetch posts:', error)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchPosts()
    return () => { cancelled = true }
  }, [type, limit])

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-[#EEF0F8] p-5 h-64 animate-pulse" />
        ))}
      </div>
    )
  }

  if (posts.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-[#EEF0F8] p-16 text-center text-slate-400">
        <Newspaper className="w-10 h-10 mx-auto mb-3 opacity-30" />
        <div className="text-sm font-semibold">Нет доступных публикаций</div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {posts.map((post) => {
        const title = post.title[locale] || post.title.ru || ''
        const body = post.body?.[locale] || post.body?.ru || ''
        const imageUrl = post.mediaFile ? `/uploads/${post.mediaFile.storageKey}` : null
        const date = new Date(post.publishedAt)

        return (
          <article
            key={post.id}
            className={`bg-white rounded-2xl border shadow-sm hover:shadow-md transition-all overflow-hidden ${
              post.isFeatured ? 'border-[#334155]/30 ring-2 ring-[#334155]/10' : 'border-[#EEF0F8]'
            }`}
          >
            {imageUrl && (
              <div className="relative h-48 w-full overflow-hidden">
                <img
                  src={imageUrl}
                  alt={title}
                  className="w-full h-full object-cover"
                />
                {post.isFeatured && (
                  <div className="absolute top-3 left-3 px-2 py-1 rounded-lg bg-[#334155] text-white text-xs font-bold flex items-center gap-1">
                    <Star className="w-3 h-3 fill-current" />
                    Важное
                  </div>
                )}
              </div>
            )}
            
            <div className="p-5">
              {!imageUrl && post.isFeatured && (
                <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg bg-[#F1F5F9] text-[#334155] mb-2">
                  <Star className="w-3 h-3 fill-current" />
                  Важное
                </span>
              )}
              
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                <Calendar className="w-3.5 h-3.5" />
                <time dateTime={post.publishedAt}>
                  {date.toLocaleDateString('ru-RU', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </time>
              </div>

              <h3 className="text-base font-black text-[#17172F] mb-2 line-clamp-2">
                {title}
              </h3>

              {body && (
                <p className="text-sm text-slate-500 line-clamp-3">
                  {body}
                </p>
              )}
            </div>
          </article>
        )
      })}
    </div>
  )
}

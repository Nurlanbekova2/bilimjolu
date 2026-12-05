'use client'

import React, { useEffect, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { Megaphone, Newspaper, CalendarClock, Star, ArrowRight, Calendar } from 'lucide-react'
import { pickText } from '@/lib/content'
import type { CabinetTheme } from './cabinet'

/* Posts (announcements / news / events) published by the admin — table CmsPost */

export type PostType = 'announcement' | 'news' | 'event'

export interface Post {
  id: string
  postType: PostType | string
  title: unknown
  body?: unknown
  isFeatured: boolean
  publishedAt: string
  mediaFile: { id: string; storageKey: string; originalName: string } | null
}

type Lang = 'ru' | 'kg' | 'en'

const REFRESH_MS = 60_000
const SEEN_KEY = 'bilim_posts_seen'
const SEEN_EVENT = 'bilim-posts-seen'

export const POST_TYPES: Record<PostType, { icon: React.ElementType; color: string; label: Record<Lang, string> }> = {
  announcement: { icon: Megaphone,     color: '#f59e0b', label: { ru: 'Объявление', kg: 'Кулактандыруу', en: 'Announcement' } },
  news:         { icon: Newspaper,     color: '#3b82f6', label: { ru: 'Новость',    kg: 'Жаңылык',       en: 'News' } },
  event:        { icon: CalendarClock, color: '#10b981', label: { ru: 'Мероприятие', kg: 'Иш-чара',      en: 'Event' } },
}

export const FEED_TEXT: Record<Lang, {
  title: string; all: string; tabs: Record<PostType, string>; empty: string; latest: string; viewAll: string; important: string
}> = {
  ru: { title: 'Новости и объявления', all: 'Все', tabs: { announcement: 'Объявления', news: 'Новости', event: 'Мероприятия' },
        empty: 'Публикаций пока нет', latest: 'Последние публикации', viewAll: 'Все новости', important: 'Важное' },
  kg: { title: 'Жаңылыктар жана кулактандыруулар', all: 'Баары', tabs: { announcement: 'Кулактандыруулар', news: 'Жаңылыктар', event: 'Иш-чаралар' },
        empty: 'Азырынча жарыялоолор жок', latest: 'Акыркы жарыялоолор', viewAll: 'Бардык жаңылыктар', important: 'Маанилүү' },
  en: { title: 'News & announcements', all: 'All', tabs: { announcement: 'Announcements', news: 'News', event: 'Events' },
        empty: 'No posts yet', latest: 'Latest posts', viewAll: 'All news', important: 'Important' },
}

/** Published posts, refreshed every minute and when the tab regains focus. */
export function usePosts(type: PostType | null, limit = 50) {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const refresh = () => setTick(n => n + 1)
    const id = setInterval(refresh, REFRESH_MS)
    const onVisible = () => { if (document.visibilityState === 'visible') refresh() }
    document.addEventListener('visibilitychange', onVisible)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', onVisible) }
  }, [])

  useEffect(() => {
    let ignore = false
    const params = new URLSearchParams({ limit: String(limit) })
    if (type) params.set('type', type)
    fetch(`/api/cms/posts?${params}`).then(r => r.json())
      .then(d => { if (!ignore && d.success) setPosts(d.posts ?? []) })
      .catch(() => { /* keep previous */ })
      .finally(() => { if (!ignore) setLoading(false) })
    return () => { ignore = true }
  }, [type, limit, tick])

  return { posts, loading }
}

/** Number of posts published after the student last opened the news page. */
export function useUnseenPostsCount() {
  const { posts } = usePosts(null, 50)
  // last time the news page was opened (localStorage); null on the server
  const seenAt = useSyncExternalStore(subscribeSeen, readSeen, () => null)
  if (seenAt === null) return 0
  return posts.filter(p => new Date(p.publishedAt).getTime() > seenAt).length
}

function subscribeSeen(onChange: () => void) {
  window.addEventListener(SEEN_EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => { window.removeEventListener(SEEN_EVENT, onChange); window.removeEventListener('storage', onChange) }
}

function readSeen(): number {
  return Number(localStorage.getItem(SEEN_KEY) ?? 0)
}

export function markPostsSeen() {
  localStorage.setItem(SEEN_KEY, String(Date.now()))
  window.dispatchEvent(new Event(SEEN_EVENT))
}

/* ── UI ───────────────────────────────────────────────────────────────── */

export function PostCard({ post, lang, th }: { post: Post; lang: Lang; th: CabinetTheme }) {
  const meta = POST_TYPES[post.postType as PostType] ?? POST_TYPES.news
  const Icon = meta.icon
  const title = pickText(post.title, lang)
  const body = pickText(post.body, lang)
  const imageUrl = post.mediaFile ? `/uploads/${post.mediaFile.storageKey}` : null

  return (
    <article className="rounded-2xl overflow-hidden transition-all hover:-translate-y-0.5"
      style={{
        background: th.card,
        border: `1px solid ${post.isFeatured ? meta.color + '66' : th.cardBorder}`,
        boxShadow: post.isFeatured ? `0 0 0 3px ${meta.color}1a` : 'none',
      }}>
      {imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt={title} className="w-full h-44 object-cover" />
      )}
      <div className="p-5">
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-bold"
            style={{ background: meta.color + '1f', color: meta.color }}>
            <Icon className="w-3.5 h-3.5" /> {meta.label[lang]}
          </span>
          {post.isFeatured && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold"
              style={{ background: th.navActiveBg, color: th.navActive }}>
              <Star className="w-3 h-3 fill-current" /> {FEED_TEXT[lang].important}
            </span>
          )}
          <span className="ml-auto inline-flex items-center gap-1 text-[11px]" style={{ color: th.muted }}>
            <Calendar className="w-3 h-3" />
            {new Date(post.publishedAt).toLocaleDateString(lang === 'en' ? 'en-GB' : 'ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        </div>
        <h3 className="text-base font-black mb-2" style={{ color: th.text }}>{title}</h3>
        {body && <p className="text-sm whitespace-pre-line" style={{ color: th.muted }}>{body}</p>}
      </div>
    </article>
  )
}

/** Compact block for the home page: 3 latest posts + link to the news page. */
export function LatestPosts({ lang, th }: { lang: Lang; th: CabinetTheme }) {
  const { posts, loading } = usePosts(null, 3)
  const t = FEED_TEXT[lang]
  if (!loading && posts.length === 0) return null

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-black" style={{ color: th.text }}>{t.latest}</h2>
        <Link href={`/${lang}/news`} className="flex items-center gap-1 text-xs font-bold" style={{ color: th.accent }}>
          {t.viewAll} <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="rounded-2xl h-40 animate-pulse" style={{ background: th.card, border: `1px solid ${th.cardBorder}` }} />
            ))
          : posts.map(p => <PostCard key={p.id} post={p} lang={lang} th={th} />)}
      </div>
    </div>
  )
}

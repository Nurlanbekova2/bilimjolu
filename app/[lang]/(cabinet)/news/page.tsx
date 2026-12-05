'use client'

import { useEffect, useState } from 'react'
import { Newspaper } from 'lucide-react'
import { useCabinet } from '../cabinet'
import { usePosts, PostCard, markPostsSeen, FEED_TEXT, POST_TYPES, type PostType } from '../posts'

export default function NewsPage() {
  const { lang, th } = useCabinet()
  const t = FEED_TEXT[lang]
  const [type, setType] = useState<PostType | null>(null)
  const { posts, loading } = usePosts(type, 50)

  // Opening this page marks everything as read (clears the bell counter)
  useEffect(() => { markPostsSeen() }, [posts.length])

  const tabs: { id: PostType | null; label: string; color?: string }[] = [
    { id: null, label: t.all },
    ...(Object.keys(POST_TYPES) as PostType[]).map(id => ({ id, label: t.tabs[id], color: POST_TYPES[id].color })),
  ]

  return (
    <div className="p-5 space-y-5">
      <h1 className="text-2xl font-black" style={{ color: th.text }}>{t.title}</h1>

      <div className="flex flex-wrap gap-2">
        {tabs.map(tab => {
          const on = type === tab.id
          return (
            <button key={tab.id ?? 'all'} onClick={() => setType(tab.id)}
              className="px-4 py-2 rounded-xl text-sm font-bold transition-all"
              style={on
                ? { background: th.accentGrad, color: 'white', border: '1px solid transparent' }
                : { background: th.card, color: th.navIdle, border: `1px solid ${th.cardBorder}` }}>
              {tab.label}
            </button>
          )
        })}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-2xl h-48 animate-pulse" style={{ background: th.card, border: `1px solid ${th.cardBorder}` }} />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl p-16 text-center" style={{ background: th.card, border: `1px solid ${th.cardBorder}`, color: th.muted }}>
          <Newspaper className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <div className="text-sm font-semibold">{t.empty}</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {posts.map(p => <PostCard key={p.id} post={p} lang={lang} th={th} />)}
        </div>
      )}
    </div>
  )
}

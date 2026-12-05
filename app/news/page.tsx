'use client'

import React from 'react'
import { NewsFeed } from '@/components/NewsFeed'

export default function NewsPage() {
  return (
    <div className="min-h-screen bg-[#F7F8FC] py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-[#17172F] mb-2">Новости</h1>
          <p className="text-slate-500">Последние новости и события</p>
        </div>

        <NewsFeed type="news" limit={50} />
      </div>
    </div>
  )
}

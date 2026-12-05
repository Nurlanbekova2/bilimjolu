'use client'

import React, { useEffect, useState } from 'react'
import { MessageSquare, Loader2, Users } from 'lucide-react'

interface Conversation {
  id: string; title: string | null; createdAt: string;
  participantCount: number; lastMessage: string | null;
}

export default function MessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/messages').then(r => r.json()).then(d => {
      if (d.success) setConversations(d.conversations ?? [])
    }).finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black text-[#17172F]">Сообщения</h1>
        <p className="text-sm text-slate-400 mt-0.5">Диалоги: <span className="font-semibold text-slate-600">{conversations.length}</span></p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: 'Диалогов',       value: conversations.length,                              color: '#334155', bg: '#F1F5F9' },
          { label: 'С участниками',  value: conversations.filter(c => c.participantCount > 1).length, color: '#06b6d4', bg: '#ECFEFF' },
          { label: 'Пустых',         value: conversations.filter(c => !c.lastMessage).length, color: '#94a3b8', bg: '#F7F8FC' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EEF0F8] p-4 shadow-sm">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
              <MessageSquare className="w-4 h-4" style={{ color }} />
            </div>
            <div className="text-2xl font-black text-[#17172F]">{value}</div>
            <div className="text-xs text-slate-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin mr-2" /> Загрузка...
        </div>
      ) : conversations.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#EEF0F8] p-16 text-center text-slate-400">
          <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <div className="text-sm font-semibold">Диалогов нет</div>
          <div className="text-xs mt-1 text-slate-300">Сообщения появятся когда пользователи начнут общение</div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#EEF0F8] shadow-sm overflow-hidden">
          {conversations.map(c => (
            <div key={c.id} className="flex items-center gap-4 px-6 py-4 border-b border-[#F7F8FC] last:border-0 hover:bg-[#F9F9FF] transition-colors">
              <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] flex items-center justify-center flex-shrink-0">
                <MessageSquare className="w-4 h-4 text-[#334155]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-[#17172F] truncate">{c.title ?? 'Диалог #' + c.id.slice(0, 8)}</div>
                {c.lastMessage && <div className="text-xs text-slate-400 truncate">{c.lastMessage}</div>}
              </div>
              <div className="flex items-center gap-3 flex-shrink-0 text-xs text-slate-400">
                <span className="flex items-center gap-1"><Users className="w-3 h-3" />{c.participantCount}</span>
                <span>{new Date(c.createdAt).toLocaleDateString('ru-RU')}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

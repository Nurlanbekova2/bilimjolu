'use client'

import React, { FormEvent, useEffect, useRef, useState } from 'react'
import { ChevronRight, Loader2, Sparkles } from 'lucide-react'
import type { Locale } from '@/app/i18n/config'

type Message = {
  role: 'user' | 'assistant'
  content: string
}

const P = {
  brown: '#8B6F47',
  brownLt: '#C4A882',
  white: '#FFFFFF',
}

const COPY: Record<Locale, {
  welcome: string
  ready: string
  offline: string
  loading: string
  requestError: string
  emptyError: string
  connectionError: string
  inputLabel: string
  placeholder: string
  sendLabel: string
}> = {
  ru: {
    welcome: 'Здравствуйте! Я Bilim AI на базе Google Gemini. Задайте любой учебный вопрос.',
    ready: 'Gemini готов',
    offline: 'Gemini не настроен',
    loading: 'Готовит ответ…',
    requestError: 'Не удалось получить ответ помощника.',
    emptyError: 'Помощник вернул пустой ответ.',
    connectionError: 'Ошибка соединения с помощником.',
    inputLabel: 'Вопрос Bilim AI',
    placeholder: 'Задайте вопрос Bilim AI...',
    sendLabel: 'Отправить вопрос',
  },
  kg: {
    welcome: 'Саламатсызбы! Мен Google Gemini негизиндеги Bilim AI жардамчысымын. Каалаган окуу суроосун бериңиз.',
    ready: 'Gemini даяр',
    offline: 'Gemini жөндөлгөн эмес',
    loading: 'Жооп даярдалууда…',
    requestError: 'Жардамчыдан жооп алуу мүмкүн болгон жок.',
    emptyError: 'Жардамчы бош жооп кайтарды.',
    connectionError: 'Жардамчы менен байланышууда ката кетти.',
    inputLabel: 'Bilim AI үчүн суроо',
    placeholder: 'Bilim AIга суроо бериңиз...',
    sendLabel: 'Суроону жөнөтүү',
  },
  en: {
    welcome: 'Hello! I am Bilim AI powered by Google Gemini. Ask me any learning question.',
    ready: 'Gemini ready',
    offline: 'Gemini not configured',
    loading: 'Preparing an answer…',
    requestError: 'Could not get a response from the assistant.',
    emptyError: 'The assistant returned an empty response.',
    connectionError: 'Could not connect to the assistant.',
    inputLabel: 'Question for Bilim AI',
    placeholder: 'Ask Bilim AI a question...',
    sendLabel: 'Send question',
  },
}

export default function AIChat({ locale }: { locale: Locale }) {
  const t = COPY[locale]
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: t.welcome },
  ])
  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [providerMode, setProviderMode] = useState<'ready' | 'gemini' | 'offline'>('ready')
  const [error, setError] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = bottomRef.current?.parentElement
    if (container) {
      container.scrollTop = container.scrollHeight
    }
  }, [messages, loading])

  useEffect(() => {
    let cancelled = false
    fetch('/api/ai/chat')
      .then(response => response.json())
      .then((data: { configured?: boolean }) => {
        if (!cancelled) setProviderMode(data.configured ? 'ready' : 'offline')
      })
      .catch(() => {
        if (!cancelled) setProviderMode('offline')
      })
    return () => {
      cancelled = true
    }
  }, [])

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = question.trim()
    if (!text || loading) return

    setQuestion('')
    setError('')
    setLoading(true)
    const history = messages.slice(1)
    setMessages(current => [...current, { role: 'user', content: text }])

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history, locale }),
      })
      const data: { reply?: string; error?: string; mode?: string } = await response.json()
      if (!response.ok) throw new Error(data.error || t.requestError)
      if (!data.reply) throw new Error(t.emptyError)
      setProviderMode(data.mode === 'gemini' ? 'gemini' : data.mode === 'offline' ? 'offline' : 'ready')
      setMessages(current => [...current, { role: 'assistant', content: data.reply! }])
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : t.connectionError)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-full min-h-[440px] flex-col rounded-2xl overflow-hidden border"
      style={{ background:'rgba(255,255,255,0.04)', borderColor:'rgba(255,255,255,0.1)' }}>
      <div className="flex items-center gap-3 px-5 py-4 border-b"
        style={{ borderColor:'rgba(255,255,255,0.08)', background:'rgba(255,255,255,0.05)' }}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background:`linear-gradient(135deg,${P.brown},${P.brownLt})` }}>
          <Sparkles className="w-[18px] h-[18px] text-white" strokeWidth={2} />
        </div>
        <div>
          <div className="font-black text-sm text-white">Bilim AI</div>
          <div className="flex items-center gap-1.5 text-xs" style={{ color:'rgba(255,255,255,0.55)' }}>
            <span className={`w-1.5 h-1.5 rounded-full ${loading ? 'bg-amber-400' : 'bg-green-400'}`} />
            {loading
              ? t.loading
              : providerMode === 'gemini'
                ? 'Gemini отвечает'
                : providerMode === 'offline'
                  ? 'Gemini не настроен'
                  : t.ready}
          </div>
        </div>
      </div>

      <div className="min-h-[220px] flex-1 overflow-y-auto p-5 space-y-3" aria-live="polite">
        {messages.map((message, index) => (
          <div key={`${index}-${message.role}`} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className="max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap"
              style={message.role === 'user'
                ? { background:`linear-gradient(135deg,${P.brown},${P.brownLt})`, color:P.white }
                : { background:'rgba(255,255,255,0.08)', color:'rgba(255,255,255,0.9)' }}>
              {message.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="px-4 py-3 rounded-2xl" style={{ background:'rgba(255,255,255,0.08)' }}>
              <Loader2 className="w-4 h-4 animate-spin" style={{ color:P.brownLt }} />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {error && (
        <div className="mx-5 mb-3 rounded-xl border px-3 py-2 text-xs text-red-100"
          style={{ background:'rgba(185,28,28,0.18)', borderColor:'rgba(252,165,165,0.25)' }}
          role="alert">
          {error}
        </div>
      )}

      <form onSubmit={sendMessage} className="px-5 pb-5">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl border"
          style={{ background:'rgba(255,255,255,0.06)', borderColor:'rgba(255,255,255,0.1)' }}>
          <input
            value={question}
            onChange={event => setQuestion(event.target.value)}
            maxLength={2000}
            disabled={loading}
            aria-label={t.inputLabel}
            placeholder={t.placeholder}
            className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/40"
          />
          <button type="submit" disabled={loading || !question.trim()}
            aria-label={t.sendLabel}
            className="w-9 h-9 flex-shrink-0 rounded-lg flex items-center justify-center disabled:opacity-40"
            style={{ background:`linear-gradient(135deg,${P.brown},${P.brownLt})` }}>
            {loading ? <Loader2 className="w-4 h-4 text-white animate-spin" /> : <ChevronRight className="w-4 h-4 text-white" />}
          </button>
        </div>
      </form>
    </div>
  )
}

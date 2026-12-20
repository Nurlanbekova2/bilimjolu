'use client'

import React, { FormEvent, useEffect, useRef, useState } from 'react'
import { ChevronRight, Loader2, Mic, Sparkles, Square, Volume2 } from 'lucide-react'
import { useVoice, type VoiceProblem } from './ai/useVoice'
import type { Locale } from '@/app/i18n/config'

type Message = {
  role: 'user' | 'assistant'
  content: string
  lang?: Locale
}

const VOICE: Record<Locale, { ask: string; askHint: string; listening: string; listeningHint: string; recognizing: string; preparing: string; done: string; speaking: string; stop: string; read: string; problem: Record<VoiceProblem, string> }> = {
  ru: { ask: 'Спросить голосом', askHint: 'Нажми и говори — писать не нужно', listening: 'Слушаю…', listeningHint: 'Говори. Когда закончишь, нажми на кнопку', recognizing: 'Понимаю вопрос…', preparing: 'Сейчас отвечу…', done: 'Готово', speaking: 'Отвечаю вслух', stop: 'Остановить', read: 'Прочитать вслух',
    problem: { unsupported: 'Микрофон не найден. Подключите его или откройте сайт в Chrome или Safari.', denied: 'Разрешите доступ к микрофону в настройках браузера и попробуйте ещё раз.', silence: 'Я не расслышал. Нажми на микрофон и скажи ещё раз.', failed: 'Не получилось распознать голос. Попробуйте ещё раз или напишите вопрос.' } },
  kg: { ask: 'Үн менен суроо', askHint: 'Басып, сүйлө — жазуунун кереги жок', listening: 'Угуп жатам…', listeningHint: 'Сүйлө. Бүткөндө баскычты бас', recognizing: 'Суроону түшүнүп жатам…', preparing: 'Азыр жооп берем…', done: 'Даяр', speaking: 'Үн менен жооп берип жатам', stop: 'Токтотуу', read: 'Үн чыгарып окуу',
    problem: { unsupported: 'Микрофон табылган жок. Аны туташтырыңыз же сайтты Chrome же Safari менен ачыңыз.', denied: 'Браузердин жөндөөлөрүнөн микрофонго уруксат берип, кайра аракет кылыңыз.', silence: 'Мен укпай калдым. Микрофонду басып, дагы бир жолу айт.', failed: 'Үндү тааный алган жокмун. Кайра аракет кылыңыз же суроону жазыңыз.' } },
  en: { ask: 'Ask by voice', askHint: 'Tap and speak — no typing needed', listening: 'Listening…', listeningHint: 'Speak. Tap the button when you finish', recognizing: 'Understanding your question…', preparing: 'Here comes the answer…', done: 'Done', speaking: 'Reading the answer aloud', stop: 'Stop', read: 'Read aloud',
    problem: { unsupported: 'No microphone found. Connect one or open the site in Chrome or Safari.', denied: 'Allow microphone access in your browser settings and try again.', silence: 'I did not hear you. Tap the microphone and say it again.', failed: 'Could not recognise your voice. Try again or type the question.' } },
}

const P = {
  brown: '#8B6F47',
  brownLt: '#C4A882',
  white: '#FFFFFF',
  blue: '#3b82f6',
  blueLt: '#60a5fa',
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
  suggestions: string[]
}> = {
  ru: {
    welcome: 'Здравствуйте! Я Bilim AI на базе Google Gemini. Задайте любой учебный вопрос.',
    ready: 'Gemini готов',
    offline: 'Офлайн-режим',
    loading: 'Готовит ответ…',
    requestError: 'Не удалось получить ответ помощника.',
    emptyError: 'Помощник вернул пустой ответ.',
    connectionError: 'Ошибка соединения с помощником.',
    inputLabel: 'Вопрос Bilim AI',
    placeholder: 'Задайте вопрос Bilim AI...',
    sendLabel: 'Отправить вопрос',
    suggestions: [
      'Расскажи о программе обучения',
      'Какие кружки и секции есть в школе?',
      'Как записаться в школу?',
      'Объясни квадратное уравнение простыми словами',
    ],
  },
  kg: {
    welcome: 'Саламатсызбы! Мен Google Gemini негизиндеги Bilim AI жардамчысымын. Каалаган окуу суроосун бериңиз.',
    ready: 'Gemini даяр',
    offline: 'Офлайн режим',
    loading: 'Жооп даярдалууда…',
    requestError: 'Жардамчыдан жооп алуу мүмкүн болгон жок.',
    emptyError: 'Жардамчы бош жооп кайтарды.',
    connectionError: 'Жардамчы менен байланышууда ката кетти.',
    inputLabel: 'Bilim AI үчүн суроо',
    placeholder: 'Bilim AIга суроо бериңиз...',
    sendLabel: 'Суроону жөнөтүү',
    suggestions: [
      'Окутуу программасы жөнүндө айтып бер',
      'Мектепте кандай үгүттөр жана секциялар бар?',
      'Мектепке кантип жазылууга болот?',
      'Квадраттык теңдемени жөнөкөй түшүндүр',
    ],
  },
  en: {
    welcome: 'Hello! I am Bilim AI powered by Google Gemini. Ask me any learning question.',
    ready: 'Gemini ready',
    offline: 'Offline mode',
    loading: 'Preparing an answer…',
    requestError: 'Could not get a response from the assistant.',
    emptyError: 'The assistant returned an empty response.',
    connectionError: 'Could not connect to the assistant.',
    inputLabel: 'Question for Bilim AI',
    placeholder: 'Ask Bilim AI a question...',
    sendLabel: 'Send question',
    suggestions: [
      'Tell me about the curriculum',
      'What clubs and activities are available?',
      'How can I enroll in the school?',
      'Explain quadratic equations in simple terms',
    ],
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
  const v = VOICE[locale]
  const voice = useVoice({ locale, onText: text => void ask(text, true), onProblem: problem => setError(v.problem[problem]) })
  const talking = voice.state === 'listening' || voice.state === 'recognizing'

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

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = question.trim()
    if (!text || loading) return
    voice.cancel()
    setQuestion('')
    void ask(text, false)
  }

  function startListening() {
    if (loading) return
    setError('')
    void voice.listen()
  }

  async function ask(text: string, spoken: boolean) {
    setError('')
    setLoading(true)
    const history = messages.slice(1).map(({ role, content }) => ({ role, content: content.slice(0, 2000) }))
    setMessages(current => [...current, { role: 'user', content: text }])

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history, locale, voice: spoken }),
      })
      const data: { reply?: string; error?: string; mode?: string; lang?: Locale } = await response.json()
      if (!response.ok) throw new Error(data.error || t.requestError)
      if (!data.reply) throw new Error(t.emptyError)
      setProviderMode(data.mode === 'gemini' ? 'gemini' : data.mode === 'offline' ? 'offline' : 'ready')
      setMessages(current => [...current, { role: 'assistant', content: data.reply!, lang: data.lang ?? locale }])
      // Asked aloud → answered aloud.
      if (spoken) void voice.speak(data.reply, data.lang ?? locale)
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : t.connectionError)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col rounded-2xl overflow-hidden border"
      style={{ background: P.white, borderColor:'rgba(0,0,0,0.1)' }}>
      <div className="flex items-center gap-3 px-5 py-4 border-b"
        style={{ borderColor:'rgba(0,0,0,0.08)', background:'rgba(0,0,0,0.02)' }}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background:`linear-gradient(135deg,${P.blue},${P.blueLt})` }}>
          <Sparkles className="w-[18px] h-[18px] text-white" strokeWidth={2} />
        </div>
        <div>
          <div className="font-black text-sm" style={{ color: '#1e293b' }}>Bilim AI</div>
          <div className="flex items-center gap-1.5 text-xs" style={{ color:'rgba(0,0,0,0.5)' }}>
            <span className={`w-1.5 h-1.5 rounded-full ${loading || providerMode === 'offline' ? 'bg-amber-400' : 'bg-green-400'}`} />
            {loading
              ? t.loading
              : providerMode === 'gemini'
                ? t.ready
                : providerMode === 'offline'
                  ? t.offline
                  : t.ready}
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 space-y-3" aria-live="polite">
        {messages.map((message, index) => (
          <div key={`${index}-${message.role}`} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className="max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap"
              style={message.role === 'user'
                ? { background:`linear-gradient(135deg,${P.blue},${P.blueLt})`, color:P.white }
                : { background:'rgba(0,0,0,0.05)', color:'#1e293b' }}>
              {message.content}
              {message.role === 'assistant' && index > 0 && (
                <button type="button" onClick={() => { voice.unlock(); void voice.speak(message.content, message.lang ?? locale) }}
                  className="mt-2 flex items-center gap-1.5 rounded-lg py-1 text-xs font-bold text-blue-700 hover:underline">
                  <Volume2 className="h-4 w-4" />{v.read}
                </button>
              )}
            </div>
          </div>
        ))}
        
        {/* Quick suggestions - shown only when no user messages yet */}
        {messages.length === 1 && !loading && (
          <div className="space-y-2 mt-4">
            <button type="button" onClick={startListening}
              className="flex w-full items-center gap-4 rounded-2xl p-4 text-left text-white shadow-lg transition hover:brightness-110 active:scale-[0.98]"
              style={{ background: 'linear-gradient(135deg,#1d4ed8,#7c3aed)' }}>
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/20"><Mic className="h-7 w-7" /></span>
              <span><span className="block text-base font-black">{v.ask}</span><span className="mt-0.5 block text-sm text-white/90">{v.askHint}</span></span>
            </button>
            {t.suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => setQuestion(suggestion)}
                className="w-full text-left px-4 py-3 rounded-xl text-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
                style={{ 
                  background: 'rgba(59, 130, 246, 0.08)', 
                  color: P.blue,
                  border: '1px solid rgba(59, 130, 246, 0.2)'
                }}>
                {suggestion}
              </button>
            ))}
          </div>
        )}
        
        {loading && (
          <div className="flex justify-start">
            <div className="px-4 py-3 rounded-2xl" style={{ background:'rgba(0,0,0,0.05)' }}>
              <Loader2 className="w-4 h-4 animate-spin" style={{ color:P.blue }} />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {error && (
        <div className="mx-5 mb-3 rounded-xl border px-3 py-2 text-xs text-red-700"
          style={{ background:'rgba(239,68,68,0.1)', borderColor:'rgba(239,68,68,0.3)' }}
          role="alert">
          {error}
        </div>
      )}

      {voice.state !== 'idle' && (
        <div role="status" className="mx-5 mb-3 flex shrink-0 items-center gap-4 rounded-2xl border border-blue-200 bg-blue-50 p-4">
          {voice.state === 'recognizing' || voice.state === 'preparing' ? <Loader2 className="h-12 w-12 shrink-0 animate-spin p-2 text-blue-600" /> : (
            <button type="button" onClick={voice.state === 'listening' ? voice.finish : voice.cancel} aria-label={voice.state === 'listening' ? v.done : v.stop}
              className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-white ${voice.state === 'listening' ? 'bg-red-600' : 'bg-blue-600'}`}>
              <span aria-hidden="true" className={`absolute inset-0 rounded-full motion-safe:animate-ping opacity-30 ${voice.state === 'listening' ? 'bg-red-500' : 'bg-blue-500'}`} />
              <Square className="relative h-5 w-5 fill-current" />
            </button>
          )}
          <div className="min-w-0 flex-1 text-slate-800">
            <p className="font-black">{voice.state === 'listening' ? v.listening : voice.state === 'recognizing' ? v.recognizing : voice.state === 'preparing' ? v.preparing : v.speaking}</p>
            {(voice.state === 'listening' || voice.state === 'speaking') && <p className="text-xs text-slate-600">{voice.state === 'listening' ? v.listeningHint : v.stop}</p>}
          </div>
        </div>
      )}

      <form onSubmit={sendMessage} className="shrink-0 px-5 pb-5">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl border"
          style={{ background:'rgba(0,0,0,0.03)', borderColor:'rgba(0,0,0,0.1)' }}>
          <input
            value={question}
            onChange={event => setQuestion(event.target.value)}
            maxLength={2000}
            disabled={loading}
            aria-label={t.inputLabel}
            placeholder={t.placeholder}
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400"
            style={{ color: '#1e293b' }}
          />
          <button type="button" onClick={startListening} disabled={loading || talking} aria-label={v.ask} title={v.ask}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-white transition hover:bg-violet-700 disabled:opacity-40">
            <Mic className="h-5 w-5" />
          </button>
          <button type="submit" disabled={loading || !question.trim()}
            aria-label={t.sendLabel}
            className="w-9 h-9 flex-shrink-0 rounded-lg flex items-center justify-center disabled:opacity-40"
            style={{ background:`linear-gradient(135deg,${P.blue},${P.blueLt})` }}>
            {loading ? <Loader2 className="w-4 h-4 text-white animate-spin" /> : <ChevronRight className="w-4 h-4 text-white" />}
          </button>
        </div>
      </form>
    </div>
  )
}

'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Locale } from '@/app/i18n/config'

export type VoiceState = 'idle' | 'listening' | 'recognizing' | 'speaking'
export type VoiceProblem = 'unsupported' | 'denied' | 'silence' | 'failed'

const MAX_MS = 30_000        // longest question
const NO_SPEECH_MS = 8_000   // nobody said anything
const PAUSE_MS = 1_800       // a pause after speech means the question is over

/** Any recording the browser makes → 16 kHz mono WAV, which the speech service accepts from every browser. */
async function toWav(blob: Blob, ctx: AudioContext) {
  const decoded = await ctx.decodeAudioData(await blob.arrayBuffer())
  const rate = 16_000
  const offline = new OfflineAudioContext(1, Math.max(1, Math.ceil(decoded.duration * rate)), rate)
  const source = offline.createBufferSource()
  source.buffer = decoded
  source.connect(offline.destination)
  source.start()
  const samples = (await offline.startRendering()).getChannelData(0)
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2))
  const ascii = (at: number, s: string) => { for (let i = 0; i < s.length; i++) view.setUint8(at + i, s.charCodeAt(i)) }
  ascii(0, 'RIFF'); view.setUint32(4, 36 + samples.length * 2, true); ascii(8, 'WAVEfmt ')
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true)
  view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true)
  ascii(36, 'data'); view.setUint32(40, samples.length * 2, true)
  samples.forEach((s, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 0x7fff, true))
  return new Blob([view.buffer], { type: 'audio/wav' })
}

/** Text as it should sound: no Markdown marks or emoji. */
function speakable(text: string) {
  return text.replace(/[*_#`~|]+/g, '').replace(/\p{Extended_Pictographic}/gu, '').replace(/\s+/g, ' ').trim()
}

/** Cut into sentence-sized pieces: long utterances are silently dropped by some browsers. */
function pieces(text: string, size: number) {
  const out: string[] = []
  for (const sentence of text.match(/[^.!?…]+[.!?…]*\s*/g) ?? [text]) {
    if (out.length && (out[out.length - 1] + sentence).length <= size) out[out.length - 1] += sentence
    else for (let i = 0; i < sentence.length; i += size) out.push(sentence.slice(i, i + size))
  }
  return out.map(s => s.trim()).filter(Boolean)
}

async function deviceVoice(prefix: string): Promise<SpeechSynthesisVoice | null> {
  if (!('speechSynthesis' in window)) return null
  if (!speechSynthesis.getVoices().length) {
    await new Promise<void>(resolve => { speechSynthesis.addEventListener('voiceschanged', () => resolve(), { once: true }); setTimeout(resolve, 700) })
  }
  return speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith(prefix)) ?? null
}

/** Microphone → text, and text → voice. */
export function useVoice({ locale, onText, onProblem }: { locale: Locale; onText: (text: string) => void; onProblem: (problem: VoiceProblem) => void }) {
  const [state, setState] = useState<VoiceState>('idle')
  const ctxRef = useRef<AudioContext | null>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const sourceRef = useRef<AudioBufferSourceNode | null>(null)
  const turn = useRef(0) // bumped to cancel whatever is in progress
  const handlers = useRef({ onText, onProblem })
  useEffect(() => { handlers.current = { onText, onProblem } })

  const cancel = useCallback(() => {
    turn.current++
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop()
    recorderRef.current = null
    if ('speechSynthesis' in window) speechSynthesis.cancel()
    try { sourceRef.current?.stop() } catch { /* already finished */ }
    sourceRef.current = null
    setState('idle')
  }, [])

  // Closing the chat must release the microphone and stop the voice.
  useEffect(() => () => { cancel(); void ctxRef.current?.close(); ctxRef.current = null }, [cancel])

  /** Must run inside a tap: phones only allow sound that a tap has started. */
  const unlock = useCallback(() => {
    if (!ctxRef.current || ctxRef.current.state === 'closed') ctxRef.current = new AudioContext()
    void ctxRef.current.resume()
    if ('speechSynthesis' in window) speechSynthesis.speak(new SpeechSynthesisUtterance(''))
    return ctxRef.current
  }, [])

  const listen = useCallback(async () => {
    cancel()
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') { handlers.current.onProblem('unsupported'); return }
    const mine = turn.current
    const ctx = unlock()
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
    } catch (error) {
      if (turn.current === mine) handlers.current.onProblem(error instanceof DOMException && error.name === 'NotFoundError' ? 'unsupported' : 'denied')
      return
    }
    const release = () => stream.getTracks().forEach(track => track.stop())
    if (turn.current !== mine) { release(); return }

    const recorder = new MediaRecorder(stream)
    recorderRef.current = recorder
    const chunks: Blob[] = []
    recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data) }

    const analyser = ctx.createAnalyser()
    const mic = ctx.createMediaStreamSource(stream)
    mic.connect(analyser)
    const wave = new Float32Array(analyser.fftSize)
    const started = Date.now()
    let spoke = false, lastLoud = started, peak = 0
    const timer = window.setInterval(() => {
      analyser.getFloatTimeDomainData(wave)
      const level = Math.sqrt(wave.reduce((sum, v) => sum + v * v, 0) / wave.length)
      const now = Date.now()
      // A classroom is never silent: compare with how loud this voice is, not with zero.
      peak = Math.max(peak * 0.995, level)
      if (level > Math.max(0.015, peak * 0.25)) { spoke = true; lastLoud = now }
      if (now - started > MAX_MS || (spoke ? now - lastLoud > PAUSE_MS : now - started > NO_SPEECH_MS)) {
        if (recorder.state === 'recording') recorder.stop()
      }
    }, 100)

    recorder.onstop = async () => {
      window.clearInterval(timer); mic.disconnect(); release()
      if (turn.current !== mine) return
      setState('recognizing')
      try {
        const wav = await toWav(new Blob(chunks, { type: recorder.mimeType }), ctx)
        const response = await fetch(`/api/ai/voice?lang=${locale}`, { method: 'POST', headers: { 'Content-Type': 'audio/wav' }, body: wav })
        const data = await response.json() as { success: boolean; text?: string; reason?: string }
        if (turn.current !== mine) return
        setState('idle')
        if (data.success && data.text) handlers.current.onText(data.text)
        else handlers.current.onProblem(data.reason === 'silence' || data.reason === 'audio' ? 'silence' : 'failed')
      } catch {
        if (turn.current !== mine) return
        setState('idle'); handlers.current.onProblem('failed')
      }
    }
    recorder.start()
    setState('listening')
  }, [cancel, locale, unlock])

  /** The child tapped "done" before the automatic pause detection did. */
  const finish = useCallback(() => { if (recorderRef.current?.state === 'recording') recorderRef.current.stop() }, [])

  const speak = useCallback(async (text: string, lang: Locale) => {
    cancel()
    const mine = turn.current
    const active = () => turn.current === mine
    const clean = speakable(text)
    if (!clean) return
    setState('speaking')

    const withDevice = async (voice: SpeechSynthesisVoice) => {
      for (const part of pieces(clean, 180)) {
        if (!active()) return
        await new Promise<void>(resolve => {
          const u = new SpeechSynthesisUtterance(part)
          u.voice = voice; u.lang = voice.lang; u.rate = 0.95
          u.onend = () => resolve(); u.onerror = () => resolve()
          speechSynthesis.speak(u)
        })
      }
    }
    const withServer = async () => {
      const ctx = ctxRef.current ?? unlock()
      for (const part of pieces(clean, 600).slice(0, 4)) {
        const response = await fetch('/api/ai/speech', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: part }) })
        if (!response.ok) return false
        const buffer = await ctx.decodeAudioData(await response.arrayBuffer())
        if (!active()) return true
        await new Promise<void>(resolve => {
          const source = ctx.createBufferSource()
          sourceRef.current = source
          source.buffer = buffer; source.connect(ctx.destination); source.onended = () => resolve(); source.start()
        })
        if (!active()) return true
      }
      return true
    }

    try {
      // Phones and computers speak Russian and English themselves, at once; none of them speaks Kyrgyz.
      const own = lang === 'kg' ? null : await deviceVoice(lang)
      if (!active()) return
      if (own) await withDevice(own)
      else if (!await withServer() && active()) {
        const russian = lang === 'kg' ? await deviceVoice('ru') : null
        if (russian && active()) await withDevice(russian)
      }
    } catch { /* the answer is still on the screen */ }
    if (active()) setState('idle')
  }, [cancel, unlock])

  return { state, listen, finish, speak, cancel, unlock }
}

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// Each model has its own quota, so the next one also helps when the first is exhausted.
const MODELS = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts', 'gemini-3.1-flash-tts-preview']

/** Audio pieces from a Gemini event stream, as bare 16-bit mono PCM. */
async function* audioPieces(body: ReadableStream<Uint8Array>): AsyncGenerator<{ pcm: Buffer; rate: number }> {
  const decoder = new TextDecoder()
  const reader = body.getReader()
  let pending = ''
  try {
    for (;;) {
      const { done, value } = await reader.read()
      pending += done ? '\n\n' : decoder.decode(value, { stream: true })
      const events = pending.split(/\r?\n\r?\n/)
      pending = events.pop() ?? ''
      for (const event of events) {
        if (!event.startsWith('data:')) continue
        for (const part of JSON.parse(event.slice(5))?.candidates?.[0]?.content?.parts ?? []) {
          const audio = part.inlineData as { data?: string; mimeType?: string } | undefined
          if (!audio?.data) continue
          const raw = Buffer.from(audio.data, 'base64')
          yield { pcm: raw.toString('latin1', 0, 4) === 'RIFF' ? raw.subarray(44) : raw, rate: Number(/rate=(\d+)/.exec(audio.mimeType ?? '')?.[1] ?? 24000) }
        }
      }
      if (done) return
    }
  } finally {
    await reader.cancel().catch(() => { /* already closed */ })
  }
}

/**
 * POST { text } — text to speech, streamed as it is produced so the voice starts in about a second.
 * Used where the device has no voice of its own (Kyrgyz above all).
 */
export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ success: false }, { status: 401 })
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY
  if (!apiKey) return NextResponse.json({ success: false }, { status: 503 })
  const input = await request.json().catch(() => null) as { text?: unknown } | null
  const text = typeof input?.text === 'string' ? input.text.trim().slice(0, 2000) : ''
  if (!text) return NextResponse.json({ success: false }, { status: 400 })

  const body = JSON.stringify({
    contents: [{ role: 'user', parts: [{ text }] }],
    generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } } },
  })
  for (const model of MODELS) {
    if (request.signal.aborted) break
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey }, body, cache: 'no-store',
        signal: AbortSignal.any([request.signal, AbortSignal.timeout(55_000)]),
      })
      if (!response.ok || !response.body) { console.error('[ai/speech]', model, response.status); continue }
      const pieces = audioPieces(response.body)
      // Wait for real sound before answering: until then another model can still take over.
      const first = await pieces.next()
      if (first.done) { console.error('[ai/speech]', model, 'no audio'); continue }
      const stream = new ReadableStream<Uint8Array>({
        start(controller) { controller.enqueue(new Uint8Array(first.value.pcm)) },
        async pull(controller) {
          try {
            const next = await pieces.next()
            if (next.done) controller.close()
            else controller.enqueue(new Uint8Array(next.value.pcm))
          } catch (error) { controller.error(error) }
        },
        async cancel() { await pieces.return(undefined) },
      })
      return new NextResponse(stream, { headers: { 'Content-Type': 'application/octet-stream', 'X-Sample-Rate': String(first.value.rate), 'Cache-Control': 'private, no-store, no-transform' } })
    } catch (error) {
      if (!request.signal.aborted) console.error('[ai/speech]', model, error)
    }
  }
  return NextResponse.json({ success: false }, { status: 503 })
}

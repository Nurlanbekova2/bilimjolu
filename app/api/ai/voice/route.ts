import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

// The first one understood Kyrgyz best in our test and answers in 1-3 seconds.
const MODELS = ['gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'gemini-flash-lite-latest']
const MAX_BYTES = 2_000_000 // about a minute of 16 kHz mono WAV
const LANGUAGE: Record<string, string> = { ru: 'Russian', kg: 'Kyrgyz', en: 'English' }

/** POST audio/wav?lang=ru — speech to text, so children who cannot type yet can ask aloud. */
export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ success: false, reason: 'auth' }, { status: 401 })
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY
  if (!apiKey) return NextResponse.json({ success: false, reason: 'unavailable' }, { status: 503 })

  const audio = Buffer.from(await request.arrayBuffer())
  if (audio.length < 1000 || audio.length > MAX_BYTES || audio.toString('latin1', 0, 4) !== 'RIFF') {
    return NextResponse.json({ success: false, reason: 'audio' }, { status: 400 })
  }
  const likely = LANGUAGE[request.nextUrl.searchParams.get('lang') ?? ''] ?? 'Russian'
  const body = JSON.stringify({
    contents: [{ role: 'user', parts: [
      { text: `Transcribe this recording of a school student in Kyrgyzstan asking a question. The language is Russian, Kyrgyz or English (most likely ${likely}) and never Kazakh; write Kyrgyz with Kyrgyz spelling. Output only the spoken words, without comments, and do not answer the question. If there is no clear speech, output exactly: EMPTY` },
      { inlineData: { mimeType: 'audio/wav', data: audio.toString('base64') } },
    ] }],
    generationConfig: { temperature: 0, maxOutputTokens: 500 },
  })
  for (const model of MODELS) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey }, body, cache: 'no-store', signal: AbortSignal.timeout(12_000),
      })
      if (!response.ok) { console.error('[ai/voice]', model, response.status); continue }
      const data = await response.json()
      const text = (data?.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? '').join('').trim().slice(0, 2000)
      if (!text || text === 'EMPTY') return NextResponse.json({ success: false, reason: 'silence' })
      return NextResponse.json({ success: true, text })
    } catch (error) {
      console.error('[ai/voice]', model, error)
    }
  }
  return NextResponse.json({ success: false, reason: 'unavailable' }, { status: 503 })
}

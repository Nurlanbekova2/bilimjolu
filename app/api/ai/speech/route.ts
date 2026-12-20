import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

const MODELS = ['gemini-3.8-flash-tts', 'gemini-3.1-flash-tts-preview']

/** Some models answer with bare PCM; browsers need a WAV header in front of it. */
function pcmToWav(pcm: Buffer, rate: number) {
  const h = Buffer.alloc(44)
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8)
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22)
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34)
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40)
  return Buffer.concat([h, pcm])
}

/** POST { text } — text to speech. Used where the device has no voice of its own (Kyrgyz above all). */
export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ success: false }, { status: 401 })
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY
  if (!apiKey) return NextResponse.json({ success: false }, { status: 503 })
  const input = await request.json().catch(() => null) as { text?: unknown } | null
  const text = typeof input?.text === 'string' ? input.text.trim().slice(0, 700) : ''
  if (!text) return NextResponse.json({ success: false }, { status: 400 })

  const body = JSON.stringify({
    contents: [{ role: 'user', parts: [{ text }] }],
    generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } } },
  })
  for (const model of MODELS) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey }, body, cache: 'no-store', signal: AbortSignal.timeout(14_000),
      })
      if (!response.ok) { console.error('[ai/speech]', model, response.status); continue }
      const audio = (await response.json())?.candidates?.[0]?.content?.parts?.find((p: { inlineData?: unknown }) => p.inlineData)?.inlineData as { data: string; mimeType: string } | undefined
      if (!audio?.data) continue
      const raw = Buffer.from(audio.data, 'base64')
      const wav = raw.toString('latin1', 0, 4) === 'RIFF' ? raw : pcmToWav(raw, Number(/rate=(\d+)/.exec(audio.mimeType)?.[1] ?? 24000))
      return new NextResponse(new Uint8Array(wav), { headers: { 'Content-Type': 'audio/wav', 'Cache-Control': 'private, no-store' } })
    } catch (error) {
      console.error('[ai/speech]', model, error)
    }
  }
  return NextResponse.json({ success: false }, { status: 503 })
}

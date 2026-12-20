/** Speech that was already received, so "read aloud" again starts at once and costs nothing. */
const cache = new Map<string, { rate: number; pcm: Uint8Array }>()
const CACHE_SIZE = 8

function remember(text: string, rate: number, chunks: Uint8Array[]) {
  const pcm = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0))
  let at = 0
  for (const c of chunks) { pcm.set(c, at); at += c.length }
  cache.set(text, { rate, pcm })
  if (cache.size > CACHE_SIZE) cache.delete(cache.keys().next().value!)
}

/**
 * Speak text with the server voice, playing the sound while it is still arriving.
 * Resolves when the voice has finished; false means there was no sound at all.
 */
export async function streamSpeech(text: string, ctx: AudioContext, signal: AbortSignal, onStart: () => void): Promise<boolean> {
  const playing = new Set<AudioBufferSourceNode>()
  let playhead = 0, started = false, rate = 24_000

  const play = (bytes: Uint8Array) => {
    const samples = bytes.length >> 1
    if (!samples) return
    const view = new DataView(bytes.buffer, bytes.byteOffset, samples * 2)
    const buffer = ctx.createBuffer(1, samples, rate)
    const channel = buffer.getChannelData(0)
    for (let i = 0; i < samples; i++) channel[i] = view.getInt16(i * 2, true) / 0x8000
    const node = ctx.createBufferSource()
    node.buffer = buffer
    node.connect(ctx.destination)
    node.onended = () => playing.delete(node)
    playing.add(node)
    playhead = Math.max(playhead, ctx.currentTime + 0.05) // after a network pause, go on from now
    node.start(playhead)
    playhead += buffer.duration
    if (!started) { started = true; onStart() }
  }
  const silence = () => { for (const node of playing) { try { node.stop() } catch { /* already finished */ } } }
  signal.addEventListener('abort', silence, { once: true })

  try {
    const saved = cache.get(text)
    if (saved) { rate = saved.rate; play(saved.pcm) } else {
      const response = await fetch('/api/ai/speech', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }), signal })
      if (!response.ok || !response.body) return false
      rate = Number(response.headers.get('X-Sample-Rate')) || rate
      const reader = response.body.getReader()
      const all: Uint8Array[] = []
      let waiting: Uint8Array = new Uint8Array(0)
      for (;;) {
        const { done, value } = await reader.read()
        if (signal.aborted) return true
        if (value) {
          all.push(value)
          const joined = new Uint8Array(waiting.length + value.length)
          joined.set(waiting); joined.set(value, waiting.length)
          waiting = joined
        }
        // A short reserve first, then small steps: no stutter and almost no delay.
        const need = rate * 2 * (started ? 0.2 : 0.35)
        if (done || waiting.length >= need) {
          const even = waiting.length & ~1
          play(waiting.subarray(0, even))
          waiting = waiting.slice(even)
        }
        if (done) break
      }
      remember(text, rate, all)
    }
    while (!signal.aborted && ctx.currentTime < playhead) await new Promise(resolve => setTimeout(resolve, 80))
    return started
  } catch (error) {
    if (signal.aborted) return true
    if (!started) throw error
    while (!signal.aborted && ctx.currentTime < playhead) await new Promise(resolve => setTimeout(resolve, 80))
    return true
  } finally {
    signal.removeEventListener('abort', silence)
  }
}

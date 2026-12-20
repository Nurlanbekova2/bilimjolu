/**
 * Files attached to study materials. The school has no separate file storage,
 * so a small file is kept in the database inside LearningMaterial.externalUrl as
 * data:<mime>;name=<file name>;base64,<content>, with materialType = 'file'.
 * Lists must never select externalUrl for these rows: it holds the whole file.
 */
export const FILE_TYPE = 'file'
/** Files of homework, see lib/work-files.ts. Not study materials. */
export const WORK_TYPE = 'homework'
export const MAX_FILE_BYTES = 4 * 1024 * 1024 // Vercel rejects requests above 4.5 MB

const MIME: Record<string, string> = {
  pdf: 'application/pdf', txt: 'text/plain',
  doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp3: 'audio/mpeg', m4a: 'audio/mp4',
}
export const FILE_ACCEPT = Object.keys(MIME).map(ext => `.${ext}`).join(',')

/** The type comes from our own list by extension; the browser's claim is not trusted. */
export function fileMime(name: string): string | null {
  return MIME[name.split('.').pop()?.toLowerCase() ?? ''] ?? null
}

export function encodeFile(name: string, mime: string, bytes: Uint8Array) {
  return `data:${mime};name=${encodeURIComponent(name.slice(-120))};base64,${Buffer.from(bytes).toString('base64')}`
}

export function decodeFile(value: string): { mime: string; name: string; bytes: Buffer } | null {
  const comma = value.indexOf(',')
  const head = /^data:([^;,]+);name=([^;,]*);base64$/.exec(value.slice(0, comma))
  return head ? { mime: head[1], name: decodeURIComponent(head[2]), bytes: Buffer.from(value.slice(comma + 1), 'base64') } : null
}

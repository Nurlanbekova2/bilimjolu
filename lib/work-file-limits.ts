/** Shared by the browser and the server. */
export type WorkFile = { id: string; name: string; url: string; image: boolean }
export const MAX_WORK_FILES = 5
export const MAX_REQUEST_BYTES = 4 * 1024 * 1024 // Vercel rejects requests above 4.5 MB

/** A phone photo is 3–10 MB: make it at most 1600 px on the long side, still readable. Other files stay as they are. */
export async function shrinkPhoto(file: File): Promise<File> {
  if (!file.type.startsWith('image/') && !/\.(jpe?g|png|webp|heic)$/i.test(file.name)) return file
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const ratio = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio))
    const context = canvas.getContext('2d')!
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.8))
    if (!blob) throw new Error('canvas')
    return new File([blob], `${file.name.replace(/\.[^.]+$/, '') || 'photo'}.jpg`, { type: 'image/jpeg' })
  } finally { URL.revokeObjectURL(url) }
}

/** Any picture → square 256×256 JPEG data URL, small enough to store with the profile. */
export async function sourceToAvatar(src: string): Promise<string> {
  const image = new Image()
  image.src = src
  try { await image.decode() } catch { throw new Error('Не удалось открыть картинку. Выберите фото JPG или PNG.') }
  const size = 256, side = Math.min(image.naturalWidth, image.naturalHeight)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const context = canvas.getContext('2d')!
  context.fillStyle = '#fff'
  context.fillRect(0, 0, size, size)
  context.drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2, side, side, 0, 0, size, size)
  return canvas.toDataURL('image/jpeg', 0.82)
}

export async function fileToAvatar(file: File): Promise<string> {
  const url = URL.createObjectURL(file)
  try { return await sourceToAvatar(url) } finally { URL.revokeObjectURL(url) }
}

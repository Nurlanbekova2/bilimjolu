'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Camera, FileText, Loader2, X } from 'lucide-react'
import { FILE_ACCEPT } from '@/lib/material-file'
import { MAX_REQUEST_BYTES, MAX_WORK_FILES, shrinkPhoto, type WorkFile } from '@/lib/work-file-limits'

/* Photos and files of homework. Colours follow the text around, so it suits every cabinet and theme. */

const T = {
  ru: { add: 'Прикрепить фото или файл', hint: `До ${MAX_WORK_FILES} файлов: фото, PDF, Word`, remove: 'Убрать', tooMany: `Можно прикрепить не больше ${MAX_WORK_FILES} файлов`, tooBig: 'Файлы вместе больше 4 МБ. Прикрепите меньше файлов.', bad: 'Не удалось открыть фото. Выберите JPG или PNG.' },
  kg: { add: 'Сүрөт же файл кошуу', hint: `${MAX_WORK_FILES} файлга чейин: сүрөт, PDF, Word`, remove: 'Алып салуу', tooMany: `${MAX_WORK_FILES} файлдан ашык кошууга болбойт`, tooBig: 'Файлдар чогуусу менен 4 МБдан чоң. Азыраак файл кошуңуз.', bad: 'Сүрөт ачылган жок. JPG же PNG тандаңыз.' },
  en: { add: 'Attach a photo or file', hint: `Up to ${MAX_WORK_FILES} files: photos, PDF, Word`, remove: 'Remove', tooMany: `You can attach up to ${MAX_WORK_FILES} files`, tooBig: 'The files are larger than 4 MB together. Attach fewer files.', bad: 'Could not open the photo. Choose a JPG or PNG.' },
}
type Lang = keyof typeof T

function Tile({ name, url, image, onRemove, removeLabel }: { name: string; url: string; image: boolean; onRemove?: () => void; removeLabel?: string }) {
  return (
    <span className="relative inline-block">
      <a href={url} target="_blank" rel="noopener noreferrer" title={name}
        className="flex h-24 w-24 flex-col items-center justify-center gap-1.5 overflow-hidden rounded-xl border border-current/20 text-center transition hover:border-current/50">
        {image
          // eslint-disable-next-line @next/next/no-img-element -- private file behind a login, the image optimiser cannot fetch it
          ? <img src={url} alt={name} loading="lazy" className="h-full w-full object-cover" />
          : <><FileText className="h-6 w-6 opacity-60" /><span className="line-clamp-2 w-full break-all px-1.5 text-[10px] font-semibold leading-tight">{name}</span></>}
      </a>
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={`${removeLabel}: ${name}`}
          className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-white shadow"><X className="h-4 w-4" /></button>
      )}
    </span>
  )
}

export function WorkFileList({ files }: { files: WorkFile[] }) {
  return files.length === 0 ? null : <div className="mt-3 flex flex-wrap gap-3">{files.map(f => <Tile key={f.id} {...f} />)}</div>
}

export function WorkFilePicker({ lang, saved = [], onRemoveSaved, files, onChange, disabled }: {
  lang: Lang; saved?: WorkFile[]; onRemoveSaved?: (id: string) => void; files: File[]; onChange: (files: File[]) => void; disabled?: boolean
}) {
  const t = T[lang]
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const previews = useMemo(() => files.map(f => URL.createObjectURL(f)), [files])
  useEffect(() => () => previews.forEach(url => URL.revokeObjectURL(url)), [previews])

  async function pick(list: File[]) {
    setError('')
    if (list.length === 0) return
    if (saved.length + files.length + list.length > MAX_WORK_FILES) return setError(t.tooMany)
    setBusy(true)
    try {
      const next = [...files]
      for (const f of list) next.push(await shrinkPhoto(f))
      if (next.reduce((sum, f) => sum + f.size, 0) > MAX_REQUEST_BYTES) setError(t.tooBig)
      else onChange(next)
    } catch { setError(t.bad) }
    finally { setBusy(false) }
  }

  return (
    <div className="mt-3">
      {saved.length + files.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-3">
          {saved.map(f => <Tile key={f.id} {...f} onRemove={() => onRemoveSaved?.(f.id)} removeLabel={t.remove} />)}
          {files.map((f, i) => <Tile key={previews[i]} name={f.name} url={previews[i]} image={f.type.startsWith('image/')} onRemove={() => onChange(files.filter(x => x !== f))} removeLabel={t.remove} />)}
        </div>
      )}
      <input ref={input} type="file" multiple accept={`image/*,${FILE_ACCEPT}`} className="hidden"
        onChange={e => { const list = [...(e.target.files ?? [])]; e.target.value = ''; void pick(list) }} />
      <button type="button" onClick={() => input.current?.click()} disabled={disabled || busy || saved.length + files.length >= MAX_WORK_FILES}
        className="flex w-full flex-wrap items-center justify-center gap-x-2 rounded-xl border-2 border-dashed border-current/25 px-4 py-3 text-sm font-bold transition hover:border-current/50 disabled:opacity-50">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}{t.add}
        <span className="w-full text-xs font-medium opacity-60">{t.hint}</span>
      </button>
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-red-500">{error}</p>}
    </div>
  )
}

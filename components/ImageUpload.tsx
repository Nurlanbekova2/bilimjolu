'use client'

import React, { useState, useRef } from 'react'
import { Upload, X, Loader2, Image as ImageIcon } from 'lucide-react'

interface ImageUploadProps {
  value?: string | null
  onChange: (fileId: string | null, imageUrl: string | null) => void
  disabled?: boolean
}

export function ImageUpload({ value, onChange, disabled }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState<string | null>(value || null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Пожалуйста, выберите изображение')
      return
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('Размер файла не должен превышать 10MB')
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/admin/media', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()
      if (data.success) {
        setPreview(data.file.url)
        onChange(data.file.id, data.file.url)
      } else {
        alert(data.message || 'Ошибка при загрузке')
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert('Ошибка при загрузке файла')
    } finally {
      setUploading(false)
    }
  }

  function handleRemove() {
    setPreview(null)
    onChange(null, null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-slate-600">Фото (необязательно)</label>
      
      {!preview ? (
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={disabled || uploading}
            className="hidden"
            id="image-upload"
          />
          <label
            htmlFor="image-upload"
            className={`flex items-center justify-center gap-2 w-full px-4 py-8 rounded-xl border-2 border-dashed transition-colors cursor-pointer ${
              disabled || uploading
                ? 'border-slate-200 bg-slate-50 cursor-not-allowed'
                : 'border-[#7856D9]/30 bg-[#F3EFFF]/30 hover:bg-[#F3EFFF]/50 hover:border-[#7856D9]/50'
            }`}
          >
            {uploading ? (
              <>
                <Loader2 className="w-5 h-5 text-[#7856D9] animate-spin" />
                <span className="text-sm font-semibold text-[#7856D9]">Загрузка...</span>
              </>
            ) : (
              <>
                <Upload className="w-5 h-5 text-[#7856D9]" />
                <span className="text-sm font-semibold text-[#7856D9]">Загрузить фото</span>
              </>
            )}
          </label>
          <p className="text-xs text-slate-400 mt-1">JPG, PNG, GIF или WEBP. Максимум 10MB</p>
        </div>
      ) : (
        <div className="relative group">
          <div className="relative w-full h-48 rounded-xl overflow-hidden border-2 border-[#EEF0F8]">
            <img
              src={preview}
              alt="Preview"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button
                type="button"
                onClick={handleRemove}
                disabled={disabled}
                className="p-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-white/90 backdrop-blur-sm">
            <ImageIcon className="w-4 h-4 text-[#7856D9]" />
          </div>
        </div>
      )}
    </div>
  )
}

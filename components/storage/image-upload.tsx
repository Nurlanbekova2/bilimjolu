'use client';

/**
 * Компонент для загрузки изображений с автоматическим сжатием
 */

import { useState, useRef, ChangeEvent } from 'react';
import { Upload, X, Image as ImageIcon, CheckCircle, AlertCircle } from 'lucide-react';
import { compressImage, getDataUrl } from '@/lib/storage/image-utils';

interface ImageUploadProps {
  onUploadComplete?: (fileId: string, url?: string) => void;
  onUploadError?: (error: string) => void;
  maxSizeMB?: number;
  isPublic?: boolean;
  prefix?: string;
  disabled?: boolean;
  compressBeforeUpload?: boolean;
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}

interface UploadingImage {
  file: File;
  preview: string;
  status: 'uploading' | 'success' | 'error';
  error?: string;
  fileId?: string;
  url?: string;
}

export function ImageUpload({
  onUploadComplete,
  onUploadError,
  maxSizeMB = 5,
  isPublic = false,
  prefix,
  disabled = false,
  compressBeforeUpload = true,
  maxWidth = 1920,
  maxHeight = 1920,
  quality = 0.8,
}: ImageUploadProps) {
  const [uploadingImage, setUploadingImage] = useState<UploadingImage | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const file = files[0];

    // Проверка типа
    if (!file.type.startsWith('image/')) {
      onUploadError?.('Файл должен быть изображением');
      return;
    }

    // Получаем превью
    const preview = await getDataUrl(file);

    setUploadingImage({
      file,
      preview,
      status: 'uploading',
    });

    await uploadImage(file);
  };

  const uploadImage = async (file: File) => {
    try {
      let fileToUpload = file;

      // Сжимаем изображение если нужно
      if (compressBeforeUpload) {
        fileToUpload = await compressImage(file, {
          maxWidth,
          maxHeight,
          quality,
        });
      }

      // Проверка размера после сжатия
      if (fileToUpload.size > maxSizeMB * 1024 * 1024) {
        throw new Error(`Файл слишком большой. Максимум ${maxSizeMB} MB`);
      }

      const formData = new FormData();
      formData.append('file', fileToUpload);
      formData.append('isPublic', String(isPublic));
      if (prefix) formData.append('prefix', prefix);

      const response = await fetch('/api/storage/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Ошибка загрузки');
      }

      const result = await response.json();

      setUploadingImage((prev) =>
        prev
          ? {
              ...prev,
              status: 'success',
              fileId: result.data.id,
              url: result.data.url,
            }
          : null
      );

      onUploadComplete?.(result.data.id, result.data.url);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки';

      setUploadingImage((prev) =>
        prev
          ? {
              ...prev,
              status: 'error',
              error: errorMessage,
            }
          : null
      );

      onUploadError?.(errorMessage);
    }
  };

  const removeImage = () => {
    setUploadingImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  };

  return (
    <div className="w-full">
      {!uploadingImage ? (
        // Зона загрузки
        <div
          className={`
            border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
            transition-colors duration-200
            ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !disabled && fileInputRef.current?.click()}
        >
          <ImageIcon className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p className="text-lg font-medium text-gray-700 mb-2">
            Перетащите изображение или нажмите для выбора
          </p>
          <p className="text-sm text-gray-500">
            Максимальный размер: {maxSizeMB} MB
          </p>
          {compressBeforeUpload && (
            <p className="text-xs text-gray-400 mt-2">
              Изображение будет автоматически сжато до {maxWidth}x{maxHeight}px
            </p>
          )}
        </div>
      ) : (
        // Превью загружаемого изображения
        <div className="relative">
          <img
            src={uploadingImage.preview}
            alt="Preview"
            className="w-full h-auto rounded-lg"
          />

          {/* Оверлей со статусом */}
          <div className="absolute inset-0 bg-black bg-opacity-50 rounded-lg flex items-center justify-center">
            {uploadingImage.status === 'uploading' && (
              <div className="text-white text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-2" />
                <p className="text-sm">Загрузка...</p>
              </div>
            )}

            {uploadingImage.status === 'success' && (
              <div className="text-white text-center">
                <CheckCircle className="w-12 h-12 mx-auto mb-2" />
                <p className="text-sm">Успешно загружено</p>
              </div>
            )}

            {uploadingImage.status === 'error' && (
              <div className="text-white text-center">
                <AlertCircle className="w-12 h-12 mx-auto mb-2" />
                <p className="text-sm">{uploadingImage.error}</p>
              </div>
            )}
          </div>

          {/* Кнопка удаления */}
          <button
            onClick={removeImage}
            className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-lg hover:bg-gray-100"
          >
            <X className="w-4 h-4 text-gray-700" />
          </button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        disabled={disabled}
        className="hidden"
        onChange={(e: ChangeEvent<HTMLInputElement>) => handleFileSelect(e.target.files)}
      />
    </div>
  );
}

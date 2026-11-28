/**
 * Дополнительные утилиты для валидации и работы с файлами
 */

import mime from 'mime-types';

export const FILE_SIZE_LIMITS = {
  IMAGE: 5 * 1024 * 1024, // 5 MB
  DOCUMENT: 20 * 1024 * 1024, // 20 MB
  VIDEO: 100 * 1024 * 1024, // 100 MB
  AUDIO: 50 * 1024 * 1024, // 50 MB
  DEFAULT: 20 * 1024 * 1024, // 20 MB
} as const;

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
];

export const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
  'text/plain',
  'text/csv',
];

export const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-msvideo',
];

export const ALLOWED_AUDIO_TYPES = [
  'audio/mpeg',
  'audio/wav',
  'audio/ogg',
  'audio/mp4',
];

/**
 * Проверка, является ли MIME тип допустимым
 */
export function isAllowedMimeType(
  mimeType: string,
  allowedTypes?: string[]
): boolean {
  if (allowedTypes) {
    return allowedTypes.includes(mimeType);
  }

  const allAllowedTypes = [
    ...ALLOWED_IMAGE_TYPES,
    ...ALLOWED_DOCUMENT_TYPES,
    ...ALLOWED_VIDEO_TYPES,
    ...ALLOWED_AUDIO_TYPES,
  ];

  return allAllowedTypes.includes(mimeType);
}

/**
 * Получить лимит размера файла по MIME типу
 */
export function getFileSizeLimit(mimeType: string): number {
  if (ALLOWED_IMAGE_TYPES.includes(mimeType)) {
    return FILE_SIZE_LIMITS.IMAGE;
  }
  if (ALLOWED_VIDEO_TYPES.includes(mimeType)) {
    return FILE_SIZE_LIMITS.VIDEO;
  }
  if (ALLOWED_AUDIO_TYPES.includes(mimeType)) {
    return FILE_SIZE_LIMITS.AUDIO;
  }
  if (ALLOWED_DOCUMENT_TYPES.includes(mimeType)) {
    return FILE_SIZE_LIMITS.DOCUMENT;
  }
  return FILE_SIZE_LIMITS.DEFAULT;
}

/**
 * Валидация файла на сервере
 */
export function validateFileOnServer(
  mimeType: string,
  sizeBytes: number,
  options?: {
    allowedTypes?: string[];
    maxSize?: number;
  }
): { valid: boolean; error?: string } {
  // Проверка типа
  const allowedTypes = options?.allowedTypes;
  if (!isAllowedMimeType(mimeType, allowedTypes)) {
    return {
      valid: false,
      error: `Недопустимый тип файла: ${mimeType}`,
    };
  }

  // Проверка размера
  const maxSize = options?.maxSize || getFileSizeLimit(mimeType);
  if (sizeBytes > maxSize) {
    return {
      valid: false,
      error: `Файл слишком большой. Максимальный размер: ${formatFileSize(maxSize)}`,
    };
  }

  return { valid: true };
}

/**
 * Форматирование размера файла в читаемый вид
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

/**
 * Получить расширение файла из MIME типа
 */
export function getExtensionFromMimeType(mimeType: string): string | null {
  const extension = mime.extension(mimeType);
  return extension || null;
}

/**
 * Получить MIME тип из имени файла
 */
export function getMimeTypeFromFileName(fileName: string): string {
  return mime.lookup(fileName) || 'application/octet-stream';
}

/**
 * Санитизация имени файла
 */
export function sanitizeFileName(fileName: string): string {
  // Удаляем небезопасные символы
  return fileName
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_{2,}/g, '_')
    .toLowerCase();
}

/**
 * Проверка, является ли файл изображением
 */
export function isImage(mimeType: string): boolean {
  return ALLOWED_IMAGE_TYPES.includes(mimeType);
}

/**
 * Проверка, является ли файл документом
 */
export function isDocument(mimeType: string): boolean {
  return ALLOWED_DOCUMENT_TYPES.includes(mimeType);
}

/**
 * Проверка, является ли файл видео
 */
export function isVideo(mimeType: string): boolean {
  return ALLOWED_VIDEO_TYPES.includes(mimeType);
}

/**
 * Проверка, является ли файл аудио
 */
export function isAudio(mimeType: string): boolean {
  return ALLOWED_AUDIO_TYPES.includes(mimeType);
}

/**
 * Получить иконку для типа файла
 */
export function getFileIcon(mimeType: string): string {
  if (isImage(mimeType)) return '🖼️';
  if (isVideo(mimeType)) return '🎥';
  if (isAudio(mimeType)) return '🎵';
  if (mimeType === 'application/pdf') return '📄';
  if (mimeType.includes('word')) return '📝';
  if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) return '📊';
  if (mimeType.includes('powerpoint') || mimeType.includes('presentation')) return '📽️';
  return '📎';
}

/**
 * Генерация безопасного префикса для хранилища
 */
export function generateStoragePrefix(
  category: string,
  subcategory?: string
): string {
  const parts = [category];
  if (subcategory) {
    parts.push(sanitizeFileName(subcategory));
  }
  return parts.join('/');
}

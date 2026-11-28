/**
 * Утилиты для работы с загрузкой файлов
 */

import { randomUUID } from 'crypto';
import mime from 'mime-types';
import { uploadToR2, deleteFromR2 } from './r2-client';
import { prisma } from '@/lib/prisma';

// Максимальные размеры файлов (в байтах)
export const MAX_FILE_SIZE = {
  IMAGE: 5 * 1024 * 1024, // 5 MB
  DOCUMENT: 20 * 1024 * 1024, // 20 MB
  VIDEO: 100 * 1024 * 1024, // 100 MB
  AUDIO: 50 * 1024 * 1024, // 50 MB
};

// Разрешенные типы файлов
export const ALLOWED_MIME_TYPES = {
  IMAGE: [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
  ],
  DOCUMENT: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain',
  ],
  VIDEO: [
    'video/mp4',
    'video/webm',
    'video/quicktime',
  ],
  AUDIO: [
    'audio/mpeg',
    'audio/wav',
    'audio/ogg',
  ],
};

export type FileCategory = 'IMAGE' | 'DOCUMENT' | 'VIDEO' | 'AUDIO';

/**
 * Определение категории файла по MIME типу
 */
export function getFileCategory(mimeType: string): FileCategory | null {
  if (ALLOWED_MIME_TYPES.IMAGE.includes(mimeType)) return 'IMAGE';
  if (ALLOWED_MIME_TYPES.DOCUMENT.includes(mimeType)) return 'DOCUMENT';
  if (ALLOWED_MIME_TYPES.VIDEO.includes(mimeType)) return 'VIDEO';
  if (ALLOWED_MIME_TYPES.AUDIO.includes(mimeType)) return 'AUDIO';
  return null;
}

/**
 * Валидация файла
 */
export function validateFile(
  file: File,
  options?: {
    maxSize?: number;
    allowedTypes?: string[];
  }
): { valid: boolean; error?: string } {
  const category = getFileCategory(file.type);

  // Проверка типа файла
  const allowedTypes = options?.allowedTypes || Object.values(ALLOWED_MIME_TYPES).flat();
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `Неподдерживаемый тип файла: ${file.type}`,
    };
  }

  // Проверка размера
  const maxSize = options?.maxSize || (category ? MAX_FILE_SIZE[category] : MAX_FILE_SIZE.DOCUMENT);
  if (file.size > maxSize) {
    return {
      valid: false,
      error: `Файл слишком большой. Максимальный размер: ${(maxSize / 1024 / 1024).toFixed(0)} MB`,
    };
  }

  return { valid: true };
}

/**
 * Генерация уникального ключа для файла в хранилище
 */
export function generateStorageKey(
  originalName: string,
  prefix?: string
): string {
  const extension = mime.extension(mime.lookup(originalName) || '') || '';
  const uuid = randomUUID();
  const timestamp = Date.now();
  
  const fileName = extension ? `${uuid}-${timestamp}.${extension}` : `${uuid}-${timestamp}`;
  
  return prefix ? `${prefix}/${fileName}` : fileName;
}

/**
 * Загрузка файла и создание записи в БД
 */
export async function uploadFile(params: {
  file: File | Buffer;
  originalName: string;
  uploadedBy?: string;
  isPublic?: boolean;
  prefix?: string;
  metadata?: Record<string, string>;
}): Promise<{
  id: string;
  storageKey: string;
  url?: string;
}> {
  const { file, originalName, uploadedBy, isPublic = false, prefix, metadata } = params;

  // Определяем MIME тип
  const mimeType = file instanceof File
    ? file.type
    : mime.lookup(originalName) || 'application/octet-stream';

  // Получаем размер файла
  const sizeBytes = file instanceof File ? file.size : file.length;

  // Генерируем ключ для хранилища
  const storageKey = generateStorageKey(originalName, prefix);

  // Конвертируем File в Buffer если нужно
  const buffer = file instanceof File
    ? Buffer.from(await file.arrayBuffer())
    : file;

  // Загружаем в R2
  const { url } = await uploadToR2({
    key: storageKey,
    body: buffer,
    contentType: mimeType,
    metadata,
    isPublic,
  });

  // Создаем запись в БД
  const mediaFile = await prisma.mediaFile.create({
    data: {
      storageKey,
      originalName,
      mimeType,
      sizeBytes: BigInt(sizeBytes),
      uploadedBy,
      isPublic,
    },
  });

  return {
    id: mediaFile.id,
    storageKey: mediaFile.storageKey,
    url,
  };
}

/**
 * Удаление файла из хранилища и БД
 */
export async function deleteFile(fileId: string): Promise<void> {
  // Получаем информацию о файле
  const mediaFile = await prisma.mediaFile.findUnique({
    where: { id: fileId },
  });

  if (!mediaFile) {
    throw new Error('Файл не найден');
  }

  // Удаляем из R2
  await deleteFromR2(mediaFile.storageKey);

  // Удаляем из БД
  await prisma.mediaFile.delete({
    where: { id: fileId },
  });
}

/**
 * Получение информации о файле по ID
 */
export async function getFileInfo(fileId: string) {
  return await prisma.mediaFile.findUnique({
    where: { id: fileId },
    include: {
      uploader: {
        select: {
          id: true,
          email: true,
        },
      },
    },
  });
}

/**
 * Получение списка файлов пользователя
 */
export async function getUserFiles(userId: string, limit: number = 50) {
  return await prisma.mediaFile.findMany({
    where: { uploadedBy: userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

/**
 * API endpoint для получения presigned URL для прямой загрузки с клиента в R2
 * POST /api/storage/presigned-upload
 * 
 * Используется для загрузки больших файлов напрямую из браузера в R2,
 * минуя сервер Next.js
 */

import { NextRequest, NextResponse } from 'next/server';
import { getSignedUploadUrl } from '@/lib/storage/r2-client';
import { generateStorageKey } from '@/lib/storage/file-upload';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic'
export async function POST(request: NextRequest) {
  try {
    // Проверка аутентификации
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Необходима аутентификация' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { fileName, fileSize, contentType, isPublic = false, prefix } = body;

    if (!fileName || !contentType) {
      return NextResponse.json(
        { error: 'Необходимо указать fileName и contentType' },
        { status: 400 }
      );
    }

    // Генерируем ключ для файла
    const storageKey = generateStorageKey(fileName, prefix);

    // Создаем запись в БД (статус pending)
    const mediaFile = await prisma.mediaFile.create({
      data: {
        storageKey,
        originalName: fileName,
        mimeType: contentType,
        sizeBytes: BigInt(fileSize || 0),
        uploadedBy: session.user.id,
        isPublic,
      },
    });

    // Получаем presigned URL для загрузки
    const uploadUrl = await getSignedUploadUrl(storageKey, contentType, 3600);

    return NextResponse.json({
      success: true,
      data: {
        fileId: mediaFile.id,
        uploadUrl,
        storageKey,
        // Инструкции для клиента
        instructions: {
          method: 'PUT',
          headers: {
            'Content-Type': contentType,
          },
        },
      },
    });
  } catch (error) {
    console.error('Ошибка при создании presigned URL:', error);
    return NextResponse.json(
      { error: 'Ошибка при создании URL для загрузки' },
      { status: 500 }
    );
  }
}

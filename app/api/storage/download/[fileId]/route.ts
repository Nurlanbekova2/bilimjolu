/**
 * API endpoint для скачивания файлов
 * GET /api/storage/download/[fileId]
 */

import { NextRequest, NextResponse } from 'next/server';
import { getSignedDownloadUrl } from '@/lib/storage/r2-client';
import { getFileInfo } from '@/lib/storage/file-upload';
import { auth } from '@/auth';

type Params = Promise<{ fileId: string }>;

export async function GET(
  request: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { fileId } = await params;

    // Получаем информацию о файле
    const fileInfo = await getFileInfo(fileId);

    if (!fileInfo) {
      return NextResponse.json(
        { error: 'Файл не найден' },
        { status: 404 }
      );
    }

    // Если файл публичный, разрешаем доступ всем
    if (!fileInfo.isPublic) {
      // Проверяем аутентификацию для приватных файлов
      const session = await auth();
      if (!session?.user?.id) {
        return NextResponse.json(
          { error: 'Необходима аутентификация' },
          { status: 401 }
        );
      }

      // TODO: Добавить проверку прав доступа
      // Например, проверить, что пользователь имеет право просматривать этот файл
    }

    // Генерируем подписанный URL
    const signedUrl = await getSignedDownloadUrl(fileInfo.storageKey);

    // Перенаправляем на подписанный URL или возвращаем его
    const redirect = request.nextUrl.searchParams.get('redirect') === 'true';

    if (redirect) {
      return NextResponse.redirect(signedUrl);
    }

    return NextResponse.json({
      success: true,
      data: {
        url: signedUrl,
        fileName: fileInfo.originalName,
        mimeType: fileInfo.mimeType,
        sizeBytes: fileInfo.sizeBytes.toString(),
      },
    });
  } catch (error) {
    console.error('Ошибка при получении файла:', error);
    return NextResponse.json(
      { error: 'Ошибка при получении файла' },
      { status: 500 }
    );
  }
}

/**
 * API endpoint для загрузки файлов
 * POST /api/storage/upload
 */

import { NextRequest, NextResponse } from 'next/server';
import { uploadFile, validateFile } from '@/lib/storage/file-upload';
import { auth } from '@/auth';

export const dynamic = 'force-dynamic'
// export const runtime = 'nodejs'; // Удалено из-за конфликта с cacheComponents
export const maxDuration = 60; // 60 секунд для больших файлов

// Удалено - устаревшая настройка для App Router
// export const config = {
//   api: {
//     bodyParser: false,
//   },
// };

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

    // Получаем FormData
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const isPublic = formData.get('isPublic') === 'true';
    const prefix = (formData.get('prefix') as string) || undefined;

    if (!file) {
      return NextResponse.json(
        { error: 'Файл не предоставлен' },
        { status: 400 }
      );
    }

    // Валидация файла
    const validation = validateFile(file);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // Загружаем файл
    const result = await uploadFile({
      file,
      originalName: file.name,
      uploadedBy: session.user.id,
      isPublic,
      prefix,
      metadata: {
        uploadedBy: session.user.email || session.user.id,
        uploadDate: new Date().toISOString(),
      },
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Ошибка загрузки файла:', error);
    return NextResponse.json(
      { error: 'Ошибка при загрузке файла' },
      { status: 500 }
    );
  }
}

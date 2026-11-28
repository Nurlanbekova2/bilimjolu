/**
 * API endpoint для удаления файлов
 * DELETE /api/storage/delete/[fileId]
 */

import { NextRequest, NextResponse } from 'next/server';
import { deleteFile, getFileInfo } from '@/lib/storage/file-upload';
import { auth } from '@/auth';

type Params = Promise<{ fileId: string }>;

export async function DELETE(
  request: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { fileId } = await params;

    // Проверка аутентификации
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Необходима аутентификация' },
        { status: 401 }
      );
    }

    // Получаем информацию о файле
    const fileInfo = await getFileInfo(fileId);

    if (!fileInfo) {
      return NextResponse.json(
        { error: 'Файл не найден' },
        { status: 404 }
      );
    }

    // Проверяем права доступа (только владелец или админ может удалить)
    if (fileInfo.uploadedBy !== session.user.id) {
      // TODO: Проверить, является ли пользователь администратором
      return NextResponse.json(
        { error: 'Нет прав для удаления этого файла' },
        { status: 403 }
      );
    }

    // Удаляем файл
    await deleteFile(fileId);

    return NextResponse.json({
      success: true,
      message: 'Файл успешно удален',
    });
  } catch (error) {
    console.error('Ошибка при удалении файла:', error);
    return NextResponse.json(
      { error: 'Ошибка при удалении файла' },
      { status: 500 }
    );
  }
}

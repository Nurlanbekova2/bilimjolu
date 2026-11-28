/**
 * Скрипт для миграции существующих файлов в Cloudflare R2
 * 
 * Используется если у вас уже есть файлы в другом хранилище
 * и вы хотите перенести их в R2
 * 
 * Запуск: npx tsx scripts/migrate-files-to-r2.ts
 */

import { promises as fs } from 'fs';
import path from 'path';
import { uploadToR2 } from '../lib/storage/r2-client';
import { prisma } from '../lib/prisma';

interface MigrationOptions {
  sourceDirectory: string;
  targetPrefix?: string;
  updateDatabase?: boolean;
  dryRun?: boolean;
}

async function migrateFile(
  filePath: string,
  options: MigrationOptions
): Promise<{ success: boolean; error?: string }> {
  try {
    console.log(`Миграция файла: ${filePath}`);

    // Читаем файл
    const fileBuffer = await fs.readFile(filePath);
    const fileName = path.basename(filePath);
    
    // Определяем MIME тип
    const mimeType = getMimeType(fileName);

    // Генерируем ключ для R2
    const storageKey = options.targetPrefix
      ? `${options.targetPrefix}/${fileName}`
      : fileName;

    if (options.dryRun) {
      console.log(`  [DRY RUN] Файл будет загружен как: ${storageKey}`);
      return { success: true };
    }

    // Загружаем в R2
    await uploadToR2({
      key: storageKey,
      body: fileBuffer,
      contentType: mimeType,
      isPublic: false,
    });

    // Обновляем БД если требуется
    if (options.updateDatabase) {
      await prisma.mediaFile.create({
        data: {
          storageKey,
          originalName: fileName,
          mimeType,
          sizeBytes: BigInt(fileBuffer.length),
          isPublic: false,
        },
      });
    }

    console.log(`  ✓ Успешно загружено`);
    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`  ✗ Ошибка: ${errorMessage}`);
    return { success: false, error: errorMessage };
  }
}

async function migrateDirectory(options: MigrationOptions) {
  console.log('='.repeat(50));
  console.log('Миграция файлов в Cloudflare R2');
  console.log('='.repeat(50));
  console.log(`Исходная директория: ${options.sourceDirectory}`);
  console.log(`Целевой префикс: ${options.targetPrefix || '(root)'}`);
  console.log(`Обновление БД: ${options.updateDatabase ? 'Да' : 'Нет'}`);
  console.log(`Режим: ${options.dryRun ? 'DRY RUN (тестовый)' : 'PRODUCTION'}`);
  console.log('='.repeat(50));
  console.log('');

  // Проверяем существование директории
  try {
    await fs.access(options.sourceDirectory);
  } catch {
    console.error(`Директория не найдена: ${options.sourceDirectory}`);
    return;
  }

  // Получаем список файлов
  const files = await fs.readdir(options.sourceDirectory);
  console.log(`Найдено файлов: ${files.length}\n`);

  let successCount = 0;
  let errorCount = 0;

  // Мигрируем каждый файл
  for (const file of files) {
    const filePath = path.join(options.sourceDirectory, file);
    
    // Проверяем, что это файл, а не директория
    const stat = await fs.stat(filePath);
    if (!stat.isFile()) {
      console.log(`Пропуск директории: ${file}`);
      continue;
    }

    const result = await migrateFile(filePath, options);
    
    if (result.success) {
      successCount++;
    } else {
      errorCount++;
    }
  }

  console.log('');
  console.log('='.repeat(50));
  console.log('Результаты миграции:');
  console.log(`  Успешно: ${successCount}`);
  console.log(`  Ошибок: ${errorCount}`);
  console.log(`  Всего: ${successCount + errorCount}`);
  console.log('='.repeat(50));
}

function getMimeType(fileName: string): string {
  const ext = path.extname(fileName).toLowerCase();
  const mimeTypes: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.pdf': 'application/pdf',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.xls': 'application/vnd.ms-excel',
    '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    '.mp4': 'video/mp4',
    '.mp3': 'audio/mpeg',
    '.txt': 'text/plain',
  };

  return mimeTypes[ext] || 'application/octet-stream';
}

// Пример использования
async function main() {
  const options: MigrationOptions = {
    sourceDirectory: './uploads', // Измените на вашу директорию
    targetPrefix: 'migrated', // Опционально: префикс для файлов в R2
    updateDatabase: true, // Создавать записи в БД
    dryRun: false, // Установите true для тестового запуска
  };

  await migrateDirectory(options);
}

// Запуск скрипта
if (require.main === module) {
  main()
    .then(() => {
      console.log('Миграция завершена');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Критическая ошибка:', error);
      process.exit(1);
    });
}

export { migrateDirectory, migrateFile };

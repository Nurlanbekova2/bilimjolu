# 🛠️ Полезные команды для работы с хранилищем

## Установка

```bash
# Установка зависимостей
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner mime-types

# Установка типов
npm install -D @types/mime-types
```

## Запуск проекта

```bash
# Запуск в режиме разработки
npm run dev

# Сборка для продакшн
npm run build

# Запуск продакшн версии
npm start
```

## Проверка переменных окружения

```bash
# Показать все переменные R2 (на Windows PowerShell)
Get-Content .env | Select-String "R2_"

# Проверка конкретной переменной
$env:R2_BUCKET_NAME
```

## База данных

```bash
# Проверка схемы Prisma
npx prisma validate

# Просмотр данных в браузере
npx prisma studio

# SQL запросы к MediaFile
```

```sql
-- Все файлы
SELECT * FROM media_files ORDER BY created_at DESC;

-- Файлы пользователя
SELECT * FROM media_files WHERE uploaded_by = 'user-id';

-- Статистика по типам
SELECT mime_type, COUNT(*) as count, SUM(size_bytes) as total_size
FROM media_files
GROUP BY mime_type;

-- Общий размер хранилища
SELECT 
  COUNT(*) as total_files,
  SUM(size_bytes) as total_bytes,
  SUM(size_bytes) / 1024 / 1024 as total_mb,
  SUM(size_bytes) / 1024 / 1024 / 1024 as total_gb
FROM media_files;

-- Публичные vs приватные
SELECT is_public, COUNT(*) as count
FROM media_files
GROUP BY is_public;

-- Файлы по префиксу
SELECT 
  SUBSTRING(storage_key FROM 1 FOR POSITION('/' IN storage_key) - 1) as prefix,
  COUNT(*) as count
FROM media_files
WHERE storage_key LIKE '%/%'
GROUP BY prefix;
```

## Cloudflare CLI (опционально)

```bash
# Установка Wrangler
npm install -g wrangler

# Вход в аккаунт
wrangler login

# Список buckets
wrangler r2 bucket list

# Список файлов в bucket
wrangler r2 object list bilimjolu-files

# Скачать файл
wrangler r2 object get bilimjolu-files/path/to/file.jpg --file local-file.jpg

# Удалить файл
wrangler r2 object delete bilimjolu-files/path/to/file.jpg

# Получить информацию о файле
wrangler r2 object info bilimjolu-files/path/to/file.jpg
```

## Тестирование API с curl

### Загрузка файла

```bash
# Windows PowerShell
$headers = @{"Cookie"="your-session-cookie"}
$file = @{file=Get-Item "test.jpg"}
Invoke-WebRequest -Uri "http://localhost:3000/api/storage/upload" -Method POST -Form $file -Headers $headers

# Linux/Mac
curl -X POST http://localhost:3000/api/storage/upload \
  -F "file=@test.jpg" \
  -F "prefix=test" \
  -F "isPublic=false" \
  -H "Cookie: your-session-cookie"
```

### Получение URL для скачивания

```bash
# Windows PowerShell
Invoke-WebRequest -Uri "http://localhost:3000/api/storage/download/file-id" -Headers @{"Cookie"="your-session-cookie"}

# Linux/Mac
curl http://localhost:3000/api/storage/download/file-id \
  -H "Cookie: your-session-cookie"
```

### Удаление файла

```bash
# Windows PowerShell
Invoke-WebRequest -Uri "http://localhost:3000/api/storage/delete/file-id" -Method DELETE -Headers @{"Cookie"="your-session-cookie"}

# Linux/Mac
curl -X DELETE http://localhost:3000/api/storage/delete/file-id \
  -H "Cookie: your-session-cookie"
```

## Миграция файлов

```bash
# Запуск скрипта миграции (тестовый режим)
npx tsx scripts/migrate-files-to-r2.ts

# Редактируйте скрипт для изменения параметров:
# - sourceDirectory: путь к локальным файлам
# - targetPrefix: папка в R2
# - updateDatabase: создавать ли записи в БД
# - dryRun: тестовый запуск без реальной загрузки
```

## Мониторинг

### Размер хранилища

```sql
-- Общий размер в MB
SELECT 
  ROUND(SUM(size_bytes)::numeric / 1024 / 1024, 2) as total_mb
FROM media_files;
```

### Статистика загрузок

```sql
-- Загрузки за последние 7 дней
SELECT 
  DATE(created_at) as date,
  COUNT(*) as uploads,
  ROUND(SUM(size_bytes)::numeric / 1024 / 1024, 2) as mb_uploaded
FROM media_files
WHERE created_at > NOW() - INTERVAL '7 days'
GROUP BY DATE(created_at)
ORDER BY date DESC;
```

### Топ загрузчиков

```sql
-- Пользователи с наибольшим количеством файлов
SELECT 
  uploaded_by,
  COUNT(*) as file_count,
  ROUND(SUM(size_bytes)::numeric / 1024 / 1024, 2) as total_mb
FROM media_files
WHERE uploaded_by IS NOT NULL
GROUP BY uploaded_by
ORDER BY file_count DESC
LIMIT 10;
```

## Очистка

### Удаление тестовых файлов

```sql
-- Удаление файлов с префиксом 'test'
DELETE FROM media_files 
WHERE storage_key LIKE 'test/%';

-- Удаление старых файлов (старше 90 дней)
DELETE FROM media_files 
WHERE created_at < NOW() - INTERVAL '90 days';
```

⚠️ **Внимание**: После удаления из БД, файлы останутся в R2. Нужно удалить их вручную.

### Очистка orphan файлов в R2

```bash
# Получить список файлов в R2
wrangler r2 object list bilimjolu-files > r2-files.txt

# Получить список storage_key из БД
psql -d your_database -t -c "SELECT storage_key FROM media_files" > db-files.txt

# Сравнить и найти orphan файлы (вручную или скриптом)
```

## Debug

### Проверка подключения к R2

Создайте файл `test-r2.ts`:

```typescript
import { r2Client } from './lib/storage/r2-client';
import { ListBucketsCommand } from '@aws-sdk/client-s3';

async function testConnection() {
  try {
    const command = new ListBucketsCommand({});
    const response = await r2Client.send(command);
    console.log('✅ Подключение успешно');
    console.log('Buckets:', response.Buckets);
  } catch (error) {
    console.error('❌ Ошибка подключения:', error);
  }
}

testConnection();
```

Запуск:
```bash
npx tsx test-r2.ts
```

### Проверка загрузки

```typescript
import { uploadToR2 } from './lib/storage/r2-client';
import { readFileSync } from 'fs';

async function testUpload() {
  const buffer = readFileSync('./test.jpg');
  
  try {
    const result = await uploadToR2({
      key: 'test/test.jpg',
      body: buffer,
      contentType: 'image/jpeg',
      isPublic: false,
    });
    
    console.log('✅ Загрузка успешна:', result);
  } catch (error) {
    console.error('❌ Ошибка загрузки:', error);
  }
}

testUpload();
```

## Полезные ссылки

- [Cloudflare Dashboard](https://dash.cloudflare.com/)
- [Cloudflare R2 Documentation](https://developers.cloudflare.com/r2/)
- [AWS SDK for JavaScript v3](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/)
- [Prisma Documentation](https://www.prisma.io/docs)

## Шпаргалка по миграциям Prisma

```bash
# Создать миграцию
npx prisma migrate dev --name add_media_files

# Применить миграции
npx prisma migrate deploy

# Сгенерировать клиент
npx prisma generate

# Сбросить БД (ОСТОРОЖНО!)
npx prisma migrate reset
```

## Переменные окружения

Шаблон для `.env`:

```env
# Cloudflare R2
R2_ENDPOINT=https://YOUR_ACCOUNT_ID.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=your_access_key_id
R2_SECRET_ACCESS_KEY=your_secret_access_key
R2_BUCKET_NAME=bilimjolu-files
R2_PUBLIC_URL=https://files.yourdomain.com  # Опционально
```

## Сниппеты кода

### Быстрая загрузка в компоненте

```tsx
import { FileUpload } from '@/components/storage/file-upload';

<FileUpload
  onUploadComplete={(fileId) => setFieldValue('photoId', fileId)}
  accept="image/*"
  maxSizeMB={5}
  prefix="photos"
/>
```

### Быстрое отображение файла

```tsx
import { FilePreview } from '@/components/storage/file-preview';

<FilePreview fileId={photoId} showDownload />
```

---

💡 Добавьте эти команды в закладки для быстрого доступа!

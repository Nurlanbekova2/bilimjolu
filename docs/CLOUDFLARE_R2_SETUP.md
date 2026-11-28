# Настройка Cloudflare R2 для хранения файлов

Этот документ описывает процесс настройки Cloudflare R2 в качестве хранилища файлов для проекта Bilimjolu.

## Преимущества Cloudflare R2

- ✅ **Бесплатный исходящий трафик** (egress) - не платите за скачивание файлов
- ✅ **S3-совместимый API** - работает с существующими инструментами
- ✅ **Глобальная CDN** - быстрая доставка файлов по всему миру
- ✅ **10 GB бесплатно** в месяц (хранилище)
- ✅ **1 миллион операций бесплатно** в месяц (Class A)

## Шаги настройки

### 1. Создание Bucket в Cloudflare R2

1. Войдите в [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Перейдите в раздел **R2** в боковом меню
3. Нажмите **Create bucket**
4. Введите имя bucket (например, `bilimjolu-files`)
5. Выберите регион (рекомендуется ближайший к вашим пользователям)
6. Нажмите **Create bucket**

### 2. Получение API токенов

1. В разделе R2 нажмите **Manage R2 API Tokens**
2. Нажмите **Create API Token**
3. Выберите права доступа:
   - **Object Read & Write** для полного доступа
   - Или настройте конкретные права для безопасности
4. Выберите ваш bucket или оставьте "Apply to all buckets"
5. Нажмите **Create API Token**
6. **ВАЖНО**: Сохраните отображаемые credentials:
   - Access Key ID
   - Secret Access Key
   - Endpoint URL

### 3. Настройка переменных окружения

Скопируйте `.env.example` в `.env` и заполните:

```bash
cp .env.example .env
```

Отредактируйте `.env`:

```env
# Cloudflare R2 Storage Configuration
R2_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=ваш_access_key_id
R2_SECRET_ACCESS_KEY=ваш_secret_access_key
R2_BUCKET_NAME=bilimjolu-files
```

**Как найти ACCOUNT_ID:**
- Он виден в endpoint URL при создании токена
- Или найдите в настройках аккаунта Cloudflare

### 4. (Опционально) Настройка публичного домена

Для публичного доступа к файлам можно настроить custom domain:

1. В настройках bucket перейдите в **Settings**
2. В разделе **Public Access** нажмите **Connect Domain**
3. Выберите ваш домен из Cloudflare или добавьте новый
4. Укажите поддомен (например, `files.yourdomain.com`)
5. Cloudflare автоматически настроит DNS записи
6. Добавьте домен в `.env`:

```env
R2_PUBLIC_URL=https://files.yourdomain.com
```

### 5. Настройка CORS (если требуется прямая загрузка с клиента)

Если вы планируете использовать presigned URLs для прямой загрузки с браузера:

1. В настройках bucket перейдите в **Settings**
2. В разделе **CORS Policy** добавьте:

```json
[
  {
    "AllowedOrigins": [
      "http://localhost:3000",
      "https://yourdomain.com"
    ],
    "AllowedMethods": [
      "GET",
      "PUT",
      "POST",
      "DELETE",
      "HEAD"
    ],
    "AllowedHeaders": [
      "*"
    ],
    "ExposeHeaders": [
      "ETag"
    ],
    "MaxAgeSeconds": 3000
  }
]
```

## Использование в коде

### Загрузка файла

```typescript
import { FileUpload } from '@/components/storage/file-upload';

<FileUpload
  onUploadComplete={(fileId, url) => {
    console.log('Файл загружен:', fileId, url);
  }}
  accept="image/*"
  maxSizeMB={5}
  isPublic={false}
  prefix="student-photos"
/>
```

### Показ превью файла

```typescript
import { FilePreview } from '@/components/storage/file-preview';

<FilePreview
  fileId="uuid-файла"
  fileName="photo.jpg"
  mimeType="image/jpeg"
  showDownload={true}
/>
```

### Программная загрузка

```typescript
import { uploadFile } from '@/lib/storage/file-upload';

const result = await uploadFile({
  file: fileBuffer,
  originalName: 'document.pdf',
  uploadedBy: userId,
  isPublic: false,
  prefix: 'documents',
});

console.log('File ID:', result.id);
```

### Получение URL для скачивания

```typescript
import { getSignedDownloadUrl } from '@/lib/storage/r2-client';

const url = await getSignedDownloadUrl(storageKey, 3600); // 1 час
```

## API Endpoints

### POST `/api/storage/upload`

Загрузка файла через FormData.

**Request:**
```typescript
const formData = new FormData();
formData.append('file', file);
formData.append('isPublic', 'false');
formData.append('prefix', 'photos');

const response = await fetch('/api/storage/upload', {
  method: 'POST',
  body: formData,
});
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "storageKey": "photos/uuid-timestamp.jpg",
    "url": "https://files.yourdomain.com/photos/uuid-timestamp.jpg"
  }
}
```

### GET `/api/storage/download/[fileId]`

Получение подписанного URL для скачивания.

**Query params:**
- `redirect=true` - перенаправить напрямую на файл

**Response:**
```json
{
  "success": true,
  "data": {
    "url": "https://presigned-url...",
    "fileName": "document.pdf",
    "mimeType": "application/pdf",
    "sizeBytes": "1234567"
  }
}
```

### DELETE `/api/storage/delete/[fileId]`

Удаление файла (только владелец или админ).

### POST `/api/storage/presigned-upload`

Получение presigned URL для прямой загрузки с клиента.

## Структура базы данных

Файлы хранятся в таблице `media_files`:

```prisma
model MediaFile {
  id           String   @id @default(uuid())
  storageKey   String   @unique
  originalName String
  mimeType     String
  sizeBytes    BigInt
  uploadedBy   String?
  isPublic     Boolean  @default(false)
  createdAt    DateTime @default(now())
}
```

## Безопасность

1. **Приватные файлы** по умолчанию - доступ только через подписанные URL
2. **Публичные файлы** (`isPublic: true`) - доступны по прямому URL
3. **Аутентификация** - все операции требуют аутентификации
4. **Валидация** - проверка типов файлов и размеров
5. **Права доступа** - только владелец или админ может удалить файл

## Мониторинг использования

1. Проверьте использование в [Cloudflare Dashboard > R2](https://dash.cloudflare.com/)
2. Просматривайте метрики:
   - Занятое пространство
   - Количество операций
   - Исходящий трафик (всегда бесплатный!)

## Стоимость

**Бесплатный уровень:**
- 10 GB хранилища
- 1 млн Class A операций (PUT, POST, LIST)
- 10 млн Class B операций (GET, HEAD)
- Безлимитный исходящий трафик

**Платный уровень (после превышения):**
- $0.015 за GB/месяц (хранилище)
- $4.50 за миллион Class A операций
- $0.36 за миллион Class B операций
- $0 за исходящий трафик ✨

## Troubleshooting

### Ошибка: "InvalidAccessKeyId"
- Проверьте правильность `R2_ACCESS_KEY_ID` и `R2_SECRET_ACCESS_KEY`
- Убедитесь, что токен не был отозван

### Ошибка: "NoSuchBucket"
- Проверьте правильность `R2_BUCKET_NAME`
- Убедитесь, что bucket создан

### Ошибка: "InvalidEndpoint"
- Проверьте формат `R2_ENDPOINT`
- Должен быть: `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`

### CORS ошибки при прямой загрузке
- Настройте CORS policy в bucket settings
- Добавьте ваш домен в `AllowedOrigins`

## Полезные ссылки

- [Cloudflare R2 Documentation](https://developers.cloudflare.com/r2/)
- [R2 Pricing](https://developers.cloudflare.com/r2/pricing/)
- [S3 API Compatibility](https://developers.cloudflare.com/r2/api/s3/api/)

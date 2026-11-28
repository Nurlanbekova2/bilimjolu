# Быстрый старт: Хранилище файлов (Cloudflare R2)

## 🚀 Что добавлено

Полная интеграция Cloudflare R2 для хранения файлов в вашем проекте Bilimjolu:

- ✅ Загрузка файлов (изображения, документы, видео, аудио)
- ✅ Скачивание файлов с защищенным доступом
- ✅ Удаление файлов
- ✅ Валидация типов и размеров файлов
- ✅ React компоненты для drag & drop загрузки
- ✅ Компоненты для превью файлов
- ✅ API endpoints для всех операций
- ✅ Интеграция с Prisma (модель MediaFile)

## 📦 Установленные пакеты

```bash
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner mime-types
npm install -D @types/mime-types
```

## ⚙️ Настройка за 5 минут

### 1. Создайте bucket в Cloudflare R2

1. Войдите в [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Перейдите в **R2** → **Create bucket**
3. Укажите имя (например, `bilimjolu-files`)

### 2. Получите API токены

1. В разделе R2 нажмите **Manage R2 API Tokens**
2. **Create API Token** → выберите права **Object Read & Write**
3. Сохраните:
   - Access Key ID
   - Secret Access Key
   - Endpoint URL

### 3. Настройте переменные окружения

Добавьте в ваш `.env` файл:

```env
# Cloudflare R2 Storage
R2_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=ваш_access_key_id
R2_SECRET_ACCESS_KEY=ваш_secret_access_key
R2_BUCKET_NAME=bilimjolu-files

# Опционально: публичный URL (если настроили custom domain)
R2_PUBLIC_URL=https://files.yourdomain.com
```

### 4. Запустите проект

```bash
npm run dev
```

Перейдите на `/admin/storage-test` для тестирования.

## 📝 Использование

### Компонент загрузки файлов

```tsx
import { FileUpload } from '@/components/storage/file-upload';

<FileUpload
  onUploadComplete={(fileId, url) => {
    console.log('Файл загружен:', fileId);
  }}
  accept="image/*"
  maxSizeMB={5}
  prefix="student-photos"
/>
```

### Компонент превью файлов

```tsx
import { FilePreview } from '@/components/storage/file-preview';

<FilePreview
  fileId="uuid-файла"
  showDownload={true}
/>
```

### Программная загрузка

```tsx
import { uploadFile } from '@/lib/storage';

const result = await uploadFile({
  file: fileBuffer,
  originalName: 'photo.jpg',
  uploadedBy: userId,
  isPublic: false,
  prefix: 'photos',
});
```

### React хук

```tsx
import { useFileUpload } from '@/hooks/use-file-upload';

const { uploading, uploadFile, error } = useFileUpload({
  onSuccess: (fileId) => console.log('Загружено:', fileId),
  maxSizeMB: 10,
  prefix: 'documents',
});

await uploadFile(file);
```

## 🗂️ Структура файлов

```
lib/storage/
├── r2-client.ts          # Клиент для работы с R2
├── file-upload.ts        # Утилиты загрузки файлов
├── validation.ts         # Валидация файлов
└── index.ts              # Экспорты

app/api/storage/
├── upload/route.ts       # POST /api/storage/upload
├── download/[fileId]/    # GET /api/storage/download/:fileId
├── delete/[fileId]/      # DELETE /api/storage/delete/:fileId
└── presigned-upload/     # POST /api/storage/presigned-upload

components/storage/
├── file-upload.tsx       # Компонент загрузки
├── file-preview.tsx      # Компонент превью
└── example-usage.tsx     # Примеры использования

hooks/
└── use-file-upload.ts    # React хук для загрузки

docs/
└── CLOUDFLARE_R2_SETUP.md  # Подробная документация
```

## 🔗 API Endpoints

### POST `/api/storage/upload`

Загрузка файла через FormData.

```js
const formData = new FormData();
formData.append('file', file);
formData.append('isPublic', 'false');

const response = await fetch('/api/storage/upload', {
  method: 'POST',
  body: formData,
});
```

### GET `/api/storage/download/[fileId]`

Получение подписанного URL для скачивания.

```js
const response = await fetch(`/api/storage/download/${fileId}`);
const { data } = await response.json();
// data.url - подписанный URL для скачивания
```

### DELETE `/api/storage/delete/[fileId]`

Удаление файла (только владелец или админ).

```js
await fetch(`/api/storage/delete/${fileId}`, {
  method: 'DELETE',
});
```

## 💡 Примеры интеграции

### Форма создания студента с фото

```tsx
'use client';

import { FileUpload } from '@/components/storage/file-upload';
import { useState } from 'react';

export function StudentForm() {
  const [photoFileId, setPhotoFileId] = useState<string | null>(null);

  return (
    <form>
      {/* Другие поля формы */}
      
      <FileUpload
        onUploadComplete={(fileId) => setPhotoFileId(fileId)}
        accept="image/*"
        maxSizeMB={5}
        prefix="student-photos"
      />
      
      <button type="submit">Создать студента</button>
    </form>
  );
}
```

### Загрузка домашнего задания

```tsx
<FileUpload
  onUploadComplete={(fileId) => {
    // Привязываем файл к заданию
    attachFileToAssignment(assignmentId, fileId);
  }}
  accept=".pdf,.doc,.docx"
  maxSizeMB={20}
  prefix={`assignments/${assignmentId}`}
  multiple={true}
/>
```

## 🔐 Безопасность

- ✅ Аутентификация обязательна для всех операций
- ✅ Валидация типов и размеров файлов
- ✅ Приватные файлы по умолчанию
- ✅ Подписанные URL с ограниченным временем действия
- ✅ Проверка прав доступа при удалении

## 💰 Стоимость

**Бесплатный уровень Cloudflare R2:**
- 10 GB хранилища
- 1 млн операций записи/чтения
- **Безлимитный исходящий трафик** ✨

## 📚 Дополнительная документация

Смотрите [`docs/CLOUDFLARE_R2_SETUP.md`](docs/CLOUDFLARE_R2_SETUP.md) для:
- Подробных инструкций по настройке
- Настройки CORS
- Настройки публичного домена
- Миграции существующих файлов
- Troubleshooting

## 🎯 Следующие шаги

1. ✅ Настройте Cloudflare R2 (5 минут)
2. ✅ Добавьте переменные окружения
3. ✅ Протестируйте на `/admin/storage-test`
4. ✅ Интегрируйте в ваши формы
5. 📸 Используйте для фото студентов/сотрудников
6. 📄 Используйте для учебных материалов
7. 📎 Используйте для домашних заданий

## ❓ Вопросы?

Обратитесь к документации или проверьте примеры в `components/storage/example-usage.tsx`.

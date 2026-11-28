# 📦 Система хранения файлов (Cloudflare R2)

## Обзор

Полная интеграция Cloudflare R2 для хранения и управления файлами в системе Bilimjolu.

### Возможности

- 📤 **Загрузка файлов** - изображения, документы, видео, аудио
- 📥 **Скачивание файлов** - с защищенным доступом через подписанные URL
- 🗑️ **Удаление файлов** - с проверкой прав доступа
- ✅ **Валидация** - автоматическая проверка типов и размеров
- 🎨 **UI компоненты** - готовые компоненты для drag & drop
- 🔐 **Безопасность** - приватные файлы по умолчанию
- 🌐 **Публичные файлы** - опциональный публичный доступ
- 📊 **Метаданные** - отслеживание размера, типа, владельца

## Быстрый старт

### 1. Настройка Cloudflare R2

1. Создайте bucket на [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Получите API токены
3. Добавьте в `.env`:

```env
R2_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=ваш_access_key
R2_SECRET_ACCESS_KEY=ваш_secret_key
R2_BUCKET_NAME=bilimjolu-files
```

📖 Подробные инструкции: [`docs/CLOUDFLARE_R2_SETUP.md`](docs/CLOUDFLARE_R2_SETUP.md)

### 2. Тестирование

Запустите проект и откройте:
```
http://localhost:3000/admin/storage-test
```

## Использование

### React компоненты

#### Загрузка файлов

```tsx
import { FileUpload } from '@/components/storage/file-upload';

<FileUpload
  onUploadComplete={(fileId, url) => {
    console.log('Файл загружен:', fileId);
    // Сохраните fileId в вашей форме
  }}
  onUploadError={(error) => {
    console.error('Ошибка:', error);
  }}
  accept="image/*"           // Типы файлов
  maxSizeMB={5}              // Макс размер
  isPublic={false}           // Публичный доступ
  prefix="student-photos"    // Папка в хранилище
  multiple={false}           // Множественная загрузка
/>
```

#### Превью файлов

```tsx
import { FilePreview } from '@/components/storage/file-preview';

<FilePreview
  fileId={fileId}
  fileName="document.pdf"
  mimeType="application/pdf"
  showDownload={true}
/>
```

### React хуки

```tsx
import { useFileUpload } from '@/hooks/use-file-upload';

function MyComponent() {
  const { uploading, error, uploadFile } = useFileUpload({
    onSuccess: (fileId) => console.log('Загружено:', fileId),
    maxSizeMB: 10,
    prefix: 'documents',
  });

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    await uploadFile(file);
  };

  return (
    <div>
      <input type="file" onChange={handleFileChange} />
      {uploading && <p>Загрузка...</p>}
      {error && <p>Ошибка: {error}</p>}
    </div>
  );
}
```

### Серверные функции

```tsx
import { uploadFile, deleteFile, getFileInfo } from '@/lib/storage';

// Загрузка файла
const result = await uploadFile({
  file: fileBuffer,
  originalName: 'photo.jpg',
  uploadedBy: userId,
  isPublic: false,
  prefix: 'photos',
});

// Получение информации о файле
const info = await getFileInfo(fileId);

// Удаление файла
await deleteFile(fileId);
```

### API Endpoints

```javascript
// Загрузка
const formData = new FormData();
formData.append('file', file);
formData.append('prefix', 'documents');

const response = await fetch('/api/storage/upload', {
  method: 'POST',
  body: formData,
});

// Скачивание
const response = await fetch(`/api/storage/download/${fileId}`);
const { data } = await response.json();
// data.url - подписанный URL

// Удаление
await fetch(`/api/storage/delete/${fileId}`, {
  method: 'DELETE',
});
```

## Примеры интеграции

### Фото студента в форме

```tsx
'use client';

import { useState } from 'react';
import { FileUpload } from '@/components/storage/file-upload';

export function StudentCreateForm() {
  const [photoFileId, setPhotoFileId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    // ... другие поля
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Отправляем данные формы вместе с photoFileId
    const response = await fetch('/api/admin/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formData,
        photoFileId, // ID загруженного файла
      }),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={formData.firstName}
        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
        placeholder="Имя"
      />
      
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

### Загрузка учебных материалов

```tsx
<FileUpload
  onUploadComplete={(fileId, url) => {
    // Привязываем материал к уроку
    addMaterialToLesson(lessonId, fileId);
  }}
  accept=".pdf,.doc,.docx,.ppt,.pptx"
  maxSizeMB={50}
  isPublic={true}  // Доступен всем студентам
  prefix={`materials/lesson-${lessonId}`}
  multiple={true}
/>
```

### Домашнее задание с файлами

```tsx
function AssignmentSubmission({ assignmentId }: { assignmentId: string }) {
  const [fileIds, setFileIds] = useState<string[]>([]);

  return (
    <div>
      <h3>Загрузите ваше решение</h3>
      
      <FileUpload
        onUploadComplete={(fileId) => {
          setFileIds([...fileIds, fileId]);
        }}
        maxSizeMB={20}
        prefix={`assignments/${assignmentId}/submissions`}
        multiple={true}
      />

      {/* Показываем загруженные файлы */}
      {fileIds.map((fileId) => (
        <FilePreview key={fileId} fileId={fileId} />
      ))}
      
      <button onClick={() => submitAssignment(fileIds)}>
        Отправить задание
      </button>
    </div>
  );
}
```

## Структура проекта

```
📁 lib/storage/
├── r2-client.ts          # Клиент Cloudflare R2
├── file-upload.ts        # Загрузка и управление
├── validation.ts         # Валидация файлов
└── index.ts              # Экспорты

📁 app/api/storage/
├── upload/               # Эндпоинт загрузки
├── download/[fileId]/    # Эндпоинт скачивания
├── delete/[fileId]/      # Эндпоинт удаления
└── presigned-upload/     # Прямая загрузка с клиента

📁 components/storage/
├── file-upload.tsx       # Компонент загрузки
├── file-preview.tsx      # Компонент превью
└── example-usage.tsx     # Примеры

📁 hooks/
└── use-file-upload.ts    # React хук

📁 scripts/
└── migrate-files-to-r2.ts # Миграция файлов

📁 docs/
└── CLOUDFLARE_R2_SETUP.md # Документация
```

## База данных

Таблица `media_files` в Prisma:

```prisma
model MediaFile {
  id           String   @id @default(uuid())
  storageKey   String   @unique        // Ключ в R2
  originalName String                  // Исходное имя
  mimeType     String                  // Тип файла
  sizeBytes    BigInt                  // Размер
  uploadedBy   String?                 // Кто загрузил
  isPublic     Boolean  @default(false) // Публичный?
  createdAt    DateTime @default(now()) // Когда
}
```

## Валидация файлов

### Максимальные размеры

- 🖼️ **Изображения**: 5 MB
- 📄 **Документы**: 20 MB
- 🎥 **Видео**: 100 MB
- 🎵 **Аудио**: 50 MB

### Поддерживаемые типы

**Изображения:**
- JPEG, PNG, GIF, WebP, SVG

**Документы:**
- PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT, CSV

**Видео:**
- MP4, WebM, QuickTime, AVI

**Аудио:**
- MP3, WAV, OGG, MP4

## Безопасность

✅ **Аутентификация** - все операции требуют авторизации  
✅ **Приватные по умолчанию** - файлы недоступны напрямую  
✅ **Подписанные URL** - временный доступ (1 час по умолчанию)  
✅ **Проверка прав** - только владелец или админ может удалить  
✅ **Валидация** - автоматическая проверка типов и размеров  

## Производительность

- ⚡ **Прямая загрузка** - поддержка presigned URL для больших файлов
- 🌐 **CDN** - глобальная сеть Cloudflare
- 🚀 **Стриминг** - эффективная отдача файлов
- 💾 **Кэширование** - умное кэширование на клиенте

## Стоимость

### Бесплатный уровень Cloudflare R2:
- 📦 10 GB хранилища
- 🔄 1 млн операций записи
- 📖 10 млн операций чтения  
- 🌍 **Безлимитный исходящий трафик** ✨

### После превышения:
- $0.015 за GB/месяц
- Исходящий трафик всё равно бесплатный!

## Troubleshooting

### Ошибка: "InvalidAccessKeyId"
Проверьте `R2_ACCESS_KEY_ID` и `R2_SECRET_ACCESS_KEY` в `.env`

### Ошибка: "NoSuchBucket"
Убедитесь, что `R2_BUCKET_NAME` совпадает с именем bucket в Cloudflare

### Ошибка: "File too large"
Увеличьте `maxSizeMB` в компоненте или измените лимиты в `lib/storage/validation.ts`

### CORS ошибки
Настройте CORS policy в настройках bucket (см. документацию)

## Дополнительная документация

📖 [Полная инструкция по настройке R2](docs/CLOUDFLARE_R2_SETUP.md)  
🚀 [Быстрый старт](STORAGE_QUICKSTART.md)  
💻 [Примеры использования](components/storage/example-usage.tsx)  

## Следующие шаги

1. ✅ Настройте Cloudflare R2
2. ✅ Добавьте переменные окружения
3. ✅ Протестируйте загрузку
4. 🎯 Интегрируйте в формы студентов
5. 🎯 Добавьте загрузку документов
6. 🎯 Настройте учебные материалы

---

Создано для проекта **Bilimjolu** 🎓

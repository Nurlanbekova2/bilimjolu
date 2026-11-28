'use client';

/**
 * Пример использования компонентов загрузки файлов
 * Используйте этот файл как справочник для интеграции в ваши формы
 */

import { useState } from 'react';
import { FileUpload } from './file-upload';
import { FilePreview } from './file-preview';

export function FileUploadExample() {
  const [uploadedFileId, setUploadedFileId] = useState<string | null>(null);

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-8">
      <div>
        <h2 className="text-2xl font-bold mb-4">Пример 1: Загрузка фото студента</h2>
        <FileUpload
          onUploadComplete={(fileId) => {
            console.log('Фото загружено:', fileId);
            setUploadedFileId(fileId);
          }}
          accept="image/*"
          maxSizeMB={5}
          isPublic={false}
          prefix="student-photos"
          multiple={false}
        />
      </div>

      {uploadedFileId && (
        <div>
          <h2 className="text-2xl font-bold mb-4">Превью загруженного файла</h2>
          <FilePreview
            fileId={uploadedFileId}
            showDownload={true}
          />
        </div>
      )}

      <div>
        <h2 className="text-2xl font-bold mb-4">Пример 2: Загрузка документов (несколько)</h2>
        <FileUpload
          onUploadComplete={(fileId) => {
            console.log('Документ загружен:', fileId);
          }}
          accept=".pdf,.doc,.docx,.xls,.xlsx"
          maxSizeMB={20}
          isPublic={false}
          prefix="documents"
          multiple={true}
        />
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4">Пример 3: Загрузка учебных материалов (публичные)</h2>
        <FileUpload
          onUploadComplete={(fileId, url) => {
            console.log('Материал загружен:', fileId);
            console.log('Публичный URL:', url);
          }}
          maxSizeMB={50}
          isPublic={true}
          prefix="learning-materials"
          multiple={true}
        />
      </div>
    </div>
  );
}

/**
 * Пример интеграции в форму создания студента
 */
export function StudentPhotoUpload({ onPhotoUploaded }: { onPhotoUploaded: (fileId: string) => void }) {
  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Фото студента
      </label>
      <FileUpload
        onUploadComplete={(fileId) => {
          onPhotoUploaded(fileId);
        }}
        onUploadError={(error) => {
          alert(`Ошибка загрузки: ${error}`);
        }}
        accept="image/jpeg,image/png,image/webp"
        maxSizeMB={5}
        isPublic={false}
        prefix="student-photos"
        multiple={false}
      />
    </div>
  );
}

/**
 * Пример интеграции в форму загрузки домашнего задания
 */
export function AssignmentFileUpload({ 
  assignmentId,
  onFilesUploaded 
}: { 
  assignmentId: string;
  onFilesUploaded: (fileIds: string[]) => void;
}) {
  const [fileIds, setFileIds] = useState<string[]>([]);

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Прикрепите файлы
      </label>
      <FileUpload
        onUploadComplete={(fileId) => {
          const newFileIds = [...fileIds, fileId];
          setFileIds(newFileIds);
          onFilesUploaded(newFileIds);
        }}
        maxSizeMB={20}
        isPublic={false}
        prefix={`assignments/${assignmentId}`}
        multiple={true}
      />

      {/* Показываем загруженные файлы */}
      {fileIds.length > 0 && (
        <div className="mt-4 space-y-2">
          <p className="text-sm font-medium text-gray-700">Загруженные файлы:</p>
          {fileIds.map((fileId) => (
            <FilePreview
              key={fileId}
              fileId={fileId}
              showDownload={false}
              className="mb-2"
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Пример отображения файлов в списке
 */
export function FileList({ fileIds }: { fileIds: string[] }) {
  return (
    <div className="space-y-2">
      {fileIds.map((fileId) => (
        <FilePreview
          key={fileId}
          fileId={fileId}
          showDownload={true}
        />
      ))}
    </div>
  );
}

/**
 * Страница для тестирования загрузки файлов
 * Доступна только администраторам
 */

import { FileUploadExample } from '@/components/storage/example-usage';

export default function StorageTestPage() {
  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Тестирование хранилища файлов</h1>
        <p className="text-gray-600">
          Эта страница предназначена для тестирования функциональности загрузки файлов в Cloudflare R2.
        </p>
      </div>

      <FileUploadExample />
    </div>
  );
}

/**
 * React хук для загрузки файлов
 */

import { useState, useCallback } from 'react';

interface UseFileUploadOptions {
  onSuccess?: (fileId: string, url?: string) => void;
  onError?: (error: string) => void;
  maxSizeMB?: number;
  isPublic?: boolean;
  prefix?: string;
}

interface UploadState {
  uploading: boolean;
  progress: number;
  error: string | null;
  fileId: string | null;
  url: string | null;
}

export function useFileUpload(options: UseFileUploadOptions = {}) {
  const [state, setState] = useState<UploadState>({
    uploading: false,
    progress: 0,
    error: null,
    fileId: null,
    url: null,
  });

  const uploadFile = useCallback(
    async (file: File) => {
      setState({
        uploading: true,
        progress: 0,
        error: null,
        fileId: null,
        url: null,
      });

      try {
        // Проверка размера
        const maxSize = (options.maxSizeMB || 20) * 1024 * 1024;
        if (file.size > maxSize) {
          throw new Error(`Файл слишком большой. Максимум ${options.maxSizeMB || 20} MB`);
        }

        const formData = new FormData();
        formData.append('file', file);
        formData.append('isPublic', String(options.isPublic || false));
        if (options.prefix) {
          formData.append('prefix', options.prefix);
        }

        const response = await fetch('/api/storage/upload', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Ошибка загрузки');
        }

        const result = await response.json();

        setState({
          uploading: false,
          progress: 100,
          error: null,
          fileId: result.data.id,
          url: result.data.url || null,
        });

        options.onSuccess?.(result.data.id, result.data.url);

        return result.data;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Ошибка загрузки';

        setState({
          uploading: false,
          progress: 0,
          error: errorMessage,
          fileId: null,
          url: null,
        });

        options.onError?.(errorMessage);
        throw error;
      }
    },
    [options]
  );

  const reset = useCallback(() => {
    setState({
      uploading: false,
      progress: 0,
      error: null,
      fileId: null,
      url: null,
    });
  }, []);

  return {
    ...state,
    uploadFile,
    reset,
  };
}

/**
 * Хук для получения информации о файле
 */
export function useFileInfo(fileId: string | null) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileInfo, setFileInfo] = useState<{
    url: string;
    fileName: string;
    mimeType: string;
    sizeBytes: string;
  } | null>(null);

  const fetchFileInfo = useCallback(async () => {
    if (!fileId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/storage/download/${fileId}`);

      if (!response.ok) {
        throw new Error('Не удалось загрузить информацию о файле');
      }

      const data = await response.json();
      setFileInfo(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки');
    } finally {
      setLoading(false);
    }
  }, [fileId]);

  return {
    loading,
    error,
    fileInfo,
    fetchFileInfo,
  };
}

/**
 * Хук для удаления файла
 */
export function useFileDelete() {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deleteFile = useCallback(async (fileId: string) => {
    setDeleting(true);
    setError(null);

    try {
      const response = await fetch(`/api/storage/delete/${fileId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Ошибка удаления');
      }

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Ошибка удаления';
      setError(errorMessage);
      throw err;
    } finally {
      setDeleting(false);
    }
  }, []);

  return {
    deleting,
    error,
    deleteFile,
  };
}

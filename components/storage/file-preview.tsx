'use client';

/**
 * Компонент для предварительного просмотра файлов
 */

import { useState, useEffect } from 'react';
import { Download, ExternalLink, FileText, Image as ImageIcon, Video, Music } from 'lucide-react';

interface FilePreviewProps {
  fileId: string;
  fileName?: string;
  mimeType?: string;
  showDownload?: boolean;
  className?: string;
}

export function FilePreview({
  fileId,
  fileName,
  mimeType,
  showDownload = true,
  className = '',
}: FilePreviewProps) {
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchFileUrl = async () => {
      try {
        const response = await fetch(`/api/storage/download/${fileId}`);

        if (!response.ok) {
          throw new Error('Не удалось загрузить файл');
        }

        const data = await response.json();
        if (!cancelled) {
          setFileUrl(data.data.url);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Ошибка загрузки');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchFileUrl();
    return () => { cancelled = true; };
  }, [fileId]);

  const handleDownload = async () => {
    if (!fileUrl) return;

    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = fileName || 'download';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getFileIcon = () => {
    if (!mimeType) return <FileText className="w-8 h-8 text-gray-400" />;

    if (mimeType.startsWith('image/')) {
      return <ImageIcon className="w-8 h-8 text-blue-500" />;
    }
    if (mimeType.startsWith('video/')) {
      return <Video className="w-8 h-8 text-slate-500" />;
    }
    if (mimeType.startsWith('audio/')) {
      return <Music className="w-8 h-8 text-green-500" />;
    }
    return <FileText className="w-8 h-8 text-gray-400" />;
  };

  if (loading) {
    return (
      <div className={`flex items-center justify-center p-8 bg-gray-50 rounded-lg ${className}`}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={`p-4 bg-red-50 border border-red-200 rounded-lg ${className}`}>
        <p className="text-sm text-red-600">{error}</p>
      </div>
    );
  }

  // Превью для изображений
  if (mimeType?.startsWith('image/') && fileUrl) {
    return (
      <div className={`relative group ${className}`}>
        <img
          src={fileUrl}
          alt={fileName || 'Preview'}
          className="w-full h-auto rounded-lg"
        />
        {showDownload && (
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleDownload}
              className="p-2 bg-white rounded-full shadow-lg hover:bg-gray-100"
              title="Скачать"
            >
              <Download className="w-4 h-4 text-gray-700" />
            </button>
          </div>
        )}
      </div>
    );
  }

  // Превью для видео
  if (mimeType?.startsWith('video/') && fileUrl) {
    return (
      <div className={className}>
        <video controls className="w-full rounded-lg">
          <source src={fileUrl} type={mimeType} />
          Ваш браузер не поддерживает видео.
        </video>
      </div>
    );
  }

  // Превью для аудио
  if (mimeType?.startsWith('audio/') && fileUrl) {
    return (
      <div className={`p-4 bg-gray-50 rounded-lg ${className}`}>
        <div className="flex items-center gap-3 mb-3">
          <Music className="w-6 h-6 text-green-500" />
          <span className="text-sm font-medium text-gray-900">{fileName}</span>
        </div>
        <audio controls className="w-full">
          <source src={fileUrl} type={mimeType} />
          Ваш браузер не поддерживает аудио.
        </audio>
      </div>
    );
  }

  // Для остальных типов файлов показываем карточку с кнопками
  return (
    <div className={`p-4 bg-gray-50 rounded-lg ${className}`}>
      <div className="flex items-center gap-4">
        {getFileIcon()}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate">
            {fileName || 'Файл'}
          </p>
          <p className="text-xs text-gray-500">{mimeType}</p>
        </div>
        <div className="flex gap-2">
          {fileUrl && (
            <>
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 bg-white rounded hover:bg-gray-100 border border-gray-200"
                title="Открыть в новой вкладке"
              >
                <ExternalLink className="w-4 h-4 text-gray-700" />
              </a>
              {showDownload && (
                <button
                  onClick={handleDownload}
                  className="p-2 bg-white rounded hover:bg-gray-100 border border-gray-200"
                  title="Скачать"
                >
                  <Download className="w-4 h-4 text-gray-700" />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * TypeScript типы для работы с хранилищем файлов
 */

export interface MediaFileRecord {
  id: string;
  storageKey: string;
  originalName: string;
  mimeType: string;
  sizeBytes: bigint;
  uploadedBy: string | null;
  isPublic: boolean;
  createdAt: Date;
}

export interface UploadFileParams {
  file: File | Buffer;
  originalName: string;
  uploadedBy?: string;
  isPublic?: boolean;
  prefix?: string;
  metadata?: Record<string, string>;
}

export interface UploadFileResult {
  id: string;
  storageKey: string;
  url?: string;
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export interface FileValidationOptions {
  maxSize?: number;
  allowedTypes?: string[];
}

export interface R2UploadParams {
  key: string;
  body: Buffer | Uint8Array | ReadableStream;
  contentType: string;
  metadata?: Record<string, string>;
  isPublic?: boolean;
}

export interface R2UploadResult {
  key: string;
  url?: string;
}

export interface FileMetadata {
  contentType?: string;
  contentLength?: number;
  lastModified?: Date;
  metadata?: Record<string, string>;
}

export interface DownloadUrlResponse {
  url: string;
  fileName: string;
  mimeType: string;
  sizeBytes: string;
}

export interface UploadApiResponse {
  success: boolean;
  data?: UploadFileResult;
  error?: string;
}

export interface DownloadApiResponse {
  success: boolean;
  data?: DownloadUrlResponse;
  error?: string;
}

export interface DeleteApiResponse {
  success: boolean;
  message?: string;
  error?: string;
}

export interface PresignedUploadRequest {
  fileName: string;
  fileSize?: number;
  contentType: string;
  isPublic?: boolean;
  prefix?: string;
}

export interface PresignedUploadResponse {
  success: boolean;
  data?: {
    fileId: string;
    uploadUrl: string;
    storageKey: string;
    instructions: {
      method: string;
      headers: Record<string, string>;
    };
  };
  error?: string;
}

export type FileCategory = 'IMAGE' | 'DOCUMENT' | 'VIDEO' | 'AUDIO';

export interface ImageCompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}

export interface ImageDimensions {
  width: number;
  height: number;
}

export type ImageOrientation = 'portrait' | 'landscape' | 'square';

export interface ImageProcessingOptions {
  compress?: boolean;
  convertToWebP?: boolean;
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}

export interface FileUploadHookState {
  uploading: boolean;
  progress: number;
  error: string | null;
  fileId: string | null;
  url: string | null;
}

export interface FileUploadHookOptions {
  onSuccess?: (fileId: string, url?: string) => void;
  onError?: (error: string) => void;
  maxSizeMB?: number;
  isPublic?: boolean;
  prefix?: string;
}

export interface UseFileUploadReturn extends FileUploadHookState {
  uploadFile: (file: File) => Promise<UploadFileResult>;
  reset: () => void;
}

export interface UseFileInfoReturn {
  loading: boolean;
  error: string | null;
  fileInfo: DownloadUrlResponse | null;
  fetchFileInfo: () => Promise<void>;
}

export interface UseFileDeleteReturn {
  deleting: boolean;
  error: string | null;
  deleteFile: (fileId: string) => Promise<boolean>;
}

// Константы для экспорта
export const FILE_CATEGORIES = ['IMAGE', 'DOCUMENT', 'VIDEO', 'AUDIO'] as const;

export const STORAGE_PREFIXES = {
  STUDENT_PHOTOS: 'student-photos',
  EMPLOYEE_PHOTOS: 'employee-photos',
  DOCUMENTS: 'documents',
  LEARNING_MATERIALS: 'learning-materials',
  ASSIGNMENTS: 'assignments',
  SUBMISSIONS: 'submissions',
  NEWS_MEDIA: 'news-media',
  ANNOUNCEMENTS: 'announcements',
} as const;

export type StoragePrefix = (typeof STORAGE_PREFIXES)[keyof typeof STORAGE_PREFIXES];

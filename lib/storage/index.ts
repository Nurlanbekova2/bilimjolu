/**
 * Экспорт всех утилит для работы с хранилищем
 */

// R2 Client
export {
  uploadToR2,
  getSignedDownloadUrl,
  getSignedUploadUrl,
  deleteFromR2,
  fileExists,
  getFileMetadata,
  getFileStream,
  r2Client,
} from './r2-client';

// File Upload Utilities
export {
  uploadFile,
  deleteFile,
  getFileInfo,
  getUserFiles,
  validateFile,
  generateStorageKey,
  getFileCategory,
  MAX_FILE_SIZE,
  ALLOWED_MIME_TYPES,
  type FileCategory,
} from './file-upload';

// Validation Utilities
export {
  isAllowedMimeType,
  getFileSizeLimit,
  validateFileOnServer,
  formatFileSize,
  getExtensionFromMimeType,
  getMimeTypeFromFileName,
  sanitizeFileName,
  isImage,
  isDocument,
  isVideo,
  isAudio,
  getFileIcon,
  generateStoragePrefix,
  FILE_SIZE_LIMITS,
  ALLOWED_IMAGE_TYPES,
  ALLOWED_DOCUMENT_TYPES,
  ALLOWED_VIDEO_TYPES,
  ALLOWED_AUDIO_TYPES,
} from './validation';

// Image Utilities
export {
  compressImage,
  createThumbnail,
  getDataUrl,
  getImageDimensions,
  getImageOrientation,
  convertToWebP,
  processImage,
} from './image-utils';

// Types
export * from './types';

/**
 * Cloudflare R2 Storage Client
 * S3-compatible storage with zero egress fees
 */

import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
  type PutObjectCommandInput,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// Инициализация R2 клиента
const r2Client = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

const BUCKET_NAME = process.env.R2_BUCKET_NAME!;
const PUBLIC_URL = process.env.R2_PUBLIC_URL; // Опционально: custom domain или R2 public URL

/**
 * Загрузка файла в R2
 */
export async function uploadToR2(params: {
  key: string;
  body: Buffer | Uint8Array | ReadableStream;
  contentType: string;
  metadata?: Record<string, string>;
  isPublic?: boolean;
}): Promise<{ key: string; url?: string }> {
  const { key, body, contentType, metadata, isPublic = false } = params;

  const putParams: PutObjectCommandInput = {
    Bucket: BUCKET_NAME,
    Key: key,
    Body: body,
    ContentType: contentType,
    Metadata: metadata,
    // Если файл публичный, устанавливаем ACL
    ...(isPublic && { ACL: 'public-read' }),
  };

  await r2Client.send(new PutObjectCommand(putParams));

  // Если есть публичный URL и файл публичный
  const url = isPublic && PUBLIC_URL ? `${PUBLIC_URL}/${key}` : undefined;

  return { key, url };
}

/**
 * Получение подписанного URL для скачивания файла (временный доступ)
 */
export async function getSignedDownloadUrl(
  key: string,
  expiresIn: number = 3600 // 1 час по умолчанию
): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
  });

  return await getSignedUrl(r2Client, command, { expiresIn });
}

/**
 * Получение подписанного URL для загрузки файла (для клиентской загрузки)
 */
export async function getSignedUploadUrl(
  key: string,
  contentType: string,
  expiresIn: number = 3600
): Promise<string> {
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    ContentType: contentType,
  });

  return await getSignedUrl(r2Client, command, { expiresIn });
}

/**
 * Удаление файла из R2
 */
export async function deleteFromR2(key: string): Promise<void> {
  await r2Client.send(
    new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    })
  );
}

/**
 * Проверка существования файла
 */
export async function fileExists(key: string): Promise<boolean> {
  try {
    await r2Client.send(
      new HeadObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
      })
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Получение метаданных файла
 */
export async function getFileMetadata(key: string) {
  const response = await r2Client.send(
    new HeadObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    })
  );

  return {
    contentType: response.ContentType,
    contentLength: response.ContentLength,
    lastModified: response.LastModified,
    metadata: response.Metadata,
  };
}

/**
 * Получение объекта файла (для прямого стриминга)
 */
export async function getFileStream(key: string) {
  const response = await r2Client.send(
    new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    })
  );

  return response.Body;
}

export { r2Client };

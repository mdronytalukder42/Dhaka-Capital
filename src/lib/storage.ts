import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { and, eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { storedFiles } from '../db/schema.ts';

export type StorageVisibility = 'public' | 'private';
export type StorageBackend = 'postgres';

export interface StoredFileMetadata {
  objectKey: string;
  filename: string;
  visibility: StorageVisibility;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  backend: StorageBackend;
}

export interface StoredFileResult extends StoredFileMetadata {
  buffer: Buffer;
}

export interface StorageStatus {
  activeBackend: StorageBackend;
  table: 'stored_files';
  persistentAcrossRestarts: boolean;
}

const UPLOAD_ROOT = path.resolve(process.cwd(), 'uploads');
const LEGACY_MEDIA_DIR = path.join(UPLOAD_ROOT, 'media');
const LEGACY_CV_DIR = path.join(UPLOAD_ROOT, 'cvs');

const SAFE_FILENAME_RE = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,180}$/;

function assertSafeFilename(filename: string): string {
  const base = path.basename(filename);
  if (base !== filename || !SAFE_FILENAME_RE.test(base) || base.includes('..')) {
    throw new Error('Invalid storage filename.');
  }
  return base;
}

export function buildObjectKey(
  visibility: StorageVisibility,
  folder: 'media' | 'cvs',
  filename: string,
): string {
  const safe = assertSafeFilename(filename);
  return `${visibility}/${folder}/${safe}`;
}

export function detectImageMime(
  buffer: Buffer,
): 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif' | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  // GIF: GIF87a or GIF89a
  const gifSig = buffer.subarray(0, 6).toString('ascii');
  if (gifSig === 'GIF87a' || gifSig === 'GIF89a') {
    return 'image/gif';
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

export function isValidPdfBuffer(buffer: Buffer): boolean {
  if (buffer.length < 5) return false;
  return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
}

export async function getStorageStatus(): Promise<StorageStatus> {
  return {
    activeBackend: 'postgres',
    table: 'stored_files',
    persistentAcrossRestarts: true,
  };
}

export async function saveStoredFile(params: {
  visibility: StorageVisibility;
  folder: 'media' | 'cvs';
  filename: string;
  buffer: Buffer;
  mimeType: string;
  category?: string;
  uploadedBy?: string;
}): Promise<StoredFileMetadata> {
  const safeName = assertSafeFilename(params.filename);
  const objectKey = buildObjectKey(params.visibility, params.folder, safeName);
  const sha256 = crypto.createHash('sha256').update(params.buffer).digest('hex');
  const sizeBytes = params.buffer.length;

  await db
    .insert(storedFiles)
    .values({
      objectKey,
      filename: safeName,
      visibility: params.visibility,
      category: params.category || params.folder,
      mimeType: params.mimeType,
      sizeBytes,
      sha256,
      content: params.buffer,
      storageBackend: 'postgres',
      uploadedBy: params.uploadedBy || '',
    })
    .onConflictDoUpdate({
      target: storedFiles.objectKey,
      set: {
        mimeType: params.mimeType,
        sizeBytes,
        sha256,
        content: params.buffer,
        storageBackend: 'postgres',
        uploadedBy: params.uploadedBy || '',
      },
    });

  return {
    objectKey,
    filename: safeName,
    visibility: params.visibility,
    mimeType: params.mimeType,
    sizeBytes,
    sha256,
    backend: 'postgres',
  };
}

export async function readStoredFile(params: {
  visibility: StorageVisibility;
  folder: 'media' | 'cvs';
  filename: string;
}): Promise<StoredFileResult | null> {
  const safeName = assertSafeFilename(params.filename);
  const objectKey = buildObjectKey(params.visibility, params.folder, safeName);

  // Read from Cloud SQL PostgreSQL stored_files (exact match on objectKey AND visibility)
  const [dbRow] = await db
    .select()
    .from(storedFiles)
    .where(and(eq(storedFiles.objectKey, objectKey), eq(storedFiles.visibility, params.visibility)))
    .limit(1);

  if (dbRow && dbRow.content) {
    return {
      objectKey: dbRow.objectKey,
      filename: dbRow.filename,
      visibility: params.visibility,
      mimeType: dbRow.mimeType,
      sizeBytes: dbRow.sizeBytes,
      sha256: dbRow.sha256,
      backend: 'postgres',
      buffer: Buffer.isBuffer(dbRow.content) ? dbRow.content : Buffer.from(dbRow.content),
    };
  }

  // Read-only fallback for any legacy file placed on local disk (strictly confined)
  const baseDir = params.folder === 'cvs' ? LEGACY_CV_DIR : LEGACY_MEDIA_DIR;
  const legacyPath = path.resolve(baseDir, safeName);
  if (legacyPath.startsWith(baseDir + path.sep) && fs.existsSync(legacyPath)) {
    const buffer = fs.readFileSync(legacyPath);
    const detectedMime =
      params.folder === 'cvs'
        ? 'application/pdf'
        : detectImageMime(buffer) || 'application/octet-stream';
    const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
    return {
      objectKey,
      filename: safeName,
      visibility: params.visibility,
      mimeType: detectedMime,
      sizeBytes: buffer.length,
      sha256,
      backend: 'postgres',
      buffer,
    };
  }

  return null;
}

export async function deleteStoredFile(params: {
  visibility: StorageVisibility;
  folder: 'media' | 'cvs';
  filename: string;
}): Promise<boolean> {
  const safeName = assertSafeFilename(params.filename);
  const objectKey = buildObjectKey(params.visibility, params.folder, safeName);
  let deleted = false;

  const dbDeleted = await db
    .delete(storedFiles)
    .where(and(eq(storedFiles.objectKey, objectKey), eq(storedFiles.visibility, params.visibility)))
    .returning({ id: storedFiles.id });
  if (dbDeleted.length > 0) deleted = true;

  const baseDir = params.folder === 'cvs' ? LEGACY_CV_DIR : LEGACY_MEDIA_DIR;
  const legacyPath = path.resolve(baseDir, safeName);
  if (legacyPath.startsWith(baseDir + path.sep) && fs.existsSync(legacyPath)) {
    fs.unlinkSync(legacyPath);
    deleted = true;
  }

  return deleted;
}

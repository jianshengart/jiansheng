import { s3 } from '@jiansheng/shared/s3';
import { nanoid } from 'nanoid';

export function withImageUrls<T extends { s3FileId: string }>(images: T[]) {
  return images.map((image) => ({ ...image, url: s3.getFileUrl(image.s3FileId) }));
}

/** Reserves an S3 key and returns a presigned URL the browser can upload the file to. */
export async function createImageUpload() {
  const s3FileId = nanoid(20);

  return { s3FileId, uploadUrl: await s3.getUploadPresignedUrl(s3FileId) };
}

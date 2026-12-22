import { s3 } from '@jiansheng/shared/s3';

/** Exposes only the public URL of each stored image. */
export function toPublicImages(images: { s3FileId: string }[]) {
  return images.map((image) => ({ url: s3.getFileUrl(image.s3FileId) }));
}

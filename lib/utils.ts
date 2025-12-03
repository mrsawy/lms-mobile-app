import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getFileFullUrl(fileKey?: string) {
  const fullUrl =
    `https://${process.env.EXPO_PUBLIC_S3_BUCKET_NAME}.s3.${process.env.EXPO_PUBLIC_S3_REGION}.amazonaws.com/` +
    fileKey;
  return fullUrl;
}

import sharp from "sharp";
import { UploadError } from "./errors/errors";

/**
 * Generate Alt Text
 */
export function generateAltText(fileName: string): string {
  const nameWithoutExtension = fileName.replace(/\.[^/.]+$/, "");
  return nameWithoutExtension.replace(/[_-]/g, " ");
}

/**
 * Image Compress
 */
export async function compressImage(buffer: Buffer): Promise<Buffer> {
  try {
    return await sharp(buffer).resize(800).jpeg({ quality: 50 }).toBuffer();
  } catch (error) {
    throw new UploadError("Image compression failed");
  }
}

import { UploadedFileInfo } from "../types";

/**
 * Base Storage Provider
 */
export abstract class BaseStorageProvider {
  abstract upload(file: Express.Multer.File): Promise<UploadedFileInfo>;

  abstract uploadMultiple(
    files: Express.Multer.File[]
  ): Promise<UploadedFileInfo[]>;

  abstract remove(fileUrl: string): Promise<void>;
}

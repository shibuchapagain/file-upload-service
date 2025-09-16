import { UploadedFileInfo, UploadOptions } from "../types";

import { ConfigError, ValidationError } from "../utils/errors/errors";

import { S3StorageProvider } from "./s3StorageProvider";
import { BaseStorageProvider } from "./baseStorageProvider";
import { LocalStorageProvider } from "./localStorageProvider";
import { compressImage } from "../utils/helper";

/**
 * File Upload Service
 */
export class FileUploader {
  private storageProvider: BaseStorageProvider;
  private allowedTypes: string[];
  private compressImages: boolean;

  constructor(options: UploadOptions) {
    this.allowedTypes = options.allowedTypes ?? [];
    this.compressImages = options.compressImages ?? false;

    if (options.storageType === "local" && options.uploadDir) {
      this.storageProvider = new LocalStorageProvider(options.uploadDir);
    } else if (options.storageType === "s3" && options.s3Config) {
      this.storageProvider = new S3StorageProvider(
        options.s3Config.bucketName,
        options.s3Config.region,
        options.s3Config.accessKeyId,
        options.s3Config.secretAccessKey
      );
    } else {
      throw new ConfigError("Invalid storage configuration");
    }
  }

  async upload(file: Express.Multer.File): Promise<UploadedFileInfo> {
    if (!this.allowedTypes.includes(file.mimetype))
      throw new ValidationError("File type not allowed");

    if (this.compressImages) {
      file.buffer = await compressImage(file.buffer);
    }

    return this.storageProvider.upload(file);
  }

  async uploadMultiple(
    files: Express.Multer.File[]
  ): Promise<UploadedFileInfo[]> {
    files.forEach((file) => {
      if (!this.allowedTypes.includes(file.mimetype)) {
        throw new ValidationError("One or more file types are not allowed");
      }
    });

    if (this.compressImages) {
      files = await Promise.all(
        files.map(async (file) => {
          file.buffer = await compressImage(file.buffer);
          return file;
        })
      );
    }

    return this.storageProvider.uploadMultiple(files);
  }

  async remove(fileUrl: string): Promise<void> {
    return await this.storageProvider.remove(fileUrl);
  }
}

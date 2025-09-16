import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";

import {
  ConfigError,
  UploadError,
  NotFoundError,
} from "../utils/errors/errors";

import { UploadedFileInfo } from "../types";
import { generateAltText } from "../utils/helper";
import { BaseStorageProvider } from "./baseStorageProvider";

/**
 * S3 Storage Provider
 */
export class S3StorageProvider extends BaseStorageProvider {
  private s3: S3Client;
  private bucketName: string;

  constructor(
    bucketName: string,
    region: string,
    accessKeyId: string,
    secretAccessKey: string
  ) {
    super();
    if (!bucketName || !region || !accessKeyId || !secretAccessKey) {
      throw new ConfigError("Missing AWS S3 configuration parameters");
    }

    this.bucketName = bucketName;
    this.s3 = new S3Client({
      region,
      credentials: { accessKeyId, secretAccessKey },
    });
  }

  async upload(file: Express.Multer.File): Promise<UploadedFileInfo> {
    if (!file) throw new NotFoundError("No file provided for upload");
    const fileKey = `uploads/${Date.now()}-${file.originalname}`;

    await this.s3.send(
      new PutObjectCommand({
        Bucket: this.bucketName,
        Key: fileKey,
        Body: file.buffer,
        ContentType: file.mimetype,
      })
    );

    return {
      fileName: file.originalname,
      fileType: file.mimetype,
      url: `https://${this.bucketName}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileKey}`,
      alt: generateAltText(file.originalname),
    };
  }

  async uploadMultiple(
    files: Express.Multer.File[]
  ): Promise<UploadedFileInfo[]> {
    return Promise.all(files.map((file) => this.upload(file)));
  }

  async remove(fileUrl: string): Promise<void> {
    const fileName = fileUrl.split("/").pop();
    if (!fileName) throw new UploadError("Invalid file URL");

    await this.s3.send(
      new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: `uploads/${fileName}`,
      })
    );
  }
}

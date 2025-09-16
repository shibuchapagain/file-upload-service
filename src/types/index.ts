export interface UploadOptions {
  storageType: "local" | "s3";
  uploadDir?: string;
  allowedTypes?: string[];
  compressImages?: boolean;
  s3Config?: {
    bucketName: string;
    region: string;
    accessKeyId: string;
    secretAccessKey: string;
  };
}

export interface UploadedFileInfo {
  fileName: string;
  fileType: string;
  url: string;
  alt: string;
}

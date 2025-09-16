import fs from "fs";
import path from "path";

import { UploadedFileInfo } from "../types";
import { generateAltText } from "../utils/helper";

import { NotFoundError } from "../utils/errors/errors";
import { BaseStorageProvider } from "./baseStorageProvider";

export class LocalStorageProvider extends BaseStorageProvider {
  private uploadDir: string;

  constructor(uploadDir: string) {
    super();
    this.uploadDir = uploadDir;
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
  }

  async upload(file: Express.Multer.File): Promise<UploadedFileInfo> {
    if (!file) throw new NotFoundError("No file provided for upload");

    const fileName = `${Date.now()}-${file.originalname}`;
    const filePath = path.join(this.uploadDir, fileName);
    fs.writeFileSync(filePath, file.buffer);

    return {
      fileName: file.originalname,
      fileType: file.mimetype,
      url: filePath,
      alt: generateAltText(file.originalname),
    };
  }

  async uploadMultiple(
    files: Express.Multer.File[]
  ): Promise<UploadedFileInfo[]> {
    return Promise.all(files.map((file) => this.upload(file)));
  }

  async remove(filePath: string): Promise<void> {
    if (!fs.existsSync(filePath)) throw new NotFoundError("File not found");
    fs.unlinkSync(filePath);
  }
}

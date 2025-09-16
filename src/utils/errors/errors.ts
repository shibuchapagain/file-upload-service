import CustomError from "./customError";

export class UploadError extends CustomError {
  constructor(message: string) {
    super(message, 400);
    this.name = "UploadError";
  }
}

export class NotFoundError extends CustomError {
  constructor(message: string) {
    super(message, 404);
    this.name = "NotFoundError";
  }
}

export class ValidationError extends CustomError {
  constructor(message: string) {
    super(message, 422);
    this.name = "ValidationError";
  }
}

export class ConfigError extends CustomError {
  constructor(message: string) {
    super(message, 400);
    this.name = "ConfigError";
  }
}

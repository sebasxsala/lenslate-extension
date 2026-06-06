export class LenslateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LenslateError";
  }
}

export class SelectionCancelledError extends LenslateError {
  constructor() {
    super("Selection cancelled.");
    this.name = "SelectionCancelledError";
  }
}

export class TranslatorUnavailableError extends LenslateError {
  constructor() {
    super(
      "Your browser does not support the Chrome Translator API yet. Enable the required flags (chrome://flags/#translation-api and chrome://flags/#optimization-guide-on-device-model) or use a compatible version of Chrome.",
    );
    this.name = "TranslatorUnavailableError";
  }
}

export class ImageCaptureError extends LenslateError {
  constructor(message: string) {
    super(message);
    this.name = "ImageCaptureError";
  }
}

export class NoTextDetectedError extends LenslateError {
  constructor() {
    super("No text detected in the image.");
    this.name = "NoTextDetectedError";
  }
}

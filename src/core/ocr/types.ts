import type { BoundingBox, OcrBlock, Size } from "../../shared/types";

export interface OCRResult {
  blocks: OcrBlock[];
  imageWidth: number;
  imageHeight: number;
}

export interface OcrProgress {
  status: string;
  progress: number;
}

export type OcrProgressCallback = (progress: OcrProgress) => void;

export interface OcrEngine {
  recognize(
    imageDataUrl: string,
    options: { language: string; onProgress?: OcrProgressCallback },
  ): Promise<OCRResult>;
  terminate(): Promise<void>;
}

export type { BoundingBox, OcrBlock, Size };

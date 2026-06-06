import Tesseract from "tesseract.js";
import { logDebug } from "../../shared/logger";
import type { OcrBlock, Size } from "../../shared/types";
import { normalizeOcrBlocks } from "./block-utils";
import type { OcrEngine, OcrProgressCallback, OCRResult } from "./types";

let workerPromise: Promise<Tesseract.Worker> | null = null;
let activeLanguage: string | null = null;
let currentProgressCallback: OcrProgressCallback | undefined;

async function getWorker(language: string): Promise<Tesseract.Worker> {
  if (workerPromise && activeLanguage === language) {
    return workerPromise;
  }

  if (workerPromise) {
    const previous = await workerPromise;
    await previous.terminate();
    workerPromise = null;
  }

  activeLanguage = language;
  workerPromise = Tesseract.createWorker(language, undefined, {
    logger(message) {
      currentProgressCallback?.({
        status: message.status,
        progress: message.progress,
      });
      logDebug("ocr", message.status, { progress: message.progress });
    },
  });
  return workerPromise;
}

function tesseractBlocksToOcrBlocks(blocks: Tesseract.Block[]): OcrBlock[] {
  return blocks.map((block, index) => ({
    id: `ocr-block-${index}`,
    text: block.text.trim(),
    confidence: block.confidence,
    bbox: {
      x: block.bbox.x0,
      y: block.bbox.y0,
      width: block.bbox.x1 - block.bbox.x0,
      height: block.bbox.y1 - block.bbox.y0,
    },
  }));
}

async function getImageSize(dataUrl: string): Promise<Size> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => reject(new Error("Unable to read image dimensions for OCR."));
    image.src = dataUrl;
  });
}

export class TesseractOcrEngine implements OcrEngine {
  async recognize(
    imageDataUrl: string,
    options: { language: string; onProgress?: OcrProgressCallback },
  ): Promise<OCRResult> {
    const worker = await getWorker(options.language);
    currentProgressCallback = options.onProgress;

    try {
      const result = await worker.recognize(imageDataUrl, {}, { blocks: true, text: true });
      const { width: imageWidth, height: imageHeight } = await getImageSize(imageDataUrl);
      const rawBlocks = tesseractBlocksToOcrBlocks(result.data.blocks ?? []);
      const blocks = normalizeOcrBlocks(rawBlocks);

      return { blocks, imageWidth, imageHeight };
    } finally {
      currentProgressCallback = undefined;
    }
  }

  async terminate(): Promise<void> {
    if (!workerPromise) {
      return;
    }

    const worker = await workerPromise;
    await worker.terminate();
    workerPromise = null;
    activeLanguage = null;
  }
}

export const tesseractOcrEngine = new TesseractOcrEngine();

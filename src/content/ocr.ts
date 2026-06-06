import { tesseractOcrEngine } from "../core/ocr/tesseract-engine";
import type { OcrProgressCallback } from "../core/ocr/types";
import { getSettings } from "../shared/settings";
import type { CapturedArea, LanguageCode, OcrBlock } from "../shared/types";

export async function runOcr(
  capturedArea: CapturedArea,
  language: LanguageCode = getSettings().ocrLanguage,
  onProgress?: OcrProgressCallback,
): Promise<OcrBlock[]> {
  const result = await tesseractOcrEngine.recognize(capturedArea.dataUrl, {
    language,
    onProgress,
  });

  return result.blocks;
}

import Tesseract from "tesseract.js";
import { DEFAULT_OCR_LANGUAGE } from "../shared/constants";
import type { CapturedArea, LanguageCode, OcrBlock } from "../shared/types";

export async function runOcr(
  capturedArea: CapturedArea,
  language: LanguageCode = DEFAULT_OCR_LANGUAGE,
): Promise<OcrBlock[]> {
  const worker = await Tesseract.createWorker(language);

  try {
    const result = await worker.recognize(capturedArea.dataUrl, {}, { blocks: true, text: true });
    return normalizeBlocks(result.data.blocks ?? []);
  } finally {
    await worker.terminate();
  }
}

function normalizeBlocks(blocks: Tesseract.Block[]): OcrBlock[] {
  return blocks
    .map((block, index) => ({
      id: `ocr-block-${index}`,
      text: block.text.trim(),
      confidence: block.confidence,
      bbox: {
        x: block.bbox.x0,
        y: block.bbox.y0,
        width: block.bbox.x1 - block.bbox.x0,
        height: block.bbox.y1 - block.bbox.y0,
      },
    }))
    .filter((block) => block.text.length > 0 && block.bbox.width > 0 && block.bbox.height > 0);
}

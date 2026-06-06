import { getTranslationCache, setTranslationCache } from "../core/cache/cache-client";
import { buildCacheKey } from "../core/cache/hash";
import type { CachedTranslationRecord } from "../core/cache/types";
import { captureImageElement, imageToSelectionRect } from "../core/image/image-capture";
import { ImageCaptureError, NoTextDetectedError } from "../shared/errors";
import { getSettings } from "../shared/settings";
import type { CapturedArea, LanguageCode, TranslatedBlock } from "../shared/types";
import { captureSelectedArea } from "./capture";
import { runOcr } from "./ocr";
import { paintImageOverlays } from "./overlay-manager";
import { showStatus } from "./status-toast";
import { isTranslatorAvailable, translateText } from "./translate";

let translatingImage: HTMLImageElement | null = null;

export function isImageTranslating(image: HTMLImageElement): boolean {
  return translatingImage === image;
}

export async function translateImageElement(image: HTMLImageElement): Promise<void> {
  if (translatingImage) {
    showStatus("A translation is already in progress. Wait for it to finish.");
    return;
  }

  const settings = getSettings();

  if (!(await isTranslatorAvailable())) {
    showStatus(
      "Your browser does not support the Chrome Translator API yet. Enable the required flags or use a compatible version of Chrome.",
      8000,
    );
    return;
  }

  translatingImage = image;

  try {
    const capturedArea = await captureImageWithFallback(image);
    const cacheKey = await buildCacheKey(
      {
        imageSrc: image.currentSrc || image.src,
        width: capturedArea.sourceSize.width,
        height: capturedArea.sourceSize.height,
        targetLanguage: settings.targetLanguage,
        sourceLanguage: settings.sourceLanguage,
        ocrLanguage: settings.ocrLanguage,
        overlayMode: settings.overlayMode,
      },
      capturedArea.dataUrl,
    );

    const cached = await getTranslationCache(cacheKey);
    if (cached) {
      showStatus("Using cache...");
      paintImageOverlays(image, cached.blocks, cached.sourceSize);
      showStatus(`Loaded from cache (${cached.blocks.length} blocks).`);
      return;
    }

    showStatus("Running OCR...");
    const ocrBlocks = await runOcr(capturedArea, settings.ocrLanguage, (progress) => {
      if (progress.status === "recognizing text") {
        showStatus(`Running OCR... ${Math.round(progress.progress * 100)}%`);
      }
    });

    if (ocrBlocks.length === 0) {
      throw new NoTextDetectedError();
    }

    showStatus("Translating...");
    const translatedBlocks = await translateBlocks(ocrBlocks, settings.targetLanguage);

    const record: CachedTranslationRecord = {
      key: cacheKey,
      blocks: translatedBlocks,
      ocrBlocks,
      sourceSize: capturedArea.sourceSize,
      imageSrc: image.currentSrc || image.src,
      sourceLanguage: settings.sourceLanguage,
      targetLanguage: settings.targetLanguage,
      ocrLanguage: settings.ocrLanguage,
      overlayMode: settings.overlayMode,
      createdAt: Date.now(),
    };

    await setTranslationCache(record);

    showStatus("Applying overlay...");
    paintImageOverlays(image, translatedBlocks, capturedArea.sourceSize);
    showStatus(`Translation ready (${translatedBlocks.length} blocks).`);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not translate the image.";
    showStatus(message, 6000);
    throw error;
  } finally {
    translatingImage = null;
  }
}

async function captureImageWithFallback(image: HTMLImageElement): Promise<CapturedArea> {
  try {
    return await captureImageElement(image);
  } catch (error) {
    if (!(error instanceof ImageCaptureError)) {
      throw error;
    }

    showStatus("CORS detected. Capturing visible tab...");
    const selection = imageToSelectionRect(image);
    return captureSelectedArea(selection);
  }
}

async function translateBlocks(
  blocks: Awaited<ReturnType<typeof runOcr>>,
  targetLanguage: LanguageCode,
): Promise<TranslatedBlock[]> {
  const translated: TranslatedBlock[] = [];

  for (const block of blocks) {
    const translatedText = await translateText(block.text, targetLanguage);
    translated.push({
      ...block,
      translatedText,
      targetLanguage,
    });
  }

  return translated;
}

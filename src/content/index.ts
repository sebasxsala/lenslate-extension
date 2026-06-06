import { DEFAULT_TARGET_LANGUAGE } from "../shared/constants";
import { CLEAR_OVERLAYS, START_SELECTION } from "../shared/messages";
import type {
  ExtensionMessage,
  ExtensionResponse,
  LanguageCode,
  TranslatedBlock,
} from "../shared/types";
import { captureSelectedArea } from "./capture";
import { runOcr } from "./ocr";
import { clearOverlays, paintTranslatedBlocks } from "./overlay";
import { selectArea } from "./selection";
import { translateText } from "./translate";

let isSelecting = false;

chrome.runtime.onMessage.addListener((message: ExtensionMessage, _sender, sendResponse) => {
  void handleMessage(message)
    .then((response) => sendResponse(response))
    .catch((error: unknown) => {
      sendResponse({
        ok: false,
        error: error instanceof Error ? error.message : "Lenslate failed unexpectedly.",
      });
    });

  return true;
});

async function handleMessage(message: ExtensionMessage): Promise<ExtensionResponse> {
  if (message.type === CLEAR_OVERLAYS) {
    clearOverlays();
    return { ok: true, data: null };
  }

  if (message.type === START_SELECTION) {
    startTranslationFlow(message.targetLanguage ?? DEFAULT_TARGET_LANGUAGE);
    return { ok: true, data: null };
  }

  return {
    ok: false,
    error: `Unsupported content message: ${message.type}`,
  };
}

function startTranslationFlow(targetLanguage: LanguageCode): void {
  void translateSelectedArea(targetLanguage).catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Lenslate failed unexpectedly.");
  });
}

async function translateSelectedArea(targetLanguage: LanguageCode): Promise<void> {
  if (isSelecting) {
    throw new Error("Selection is already active.");
  }

  isSelecting = true;

  try {
    const selection = await selectArea();
    const capturedArea = await captureSelectedArea(selection);
    const ocrBlocks = await runOcr(capturedArea);
    const translatedBlocks: TranslatedBlock[] = await Promise.all(
      ocrBlocks.map(async (block) => ({
        ...block,
        translatedText: await translateText(block.text, targetLanguage),
        targetLanguage,
      })),
    );

    paintTranslatedBlocks(translatedBlocks, selection.document, capturedArea.sourceSize);
  } finally {
    isSelecting = false;
  }
}

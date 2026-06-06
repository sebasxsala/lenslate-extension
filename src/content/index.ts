import { DEFAULT_TARGET_LANGUAGE } from "../shared/constants";
import {
  CLEAR_OVERLAYS,
  isContentScriptMessage,
  START_SELECTION,
  TOGGLE_OVERLAYS,
} from "../shared/messages";
import { loadSettings, watchSettings } from "../shared/settings";
import type {
  ExtensionMessage,
  ExtensionResponse,
  LanguageCode,
  TranslatedBlock,
} from "../shared/types";
import { captureSelectedArea } from "./capture";
import { HoverToolbar } from "./hover-toolbar";
import { ImageDetector } from "./image-detector";
import { runOcr } from "./ocr";
import {
  clearAllOverlays,
  clearImageOverlay,
  paintSelectionOverlays,
  toggleAllOverlaysVisibility,
  toggleImageOverlayVisibility,
} from "./overlay-manager";
import { selectArea } from "./selection";
import { showStatus } from "./status-toast";
import { isTranslatorAvailable, translateText } from "./translate";
import { translateImageElement } from "./translate-image";

let isSelecting = false;

const hoverToolbar = new HoverToolbar({
  onTranslateImage: (image) => {
    void translateImageElement(image).catch((error: unknown) => {
      console.error("[Lenslate]", error);
    });
  },
  onToggleOverlay: (image) => {
    const visible = toggleImageOverlayVisibility(image);
    showStatus(visible ? "Translation visible." : "Translation hidden.");
  },
  onClearOverlay: (image) => {
    clearImageOverlay(image);
    showStatus("Overlay removed.");
  },
  onClearAllOverlays: () => {
    clearAllOverlays();
    showStatus("All overlays removed.");
  },
});

const imageDetector = new ImageDetector({
  onHover: (image) => hoverToolbar.show(image),
  onLeave: () => hoverToolbar.scheduleHide(),
});

async function init(): Promise<void> {
  await loadSettings();
  imageDetector.start();

  const reposition = () => hoverToolbar.reposition();
  window.addEventListener("scroll", reposition, true);
  window.addEventListener("resize", reposition);

  watchSettings((settings) => {
    if (!settings.hoverToolbarEnabled) {
      hoverToolbar.hide();
    }
  });

  initKeyboardShortcuts();
}

function initKeyboardShortcuts(): void {
  window.addEventListener("keydown", (event) => {
    if (isEditableTarget(event.target)) {
      return;
    }

    if (event.key === "h" || event.key === "H") {
      const visible = toggleAllOverlaysVisibility();
      showStatus(visible ? "Translations visible." : "Translations hidden.");
    }
  });
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    target.isContentEditable
  );
}

void init();

chrome.runtime.onMessage.addListener((message: ExtensionMessage, _sender, sendResponse) => {
  if (!isContentScriptMessage(message.type)) {
    return false;
  }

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
    clearAllOverlays();
    return { ok: true, data: null };
  }

  if (message.type === TOGGLE_OVERLAYS) {
    const visible = toggleAllOverlaysVisibility();
    return { ok: true, data: { visible } };
  }

  if (message.type === START_SELECTION) {
    startTranslationFlow(message.targetLanguage ?? DEFAULT_TARGET_LANGUAGE);
    return { ok: true, data: null };
  }

  return {
    ok: false,
    error: `Unhandled content message: ${message.type}`,
  };
}

function startTranslationFlow(targetLanguage: LanguageCode): void {
  void translateSelectedArea(targetLanguage).catch((error: unknown) => {
    const message = error instanceof Error ? error.message : "Lenslate failed unexpectedly.";
    showStatus(message, 6000);
    console.error("[Lenslate]", error);
  });
}

async function translateSelectedArea(targetLanguage: LanguageCode): Promise<void> {
  if (isSelecting) {
    throw new Error("Selection is already active.");
  }

  if (!(await isTranslatorAvailable())) {
    showStatus(
      "Your browser does not support the Chrome Translator API yet. Enable the required flags or use a compatible version of Chrome.",
      8000,
    );
    return;
  }

  isSelecting = true;

  try {
    showStatus("Select an area...");
    const selection = await selectArea();
    showStatus("Running OCR...");
    const capturedArea = await captureSelectedArea(selection);
    const ocrBlocks = await runOcr(capturedArea);

    if (ocrBlocks.length === 0) {
      showStatus("No text detected in the selected area.");
      return;
    }

    showStatus("Translating...");
    const translatedBlocks: TranslatedBlock[] = [];
    for (const block of ocrBlocks) {
      translatedBlocks.push({
        ...block,
        translatedText: await translateText(block.text, targetLanguage),
        targetLanguage,
      });
    }

    paintSelectionOverlays(translatedBlocks, selection.document, capturedArea.sourceSize);
    showStatus(`Translation ready (${translatedBlocks.length} blocks).`);
  } finally {
    isSelecting = false;
  }
}

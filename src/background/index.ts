import { translationCache } from "../core/cache/indexeddb-cache";
import {
  CAPTURE_SELECTED_AREA,
  CLEAR_TRANSLATION_CACHE,
  GET_TRANSLATION_CACHE,
  isBackgroundMessage,
  SET_TRANSLATION_CACHE,
} from "../shared/messages";
import { loadSettings } from "../shared/settings";
import type { ExtensionMessage, ExtensionResponse } from "../shared/types";

void loadSettings();

chrome.runtime.onMessage.addListener((message: ExtensionMessage, sender, sendResponse) => {
  if (!isBackgroundMessage(message.type)) {
    return false;
  }

  void handleMessage(message, sender)
    .then((response) => sendResponse(response))
    .catch((error: unknown) => {
      sendResponse({
        ok: false,
        error: error instanceof Error ? error.message : "Lenslate background error.",
      });
    });

  return true;
});

async function handleMessage(
  message: ExtensionMessage,
  sender: chrome.runtime.MessageSender,
): Promise<ExtensionResponse> {
  if (message.type === CAPTURE_SELECTED_AREA) {
    return captureVisibleTab(sender);
  }

  if (message.type === GET_TRANSLATION_CACHE) {
    const record = await translationCache.get(message.key);
    return { ok: true, data: record };
  }

  if (message.type === SET_TRANSLATION_CACHE) {
    await translationCache.set(message.record);
    return { ok: true, data: null };
  }

  if (message.type === CLEAR_TRANSLATION_CACHE) {
    const previousCount = await translationCache.count();
    await translationCache.clear();
    return { ok: true, data: { cleared: true, previousCount } };
  }

  return {
    ok: false,
    error: `Unsupported background message: ${message.type}`,
  };
}

async function captureVisibleTab(
  sender: chrome.runtime.MessageSender,
): Promise<ExtensionResponse<string>> {
  const windowId = sender.tab?.windowId;
  if (windowId === undefined) {
    return {
      ok: false,
      error: "Unable to identify the active tab window for capture.",
    };
  }

  const dataUrl = await chrome.tabs.captureVisibleTab(windowId, {
    format: "png",
  });

  return {
    ok: true,
    data: dataUrl,
  };
}

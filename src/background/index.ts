import { CAPTURE_SELECTED_AREA } from "../shared/messages";
import type { ExtensionMessage, ExtensionResponse } from "../shared/types";

chrome.runtime.onMessage.addListener((message: ExtensionMessage, sender, sendResponse) => {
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
): Promise<ExtensionResponse<string>> {
  if (message.type !== CAPTURE_SELECTED_AREA) {
    return {
      ok: false,
      error: `Unsupported background message: ${message.type}`,
    };
  }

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

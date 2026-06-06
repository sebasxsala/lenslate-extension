export const EXTENSION_RUNTIME_UNAVAILABLE_MESSAGE =
  "Preview mode: load dist as a Chrome extension to use selection, OCR, and overlays.";
export const CONTENT_SCRIPT_UNAVAILABLE_MESSAGE =
  "Open or reload a normal webpage, then try again. Lenslate cannot run on Chrome internal pages.";

type PopupChromeApi = {
  tabs?: {
    query?: unknown;
    sendMessage?: unknown;
  };
};

export function hasPopupTabsApi(chromeApi: unknown): chromeApi is typeof chrome {
  if (!chromeApi || typeof chromeApi !== "object") {
    return false;
  }

  const candidate = chromeApi as PopupChromeApi;
  return (
    typeof candidate.tabs?.query === "function" && typeof candidate.tabs.sendMessage === "function"
  );
}

export function getPopupErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : "Lenslate failed unexpectedly.";

  if (message.includes("Receiving end does not exist")) {
    return CONTENT_SCRIPT_UNAVAILABLE_MESSAGE;
  }

  return message;
}

export const EXTENSION_RUNTIME_UNAVAILABLE_MESSAGE =
  "Preview mode: load dist as a Chrome extension to use selection, OCR, and overlays.";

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

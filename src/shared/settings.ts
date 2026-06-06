import { DEFAULT_OCR_LANGUAGE, DEFAULT_TARGET_LANGUAGE, SETTINGS_STORAGE_KEY } from "./constants";
import type { LanguageCode } from "./types";

export interface LenslateSettings {
  sourceLanguage: LanguageCode | "auto";
  targetLanguage: LanguageCode;
  ocrLanguage: LanguageCode;
  hoverToolbarEnabled: boolean;
  minImageSize: number;
  overlayMode: "simple";
  defaultFontSize: number;
  debug: boolean;
}

export const DEFAULT_SETTINGS: LenslateSettings = {
  sourceLanguage: "auto",
  targetLanguage: DEFAULT_TARGET_LANGUAGE,
  ocrLanguage: DEFAULT_OCR_LANGUAGE,
  hoverToolbarEnabled: true,
  minImageSize: 150,
  overlayMode: "simple",
  defaultFontSize: 14,
  debug: false,
};

let currentSettings: LenslateSettings = { ...DEFAULT_SETTINGS };

export function getSettings(): LenslateSettings {
  return currentSettings;
}

export function setSettings(partial: Partial<LenslateSettings>): LenslateSettings {
  currentSettings = { ...currentSettings, ...partial };
  return currentSettings;
}

function hasStorageApi(): boolean {
  return typeof chrome !== "undefined" && Boolean(chrome.storage?.sync);
}

export async function loadSettings(): Promise<LenslateSettings> {
  if (!hasStorageApi()) {
    return currentSettings;
  }

  const stored = await chrome.storage.sync.get(SETTINGS_STORAGE_KEY);
  const value = stored[SETTINGS_STORAGE_KEY];

  if (isLenslateSettings(value)) {
    currentSettings = { ...DEFAULT_SETTINGS, ...value };
  }

  return currentSettings;
}

export async function saveSettings(
  partial: Partial<LenslateSettings>,
): Promise<LenslateSettings> {
  const next = setSettings(partial);

  if (hasStorageApi()) {
    await chrome.storage.sync.set({ [SETTINGS_STORAGE_KEY]: next });
  }

  return next;
}

export function watchSettings(
  listener: (settings: LenslateSettings) => void,
): () => void {
  if (!hasStorageApi()) {
    return () => undefined;
  }

  const onChange = (
    changes: Record<string, chrome.storage.StorageChange>,
    areaName: string,
  ) => {
    if (areaName !== "sync" || !changes[SETTINGS_STORAGE_KEY]) {
      return;
    }

    const value = changes[SETTINGS_STORAGE_KEY].newValue;
    if (isLenslateSettings(value)) {
      currentSettings = { ...DEFAULT_SETTINGS, ...value };
      listener(currentSettings);
    }
  };

  chrome.storage.onChanged.addListener(onChange);
  return () => chrome.storage.onChanged.removeListener(onChange);
}

function isLenslateSettings(value: unknown): value is Partial<LenslateSettings> {
  return typeof value === "object" && value !== null;
}

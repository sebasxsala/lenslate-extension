import "./styles.css";
import { clearTranslationCache } from "../core/cache/cache-client";
import {
  DEFAULT_SETTINGS,
  getSettings,
  loadSettings,
  saveSettings,
  type LenslateSettings,
} from "../shared/settings";

const form = getElement<HTMLFormElement>("settings-form");
const statusElement = getElement<HTMLParagraphElement>("status");
const clearCacheButton = getElement<HTMLButtonElement>("clear-cache");

void bootstrap();

async function bootstrap(): Promise<void> {
  await loadSettings();
  populateForm(getSettings());
  setStatus("Options loaded.");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    void saveForm();
  });

  clearCacheButton.addEventListener("click", () => {
    void clearCache();
  });
}

function populateForm(settings: LenslateSettings): void {
  setSelectValue("source-language", settings.sourceLanguage);
  setSelectValue("target-language", settings.targetLanguage);
  setSelectValue("ocr-language", settings.ocrLanguage);
  setCheckboxValue("hover-toolbar-enabled", settings.hoverToolbarEnabled);
  setInputValue("min-image-size", String(settings.minImageSize));
  setInputValue("default-font-size", String(settings.defaultFontSize));
  setCheckboxValue("debug", settings.debug);
}

async function saveForm(): Promise<void> {
  try {
    const next = readForm();
    await saveSettings(next);
    setStatus("Changes saved.");
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "Could not save options.");
  }
}

async function clearCache(): Promise<void> {
  try {
    clearCacheButton.disabled = true;
    const count = await clearTranslationCache();
    setStatus(
      count > 0
        ? `Cache cleared (${count} entries removed).`
        : "Cache was already empty.",
    );
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "Could not clear cache.");
  } finally {
    clearCacheButton.disabled = false;
  }
}

function readForm(): Partial<LenslateSettings> {
  return {
    sourceLanguage: getSelectValue("source-language") ?? DEFAULT_SETTINGS.sourceLanguage,
    targetLanguage: getSelectValue("target-language") ?? DEFAULT_SETTINGS.targetLanguage,
    ocrLanguage: getSelectValue("ocr-language") ?? DEFAULT_SETTINGS.ocrLanguage,
    hoverToolbarEnabled: getCheckboxValue("hover-toolbar-enabled"),
    minImageSize: Number(getInputValue("min-image-size") ?? DEFAULT_SETTINGS.minImageSize),
    defaultFontSize: Number(getInputValue("default-font-size") ?? DEFAULT_SETTINGS.defaultFontSize),
    debug: getCheckboxValue("debug"),
  };
}

function setStatus(message: string): void {
  statusElement.textContent = message;
}

function getElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Missing options element: ${id}`);
  }

  return element as T;
}

function setSelectValue(id: string, value: string): void {
  const element = getElement<HTMLSelectElement>(id);
  element.value = value;
}

function getSelectValue(id: string): string | undefined {
  return getElement<HTMLSelectElement>(id).value;
}

function setInputValue(id: string, value: string): void {
  getElement<HTMLInputElement>(id).value = value;
}

function getInputValue(id: string): string {
  return getElement<HTMLInputElement>(id).value;
}

function setCheckboxValue(id: string, value: boolean): void {
  getElement<HTMLInputElement>(id).checked = value;
}

function getCheckboxValue(id: string): boolean {
  return getElement<HTMLInputElement>(id).checked;
}

import { chromeTranslatorEngine } from "../core/translate/chrome-translator-engine";
import type { TranslatorEngine } from "../core/translate/types";
import { getSettings } from "../shared/settings";
import type { LanguageCode } from "../shared/types";

let engine: TranslatorEngine = chromeTranslatorEngine;

/** Test hook: inject a mock translator engine. */
export function setTranslationEngine(nextEngine: TranslatorEngine): void {
  engine = nextEngine;
}

export async function isTranslatorAvailable(): Promise<boolean> {
  return engine.isAvailable();
}

export async function translateText(
  text: string,
  targetLanguage: LanguageCode = getSettings().targetLanguage,
  sourceLanguage?: LanguageCode,
): Promise<string> {
  const settings = getSettings();
  const resolvedSource =
    sourceLanguage ?? (settings.sourceLanguage === "auto" ? undefined : settings.sourceLanguage);

  return engine.translate(text, {
    sourceLanguage: resolvedSource,
    targetLanguage,
  });
}

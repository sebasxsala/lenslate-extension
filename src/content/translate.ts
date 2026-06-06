import type { LanguageCode } from "../shared/types";

export interface TranslationProvider {
  translateText(text: string, targetLanguage: LanguageCode): Promise<string>;
}

export class MockTranslationProvider implements TranslationProvider {
  async translateText(text: string, targetLanguage: LanguageCode): Promise<string> {
    const prefix = targetLanguage.toUpperCase();
    return `[${prefix}] ${text}`;
  }
}

const mockProvider = new MockTranslationProvider();

export function translateText(text: string, targetLanguage: LanguageCode): Promise<string> {
  return mockProvider.translateText(text, targetLanguage);
}

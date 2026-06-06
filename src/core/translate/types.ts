import type { LanguageCode } from "../../shared/types";

export interface TranslateOptions {
  sourceLanguage?: LanguageCode;
  targetLanguage: LanguageCode;
  context?: string;
}

export interface TranslatorEngine {
  isAvailable(): Promise<boolean>;
  translate(text: string, options: TranslateOptions): Promise<string>;
}

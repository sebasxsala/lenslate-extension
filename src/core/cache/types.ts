import type { LenslateSettings } from "../../shared/settings";
import type { LanguageCode, OcrBlock, Size, TranslatedBlock } from "../../shared/types";

export interface CacheKeyInput {
  imageSrc: string;
  width: number;
  height: number;
  targetLanguage: LanguageCode;
  sourceLanguage: LanguageCode | "auto";
  ocrLanguage: LanguageCode;
  overlayMode: LenslateSettings["overlayMode"];
}

export interface CachedTranslationRecord {
  key: string;
  blocks: TranslatedBlock[];
  ocrBlocks: OcrBlock[];
  sourceSize: Size;
  imageSrc: string;
  sourceLanguage: LanguageCode | "auto";
  targetLanguage: LanguageCode;
  ocrLanguage: LanguageCode;
  overlayMode: LenslateSettings["overlayMode"];
  createdAt: number;
}

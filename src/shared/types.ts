import type { CachedTranslationRecord } from "../core/cache/types";
import type {
  CAPTURE_SELECTED_AREA,
  CLEAR_OVERLAYS,
  CLEAR_TRANSLATION_CACHE,
  ERROR,
  GET_TRANSLATION_CACHE,
  OCR_COMPLETED,
  SET_TRANSLATION_CACHE,
  START_SELECTION,
  TOGGLE_OVERLAYS,
} from "./messages";

export type LanguageCode = "es" | "en" | string;

export interface Size {
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface BoundingBox extends Point, Size {}

export interface SelectionRect {
  viewport: BoundingBox;
  document: BoundingBox;
  devicePixelRatio: number;
}

export interface OcrBlock {
  id: string;
  text: string;
  confidence: number;
  bbox: BoundingBox;
}

export interface TranslatedBlock extends OcrBlock {
  translatedText: string;
  targetLanguage: LanguageCode;
}

export interface CapturedArea {
  dataUrl: string;
  sourceSize: Size;
}

export type StartSelectionMessage = {
  type: typeof START_SELECTION;
  targetLanguage?: LanguageCode;
};

export type ClearOverlaysMessage = {
  type: typeof CLEAR_OVERLAYS;
};

export type ToggleOverlaysMessage = {
  type: typeof TOGGLE_OVERLAYS;
};

export type CaptureSelectedAreaMessage = {
  type: typeof CAPTURE_SELECTED_AREA;
};

export type GetTranslationCacheMessage = {
  type: typeof GET_TRANSLATION_CACHE;
  key: string;
};

export type SetTranslationCacheMessage = {
  type: typeof SET_TRANSLATION_CACHE;
  record: CachedTranslationRecord;
};

export type ClearTranslationCacheMessage = {
  type: typeof CLEAR_TRANSLATION_CACHE;
};

export type OcrCompletedMessage = {
  type: typeof OCR_COMPLETED;
  blocks: OcrBlock[];
};

export type ErrorMessage = {
  type: typeof ERROR;
  message: string;
};

export type ExtensionMessage =
  | StartSelectionMessage
  | ClearOverlaysMessage
  | ToggleOverlaysMessage
  | CaptureSelectedAreaMessage
  | GetTranslationCacheMessage
  | SetTranslationCacheMessage
  | ClearTranslationCacheMessage
  | OcrCompletedMessage
  | ErrorMessage;

export type ExtensionResponse<T = unknown> =
  | {
      ok: true;
      data: T;
    }
  | {
      ok: false;
      error: string;
    };

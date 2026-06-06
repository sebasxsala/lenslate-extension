import type {
  CAPTURE_SELECTED_AREA,
  CLEAR_OVERLAYS,
  ERROR,
  OCR_COMPLETED,
  START_SELECTION,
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

export type CaptureSelectedAreaMessage = {
  type: typeof CAPTURE_SELECTED_AREA;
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
  | CaptureSelectedAreaMessage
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

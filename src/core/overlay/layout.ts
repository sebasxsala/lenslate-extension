import type { BoundingBox, Size } from "../../shared/types";

export function mapOcrBoxToDocumentRect(
  selectedDocumentRect: BoundingBox,
  sourceImageSize: Size,
  ocrBox: BoundingBox,
): BoundingBox {
  const scaleX = selectedDocumentRect.width / sourceImageSize.width;
  const scaleY = selectedDocumentRect.height / sourceImageSize.height;

  return {
    x: selectedDocumentRect.x + ocrBox.x * scaleX,
    y: selectedDocumentRect.y + ocrBox.y * scaleY,
    width: ocrBox.width * scaleX,
    height: ocrBox.height * scaleY,
  };
}

export function getImageDocumentRect(image: HTMLImageElement): BoundingBox {
  const rect = image.getBoundingClientRect();
  return {
    x: rect.left + window.scrollX,
    y: rect.top + window.scrollY,
    width: rect.width,
    height: rect.height,
  };
}

export function getReadableFontSize(height: number, defaultSize = 14): number {
  return Math.max(10, Math.min(defaultSize + 4, Math.round(height * 0.42)));
}

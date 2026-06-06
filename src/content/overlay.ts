import { OVERLAY_ROOT_ID } from "../shared/constants";
import type { BoundingBox, Size, TranslatedBlock } from "../shared/types";

const OVERLAY_Z_INDEX = "2147483646";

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

export function paintTranslatedBlocks(
  blocks: TranslatedBlock[],
  selectedDocumentRect: BoundingBox,
  sourceImageSize: Size,
): void {
  clearOverlays();

  const root = document.createElement("div");
  root.id = OVERLAY_ROOT_ID;
  root.style.position = "absolute";
  root.style.inset = "0";
  root.style.pointerEvents = "none";
  root.style.zIndex = OVERLAY_Z_INDEX;
  document.documentElement.append(root);

  for (const block of blocks) {
    const rect = mapOcrBoxToDocumentRect(selectedDocumentRect, sourceImageSize, block.bbox);
    root.append(createBlockElement(block.translatedText, rect));
  }
}

export function clearOverlays(): void {
  document.getElementById(OVERLAY_ROOT_ID)?.remove();
}

function createBlockElement(text: string, rect: BoundingBox): HTMLDivElement {
  const element = document.createElement("div");
  element.textContent = text;
  element.style.position = "absolute";
  element.style.left = `${rect.x}px`;
  element.style.top = `${rect.y}px`;
  element.style.width = `${rect.width}px`;
  element.style.minHeight = `${rect.height}px`;
  element.style.boxSizing = "border-box";
  element.style.padding = "3px 5px";
  element.style.borderRadius = "6px";
  element.style.background = "oklch(18% 0.02 250 / 0.86)";
  element.style.border = "1px solid oklch(78% 0.08 190 / 0.22)";
  element.style.color = "oklch(96% 0.01 250)";
  element.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
  element.style.fontSize = `${getReadableFontSize(rect.height)}px`;
  element.style.fontWeight = "560";
  element.style.lineHeight = "1.15";
  element.style.letterSpacing = "0";
  element.style.overflowWrap = "break-word";
  element.style.boxShadow = "0 8px 22px oklch(8% 0.02 250 / 0.22)";
  element.style.backdropFilter = "saturate(1.15)";
  return element;
}

function getReadableFontSize(height: number): number {
  return Math.max(10, Math.min(18, Math.round(height * 0.42)));
}

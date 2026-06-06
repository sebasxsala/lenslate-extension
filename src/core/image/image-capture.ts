import { ImageCaptureError } from "../../shared/errors";
import type { BoundingBox, CapturedArea, SelectionRect } from "../../shared/types";

export function getImageNaturalSize(image: HTMLImageElement): { width: number; height: number } {
  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;

  if (width <= 0 || height <= 0) {
    throw new ImageCaptureError("The image has not finished loading yet.");
  }

  return { width, height };
}

export function isImageLargeEnough(
  image: HTMLImageElement,
  minSize: number,
): boolean {
  const rect = image.getBoundingClientRect();
  return rect.width >= minSize && rect.height >= minSize;
}

export function isImageVisible(image: HTMLImageElement): boolean {
  const rect = image.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    return false;
  }

  const style = window.getComputedStyle(image);
  if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
    return false;
  }

  return true;
}

/** Try drawing the image to canvas. Throws ImageCaptureError on CORS/taint. */
export async function captureImageElement(image: HTMLImageElement): Promise<CapturedArea> {
  const { width, height } = getImageNaturalSize(image);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new ImageCaptureError("Could not create a canvas context.");
  }

  try {
    context.drawImage(image, 0, 0, width, height);
    const dataUrl = canvas.toDataURL("image/png");
    return {
      dataUrl,
      sourceSize: { width, height },
    };
  } catch {
    throw new ImageCaptureError(
      "Could not read the image due to CORS restrictions. Use Translate zone or screen capture (Phase 3).",
    );
  }
}

export function imageToSelectionRect(image: HTMLImageElement): SelectionRect {
  const rect = image.getBoundingClientRect();
  return {
    viewport: {
      x: rect.left,
      y: rect.top,
      width: rect.width,
      height: rect.height,
    },
    document: {
      x: rect.left + window.scrollX,
      y: rect.top + window.scrollY,
      width: rect.width,
      height: rect.height,
    },
    devicePixelRatio: window.devicePixelRatio || 1,
  };
}

export function selectionRectFromDocumentRect(documentRect: BoundingBox): SelectionRect {
  return {
    viewport: {
      x: documentRect.x - window.scrollX,
      y: documentRect.y - window.scrollY,
      width: documentRect.width,
      height: documentRect.height,
    },
    document: documentRect,
    devicePixelRatio: window.devicePixelRatio || 1,
  };
}

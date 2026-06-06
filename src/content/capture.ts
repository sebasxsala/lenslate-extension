import { CAPTURE_SELECTED_AREA } from "../shared/messages";
import type { CapturedArea, ExtensionResponse, SelectionRect } from "../shared/types";
import { sendRuntimeMessage } from "./messaging";

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function getCropRect(selection: SelectionRect): CropRect {
  const ratio = selection.devicePixelRatio;

  return {
    x: Math.round(selection.viewport.x * ratio),
    y: Math.round(selection.viewport.y * ratio),
    width: Math.round(selection.viewport.width * ratio),
    height: Math.round(selection.viewport.height * ratio),
  };
}

export async function captureSelectedArea(selection: SelectionRect): Promise<CapturedArea> {
  const response = await sendRuntimeMessage<ExtensionResponse<string>>({
    type: CAPTURE_SELECTED_AREA,
  });

  if (!response.ok) {
    throw new Error(response.error);
  }

  return cropVisibleTabDataUrl(response.data, getCropRect(selection));
}

async function cropVisibleTabDataUrl(dataUrl: string, crop: CropRect): Promise<CapturedArea> {
  const image = await loadImage(dataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = crop.width;
  canvas.height = crop.height;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Unable to create a canvas context for the selected area.");
  }

  context.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height);

  return {
    dataUrl: canvas.toDataURL("image/png"),
    sourceSize: {
      width: crop.width,
      height: crop.height,
    },
  };
}

function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Unable to load the captured tab image."));
    image.src = dataUrl;
  });
}

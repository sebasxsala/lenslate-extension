import { getReadableFontSize, mapOcrBoxToDocumentRect } from "../core/overlay/layout";
import { OVERLAY_ROOT_ID } from "../shared/constants";
import { getSettings } from "../shared/settings";
import type { BoundingBox, Size, TranslatedBlock } from "../shared/types";

const OVERLAY_DATA_ATTR = "data-lenslate-overlay-for";
const OVERLAY_Z_INDEX = "2147483646";

interface ImageOverlayState {
  root: HTMLDivElement;
  image: HTMLImageElement;
  blocks: TranslatedBlock[];
  sourceSize: Size;
  visible: boolean;
}

interface SelectionOverlayState {
  root: HTMLDivElement;
  blocks: TranslatedBlock[];
  selectedDocumentRect: BoundingBox;
  sourceSize: Size;
  visible: boolean;
}

const overlaysByImage = new WeakMap<HTMLImageElement, ImageOverlayState>();
let selectionOverlayState: SelectionOverlayState | null = null;
let globalOverlaysVisible = true;
let scrollListenerAttached = false;

function ensureScrollListener(): void {
  if (scrollListenerAttached) {
    return;
  }

  const repositionAll = () => {
    for (const state of getAllImageOverlayStates()) {
      repositionOverlay(state);
    }
  };

  window.addEventListener("scroll", repositionAll, true);
  window.addEventListener("resize", repositionAll);
  scrollListenerAttached = true;
}

function getAllImageOverlayStates(): ImageOverlayState[] {
  const states: ImageOverlayState[] = [];
  document.querySelectorAll(`[${OVERLAY_DATA_ATTR}]`).forEach((node) => {
    const imageId = node.getAttribute(OVERLAY_DATA_ATTR);
    if (!imageId) {
      return;
    }

    const image = document.querySelector(`img[data-lenslate-id="${imageId}"]`);
    if (image instanceof HTMLImageElement) {
      const state = overlaysByImage.get(image);
      if (state) {
        states.push(state);
      }
    }
  });
  return states;
}

function ensureImageId(image: HTMLImageElement): string {
  const existing = image.dataset.lenslateId;
  if (existing) {
    return existing;
  }

  const id = `img-${Math.random().toString(36).slice(2, 10)}`;
  image.dataset.lenslateId = id;
  return id;
}

function getImageDocumentRect(image: HTMLImageElement): BoundingBox {
  const rect = image.getBoundingClientRect();
  return {
    x: rect.left + window.scrollX,
    y: rect.top + window.scrollY,
    width: rect.width,
    height: rect.height,
  };
}

function applyVisibility(root: HTMLElement, visible: boolean): void {
  root.style.display = visible && globalOverlaysVisible ? "block" : "none";
}

function repositionOverlay(state: ImageOverlayState): void {
  const documentRect = getImageDocumentRect(state.image);
  state.root.replaceChildren();

  for (const block of state.blocks) {
    const rect = mapOcrBoxToDocumentRect(documentRect, state.sourceSize, block.bbox);
    state.root.append(createBlockElement(block.translatedText, rect));
  }

  applyVisibility(state.root, state.visible);
}

function createBlockElement(text: string, rect: BoundingBox): HTMLDivElement {
  const settings = getSettings();
  const element = document.createElement("div");
  element.textContent = text;
  element.style.position = "absolute";
  element.style.left = `${rect.x}px`;
  element.style.top = `${rect.y}px`;
  element.style.width = `${rect.width}px`;
  element.style.minHeight = `${rect.height}px`;
  element.style.boxSizing = "border-box";
  element.style.padding = "3px 5px";
  element.style.borderRadius = "4px";
  element.style.background = "oklch(98% 0.01 250 / 0.88)";
  element.style.border = "1px solid oklch(85% 0.02 250 / 0.5)";
  element.style.color = "oklch(18% 0.02 250)";
  element.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
  element.style.fontSize = `${getReadableFontSize(rect.height, settings.defaultFontSize)}px`;
  element.style.fontWeight = "560";
  element.style.lineHeight = "1.15";
  element.style.overflowWrap = "break-word";
  element.style.boxShadow = "0 2px 8px oklch(8% 0.02 250 / 0.15)";
  element.style.pointerEvents = "none";
  return element;
}

export function paintImageOverlays(
  image: HTMLImageElement,
  blocks: TranslatedBlock[],
  sourceSize: Size,
): void {
  clearImageOverlay(image);
  ensureScrollListener();

  const imageId = ensureImageId(image);
  const root = document.createElement("div");
  root.setAttribute(OVERLAY_DATA_ATTR, imageId);
  root.style.position = "absolute";
  root.style.inset = "0";
  root.style.pointerEvents = "none";
  root.style.zIndex = OVERLAY_Z_INDEX;
  document.documentElement.append(root);

  const state: ImageOverlayState = {
    root,
    image,
    blocks,
    sourceSize,
    visible: true,
  };

  overlaysByImage.set(image, state);
  repositionOverlay(state);
}

export function paintSelectionOverlays(
  blocks: TranslatedBlock[],
  selectedDocumentRect: BoundingBox,
  sourceSize: Size,
): void {
  clearAllOverlays();

  const root = document.createElement("div");
  root.id = OVERLAY_ROOT_ID;
  root.style.position = "absolute";
  root.style.inset = "0";
  root.style.pointerEvents = "none";
  root.style.zIndex = OVERLAY_Z_INDEX;
  document.documentElement.append(root);

  for (const block of blocks) {
    const rect = mapOcrBoxToDocumentRect(selectedDocumentRect, sourceSize, block.bbox);
    root.append(createBlockElement(block.translatedText, rect));
  }

  selectionOverlayState = {
    root,
    blocks,
    selectedDocumentRect,
    sourceSize,
    visible: true,
  };

  applyVisibility(root, true);
}

export function clearImageOverlay(image: HTMLImageElement): void {
  const state = overlaysByImage.get(image);
  if (state) {
    state.root.remove();
    overlaysByImage.delete(image);
  }
}

export function clearAllOverlays(): void {
  document.querySelectorAll(`[${OVERLAY_DATA_ATTR}]`).forEach((node) => node.remove());
  document.getElementById(OVERLAY_ROOT_ID)?.remove();
  selectionOverlayState = null;
}

export function hasImageOverlay(image: HTMLImageElement): boolean {
  return overlaysByImage.has(image);
}

export function isImageOverlayVisible(image: HTMLImageElement): boolean {
  const state = overlaysByImage.get(image);
  return Boolean(state?.visible && globalOverlaysVisible);
}

export function toggleImageOverlayVisibility(image: HTMLImageElement): boolean {
  const state = overlaysByImage.get(image);
  if (!state) {
    return false;
  }

  state.visible = !state.visible;
  applyVisibility(state.root, state.visible);
  return state.visible && globalOverlaysVisible;
}

export function toggleAllOverlaysVisibility(): boolean {
  globalOverlaysVisible = !globalOverlaysVisible;

  for (const state of getAllImageOverlayStates()) {
    applyVisibility(state.root, state.visible);
  }

  if (selectionOverlayState) {
    applyVisibility(selectionOverlayState.root, selectionOverlayState.visible);
  }

  return globalOverlaysVisible;
}

export function areOverlaysGloballyVisible(): boolean {
  return globalOverlaysVisible;
}

export function hasAnyOverlay(): boolean {
  return getAllImageOverlayStates().length > 0 || selectionOverlayState !== null;
}

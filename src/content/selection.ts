import { SELECTION_LAYER_ID, SELECTION_RECT_ID } from "../shared/constants";
import { SelectionCancelledError } from "../shared/errors";
import type { BoundingBox, Point, SelectionRect } from "../shared/types";

const SELECTION_Z_INDEX = "2147483647";
const MIN_SELECTION_SIZE = 8;

export function selectArea(): Promise<SelectionRect> {
  removeSelectionLayer();

  return new Promise((resolve, reject) => {
    const layer = createSelectionLayer();
    const selectionBox = createSelectionBox();
    layer.append(selectionBox);
    document.documentElement.append(layer);

    let start: Point | null = null;
    let current: Point | null = null;

    const cleanup = () => {
      window.removeEventListener("keydown", onKeyDown);
      layer.removeEventListener("pointerdown", onPointerDown);
      layer.removeEventListener("pointermove", onPointerMove);
      layer.removeEventListener("pointerup", onPointerUp);
      removeSelectionLayer();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        cleanup();
        reject(new SelectionCancelledError());
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      event.preventDefault();
      start = { x: event.clientX, y: event.clientY };
      current = start;
      layer.setPointerCapture(event.pointerId);
      renderSelectionBox(selectionBox, getViewportRect(start, current));
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!start) {
        return;
      }

      current = { x: event.clientX, y: event.clientY };
      renderSelectionBox(selectionBox, getViewportRect(start, current));
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!start || !current) {
        return;
      }

      layer.releasePointerCapture(event.pointerId);
      const viewport = getViewportRect(start, current);
      cleanup();

      if (viewport.width < MIN_SELECTION_SIZE || viewport.height < MIN_SELECTION_SIZE) {
        reject(new Error("Selected area is too small."));
        return;
      }

      resolve({
        viewport,
        document: viewportToDocumentRect(viewport),
        devicePixelRatio: window.devicePixelRatio || 1,
      });
    };

    window.addEventListener("keydown", onKeyDown);
    layer.addEventListener("pointerdown", onPointerDown);
    layer.addEventListener("pointermove", onPointerMove);
    layer.addEventListener("pointerup", onPointerUp);
  });
}

function createSelectionLayer(): HTMLDivElement {
  const layer = document.createElement("div");
  layer.id = SELECTION_LAYER_ID;
  layer.style.position = "fixed";
  layer.style.inset = "0";
  layer.style.zIndex = SELECTION_Z_INDEX;
  layer.style.cursor = "crosshair";
  layer.style.background = "oklch(8% 0.02 250 / 0.18)";
  layer.style.userSelect = "none";
  layer.style.touchAction = "none";
  return layer;
}

function createSelectionBox(): HTMLDivElement {
  const box = document.createElement("div");
  box.id = SELECTION_RECT_ID;
  box.style.position = "fixed";
  box.style.boxSizing = "border-box";
  box.style.border = "1px solid oklch(82% 0.14 185)";
  box.style.borderRadius = "8px";
  box.style.background = "oklch(68% 0.12 185 / 0.14)";
  box.style.boxShadow = "0 0 0 9999px oklch(8% 0.02 250 / 0.28)";
  box.style.pointerEvents = "none";
  return box;
}

function renderSelectionBox(box: HTMLDivElement, rect: BoundingBox): void {
  box.style.left = `${rect.x}px`;
  box.style.top = `${rect.y}px`;
  box.style.width = `${rect.width}px`;
  box.style.height = `${rect.height}px`;
}

function getViewportRect(start: Point, end: Point): BoundingBox {
  const x = Math.min(start.x, end.x);
  const y = Math.min(start.y, end.y);

  return {
    x,
    y,
    width: Math.abs(end.x - start.x),
    height: Math.abs(end.y - start.y),
  };
}

function viewportToDocumentRect(rect: BoundingBox): BoundingBox {
  return {
    x: rect.x + window.scrollX,
    y: rect.y + window.scrollY,
    width: rect.width,
    height: rect.height,
  };
}

function removeSelectionLayer(): void {
  document.getElementById(SELECTION_LAYER_ID)?.remove();
}

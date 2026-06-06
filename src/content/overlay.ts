import { clearAllOverlays as clearAll } from "./overlay-manager";

export { mapOcrBoxToDocumentRect } from "../core/overlay/layout";
export {
  clearAllOverlays,
  clearImageOverlay,
  paintImageOverlays,
  paintSelectionOverlays,
} from "./overlay-manager";

/** @deprecated Use clearAllOverlays */
export function clearOverlays(): void {
  clearAll();
}

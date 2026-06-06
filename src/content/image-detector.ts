import { isImageLargeEnough, isImageVisible } from "../core/image/image-capture";
import { logDebug } from "../shared/logger";
import { getSettings } from "../shared/settings";

const OBSERVER_DEBOUNCE_MS = 200;

export type ImageHoverHandler = (image: HTMLImageElement, event: MouseEvent) => void;
export type ImageLeaveHandler = (image: HTMLImageElement, event: MouseEvent) => void;

interface ImageDetectorOptions {
  onHover: ImageHoverHandler;
  onLeave: ImageLeaveHandler;
}

export class ImageDetector {
  private readonly attached = new WeakSet<HTMLImageElement>();
  private observer: MutationObserver | null = null;
  private debounceTimer: number | null = null;
  private currentImage: HTMLImageElement | null = null;

  constructor(private readonly options: ImageDetectorOptions) {}

  start(): void {
    this.scanAndAttach();
    this.observer = new MutationObserver(() => this.scheduleScan());
    this.observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src", "srcset"],
    });
  }

  stop(): void {
    this.observer?.disconnect();
    this.observer = null;
    if (this.debounceTimer) {
      window.clearTimeout(this.debounceTimer);
    }
  }

  private scheduleScan(): void {
    if (this.debounceTimer) {
      window.clearTimeout(this.debounceTimer);
    }

    this.debounceTimer = window.setTimeout(() => {
      this.scanAndAttach();
    }, OBSERVER_DEBOUNCE_MS);
  }

  private scanAndAttach(): void {
    if (!getSettings().hoverToolbarEnabled) {
      return;
    }

    const images = document.querySelectorAll("img");
    for (const node of images) {
      if (!(node instanceof HTMLImageElement)) {
        continue;
      }

      if (this.attached.has(node)) {
        continue;
      }

      if (!this.isQualifyingImage(node)) {
        continue;
      }

      this.attachListeners(node);
      this.attached.add(node);
      logDebug("image-detector", "Attached hover listeners", { src: node.currentSrc || node.src });
    }
  }

  private isQualifyingImage(image: HTMLImageElement): boolean {
    const { minImageSize } = getSettings();
    return isImageVisible(image) && isImageLargeEnough(image, minImageSize);
  }

  private attachListeners(image: HTMLImageElement): void {
    image.addEventListener("mouseenter", (event) => {
      if (!getSettings().hoverToolbarEnabled || !this.isQualifyingImage(image)) {
        return;
      }

      this.currentImage = image;
      this.options.onHover(image, event);
    });

    image.addEventListener("mouseleave", (event) => {
      if (this.currentImage === image) {
        this.currentImage = null;
      }
      this.options.onLeave(image, event);
    });
  }
}

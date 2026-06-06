import { EXTENSION_NAME } from "../shared/constants";
import {
  hasImageOverlay,
  isImageOverlayVisible,
} from "./overlay-manager";

const TOOLBAR_ID = "lenslate-hover-toolbar";
const DROPDOWN_ID = "lenslate-hover-dropdown";
const TOOLBAR_Z_INDEX = "2147483647";
const TRIGGER_SIZE = 36;

export interface HoverToolbarActions {
  onTranslateImage: (image: HTMLImageElement) => void;
  onToggleOverlay: (image: HTMLImageElement) => void;
  onClearOverlay: (image: HTMLImageElement) => void;
  onClearAllOverlays: () => void;
}

interface MenuItem {
  id: string;
  label: string;
  description?: string;
  enabled: boolean;
  phase?: string;
  action?: (image: HTMLImageElement) => void;
}

export class HoverToolbar {
  private root: HTMLDivElement | null = null;
  private trigger: HTMLButtonElement | null = null;
  private dropdown: HTMLDivElement | null = null;
  private activeImage: HTMLImageElement | null = null;
  private hideTimer: number | null = null;
  private menuOpen = false;
  private outsideClickListener: ((event: MouseEvent) => void) | null = null;
  private escapeListener: ((event: KeyboardEvent) => void) | null = null;

  constructor(private readonly actions: HoverToolbarActions) {}

  show(image: HTMLImageElement): void {
    if (this.hideTimer) {
      window.clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }

    this.activeImage = image;
    const root = this.ensureElement();
    this.positionNearImage(root, image);
    root.style.display = "block";
  }

  scheduleHide(): void {
    if (this.menuOpen) {
      return;
    }

    if (this.hideTimer) {
      window.clearTimeout(this.hideTimer);
    }

    this.hideTimer = window.setTimeout(() => {
      this.hide();
    }, 320);
  }

  hide(): void {
    this.closeDropdown();
    if (this.root) {
      this.root.style.display = "none";
    }
    this.activeImage = null;
  }

  reposition(): void {
    if (!this.root || !this.activeImage || this.root.style.display === "none") {
      return;
    }

    this.positionNearImage(this.root, this.activeImage);
  }

  private ensureElement(): HTMLDivElement {
    if (this.root) {
      return this.root;
    }

    const root = document.createElement("div");
    root.id = TOOLBAR_ID;
    root.style.position = "fixed";
    root.style.display = "none";
    root.style.zIndex = TOOLBAR_Z_INDEX;
    root.style.width = `${TRIGGER_SIZE}px`;
    root.style.height = `${TRIGGER_SIZE}px`;

    const trigger = this.createTriggerButton();
    const dropdown = this.createDropdownShell();

    root.append(trigger, dropdown);

    root.addEventListener("mouseenter", () => {
      if (this.hideTimer) {
        window.clearTimeout(this.hideTimer);
        this.hideTimer = null;
      }
    });

    root.addEventListener("mouseleave", () => {
      if (!this.menuOpen) {
        this.scheduleHide();
      }
    });

    document.documentElement.append(root);
    this.root = root;
    this.trigger = trigger;
    this.dropdown = dropdown;
    return root;
  }

  private createTriggerButton(): HTMLButtonElement {
    const button = document.createElement("button");
    button.type = "button";
    button.title = EXTENSION_NAME;
    button.setAttribute("aria-label", `${EXTENSION_NAME} — open menu`);
    button.setAttribute("aria-haspopup", "menu");
    button.setAttribute("aria-expanded", "false");
    button.style.display = "grid";
    button.style.placeItems = "center";
    button.style.width = `${TRIGGER_SIZE}px`;
    button.style.height = `${TRIGGER_SIZE}px`;
    button.style.padding = "0";
    button.style.border = "1px solid oklch(68% 0.025 85 / 0.22)";
    button.style.borderRadius = "11px";
    button.style.background = "oklch(11.5% 0.007 170 / 0.94)";
    button.style.boxShadow =
      "inset 0 1px 0 oklch(96% 0.004 95 / 0.1), 0 10px 24px oklch(2% 0.004 170 / 0.45)";
    button.style.cursor = "pointer";
    button.style.overflow = "hidden";
    button.style.backdropFilter = "blur(10px)";
    button.style.transition = "transform 140ms ease, box-shadow 140ms ease";

    const logo = document.createElement("img");
    logo.alt = "";
    logo.width = 22;
    logo.height = 22;
    logo.style.display = "block";
    logo.style.pointerEvents = "none";
    logo.src = chrome.runtime.getURL("icons/icon-48.png");
    button.append(logo);

    button.addEventListener("mouseenter", () => {
      button.style.transform = "scale(1.04)";
    });

    button.addEventListener("mouseleave", () => {
      button.style.transform = "scale(1)";
    });

    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.toggleDropdown();
    });

    this.trigger = button;
    return button;
  }

  private createDropdownShell(): HTMLDivElement {
    const dropdown = document.createElement("div");
    dropdown.id = DROPDOWN_ID;
    dropdown.setAttribute("role", "menu");
    dropdown.style.position = "absolute";
    dropdown.style.top = `calc(100% + 6px)`;
    dropdown.style.right = "0";
    dropdown.style.minWidth = "210px";
    dropdown.style.display = "none";
    dropdown.style.flexDirection = "column";
    dropdown.style.gap = "2px";
    dropdown.style.padding = "6px";
    dropdown.style.borderRadius = "12px";
    dropdown.style.background = "oklch(12% 0.008 170 / 0.97)";
    dropdown.style.border = "1px solid oklch(62% 0.02 85 / 0.22)";
    dropdown.style.boxShadow = "0 16px 40px oklch(4% 0.01 170 / 0.55)";
    dropdown.style.backdropFilter = "blur(12px)";

    this.dropdown = dropdown;
    return dropdown;
  }

  private renderDropdownItems(): void {
    if (!this.dropdown || !this.activeImage) {
      return;
    }

    this.dropdown.replaceChildren();
    for (const item of this.getMenuItems(this.activeImage)) {
      this.dropdown.append(this.createMenuItem(item));
    }
  }

  private getMenuItems(image: HTMLImageElement): MenuItem[] {
    const hasOverlay = hasImageOverlay(image);
    const overlayVisible = isImageOverlayVisible(image);

    return [
      {
        id: "translate-image",
        label: "Translate image",
        description: "OCR and translate the full image",
        enabled: true,
        action: (target) => this.actions.onTranslateImage(target),
      },
      {
        id: "translate-zone",
        label: "Translate zone",
        description: "Select a rectangle",
        enabled: false,
        phase: "Phase 3",
      },
      {
        id: "toggle-overlay",
        label: overlayVisible ? "Hide translation" : "Show translation",
        description: hasOverlay ? "Toggle this image only" : "Translate the image first",
        enabled: hasOverlay,
        action: (target) => this.actions.onToggleOverlay(target),
      },
      {
        id: "edit-overlay",
        label: "Edit translation",
        description: "Adjust text and style",
        enabled: false,
        phase: "Phase 3",
      },
      {
        id: "reprocess",
        label: "Reprocess",
        description: "Run OCR again",
        enabled: false,
        phase: "Phase 3",
      },
      {
        id: "clear-overlay",
        label: "Clear this image",
        description: "Remove the translation from this image",
        enabled: hasOverlay,
        action: (target) => this.actions.onClearOverlay(target),
      },
      {
        id: "clear-all-overlays",
        label: "Clear entire page",
        description: "Remove all overlays",
        enabled: true,
        action: () => this.actions.onClearAllOverlays(),
      },
    ];
  }

  private createMenuItem(item: MenuItem): HTMLButtonElement {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("role", "menuitem");
    button.disabled = !item.enabled;
    button.style.display = "grid";
    button.style.gridTemplateColumns = "1fr auto";
    button.style.alignItems = "start";
    button.style.gap = "8px";
    button.style.width = "100%";
    button.style.padding = "8px 10px";
    button.style.border = "0";
    button.style.borderRadius = "8px";
    button.style.textAlign = "left";
    button.style.cursor = item.enabled ? "pointer" : "not-allowed";
    button.style.background = "transparent";
    button.style.opacity = item.enabled ? "1" : "0.55";

    const textWrap = document.createElement("span");
    textWrap.style.display = "grid";
    textWrap.style.gap = "1px";

    const label = document.createElement("span");
    label.textContent = item.label;
    label.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
    label.style.fontSize = "12px";
    label.style.fontWeight = "650";
    label.style.color = "oklch(96% 0.01 250)";
    label.style.lineHeight = "1.2";

    const description = document.createElement("span");
    description.textContent = item.description ?? "";
    description.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
    description.style.fontSize = "10px";
    description.style.color = "oklch(68% 0.02 250)";
    description.style.lineHeight = "1.3";

    textWrap.append(label, description);
    button.append(textWrap);

    if (item.phase) {
      const badge = document.createElement("span");
      badge.textContent = item.phase;
      badge.style.padding = "2px 6px";
      badge.style.borderRadius = "999px";
      badge.style.background = "oklch(22% 0.02 250)";
      badge.style.color = "oklch(72% 0.02 250)";
      badge.style.fontSize = "9px";
      badge.style.fontWeight = "600";
      badge.style.whiteSpace = "nowrap";
      button.append(badge);
    }

    if (item.enabled) {
      button.addEventListener("mouseenter", () => {
        button.style.background = "oklch(20% 0.02 250)";
      });
      button.addEventListener("mouseleave", () => {
        button.style.background = "transparent";
      });

      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!this.activeImage && item.id !== "clear-all-overlays") {
          return;
        }

        if (item.id === "clear-all-overlays") {
          item.action?.(this.activeImage!);
        } else if (this.activeImage) {
          item.action?.(this.activeImage);
        }

        this.closeDropdown();
        this.scheduleHide();
      });
    }

    return button;
  }

  private toggleDropdown(): void {
    if (this.menuOpen) {
      this.closeDropdown();
      return;
    }

    this.openDropdown();
  }

  private openDropdown(): void {
    if (!this.dropdown || !this.trigger || !this.root) {
      return;
    }

    this.renderDropdownItems();
    this.menuOpen = true;
    this.dropdown.style.display = "flex";
    this.positionDropdown();
    this.trigger.setAttribute("aria-expanded", "true");
    this.trigger.style.boxShadow =
      "inset 0 1px 0 oklch(96% 0.004 95 / 0.14), 0 0 0 2px oklch(66% 0.145 37 / 0.55), 0 12px 28px oklch(2% 0.004 170 / 0.5)";

    this.outsideClickListener = (event: MouseEvent) => {
      if (!this.root?.contains(event.target as Node)) {
        this.closeDropdown();
        this.scheduleHide();
      }
    };

    this.escapeListener = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        this.closeDropdown();
      }
    };

    window.addEventListener("mousedown", this.outsideClickListener, true);
    window.addEventListener("keydown", this.escapeListener, true);
  }

  private closeDropdown(): void {
    if (!this.menuOpen) {
      return;
    }

    this.menuOpen = false;

    if (this.dropdown) {
      this.dropdown.style.display = "none";
    }

    if (this.trigger) {
      this.trigger.setAttribute("aria-expanded", "false");
      this.trigger.style.boxShadow =
        "inset 0 1px 0 oklch(96% 0.004 95 / 0.1), 0 10px 24px oklch(2% 0.004 170 / 0.45)";
    }

    if (this.outsideClickListener) {
      window.removeEventListener("mousedown", this.outsideClickListener, true);
      this.outsideClickListener = null;
    }

    if (this.escapeListener) {
      window.removeEventListener("keydown", this.escapeListener, true);
      this.escapeListener = null;
    }
  }

  private positionNearImage(root: HTMLDivElement, image: HTMLImageElement): void {
    const rect = image.getBoundingClientRect();
    const margin = 8;
    const left = Math.min(
      Math.max(margin, rect.right - TRIGGER_SIZE - margin),
      window.innerWidth - TRIGGER_SIZE - margin,
    );
    const top = Math.max(margin, rect.top + margin);

    root.style.left = `${left}px`;
    root.style.top = `${top}px`;

    if (this.menuOpen) {
      this.positionDropdown();
    }
  }

  private positionDropdown(): void {
    if (!this.dropdown || !this.root) {
      return;
    }

    const rootRect = this.root.getBoundingClientRect();
    const dropdownHeight = this.dropdown.offsetHeight || 300;
    const spaceBelow = window.innerHeight - rootRect.bottom;
    const opensUpward = spaceBelow < dropdownHeight + 12;

    if (opensUpward) {
      this.dropdown.style.top = "auto";
      this.dropdown.style.bottom = `calc(100% + 6px)`;
    } else {
      this.dropdown.style.bottom = "auto";
      this.dropdown.style.top = `calc(100% + 6px)`;
    }
  }
}

const TOAST_ID = "lenslate-status-toast";
const TOAST_Z_INDEX = "2147483645";

export function showStatus(message: string, durationMs = 4000): void {
  let toast = document.getElementById(TOAST_ID) as HTMLDivElement | null;

  if (!toast) {
    toast = document.createElement("div");
    toast.id = TOAST_ID;
    toast.style.position = "fixed";
    toast.style.bottom = "20px";
    toast.style.left = "50%";
    toast.style.transform = "translateX(-50%)";
    toast.style.zIndex = TOAST_Z_INDEX;
    toast.style.maxWidth = "min(420px, calc(100vw - 32px))";
    toast.style.padding = "10px 14px";
    toast.style.borderRadius = "10px";
    toast.style.background = "oklch(16% 0.02 250 / 0.94)";
    toast.style.border = "1px solid oklch(72% 0.08 190 / 0.28)";
    toast.style.color = "oklch(96% 0.01 250)";
    toast.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
    toast.style.fontSize = "13px";
    toast.style.lineHeight = "1.4";
    toast.style.boxShadow = "0 12px 32px oklch(8% 0.02 250 / 0.35)";
    toast.style.pointerEvents = "none";
    document.documentElement.append(toast);
  }

  toast.textContent = message;
  toast.style.opacity = "1";

  const existingTimeout = Number(toast.dataset.hideTimeout ?? 0);
  if (existingTimeout) {
    window.clearTimeout(existingTimeout);
  }

  toast.dataset.hideTimeout = String(
    window.setTimeout(() => {
      toast!.style.opacity = "0";
    }, durationMs),
  );
}

export function hideStatus(): void {
  document.getElementById(TOAST_ID)?.remove();
}

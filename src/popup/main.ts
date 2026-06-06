import "./styles.css";
import { CLEAR_OVERLAYS, START_SELECTION, TOGGLE_OVERLAYS } from "../shared/messages";
import type { ExtensionMessage, ExtensionResponse } from "../shared/types";
import {
  EXTENSION_RUNTIME_UNAVAILABLE_MESSAGE,
  getPopupErrorMessage,
  hasPopupTabsApi,
} from "./runtime";

const startButton = getElement<HTMLButtonElement>("start-selection");
const toggleButton = getElement<HTMLButtonElement>("toggle-overlays");
const clearButton = getElement<HTMLButtonElement>("clear-overlays");
const optionsButton = getElement<HTMLButtonElement>("open-options");
const statusElement = getElement<HTMLParagraphElement>("status");

if (!hasPopupTabsApi(globalThis.chrome)) {
  setStatus(EXTENSION_RUNTIME_UNAVAILABLE_MESSAGE);
}

startButton.addEventListener("click", () => {
  void withBusyState(startButton, "Select an area on the page.", async () => {
    await sendMessageToActiveTab({ type: START_SELECTION });
    setStatus("Selection started.");
    closePopupAfterSelectionStarts();
  });
});

toggleButton.addEventListener("click", () => {
  void withBusyState(toggleButton, "Toggling overlays.", async () => {
    const response = await sendMessageToActiveTab<{ visible: boolean }>({ type: TOGGLE_OVERLAYS });
    setStatus(response.visible ? "Overlays visible." : "Overlays hidden.");
  });
});

clearButton.addEventListener("click", () => {
  void withBusyState(clearButton, "Clearing overlays.", async () => {
    await sendMessageToActiveTab({ type: CLEAR_OVERLAYS });
    setStatus("Overlays cleared.");
  });
});

optionsButton.addEventListener("click", () => {
  if (hasPopupTabsApi(globalThis.chrome)) {
    void globalThis.chrome.runtime.openOptionsPage();
    window.close();
  }
});

async function sendMessageToActiveTab<T = null>(
  message: ExtensionMessage,
): Promise<T> {
  if (!hasPopupTabsApi(globalThis.chrome)) {
    throw new Error(EXTENSION_RUNTIME_UNAVAILABLE_MESSAGE);
  }

  const [tab] = await globalThis.chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab?.id) {
    throw new Error("No active tab found.");
  }

  const response = (await globalThis.chrome.tabs.sendMessage(tab.id, message)) as ExtensionResponse<T>;
  if (!response.ok) {
    throw new Error(response.error);
  }

  return response.data;
}

async function withBusyState(
  button: HTMLButtonElement,
  status: string,
  action: () => Promise<void>,
): Promise<void> {
  setButtonsDisabled(true);
  button.dataset.loading = "true";
  setStatus(status);

  try {
    await action();
  } catch (error) {
    setStatus(getPopupErrorMessage(error));
  } finally {
    delete button.dataset.loading;
    setButtonsDisabled(false);
  }
}

function setButtonsDisabled(disabled: boolean): void {
  startButton.disabled = disabled;
  toggleButton.disabled = disabled;
  clearButton.disabled = disabled;
  optionsButton.disabled = disabled;
}

function setStatus(message: string): void {
  statusElement.textContent = message;
}

function closePopupAfterSelectionStarts(): void {
  if (hasPopupTabsApi(globalThis.chrome)) {
    window.setTimeout(() => window.close(), 120);
  }
}

function getElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Missing popup element: ${id}`);
  }

  return element as T;
}

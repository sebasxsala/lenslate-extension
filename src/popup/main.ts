import "./styles.css";
import { CLEAR_OVERLAYS, START_SELECTION } from "../shared/messages";
import type { ExtensionMessage, ExtensionResponse } from "../shared/types";
import { EXTENSION_RUNTIME_UNAVAILABLE_MESSAGE, hasPopupTabsApi } from "./runtime";

const startButton = getElement<HTMLButtonElement>("start-selection");
const clearButton = getElement<HTMLButtonElement>("clear-overlays");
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

clearButton.addEventListener("click", () => {
  void withBusyState(clearButton, "Clearing overlays.", async () => {
    await sendMessageToActiveTab({ type: CLEAR_OVERLAYS });
    setStatus("Overlays cleared.");
  });
});

async function sendMessageToActiveTab(message: ExtensionMessage): Promise<void> {
  if (!hasPopupTabsApi(globalThis.chrome)) {
    throw new Error(EXTENSION_RUNTIME_UNAVAILABLE_MESSAGE);
  }

  const [tab] = await globalThis.chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab?.id) {
    throw new Error("No active tab found.");
  }

  const response = (await globalThis.chrome.tabs.sendMessage(tab.id, message)) as ExtensionResponse;
  if (!response.ok) {
    throw new Error(response.error);
  }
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
    setStatus(error instanceof Error ? error.message : "Lenslate failed unexpectedly.");
  } finally {
    delete button.dataset.loading;
    setButtonsDisabled(false);
  }
}

function setButtonsDisabled(disabled: boolean): void {
  startButton.disabled = disabled;
  clearButton.disabled = disabled;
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

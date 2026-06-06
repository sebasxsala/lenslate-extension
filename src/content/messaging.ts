import type { ExtensionMessage } from "../shared/types";

export function sendRuntimeMessage<TResponse>(message: ExtensionMessage): Promise<TResponse> {
  return chrome.runtime.sendMessage(message) as Promise<TResponse>;
}

export function sendTabMessage<TResponse>(
  tabId: number,
  message: ExtensionMessage,
): Promise<TResponse> {
  return chrome.tabs.sendMessage(tabId, message) as Promise<TResponse>;
}

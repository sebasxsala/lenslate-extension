import { getSettings } from "./settings";

export function logDebug(scope: string, message: string, data?: unknown): void {
  if (!getSettings().debug) {
    return;
  }

  if (data !== undefined) {
    console.debug(`[Lenslate:${scope}]`, message, data);
  } else {
    console.debug(`[Lenslate:${scope}]`, message);
  }
}

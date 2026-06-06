import {
  CLEAR_TRANSLATION_CACHE,
  GET_TRANSLATION_CACHE,
  SET_TRANSLATION_CACHE,
} from "../../shared/messages";
import type { ExtensionResponse } from "../../shared/types";
import type { CachedTranslationRecord } from "./types";

export async function getTranslationCache(
  key: string,
): Promise<CachedTranslationRecord | null> {
  const response = await chrome.runtime.sendMessage({
    type: GET_TRANSLATION_CACHE,
    key,
  });

  return parseCacheResponse(response);
}

export async function setTranslationCache(
  record: CachedTranslationRecord,
): Promise<void> {
  const response = await chrome.runtime.sendMessage({
    type: SET_TRANSLATION_CACHE,
    record,
  });

  if (!isOkResponse(response)) {
    throw new Error(response.error);
  }
}

export async function clearTranslationCache(): Promise<number> {
  const response = (await chrome.runtime.sendMessage({
    type: CLEAR_TRANSLATION_CACHE,
  })) as ExtensionResponse<{ cleared: boolean; previousCount: number }>;

  if (!isOkResponse(response)) {
    throw new Error(response.error);
  }

  return response.data.previousCount;
}

function parseCacheResponse(
  response: ExtensionResponse<CachedTranslationRecord | null>,
): CachedTranslationRecord | null {
  if (!isOkResponse(response)) {
    throw new Error(response.error);
  }

  return response.data;
}

function isOkResponse<T>(
  response: ExtensionResponse<T>,
): response is { ok: true; data: T } {
  return response.ok === true;
}

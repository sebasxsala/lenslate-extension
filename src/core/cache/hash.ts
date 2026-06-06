import type { CacheKeyInput } from "./types";

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function sampleImageData(dataUrl: string): string {
  if (dataUrl.length <= 4096) {
    return dataUrl;
  }

  return `${dataUrl.slice(0, 2048)}|${dataUrl.slice(-2048)}`;
}

export async function buildCacheKey(
  input: CacheKeyInput,
  imageDataUrl?: string,
): Promise<string> {
  const parts = [
    input.imageSrc,
    String(input.width),
    String(input.height),
    input.targetLanguage,
    input.sourceLanguage,
    input.ocrLanguage,
    input.overlayMode,
  ];

  if (imageDataUrl) {
    parts.push(sampleImageData(imageDataUrl));
  }

  const encoded = new TextEncoder().encode(parts.join("|"));
  const digest = await crypto.subtle.digest("SHA-256", encoded);
  return bytesToHex(new Uint8Array(digest));
}

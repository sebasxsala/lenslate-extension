import { describe, expect, it } from "vitest";
import { buildCacheKey } from "./hash";

const baseInput = {
  imageSrc: "https://example.com/manga.png",
  width: 800,
  height: 1200,
  targetLanguage: "es",
  sourceLanguage: "auto" as const,
  ocrLanguage: "eng",
  overlayMode: "simple" as const,
};

describe("buildCacheKey", () => {
  it("returns a stable hex hash for the same input", async () => {
    const first = await buildCacheKey(baseInput, "data:image/png;base64,abc");
    const second = await buildCacheKey(baseInput, "data:image/png;base64,abc");

    expect(first).toBe(second);
    expect(first).toMatch(/^[a-f0-9]{64}$/);
  });

  it("changes when target language or image content changes", async () => {
    const original = await buildCacheKey(baseInput, "data:image/png;base64,abc");
    const otherLanguage = await buildCacheKey(
      { ...baseInput, targetLanguage: "en" },
      "data:image/png;base64,abc",
    );
    const otherImage = await buildCacheKey(baseInput, "data:image/png;base64,xyz");

    expect(otherLanguage).not.toBe(original);
    expect(otherImage).not.toBe(original);
  });
});

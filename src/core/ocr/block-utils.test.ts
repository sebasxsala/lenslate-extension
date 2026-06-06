import { describe, expect, it } from "vitest";
import { filterOcrBlocks, mergeNearbyBlocks } from "./block-utils";
import type { OcrBlock } from "../../shared/types";

function block(partial: Partial<OcrBlock> & Pick<OcrBlock, "text" | "bbox">): OcrBlock {
  return {
    id: partial.id ?? "b1",
    confidence: partial.confidence ?? 90,
    ...partial,
  };
}

describe("filterOcrBlocks", () => {
  it("removes empty and low-confidence blocks", () => {
    const filtered = filterOcrBlocks([
      block({ text: "  ", bbox: { x: 0, y: 0, width: 10, height: 10 } }),
      block({ text: "Hi", confidence: 10, bbox: { x: 0, y: 0, width: 10, height: 10 } }),
      block({ text: "OK", bbox: { x: 0, y: 0, width: 10, height: 10 } }),
    ]);

    expect(filtered).toHaveLength(1);
    expect(filtered[0]?.text).toBe("OK");
  });
});

describe("mergeNearbyBlocks", () => {
  it("merges blocks on the same line when horizontally close", () => {
    const merged = mergeNearbyBlocks([
      block({ id: "a", text: "Hello", bbox: { x: 0, y: 10, width: 40, height: 20 } }),
      block({ id: "b", text: "world", bbox: { x: 44, y: 12, width: 40, height: 20 } }),
    ]);

    expect(merged).toHaveLength(1);
    expect(merged[0]?.text).toBe("Hello world");
  });
});

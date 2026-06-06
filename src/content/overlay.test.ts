import { describe, expect, it } from "vitest";
import { mapOcrBoxToDocumentRect } from "./overlay";

describe("mapOcrBoxToDocumentRect", () => {
  it("scales OCR crop pixels onto the selected document rectangle", () => {
    const rect = mapOcrBoxToDocumentRect(
      { x: 100, y: 220, width: 300, height: 150 },
      { width: 600, height: 300 },
      { x: 60, y: 30, width: 120, height: 40 },
    );

    expect(rect).toEqual({
      x: 130,
      y: 235,
      width: 60,
      height: 20,
    });
  });
});

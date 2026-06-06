import { describe, expect, it } from "vitest";
import { getCropRect } from "./capture";

describe("getCropRect", () => {
  it("converts viewport CSS coordinates to screenshot pixels with device pixel ratio", () => {
    const crop = getCropRect({
      viewport: { x: 20, y: 40, width: 200, height: 100 },
      document: { x: 20, y: 540, width: 200, height: 100 },
      devicePixelRatio: 2,
    });

    expect(crop).toEqual({
      x: 40,
      y: 80,
      width: 400,
      height: 200,
    });
  });
});

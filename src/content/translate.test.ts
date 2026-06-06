import { describe, expect, it } from "vitest";
import { translateText } from "./translate";

describe("translateText", () => {
  it("prefixes text with the selected target language for the MVP mock", async () => {
    await expect(translateText("Hello world", "es")).resolves.toBe("[ES] Hello world");
  });
});

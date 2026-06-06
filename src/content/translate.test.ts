import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { chromeTranslatorEngine } from "../core/translate/chrome-translator-engine";
import type { TranslatorEngine } from "../core/translate/types";
import { setTranslationEngine, translateText } from "./translate";

class MockTranslatorEngine implements TranslatorEngine {
  async isAvailable(): Promise<boolean> {
    return true;
  }

  async translate(text: string, options: { targetLanguage: string }): Promise<string> {
    return `[${options.targetLanguage.toUpperCase()}] ${text}`;
  }
}

describe("translateText", () => {
  beforeEach(() => {
    setTranslationEngine(new MockTranslatorEngine());
  });

  afterEach(() => {
    setTranslationEngine(chromeTranslatorEngine);
  });

  it("delegates to the configured translation engine", async () => {
    await expect(translateText("Hello world", "es")).resolves.toBe("[ES] Hello world");
  });
});

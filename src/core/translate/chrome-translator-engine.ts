import { TranslatorUnavailableError } from "../../shared/errors";
import { logDebug } from "../../shared/logger";
import type { LanguageCode } from "../../shared/types";
import type { TranslateOptions, TranslatorEngine } from "./types";

type TranslatorAvailability = "available" | "downloadable" | "unavailable";

interface ChromeTranslator {
  translate(text: string): Promise<string>;
  destroy?(): void;
}

interface ChromeTranslatorConstructor {
  create(options: {
    sourceLanguage: string;
    targetLanguage: string;
    monitor?: (monitor: EventTarget) => void;
  }): Promise<ChromeTranslator>;
  availability?(options: {
    sourceLanguage: string;
    targetLanguage: string;
  }): Promise<TranslatorAvailability>;
}

declare global {
  interface Window {
    Translator?: ChromeTranslatorConstructor;
  }
}

const TRANSLATOR_CACHE = new Map<string, ChromeTranslator>();

function getTranslatorKey(sourceLanguage: string, targetLanguage: string): string {
  return `${sourceLanguage}:${targetLanguage}`;
}

export class ChromeTranslatorEngine implements TranslatorEngine {
  async isAvailable(): Promise<boolean> {
    return typeof window.Translator?.create === "function";
  }

  async translate(text: string, options: TranslateOptions): Promise<string> {
    const trimmed = text.trim();
    if (!trimmed) {
      return "";
    }

    if (!(await this.isAvailable())) {
      throw new TranslatorUnavailableError();
    }

    const sourceLanguage = options.sourceLanguage ?? "en";
    const targetLanguage = options.targetLanguage;
    const translator = await this.getOrCreateTranslator(sourceLanguage, targetLanguage);

    logDebug("translate", "Translating block", { sourceLanguage, targetLanguage, length: trimmed.length });
    return translator.translate(trimmed);
  }

  private async getOrCreateTranslator(
    sourceLanguage: LanguageCode,
    targetLanguage: LanguageCode,
  ): Promise<ChromeTranslator> {
    const key = getTranslatorKey(sourceLanguage, targetLanguage);
    const cached = TRANSLATOR_CACHE.get(key);
    if (cached) {
      return cached;
    }

    const TranslatorCtor = window.Translator;
    if (!TranslatorCtor) {
      throw new TranslatorUnavailableError();
    }

    if (TranslatorCtor.availability) {
      const availability = await TranslatorCtor.availability({ sourceLanguage, targetLanguage });
      if (availability === "unavailable") {
        throw new TranslatorUnavailableError();
      }
    }

    const translator = await TranslatorCtor.create({
      sourceLanguage,
      targetLanguage,
      monitor(monitor) {
        monitor.addEventListener("downloadprogress", (event) => {
          const progress = event as ProgressEvent;
          logDebug("translate", "Downloading language pack", {
            loaded: progress.loaded,
            total: progress.total,
          });
        });
      },
    });

    TRANSLATOR_CACHE.set(key, translator);
    return translator;
  }
}

export const chromeTranslatorEngine = new ChromeTranslatorEngine();

# Lenslate

**Translate text inside images on the web — 100% local and free.**

Lenslate is a Chrome extension (Manifest V3) built for manga, manhwa, screenshots, memes, and any image with text. It detects images on the page, extracts text with local OCR, and overlays the translation on top of the original — without sending data to our servers or charging per use.

---

## What it is and how it works

Lenslate runs **entirely in your browser**:

1. **Local OCR** with [Tesseract.js](https://tesseract.projectnaptha.com/) — reads image text on your machine.
2. **Local translation** with the experimental [Chrome Translator API](https://developer.chrome.com/docs/ai/translator-api) — Chrome on-device models, no OpenAI/Gemini/Claude APIs or Google Translate scraping.
3. **Overlays** — HTML layers on top of the image with translated text, without modifying the original image.
4. **Local cache** (IndexedDB) — if you already translated an image, the second time is instant.

No backend, login, accounts, credits, or payments. That is what makes it **free**: your PC bears all the compute cost.

### Limitations of being 100% local

| Aspect | What to expect |
|--------|----------------|
| **Translation quality** | Depends on Chrome's local model. It does not compete with GPT-4 or cloud services. It will improve as Chrome and on-device models evolve. |
| **OCR** | Tesseract is good but not perfect. Highly stylized, blurry, or unusual fonts may fail. |
| **Performance** | OCR is heavy. The first translation of a large image can take several seconds. |
| **Compatibility** | Chrome Translator API only on **Chrome desktop** with experimental flags. Without the API, Lenslate warns you and does not fall back to external services. |
| **CORS** | Cross-origin images sometimes cannot be read directly; tab capture is used as a fallback. |
| **Privacy** | Nothing leaves your machine (except what Chrome does internally with its local models). |

In short: **free and private in exchange for moderate quality and speed**. As lighter, better local models appear, Lenslate can adopt them without changing its business model.

---

## Quick start

### Install

```sh
pnpm install
pnpm run build
```

In `chrome://extensions` → Developer mode → **Load unpacked** → `dist` folder.

> **Important:** after every code change, run `pnpm run build` and click **Reload** on the extension. Reloading the extension alone without rebuilding leaves the service worker stale.

### Chrome Translator API

On Chrome desktop, enable:

- `chrome://flags/#translation-api`
- `chrome://flags/#optimization-guide-on-device-model`

Restart the browser.

### Translate an image (hover)

1. Hover over a large image (≥150×150 px by default).
2. Click the **logo** → menu → **Translate image**.
3. Wait for OCR + translation. Overlays appear on the image.

### Translate an area (popup)

1. Click the Lenslate icon → **Translate selected area**.
2. Draw a rectangle on the page.

### Shortcuts and options

| Action | How |
|--------|-----|
| Hide/show all translations | Press **H** on the page |
| Options (languages, toolbar, cache) | Popup → **Options** |
| Clear overlays | Hover menu or popup |
| Clear cache | Options → Clear translation cache |

---

## Project status

| Phase | Status |
|-------|--------|
| **1** — Hover, OCR, translation, overlays | ✅ |
| **2** — Cache, toggles, options, storage | ✅ |
| **3** — Manual zone, editor, reprocess | ⏳ Pending |
| **4** — Page auto-translate, glossary, export | ⏳ Pending |

Detailed roadmap: [`docs/PLAN.md`](docs/PLAN.md).

---

## Development

```sh
pnpm run dev          # preview popup/options (Vite)
pnpm run build        # produces dist/ for loading in Chrome
pnpm run check        # typecheck + lint + tests + e2e
```

**Stack:** TypeScript, Vite, `@crxjs/vite-plugin`, Tesseract.js, vanilla TS.

Local test page: `pnpm run dev` → `http://127.0.0.1:5173/demo.html` (the extension loaded from `dist` should be used on that page).

---

## Permissions

| Permission | Why |
|------------|-----|
| `activeTab` | Capture the tab and act only after user action |
| `storage` | Save preferences (`chrome.storage.sync`) |

No broad network permissions or access to all browser data beyond the content script on `<all_urls>` (MVP).

---

## Additional documentation

- [`CONTRIBUTING.md`](CONTRIBUTING.md) — how to contribute
- [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) — community conduct
- [`docs/PLAN.md`](docs/PLAN.md) — implementation phases

---

## License

Open source. Add the license you prefer before publishing to a store.

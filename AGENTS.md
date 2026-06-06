# Lenslate — agent guide

## What it is

Chrome extension (Manifest V3) that translates text inside images on the web. Everything runs in the browser: OCR with Tesseract.js, translation via the on-device Chrome Translator API, HTML overlays on top of the image, cache in IndexedDB. No backend, no login, no paid cloud APIs.

## Stack

- TypeScript, Vite, `@crxjs/vite-plugin`
- Vanilla TS in popup, options, and content scripts
- Tesseract.js (OCR), Chrome Translator API (local translation)

## Structure

```
src/
  background/     # service worker
  content/        # content script: hover, OCR, overlays, capture
  core/           # reusable logic (ocr, translate, cache, overlay, image)
  popup/          # extension icon UI
  options/        # options page
  shared/         # types, messages, settings, constants
public/           # manifest, demo.html, icons
dist/             # build output for chrome://extensions
```

## Commands

```sh
pnpm install
pnpm run build      # produces dist/ — required after code changes
pnpm run check      # typecheck + lint + test + e2e
pnpm run test       # Vitest
```

After `build`, reload the extension at `chrome://extensions`. Reloading without rebuilding leaves the service worker stale.

## Project principles

- **Local-first**: do not add backends or cloud services (OpenAI, Google Translate API, etc.).
- **Small changes**: reuse `src/core/` before duplicating logic in content scripts.
- **Few dependencies**: justify any new package.
- **Always add tests** for new behavior or bug fixes (unit tests in Vitest; e2e when UI flows change).
- Comments only where logic is not obvious.

## Manual testing

- Chrome desktop with flags: `translation-api` and `optimization-guide-on-device-model`
- Load `dist/` in developer mode
- Local demo: `pnpm run dev` → `http://127.0.0.1:5173/demo.html`

## More context

- [`README.md`](README.md) — usage and limitations
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — contribution workflow

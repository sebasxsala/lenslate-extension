# Lenslate

Lenslate is a Chrome Extension MV3 MVP that lets a user select an area of a webpage, runs local OCR on the captured crop with Tesseract.js, and paints mock translated text over the original content.

## Stack

- pnpm for package workflows
- Vite + TypeScript
- Chrome Extension Manifest V3
- `@crxjs/vite-plugin`
- Tesseract.js for local OCR
- oxlint, oxfmt, lefthook
- Vanilla TypeScript, no React

## Scripts

```sh
pnpm install
pnpm run dev
pnpm run build
pnpm run check
pnpm run test:e2e
```

Load the extension through `chrome://extensions`, enable Developer mode, choose **Load unpacked**, and select `dist` after running `pnpm run build`.

For a local test page:

```sh
pnpm run dev
```

Open `http://127.0.0.1:5173/demo.html`, then use the loaded extension on that page.

## MVP Flow

1. Open the popup.
2. Click **Translate selected area**.
3. Drag a rectangle on the current page.
4. The content script asks the background service worker to capture the visible tab.
5. The selected viewport rectangle is cropped using `devicePixelRatio`, so CSS pixels are mapped to screenshot pixels correctly.
6. Tesseract.js OCR runs locally over the crop.
7. The mock translator prefixes text with `[ES]`.
8. Overlays are painted in document coordinates on top of the selected area.

## Notes

- Real translation is intentionally mocked behind a `TranslationProvider` interface. It can later be replaced with Chrome Translator API, a backend, or an external provider without changing selection, OCR, or overlay modules.
- The content script currently matches `<all_urls>` for MVP convenience. Narrow this before publishing.
- Permissions are intentionally small. `activeTab` is used so the popup can message the active tab and the background can capture the visible tab after a user action.
- oxfmt uses `.oxfmtrc.json`, which is the config filename expected by the installed version.
- `pnpm run check` runs TypeScript, oxlint, unit tests, and Playwright E2E tests.
- `pnpm run dev` is useful for previewing the popup UI at `http://127.0.0.1:5173/src/popup/index.html`, but full selection/capture only works after loading `dist` as a Chrome extension.

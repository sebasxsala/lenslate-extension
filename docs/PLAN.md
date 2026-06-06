# Lenslate — implementation plan

100% local browser extension to translate text inside images (manga, manhwa, screenshots, etc.).

**Current stack:** Vite + TypeScript + `@crxjs/vite-plugin` + Manifest V3 + Tesseract.js. Vanilla TS.

**Principles:** no backend, no login, no external AI APIs. OCR with Tesseract.js. Translation with the experimental Chrome Translator API.

---

## Phase 1 — MVP hover + translate image ✅

- [x] Manifest V3 with minimal permissions (`activeTab`)
- [x] Content script on `<all_urls>`
- [x] Detect visible `<img>` elements (minimum size filter)
- [x] Compact hover toolbar (logo + dropdown)
- [x] Functional **Translate image** button
- [x] Image capture from `<img>` (canvas) with `captureVisibleTab` fallback
- [x] Local OCR with Tesseract.js (worker singleton)
- [x] Chrome Translator API wrapper with a clear message when unavailable
- [x] Simple overlays anchored to the image (scroll/resize)
- [x] Clear UI states
- [x] **Clear** button per image

---

## Phase 2 — Cache, toggles, and settings ✅

- [x] IndexedDB cache in background (`src/core/cache/`)
- [x] SHA-256 hash of image + languages + settings (`src/core/cache/hash.ts`)
- [x] Show / hide overlays (global toggle with `H` and per-image in menu)
- [x] Clear all overlays on the page (menu + popup)
- [x] Options page (`src/options/`)
- [x] `chrome.storage.sync` for settings
- [x] Reused Tesseract worker (singleton from Phase 1)
- [x] `H` shortcut to hide/show all overlays
- [x] `Esc` closes dropdown / cancels selection

**Minor Phase 2 remaining:**
- [ ] `T` shortcut to translate image under cursor

---

## Phase 3 — Manual zone, editor, and crop

- [ ] **Translate zone** mode from toolbar (reuse `selection.ts`)
- [ ] Crop translate with `captureVisibleTab` for zones without `<img>`
- [ ] Basic editor: edit text, move, resize block
- [ ] Reprocess individual block
- [ ] Fonts, colors, opacity in editor

---

## Phase 4 — Auto-translate, glossary, and export

- [ ] Page auto-translate (queue, progress, cancel, concurrency)
- [ ] Adaptive background (local color sampling)
- [ ] Per-domain glossary (`src/core/glossary/`)
- [ ] Export translated image as PNG
- [ ] `srcset` support, advanced lazy-load, CSS backgrounds

---

## Success criteria (complete by end of Phase 4)

1. Open a page with manga/images.
2. Hover → toolbar.
3. Click Translate → local OCR + translation.
4. Overlays on speech bubbles.
5. Hide/show, edit, delete.
6. Cache on revisit.
7. Everything without a server or accounts.

---

## Current structure

```
src/
  background/          # capture + IndexedDB cache
  content/
  popup/
  options/             # Phase 2
  core/
    cache/               # Phase 2
    ocr/
    translate/
    image/
    overlay/
  shared/
docs/PLAN.md
```

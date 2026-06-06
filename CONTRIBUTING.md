# Contributing to Lenslate

Thanks for your interest in the project. Lenslate is local-first; contributions that respect that philosophy (no mandatory backends, no paid cloud APIs) are the best fit.

## Before you start

1. Read [`README.md`](README.md) and the roadmap in [`docs/PLAN.md`](docs/PLAN.md).
2. Check the current phase: do not implement future-phase features without agreeing on it first.
3. Make sure you have **pnpm** and **Chrome desktop** for testing.

## Setup

```sh
pnpm install
pnpm run build
```

Load `dist/` in `chrome://extensions` (developer mode).

## Workflow

1. Create a branch from `main`.
2. Make small, focused changes.
3. Run `pnpm run check` before opening a PR.
4. Describe what you tested manually (page, image, Chrome flags, etc.).

## Code style

- Strict TypeScript.
- Vanilla TS in popup/options/content.
- Follow the `src/core/`, `src/content/`, `src/shared/` structure.
- Do not add dependencies without a real need.
- Comments only where logic is not obvious.

## Tests

```sh
pnpm run test        # unit tests (Vitest)
pnpm run test:e2e    # popup (Playwright)
pnpm run check       # all of the above
```

Always add tests for new behavior or bug fixes (unit tests for pure logic; e2e when UI flows change).

## Reporting bugs

Include:

- Chrome version and OS
- Whether Translator API flags are enabled
- Steps to reproduce
- Screenshot or error message (toast/console)

## Welcome ideas

- UX improvements for overlays and toolbar
- Better CORS and lazy-loaded image handling
- Integration with future local translation/OCR engines
- Accessibility and keyboard shortcuts

## Code of conduct

This project follows [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).

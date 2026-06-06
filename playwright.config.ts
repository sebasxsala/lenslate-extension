import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  webServer: {
    command: "pnpm exec vite --config vite.e2e.config.ts",
    url: "http://127.0.0.1:5173/src/popup/index.html",
    reuseExistingServer: true,
  },
  use: {
    ...devices["Desktop Chrome"],
    baseURL: "http://127.0.0.1:5173",
  },
});

import { describe, expect, it } from "vitest";
import { hasPopupTabsApi } from "./runtime";

describe("hasPopupTabsApi", () => {
  it("returns false outside a Chrome extension popup runtime", () => {
    expect(hasPopupTabsApi(undefined)).toBe(false);
    expect(hasPopupTabsApi({})).toBe(false);
    expect(hasPopupTabsApi({ tabs: {} })).toBe(false);
  });

  it("returns true when the tabs query and sendMessage APIs are available", () => {
    expect(
      hasPopupTabsApi({
        tabs: {
          query: () => undefined,
          sendMessage: () => undefined,
        },
      }),
    ).toBe(true);
  });
});

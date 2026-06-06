import { describe, expect, it } from "vitest";
import { CONTENT_SCRIPT_UNAVAILABLE_MESSAGE, getPopupErrorMessage, hasPopupTabsApi } from "./runtime";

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

describe("getPopupErrorMessage", () => {
  it("explains missing content scripts in user-facing language", () => {
    expect(
      getPopupErrorMessage(
        new Error("Could not establish connection. Receiving end does not exist."),
      ),
    ).toBe(CONTENT_SCRIPT_UNAVAILABLE_MESSAGE);
  });
});

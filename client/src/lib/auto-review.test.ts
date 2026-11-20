// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { isAutoReviewEnabled, scheduleAutoReview } from "./auto-review";

afterEach(() => window.localStorage.clear());

describe("auto review schedule", () => {
  it("keeps scheduling disabled until the profile toggle is on", () => {
    scheduleAutoReview(101, "instant");
    expect(window.localStorage.getItem("studyverse-auto-review-schedule")).toBeNull();
    expect(isAutoReviewEnabled()).toBe(false);
  });

  it.each([
    ["instant", 7],
    ["known", 3],
    ["slow", 1],
  ] as const)("stores the %s interval", (rating, days) => {
    window.localStorage.setItem("studyverse-auto-review", "on");
    const before = Date.now();
    scheduleAutoReview(101, rating);
    const saved = JSON.parse(window.localStorage.getItem("studyverse-auto-review-schedule") ?? "{}");
    const scheduledAt = new Date(saved["101"]).getTime();
    expect(scheduledAt).toBeGreaterThanOrEqual(before + days * 86_400_000 - 1000);
    expect(scheduledAt).toBeLessThanOrEqual(Date.now() + days * 86_400_000 + 1000);
  });

  it("uses after-session for the X/review result", () => {
    window.localStorage.setItem("studyverse-auto-review", "on");
    scheduleAutoReview(101, "review");
    expect(JSON.parse(window.localStorage.getItem("studyverse-auto-review-schedule") ?? "{}")).toEqual({ "101": "after-session" });
  });
});

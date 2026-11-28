import { describe, expect, it } from "vitest";
import { canTransitionCropSeason } from "./crop-season.rules.js";

describe("crop season lifecycle", () => {
  it("allows planned seasons to start or be cancelled", () => {
    expect(canTransitionCropSeason("planned", "active")).toBe(true);
    expect(canTransitionCropSeason("planned", "cancelled")).toBe(true);
  });

  it("allows active seasons to complete or be cancelled", () => {
    expect(canTransitionCropSeason("active", "completed")).toBe(true);
    expect(canTransitionCropSeason("active", "cancelled")).toBe(true);
  });

  it("keeps completed and cancelled seasons terminal", () => {
    expect(canTransitionCropSeason("completed", "active")).toBe(false);
    expect(canTransitionCropSeason("completed", "cancelled")).toBe(false);
    expect(canTransitionCropSeason("cancelled", "planned")).toBe(false);
    expect(canTransitionCropSeason("cancelled", "active")).toBe(false);
  });

  it("rejects unknown states and skipped lifecycle transitions", () => {
    expect(canTransitionCropSeason("unknown", "active")).toBe(false);
    expect(canTransitionCropSeason("planned", "completed")).toBe(false);
    expect(canTransitionCropSeason("active", "planned")).toBe(false);
  });
});

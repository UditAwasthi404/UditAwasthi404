import { describe, expect, it } from "vitest";
import { computeStats } from "../src/stats";
import type { ContributionDay } from "../src/types";

function day(date: string, contributionCount: number): ContributionDay {
  return { date, contributionCount, weekday: new Date(date).getUTCDay() };
}

describe("computeStats", () => {
  it("computes streaks, peak, and velocity", () => {
    const days = [
      day("2026-01-01", 1),
      day("2026-01-02", 2),
      day("2026-01-03", 0),
      day("2026-01-04", 5),
      day("2026-01-05", 3),
      day("2026-01-06", 4),
    ];
    const stats = computeStats(days);
    expect(stats.peakDay).toEqual({ date: "2026-01-04", count: 5 });
    expect(stats.longestStreak).toBe(3);
    expect(stats.currentStreak).toBe(3);
    expect(stats.last30Days.length).toBe(6);
    expect(stats.velocity30d).toBeCloseTo((1 + 2 + 0 + 5 + 3 + 4) / 6, 5);
    expect(stats.commitIntensity).toBeGreaterThanOrEqual(0.1);
    expect(stats.commitIntensity).toBeLessThanOrEqual(1);
  });

  it("allows empty today when computing current streak", () => {
    const days = [day("2026-01-01", 2), day("2026-01-02", 3), day("2026-01-03", 0)];
    const stats = computeStats(days);
    expect(stats.currentStreak).toBe(2);
  });
});

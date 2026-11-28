import type { ContributionDay, TelemetryStats } from "./types";

export function flattenDays(
  weeks: { contributionDays: ContributionDay[] }[],
): ContributionDay[] {
  const days: ContributionDay[] = [];
  for (const week of weeks) {
    for (const day of week.contributionDays) days.push(day);
  }
  return days;
}

export function computeStats(days: ContributionDay[]): TelemetryStats {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  let longest = 0;
  let current = 0;
  let run = 0;
  let peak = { date: sorted[0]?.date ?? "", count: 0 };

  for (const day of sorted) {
    if (day.contributionCount > peak.count) {
      peak = { date: day.date, count: day.contributionCount };
    }
    if (day.contributionCount > 0) {
      run += 1;
      longest = Math.max(longest, run);
    } else {
      run = 0;
    }
  }

  // Current streak: walk backwards from the latest day, allowing today/yesterday zero-break only at tip if today is empty
  current = 0;
  for (let i = sorted.length - 1; i >= 0; i--) {
    const day = sorted[i]!;
    if (day.contributionCount > 0) {
      current += 1;
    } else if (current === 0 && i === sorted.length - 1) {
      // today empty — streak may still be alive through yesterday; skip once
      continue;
    } else {
      break;
    }
  }

  const last30 = sorted.slice(-30);
  const last30Counts = last30.map((d) => d.contributionCount);
  const velocity30d =
    last30Counts.reduce((a, b) => a + b, 0) / Math.max(1, last30Counts.length);

  // Map velocity into [0.1, 1.0] with soft saturation around ~12 commits/day
  const commitIntensity = Math.min(1, Math.max(0.1, velocity30d / 12));

  return {
    commitIntensity,
    velocity30d: Number(velocity30d.toFixed(3)),
    currentStreak: current,
    longestStreak: longest,
    peakDay: peak,
    last30Days: last30Counts,
  };
}

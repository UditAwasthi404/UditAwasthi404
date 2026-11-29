export interface ContributionDay {
  date: string;
  contributionCount: number;
  weekday: number;
  color?: string;
}

export interface ContributionWeek {
  contributionDays: ContributionDay[];
}

export interface ContributionCalendar {
  totalContributions: number;
  weeks: ContributionWeek[];
}

export interface PinnedRepo {
  name: string;
  description: string | null;
  url: string;
  stargazerCount: number;
  forkCount: number;
  primaryLanguage: { name: string; color: string | null } | null;
  commitCount: number;
}

export interface LanguageStat {
  name: string;
  color: string;
  bytes: number;
  fraction: number;
}

export interface TelemetryStats {
  commitIntensity: number;
  velocity30d: number;
  currentStreak: number;
  longestStreak: number;
  peakDay: { date: string; count: number };
  last30Days: number[];
}

export interface TelemetryPayload {
  generatedAt: string;
  source: "live" | "mock" | "fixture";
  username: string;
  displayName: string;
  publicRepos?: number;
  followers?: number;
  contributions: ContributionCalendar;
  pinnedRepos: PinnedRepo[];
  languages: LanguageStat[];
  stats: TelemetryStats;
}

export function isTelemetryPayload(value: unknown): value is TelemetryPayload {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  if (typeof v.username !== "string") return false;
  if (!v.contributions || typeof v.contributions !== "object") return false;
  const c = v.contributions as Record<string, unknown>;
  if (typeof c.totalContributions !== "number") return false;
  if (!Array.isArray(c.weeks)) return false;
  if (!Array.isArray(v.pinnedRepos)) return false;
  if (!Array.isArray(v.languages)) return false;
  if (!v.stats || typeof v.stats !== "object") return false;
  return true;
}

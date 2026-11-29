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

export type CameraPresetId = "overview" | "skyline" | "vortex" | "ring" | "top";

export interface SpatialProfileController {
  ready: boolean;
  setDeterministicFrame: (frameIndex: number, totalFrames: number) => Promise<void>;
}

declare global {
  interface Window {
    __SPATIAL_PROFILE__: SpatialProfileController;
  }
}

export {};

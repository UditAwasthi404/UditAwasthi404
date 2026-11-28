#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import profileConfig from "../../../profile.config.json";
import { computeStats, flattenDays } from "./stats";
import {
  isTelemetryPayload,
  type LanguageStat,
  type PinnedRepo,
  type TelemetryPayload,
} from "./types";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "../../..");
const OUT = resolve(ROOT, "packages/scene/public/data/telemetry.json");
const FIXTURE = OUT;

class SeededRNG {
  private state: number;
  constructor(seed: number) {
    this.state = seed >>> 0;
  }
  next(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(min: number, maxExclusive: number): number {
    return Math.floor(min + this.next() * (maxExclusive - min));
  }
}

function isoDateUTC(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function buildMockCalendar(seed: number): TelemetryPayload["contributions"] {
  const rng = new SeededRNG(seed);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  // Align to start of week (Sunday) 52 weeks ago
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() - 52 * 7 - today.getUTCDay());

  const weeks: TelemetryPayload["contributions"]["weeks"] = [];
  let total = 0;
  let cursor = new Date(start);

  for (let w = 0; w < 53; w++) {
    const days = [];
    for (let d = 0; d < 7; d++) {
      if (cursor > today) break;
      const weekday = cursor.getUTCDay();
      // Dense weekday activity, lighter weekends
      const base = weekday === 0 || weekday === 6 ? 0.35 : 1;
      const burst = rng.next() > 0.92 ? rng.int(8, 22) : 0;
      const count =
        rng.next() > 0.22 ? Math.floor(rng.next() * 6 * base) + burst : burst > 0 ? burst : 0;
      total += count;
      days.push({
        date: isoDateUTC(cursor),
        contributionCount: count,
        weekday,
        color: count === 0 ? "#161b22" : count < 3 ? "#0e4429" : count < 6 ? "#006d32" : "#39d353",
      });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    if (days.length) weeks.push({ contributionDays: days });
  }

  return { totalContributions: total, weeks };
}

function buildMockPinned(): PinnedRepo[] {
  return profileConfig.flagshipRepos.slice(0, 6).map((r, i) => ({
    name: r.repo,
    description: r.blurb,
    url: r.url,
    stargazerCount: [42, 18, 31, 12, 27, 9][i] ?? 5,
    forkCount: [6, 2, 4, 1, 3, 1][i] ?? 1,
    primaryLanguage: [
      { name: "TypeScript", color: "#3178c6" },
      { name: "TypeScript", color: "#3178c6" },
      { name: "Python", color: "#3572A5" },
      { name: "TypeScript", color: "#3178c6" },
      { name: "Rust", color: "#dea584" },
      { name: "TypeScript", color: "#3178c6" },
    ][i]!,
    commitCount: [420, 310, 280, 190, 150, 220][i] ?? 100,
  }));
}

function buildMockLanguages(): LanguageStat[] {
  const raw = [
    { name: "TypeScript", color: "#3178c6", bytes: 420_000 },
    { name: "Python", color: "#3572A5", bytes: 280_000 },
    { name: "Rust", color: "#dea584", bytes: 160_000 },
    { name: "JavaScript", color: "#f1e05a", bytes: 110_000 },
    { name: "CSS", color: "#563d7c", bytes: 60_000 },
  ];
  const sum = raw.reduce((a, b) => a + b.bytes, 0);
  return raw.map((l) => ({ ...l, fraction: l.bytes / sum }));
}

export function generateMockTelemetry(seed = profileConfig.seed): TelemetryPayload {
  const contributions = buildMockCalendar(seed);
  const days = flattenDays(contributions.weeks);
  return {
    generatedAt: new Date().toISOString(),
    source: "mock",
    username: profileConfig.githubUsername,
    displayName: profileConfig.displayName,
    contributions,
    pinnedRepos: buildMockPinned(),
    languages: buildMockLanguages(),
    stats: computeStats(days),
  };
}

const GRAPHQL = `
query ProfileTelemetry($login: String!) {
  user(login: $login) {
    name
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            weekday
            color
          }
        }
      }
    }
    pinnedItems(first: 6, types: [REPOSITORY]) {
      nodes {
        ... on Repository {
          name
          description
          url
          stargazerCount
          forkCount
          primaryLanguage { name color }
          defaultBranchRef {
            target {
              ... on Commit {
                history(first: 1) { totalCount }
              }
            }
          }
        }
      }
    }
    repositories(first: 50, ownerAffiliations: OWNER, isFork: false, orderBy: { field: PUSHED_AT, direction: DESC }) {
      nodes {
        name
        languages(first: 5, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node { name color }
          }
        }
      }
    }
  }
}
`;

async function fetchLive(token: string, username: string): Promise<TelemetryPayload> {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "uditawasthi404-spatial-profile",
    },
    body: JSON.stringify({ query: GRAPHQL, variables: { login: username } }),
  });

  if (!res.ok) {
    throw new Error(`GraphQL HTTP ${res.status}: ${await res.text()}`);
  }

  const body = (await res.json()) as {
    errors?: { message: string }[];
    data?: {
      user: null | {
        name: string | null;
        contributionsCollection: {
          contributionCalendar: TelemetryPayload["contributions"];
        };
        pinnedItems: {
          nodes: Array<{
            name: string;
            description: string | null;
            url: string;
            stargazerCount: number;
            forkCount: number;
            primaryLanguage: { name: string; color: string | null } | null;
            defaultBranchRef: {
              target: { history: { totalCount: number } };
            } | null;
          } | null>;
        };
        repositories: {
          nodes: Array<{
            languages: {
              edges: Array<{ size: number; node: { name: string; color: string | null } }>;
            };
          }>;
        };
      };
    };
  };

  if (body.errors?.length) {
    throw new Error(body.errors.map((e) => e.message).join("; "));
  }
  if (!body.data?.user) {
    throw new Error("User not found or invisible");
  }

  const user = body.data.user;
  const contributions = user.contributionsCollection.contributionCalendar;
  const pinnedRepos: PinnedRepo[] = user.pinnedItems.nodes
    .filter((n): n is NonNullable<typeof n> => !!n)
    .map((n) => ({
      name: n.name,
      description: n.description,
      url: n.url,
      stargazerCount: n.stargazerCount,
      forkCount: n.forkCount,
      primaryLanguage: n.primaryLanguage,
      commitCount: n.defaultBranchRef?.target?.history?.totalCount ?? 0,
    }));

  const langBytes = new Map<string, { color: string; bytes: number }>();
  for (const repo of user.repositories.nodes) {
    for (const edge of repo.languages.edges) {
      const prev = langBytes.get(edge.node.name) ?? {
        color: edge.node.color ?? "#71717A",
        bytes: 0,
      };
      prev.bytes += edge.size;
      langBytes.set(edge.node.name, prev);
    }
  }
  const languages: LanguageStat[] = [...langBytes.entries()]
    .map(([name, v]) => ({ name, color: v.color, bytes: v.bytes, fraction: 0 }))
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 5);
  const sum = languages.reduce((a, b) => a + b.bytes, 0) || 1;
  for (const l of languages) l.fraction = l.bytes / sum;

  const stats = computeStats(flattenDays(contributions.weeks));

  return {
    generatedAt: new Date().toISOString(),
    source: "live",
    username,
    displayName: user.name ?? username,
    contributions,
    pinnedRepos,
    languages,
    stats,
  };
}

function loadFixture(): TelemetryPayload | null {
  if (!existsSync(FIXTURE)) return null;
  try {
    const raw = JSON.parse(readFileSync(FIXTURE, "utf8")) as unknown;
    if (isTelemetryPayload(raw)) return { ...raw, source: "fixture" };
  } catch {
    return null;
  }
  return null;
}

function writeTelemetry(payload: TelemetryPayload): void {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(`Wrote ${OUT} (source=${payload.source}, total=${payload.contributions.totalContributions})`);
}

async function main(): Promise<void> {
  const mock = process.argv.includes("--mock");
  const username = process.env.GITHUB_USERNAME || profileConfig.githubUsername;
  const token = process.env.GH_PAT || process.env.GITHUB_TOKEN;

  if (mock || !token) {
    if (!mock && !token) {
      console.warn("No GITHUB_TOKEN/GH_PAT — generating mock telemetry.");
    }
    writeTelemetry(generateMockTelemetry());
    return;
  }

  try {
    const live = await fetchLive(token, username);
    if (live.contributions.totalContributions === 0 && live.pinnedRepos.length === 0) {
      console.warn("Live payload empty — falling back to fixture/mock.");
      writeTelemetry(loadFixture() ?? generateMockTelemetry());
      return;
    }
    writeTelemetry(live);
  } catch (err) {
    console.warn("Live fetch failed — falling back to fixture/mock:", err);
    writeTelemetry(loadFixture() ?? generateMockTelemetry());
  }
}

const isDirect =
  process.argv[1] != null && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirect) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

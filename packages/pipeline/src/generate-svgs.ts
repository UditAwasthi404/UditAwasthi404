#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import profileConfig from "../../../profile.config.json";
import { isTelemetryPayload, type TelemetryPayload } from "./types";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "../../..");
const OUT_DIR = resolve(ROOT, "dist-assets");
const TELEMETRY_PATH = resolve(ROOT, "packages/scene/public/data/telemetry.json");

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function sparklinePath(values: number[], width: number, height: number, pad = 4): string {
  if (!values.length) return "";
  const max = Math.max(...values, 1);
  const step = (width - pad * 2) / Math.max(1, values.length - 1);
  return values
    .map((v, i) => {
      const x = pad + i * step;
      const y = height - pad - (v / max) * (height - pad * 2);
      return `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
}

export function buildTelemetryHud(data: TelemetryPayload): string {
  const spark = sparklinePath(data.stats.last30Days, 360, 70, 6);
  const status = `SYS.ONLINE // GPU INSTANCED: 1,000,000`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="220" viewBox="0 0 1200 220" role="img" aria-label="Telemetry HUD">
  <defs>
    <pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse">
      <circle cx="1" cy="1" r="0.7" fill="#27272A"/>
    </pattern>
    <style>
      <![CDATA[
        .label { font-family: 'JetBrains Mono', 'Geist Mono', ui-monospace, monospace; font-size: 11px; fill: #71717A; }
        .value { font-family: 'JetBrains Mono', 'Geist Mono', ui-monospace, monospace; font-size: 22px; fill: #E4E4E7; font-variant-numeric: tabular-nums; }
        .title { font-family: 'JetBrains Mono', 'Geist Mono', ui-monospace, monospace; font-size: 13px; fill: #E4E4E7; letter-spacing: 0.08em; }
        .accent { fill: #38BDF8; }
        .pulse { animation: pulse 2.4s ease-in-out infinite; }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }
      ]]>
    </style>
  </defs>
  <rect width="1200" height="220" rx="14" fill="#050507" stroke="#27272A" stroke-width="1"/>
  <rect x="1" y="1" width="1198" height="218" rx="13" fill="url(#dots)" opacity="0.55"/>
  <circle class="pulse" cx="28" cy="32" r="5" fill="#38BDF8"/>
  <text class="title" x="44" y="36">${escapeXml(status)}</text>
  <text class="label" x="44" y="58">${escapeXml(data.displayName)} · ${escapeXml(data.username)}</text>

  <g transform="translate(44,90)">
    <text class="label" x="0" y="0">YEARLY COMMITS</text>
    <text class="value" x="0" y="28">${data.contributions.totalContributions.toLocaleString("en-US")}</text>
  </g>
  <g transform="translate(260,90)">
    <text class="label" x="0" y="0">CURRENT STREAK</text>
    <text class="value accent" x="0" y="28">${data.stats.currentStreak}d</text>
  </g>
  <g transform="translate(460,90)">
    <text class="label" x="0" y="0">PEAK DAY</text>
    <text class="value" x="0" y="28">${data.stats.peakDay.count}</text>
    <text class="label" x="0" y="48">${escapeXml(data.stats.peakDay.date)}</text>
  </g>
  <g transform="translate(680,90)">
    <text class="label" x="0" y="0">30-DAY VELOCITY</text>
    <text class="value" x="0" y="28">${data.stats.velocity30d.toFixed(1)} /d</text>
  </g>
  <g transform="translate(880,70)">
    <text class="label" x="0" y="0">LAST 30 DAYS</text>
    <rect x="0" y="12" width="280" height="90" rx="8" fill="#0C0C10" stroke="#27272A"/>
    <path d="${spark}" transform="translate(10,28)" fill="none" stroke="#38BDF8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>
`;
}

export function buildStackMatrix(data: TelemetryPayload): string {
  let x = 24;
  const barWidth = 1150;
  const segments = data.languages
    .map((lang) => {
      const w = Math.max(8, lang.fraction * barWidth);
      const rect = `<rect x="${x.toFixed(1)}" y="48" width="${w.toFixed(1)}" height="18" fill="${escapeXml(lang.color)}" rx="2"/>
      <text class="label" x="${(x + 4).toFixed(1)}" y="84">${escapeXml(lang.name)} ${(lang.fraction * 100).toFixed(0)}%</text>`;
      x += w + 2;
      return rect;
    })
    .join("\n");

  const badges = data.pinnedRepos
    .slice(0, 6)
    .map((repo, i) => {
      const bx = 24 + (i % 3) * 280;
      const by = 108 + Math.floor(i / 3) * 0;
      return `<g transform="translate(${bx},${by})">
        <rect width="260" height="22" rx="6" fill="#0C0C10" stroke="#27272A"/>
        <text class="label" x="10" y="15" fill="#E4E4E7">${escapeXml(repo.name)} · ★${repo.stargazerCount}</text>
      </g>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="140" viewBox="0 0 1200 140" role="img" aria-label="Stack matrix">
  <defs>
    <style>
      <![CDATA[
        .label { font-family: 'JetBrains Mono', 'Geist Mono', ui-monospace, monospace; font-size: 11px; fill: #71717A; }
        .title { font-family: 'JetBrains Mono', 'Geist Mono', ui-monospace, monospace; font-size: 12px; fill: #E4E4E7; letter-spacing: 0.06em; }
      ]]>
    </style>
  </defs>
  <rect width="1200" height="140" rx="14" fill="#050507" stroke="#27272A" stroke-width="1"/>
  <text class="title" x="24" y="28">STACK MATRIX // PINNED BEACONS // PRESETS 1-4</text>
  ${segments}
  ${badges}
  <g transform="translate(860,108)">
    <rect width="90" height="22" rx="11" fill="#0C0C10" stroke="#38BDF8"/>
    <text class="label" x="12" y="15" fill="#38BDF8">OVERVIEW</text>
  </g>
  <g transform="translate(960,108)">
    <rect width="90" height="22" rx="11" fill="#0C0C10" stroke="#27272A"/>
    <text class="label" x="16" y="15" fill="#E4E4E7">SKYLINE</text>
  </g>
  <g transform="translate(1060,108)">
    <rect width="110" height="22" rx="11" fill="#0C0C10" stroke="#27272A"/>
    <text class="label" x="14" y="15" fill="#E4E4E7">VORTEX</text>
  </g>
</svg>
`;
}

function loadTelemetry(): TelemetryPayload {
  if (!existsSync(TELEMETRY_PATH)) {
    throw new Error(`Missing telemetry at ${TELEMETRY_PATH}. Run fetch-telemetry first.`);
  }
  const raw = JSON.parse(readFileSync(TELEMETRY_PATH, "utf8")) as unknown;
  if (!isTelemetryPayload(raw)) throw new Error("Invalid telemetry payload");
  return raw;
}

export function writeSvgs(data: TelemetryPayload, outDir = OUT_DIR): { hud: string; stack: string } {
  mkdirSync(outDir, { recursive: true });
  const hud = buildTelemetryHud(data);
  const stack = buildStackMatrix(data);
  const hudPath = resolve(outDir, "telemetry-hud.svg");
  const stackPath = resolve(outDir, "stack-matrix.svg");
  writeFileSync(hudPath, hud, "utf8");
  writeFileSync(stackPath, stack, "utf8");
  console.log(`Wrote ${hudPath}`);
  console.log(`Wrote ${stackPath}`);
  return { hud: hudPath, stack: stackPath };
}

function main(): void {
  const data = loadTelemetry();
  writeSvgs(data);
  void profileConfig;
}

const isDirect = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirect) {
  try {
    main();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

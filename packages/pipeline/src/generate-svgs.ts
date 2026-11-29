#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { flattenDays } from "./stats";
import { isTelemetryPayload, type TelemetryPayload } from "./types";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "../../..");
const TELEMETRY = resolve(ROOT, "packages/scene/public/data/telemetry.json");
const OUT_DIR = resolve(ROOT, "profile");

const SANS = "'Segoe UI', Ubuntu, 'Helvetica Neue', Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";
const RAMP = ["#1b2440", "#0e7490", "#22d3ee", "#a78bfa", "#f472b6", "#fbbf24"];

export function escapeXml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);
}

const fmt = (n: number) => n.toLocaleString("en-US");

function frame(w: number, h: number, id: string, inner: string, label: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeXml(label)}">
  <defs>
    <linearGradient id="${id}-border" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#22d3ee"/><stop offset="0.5" stop-color="#a78bfa"/><stop offset="1" stop-color="#f472b6"/>
    </linearGradient>
    <radialGradient id="${id}-bg" cx="0.2" cy="0" r="1.2">
      <stop offset="0" stop-color="#151036"/><stop offset="0.55" stop-color="#07071a"/><stop offset="1" stop-color="#030308"/>
    </radialGradient>
    <pattern id="${id}-grid" width="22" height="22" patternUnits="userSpaceOnUse">
      <path d="M22 0H0V22" fill="none" stroke="#1d2547" stroke-width="0.6"/>
    </pattern>
    <filter id="${id}-glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <style><![CDATA[
      .t { font-family: ${SANS}; fill: #eef2ff; }
      .m { font-family: ${MONO}; }
      .muted { fill: #8b93b5; }
      .k { font-family: ${MONO}; font-size: 11px; letter-spacing: 2.5px; fill: #22d3ee; }
      .in { opacity: 0; animation: in .7s cubic-bezier(.2,.8,.2,1) forwards; }
      @keyframes in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
      .pulse { animation: pulse 2.2s ease-in-out infinite; }
      @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: .3; } }
      @media (prefers-reduced-motion: reduce) { .in { animation: none; opacity: 1; } .pulse { animation: none; } }
    ]]></style>
  </defs>
  <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="18" fill="url(#${id}-bg)"/>
  <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="18" fill="url(#${id}-grid)" opacity="0.55"/>
  <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="18" fill="none" stroke="url(#${id}-border)" stroke-opacity="0.7" stroke-width="1.5"/>
${inner}
</svg>
`;
}

/** Stat strip + 90-day activity wave. */
export function buildTelemetryHud(data: TelemetryPayload): string {
  const W = 1000;
  const H = 230;
  const s = data.stats;
  const days = flattenDays(data.contributions.weeks).sort((a, b) => a.date.localeCompare(b.date));
  const last = days.slice(-90).map((d) => d.contributionCount);
  const max = Math.max(1, ...last);
  const cx = 36;
  const cw = W - 72;
  const cy = 200;
  const ch = 60;
  const pts = last.map((v, i) => [cx + (i / Math.max(1, last.length - 1)) * cw, cy - (Math.sqrt(v / max)) * ch] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L${cx + cw} ${cy} L${cx} ${cy} Z`;
  const stats: Array<[string, string, string]> = [
    [fmt(data.contributions.totalContributions), "", "contributions · 1 year"],
    [fmt(s.longestStreak), "d", "longest streak"],
    [fmt(s.currentStreak), "d", "current streak"],
    [fmt(s.peakDay.count), "", `peak day · ${s.peakDay.date}`],
    [fmt(data.publicRepos ?? data.pinnedRepos.length), "", "public repos"],
  ];
  const colW = (W - 72) / stats.length;
  const blocks = stats
    .map(
      ([v, unit, label], i) => `
    <g class="in" style="animation-delay:${0.15 + i * 0.12}s">
      <text class="t" x="${36 + i * colW}" y="88" font-size="34" font-weight="800">${escapeXml(v)}<tspan font-size="16" class="muted" dx="2">${unit}</tspan></text>
      <text class="m muted" x="${36 + i * colW}" y="108" font-size="11">${escapeXml(label)}</text>
    </g>`,
    )
    .join("");
  const inner = `
  <circle class="pulse" cx="42" cy="34" r="4.5" fill="#22d3ee" filter="url(#tel-glow)"/>
  <text class="k" x="56" y="38">TELEMETRY // ${escapeXml(data.username.toUpperCase())} // ${data.source === "live" ? "LIVE FROM GITHUB" : "SNAPSHOT"}</text>
  <text class="m muted" x="${W - 36}" y="38" font-size="10.5" text-anchor="end">updated ${escapeXml(data.generatedAt.slice(0, 10))}</text>
  ${blocks}
  <defs>
    <linearGradient id="tel-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a78bfa" stop-opacity="0.45"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></linearGradient>
    <linearGradient id="tel-line" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#22d3ee"/><stop offset="0.6" stop-color="#a78bfa"/><stop offset="1" stop-color="#f472b6"/></linearGradient>
  </defs>
  <path d="${area}" fill="url(#tel-area)" class="in" style="animation-delay:.6s"/>
  <path d="${line}" fill="none" stroke="url(#tel-line)" stroke-width="2.2" filter="url(#tel-glow)" stroke-dasharray="3000" stroke-dashoffset="3000">
    <animate attributeName="stroke-dashoffset" from="3000" to="0" dur="2.4s" begin="0.4s" fill="freeze"/>
  </path>
  <text class="m muted" x="36" y="${cy + 18}" font-size="10">90 days ago</text>
  <text class="m muted" x="${W - 36}" y="${cy + 18}" font-size="10" text-anchor="end">today</text>`;
  return frame(W, H + 14, "tel", inner, `GitHub telemetry for ${data.displayName}`);
}

/** Isometric 3D contribution city (pure SVG, animated rise). */
export function buildSkyline(data: TelemetryPayload): string {
  const W = 1000;
  const H = 400;
  const weeks = data.contributions.weeks;
  const counts = weeks.flatMap((w) => w.contributionDays.map((d) => d.contributionCount)).filter((n) => n > 0).sort((a, b) => a - b);
  const cap = Math.max(4, counts[Math.floor(counts.length * 0.97)] ?? 4);
  const u = { x: 14.2, y: 3.3 };
  const v = { x: -10.5, y: 6.2 };
  const k = 0.82;
  const ox = 150;
  const oy = 168;
  type Block = { w: number; d: number; c: number; date: string };
  const blocks: Block[] = [];
  weeks.forEach((wk, wi) => wk.contributionDays.forEach((d) => blocks.push({ w: wi, d: d.weekday, c: d.contributionCount, date: d.date })));
  // color by quintile of active days so the palette always spreads across the city
  const quint = (c: number) => {
    const idx = counts.findIndex((x) => x >= c);
    const rank = (idx < 0 ? counts.length - 1 : idx) / Math.max(1, counts.length - 1);
    return Math.min(4, Math.floor(rank * 5));
  };
  blocks.sort((a, b) => a.w + a.d - (b.w + b.d) || a.d - b.d);
  const shade = (hex: string, f: number) => {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, Math.round(((n >> 16) & 255) * f));
    const g = Math.min(255, Math.round(((n >> 8) & 255) * f));
    const b = Math.min(255, Math.round((n & 255) * f));
    return `rgb(${r},${g},${b})`;
  };
  const P = (x: number, y: number) => `${x.toFixed(1)},${y.toFixed(1)}`;
  const parts = blocks.map((b) => {
    const lv = b.c <= 0 ? 0 : Math.min(1, b.c / cap);
    const h = b.c <= 0 ? 1.5 : 4 + Math.pow(lv, 1.1) * 62 + (b.c > cap ? Math.log2(b.c / cap) * 10 : 0);
    const col = b.c <= 0 ? RAMP[0]! : RAMP[1 + quint(b.c)]!;
    const ax = ox + b.w * u.x + b.d * v.x;
    const ay = oy + b.w * u.y + b.d * v.y;
    const A = [ax, ay];
    const B = [ax + u.x * k, ay + u.y * k];
    const C = [ax + u.x * k + v.x * k, ay + u.y * k + v.y * k];
    const D = [ax + v.x * k, ay + v.y * k];
    const up = (p: number[]) => [p[0]!, p[1]! - h];
    const top = [A, B, C, D].map(up).map((p) => P(p[0]!, p[1]!)).join(" ");
    const front = [D, C, up(C), up(D)].map((p) => P(p[0]!, p[1]!)).join(" ");
    const right = [B, C, up(C), up(B)].map((p) => P(p[0]!, p[1]!)).join(" ");
    const delay = (0.2 + b.w * 0.028 + b.d * 0.01).toFixed(2);
    const glow = lv > 0.75 ? ` filter="url(#sky-glow)"` : "";
    return `<g class="in" style="animation-delay:${delay}s"${glow}><title>${b.c} contributions on ${b.date}</title><polygon points="${front}" fill="${shade(col, 0.55)}"/><polygon points="${right}" fill="${shade(col, 0.8)}"/><polygon points="${top}" fill="${shade(col, 1.15)}" stroke="${shade(col, 1.5)}" stroke-width="0.4"/></g>`;
  });
  // month labels along the week axis
  const months: string[] = [];
  let lastMonth = "";
  weeks.forEach((wk, wi) => {
    const d0 = wk.contributionDays[0];
    if (!d0) return;
    const m = new Date(`${d0.date}T00:00:00Z`).toLocaleString("en-US", { month: "short", timeZone: "UTC" });
    const dayOfMonth = new Date(`${d0.date}T00:00:00Z`).getUTCDate();
    if (m !== lastMonth && wi < weeks.length - 1 && (wi > 0 || dayOfMonth <= 14)) {
      lastMonth = m;
      const x = ox + wi * u.x + 7.4 * v.x;
      const y = oy + wi * u.y + 7.4 * v.y + 16;
      months.push(`<text class="m muted" x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="10" transform="rotate(13 ${x.toFixed(1)} ${y.toFixed(1)})">${m}</text>`);
    }
  });
  const total = fmt(data.contributions.totalContributions);
  const inner = `
  <defs><filter id="sky-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <linearGradient id="sky-scan" x1="0" x2="1"><stop offset="0" stop-color="#22d3ee" stop-opacity="0"/><stop offset="0.5" stop-color="#22d3ee" stop-opacity="0.22"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></linearGradient></defs>
  <text class="k" x="36" y="40">CONTRIBUTION SKYLINE // ${escapeXml(data.username.toUpperCase())}</text>
  <text class="t" x="36" y="74" font-size="26" font-weight="800">${total} <tspan class="muted" font-size="14" font-weight="500">contributions in the last year</tspan></text>
  <g>${parts.join("")}</g>
  ${months.join("")}
  <rect x="-200" y="0" width="200" height="${H}" fill="url(#sky-scan)">
    <animate attributeName="x" from="-200" to="${W}" dur="5s" repeatCount="indefinite"/>
  </rect>
  <g transform="translate(${W - 250}, 30)" class="m muted" font-size="10">
    <text x="0" y="10">less</text>
    ${RAMP.map((c, i) => `<rect x="${32 + i * 18}" y="0" width="13" height="13" rx="2" fill="${c}"/>`).join("")}
    <text x="${32 + RAMP.length * 18 + 4}" y="10">more</text>
  </g>`;
  return frame(W, H, "sky", inner, `3D contribution skyline: ${total} contributions in the last year`);
}

const STACK: Array<{ title: string; color: string; items: string[] }> = [
  { title: "WEB", color: "#22d3ee", items: ["React", "Next.js", "TypeScript", "Tailwind", "Three.js"] },
  { title: "MOBILE", color: "#a78bfa", items: ["React Native", "Expo", "Kotlin"] },
  { title: "BACKEND", color: "#f472b6", items: ["Node.js", "NestJS", "FastAPI", "PostgreSQL", "Prisma", "Docker", "Rust"] },
  { title: "AI / ML", color: "#fbbf24", items: ["Python", "PyTorch", "YOLOv8", "LLM agents"] },
];

/** Stack matrix: real language split + what I ship with, per layer. */
export function buildStackMatrix(data: TelemetryPayload): string {
  const W = 1000;
  const H = 290;
  const langs = data.languages.slice(0, 6);
  let x = 36;
  const barW = W - 72;
  const segs = langs
    .map((l, i) => {
      const w = Math.max(3, l.fraction * barW);
      const seg = `<rect x="${x.toFixed(1)}" y="64" width="${w.toFixed(1)}" height="10" fill="${escapeXml(l.color)}" class="in" style="animation-delay:${0.1 + i * 0.08}s"/>`;
      x += w;
      return seg;
    })
    .join("");
  const legend = langs
    .map(
      (l, i) =>
        `<g transform="translate(${36 + i * 155}, 96)"><circle cx="5" cy="-4" r="4.5" fill="${escapeXml(l.color)}"/><text class="m" x="15" y="0" font-size="11.5" fill="#cdd5f5">${escapeXml(l.name)} <tspan class="muted">${(l.fraction * 100).toFixed(1)}%</tspan></text></g>`,
    )
    .join("");
  const colW = (W - 72) / STACK.length;
  const cols = STACK.map((g, gi) => {
    const gx = 36 + gi * colW;
    const chips = g.items
      .map((it, ii) => {
        const row = Math.floor(ii / 2);
        const col = ii % 2;
        const cw = (colW - 26) / 2;
        const cx = gx + col * (cw + 6);
        const cy = 158 + row * 26;
        return `<g class="in" style="animation-delay:${0.4 + gi * 0.12 + ii * 0.04}s"><rect x="${cx.toFixed(1)}" y="${cy}" width="${cw.toFixed(1)}" height="20" rx="10" fill="${g.color}" fill-opacity="0.08" stroke="${g.color}" stroke-opacity="0.45"/><text class="t" x="${(cx + cw / 2).toFixed(1)}" y="${cy + 14}" font-size="11" text-anchor="middle">${escapeXml(it)}</text></g>`;
      })
      .join("");
    return `<text class="m" x="${gx}" y="146" font-size="11" letter-spacing="2" fill="${g.color}" font-weight="700">${g.title}</text>${chips}`;
  }).join("");
  const inner = `
  <text class="k" x="36" y="40">STACK MATRIX // CODE BY LANGUAGE ACROSS PUBLIC REPOS</text>
  <rect x="36" y="64" width="${barW}" height="10" rx="5" fill="#141a33"/>
  <clipPath id="stk-clip"><rect x="36" y="64" width="${barW}" height="10" rx="5"/></clipPath>
  <g clip-path="url(#stk-clip)">${segs}</g>
  ${legend}
  <line x1="36" x2="${W - 36}" y1="120" y2="120" stroke="#1d2547"/>
  ${cols}`;
  return frame(W, H, "stk", inner, "Stack matrix: languages and tools across web, mobile, backend and AI/ML");
}

export function writeSvgs(data: TelemetryPayload, outDir = OUT_DIR): string[] {
  mkdirSync(outDir, { recursive: true });
  const files: Array<[string, string]> = [
    ["telemetry.svg", buildTelemetryHud(data)],
    ["skyline.svg", buildSkyline(data)],
    ["stack.svg", buildStackMatrix(data)],
  ];
  return files.map(([name, svg]) => {
    const p = resolve(outDir, name);
    writeFileSync(p, svg, "utf8");
    console.log(`Wrote ${p} (${svg.length} bytes)`);
    return p;
  });
}

const isDirect = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirect) {
  const raw = JSON.parse(readFileSync(TELEMETRY, "utf8")) as unknown;
  if (!isTelemetryPayload(raw)) throw new Error(`Invalid telemetry at ${TELEMETRY}`);
  writeSvgs(raw);
}

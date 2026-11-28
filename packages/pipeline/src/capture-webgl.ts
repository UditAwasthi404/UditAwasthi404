#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  rmSync,
  writeFileSync,
  existsSync,
  copyFileSync,
  statSync,
  readdirSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import profileConfig from "../../../profile.config.json";
import { startStaticServer } from "./serve-static";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "../../..");
const SCENE_DIST = resolve(ROOT, "packages/scene/dist");
const OUT_DIR = resolve(ROOT, "dist-assets");
const TMP = resolve(ROOT, ".tmp-frames");
const FRAMES = profileConfig.captureFrames;
const FPS = profileConfig.captureFps;
const CAPTURE_COUNT = Number(process.env.CAPTURE_COUNT || profileConfig.captureDefaultCount);
const FRAME_LIMIT = process.env.CAPTURE_FRAMES
  ? Number(process.env.CAPTURE_FRAMES)
  : FRAMES;

function encodeWebp(
  pattern: string,
  outFile: string,
  q: number,
  width: number,
): void {
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-framerate",
      String(FPS),
      "-i",
      pattern,
      "-c:v",
      "libwebp",
      "-lossless",
      "0",
      "-compression_level",
      "5",
      "-q:v",
      String(q),
      "-loop",
      "0",
      "-vf",
      `scale=${width}:-1:flags=lanczos`,
      outFile,
    ],
    { stdio: "inherit" },
  );
}

function fitUnderBudget(pattern: string, outFile: string, budgetBytes: number): void {
  const attempts: Array<{ q: number; width: number }> = [
    { q: 75, width: 1200 },
    { q: 68, width: 1200 },
    { q: 62, width: 1080 },
    { q: 55, width: 960 },
  ];
  for (const attempt of attempts) {
    encodeWebp(pattern, outFile, attempt.q, attempt.width);
    const size = statSync(outFile).size;
    console.log(`WebP ${outFile}: ${(size / 1024 / 1024).toFixed(2)} MB @ q=${attempt.q} w=${attempt.width}`);
    if (size <= budgetBytes) return;
  }
  console.warn(`Warning: ${outFile} still exceeds ${(budgetBytes / 1024 / 1024).toFixed(1)} MB budget`);
}

async function main(): Promise<void> {
  if (!existsSync(SCENE_DIST)) {
    throw new Error(`Scene dist missing at ${SCENE_DIST}. Run pnpm --filter scene build first.`);
  }

  mkdirSync(OUT_DIR, { recursive: true });
  rmSync(TMP, { recursive: true, force: true });
  mkdirSync(TMP, { recursive: true });

  const port = 4173;
  const { server, url } = await startStaticServer(
    SCENE_DIST,
    port,
    process.env.VITE_BASE_PATH || profileConfig.viteBasePath,
  );

  const browser = await chromium.launch({
    headless: true,
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-webgl",
      "--ignore-gpu-blocklist",
      "--enable-unsafe-swiftshader",
      "--disable-dev-shm-usage",
    ],
  });

  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 640 },
      deviceScaleFactor: 1.5,
    });

    const target = `${url}/?mode=capture&count=${CAPTURE_COUNT}`;
    console.log(`Navigating ${target}`);
    await page.goto(target, { waitUntil: "networkidle", timeout: 120_000 });

    await page.waitForFunction(() => window.__SPATIAL_PROFILE__?.ready === true, null, {
      timeout: 180_000,
    });

    const total = Math.min(FRAME_LIMIT, FRAMES);
    for (let i = 0; i < total; i++) {
      await page.evaluate(
        async ([frame, frames]) => {
          await window.__SPATIAL_PROFILE__.setDeterministicFrame(frame, frames);
        },
        [i, FRAMES] as [number, number],
      );
      const buf = await page.screenshot({ type: "png" });
      const name = `frame_${String(i).padStart(3, "0")}.png`;
      writeFileSync(join(TMP, name), buf);
      if (i % 30 === 0 || i === total - 1) {
        console.log(`Captured frame ${i + 1}/${total}`);
      }
    }

    // Poster from frame 0
    const posterSrc = join(TMP, "frame_000.png");
    copyFileSync(posterSrc, join(OUT_DIR, "hero-poster.png"));
    // Also drop a copy into scene public for OG / fallback
    const scenePublic = resolve(ROOT, "packages/scene/public/og-poster.png");
    copyFileSync(posterSrc, scenePublic);
    const docsFallback = resolve(ROOT, "docs/hero-fallback.png");
    mkdirSync(dirname(docsFallback), { recursive: true });
    copyFileSync(posterSrc, docsFallback);

    const pattern = join(TMP, "frame_%03d.png");
    fitUnderBudget(pattern, join(OUT_DIR, "hero-3d.webp"), 4.5 * 1024 * 1024);
    encodeWebp(pattern, join(OUT_DIR, "hero-3d-lite.webp"), 50, 960);

    console.log("Capture complete:", readdirSync(OUT_DIR).join(", "));
  } finally {
    await browser.close();
    server.close();
    // Keep frames only if DEBUG_FRAMES=1
    if (process.env.DEBUG_FRAMES !== "1") {
      rmSync(TMP, { recursive: true, force: true });
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

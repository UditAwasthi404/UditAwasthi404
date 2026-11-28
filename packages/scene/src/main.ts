import {
  AmbientLight,
  DirectionalLight,
  Fog,
  PlaneGeometry,
  Mesh,
  MeshBasicMaterial,
  Raycaster,
  Vector2,
  Vector3,
} from "three";
import profileConfig from "../../../profile.config.json";
import { Engine, detectWebGL2 } from "./core/Engine";
import { PostProcessing } from "./core/PostProcessing";
import { CameraRig } from "./core/CameraRig";
import { FPSGovernor, pickInitialInstanceCount } from "./core/FPSGovernor";
import { MillionAssetField, MAX_ASSETS } from "./systems/MillionAssetField";
import { ContributionCore } from "./systems/ContributionCore";
import { RepoBeaconNodes } from "./systems/RepoBeaconNodes";
import { SpatialHUD } from "./ui/SpatialHUD";
import type { TelemetryPayload } from "./types/telemetry";

const LOOP_SECONDS = profileConfig.loopSeconds;
const MAX_COUNT = profileConfig.defaultInstanceCount;

window.__SPATIAL_PROFILE__ = {
  ready: false,
  setDeterministicFrame: async () => undefined,
};

function parseQuery(): {
  mode: "interactive" | "capture";
  count: number | null;
  view: string | null;
} {
  const params = new URLSearchParams(window.location.search);
  const mode = params.get("mode") === "capture" ? "capture" : "interactive";
  const countRaw = params.get("count");
  const count = countRaw != null ? Number(countRaw) : null;
  const view = params.get("view");
  return { mode, count: Number.isFinite(count) ? count : null, view };
}

function showFallback(): void {
  document.getElementById("fallback")?.classList.add("visible");
}

async function loadTelemetry(): Promise<TelemetryPayload> {
  const base = import.meta.env.BASE_URL.endsWith("/")
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  const res = await fetch(`${base}data/telemetry.json`);
  if (!res.ok) throw new Error(`Failed to load telemetry: ${res.status}`);
  return (await res.json()) as TelemetryPayload;
}

function fillA11y(data: TelemetryPayload): void {
  const list = document.getElementById("a11y-stats");
  if (!list) return;
  list.innerHTML = `
    <li>Total contributions: ${data.contributions.totalContributions}</li>
    <li>Current streak: ${data.stats.currentStreak} days</li>
    <li>Peak day: ${data.stats.peakDay.count} on ${data.stats.peakDay.date}</li>
    <li>30-day velocity: ${data.stats.velocity30d.toFixed(2)} commits/day</li>
  `;
}

async function bootstrap(): Promise<void> {
  if (!detectWebGL2()) {
    showFallback();
    return;
  }

  const query = parseQuery();
  const captureMode = query.mode === "capture";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const app = document.getElementById("app");
  const hudRoot = document.getElementById("hud-root");
  if (!app || !hudRoot) return;

  let telemetry: TelemetryPayload;
  try {
    telemetry = await loadTelemetry();
  } catch (err) {
    console.error(err);
    showFallback();
    return;
  }
  fillA11y(telemetry);

  const engine = new Engine(app);
  engine.scene.fog = new Fog(0x050507, 28, 70);

  const ambient = new AmbientLight(0xb0b0c0, 0.35);
  const key = new DirectionalLight(0xffffff, 0.85);
  key.position.set(12, 20, 8);
  engine.scene.add(ambient, key);

  const ground = new Mesh(
    new PlaneGeometry(80, 80),
    new MeshBasicMaterial({ color: 0x07070a, transparent: true, opacity: 0.9 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  engine.scene.add(ground);

  const post = new PostProcessing(engine.renderer, engine.scene, engine.camera);
  post.setSize(engine.canvas.clientWidth, engine.canvas.clientHeight);

  const rig = new CameraRig(engine.camera, engine.canvas);
  rig.setCaptureMode(captureMode);

  const initialCount = pickInitialInstanceCount(
    query.count,
    Math.min(MAX_COUNT, MAX_ASSETS),
    profileConfig.mobileInstanceFloor,
  );
  const shardScale = initialCount < 500_000 ? 3.2 : 1.0;

  const assets = await MillionAssetField.create({
    seed: profileConfig.seed,
    maxCount: initialCount,
    shardScale,
  });
  assets.setRepoNodes(telemetry.pinnedRepos);
  assets.setCommitIntensity(telemetry.stats.commitIntensity);
  assets.setReducedMotion(reducedMotion);
  engine.scene.add(assets.mesh);

  const skyline = new ContributionCore(telemetry.contributions);
  skyline.setCommitIntensity(telemetry.stats.commitIntensity);
  skyline.setReducedMotion(reducedMotion);
  engine.scene.add(skyline.mesh);

  const beacons = new RepoBeaconNodes();
  beacons.update(telemetry.pinnedRepos, assets.getRepoWorldPositions());
  engine.scene.add(beacons.group);

  const governor = new FPSGovernor(
    assets.instanceCount,
    assets.instanceCount,
    profileConfig.mobileInstanceFloor,
    100_000,
  );

  const hud = new SpatialHUD(hudRoot, {
    onPreset: (id) => {
      rig.setPreset(id);
      hud.setActivePreset(id);
    },
  });
  hud.setPresets(rig.presets);
  hud.updateTelemetry(telemetry);
  hud.updateAssets(assets.instanceCount, MAX_ASSETS);
  hud.setVisible(!captureMode);

  if (query.view) {
    rig.setPreset(query.view);
    hud.setActivePreset(query.view);
  }

  const pointer = new Vector2(2, 2);
  const raycaster = new Raycaster();
  const mouseWorld = new Vector3(999, 999, 999);
  const groundPlane = new Mesh(new PlaneGeometry(200, 200));
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.visible = false;
  engine.scene.add(groundPlane);

  const onPointerMove = (ev: PointerEvent): void => {
    if (captureMode) return;
    const rect = engine.canvas.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, engine.camera);
    const hits = raycaster.intersectObject(groundPlane);
    if (hits[0]) {
      mouseWorld.copy(hits[0].point);
      mouseWorld.y = 2.5;
      assets.setMouseRay(mouseWorld);
    }
    const hit = beacons.pick(raycaster.ray.origin, raycaster.ray.direction);
    if (hit) {
      hud.showTooltip(`${hit.repo.name} ★${hit.repo.stargazerCount}`, ev.clientX, ev.clientY);
    } else {
      hud.hideTooltip();
    }
  };

  const onPointerDown = (ev: PointerEvent): void => {
    if (captureMode || ev.button !== 0) return;
    raycaster.setFromCamera(pointer, engine.camera);
    const hit = beacons.pick(raycaster.ray.origin, raycaster.ray.direction);
    if (hit?.repo.url) window.open(hit.repo.url, "_blank", "noopener,noreferrer");
  };

  const onKey = (ev: KeyboardEvent): void => {
    if (captureMode) return;
    if (ev.key >= "1" && ev.key <= "4") {
      const map = ["overview", "skyline", "ring", "top"] as const;
      const id = map[Number(ev.key) - 1]!;
      rig.setPreset(id);
      hud.setActivePreset(id);
    }
    if (ev.key === "Escape") {
      rig.setPreset("overview");
      hud.setActivePreset("overview");
    }
  };

  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("keydown", onKey);

  let raf = 0;
  let last = performance.now();
  let elapsed = 0;
  let running = !captureMode;

  const renderFrame = (time: number, loopProgress: number): void => {
    assets.setTime(time, loopProgress);
    skyline.setTime(time, loopProgress);
    post.setTime(time);
    post.setBloomEnabled(assets.instanceCount >= 500_000 && !reducedMotion);
    post.render();
  };

  const tick = (now: number): void => {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    elapsed += reducedMotion ? dt * 0.15 : dt;
    const loopProgress = (elapsed % LOOP_SECONDS) / LOOP_SECONDS;

    const gov = governor.sample(dt * 1000, captureMode);
    if (gov.instanceCount !== assets.instanceCount) {
      assets.setInstanceCount(gov.instanceCount);
      hud.updateAssets(gov.instanceCount, MAX_ASSETS);
    }

    rig.updateInteractive(dt);
    renderFrame(elapsed, loopProgress);
    hud.updateFps(1000 / Math.max(gov.averageFrameMs, 0.001));
    raf = requestAnimationFrame(tick);
  };

  const setDeterministicFrame = async (
    frameIndex: number,
    totalFrames: number,
  ): Promise<void> => {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    const progress = frameIndex / totalFrames;
    const time = progress * LOOP_SECONDS;
    rig.setLoopProgress(progress);
    renderFrame(time, progress);
    const gl = engine.gl;
    if (gl && typeof gl.finish === "function") gl.finish();
    await new Promise<void>((r) => requestAnimationFrame(() => r()));
  };

  window.__SPATIAL_PROFILE__ = {
    ready: false,
    setDeterministicFrame,
  };

  if (captureMode) {
    rig.setLoopProgress(0);
    renderFrame(0, 0);
  } else {
    raf = requestAnimationFrame(tick);
  }

  await new Promise<void>((r) => requestAnimationFrame(() => r()));
  engine.gl.finish?.();
  window.__SPATIAL_PROFILE__.ready = true;

  const ro = new ResizeObserver(() => {
    engine.resize(app);
    post.setSize(engine.canvas.clientWidth, engine.canvas.clientHeight);
  });
  ro.observe(app);
}

bootstrap().catch((err) => {
  console.error(err);
  showFallback();
});

import {
  ACESFilmicToneMapping,
  Clock,
  Color,
  FogExp2,
  Group,
  PerspectiveCamera,
  Raycaster,
  Scene,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import profileConfig from "../../../profile.config.json";
import type { TelemetryPayload } from "./types/telemetry";
import { Galaxy, GALAXY_ARMS } from "./world/Galaxy";
import { Sky } from "./world/Sky";
import { Platform } from "./world/Platform";
import { Skyline } from "./world/Skyline";
import { Beacons, type BeaconSpec } from "./world/Beacons";
import { HoloRing } from "./world/HoloRing";
import { Composer } from "./fx/Composer";
import { CameraDirector, VIEWS, type ViewId } from "./core/CameraDirector";
import { Governor } from "./core/Governor";
import { Hud } from "./ui/Hud";

const LOOP = profileConfig.loopSeconds;
const SEED = profileConfig.seed;

window.__SPATIAL_PROFILE__ = { ready: false, setDeterministicFrame: async () => undefined };

function webgl2Available(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!c.getContext("webgl2");
  } catch {
    return false;
  }
}

function showFallback(reason: string): void {
  const el = document.getElementById("fallback");
  if (el) {
    el.classList.add("visible");
    const r = el.querySelector("[data-reason]");
    if (r) r.textContent = reason;
  }
  document.getElementById("loader")?.remove();
}

async function loadTelemetry(): Promise<TelemetryPayload> {
  const base = import.meta.env.BASE_URL.endsWith("/") ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
  const res = await fetch(`${base}data/telemetry.json`, { cache: "no-cache" });
  if (!res.ok) throw new Error(`telemetry ${res.status}`);
  return (await res.json()) as TelemetryPayload;
}

function isMobile(): boolean {
  return matchMedia("(pointer: coarse)").matches || Math.min(innerWidth, innerHeight) < 600;
}

async function bootstrap(): Promise<void> {
  if (!webgl2Available()) {
    showFallback("This browser could not create a WebGL2 context.");
    return;
  }
  const params = new URLSearchParams(location.search);
  const capture = params.get("mode") === "capture";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches && !capture;
  const mobile = isMobile() && !capture;
  const requestedView = (params.get("view") as ViewId | null) ?? null;
  const countParam = Number(params.get("count"));

  document.body.classList.toggle("capture", capture);
  document.body.classList.toggle("mobile", mobile);

  const data = await loadTelemetry();

  const maxParticles = Number.isFinite(countParam) && countParam > 0
    ? countParam
    : capture
      ? profileConfig.captureDefaultCount
      : mobile
        ? profileConfig.mobileInstanceFloor
        : profileConfig.defaultInstanceCount;

  const app = document.getElementById("app")!;
  const renderer = new WebGLRenderer({
    antialias: false,
    powerPreference: "high-performance",
    preserveDrawingBuffer: capture,
    alpha: false,
  });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(new Color("#020205"));
  app.appendChild(renderer.domElement);
  renderer.domElement.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    showFallback("The GPU context was lost. Reload to try again.");
  });

  const scene = new Scene();
  scene.fog = new FogExp2(new Color("#05030c"), 0.0028);
  const camera = new PerspectiveCamera(mobile ? 58 : 46, innerWidth / innerHeight, 0.1, 2400);

  // ---- world
  const sky = new Sky(SEED, LOOP, mobile ? 3000 : 9000);
  scene.add(sky.group);
  const galaxy = new Galaxy({ count: maxParticles, seed: SEED, loopSeconds: LOOP });
  scene.add(galaxy.points);
  // distant hero galaxy hanging in the sky, tilted toward the viewer
  const farGalaxy = new Galaxy({ count: Math.floor(maxParticles * 0.35), seed: SEED ^ 0x9e37, loopSeconds: LOOP });
  farGalaxy.points.scale.setScalar(2.2);
  farGalaxy.points.rotation.set(1.2, 0, 0);
  farGalaxy.baseSize = 2.4;
  const farPivot = new Group();
  farPivot.position.set(-110, 55, -470);
  farPivot.rotation.z = 0.35;
  farPivot.add(farGalaxy.points);
  scene.add(farPivot);
  const skyline = new Skyline(data, LOOP, SEED);
  scene.add(skyline.group);
  const platform = new Platform(LOOP, skyline.halfW + 0.4, skyline.halfD + 0.4);
  scene.add(platform.mesh);

  const langByRepo = new Map(data.pinnedRepos.map((r) => [r.name.toLowerCase(), r.primaryLanguage?.name ?? null]));
  const specs: BeaconSpec[] = profileConfig.flagshipRepos.map((r) => ({
    name: r.name,
    repo: r.repo,
    url: r.url,
    blurb: r.blurb,
    color: (r as { color?: string }).color ?? "#22d3ee",
    language: langByRepo.get(r.repo.toLowerCase()) ?? null,
  }));
  const beacons = new Beacons(specs, LOOP, 46);
  scene.add(beacons.group);

  const ring = new HoloRing(
    "UDIT AWASTHI  ✦  FULL-STACK  ✦  WEB · MOBILE · BACKEND · AI/ML  ✦  ",
    40,
    3.2,
  );
  ring.mesh.position.y = 20;
  scene.add(ring.mesh);

  // debug: ?hide=bars,sparks,beacons,ring,galaxy,far,sky,platform
  const hide = new Set((params.get("hide") ?? "").split(",").filter(Boolean));
  if (hide.has("bars")) skyline.bars.visible = false;
  if (hide.has("sparks")) skyline.group.children[1]!.visible = false;
  if (hide.has("beacons")) beacons.group.visible = false;
  if (hide.has("ring")) ring.mesh.visible = false;
  if (hide.has("galaxy")) galaxy.points.visible = false;
  if (hide.has("far")) farPivot.visible = false;
  if (hide.has("sky")) sky.group.visible = false;
  if (hide.has("platform")) platform.mesh.visible = false;

  // ---- render pipeline
  const composer = new Composer(renderer, scene, camera, innerWidth, innerHeight, {
    bloomStrength: capture ? 0.85 : mobile ? 0.7 : 0.8,
    grain: capture ? 0 : 0.03,
  });

  let dpr = 1;
  let bloomOn = true;
  const resize = () => {
    const w = innerWidth;
    const h = innerHeight;
    camera.aspect = w / h;
    camera.fov = w / h < 1 ? 64 : mobile ? 58 : 46;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    composer.setSize(w, h, dpr);
  };

  const director = new CameraDirector(camera, capture ? null : renderer.domElement, reduced);
  director.jump(capture ? "overview" : "galaxy");

  // ---- HUD
  const hudRoot = document.getElementById("hud-root")!;
  const links = {
    portfolio: profileConfig.portfolioUrl,
    linkedin: profileConfig.linkedinUrl,
    github: `https://github.com/${profileConfig.githubUsername}`,
    email: profileConfig.email,
  };
  const hud = capture ? null : new Hud(hudRoot, data, specs, links, profileConfig.tagline);
  const go = (v: ViewId) => {
    director.flyTo(v);
    hud?.setActiveView(v);
  };
  if (hud) hud.onView = go;

  const views = Object.keys(VIEWS) as ViewId[];
  addEventListener("keydown", (e) => {
    const i = Number(e.key) - 1;
    if (i >= 0 && i < views.length) go(views[i]!);
    if (e.key === "Escape") go("overview");
  });

  // ---- quality governor
  const dprMax = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2);
  const levels = capture
    ? [{ dpr: 1, particles: maxParticles, bloom: true }]
    : [
        { dpr: dprMax, particles: maxParticles, bloom: true },
        { dpr: Math.min(dprMax, 1.5), particles: maxParticles, bloom: true },
        { dpr: 1.25, particles: Math.floor(maxParticles * 0.6), bloom: true },
        { dpr: 1, particles: Math.floor(maxParticles * 0.4), bloom: true },
        { dpr: 0.85, particles: Math.floor(maxParticles * 0.25), bloom: false },
      ];
  const governor = new Governor(levels, mobile ? 2 : 0, (l) => {
    dpr = l.dpr;
    galaxy.setDrawCount(l.particles);
    farGalaxy.setDrawCount(Math.floor(l.particles * 0.35));
    bloomOn = l.bloom;
    composer.bloom.enabled = bloomOn;
    resize();
  });
  addEventListener("resize", resize);
  resize();

  // ---- picking
  const ray = new Raycaster();
  const ndc = new Vector2(-10, -10);
  let pointer = { x: -1e4, y: -1e4 };
  let hoveredBeacon: number | null = null;
  const parallax = new Vector2();
  const pTarget = new Vector2();
  renderer.domElement.addEventListener("pointermove", (e) => {
    pointer = { x: e.clientX, y: e.clientY };
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  });
  renderer.domElement.addEventListener("pointerleave", () => ndc.set(-10, -10));
  let downAt = { x: 0, y: 0 };
  renderer.domElement.addEventListener("pointerdown", (e) => (downAt = { x: e.clientX, y: e.clientY }));
  renderer.domElement.addEventListener("click", (e) => {
    if (Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) return;
    if (hoveredBeacon != null) window.open(specs[hoveredBeacon]!.url, "_blank", "noopener");
  });

  const projected = new Vector3();
  function updatePicking(): void {
    if (!hud) return;
    ray.setFromCamera(ndc, camera);
    const hitsB = ray.intersectObjects(beacons.pickables, false);
    hoveredBeacon = hitsB.length ? (hitsB[0]!.object.userData.beaconIndex as number) : null;
    let tip: string | null = null;
    if (hoveredBeacon == null) {
      const hit = ray.intersectObject(skyline.bars, false)[0];
      if (hit && hit.instanceId != null) {
        skyline.setHover(hit.instanceId);
        const c = skyline.cells[hit.instanceId]!;
        const n = c.day.contributionCount;
        tip = `<b>${n.toLocaleString()} contribution${n === 1 ? "" : "s"}</b><span>${c.day.date}</span>`;
      } else skyline.setHover(null);
    } else {
      skyline.setHover(null);
      tip = `<b>${specs[hoveredBeacon]!.name}</b><span>click to open repo ↗</span>`;
    }
    hud.showTooltip(pointer.x, pointer.y, tip);
    renderer.domElement.style.cursor = hoveredBeacon != null ? "pointer" : "grab";
    beacons.beacons.forEach((b, i) => {
      projected.copy(b.anchor).project(camera);
      const vis = projected.z < 1 && Math.abs(projected.x) < 1.1 && Math.abs(projected.y) < 1.1;
      hud.placeLabel(i, (projected.x * 0.5 + 0.5) * innerWidth, (-projected.y * 0.5 + 0.5) * innerHeight, vis, hoveredBeacon === i);
    });
  }

  // ---- frame
  const world = (t: number) => {
    const pr = renderer.getPixelRatio();
    sky.update(t, pr);
    galaxy.material.uniforms.uTime!.value = t;
    galaxy.material.uniforms.uPixelRatio!.value = pr;
    // seamless: one arm-period (120°) per loop in capture; slower drift live
    farGalaxy.material.uniforms.uTime!.value = t;
    farGalaxy.material.uniforms.uPixelRatio!.value = pr;
    farGalaxy.points.rotation.y = -((Math.PI * 2) / GALAXY_ARMS) * (t / LOOP) * (capture ? 1 : 0.4);
    galaxy.points.rotation.y = capture
      ? -((Math.PI * 2) / GALAXY_ARMS) * (t / LOOP)
      : -t * 0.035;
    platform.update(t);
    skyline.update(t, pr);
    beacons.update(t, LOOP, hoveredBeacon);
    ring.update(t, LOOP);
  };

  if (capture) {
    window.__SPATIAL_PROFILE__ = {
      ready: true,
      setDeterministicFrame: async (i: number, n: number) => {
        const t = (i / n) * LOOP;
        world(t);
        director.capturePose(t, LOOP);
        composer.render(t);
        await new Promise<void>((r) => requestAnimationFrame(() => r()));
      },
    };
    await window.__SPATIAL_PROFILE__.setDeterministicFrame(0, 1);
    document.getElementById("loader")?.remove();
    return;
  }

  const clock = new Clock();
  let t = 0;
  const speed = reduced ? 0.25 : 1;
  const intro = requestedView && VIEWS[requestedView] ? requestedView : "overview";
  setTimeout(() => go(intro), 250);
  document.getElementById("loader")?.classList.add("done");
  setTimeout(() => document.getElementById("loader")?.remove(), 1200);

  const loop = () => {
    const dt = Math.min(0.1, clock.getDelta());
    t += dt * speed;
    governor.tick(dt);
    // gentle mouse parallax on the whole world
    parallax.lerp(pTarget.set(ndc.x > -5 ? ndc.x : 0, ndc.y > -5 ? ndc.y : 0), 0.04);
    scene.rotation.x = parallax.y * 0.025;
    scene.rotation.z = -parallax.x * 0.02;
    world(t);
    director.update();
    updatePicking();
    composer.render(t);
    const dc = galaxy.points.geometry.drawRange.count;
    hud?.setFps(governor.fps, Number.isFinite(dc) ? dc : galaxy.maxCount, dpr);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  window.__SPATIAL_PROFILE__.ready = true;
}

bootstrap().catch((err) => {
  console.error(err);
  showFallback(String(err?.message ?? err));
});

import { PerspectiveCamera, Vector3 } from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type ViewId = "overview" | "skyline" | "beacons" | "galaxy" | "top";

export const VIEWS: Record<ViewId, { pos: [number, number, number]; target: [number, number, number]; label: string }> = {
  overview: { pos: [0, 30, 74], target: [0, 4, 0], label: "Overview" },
  skyline: { pos: [-22, 9, 22], target: [6, 4, 0], label: "Skyline" },
  beacons: { pos: [44, 22, 40], target: [0, 8, 0], label: "Projects" },
  galaxy: { pos: [0, 150, 175], target: [0, -6, 0], label: "Galaxy" },
  top: { pos: [0, 92, 0.01], target: [0, 0, 0], label: "Top-down" },
};

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export class CameraDirector {
  readonly controls: OrbitControls | null;
  private tween: { fromP: Vector3; toP: Vector3; fromT: Vector3; toT: Vector3; t0: number; dur: number } | null = null;
  private lastInteraction = -1e9;

  constructor(
    readonly camera: PerspectiveCamera,
    dom: HTMLElement | null,
    private readonly reducedMotion: boolean,
  ) {
    if (dom) {
      const c = new OrbitControls(camera, dom);
      c.enableDamping = true;
      c.dampingFactor = 0.06;
      c.minDistance = 12;
      c.maxDistance = 320;
      c.maxPolarAngle = Math.PI * 0.495;
      c.autoRotate = !reducedMotion;
      c.autoRotateSpeed = 0.35;
      c.zoomSpeed = 0.8;
      c.rotateSpeed = 0.6;
      c.addEventListener("start", () => {
        this.lastInteraction = performance.now();
        this.tween = null;
      });
      this.controls = c;
    } else {
      this.controls = null;
    }
  }

  jump(view: ViewId): void {
    const v = VIEWS[view];
    this.camera.position.set(...v.pos);
    this.controls?.target.set(...v.target);
    if (!this.controls) this.camera.lookAt(new Vector3(...v.target));
  }

  flyTo(view: ViewId, dur = 1.8): void {
    const v = VIEWS[view];
    const target = this.controls ? this.controls.target : new Vector3();
    this.tween = {
      fromP: this.camera.position.clone(),
      toP: new Vector3(...v.pos),
      fromT: target.clone(),
      toT: new Vector3(...v.target),
      t0: performance.now(),
      dur: this.reducedMotion ? 0.01 : dur * 1000,
    };
  }

  /** Interactive update (wall clock). */
  update(): void {
    const c = this.controls;
    if (this.tween && c) {
      const k = Math.min(1, (performance.now() - this.tween.t0) / this.tween.dur);
      const e = easeInOutCubic(k);
      this.camera.position.lerpVectors(this.tween.fromP, this.tween.toP, e);
      c.target.lerpVectors(this.tween.fromT, this.tween.toT, e);
      if (k >= 1) this.tween = null;
    }
    if (c) {
      // resume cinematic auto-rotate a few seconds after the user lets go
      c.autoRotate = !this.reducedMotion && performance.now() - this.lastInteraction > 6000;
      c.update();
    }
  }

  /** Deterministic, perfectly periodic camera path for the README capture loop. */
  capturePose(t: number, loopSeconds: number): void {
    const w = (Math.PI * 2) / loopSeconds;
    const az = -0.25 + 0.42 * Math.sin(w * t);
    const r = 84 + 6 * Math.cos(w * t);
    const y = 36 + 5 * Math.sin(w * t + 1.2);
    this.camera.position.set(Math.sin(az) * r, y, Math.cos(az) * r);
    this.camera.lookAt(0, 9, 0);
  }
}

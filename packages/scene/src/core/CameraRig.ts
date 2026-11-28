import { CatmullRomCurve3, PerspectiveCamera, Vector3 } from "three";
import { OrbitControls } from "three/examples/jsm/Addons.js";
import type { CameraPresetId } from "../types/telemetry";

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: Vector3;
  target: Vector3;
}

const PRESETS: CameraPreset[] = [
  {
    id: "overview",
    label: "Overview",
    position: new Vector3(18, 12, 22),
    target: new Vector3(0, 2, 0),
  },
  {
    id: "skyline",
    label: "Skyline Core",
    position: new Vector3(6, 5, 10),
    target: new Vector3(0, 1.5, 0),
  },
  {
    id: "vortex",
    label: "Vortex Field",
    position: new Vector3(-14, 8, 8),
    target: new Vector3(0, 3, 0),
  },
  {
    id: "ring",
    label: "Accretion Ring",
    position: new Vector3(0, 4, 16),
    target: new Vector3(0, 1, 0),
  },
  {
    id: "top",
    label: "Top-Down Telemetry",
    position: new Vector3(0.1, 28, 0.1),
    target: new Vector3(0, 0, 0),
  },
];

export class CameraRig {
  readonly controls: OrbitControls;
  readonly presets = PRESETS;
  private captureCurve: CatmullRomCurve3;
  private captureMode = false;
  private targetPreset: CameraPreset = PRESETS[0]!;
  private lerpPos = new Vector3();
  private lerpTarget = new Vector3();
  private lookTarget = new Vector3(0, 2, 0);
  private transitioning = false;

  constructor(
    private readonly camera: PerspectiveCamera,
    canvas: HTMLElement,
  ) {
    this.controls = new OrbitControls(camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.04;
    this.controls.minPolarAngle = 0.15;
    this.controls.maxPolarAngle = Math.PI * 0.48;
    this.controls.minDistance = 4;
    this.controls.maxDistance = 60;
    this.controls.target.copy(this.lookTarget);
    this.controls.update();

    this.captureCurve = new CatmullRomCurve3(
      [
        new Vector3(18, 12, 22),
        new Vector3(8, 9, 20),
        new Vector3(-12, 10, 14),
        new Vector3(-16, 7, -4),
        new Vector3(-6, 11, -18),
        new Vector3(10, 8, -16),
        new Vector3(20, 10, -2),
        new Vector3(18, 12, 22),
      ],
      true,
      "centripetal",
    );
  }

  setCaptureMode(enabled: boolean): void {
    this.captureMode = enabled;
    this.controls.enabled = !enabled;
  }

  setPreset(id: CameraPresetId | string): void {
    const preset =
      this.presets.find((p) => p.id === id) ??
      this.presets.find((p) => p.id === mapViewAlias(id)) ??
      this.presets[0]!;
    this.targetPreset = preset;
    this.lerpPos.copy(this.camera.position);
    this.lerpTarget.copy(this.controls.target);
    this.transitioning = true;
  }

  get activePreset(): CameraPreset {
    return this.targetPreset;
  }

  updateInteractive(dt: number): void {
    if (this.captureMode) return;
    if (this.transitioning) {
      const k = 1 - Math.exp(-3.2 * dt);
      this.lerpPos.lerp(this.targetPreset.position, k);
      this.lerpTarget.lerp(this.targetPreset.target, k);
      this.camera.position.copy(this.lerpPos);
      this.controls.target.copy(this.lerpTarget);
      if (
        this.lerpPos.distanceTo(this.targetPreset.position) < 0.05 &&
        this.lerpTarget.distanceTo(this.targetPreset.target) < 0.05
      ) {
        this.transitioning = false;
      }
    }
    this.controls.update();
  }

  /** Drive camera along closed CatmullRom for seamless capture loops. */
  setLoopProgress(progress: number): void {
    const t = ((progress % 1) + 1) % 1;
    const pos = this.captureCurve.getPointAt(t);
    const look = new Vector3(0, 2.2 + Math.sin(t * Math.PI * 2) * 0.6, 0);
    this.camera.position.copy(pos);
    this.camera.lookAt(look);
    this.controls.target.copy(look);
  }
}

function mapViewAlias(id: string): CameraPresetId {
  switch (id) {
    case "1":
      return "overview";
    case "2":
      return "skyline";
    case "3":
      return "ring";
    case "4":
      return "top";
    case "vortex":
      return "vortex";
    default:
      return "overview";
  }
}

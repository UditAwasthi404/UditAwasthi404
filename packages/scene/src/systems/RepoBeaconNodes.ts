import {
  AdditiveBlending,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import type { PinnedRepo } from "../types/telemetry";

export interface BeaconHit {
  repo: PinnedRepo;
  position: Vector3;
}

export class RepoBeaconNodes {
  readonly group = new Group();
  private beacons: Mesh[] = [];
  private arcs: Mesh[] = [];
  private repos: PinnedRepo[] = [];
  private positions: Vector3[] = [];

  constructor() {
    this.group.name = "RepoBeaconNodes";
  }

  update(repos: PinnedRepo[], worldPositions: Vector3[]): void {
    this.clear();
    this.repos = repos.slice(0, 6);
    this.positions = worldPositions.slice(0, 6);

    for (let i = 0; i < this.repos.length; i++) {
      const repo = this.repos[i]!;
      const pos = this.positions[i] ?? new Vector3();
      const color = new Color(repo.primaryLanguage?.color || "#38BDF8");

      const sphere = new Mesh(
        new SphereGeometry(0.28, 16, 16),
        new MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.92,
        }),
      );
      sphere.position.copy(pos);
      sphere.userData.repo = repo;
      this.group.add(sphere);
      this.beacons.push(sphere);

      const glow = new Mesh(
        new SphereGeometry(0.48, 12, 12),
        new MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.18,
          blending: AdditiveBlending,
          depthWrite: false,
        }),
      );
      glow.position.copy(pos);
      this.group.add(glow);
      this.beacons.push(glow);

      const skyline = new Vector3(
        (Math.random() - 0.5) * 2,
        1.2 + Math.random(),
        (Math.random() - 0.5) * 2,
      );
      const mid = pos.clone().lerp(skyline, 0.5);
      mid.y += 3.5;
      const curve = new CatmullRomCurve3([pos.clone(), mid, skyline]);
      const tube = new TubeGeometry(curve, 32, 0.025, 6, false);
      const arc = new Mesh(
        tube,
        new MeshBasicMaterial({
          color: new Color("#818CF8"),
          transparent: true,
          opacity: 0.35,
          blending: AdditiveBlending,
          depthWrite: false,
        }),
      );
      this.group.add(arc);
      this.arcs.push(arc);
    }

    // Ground ring marker
    const ring = createRing(10.2, 64, new Color("#27272A"));
    this.group.add(ring);
  }

  pick(rayOrigin: Vector3, rayDir: Vector3): BeaconHit | null {
    let best: BeaconHit | null = null;
    let bestDist = Infinity;
    for (let i = 0; i < this.beacons.length; i++) {
      const mesh = this.beacons[i]!;
      const repo = mesh.userData.repo as PinnedRepo | undefined;
      if (!repo) continue;
      const toCenter = mesh.position.clone().sub(rayOrigin);
      const proj = toCenter.dot(rayDir);
      if (proj < 0) continue;
      const closest = rayOrigin.clone().add(rayDir.clone().multiplyScalar(proj));
      const dist = closest.distanceTo(mesh.position);
      if (dist < 0.6 && proj < bestDist) {
        bestDist = proj;
        best = { repo, position: mesh.position.clone() };
      }
    }
    return best;
  }

  private clear(): void {
    for (const m of [...this.beacons, ...this.arcs]) {
      this.group.remove(m);
      m.geometry.dispose();
      (m.material as MeshBasicMaterial).dispose();
    }
    this.beacons = [];
    this.arcs = [];
    while (this.group.children.length) {
      const c = this.group.children[0]!;
      this.group.remove(c);
      if ((c as Mesh).geometry) (c as Mesh).geometry.dispose();
      const mat = (c as Mesh).material as MeshBasicMaterial | undefined;
      mat?.dispose();
    }
  }

  dispose(): void {
    this.clear();
  }
}

function createRing(radius: number, segments: number, color: Color): Mesh {
  const positions: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    positions.push(Math.cos(a) * radius, 0.02, Math.sin(a) * radius);
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
  // Thin torus approximation via tube on circle
  const curvePts: Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    curvePts.push(new Vector3(Math.cos(a) * radius, 0.02, Math.sin(a) * radius));
  }
  const tube = new TubeGeometry(new CatmullRomCurve3(curvePts, true), segments, 0.02, 5, true);
  return new Mesh(
    tube,
    new MeshBasicMaterial({ color, transparent: true, opacity: 0.45 }),
  );
}

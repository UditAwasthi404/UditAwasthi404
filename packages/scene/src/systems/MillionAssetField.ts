import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  ShaderMaterial,
  Vector3,
  Vector4,
} from "three";
import assetsVert from "../shaders/assets.vert.glsl?raw";
import assetsFrag from "../shaders/assets.frag.glsl?raw";
import { SeededRNG } from "../util/rng";
import type { PinnedRepo } from "../types/telemetry";

const LAYER0 = 820_000;
const LAYER1 = 140_000;
const LAYER2 = 40_000;
export const MAX_ASSETS = LAYER0 + LAYER1 + LAYER2;

export interface AssetFieldOptions {
  seed: number;
  maxCount?: number;
  shardScale?: number;
}

function createShardGeometry(scale = 1): BufferGeometry {
  const geo = new BufferGeometry();
  const s = 0.045 * scale;
  const positions = new Float32Array([
    0,
    s * 1.4,
    0,
    -s,
    -s * 0.7,
    s * 0.2,
    s,
    -s * 0.7,
    -s * 0.2,
  ]);
  geo.setAttribute("position", new BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

function yieldToMain(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestIdleCallback === "function") {
      requestIdleCallback(() => resolve(), { timeout: 32 });
    } else {
      setTimeout(resolve, 0);
    }
  });
}

function partitionCounts(total: number): { l0: number; l1: number; l2: number } {
  if (total >= MAX_ASSETS) {
    return { l0: LAYER0, l1: LAYER1, l2: LAYER2 };
  }
  const l0 = Math.floor(total * (LAYER0 / MAX_ASSETS));
  const l1 = Math.floor(total * (LAYER1 / MAX_ASSETS));
  const l2 = Math.max(0, total - l0 - l1);
  return { l0, l1, l2 };
}

export class MillionAssetField {
  readonly mesh: Mesh;
  readonly material: ShaderMaterial;
  readonly geometry: InstancedBufferGeometry;
  private readonly maxCount: number;
  private repoNodes = [
    new Vector3(6, 3, 4),
    new Vector3(-5, 4, 3),
    new Vector3(3, 5, -6),
    new Vector3(-4, 3, -5),
    new Vector3(7, 4, -1),
    new Vector3(-7, 3, 1),
  ];
  private repoMasses = [1.2, 1.0, 0.9, 0.85, 0.8, 0.75];

  private constructor(
    geometry: InstancedBufferGeometry,
    material: ShaderMaterial,
    maxCount: number,
  ) {
    this.geometry = geometry;
    this.material = material;
    this.maxCount = maxCount;
    this.mesh = new Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.name = "MillionAssetField";
  }

  static async create(options: AssetFieldOptions): Promise<MillionAssetField> {
    const maxCount = options.maxCount ?? MAX_ASSETS;
    const rng = new SeededRNG(options.seed);
    const shard = createShardGeometry(options.shardScale ?? 1);
    const geometry = new InstancedBufferGeometry();
    const position = shard.getAttribute("position");
    const normal = shard.getAttribute("normal");
    if (position) geometry.setAttribute("position", position);
    if (normal) geometry.setAttribute("normal", normal);
    if (shard.index) geometry.setIndex(shard.index);

    const aSeed = new Float32Array(maxCount * 4);
    const aHome = new Float32Array(maxCount * 3);
    const aTarget = new Float32Array(maxCount * 3);

    const counts = partitionCounts(maxCount);
    let cursor = 0;
    const chunk = 50_000;

    for (let i = 0; i < counts.l0; i++) {
      const idx = cursor++;
      const [x, y, z] = rng.onSphere(rng.range(3.5, 16));
      aSeed[idx * 4] = rng.next();
      aSeed[idx * 4 + 1] = rng.range(0.6, 1.6);
      aSeed[idx * 4 + 2] = rng.range(0.55, 1.35);
      aSeed[idx * 4 + 3] = 0;
      aHome[idx * 3] = x;
      aHome[idx * 3 + 1] = y * 0.55 + 2.0;
      aHome[idx * 3 + 2] = z;
      aTarget[idx * 3] = 0;
      aTarget[idx * 3 + 1] = 1;
      aTarget[idx * 3 + 2] = 0;
      if (i > 0 && i % chunk === 0) await yieldToMain();
    }

    for (let i = 0; i < counts.l1; i++) {
      const idx = cursor++;
      aSeed[idx * 4] = rng.next();
      aSeed[idx * 4 + 1] = rng.range(0.5, 1.2);
      aSeed[idx * 4 + 2] = rng.range(0.7, 1.4);
      aSeed[idx * 4 + 3] = 1;
      aHome[idx * 3] = rng.range(8, 18);
      aHome[idx * 3 + 1] = rng.next();
      aHome[idx * 3 + 2] = rng.range(0.15, 1.1);
      aTarget[idx * 3] = rng.range(-0.3, 0.3);
      aTarget[idx * 3 + 1] = 1;
      aTarget[idx * 3 + 2] = rng.range(-0.3, 0.3);
      if (i > 0 && i % chunk === 0) await yieldToMain();
    }

    for (let i = 0; i < counts.l2; i++) {
      const idx = cursor++;
      const repo = i % 6;
      const angle = (repo / 6) * Math.PI * 2 + rng.range(-0.25, 0.25);
      const radius = 9 + rng.range(-1, 1.5);
      aSeed[idx * 4] = rng.next();
      aSeed[idx * 4 + 1] = rng.range(0.8, 1.8);
      aSeed[idx * 4 + 2] = rng.range(0.6, 1.5);
      aSeed[idx * 4 + 3] = 2;
      aHome[idx * 3] = Math.cos(angle) * radius;
      aHome[idx * 3 + 1] = 2.5 + rng.range(0, 2);
      aHome[idx * 3 + 2] = Math.sin(angle) * radius;
      aTarget[idx * 3] = rng.range(-2.5, 2.5);
      aTarget[idx * 3 + 1] = rng.range(0.5, 3.5);
      aTarget[idx * 3 + 2] = rng.range(-2.5, 2.5);
      if (i > 0 && i % chunk === 0) await yieldToMain();
    }

    const seedAttr = new InstancedBufferAttribute(aSeed, 4);
    seedAttr.setUsage(DynamicDrawUsage);
    geometry.setAttribute("aSeed", seedAttr);
    geometry.setAttribute("aHomePos", new InstancedBufferAttribute(aHome, 3));
    geometry.setAttribute("aTargetPos", new InstancedBufferAttribute(aTarget, 3));
    geometry.instanceCount = maxCount;

    const material = new ShaderMaterial({
      vertexShader: assetsVert,
      fragmentShader: assetsFrag,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uLoopProgress: { value: 0 },
        uMouseRay: { value: new Vector3(999, 999, 999) },
        uCommitIntensity: { value: 0.55 },
        uRepoNodes: { value: Array.from({ length: 6 }, () => new Vector4()) },
        uReducedMotion: { value: 0 },
      },
    });

    const field = new MillionAssetField(geometry, material, maxCount);
    field.syncRepoUniforms();
    return field;
  }

  setInstanceCount(count: number): void {
    this.geometry.instanceCount = Math.max(1, Math.min(this.maxCount, Math.floor(count)));
  }

  get instanceCount(): number {
    return this.geometry.instanceCount;
  }

  setTime(time: number, loopProgress: number): void {
    this.material.uniforms.uTime!.value = time;
    this.material.uniforms.uLoopProgress!.value = loopProgress;
  }

  setMouseRay(point: Vector3): void {
    (this.material.uniforms.uMouseRay!.value as Vector3).copy(point);
  }

  setCommitIntensity(v: number): void {
    this.material.uniforms.uCommitIntensity!.value = Math.min(1, Math.max(0.1, v));
  }

  setReducedMotion(enabled: boolean): void {
    this.material.uniforms.uReducedMotion!.value = enabled ? 1 : 0;
  }

  setRepoNodes(repos: PinnedRepo[]): void {
    for (let i = 0; i < 6; i++) {
      const repo = repos[i];
      const angle = (i / 6) * Math.PI * 2;
      const radius = 9.5;
      const mass = repo
        ? 0.6 +
          Math.min(1.8, Math.log10(repo.stargazerCount + 10) * 0.55 + repo.commitCount / 5000)
        : 0.5;
      this.repoNodes[i]!.set(
        Math.cos(angle) * radius,
        2.8 + (i % 3) * 0.4,
        Math.sin(angle) * radius,
      );
      this.repoMasses[i] = mass;
    }
    this.syncRepoUniforms();
  }

  getRepoWorldPositions(): Vector3[] {
    return this.repoNodes.map((v) => v.clone());
  }

  private syncRepoUniforms(): void {
    const arr = this.material.uniforms.uRepoNodes!.value as Vector4[];
    for (let i = 0; i < 6; i++) {
      const p = this.repoNodes[i]!;
      arr[i]!.set(p.x, p.y, p.z, this.repoMasses[i]!);
    }
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}

import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Points,
  ShaderMaterial,
} from "three";
import { createRng, gaussian } from "../core/rng";

export const GALAXY_ARMS = 3;

const vert = /* glsl */ `
  uniform float uTime;
  uniform float uLoop;
  uniform float uPixelRatio;
  uniform float uSizeScale;
  attribute vec3 aColor;
  attribute vec2 aSeed; // x: size, y: phase
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    float w = 6.28318530718 / uLoop;
    // vertical breathing, periodic in the loop
    p.y += sin(w * uTime + aSeed.y * 6.2831) * 0.35 * smoothstep(8.0, 60.0, length(p.xz));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = 0.65 + 0.35 * sin(w * 2.0 * uTime + aSeed.y * 40.0);
    gl_PointSize = aSeed.x * uSizeScale * uPixelRatio * (150.0 / max(1.0, -mv.z));
    gl_PointSize = clamp(gl_PointSize, 0.0, 48.0);
    vColor = aColor;
    vAlpha = tw;
  }
`;

const frag = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = dot(c, c);
    if (d > 0.25) discard;
    float a = exp(-d * 18.0);
    gl_FragColor = vec4(vColor * a * vAlpha, a * vAlpha);
  }
`;

export interface GalaxyOptions {
  count: number;
  seed: number;
  loopSeconds: number;
}

/**
 * Logarithmic spiral galaxy with exact 3-fold symmetry: arm k is arm 0 rotated by 2πk/3,
 * so rotating the whole field by 120° per loop is perfectly seamless for the README capture.
 */
export class Galaxy {
  readonly points: Points;
  readonly material: ShaderMaterial;
  private readonly geometry: BufferGeometry;
  readonly maxCount: number;
  baseSize = 1;

  constructor(opts: GalaxyOptions) {
    const perArm = Math.floor(opts.count / GALAXY_ARMS);
    const total = perArm * GALAXY_ARMS;
    this.maxCount = total;
    const rng = createRng(opts.seed);
    const pos = new Float32Array(total * 3);
    const col = new Float32Array(total * 3);
    const seed = new Float32Array(total * 2);

    const core = new Color("#fff1d6");
    const inner = new Color("#ff9ad5");
    const mid = new Color("#8b5cf6");
    const outer = new Color("#22d3ee");
    const dust = new Color("#1e3a8a");
    const tmp = new Color();

    const R = 150;
    for (let i = 0; i < perArm; i++) {
      // radius distribution: dense core, long tail
      const u = rng();
      const r = 20 + Math.pow(u, 1.25) * R;
      const spin = r * 0.045; // spiral winding
      const spread = (0.25 + 0.75 * (r / R)) * 7.5;
      const ox = gaussian(rng) * spread * 0.55;
      const oz = gaussian(rng) * spread * 0.55;
      const oy = gaussian(rng) * (1.6 + 2.6 * (1 - r / R)) * 0.6;
      const baseAngle = spin;
      const t = r / R;
      if (t < 0.12) tmp.copy(core).lerp(inner, t / 0.12);
      else if (t < 0.45) tmp.copy(inner).lerp(mid, (t - 0.12) / 0.33);
      else tmp.copy(mid).lerp(outer, Math.min(1, (t - 0.45) / 0.4));
      const isDust = rng() < 0.18;
      if (isDust) tmp.lerp(dust, 0.7);
      const bright = (isDust ? 0.12 : 0.32) * (0.5 + rng() * 0.8);
      const size = isDust ? 0.6 + rng() * 0.8 : 0.35 + Math.pow(rng(), 6) * 2.6;
      const phase = rng();
      const bx = Math.cos(baseAngle) * r + ox;
      const bz = Math.sin(baseAngle) * r + oz;
      for (let k = 0; k < GALAXY_ARMS; k++) {
        // interleaved layout (i * ARMS + k) so a draw-range prefix keeps all arms balanced
        const idx = i * GALAXY_ARMS + k;
        const ck = Math.cos((k * Math.PI * 2) / GALAXY_ARMS);
        const sk = Math.sin((k * Math.PI * 2) / GALAXY_ARMS);
        pos[idx * 3] = bx * ck - bz * sk;
        pos[idx * 3 + 1] = oy - 7;
        pos[idx * 3 + 2] = bx * sk + bz * ck;
        col[idx * 3] = tmp.r * bright;
        col[idx * 3 + 1] = tmp.g * bright;
        col[idx * 3 + 2] = tmp.b * bright;
        seed[idx * 2] = size;
        seed[idx * 2 + 1] = phase;
      }
    }

    this.geometry = new BufferGeometry();
    this.geometry.setAttribute("position", new BufferAttribute(pos, 3));
    this.geometry.setAttribute("aColor", new BufferAttribute(col, 3));
    this.geometry.setAttribute("aSeed", new BufferAttribute(seed, 2));
    this.material = new ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uLoop: { value: opts.loopSeconds },
        uPixelRatio: { value: 1 },
        uSizeScale: { value: 1 },
      },
    });
    this.points = new Points(this.geometry, this.material);
    this.points.frustumCulled = false;
  }

  /** Draw only the first `n` points (FPS governor). Interleaved layout keeps arms balanced. */
  setDrawCount(n: number): void {
    const count = Math.max(GALAXY_ARMS, Math.min(this.maxCount, Math.floor(n / GALAXY_ARMS) * GALAXY_ARMS));
    this.geometry.setDrawRange(0, count);
    // compensate density loss with slightly larger sprites
    this.material.uniforms.uSizeScale!.value = this.baseSize * Math.min(1.8, Math.sqrt(this.maxCount / count));
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}

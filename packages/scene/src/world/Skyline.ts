import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Points,
  BufferGeometry,
  ShaderMaterial,
  Group,
} from "three";
import type { ContributionDay, TelemetryPayload } from "../types/telemetry";
import { createRng } from "../core/rng";

export const CELL = 1.15;

const barVert = /* glsl */ `
  attribute float aLevel;
  attribute vec2 aCell;
  varying float vLevel;
  varying vec3 vLocal;
  varying vec2 vCell;
  varying float vH;
  void main() {
    vLevel = aLevel;
    vLocal = position;
    vCell = aCell;
    vec4 wp = instanceMatrix * vec4(position, 1.0);
    vH = wp.y;
    gl_Position = projectionMatrix * modelViewMatrix * wp;
  }
`;

const barFrag = /* glsl */ `
  uniform float uTime;
  uniform float uLoop;
  uniform float uCols;
  uniform float uHover;
  varying float vLevel;
  varying vec3 vLocal;
  varying vec2 vCell;
  varying float vH;
  vec3 ramp(float t) {
    vec3 a = vec3(0.05, 0.10, 0.35);
    vec3 b = vec3(0.13, 0.83, 0.93);
    vec3 c = vec3(0.66, 0.33, 0.97);
    vec3 d = vec3(1.0, 0.45, 0.75);
    vec3 e = vec3(1.0, 0.85, 0.45);
    if (t < 0.25) return mix(a, b, t / 0.25);
    if (t < 0.5) return mix(b, c, (t - 0.25) / 0.25);
    if (t < 0.8) return mix(c, d, (t - 0.5) / 0.3);
    return mix(d, e, (t - 0.8) / 0.2);
  }
  void main() {
    float w = 6.2831853 / uLoop;
    // local box is [-0.5,0.5]^3 with y shifted to [0,1]
    vec3 l = vLocal;
    float edge = max(max(step(0.44, abs(l.x)) * step(0.44, abs(l.z)), step(0.97, l.y) * max(step(0.40, abs(l.x)), step(0.40, abs(l.z)))), 0.0);
    float top = step(0.985, l.y);
    vec3 base = ramp(pow(vLevel, 1.35));
    float glow = 0.18 + 0.82 * pow(l.y, 2.0);
    // scanning wave sweeping across weeks, periodic
    float scanX = fract(uTime / uLoop) * (uCols + 16.0) - 8.0;
    float scan = exp(-pow((vCell.x - scanX) * 0.45, 2.0));
    // floor-level window stripes
    float stripes = step(0.5, fract(vH * 2.2)) * 0.12;
    // neon-wireframe city: dark glassy bodies, glowing colored edges and caps
    vec3 col = base * (0.025 + glow * (0.05 + vLevel * 0.12));
    col += base * stripes * (0.05 + vLevel * 0.18);
    col += base * edge * (0.18 + vLevel * 0.55);
    col += base * top * (0.22 + vLevel * 0.6);
    col += vec3(0.5, 0.85, 1.0) * scan * (0.08 + 0.45 * vLevel) * (0.2 + l.y);
    float hov = 1.0 - step(0.5, abs(uHover - (vCell.x * 7.0 + vCell.y)));
    col += vec3(1.0, 0.95, 0.7) * hov * 1.6;
    if (vLevel <= 0.001) col = vec3(0.025, 0.035, 0.07) + vec3(0.2, 0.5, 0.7) * edge * 0.25 + vec3(0.3,0.8,1.0) * scan * 0.12;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const sparkVert = /* glsl */ `
  uniform float uTime;
  uniform float uLoop;
  uniform float uPixelRatio;
  attribute vec3 aData; // x: phase, y: rise height, z: speed multiplier (integer)
  varying float vA;
  void main() {
    float f = fract(aData.x + uTime / uLoop * aData.z);
    vec3 p = position;
    p.y += f * aData.y;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vA = sin(f * 3.14159);
    gl_PointSize = (0.6 + 1.2 * vA) * uPixelRatio * (90.0 / max(1.0, -mv.z));
  }
`;
const sparkFrag = /* glsl */ `
  varying float vA;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = dot(c, c);
    if (d > 0.25) discard;
    float a = exp(-d * 14.0) * vA;
    gl_FragColor = vec4(vec3(0.6, 0.95, 1.0) * a * 0.55, a);
  }
`;

export interface SkylineCell {
  day: ContributionDay;
  week: number;
  height: number;
}

export class Skyline {
  readonly group = new Group();
  readonly bars: InstancedMesh;
  readonly material: ShaderMaterial;
  readonly sparkMaterial: ShaderMaterial;
  readonly cells: SkylineCell[] = [];
  readonly cols: number;
  readonly halfW: number;
  readonly halfD: number;
  readonly maxHeight: number;

  constructor(data: TelemetryPayload, loopSeconds: number, seed: number) {
    const weeks = data.contributions.weeks;
    this.cols = weeks.length;
    const all = weeks.flatMap((w) => w.contributionDays.map((d) => d.contributionCount));
    // robust max: 97th percentile so a single 200-commit day doesn't flatten the city
    const sorted = [...all].filter((n) => n > 0).sort((a, b) => a - b);
    const p97 = sorted.length ? sorted[Math.floor(sorted.length * 0.97)]! : 1;
    const cap = Math.max(4, p97);

    const geo = new BoxGeometry(0.86, 1, 0.86);
    geo.translate(0, 0.5, 0);
    const count = weeks.reduce((a, w) => a + w.contributionDays.length, 0);
    this.material = new ShaderMaterial({
      vertexShader: barVert,
      fragmentShader: barFrag,
      uniforms: {
        uTime: { value: 0 },
        uLoop: { value: loopSeconds },
        uCols: { value: this.cols },
        uHover: { value: -1 },
      },
    });
    this.bars = new InstancedMesh(geo, this.material, count);
    const level = new Float32Array(count);
    const cell = new Float32Array(count * 2);
    const m = new Matrix4();
    this.halfW = (this.cols * CELL) / 2;
    this.halfD = (7 * CELL) / 2;
    let i = 0;
    let maxH = 0;
    weeks.forEach((w, wi) => {
      for (const d of w.contributionDays) {
        const lv = d.contributionCount <= 0 ? 0 : Math.min(1, d.contributionCount / cap);
        const over = d.contributionCount > cap ? Math.log2(d.contributionCount / cap) * 2.2 : 0;
        const h = d.contributionCount <= 0 ? 0.12 : 0.35 + Math.pow(lv, 1.15) * 11 + over;
        maxH = Math.max(maxH, h);
        const x = wi * CELL - this.halfW + CELL / 2;
        const z = d.weekday * CELL - this.halfD + CELL / 2;
        m.makeScale(1, h, 1).setPosition(x, 0, z);
        this.bars.setMatrixAt(i, m);
        level[i] = Math.min(1, lv + over * 0.05);
        cell[i * 2] = wi;
        cell[i * 2 + 1] = d.weekday;
        this.cells.push({ day: d, week: wi, height: h });
        i++;
      }
    });
    this.maxHeight = maxH;
    geo.setAttribute("aLevel", new InstancedBufferAttribute(level, 1));
    geo.setAttribute("aCell", new InstancedBufferAttribute(cell, 2));
    this.bars.instanceMatrix.needsUpdate = true;
    this.bars.computeBoundingSphere();
    this.group.add(this.bars);

    // rising sparks above active days
    const rng = createRng(seed ^ 0xbeef);
    const active = this.cells.filter((c) => c.day.contributionCount > 0);
    const perCell = 3;
    const n = Math.max(1, active.length * perCell);
    const pos = new Float32Array(n * 3);
    const dat = new Float32Array(n * 3);
    let k = 0;
    for (const c of active) {
      const x = c.week * CELL - this.halfW + CELL / 2;
      const z = c.day.weekday * CELL - this.halfD + CELL / 2;
      for (let s = 0; s < perCell; s++) {
        pos[k * 3] = x + (rng() - 0.5) * 0.7;
        pos[k * 3 + 1] = c.height;
        pos[k * 3 + 2] = z + (rng() - 0.5) * 0.7;
        dat[k * 3] = rng();
        dat[k * 3 + 1] = 2 + rng() * 10;
        dat[k * 3 + 2] = 1 + Math.floor(rng() * 2);
        k++;
      }
    }
    const sg = new BufferGeometry();
    sg.setAttribute("position", new BufferAttribute(pos, 3));
    sg.setAttribute("aData", new BufferAttribute(dat, 3));
    this.sparkMaterial = new ShaderMaterial({
      vertexShader: sparkVert,
      fragmentShader: sparkFrag,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uLoop: { value: loopSeconds }, uPixelRatio: { value: 1 } },
    });
    const sparks = new Points(sg, this.sparkMaterial);
    sparks.frustumCulled = false;
    this.group.add(sparks);
  }

  setHover(instanceId: number | null): void {
    if (instanceId == null) {
      this.material.uniforms.uHover!.value = -1;
      return;
    }
    const c = this.cells[instanceId];
    this.material.uniforms.uHover!.value = c ? c.week * 7 + c.day.weekday : -1;
  }

  update(t: number, pixelRatio: number): void {
    this.material.uniforms.uTime!.value = t;
    this.sparkMaterial.uniforms.uTime!.value = t;
    this.sparkMaterial.uniforms.uPixelRatio!.value = pixelRatio;
  }
}

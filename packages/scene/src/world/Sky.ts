import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Group,
  Mesh,
  Points,
  ShaderMaterial,
  SphereGeometry,
} from "three";
import { createRng } from "../core/rng";

const nebulaVert = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww;
  }
`;

const nebulaFrag = /* glsl */ `
  uniform float uTime;
  uniform float uLoop;
  varying vec3 vDir;
  float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x) {
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * noise(p); p *= 2.03; a *= 0.5; } return s; }
  void main() {
    vec3 d = normalize(vDir);
    float w = 6.2831853 / uLoop;
    vec3 q = d * 2.4 + vec3(0.0, 0.0, 0.15 * sin(w * uTime));
    float n = fbm(q + fbm(q * 1.7));
    float band = exp(-pow(d.y * 3.2, 2.0));
    vec3 deep = vec3(0.004, 0.004, 0.012);
    vec3 violet = vec3(0.20, 0.06, 0.38);
    vec3 cyan = vec3(0.02, 0.22, 0.32);
    vec3 pink = vec3(0.35, 0.04, 0.18);
    vec3 col = deep;
    col += violet * smoothstep(0.45, 0.85, n) * (0.35 + band);
    col += cyan * smoothstep(0.55, 0.95, fbm(q * 1.3 + 4.0)) * (0.25 + band * 0.8);
    col += pink * smoothstep(0.62, 0.95, fbm(q * 0.9 - 2.0)) * 0.5;
    gl_FragColor = vec4(col * 0.55, 1.0);
  }
`;

const starVert = /* glsl */ `
  uniform float uTime;
  uniform float uLoop;
  uniform float uPixelRatio;
  attribute float aSize;
  attribute float aPhase;
  varying float vA;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float w = 6.2831853 / uLoop;
    vA = 0.55 + 0.45 * sin(w * 3.0 * uTime + aPhase * 6.2831);
    gl_PointSize = aSize * uPixelRatio;
  }
`;
const starFrag = /* glsl */ `
  varying float vA;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = dot(c, c);
    if (d > 0.25) discard;
    float a = exp(-d * 16.0) * vA;
    gl_FragColor = vec4(vec3(0.85, 0.9, 1.0) * a, a);
  }
`;

export class Sky {
  readonly group = new Group();
  readonly materials: ShaderMaterial[] = [];

  constructor(seed: number, loopSeconds: number, starCount: number) {
    const nebula = new ShaderMaterial({
      vertexShader: nebulaVert,
      fragmentShader: nebulaFrag,
      side: BackSide,
      depthWrite: false,
      uniforms: { uTime: { value: 0 }, uLoop: { value: loopSeconds } },
    });
    const dome = new Mesh(new SphereGeometry(900, 48, 24), nebula);
    dome.renderOrder = -10;
    dome.frustumCulled = false;
    this.group.add(dome);

    const rng = createRng(seed ^ 0x51a7);
    const pos = new Float32Array(starCount * 3);
    const size = new Float32Array(starCount);
    const phase = new Float32Array(starCount);
    for (let i = 0; i < starCount; i++) {
      const u = rng() * 2 - 1;
      const th = rng() * Math.PI * 2;
      const r = 500 + rng() * 300;
      const s = Math.sqrt(1 - u * u);
      pos[i * 3] = Math.cos(th) * s * r;
      pos[i * 3 + 1] = u * r;
      pos[i * 3 + 2] = Math.sin(th) * s * r;
      size[i] = 1 + Math.pow(rng(), 8) * 4.5;
      phase[i] = rng();
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(pos, 3));
    g.setAttribute("aSize", new BufferAttribute(size, 1));
    g.setAttribute("aPhase", new BufferAttribute(phase, 1));
    const starMat = new ShaderMaterial({
      vertexShader: starVert,
      fragmentShader: starFrag,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uLoop: { value: loopSeconds }, uPixelRatio: { value: 1 } },
    });
    const stars = new Points(g, starMat);
    stars.frustumCulled = false;
    this.group.add(stars);
    this.materials.push(nebula, starMat);
  }

  update(t: number, pixelRatio: number): void {
    for (const m of this.materials) {
      m.uniforms.uTime!.value = t;
      if (m.uniforms.uPixelRatio) m.uniforms.uPixelRatio.value = pixelRatio;
    }
  }
}
